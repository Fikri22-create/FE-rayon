import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Table from '../../components/Table.jsx';
import Modal from '../../components/Modal.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import useAuth from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';
import { Plus, Trash2, Award, Briefcase, Printer, BookOpen, Sparkles, Edit3, Save } from 'lucide-react';

const PortfolioPanel = () => {
  const { user } = useAuth();
  const isPembimbing = user?.role === 'Pembimbing Rayon';
  const [activeTab, setActiveTab] = useState('achievements');
  const [achievements, setAchievements] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({ bio: '', skills: '' });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ bio: '', skills: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '', category: 'Project', level: 'Sekolah', description: '', date: '', studentId: ''
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [fileType, setFileType] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const promises = [
        api.get('/portfolios/achievements'),
        api.get('/portfolios/portfolios'),
      ];
      if (isPembimbing) promises.push(api.get('/users/students'));
      else promises.push(api.get('/auth/me'));

      const [achRes, portRes, thirdRes] = await Promise.all(promises);
      setAchievements(achRes.data.data);
      setPortfolios(portRes.data.data);
      if (isPembimbing) {
        setStudents(thirdRes.data.data);
      } else {
        const p = thirdRes.data.data;
        const bio = p?.student?.bio || '';
        const skills = p?.student?.skills || '';
        setProfile({ bio, skills });
        setProfileForm({ bio, skills });
      }
    } catch (err) {
      toast.error('Gagal mengambil data portofolio');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      category: activeTab === 'achievements' ? 'Akademik' : 'Project',
      level: 'Sekolah',
      description: '',
      date: new Date().toISOString().split('T')[0],
      studentId: students[0]?.id || ''
    });
    setFile(null);
    setFilePreview(null);
    setFileType(null);
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) {
      setFile(null);
      setFilePreview(null);
      setFileType(null);
      return;
    }

    const isImage = selected.type.startsWith('image/');
    const isPdf = selected.type === 'application/pdf';

    if (activeTab === 'achievements') {
      if (!isImage && !isPdf) {
        toast.error('Sertifikat prestasi harus berupa Gambar atau PDF');
        return;
      }
    } else {
      if (formData.category === 'Sertifikat') {
        if (!isImage && !isPdf) {
          toast.error('Sertifikat kompetensi harus berupa Gambar atau PDF');
          return;
        }
      } else {
        if (!isImage) {
          toast.error('Kategori karya ini hanya menerima file Gambar');
          return;
        }
      }
    }

    setFile(selected);
    setFileType(isPdf ? 'pdf' : 'image');
    setFilePreview(URL.createObjectURL(selected));
  };

  const handleDelete = (id) => {
    toast((t) => (
      <div className="space-y-2">
        <p className="text-xs font-bold text-secondary">Hapus item ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-2.5 py-1 text-xs font-bold bg-slate-100 rounded-lg text-slate-500 hover:bg-slate-200 transition">Batal</button>
          <button onClick={async () => {
            toast.dismiss(t.id);
            try {
              await api.delete(`/portfolios/${activeTab}/${id}`);
              toast.success('Item berhasil dihapus');
              fetchData();
            } catch (err) {
              toast.error('Gagal menghapus item');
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
      data.append('category', formData.category);
      data.append('description', formData.description);
      data.append('date', formData.date);
      if (formData.studentId) data.append('studentId', formData.studentId);
      
      if (activeTab === 'achievements') {
        data.append('level', formData.level);
        if (file) data.append('certificate', file);
        await api.post('/portfolios/achievements', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Prestasi berhasil disimpan');
      } else {
        if (file) data.append('file', file);
        await api.post('/portfolios/portfolios', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Item portofolio berhasil disimpan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan item');
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await api.put('/users/profile', { bio: profileForm.bio, skills: profileForm.skills });
      setProfile(profileForm);
      setEditingProfile(false);
      toast.success('Bio & Skill berhasil disimpan');
    } catch (err) {
      toast.error('Gagal menyimpan profil');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const achievementColumns = [
    { header: 'Nama Prestasi', accessor: (row) => row.title, sortable: true },
    { header: 'Kategori', accessor: (row) => row.category, sortable: true },
    { header: 'Tingkat', accessor: (row) => row.level, sortable: true },
    { header: 'Tanggal', accessor: (row) => row.date, sortable: true },
    {
      header: 'Aksi',
      accessor: (row) => row.id,
      render: (row) => (
        <button onClick={() => handleDelete(row.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
      )
    }
  ];

  const portfolioColumns = [
    { header: 'Nama Karya/Proyek', accessor: (row) => row.title, sortable: true },
    { header: 'Kategori', accessor: (row) => row.category, sortable: true },
    { header: 'Deskripsi', accessor: (row) => row.description || '-' },
    {
      header: 'Aksi',
      accessor: (row) => row.id,
      render: (row) => (
        <button onClick={() => handleDelete(row.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
      )
    }
  ];

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          aside, header, nav, button, select, input, .no-print {
            display: none !important;
          }
          .print-area {
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
        }
      `}</style>

      {}
      <div className="print-area bg-white rounded-2xl border border-borderLight p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-borderLight">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 bg-blue-50 border border-blue-100 text-primary rounded-2xl flex items-center justify-center font-black text-2xl">
              {user?.student?.name ? user.student.name[0] : 'S'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-secondary">{user?.student?.name || 'Profil Portofolio'}</h2>
              <p className="text-xs font-semibold text-slate-400">SMK Wikrama Bogor | Rayon Cicurug 10</p>
            </div>
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-xl bg-white border border-borderLight px-4 py-2 text-sm font-bold text-secondary hover:bg-slate-50 transition no-print"
          >
            <Printer className="h-4 w-4 text-slate-400" />
            Cetak PDF
          </button>
        </div>

        {}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Tentang Saya
                </h3>
                {!isPembimbing && (
                  <button
                    onClick={() => setEditingProfile(!editingProfile)}
                    className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-blue-700 transition no-print"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Bio & Skill
                  </button>
                )}
              </div>
              {editingProfile ? (
                <div className="space-y-3">
                  <textarea
                    value={profileForm.bio}
                    onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })}
                    rows={4}
                    placeholder="Tuliskan bio singkat tentang diri Anda..."
                    className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">Kompetensi / Skill (pisahkan dengan koma)</label>
                    <input
                      type="text"
                      value={profileForm.skills}
                      onChange={e => setProfileForm({ ...profileForm, skills: e.target.value })}
                      placeholder="Contoh: React.js, Node.js, MySQL"
                      className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleSaveProfile} disabled={savingProfile} className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition disabled:opacity-60">
                      <Save className="h-3.5 w-3.5" />
                      {savingProfile ? 'Menyimpan...' : 'Simpan'}
                    </button>
                    <button onClick={() => { setEditingProfile(false); setProfileForm(profile); }} className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition">Batal</button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  {profile.bio || 'Belum ada bio. Klik "Edit Bio & Skill" untuk menambahkan.'}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                Proyek & Hasil Karya
              </h3>
              <div className="space-y-3">
                {portfolios.map((port) => (
                  <div key={port.id} className="rounded-xl border border-borderLight p-4 space-y-1">
                    <span className="text-[10px] font-bold text-primary bg-blue-50 px-2.5 py-0.5 rounded">{port.category}</span>
                    <h4 className="font-bold text-secondary text-sm">{port.title}</h4>
                    <p className="text-xs text-slate-400 font-semibold">{port.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {}
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Kompetensi / Skill
              </h3>
              <div className="flex flex-wrap gap-2">
                {(profile.skills || 'Belum ada skill')
                  .split(',')
                  .map(s => s.trim())
                  .filter(Boolean)
                  .map((s, i) => (
                    <span key={i} className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600">{s}</span>
                  ))
                }
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" />
                Prestasi & Sertifikat
              </h3>
              <div className="space-y-3">
                {achievements.map((ach) => (
                  <div key={ach.id} className="rounded-xl border border-borderLight p-3.5 space-y-0.5 bg-slate-50/50">
                    <span className="text-[9px] font-bold text-slate-400">{ach.date}</span>
                    <h4 className="font-bold text-secondary text-xs">{ach.title}</h4>
                    <p className="text-[10px] text-slate-400 font-semibold">Tingkat {ach.level}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {}
      <div className="space-y-6 no-print">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-secondary">Kelola Item Portofolio</h3>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" />
            Tambah Data
          </button>
        </div>

        {}
        <div className="flex border-b border-borderLight gap-6">
          <button onClick={() => setActiveTab('achievements')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'achievements' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Sertifikat / Prestasi</button>
          <button onClick={() => setActiveTab('portfolios')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'portfolios' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Portofolio Karya</button>
        </div>

        <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm">
          {activeTab === 'achievements' && <Table columns={achievementColumns} data={achievements} searchPlaceholder="Cari sertifikat..." exportFilename="Prestasi_Portofolio" />}
          {activeTab === 'portfolios' && <Table columns={portfolioColumns} data={portfolios} searchPlaceholder="Cari karya..." exportFilename="Hasil_Karya_Portofolio" />}
        </div>
      </div>

      {}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={activeTab === 'achievements' ? 'Tambah Prestasi' : 'Tambah Portofolio Karya'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Judul Item</label>
            <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" />
          </div>

          {activeTab === 'achievements' ? (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Kategori</label>
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
                  <option value="Akademik">Akademik</option>
                  <option value="Non-Akademik">Non-Akademik</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Tingkatan</label>
                <select value={formData.level} onChange={(e) => setFormData({ ...formData, level: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
                  <option value="Sekolah">Sekolah</option>
                  <option value="Kabupaten">Kabupaten</option>
                  <option value="Provinsi">Provinsi</option>
                  <option value="Nasional">Nasional</option>
                  <option value="Internasional">Internasional</option>
                </select>
              </div>
            </>
          ) : (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Kategori Karya</label>
              <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
                <option value="Project">Project Tugas</option>
                <option value="Sertifikat">Sertifikat Kompetensi</option>
                <option value="Hasil Karya">Hasil Karya Bebas</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Tanggal Perolehan</label>
            <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Berkas Pendukung</label>
            <input 
              type="file" 
              accept={activeTab === 'achievements' || formData.category === 'Sertifikat' ? 'image/*,application/pdf' : 'image/*'}
              onChange={handleFileChange} 
              className="w-full text-sm text-slate-500" 
            />
            {filePreview && (
              <div className="mt-2 p-2 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center overflow-hidden">
                {fileType === 'image' ? (
                  <img src={filePreview} alt="Preview" className="max-h-40 object-contain rounded-lg" />
                ) : (
                  <div className="flex flex-col items-center p-4 text-blue-500">
                    <BookOpen className="h-10 w-10 mb-2" />
                    <span className="text-xs font-bold">Dokumen PDF Terpilih</span>
                  </div>
                )}
              </div>
            )}
            <p className="text-[10px] text-slate-400 mt-1">
              {activeTab === 'achievements' || formData.category === 'Sertifikat' 
                ? 'Dapat berupa Gambar (JPG/PNG) atau Dokumen PDF.' 
                : 'Hanya dapat berupa Gambar (JPG/PNG) untuk ditampilkan di galeri.'}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Keterangan / Rincian Singkat</label>
            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={3} />
          </div>

          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Simpan Item</button>
        </form>
      </Modal>
    </div>
  );
};

export default PortfolioPanel;
