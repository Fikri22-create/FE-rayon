import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Modal from '../../components/Modal.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import useAuth from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';
import { Plus, Bell, Trash2, Download } from 'lucide-react';

const AnnouncementPanel = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', targetRole: 'All' });
  const [file, setFile] = useState(null);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements');
      setAnnouncements(res.data.data);
    } catch (err) {
      toast.error('Gagal mengambil pengumuman');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleOpenAdd = () => {
    setFormData({ title: '', content: '', targetRole: 'All' });
    setFile(null);
    setModalOpen(true);
  };

  const handleDelete = (id) => {
    toast((t) => (
      <div className="space-y-2">
        <p className="text-xs font-bold text-secondary">Hapus pengumuman ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-2.5 py-1 text-xs font-bold bg-slate-100 rounded-lg text-slate-500 hover:bg-slate-200 transition">Batal</button>
          <button onClick={async () => {
            toast.dismiss(t.id);
            try {
              await api.delete(`/announcements/${id}`);
              toast.success('Pengumuman berhasil dihapus');
              fetchAnnouncements();
            } catch (err) {
              toast.error('Gagal menghapus pengumuman');
            }
          }} className="px-2.5 py-1 text-xs font-bold bg-danger text-white rounded-lg hover:bg-red-600 transition">Hapus</button>
        </div>
      </div>
    ), { position: 'top-center' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('content', formData.content);
      data.append('targetRole', formData.targetRole);
      if (file) data.append('file', file);

      await api.post('/announcements', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Pengumuman berhasil diterbitkan');
      setModalOpen(false);
      fetchAnnouncements();
    } catch (err) {
      toast.error('Gagal membuat pengumuman');
    }
  };

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-secondary">Pengumuman Sekolah</h1>
          <p className="text-slate-400 text-sm font-semibold">Tinjau informasi terbaru, instruksi, dan agenda sekolah secara berkala.</p>
        </div>
        {user.role === 'Pembimbing Rayon' ? (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" />
            Tulis Pengumuman
          </button>
        ) : null}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {announcements.length > 0 ? (
          announcements.map((item) => (
            <div key={item.id} className="relative rounded-2xl border border-borderLight bg-white p-6 shadow-sm space-y-4 hover:shadow-md transition">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 border border-blue-100 p-2.5 text-primary">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-secondary text-base">{item.title}</h3>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Untuk: {item.targetRole} | {new Date(item.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                {user.role === 'Pembimbing Rayon' && (
                  <button onClick={() => handleDelete(item.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                )}
              </div>

              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{item.content}</p>

              {item.fileUrl && (
                <div className="pt-2">
                  <a
                    href={`http://localhost:5000${item.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-borderLight bg-slate-50 px-4 py-2 text-xs font-bold text-secondary hover:bg-slate-100 transition"
                  >
                    <Download className="h-4 w-4 text-slate-400" />
                    Unduh Lampiran File
                  </a>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center py-20 border border-dashed border-borderLight bg-white rounded-3xl">
            <p className="text-slate-400 font-semibold text-sm">Belum ada pengumuman untuk Anda.</p>
          </div>
        )}
      </div>

      {}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Buat Pengumuman Baru">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Judul Pengumuman</label>
            <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Target Pembaca</label>
            <select value={formData.targetRole} onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary">
              <option value="All">Semua Pengguna</option>
              <option value="Siswa">Siswa Only</option>
              <option value="Alumni">Alumni Only</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Lampiran File (PDF/Gambar)</label>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} className="w-full text-sm text-slate-500" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Isi Pengumuman</label>
            <textarea required value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={6} placeholder="Tuliskan berita secara rinci..." />
          </div>

          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Publikasikan Pengumuman</button>
        </form>
      </Modal>
    </div>
  );
};

export default AnnouncementPanel;
