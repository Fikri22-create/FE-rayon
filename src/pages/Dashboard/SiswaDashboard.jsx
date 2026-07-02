import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import StatsCard from '../../components/StatsCard.jsx';
import ChartWrapper from '../../components/ChartWrapper.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import { Target, Calendar, Award, Megaphone, Activity } from 'lucide-react';

const SiswaDashboard = () => {
  const [data, setData] = useState(null);
  const [historyScores, setHistoryScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, scoresRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/operational/character-scores')
        ]);
        setData(statsRes.data.data);
        setHistoryScores(scoresRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSkeleton type="cards" />;

  const stats = data?.stats || {};
  const announcements = data?.announcements || [];

  const sortedScores = [...historyScores].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const lineData = sortedScores.length > 0 ? {
    labels: sortedScores.map((s, idx) => `Bulan ${idx + 1}`),
    datasets: [
      {
        label: 'Disiplin',
        data: sortedScores.map(s => s.integrity), 
        borderColor: '#2563EB',
        tension: 0.2,
        fill: false
      },
      {
        label: 'Tanggung Jawab',
        data: sortedScores.map(s => s.religious), 
        borderColor: '#22C55E',
        tension: 0.2,
        fill: false
      },
      {
        label: 'Kerja Sama',
        data: sortedScores.map(s => s.cooperation),
        borderColor: '#F59E0B',
        tension: 0.2,
        fill: false
      }
    ]
  } : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-secondary">Dashboard Siswa</h1>
        <p className="text-slate-400 text-sm font-semibold font-semibold">Tinjau agenda harian dan progress target pribadi Anda.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <StatsCard title="Total Target Saya" value={stats.totalTargets || 0} icon={Target} color="primary" />
        <StatsCard title="Target Selesai" value={stats.completedTargets || 0} icon={Award} color="success" />
        <StatsCard title="Jadwal Piket" value={stats.dutyDays?.length > 0 ? stats.dutyDays.join(', ') : 'Belum ada jadwal'} icon={Calendar} color="warning" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {lineData ? (
          <ChartWrapper type="line" data={lineData} title="Grafik Perkembangan Karakter Bulanan Saya" />
        ) : (
          <div className="rounded-2xl border border-borderLight bg-white p-6 shadow-sm flex flex-col items-center justify-center h-72">
            <p className="text-slate-400 font-semibold text-sm">Belum ada histori penilaian karakter bulanan.</p>
          </div>
        )}

        {}
        <div className="rounded-2xl border border-borderLight bg-white p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-secondary flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary" />
            Pengumuman Terbaru Rayon
          </h3>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {announcements.length > 0 ? (
              announcements.map((a) => (
                <div key={a.id} className="rounded-xl border border-borderLight p-3.5 space-y-1 bg-slate-50/50">
                  <h4 className="text-sm font-bold text-secondary">{a.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2">{a.content}</p>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-slate-400 font-semibold text-sm">Belum ada pengumuman.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiswaDashboard;
