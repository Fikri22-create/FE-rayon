import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Modal from '../../components/Modal.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import useAuth from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Image as ImageIcon, Edit2, Trash2, X, Eye } from 'lucide-react';

const CATEGORIES = ['Semua', 'Kegiatan', 'Prestasi', 'Bakti Sosial', 'Kerja Bakti', 'Jumat Bersih', 'Seminar', 'Lomba'];

const RayonGallery = () => {
  const { user } = useAuth();
  const isPembimbing = user?.role === 'Pembimbing Rayon';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [lightboxImage, setLightboxImage] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [formData, setFormData] = useState({ title: '', category: 'Kegiatan', description: '', date: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const res = await api.get('/gallery');
      setItems(res.data.data);
    } catch (err) {
      toast.error('Gagal mengambil data galeri');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGallery(); }, []);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result);
    reader.readAsDataURL(f);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({ title: '', category: 'Kegiatan', description: '', date: new Date().toISOString().split('T')[0] });
    setFile(null);
    setPreviewUrl(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      category: item.category,
      description: item.description || '',
      date: item.date ? item.date.split('T')[0] : ''
    });
    setFile(null);
    setPreviewUrl(item.photoUrl?.startsWith('http') ? item.photoUrl : `http://localhost:5000${item.photoUrl}`);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingItem && !file) return toast.error('Foto wajib diunggah');
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('category', formData.category);
      data.append('description', formData.description);
      data.append('date', formData.date);
      if (file) data.append('photo', file);

      if (editingItem) {
        await api.put(`/gallery/${editingItem.id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Foto galeri berhasil diperbarui');
      } else {
        await api.post('/gallery', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Foto galeri berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchGallery();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan data galeri');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/gallery/${deleteConfirm.id}`);
      toast.success('Foto galeri berhasil dihapus');
      fetchGallery();
    } catch (err) {
      toast.error('Gagal menghapus foto galeri');
    }
  };

  const filtered = items.filter(item => {
    const matchCat = selectedCategory === 'Semua' || item.category === selectedCategory;
    const matchSearch = !search || item.title.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-secondary">Galeri Rayon Cicurug 10</h1>
          <p className="text-slate-400 text-sm font-semibold mt-0.5">
            {isPembimbing ? 'Kelola dokumentasi visual kegiatan rayon.' : 'Arsip dokumentasi visual kegiatan Rayon Cicurug 10.'}
          </p>
        </div>
        {isPembimbing && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition shrink-0"
          >
            <Plus className="h-4 w-4" />
            Tambah Foto
          </button>
        )}
      </div>

      {}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${selectedCategory === cat ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-white border border-borderLight text-slate-500 hover:bg-slate-50'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Cari foto..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full rounded-xl border border-borderLight bg-white py-2 pl-10 pr-4 text-sm focus:border-primary focus:outline-none shadow-sm"
        />
      </div>

      {}
      {filtered.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.93 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.93 }}
                transition={{ duration: 0.25 }}
                className="group relative overflow-hidden rounded-2xl border border-borderLight bg-white shadow-sm hover:shadow-lg transition-all"
              >
                <div
                  className="aspect-[4/3] w-full overflow-hidden bg-slate-100 cursor-pointer"
                  onClick={() => setLightboxImage(item)}
                >
                  <img
                    src={item.photoUrl?.startsWith('http') ? item.photoUrl : `http://localhost:5000${item.photoUrl}`}
                    alt={item.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition duration-400"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Eye className="h-8 w-8 text-white" />
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <span className="text-[10px] font-bold text-primary bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                    {item.category}
                  </span>
                  <h4 className="font-bold text-secondary text-sm leading-tight line-clamp-1">{item.title}</h4>
                  {item.description && (
                    <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">{item.description}</p>
                  )}
                  <p className="text-[11px] text-slate-400 font-semibold">
                    {item.date ? new Date(item.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
                  </p>
                  {isPembimbing && (
                    <div className="flex gap-2 pt-1">
                      <button onClick={() => handleOpenEdit(item)} className="p-1.5 text-primary hover:bg-blue-50 rounded-lg transition">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDeleteConfirm({ open: true, id: item.id })} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg transition">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 border border-dashed border-borderLight bg-white rounded-3xl space-y-3">
          <ImageIcon className="h-12 w-12 text-slate-200" />
          <p className="text-slate-400 font-semibold text-sm">Belum ada foto galeri{selectedCategory !== 'Semua' ? ` untuk kategori "${selectedCategory}"` : ''}.</p>
          {isPembimbing && (
            <button onClick={handleOpenAdd} className="mt-2 rounded-xl bg-primary px-5 py-2 text-sm font-bold text-white hover:bg-blue-700 transition">
              Tambah Foto Pertama
            </button>
          )}
        </div>
      )}

      {}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setLightboxImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative bg-white rounded-3xl overflow-hidden max-w-3xl w-full shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <button onClick={() => setLightboxImage(null)} className="absolute top-4 right-4 z-10 h-10 w-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/85 transition">
                <X className="h-5 w-5" />
              </button>
              <div className="aspect-[4/3] bg-slate-900">
                <img
                  src={lightboxImage.photoUrl?.startsWith('http') ? lightboxImage.photoUrl : `http://localhost:5000${lightboxImage.photoUrl}`}
                  alt={lightboxImage.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-6 space-y-2">
                <span className="text-[10px] font-bold text-primary bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg uppercase tracking-wider">{lightboxImage.category}</span>
                <h3 className="text-xl font-black text-secondary">{lightboxImage.title}</h3>
                {lightboxImage.description && <p className="text-slate-500 text-sm leading-relaxed">{lightboxImage.description}</p>}
                <p className="text-xs text-slate-400 font-semibold">{lightboxImage.date ? new Date(lightboxImage.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {}
      {isPembimbing && (
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingItem ? 'Edit Foto Galeri' : 'Tambah Foto Galeri'}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Judul Foto</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="Contoh: Bakti Sosial Ramadhan 2026"
                className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Kategori</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                >
                  {CATEGORIES.filter(c => c !== 'Semua').map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Tanggal</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Deskripsi (opsional)</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                placeholder="Keterangan singkat tentang foto ini..."
                className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Foto {!editingItem && <span className="text-danger">*</span>}</label>
              <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-bold file:text-primary hover:file:bg-blue-100" />
            </div>
            
            <div className="pt-4 flex justify-end gap-3 border-t border-borderLight mt-6">
              <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-borderLight text-sm font-bold text-slate-600 hover:bg-slate-50 transition">Batal</button>
              <button type="submit" disabled={submitting} className="px-5 py-2.5 rounded-xl bg-primary text-sm font-bold text-white hover:bg-blue-700 transition shadow-md disabled:opacity-50">
                {submitting ? 'Menyimpan...' : 'Simpan Foto'}
              </button>
            </div>
          </form>
        </Modal>
      )}
      <ConfirmModal
        isOpen={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        title="Hapus Foto Galeri"
        message="Apakah Anda yakin ingin menghapus foto ini dari galeri? Tindakan ini tidak dapat dibatalkan."
        confirmText="Ya, Hapus"
        isDanger={true}
      />
    </div>
  );
};

export default RayonGallery;
