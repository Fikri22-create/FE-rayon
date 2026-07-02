import React, { useState, useEffect } from 'react';
import { Compass, Heart, Users, Award, Calendar, BookOpen, UserCheck, Shield, Phone, Mail, Award as Trophy } from 'lucide-react';
import api from '../../services/api.js';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';

const RayonProfile = () => {
  const [data, setData] = useState(null);
  const [cms, setCms] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [res, cmsRes] = await Promise.all([
          api.get('/dashboard/rayon-profile'),
          api.get('/dashboard/public-cms')
        ]);
        setData(res.data.data);
        setCms(cmsRes.data.data);
      } catch (err) {
        console.error('Gagal mengambil data profil rayon', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const getAvatarUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5000${url}`;
  };

  if (loading) return <LoadingSkeleton type="cards" />;

  const teacher = data?.rayon?.teacher || {};
  const boardMembers = data?.boardMembers || [];
  const achievements = data?.achievements || [];
  const agendas = data?.agendas || [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {}
      <div className="relative overflow-hidden rounded-3xl bg-secondary text-white p-8 md:p-12 shadow-xl border border-slate-800">
        <div className="absolute -right-16 -top-16 h-64 w-64 bg-primary/30 rounded-full blur-3xl" />
        <div className="absolute -left-16 -bottom-16 h-64 w-64 bg-blue-600/10 rounded-full blur-3xl" />
        
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-primary text-white font-black text-4xl shadow-2xl ring-4 ring-primary/20">
              C10
            </div>
            <div className="space-y-1.5">
              <span className="inline-block rounded-full bg-primary/25 border border-primary/35 px-3 py-1 text-xs font-bold text-blue-400">
                Profil Resmi Rayon
              </span>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight">Rayon Cicurug 10</h2>
              <p className="text-slate-300 text-sm font-semibold tracking-wide flex items-center justify-center md:justify-start gap-1.5">
                <Shield className="h-4 w-4 text-primary" />
                SMK Wikrama Bogor
              </p>
            </div>
          </div>

          <div className="text-center md:text-right border-t border-slate-700/50 md:border-t-0 pt-4 md:pt-0">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Slogan Rayon</p>
            <p className="text-primary font-black text-lg italic mt-1 font-serif">"{cms.hero_motto || 'Disiplin di Hati, Prestasi Tiada Henti!'}"</p>
          </div>
        </div>
      </div>

      {}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 rounded-3xl border border-borderLight bg-white p-8 shadow-sm space-y-4 relative overflow-hidden group">
          <div className="absolute right-0 top-0 h-2 w-full bg-primary" />
          <h3 className="text-lg font-bold text-secondary flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-primary" />
            Visi & Misi Rayon
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed font-semibold whitespace-pre-line">
            <strong className="text-secondary block mb-1">Visi:</strong>
            {cms.about_visi || 'Menjadi rayon teladan yang mencetak insan berkarakter mulia, disiplin tinggi, mandiri, dan berdaya saing global berlandaskan nilai-nilai kejujuran.'}
            <br/><br/>
            <strong className="text-secondary block mb-1">Misi:</strong>
            {cms.about_misi || '- Menyelenggarakan pembinaan keagamaan dan budi pekerti luhur secara konsisten.\n- Menerapkan disiplin piket kelas dan kebersihan secara berkala.\n- Memfasilitasi pengembangan kompetensi portofolio digital.'}
          </p>
        </div>

        <div className="rounded-3xl border border-borderLight bg-white p-8 shadow-sm space-y-5 relative overflow-hidden group">
          <div className="absolute right-0 top-0 h-2 w-full bg-emerald-500" />
          <h3 className="text-lg font-bold text-secondary flex items-center gap-2.5">
            <UserCheck className="h-5 w-5 text-emerald-500" />
            Pembimbing Rayon
          </h3>
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-inner flex items-center justify-center">
              {teacher.user?.avatarUrl ? (
                <img
                  src={getAvatarUrl(teacher.user.avatarUrl)}
                  alt={teacher.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-slate-400 font-black text-xl">{teacher.name ? teacher.name[0] : 'P'}</span>
              )}
            </div>
            <div>
              <h4 className="font-extrabold text-secondary text-base">{teacher.name || 'Rina Marlina, S.Pd'}</h4>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">NIP. {teacher.nip || '198001012005011001'}</p>
            </div>
          </div>
          <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs text-slate-500 font-semibold">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-slate-400" />
              <span>{teacher.phone || '089876543210'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400" />
              <span>{teacher.user?.email || 'pembimbing@rayon.com'}</span>
            </div>
          </div>
        </div>
      </div>

      {}
      <div className="rounded-3xl border border-borderLight bg-white p-8 shadow-sm space-y-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 h-2 w-full bg-blue-600" />
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-secondary flex items-center gap-2.5">
            <Users className="h-5 w-5 text-primary" />
            Struktur Pengurus Siswa
          </h3>
          <p className="text-xs font-semibold text-slate-400">Kepengurusan aktif terpilih untuk koordinasi kegiatan operasional rayon.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          {boardMembers.length > 0 ? (
            boardMembers.map((member) => (
              <div key={member.id} className="w-full sm:w-[calc(50%-12px)] md:w-[calc(33.333%-16px)] rounded-2xl border border-slate-100 bg-slate-50/50 p-5 flex items-center gap-4 hover:shadow-md hover:border-slate-200 transition duration-300">
                <div className="h-12 w-12 rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center border border-slate-200 flex-shrink-0">
                  {member.user?.avatarUrl ? (
                    <img
                      src={getAvatarUrl(member.user.avatarUrl)}
                      alt={member.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-slate-400 font-black text-lg uppercase">{member.name[0]}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-primary uppercase tracking-widest leading-none">{member.boardRole}</p>
                  <h4 className="font-extrabold text-secondary text-sm mt-1 truncate">{member.name}</h4>
                  <p className="text-[11px] text-slate-400 font-semibold">{member.classroom?.name || 'PPLG'}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-6">
              <p className="text-slate-400 text-sm font-semibold">Belum ada struktur pengurus terdaftar.</p>
            </div>
          )}
        </div>
      </div>

      {}
      <div className="grid gap-6 md:grid-cols-2">
        {}
        <div className="rounded-3xl border border-borderLight bg-white p-8 shadow-sm space-y-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 h-2 w-full bg-indigo-500" />
          <h3 className="text-lg font-bold text-secondary flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-indigo-500" />
            Agenda & Kegiatan
          </h3>
          <div className="space-y-5 max-h-72 overflow-y-auto pr-2">
            {agendas.length > 0 ? (
              agendas.map((a) => (
                <div key={a.id} className="flex gap-4 items-start relative group">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-black text-xs">
                      {a.type[0]}
                    </div>
                    <div className="w-0.5 bg-slate-100 group-last:bg-transparent h-12 mt-1" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-secondary text-sm leading-none">{a.title}</h4>
                      <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">{a.type}</span>
                    </div>
                    <p className="text-xs text-slate-500 font-semibold">{a.description}</p>
                    <span className="text-[10px] text-slate-400 font-bold block pt-0.5">
                      Tanggal: {new Date(a.dateStart).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-slate-400 text-sm font-semibold">Belum ada agenda bimbingan.</p>
            )}
          </div>
        </div>

        {}
        <div className="rounded-3xl border border-borderLight bg-white p-8 shadow-sm space-y-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 h-2 w-full bg-amber-500" />
          <h3 className="text-lg font-bold text-secondary flex items-center gap-2.5">
            <Award className="h-5 w-5 text-amber-500" />
            Pencapaian & Prestasi
          </h3>
          <div className="space-y-4 max-h-72 overflow-y-auto pr-2">
            {achievements.length > 0 ? (
              achievements.map((ach) => (
                <div key={ach.id} className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-2 hover:border-slate-200 transition duration-300">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Trophy className="h-4.5 w-4.5 text-amber-500" />
                      <h4 className="font-extrabold text-secondary text-sm">{ach.title}</h4>
                    </div>
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg uppercase tracking-wider">{ach.level}</span>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold leading-relaxed">{ach.description || 'Pencapaian gemilang oleh anggota rayon.'}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold pt-1 border-t border-slate-100">
                    <span>Oleh: {ach.student?.name || 'Rayon Cicurug 10'}</span>
                    <span>{new Date(ach.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'short' })}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-slate-400 text-sm font-semibold">Belum ada daftar prestasi rayon.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RayonProfile;
