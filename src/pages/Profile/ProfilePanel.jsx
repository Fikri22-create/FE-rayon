import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth.js';
import api from '../../services/api.js';
import toast from 'react-hot-toast';
import { User, KeyRound, Save, Camera, Tag, BookOpen, Layers } from 'lucide-react';

const ProfilePanel = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.student?.name || user?.teacher?.name || 'User',
    phone: user?.student?.phone || user?.teacher?.phone || '',
    email: user?.email || '',
    password: '',
    address: user?.student?.address || '',
    bio: user?.student?.bio || '',
    skills: user?.student?.skills || '',
    boardRole: user?.student?.boardRole || ''
  });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [previewAvatar, setPreviewAvatar] = useState(null);

  const getAvatarUrl = (url) => {
    if (previewAvatar) return previewAvatar;
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5000${url}?t=${new Date().getTime()}`;
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB');
      return;
    }

    setPreviewAvatar(URL.createObjectURL(file));
    setFormData((prev) => ({ ...prev, _avatarFile: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let latestUser = { ...user };

      if (formData._avatarFile) {
        const formDataUpload = new FormData();
        formDataUpload.append('avatar', formData._avatarFile);
        const imgRes = await api.put('/users/profile-image', formDataUpload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        const newAvatarData = imgRes.data.data || {};
        updateUser(newAvatarData);
        latestUser = { ...latestUser, ...newAvatarData };
        setPreviewAvatar(null); 
      }

      const res = await api.put('/users/profile', {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        password: formData.password || undefined,
        address: formData.address,
        bio: formData.bio,
        skills: formData.skills,
        boardRole: formData.boardRole
      });
      
      updateUser(res.data.data || {});
      toast.success('Profil berhasil disimpan');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memperbarui profil');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black text-secondary tracking-tight">Profil Saya</h1>
        <p className="text-slate-400 text-sm font-semibold">Kelola informasi pribadi, bio, keahlian, dan foto profil Anda di sini.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {}
        <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="relative group">
            <div className="h-32 w-32 rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative shadow-inner">
              {user?.avatarUrl ? (
                <img
                  src={getAvatarUrl(user.avatarUrl)}
                  alt={formData.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-slate-400 font-black text-4xl uppercase">{user?.role[0]}</span>
              )}
              {uploading && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-xs font-bold">
                  Mengunggah...
                </div>
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 h-9 w-9 rounded-xl bg-primary text-white flex items-center justify-center cursor-pointer shadow-lg hover:bg-blue-700 transition">
              <Camera className="h-5 w-5" />
              <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
            </label>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-borderLight p-8 shadow-sm md:col-span-2 space-y-6">
          <h3 className="font-extrabold text-secondary text-lg flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Informasi Akun
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">No. Telepon</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Alamat Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Ganti Password (Opsional)</label>
                <input
                  type="password"
                  placeholder="Isi jika ingin mengganti"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition"
                />
              </div>

              {user?.student && (
                <>
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-slate-400" />
                      Bio Singkat
                    </label>
                    <textarea
                      placeholder="Tulis bio singkat tentang diri Anda..."
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      className="w-full rounded-xl border border-borderLight px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition"
                      rows={2}
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                      <Layers className="h-4 w-4 text-slate-400" />
                      Keahlian / Skills (Pisahkan dengan koma)
                    </label>
                    <input
                      type="text"
                      placeholder="contoh: HTML, CSS, JavaScript, React"
                      value={formData.skills}
                      onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                      className="w-full rounded-xl border border-borderLight px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Alamat Rumah</label>
                    <textarea
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full rounded-xl border border-borderLight px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition"
                      rows={2}
                    />
                  </div>
                </>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition w-full"
            >
              <Save className="h-4 w-4" />
              Simpan Perubahan Profil
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePanel;
