import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import StatsCard from '../../components/StatsCard.jsx';
import ChartWrapper from '../../components/ChartWrapper.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import { Users, Target, Activity, ShieldCheck, ClipboardCheck, Calendar, Briefcase, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const PembimbingDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [reports, setReports] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, repRes, actRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/duties/reports'),
          api.get('/activities/activities')
        ]);
        setDashboardData(statsRes.data.data);
        setReports(repRes.data.data);
        setActivities(actRes.data.data);
      } catch (err) {
        console.error('Gagal mengambil data pembimbing', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSkeleton type="cards" />;

  const stats = dashboardData?.stats || {};
  const charStats = dashboardData?.characterStats || {};

  const hasCharStats = charStats.integrity || charStats.religious || charStats.nationalist || charStats.independent || charStats.cooperation;

  const radarData = {
    labels: ['Disiplin', 'Tanggung Jawab', 'Kepemimpinan', 'Kemandirian', 'Kerja Sama'],
    datasets: [
      {
        label: 'Rata-rata Karakter Cicurug 10',
        data: [
          charStats.integrity || 80,
          charStats.religious || 80,
          charStats.nationalist || 80,
          charStats.independent || 80,
          charStats.cooperation || 80
        ],
        backgroundColor: 'rgba(37, 99, 235, 0.15)',
        borderColor: '#2563EB',
        borderWidth: 2,
        pointBackgroundColor: '#2563EB',
        pointBorderColor: '#FFF',
        pointHoverBackgroundColor: '#FFF',
        pointHoverBorderColor: '#2563EB'
      }
    ]
  };

  const compositionData = {
    labels: ['Siswa Aktif', 'Alumni'],
    datasets: [
      {
        data: [stats.studentCount || 0, stats.alumniCount || 0],
        backgroundColor: ['#2563EB', '#93C5FD'],
        hoverBackgroundColor: ['#1D4ED8', '#60A5FA'],
        borderWidth: 0,
      }
    ]
  };

  const monthlyTrendData = dashboardData?.charts?.monthlyTrend || [];
  const trendData = {
    labels: monthlyTrendData.length > 0 ? monthlyTrendData.map(m => m.month) : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
    datasets: [
      {
        label: 'Nilai Karakter Rata-rata',
        data: monthlyTrendData.length > 0 ? monthlyTrendData.map(m => m.avg) : [80, 80, 80, 80, 80, 80],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-black text-secondary tracking-tight">Dashboard Pembimbing</h1>
        <p className="text-slate-400 text-sm font-semibold">Tinjau perkembangan anggota bimbingan Rayon Cicurug 10 hari ini.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Siswa Aktif" value={stats.studentCount || 0} icon={Users} color="primary" />
        <StatsCard title="Alumni Terdaftar" value={stats.alumniCount || 0} icon={Briefcase} color="info" />
        <StatsCard title="Target Berjalan" value={stats.runningTargets || 0} icon={Target} color="warning" />
        <StatsCard title="Verifikasi Piket" value={reports.filter(r => r.status === 'Pending').length} icon={ClipboardCheck} color="success" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {}
        <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-sm">
          {hasCharStats ? (
            <ChartWrapper type="radar" data={radarData} title="Grafik Penilaian Karakter" />
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 font-semibold text-sm">
              <ShieldCheck className="h-10 w-10 text-slate-200 mb-2" />
              <p>Belum ada data karakter</p>
            </div>
          )}
        </div>

        {}
        <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-sm">
          <ChartWrapper type="doughnut" data={compositionData} title="Komposisi Anggota Rayon" />
        </div>

        {}
        <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-sm">
          <ChartWrapper type="line" data={trendData} title="Tren Rata-rata Karakter Bulanan" />
        </div>
      </div>
      
      <div className="grid gap-6 lg:grid-cols-2">
        {}
        <div className="rounded-3xl border border-borderLight bg-white p-6 shadow-sm space-y-5 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-secondary flex items-center gap-2.5">
              <Calendar className="h-5 w-5 text-primary" />
              Agenda Rayon Terdekat
            </h3>
            <Link to="/activities" className="text-xs font-bold text-primary hover:underline">Lihat Semua</Link>
          </div>
          <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto pr-2">
            {activities.length > 0 ? (
              activities.slice(0, 5).map((a) => (
                <div key={a.id} className="py-3 flex justify-between text-sm items-center hover:bg-slate-50 px-2 rounded-xl transition cursor-pointer">
                  <div>
                    <p className="font-extrabold text-secondary">{a.title}</p>
                    <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                      {new Date(a.dateStart).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-xl border uppercase tracking-wider ${a.status === 'Active' ? 'bg-emerald-50 text-success border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                    {a.status === 'Active' ? 'Aktif' : 'Selesai'}
                  </span>
                </div>
              ))
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center mb-3">
                  <Calendar className="h-6 w-6 text-slate-300" />
                </div>
                <p className="text-slate-500 font-semibold text-sm">Tidak ada agenda dalam waktu dekat</p>
                <p className="text-xs text-slate-400 mt-1">Tambahkan agenda di menu Kegiatan Rayon</p>
              </div>
            )}
          </div>
        </div>

        {}
        <div className="rounded-3xl border border-borderLight bg-white p-6 shadow-sm space-y-5 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-secondary flex items-center gap-2.5">
              <ClipboardCheck className="h-5 w-5 text-warning" />
              Menunggu Verifikasi Piket
            </h3>
            <Link to="/duty" className="text-xs font-bold text-primary hover:underline">Kelola Piket</Link>
          </div>
          <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto pr-2">
            {reports.filter(r => r.status === 'Pending').length > 0 ? (
              reports.filter(r => r.status === 'Pending').slice(0, 5).map((r) => (
                <div key={r.id} className="py-3 flex justify-between text-sm items-center hover:bg-slate-50 px-2 rounded-xl transition cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center overflow-hidden">
                      {r.student?.user?.avatarUrl ? (
                         <img src={`http://localhost:5000${r.student.user.avatarUrl}`} alt="Avatar" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-blue-500 font-bold text-sm">{r.student?.name?.[0] || '?'}</span>
                      )}
                    </div>
                    <div>
                      <p className="font-extrabold text-secondary">{r.student?.name || 'Siswa'}</p>
                      <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                        Tugas: {r.dutySchedule?.area || '-'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-xl border uppercase tracking-wider bg-amber-50 text-amber-600 border-amber-100">
                    Menunggu
                  </span>
                </div>
              ))
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center mb-3">
                  <ShieldCheck className="h-6 w-6 text-slate-300" />
                </div>
                <p className="text-slate-500 font-semibold text-sm">Semua laporan piket sudah diverifikasi</p>
                <p className="text-xs text-slate-400 mt-1">Kerja bagus, pembimbing!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PembimbingDashboard;
