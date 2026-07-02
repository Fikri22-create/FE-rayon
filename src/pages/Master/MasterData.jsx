import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Table from '../../components/Table.jsx';
import Modal from '../../components/Modal.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const MasterData = () => {
  const [activeTab, setActiveTab] = useState('majors');
  const [teachers, setTeachers] = useState([]);
  const [rayons, setRayons] = useState([]);
  const [majors, setMajors] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '', teacherId: '', description: '', majorId: '', year: '', semester: 'Ganjil', status: 'Inactive'
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tRes, rRes, mRes, cRes, aRes] = await Promise.all([
        api.get('/users/teachers'),
        api.get('/master/rayons'),
        api.get('/master/majors'),
        api.get('/master/classrooms'),
        api.get('/master/academic-years')
      ]);
      setTeachers(tRes.data.data);
      setRayons(rRes.data.data);
      setMajors(mRes.data.data);
      setClassrooms(cRes.data.data);
      setAcademicYears(aRes.data.data);
    } catch (err) {
      toast.error('Gagal mengambil data master');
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
      name: '', teacherId: '', description: '', majorId: '', year: '', semester: 'Ganjil', status: 'Inactive'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      teacherId: item.teacherId || '',
      description: item.description || '',
      majorId: item.majorId || '',
      year: item.year || '',
      semester: item.semester || 'Ganjil',
      status: item.status || 'Inactive'
    });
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
              await api.delete(`/master/${activeTab}/${id}`);
              toast.success('Data master berhasil dihapus');
              fetchData();
            } catch (err) {
              toast.error('Gagal menghapus data master');
            }
          }} className="px-2.5 py-1 text-xs font-bold bg-danger text-white rounded-lg hover:bg-red-600 transition">Hapus</button>
        </div>
      </div>
    ), { position: 'top-center' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/master/${activeTab}/${editingItem.id}`, formData);
        toast.success('Data berhasil diperbarui');
      } else {
        await api.post(`/master/${activeTab}`, formData);
        toast.success('Data berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const rayonColumns = [
    { header: 'Nama Rayon', accessor: (row) => row.name, sortable: true },
    { header: 'Pembimbing Rayon', accessor: (row) => row.teacher?.name, sortable: true },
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

  const majorColumns = [
    { header: 'Nama Kompetensi Keahlian', accessor: (row) => row.name, sortable: true },
    { header: 'Keterangan', accessor: (row) => row.description || '-' },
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

  const classroomColumns = [
    { header: 'Nama Rombel', accessor: (row) => row.name, sortable: true },
    { header: 'Jurusan / Bidang Keahlian', accessor: (row) => row.major?.name, sortable: true },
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

  const yearColumns = [
    { header: 'Tahun Pelajaran', accessor: (row) => row.year, sortable: true },
    { header: 'Semester', accessor: (row) => row.semester, sortable: true },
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
          <h1 className="text-2xl font-black text-secondary">Master Data</h1>
          <p className="text-slate-400 text-sm font-semibold">Konfigurasi wilayah, jurusan, kelas, dan tahun akademik.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
        >
          <Plus className="h-4 w-4" />
          Tambah Data
        </button>
      </div>
      {}
      <div className="flex border-b border-borderLight gap-6 mb-4">
        <button onClick={() => setActiveTab('majors')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'majors' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Jurusan</button>
        <button onClick={() => setActiveTab('classrooms')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'classrooms' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Rombel</button>
        <button onClick={() => setActiveTab('academic-years')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'academic-years' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Tahun Akademik</button>
      </div>
      {}
      <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm">
        {activeTab === 'rayons' && <Table columns={rayonColumns} data={rayons} searchPlaceholder="Cari rayon..." exportFilename="Master_Rayon" />}
        {activeTab === 'majors' && <Table columns={majorColumns} data={majors} searchPlaceholder="Cari jurusan..." exportFilename="Master_Jurusan" />}
        {activeTab === 'classrooms' && <Table columns={classroomColumns} data={classrooms} searchPlaceholder="Cari rombel..." exportFilename="Master_Rombel" />}
        {activeTab === 'academic-years' && <Table columns={yearColumns} data={academicYears} searchPlaceholder="Cari tahun ajaran..." exportFilename="Master_Tahun_Akademik" />}
      </div>

      {}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingItem ? 'Edit Data Master' : 'Tambah Data Master'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'rayons' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Rayon</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Pembimbing Rayon</label>
                <select required value={formData.teacherId} onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="">Pilih Pembimbing...</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            </>
          )}

          {activeTab === 'majors' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Kompetensi Keahlian</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Deskripsi</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" rows={3} />
              </div>
            </>
          )}

          {activeTab === 'classrooms' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Rombel</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Jurusan Keahlian</label>
                <select required value={formData.majorId} onChange={(e) => setFormData({ ...formData, majorId: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="">Pilih Jurusan...</option>
                  {majors.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </>
          )}

          {activeTab === 'academic-years' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Tahun Ajaran</label>
                <input type="text" required placeholder="Contoh: 2025/2026" value={formData.year} onChange={(e) => setFormData({ ...formData, year: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Semester</label>
                <select value={formData.semester} onChange={(e) => setFormData({ ...formData, semester: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Status Aktif</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="Active">Aktif</option>
                  <option value="Inactive">Nonaktif</option>
                </select>
              </div>
            </>
          )}

          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Simpan Konfigurasi</button>
        </form>
      </Modal>
    </div>
  );
};

export default MasterData;
