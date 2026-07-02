import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, CheckCircle, BarChart3, Users, Star, HelpCircle, ArrowRight,
  Sparkles, Layers, BookOpen, Clock, ChevronDown, Award, Compass, Heart, Eye, X
} from 'lucide-react';
import api from '../services/api.js';
import toast from 'react-hot-toast';

const LandingPage = () => {
  const navigate = useNavigate();
  const [activeFaq, setActiveFaq] = useState(null);
  const [liveStats, setLiveStats] = useState({
    activeStudents: 180,
    alumniCount: 250,
    rayonAchievements: 15,
    validatedDuties: 98
  });
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [lightboxImage, setLightboxImage] = useState(null);

  const [faqs, setFaqs] = useState([]);
  const [cms, setCms] = useState({});
  const [galleryItems, setGalleryItems] = useState([]);
  const [structures, setStructures] = useState([]);

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const [statsRes, cmsRes, faqsRes, galleryRes, structureRes] = await Promise.all([
          api.get('/dashboard/public-stats'),
          api.get('/dashboard/public-cms'),
          api.get('/dashboard/public-faqs'),
          api.get('/dashboard/public-gallery?limit=6'),
          api.get('/dashboard/public-structure')
        ]);
        setLiveStats(statsRes.data.data);
        setCms(cmsRes.data.data);
        setFaqs(faqsRes.data.data);
        setStructures(structureRes.data.data);

        const fetchedGallery = galleryRes.data.data.rows.map(row => ({
          id: row.id,
          category: row.category || 'Kegiatan',
          title: row.title || 'Kegiatan Rayon',
          image: row.photoUrl?.startsWith('http') ? row.photoUrl : `http://localhost:5000${row.photoUrl}`,
          desc: row.description || `Kegiatan pada ${new Date(row.date).toLocaleDateString('id-ID')}`
        }));
        setGalleryItems(fetchedGallery);
      } catch (err) {
        console.error('Failed to fetch public data', err);
      }
    };
    fetchPublicData();
  }, []);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const advantages = [
    { icon: Shield, title: 'Pembinaan Akhlak Mulia', desc: 'Fokus membentuk watak jujur, religius, gotong royong, dan mandiri secara intensif.' },
    { icon: Compass, title: 'Bimbingan Terarah', desc: 'Konseling individual terjadwal untuk menyelesaikan hambatan akademik maupun non-akademik.' },
    { icon: BarChart3, title: 'Monitoring Berkelanjutan', desc: 'Grafik perkembangan karakter bulanan siswa terpantau langsung oleh pembimbing.' },
    { icon: Award, title: 'Digital Student Portfolio', desc: 'Menghimpun seluruh sertifikat, karya, dan proyek siswa kelas X hingga pasca-alumni.' }
  ];

  const filteredGallery = selectedCategory === 'Semua' 
    ? galleryItems 
    : galleryItems.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-bgLight antialiased selection:bg-primary selection:text-white">

      {}
      <section id="beranda" className="mx-auto max-w-7xl px-6 py-20 md:py-32 flex flex-col lg:flex-row items-center gap-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-1 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3.5 py-1.5 text-xs font-bold text-primary">
            <Sparkles className="h-4 w-4 text-blue-500" />
            Sistem Informasi Manajemen Rayon Cicurug 10
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-secondary leading-tight tracking-tight">
            {cms.hero_title || 'Portal Pembinaan & Monitoring Cicurug 10'}
          </h1>
          <p className="text-slate-500 font-medium leading-relaxed max-w-lg">
            {cms.hero_description || 'Platform digital khusus untuk pengelolaan piket harian, rekam jejak kompetensi, bimbingan konseling, serta visualisasi nilai karakter siswa Rayon Cicurug 10.'}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/login"
              className="rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-blue-700 hover:shadow-primary/35 transition-all duration-300 transform hover:-translate-y-0.5"
            >
              Masuk Aplikasi
            </Link>
            <button
              onClick={() => {
                toast.success('Silakan login terlebih dahulu untuk mengakses profil lengkap.');
                navigate('/login');
              }}
              className="rounded-xl border border-borderLight bg-white px-6 py-3.5 text-sm font-bold text-secondary hover:bg-slate-50 transition-all duration-300"
            >
              Lihat Profil Rayon
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex-1 relative w-full"
        >
          <div className="aspect-[4/3] w-full rounded-3xl bg-gradient-to-tr from-primary to-blue-400 p-1 shadow-2xl relative overflow-hidden group">
            <div className="h-full w-full rounded-[22px] bg-slate-900 overflow-hidden flex flex-col justify-end p-8 text-white relative">
              <div className="absolute inset-0 bg-cover bg-center opacity-40 transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url('${cms.hero_image ? (cms.hero_image.startsWith('http') ? cms.hero_image : `http://localhost:5000${cms.hero_image}?t=${Date.now()}`) : "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"}')` }} />
              <div className="relative space-y-4">
                <div className="inline-flex rounded-xl bg-white/10 backdrop-blur-md p-2.5 text-white">
                  <Compass className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-black">Motto Cicurug 10</h3>
                <p className="text-slate-300 text-sm italic max-w-sm">"{cms.hero_motto || 'Disiplin di Hati, Prestasi Tiada Henti!'}"</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {}
      <section id="tentang" className="bg-white border-t border-borderLight py-20 px-6">
        <div className="mx-auto max-w-4xl space-y-12 text-center">
          <div className="space-y-4">
            <h2 className="text-3xl font-black text-secondary tracking-tight">Tentang Rayon Cicurug 10</h2>
            <p className="text-slate-500 max-w-xl mx-auto font-medium leading-relaxed">
              {cms.about_description || 'Rayon Cicurug 10 merupakan salah satu rayon di SMK Wikrama Bogor yang berdedikasi membimbing dan mengawal perkembangan karakter siswa guna mewujudkan insan yang berkarakter mulia dan siap kerja.'}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-borderLight p-6 space-y-3 bg-bgLight text-left shadow-sm hover:shadow-md transition duration-300">
              <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                <Compass className="h-5 w-5" />
                Visi Kami
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed font-semibold whitespace-pre-line">
                {cms.about_visi || 'Menjadi rayon teladan yang mencetak insan berkarakter mulia, disiplin tinggi, mandiri, dan berdaya saing global berlandaskan nilai-nilai kejujuran.'}
              </p>
            </div>
            <div className="rounded-2xl border border-borderLight p-6 space-y-3 bg-bgLight text-left shadow-sm hover:shadow-md transition duration-300">
              <h3 className="text-lg font-bold text-success flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Misi Kami
              </h3>
              <div className="text-sm text-slate-500 font-semibold whitespace-pre-line leading-relaxed">
                {cms.about_misi || '- Menyelenggarakan pembinaan keagamaan dan budi pekerti luhur secara konsisten.\n- Menerapkan disiplin piket kelas dan kebersihan secara berkala.\n- Memfasilitasi pengembangan kompetensi portofolio digital.'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="bg-secondary text-white py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-secondary to-slate-900 opacity-90" />
        <div className="mx-auto max-w-7xl grid gap-8 md:grid-cols-4 text-center relative z-10">
          <div className="space-y-2">
            <h3 className="text-4xl md:text-5xl font-black text-primary">{liveStats.activeStudents}+</h3>
            <p className="text-slate-300 font-semibold text-sm">Anggota Aktif</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-4xl md:text-5xl font-black text-primary">{liveStats.alumniCount}+</h3>
            <p className="text-slate-300 font-semibold text-sm">Alumni Terlacak</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-4xl md:text-5xl font-black text-primary">{liveStats.rayonAchievements}</h3>
            <p className="text-slate-300 font-semibold text-sm">Penghargaan Rayon</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-4xl md:text-5xl font-black text-primary">{liveStats.validatedDuties}</h3>
            <p className="text-slate-300 font-semibold text-sm">Laporan Piket Valid</p>
          </div>
        </div>
      </section>

      {}
      <section id="keunggulan" className="py-20 px-6 bg-bgLight border-b border-borderLight">
        <div className="mx-auto max-w-7xl space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-black text-secondary tracking-tight">Keunggulan SIM Cicurug 10</h2>
            <p className="text-slate-500 max-w-md mx-auto font-semibold">Mengapa platform kami berbeda dengan aplikasi sekolah lainnya?</p>
          </div>

          <div className="grid gap-8 md:grid-cols-4">
            {advantages.map((adv, i) => {
              const Icon = adv.icon;
              return (
                <div key={i} className="rounded-2xl border border-borderLight bg-white p-6 space-y-4 shadow-sm hover:shadow-lg transition duration-300">
                  <div className="inline-flex rounded-xl bg-blue-50 border border-blue-100 p-3 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-secondary">{adv.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{adv.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {}
      <section id="galeri" className="py-20 px-6 bg-white">
        <div className="mx-auto max-w-7xl space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-black text-secondary tracking-tight">Galeri Kegiatan</h2>
            <p className="text-slate-500 max-w-md mx-auto font-semibold">Sekilas dokumentasi kegiatan rutin dan prestasi Rayon Cicurug 10.</p>
          </div>

          {}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {['Semua', ...new Set(galleryItems.map(i => i.category))].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${selectedCategory === cat ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredGallery.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-2xl border border-borderLight bg-white overflow-hidden shadow-sm hover:shadow-md group cursor-pointer"
                  onClick={() => setLightboxImage(item)}
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center border border-white/20">
                        <Eye className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <span className="text-[10px] font-bold text-primary bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg uppercase tracking-wider">{item.category}</span>
                    <h3 className="font-extrabold text-secondary text-base">{item.title}</h3>
                    <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {}
      <section id="pengurus" className="py-20 px-6 bg-slate-50 border-t border-borderLight relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="mx-auto max-w-7xl space-y-12 relative z-10">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-black text-secondary tracking-tight">Profil & Kepengurusan Rayon</h2>
            <p className="text-slate-500 max-w-md mx-auto font-semibold">Mengenal lebih dekat para penggerak dan pembimbing di balik kesuksesan Rayon Cicurug 10.</p>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            {structures.map((student) => (
              <div key={student.id} className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] group relative bg-white border border-borderLight rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col items-center text-center overflow-hidden">
                <div 
                  className="absolute top-0 left-0 w-full h-24 bg-cover bg-center"
                  style={{ backgroundImage: `url('${cms.hero_image ? (cms.hero_image.startsWith('http') ? cms.hero_image : `http://localhost:5000${cms.hero_image}`) : ""}')` }}
                >
                  <div className="absolute inset-0 bg-blue-500/20 backdrop-blur-[2px]"></div>
                </div>
                <div className="relative z-10 h-20 w-20 rounded-2xl bg-white shadow-sm border border-white flex items-center justify-center overflow-hidden mb-4 p-1">
                  <div className="w-full h-full rounded-xl bg-blue-100 flex items-center justify-center overflow-hidden">
                    {student.user?.avatarUrl ? (
                      <img src={student.user.avatarUrl.startsWith('http') ? student.user.avatarUrl : `http://localhost:5000${student.user.avatarUrl}`} alt={student.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-black text-primary">{student.name[0]}</span>
                    )}
                  </div>
                </div>
                
                <h3 className="relative z-10 font-bold text-secondary text-lg mb-1 leading-tight group-hover:text-primary transition">{student.name}</h3>
                <p className="relative z-10 text-xs font-semibold text-slate-400 mb-4">{student.boardRole || 'Pengurus'}</p>
                
                <div className="relative z-10 flex flex-wrap justify-center gap-1.5 mb-5 w-full">
                  {(student.skills ? student.skills.split(',').slice(0, 3) : ['Pengurus Rayon']).map((skill, i) => (
                    <span key={i} className="text-[10px] font-bold px-2 py-1 rounded bg-slate-50 border border-slate-100 text-slate-500 whitespace-nowrap">
                      {skill.trim()}
                    </span>
                  ))}
                  {student.skills && student.skills.split(',').length > 3 && (
                    <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-50 border border-slate-100 text-slate-400">+{student.skills.split(',').length - 3}</span>
                  )}
                </div>

                <div className="mt-auto w-full relative z-10 pt-4">
                  <button 
                    onClick={() => navigate(`/portfolio/${student.id}`)}
                    className="w-full py-2.5 rounded-xl bg-slate-50 text-xs font-bold text-slate-600 hover:bg-primary hover:text-white transition-colors flex items-center justify-center gap-1.5 group/btn"
                  >
                    Lihat Profil
                    <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {}
      <section id="faq" className="border-t border-borderLight bg-white py-20 px-6">
        <div className="mx-auto max-w-3xl space-y-8">
          <h2 className="text-3xl font-black text-secondary tracking-tight text-center">Pertanyaan Umum (FAQ)</h2>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div key={i} className="rounded-2xl border border-borderLight p-5 transition bg-white shadow-sm hover:shadow-md">
                <button
                  onClick={() => toggleFaq(i)}
                  className="flex w-full items-center justify-between font-bold text-secondary text-left gap-4"
                >
                  <span className="text-sm md:text-base leading-snug">{f.question}</span>
                  <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-350 flex-shrink-0 ${activeFaq === i ? 'rotate-180 text-primary' : ''}`} />
                </button>
                {activeFaq === i && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="overflow-hidden"
                  >
                    <p className="mt-3 text-sm text-slate-500 leading-relaxed font-semibold pt-2 border-t border-slate-100">{f.answer}</p>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl overflow-hidden max-w-3xl w-full shadow-2xl relative">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 h-10 w-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/85 transition"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="aspect-[4/3] bg-slate-900">
              <img
                src={lightboxImage.image}
                alt={lightboxImage.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-2">
              <span className="text-[10px] font-bold text-primary bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg uppercase tracking-wider">{lightboxImage.category}</span>
              <h3 className="text-xl font-black text-secondary">{lightboxImage.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{lightboxImage.desc}</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default LandingPage;
