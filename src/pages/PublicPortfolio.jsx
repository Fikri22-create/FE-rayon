import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import { ArrowLeft, BookOpen, Briefcase, Sparkles, Award } from 'lucide-react';

const PublicPortfolio = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const res = await api.get(`/dashboard/public-portfolio/${id}`);
        setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, [id]);

  if (loading) return <LoadingSkeleton type="cards" />;
  
  if (!data || !data.student) {
    return (
      <div className="min-h-screen bg-bgLight p-6 flex flex-col items-center justify-center">
        <h2 className="text-xl font-bold text-secondary mb-2">Profil Tidak Ditemukan</h2>
        <button onClick={() => navigate(-1)} className="text-primary font-semibold hover:underline">Kembali</button>
      </div>
    );
  }

  const { student, achievements, portfolios } = data;
  const user = student.user || {};

  return (
    <div className="min-h-screen bg-bgLight py-12 px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>

        <div className="bg-white rounded-3xl border border-borderLight p-8 shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left pb-8 border-b border-borderLight">
            <div className="h-24 w-24 rounded-2xl bg-slate-100 border-4 border-white shadow-lg overflow-hidden flex items-center justify-center flex-shrink-0">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl.startsWith('http') ? user.avatarUrl : `http://localhost:5000${user.avatarUrl}`}
                  alt={student.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-4xl font-black text-slate-400">{student.name[0]}</span>
              )}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-secondary">{student.name}</h1>
              <p className="text-sm font-semibold text-primary mt-1">{student.nis} • {student.classroom?.name || 'SMK Wikrama Bogor'}</p>
              {student.boardRole && (
                <span className="inline-block mt-3 bg-blue-50 text-blue-600 font-bold px-3 py-1 rounded-lg text-xs uppercase tracking-wider border border-blue-100">
                  {student.boardRole}
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-2 space-y-8">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Tentang Saya
                </h3>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">
                  {student.bio || 'Belum ada bio singkat.'}
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-primary" />
                  Proyek & Hasil Karya
                </h3>
                <div className="space-y-3">
                  {portfolios.length > 0 ? portfolios.map((port) => (
                    <div key={port.id} className="rounded-xl border border-borderLight p-5 space-y-1 bg-slate-50/50 hover:bg-slate-50 transition">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-secondary text-base">{port.title}</h4>
                        <span className="text-[10px] font-bold text-primary bg-blue-50 px-2.5 py-1 rounded uppercase">{port.category}</span>
                      </div>
                      <p className="text-sm text-slate-500 font-medium pt-2">{port.description}</p>
                    </div>
                  )) : (
                    <p className="text-sm text-slate-400 font-medium">Belum ada karya yang diunggah.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Kompetensi / Skill
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(student.skills || 'Siswa Berprestasi')
                    .split(',')
                    .map(s => s.trim())
                    .filter(Boolean)
                    .map((s, i) => (
                      <span key={i} className="rounded-lg bg-blue-50 border border-blue-100 px-3 py-1.5 text-xs font-bold text-primary">{s}</span>
                    ))
                  }
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  Prestasi
                </h3>
                <div className="space-y-3">
                  {achievements.length > 0 ? achievements.map((ach) => (
                    <div key={ach.id} className="rounded-xl border border-borderLight p-4 space-y-1 bg-white shadow-sm">
                      <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded uppercase tracking-wider block w-fit mb-2">{ach.level}</span>
                      <h4 className="font-bold text-secondary text-sm">{ach.title}</h4>
                      <p className="text-[10px] text-slate-400 font-semibold">{new Date(ach.date).toLocaleDateString('id-ID')}</p>
                    </div>
                  )) : (
                    <p className="text-sm text-slate-400 font-medium">Belum ada prestasi yang dicatat.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicPortfolio;
