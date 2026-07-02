import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Table from '../../components/Table.jsx';
import Modal from '../../components/Modal.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const UserManagement = () => {
  const [activeTab, setActiveTab] = useState('teachers');
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [rayons, setRayons] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    email: '', password: '', role: '', nip: '', name: '', phone: '',
    nis: '', rayonId: '', classroomId: '', academicYearId: '', address: '', status: 'Active'
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tRes, sRes, rRes, cRes, aRes] = await Promise.all([
        api.get('/users/teachers'),
        api.get('/users/students'),
        api.get('/master/rayons'),
        api.get('/master/classrooms'),
        api.get('/master/academic-years')
      ]);
      setTeachers(tRes.data.data);
      setStudents(sRes.data.data);
      setRayons(rRes.data.data);
      setClassrooms(cRes.data.data);
      setAcademicYears(aRes.data.data);
    } catch (err) {
      toast.error('Gagal mengambil data user');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      email: '', password: '', role: activeTab === 'teachers' ? 'Pembimbing Rayon' : 'Siswa',
      nip: '', name: '', phone: '', nis: '', rayonId: 1, classroomId: '',
      academicYearId: '', address: '', status: 'Active'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    if (activeTab === 'teachers') {
      setFormData({
        email: item.user?.email || '', password: '', role: item.user?.role || 'Pembimbing Rayon',
        nip: item.nip, name: item.name, phone: item.phone || '', status: item.user?.status || 'Active'
      });
    } else {
      setFormData({
        email: item.user?.email || '', password: '', role: item.user?.role || 'Siswa',
        nis: item.nis, name: item.name, phone: item.phone || '', address: item.address || '',
        rayonId: item.rayonId, classroomId: item.classroomId, academicYearId: item.academicYearId,
        status: item.status || 'Active'
      });
    }
    setModalOpen(true);
  };

  const handleDelete = (id) => {
    toast((t) => (
      <div className="space-y-2">
        <p className="text-xs font-bold text-secondary">Apakah Anda yakin ingin menghapus data ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-2.5 py-1 text-xs font-bold bg-slate-100 rounded-lg text-slate-500 hover:bg-slate-200 transition">Batal</button>
          <button onClick={async () => {
            toast.dismiss(t.id);
            try {
              if (activeTab === 'teachers') {
                await api.delete(`/users/teachers/${id}`);
              } else {
                await api.delete(`/users/students/${id}`);
              }
              toast.success('User berhasil dihapus');
              fetchData();
            } catch (err) {
              toast.error('Gagal menghapus user');
            }
          }} className="px-2.5 py-1 text-xs font-bold bg-danger text-white rounded-lg hover:bg-red-600 transition">Hapus</button>
        </div>
      </div>
    ), { position: 'top-center' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (activeTab === 'teachers') {
        if (editingItem) {
          await api.put(`/users/teachers/${editingItem.id}`, formData);
          toast.success('Pembimbing berhasil diperbarui');
        } else {
          await api.post('/users/teachers', formData);
          toast.success('Pembimbing berhasil ditambahkan');
        }
      } else {
        if (editingItem) {
          await api.put(`/users/students/${editingItem.id}`, formData);
          toast.success('Siswa berhasil diperbarui');
        } else {
          await api.post('/users/students', formData);
          toast.success('Siswa berhasil ditambahkan');
        }
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const teacherColumns = [
    { header: 'NIP', accessor: (row) => row.nip, sortable: true },
    { header: 'Nama Lengkap', accessor: (row) => row.name, sortable: true },
    { header: 'Email', accessor: (row) => row.user?.email, sortable: true },
    { header: 'No. Telp', accessor: (row) => row.phone || '-' },
    {
      header: 'Aksi',
      accessor: (row) => row.id,
      render: (row) => (
        <div className="flex gap-2">
          <button onClick={() => handleOpenEdit(row)} className="p-1.5 text-primary hover:bg-blue-50 rounded-lg"><Edit2 className="h-4 w-4" /></button>
          <button onClick={() => handleDelete(row.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
        </div>
      )
    }
  ];

  const studentColumns = [
    { header: 'NIS', accessor: (row) => row.nis, sortable: true },
    { header: 'Nama Lengkap', accessor: (row) => row.name, sortable: true },
    { header: 'Email', accessor: (row) => row.user?.email },
    { header: 'Rombel', accessor: (row) => row.classroom?.name, sortable: true },
    { header: 'Status', accessor: (row) => row.status, sortable: true },
    {
      header: 'Aksi',
      accessor: (row) => row.id,
      render: (row) => (
        <div className="flex gap-2">
          <button onClick={() => handleOpenEdit(row)} className="p-1.5 text-primary hover:bg-blue-50 rounded-lg"><Edit2 className="h-4 w-4" /></button>
          <button onClick={() => handleDelete(row.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
        </div>
      )
    }
  ];

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-secondary">Manajemen User</h1>
          <p className="text-slate-400 text-sm font-semibold">Kelola akun Pembimbing Rayon dan Siswa sekolah.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
        >
          <Plus className="h-4 w-4" />
          Tambah {activeTab === 'teachers' ? 'Pembimbing' : 'Siswa'}
        </button>
      </div>

      {}
      <div className="flex border-b border-borderLight gap-6">
        <button
          onClick={() => setActiveTab('teachers')}
          className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'teachers' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
        >
          Pembimbing Rayon ({teachers.length})
        </button>
        <button
          onClick={() => setActiveTab('students')}
          className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'students' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
        >
          Siswa & Alumni ({students.length})
        </button>
      </div>

      {}
      <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm">
        {activeTab === 'teachers' ? (
          <Table columns={teacherColumns} data={teachers} searchPlaceholder="Cari pembimbing..." exportFilename="Daftar_Pembimbing_Rayon" />
        ) : (
          <Table
            columns={studentColumns}
            data={students}
            searchPlaceholder="Cari siswa..."
            exportFilename="Daftar_Siswa"
            filterOptions={[
              { columnHeader: 'Rombel', options: Array.from(new Set(students.map(s => s.classroom?.name).filter(Boolean))) },
              { columnHeader: 'Status', options: ['Active', 'Alumni', 'DropOut'] }
            ]}
          />
        )}
      </div>

      {}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingItem ? 'Edit Akun' : 'Tambah Akun'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Nama Lengkap</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
              />
            </div>

            {!editingItem && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Password</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">No. Telepon</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
              />
            </div>

            {activeTab === 'teachers' ? (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">NIP</label>
                <input
                  type="text"
                  required
                  value={formData.nip}
                  onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
            ) : (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">NIS</label>
                  <input
                    type="text"
                    required
                    value={formData.nis}
                    onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                    className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Rombel</label>
                  <select
                    required
                    value={formData.classroomId}
                    onChange={(e) => setFormData({ ...formData, classroomId: e.target.value })}
                    className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="">Pilih Rombel...</option>
                    {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Tahun Akademik</label>
                  <select
                    required
                    value={formData.academicYearId}
                    onChange={(e) => setFormData({ ...formData, academicYearId: e.target.value })}
                    className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="">Pilih Tahun...</option>
                    {academicYears.map(y => <option key={y.id} value={y.id}>{y.year} - {y.semester}</option>)}
                  </select>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Alamat Rumah</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    rows={2}
                  />
                </div>
              </>
            )}

            {editingItem && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Status Akun</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="Active">Aktif</option>
                  <option value="Inactive">Nonaktif</option>
                </select>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition"
          >
            Simpan Data
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default UserManagement;
