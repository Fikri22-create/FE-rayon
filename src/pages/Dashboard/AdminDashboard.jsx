import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import StatsCard from '../../components/StatsCard.jsx';
import ChartWrapper from '../../components/ChartWrapper.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import { Users, GraduationCap, ClipboardList, Activity, ShieldCheck, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, schRes, actRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/duties/schedules'),
          api.get('/activities/activities')
        ]);
        setDashboardData(statsRes.data.data);
        setSchedules(schRes.data.data);
        setActivities(actRes.data.data);
      } catch (err) {
        console.error('Gagal mengambil data dashboard admin', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSkeleton type="cards" />;

  const stats = dashboardData?.stats || {};
  const charts = dashboardData?.charts || {};
  const trend = charts.monthlyTrend || [];

  const activeStudentsCount = stats.totalStudents || 0;
  const alumniCount = stats.totalAlumni || 0;

  const barData = {
    labels: ['Aktif', 'Alumni'],
    datasets: [
      {
        label: 'Anggota Cicurug 10',
        data: [activeStudentsCount, alumniCount],
        backgroundColor: ['rgba(37, 99, 235, 0.7)', 'rgba(30, 41, 59, 0.7)'],
        borderColor: ['#2563EB', '#1E293B'],
        borderWidth: 1.5
      }
    ]
  };

  const lineData = trend.length > 0 ? {
    labels: trend.map(t => t.month),
    datasets: [
      {
        label: 'Rata-rata Nilai Karakter',
        data: trend.map(t => t.avg),
        borderColor: '#2563EB',
        backgroundColor: 'rgba(37, 99, 235, 0.08)',
        fill: true,
        tension: 0.35,
        borderWidth: 2.5
      }
    ]
  } : {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
    datasets: [
      {
        label: 'Rata-rata Nilai Karakter (Default)',
        data: [80, 80, 80, 80, 80, 80],
        borderColor: '#2563EB',
        fill: false
      }
    ]
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-secondary tracking-tight">Dashboard Utama</h1>
          <p className="text-slate-400 text-sm font-semibold">Tinjau metrik operasional dan performa Rayon Cicurug 10 saat ini.</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-blue-50 border border-blue-100 px-4 py-2 text-xs font-bold text-primary w-fit">
          <TrendingUp className="h-4 w-4" />
          Sistem Berjalan Stabil
        </div>
      </div>

      {}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Anggota Aktif" value={activeStudentsCount} icon={Users} color="primary" />
        <StatsCard title="Alumni Terlacak" value={alumniCount} icon={GraduationCap} color="success" />
        <StatsCard title="Kelompok Piket" value={schedules.length} icon={ClipboardList} color="warning" />
        <StatsCard title="Kegiatan Aktif" value={activities.filter(a => a.status === 'Active').length} icon={Activity} color="danger" />
      </div>

      {}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-sm">
          <ChartWrapper type="bar" data={barData} title="Komposisi Anggota Rayon" />
        </div>
        <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-sm">
          <ChartWrapper type="line" data={lineData} title="Grafik Trend Perkembangan Karakter Bulanan" />
        </div>
      </div>

      {}
      <div className="grid gap-6 lg:grid-cols-2 items-start">
        {}
        <div className="rounded-3xl border border-borderLight bg-white p-8 shadow-sm space-y-5">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-secondary flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Petugas Piket Kelompok Minggu Ini
            </h3>
            <p className="text-xs text-slate-400 font-semibold">Daftar siswa yang terjadwal piket kelompok kebersihan harian.</p>
          </div>
          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1 space-y-1">
            {schedules.length > 0 ? (
              schedules.map((sch, i) => (
                <div key={i} className="py-3 flex justify-between text-sm items-center hover:bg-slate-50/50 rounded-xl px-2 transition">
                  <div>
                    <p className="font-extrabold text-secondary">{sch.student?.name}</p>
                    <p className="text-[11px] text-slate-400 font-semibold">{sch.student?.classroom?.name || 'PPLG'}</p>
                  </div>
                  <span className="text-xs font-bold text-primary bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-1">{sch.dayOfWeek}</span>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-slate-400 font-semibold text-sm">Belum ada jadwal piket yang dibuat.</p>
            )}
          </div>
        </div>

        {}
        <div className="rounded-3xl border border-borderLight bg-white p-8 shadow-sm space-y-5">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-secondary flex items-center gap-2.5">
              <Activity className="h-5 w-5 text-primary" />
              Kegiatan Rayon Terjadwal
            </h3>
            <p className="text-xs text-slate-400 font-semibold">Daftar agenda pembinaan dan bimbingan rayon yang akan datang.</p>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {activities.length > 0 ? (
              activities.map(a => (
                <div key={a.id} className="rounded-2xl border border-borderLight p-4 flex justify-between items-center bg-slate-50/30 hover:border-slate-300 transition duration-300">
                  <div className="space-y-1">
                    <h4 className="text-sm font-extrabold text-secondary leading-tight">{a.title}</h4>
                    <p className="text-[11px] text-slate-400 font-semibold">Mulai: {new Date(a.dateStart).toLocaleDateString('id-ID')}</p>
                  </div>
                  <span className="text-[10px] font-bold text-primary bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-xl uppercase tracking-wider">{a.type}</span>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-slate-400 font-semibold text-sm">Belum ada agenda kegiatan.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
