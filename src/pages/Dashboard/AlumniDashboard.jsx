import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import StatsCard from '../../components/StatsCard.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import { Award, Briefcase, FileCode, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const AlumniDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSkeleton type="cards" />;

  const stats = data?.stats || {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-secondary">Dashboard Alumni</h1>
        <p className="text-slate-400 text-sm font-semibold">Tinjau tracer study, portofolio karya, dan agenda alumni Rayon Cicurug 10.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <StatsCard title="Portofolio Proyek" value={stats.portfolios || 0} icon={FileCode} color="primary" />
        <StatsCard title="Sertifikat & Prestasi" value={stats.achievements || 0} icon={Award} color="success" />
      </div>

      <div className="rounded-2xl border border-borderLight bg-white p-8 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-secondary flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary" />
          Kuesioner Tracer Study Lulusan
        </h3>
        <p className="text-sm text-slate-500 font-medium leading-relaxed">
          Kontribusi pelacakan karir Anda sangat membantu SMK Wikrama Bogor dalam mengukur korelasi kurikulum dengan dunia kerja serta syarat akreditasi sekolah. Mohon isi data terkini tentang status kuliah, kerja, atau wirausaha Anda.
        </p>
        <Link
          to="/tracers"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition"
        >
          <CheckCircle className="h-4 w-4" />
          Isi Tracer Study
        </Link>
      </div>
    </div>
  );
};

export default AlumniDashboard;
