import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, HelpCircle, Users, Save, Plus, Trash2, Edit2, X, Image, GripVertical, Eye, EyeOff } from 'lucide-react';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'hero', label: 'Hero & Umum', icon: Settings },
  { id: 'profil', label: 'Profil & Kontak', icon: Image },
  { id: 'struktur', label: 'Struktur Organisasi', icon: Users },
  { id: 'faq', label: 'FAQ', icon: HelpCircle },
];

const InputField = ({ label, name, value, onChange, type = 'text', placeholder }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</label>
    {type === 'textarea' ? (
      <textarea
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        rows={4}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition resize-none"
      />
    ) : (
      <input
        type={type}
        name={name}
        value={value || ''}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition"
      />
    )}
  </div>
);

const HeroTab = ({ settings, onSave }) => {
  const [form, setForm] = useState(settings);
  const [heroPreview, setHeroPreview] = useState(settings.hero_image || '');
  const fileRef = useRef();

  useEffect(() => { setForm(settings); setHeroPreview(settings.hero_image || ''); }, [settings]);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleHeroFile = e => {
    const file = e.target.files[0];
    if (file) {
      setHeroPreview(URL.createObjectURL(file));
      setForm(prev => ({ ...prev, _heroFile: file }));
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    await onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <InputField label="Judul Hero" name="hero_title" value={form.hero_title} onChange={handleChange} placeholder="Contoh: Portal Pembinaan Cicurug 10" />
        <InputField label="Motto Rayon" name="hero_motto" value={form.hero_motto} onChange={handleChange} placeholder="Contoh: Disiplin di Hati, Prestasi Tiada Henti!" />
        <div className="md:col-span-2">
          <InputField label="Deskripsi Hero" name="hero_description" value={form.hero_description} onChange={handleChange} type="textarea" placeholder="Deskripsi singkat di bawah judul hero..." />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Gambar Hero Banner</label>
        <div
          className="relative flex h-40 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50 hover:border-blue-400 hover:bg-blue-100/50 transition"
          onClick={() => fileRef.current?.click()}
        >
          {heroPreview ? (
            <img src={heroPreview?.startsWith('http') ? heroPreview : `http://localhost:5000${heroPreview}`} alt="Hero" className="h-full w-full object-cover" />
          ) : (
            <div className="text-center text-blue-400">
              <Image className="mx-auto mb-2 h-8 w-8" />
              <p className="text-xs font-semibold">Klik untuk unggah gambar</p>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" onChange={handleHeroFile} className="hidden" />
        </div>
      </div>
      
      <div className="flex justify-end pt-4">
        <button type="submit" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/20 hover:bg-blue-700 transition">
          Simpan Pengaturan
        </button>
      </div>
    </form>
  );
};

const ProfilTab = () => (
  <div className="py-12 text-center text-slate-500">
    <Image className="mx-auto h-12 w-12 text-slate-300 mb-3" />
    <p className="font-semibold text-sm">Fitur Profil & Kontak sedang dalam tahap pengembangan.</p>
  </div>
);

const StrukturTab = () => (
  <div className="py-12 text-center text-slate-500">
    <Users className="mx-auto h-12 w-12 text-slate-300 mb-3" />
    <p className="font-semibold text-sm">Fitur Struktur Organisasi sedang dalam tahap pengembangan.</p>
  </div>
);

const FaqTab = () => (
  <div className="py-12 text-center text-slate-500">
    <HelpCircle className="mx-auto h-12 w-12 text-slate-300 mb-3" />
    <p className="font-semibold text-sm">Fitur FAQ sedang dalam tahap pengembangan.</p>
  </div>
);

const CmsPanel = () => {
  const [activeTab, setActiveTab] = useState('hero');
  const [settings, setSettings] = useState({});
  const [loadingSettings, setLoadingSettings] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/cms/settings');
      setSettings(res.data.data);
    } catch (err) {
      toast.error('Gagal mengambil pengaturan');
    } finally {
      setLoadingSettings(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveSettings = async (formData) => {
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === '_heroFile') data.append('hero_image', formData[key]);
        else data.append(key, formData[key]);
      });
      await api.put('/cms/settings', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Pengaturan berhasil disimpan');
      fetchSettings();
    } catch (err) {
      toast.error('Gagal menyimpan pengaturan');
    }
  };

  const activeTabObj = TABS.find(t => t.id === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Kelola Website & CMS</h1>
          <p className="mt-1 text-sm text-slate-500">Ubah konten Landing Page, FAQ, dan Struktur Organisasi Rayon Cicurug 10</p>
        </div>
      </div>

      <div className="flex gap-1 rounded-2xl bg-slate-100 p-1.5">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 border-b border-slate-100 pb-4">
          <h2 className="font-bold text-slate-800">{activeTabObj?.label}</h2>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {loadingSettings && activeTab === 'hero' ? (
              <div className="py-16 text-center text-slate-400">Memuat pengaturan...</div>
            ) : activeTab === 'hero' ? (
              <HeroTab settings={settings} onSave={handleSaveSettings} />
            ) : activeTab === 'profil' ? (
              <ProfilTab />
            ) : activeTab === 'struktur' ? (
              <StrukturTab />
            ) : (
              <FaqTab />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CmsPanel;
