import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Table from '../../components/Table.jsx';
import Modal from '../../components/Modal.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import useAuth from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';
import { Plus, Check, Trash2 } from 'lucide-react';

const ConsultationPanel = () => {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    teacherId: '', studentId: '', date: '', issue: '', solution: '', status: 'Scheduled'
  });

  const [resModalOpen, setResModalOpen] = useState(false);
  const [resolvingItem, setResolvingItem] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, tRes, sRes] = await Promise.all([
        api.get('/operational/consultations'),
        api.get('/users/teachers'),
        api.get('/users/students')
      ]);
      setConsultations(cRes.data.data);
      setTeachers(tRes.data.data);
      setStudents(sRes.data.data);
    } catch (err) {
      toast.error('Gagal mengambil jadwal konseling');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setFormData({
      teacherId: teachers[0]?.id || '',
      studentId: students[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      issue: '',
      solution: '',
      status: 'Scheduled'
    });
    setModalOpen(true);
  };

  const handleDelete = (id) => {
    toast((t) => (
      <div className="space-y-2">
        <p className="text-xs font-bold text-secondary">Hapus jadwal konseling ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-2.5 py-1 text-xs font-bold bg-slate-100 rounded-lg text-slate-500 hover:bg-slate-200 transition">Batal</button>
          <button onClick={async () => {
            toast.dismiss(t.id);
            try {
              await api.delete(`/operational/consultations/${id}`);
              toast.success('Jadwal konseling berhasil dihapus');
              fetchData();
            } catch (err) {
              toast.error('Gagal menghapus jadwal');
            }
          }} className="px-2.5 py-1 text-xs font-bold bg-danger text-white rounded-lg hover:bg-red-600 transition">Hapus</button>
        </div>
      </div>
    ), { position: 'top-center' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/operational/consultations', formData);
      toast.success('Jadwal konseling berhasil diajukan');
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error('Gagal mengajukan konseling');
    }
  };

  const handleOpenResolve = (item) => {
    setResolvingItem(item);
    setFormData({ ...formData, solution: '', status: 'Resolved' });
    setResModalOpen(true);
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/operational/consultations/${resolvingItem.id}`, {
        solution: formData.solution,
        status: formData.status
      });
      toast.success('Konseling selesai diselesaikan');
      setResModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error('Gagal menyimpan solusi konseling');
    }
  };

  const columns = [
    { header: 'Tanggal', accessor: (row) => row.date, sortable: true },
    { header: 'Siswa', accessor: (row) => row.student?.name || 'N/A', sortable: true },
    { header: 'Pembimbing', accessor: (row) => row.teacher?.name || 'N/A' },
    { header: 'Masalah / Keluhan', accessor: (row) => row.issue },
    { header: 'Solusi / Umpan Balik', accessor: (row) => row.solution || '-' },
    { header: 'Status', accessor: (row) => row.status, sortable: true },
    {
      header: 'Aksi',
      accessor: (row) => row.id,
      render: (row) => (
        <div className="flex gap-2">
          {user.role !== 'Siswa' && row.status === 'Scheduled' && (
            <button onClick={() => handleOpenResolve(row)} className="flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-success hover:bg-emerald-100 transition">
              <Check className="h-3.5 w-3.5" />
              Selesai
            </button>
          )}
          {user.role === 'Admin' && (
            <button onClick={() => handleDelete(row.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
          )}
        </div>
      )
    }
  ];

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-secondary">Konseling & BK</h1>
          <p className="text-slate-400 text-sm font-semibold">Jadwalkan sesi bimbingan konseling dan dokumentasikan solusi pemecahan masalah siswa.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
        >
          <Plus className="h-4 w-4" />
          Ajukan Konseling
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm">
        <Table columns={columns} data={consultations} searchPlaceholder="Cari jadwal konseling..." exportFilename="Laporan_Konseling_Siswa" />
      </div>

      {}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Ajukan Jadwal Konseling">
        <form onSubmit={handleSubmit} className="space-y-4">
          {user.role === 'Admin' || user.role === 'Pembimbing Rayon' ? (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Siswa Terkait</label>
              <select required value={formData.studentId} onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
                <option value="">Pilih Siswa...</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          ) : null}

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Pilih Guru / Pembimbing</label>
            <select required value={formData.teacherId} onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
              <option value="">Pilih Pembimbing...</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Tanggal Konseling</label>
            <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Masalah / Keluhan</label>
            <textarea required value={formData.issue} onChange={(e) => setFormData({ ...formData, issue: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={4} placeholder="Jelaskan secara ringkas topik konseling yang ingin diajukan..." />
          </div>

          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Kirim Pengajuan</button>
        </form>
      </Modal>

      {}
      <Modal isOpen={resModalOpen} onClose={() => setResModalOpen(false)} title="Penyelesaian Konseling">
        <form onSubmit={handleResolveSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Status Akhir</label>
            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
              <option value="Resolved">Diselesaikan (Resolved)</option>
              <option value="InProgress">Sedang Berlangsung (InProgress)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Solusi / Umpan Balik</label>
            <textarea required value={formData.solution} onChange={(e) => setFormData({ ...formData, solution: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={4} placeholder="Tuliskan saran, solusi, atau umpan balik konseling..." />
          </div>
          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Simpan Solusi</button>
        </form>
      </Modal>
    </div>
  );
};

export default ConsultationPanel;
