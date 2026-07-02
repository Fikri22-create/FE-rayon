import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Table from '../../components/Table.jsx';
import Modal from '../../components/Modal.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import useAuth from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';
import { Plus, Check, Eye } from 'lucide-react';

const ActivityPanel = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('activities');
  const [activities, setActivities] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', dateStart: '', dateEnd: '', type: 'Mentoring',
    activityId: '', roleInActivity: '', feedback: '', rating: 80, status: 'Approved'
  });
  const [photo, setPhoto] = useState(null);

  const [valModalOpen, setValModalOpen] = useState(false);
  const [validatingSub, setValidatingSub] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [actRes, subRes] = await Promise.all([
        api.get('/activities/activities'),
        api.get('/activities/submissions')
      ]);
      setActivities(actRes.data.data);
      setSubmissions(subRes.data.data);
    } catch (err) {
      toast.error('Gagal mengambil data kegiatan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setFormData({
      title: '', description: '', dateStart: '', dateEnd: '', type: 'Mentoring',
      activityId: activities[0]?.id || '', roleInActivity: '', feedback: '', rating: 80, status: 'Approved'
    });
    setPhoto(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (activeTab === 'activities') {
        await api.post('/activities/activities', formData);
        toast.success('Kegiatan berhasil dibuat');
      } else {
        const data = new FormData();
        data.append('activityId', formData.activityId);
        data.append('description', formData.description);
        data.append('roleInActivity', formData.roleInActivity);
        if (photo) data.append('photo', photo);

        await api.post('/activities/submissions', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Dokumentasi kegiatan berhasil diunggah');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleOpenValidation = (sub) => {
    setValidatingSub(sub);
    setFormData({ ...formData, rating: 80, feedback: '', status: 'Approved' });
    setValModalOpen(true);
  };

  const handleValidationSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/activities/submissions/${validatingSub.id}/validate`, {
        rating: formData.rating,
        feedback: formData.feedback,
        status: formData.status
      });
      toast.success('Dokumentasi berhasil divalidasi');
      setValModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error('Gagal memvalidasi dokumentasi');
    }
  };

  const activityColumns = [
    { header: 'Nama Kegiatan', accessor: (row) => row.title, sortable: true },
    { header: 'Kategori', accessor: (row) => row.type, sortable: true },
    { header: 'Tanggal Mulai', accessor: (row) => new Date(row.dateStart).toLocaleString() },
    { header: 'Status', accessor: (row) => row.status, sortable: true }
  ];

  const submissionColumns = [
    { header: 'Kegiatan', accessor: (row) => row.activity?.title, sortable: true },
    { header: 'Siswa', accessor: (row) => row.student?.name, sortable: true },
    { header: 'Peran', accessor: (row) => row.roleInActivity },
    {
      header: 'Foto Dokumentasi',
      accessor: (row) => row.photoUrl,
      render: (row) => row.photoUrl ? (
        <a href={`http://localhost:5000${row.photoUrl}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-primary hover:underline">Lihat Foto</a>
      ) : '-'
    },
    { header: 'Nilai (Rating)', accessor: (row) => row.rating || '-', sortable: true },
    { header: 'Status', accessor: (row) => row.status, sortable: true },
    ...(user.role !== 'Siswa' ? [{
      header: 'Validasi',
      accessor: (row) => row.id,
      render: (row) => row.status === 'Pending' ? (
        <button onClick={() => handleOpenValidation(row)} className="flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-success hover:bg-emerald-100 transition">
          <Check className="h-3.5 w-3.5" />
          Penilaian
        </button>
      ) : <span className="text-xs text-slate-400 font-semibold">Tervalidasi</span>
    }] : [])
  ];

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-secondary">Kegiatan Rayon</h1>
          <p className="text-slate-400 text-sm font-semibold">Kelola agenda kerja bakti, bakti sosial, mentoring, dan verifikasi dokumentasi kegiatan siswa.</p>
        </div>
        {(user.role !== 'Siswa' || activeTab === 'submissions') && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" />
            {activeTab === 'activities' ? 'Tambah Kegiatan' : 'Unggah Dokumentasi'}
          </button>
        )}
      </div>

      {}
      <div className="flex border-b border-borderLight gap-6">
        <button onClick={() => setActiveTab('activities')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'activities' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Daftar Kegiatan</button>
        <button onClick={() => setActiveTab('submissions')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'submissions' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Dokumentasi & Nilai</button>
      </div>

      <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm">
        {activeTab === 'activities' && <Table columns={activityColumns} data={activities} searchPlaceholder="Cari kegiatan..." exportFilename="Daftar_Kegiatan_Sekolah" />}
        {activeTab === 'submissions' && <Table columns={submissionColumns} data={submissions} searchPlaceholder="Cari dokumentasi..." exportFilename="Laporan_Kegiatan_Siswa" />}
      </div>

      {}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={activeTab === 'activities' ? 'Tambah Kegiatan Rayon' : 'Unggah Bukti Kegiatan'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'activities' ? (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Kegiatan</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Jenis Kegiatan</label>
                <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="Kerja Bakti">Kerja Bakti</option>
                  <option value="Bakti Sosial">Bakti Sosial</option>
                  <option value="Jumat Bersih">Jumat Bersih</option>
                  <option value="Donor Darah">Donor Darah</option>
                  <option value="Seminar">Seminar</option>
                  <option value="Mentoring">Mentoring</option>
                  <option value="Lomba">Lomba</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Waktu Mulai</label>
                <input type="datetime-local" required value={formData.dateStart} onChange={(e) => setFormData({ ...formData, dateStart: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Waktu Selesai</label>
                <input type="datetime-local" required value={formData.dateEnd} onChange={(e) => setFormData({ ...formData, dateEnd: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Deskripsi Kegiatan</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={3} />
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Pilih Kegiatan</label>
                <select required value={formData.activityId} onChange={(e) => setFormData({ ...formData, activityId: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih Kegiatan...</option>
                  {activities.map(a => <option key={a.id} value={a.id}>{a.title}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Peran Saya dalam Kegiatan</label>
                <input type="text" required placeholder="Contoh: Ketua Pelaksana, Anggota, Dokumentasi" value={formData.roleInActivity} onChange={(e) => setFormData({ ...formData, roleInActivity: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Foto Bukti (JPG/PNG)</label>
                <input type="file" required accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} className="w-full text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-bold file:text-primary hover:file:bg-blue-100" />
              </div>
            </>
          )}
          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Simpan</button>
        </form>
      </Modal>
      <Modal isOpen={valModalOpen} onClose={() => setValModalOpen(false)} title="Berikan Penilaian & Validasi">
        <form onSubmit={handleValidationSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Rating Penilaian (1 - 100)</label>
            <input type="number" required min="1" max="100" value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Status Kelayakan</label>
            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
              <option value="Approved">Setujui (Approved)</option>
              <option value="Rejected">Tolak (Rejected)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Umpan Balik (Feedback)</label>
            <textarea value={formData.feedback} onChange={(e) => setFormData({ ...formData, feedback: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={3} placeholder="Masukkan catatan pembinaan..." />
          </div>
          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Kirim Nilai</button>
        </form>
      </Modal>
    </div>
  );
};

export default ActivityPanel;
