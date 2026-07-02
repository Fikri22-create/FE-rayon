import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api.js';
import toast from 'react-hot-toast';
import { Clock, CheckCircle2, AlertTriangle, Download, CalendarDays, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import { motion, AnimatePresence } from 'framer-motion';

const statusConfig = {
  Pending: { label: 'Menunggu', color: 'bg-amber-50 text-amber-600 border-amber-200', icon: Clock },
  Validated: { label: 'Selesai', color: 'bg-emerald-50 text-emerald-600 border-emerald-200', icon: CheckCircle2 },
  Rejected: { label: 'Ditolak', color: 'bg-rose-50 text-rose-600 border-rose-200', icon: AlertTriangle },
};

const DutyHistory = () => {
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchHistory = async (y) => {
    setLoading(true);
    try {
      const res = await api.get(`/duties/history/${y}`);
      setHistory(res.data.data || []);
      setCurrentPage(1); 
    } catch (err) {
      toast.error('Gagal mengambil riwayat piket');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(year);
  }, [year]);

  const handleExport = async () => {
    try {
      const response = await api.get(`/duties/export/${year}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `piket_${year}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Laporan Excel berhasil diunduh');
    } catch (err) {
      toast.error('Gagal mengekspor Excel');
    }
  };

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

  const filteredData = useMemo(() => {
    return history.filter(item => {
      const matchesSearch = (item.studentName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                            (item.rombel?.toLowerCase() || '').includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [history, searchTerm, statusFilter]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage]);

  const stats = [
    { label: 'Total Laporan', value: history.length, color: 'bg-blue-50 border-blue-100 text-blue-700' },
    { label: 'Selesai', value: history.filter(h => h.status === 'Validated').length, color: 'bg-emerald-50 border-emerald-100 text-emerald-700' },
    { label: 'Menunggu', value: history.filter(h => h.status === 'Pending').length, color: 'bg-amber-50 border-amber-100 text-amber-700' },
    { label: 'Ditolak', value: history.filter(h => h.status === 'Rejected').length, color: 'bg-rose-50 border-rose-100 text-rose-700' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-secondary tracking-tight">Riwayat Piket</h1>
          <p className="text-slate-400 text-sm font-semibold mt-1">Data historis pelaksanaan piket harian rayon.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="rounded-xl border border-borderLight bg-white px-4 py-2.5 text-sm font-bold text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition cursor-pointer"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/20 hover:bg-blue-700 hover:shadow-lg transition-all active:scale-95"
          >
            <Download className="h-4 w-4" />
            Export Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <motion.div whileHover={{ y: -2 }} key={stat.label} className={`rounded-2xl border p-5 shadow-sm transition-shadow ${stat.color}`}>
            <p className="text-xs font-extrabold uppercase opacity-80 tracking-wider">{stat.label}</p>
            <p className="text-4xl font-black mt-2 tracking-tight">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-borderLight shadow-sm overflow-hidden">
        <div className="p-6 border-b border-borderLight bg-slate-50/50 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama siswa atau rombel..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-borderLight text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition bg-white"
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="h-5 w-5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="rounded-xl border border-borderLight bg-white px-4 py-2.5 text-sm font-semibold text-secondary focus:outline-none focus:border-primary transition w-full md:w-auto cursor-pointer"
            >
              <option value="All">Semua Status</option>
              <option value="Pending">Menunggu</option>
              <option value="Validated">Selesai</option>
              <option value="Rejected">Ditolak</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6"><LoadingSkeleton type="table" /></div>
          ) : paginatedData.length === 0 ? (
            <div className="py-20 text-center px-4">
              <div className="h-20 w-20 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4 border border-slate-100">
                <CalendarDays className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="font-extrabold text-secondary text-lg">Tidak ada data ditemukan</h3>
              <p className="text-slate-400 text-sm mt-1">Coba sesuaikan kata kunci pencarian atau filter status.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Tgl / Hari</th>
                  <th className="text-left px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Siswa</th>
                  <th className="text-left px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Bukti Foto</th>
                  <th className="text-left px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderLight">
                <AnimatePresence>
                  {paginatedData.map((item, idx) => {
                    const cfg = statusConfig[item.status] || statusConfig.Pending;
                    const Icon = cfg.icon;
                    return (
                      <motion.tr
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: idx * 0.02 }}
                        key={`${item.date}-${item.studentName}-${idx}`}
                        className="group hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <p className="font-bold text-secondary">{item.date}</p>
                          <p className="text-xs text-slate-400 font-semibold">{item.dayOfWeek}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-secondary">{item.studentName}</p>
                          <p className="text-xs text-slate-500 font-medium bg-slate-100 inline-block px-2 py-0.5 rounded-md mt-1">{item.rombel}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-extrabold shadow-sm ${cfg.color}`}>
                            <Icon className="h-4 w-4" />
                            {cfg.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-3">
                            {item.photoBeforeUrl && (
                              <a href={`http://localhost:5000${item.photoBeforeUrl}`} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 group/img">
                                <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden relative">
                                  <img src={`http://localhost:5000${item.photoBeforeUrl}`} alt="Before" className="w-full h-full object-cover group-hover/img:scale-110 transition-transform" />
                                </div>
                                <span className="text-[10px] font-bold text-slate-500">Sebelum</span>
                              </a>
                            )}
                            {item.photoAfterUrl && (
                              <a href={`http://localhost:5000${item.photoAfterUrl}`} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 group/img">
                                <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden relative">
                                  <img src={`http://localhost:5000${item.photoAfterUrl}`} alt="After" className="w-full h-full object-cover group-hover/img:scale-110 transition-transform" />
                                </div>
                                <span className="text-[10px] font-bold text-slate-500">Sesudah</span>
                              </a>
                            )}
                            {!item.photoBeforeUrl && !item.photoAfterUrl && (
                              <span className="text-xs font-semibold text-slate-300 italic py-2">Tanpa Foto</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-600 line-clamp-2 max-w-xs leading-snug">
                            {item.notes || item.validationNotes || <span className="text-slate-300 italic">-</span>}
                          </p>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          )}
        </div>
        
        {}
        {!loading && totalPages > 1 && (
          <div className="border-t border-borderLight px-6 py-4 flex items-center justify-between bg-slate-50">
            <p className="text-sm font-semibold text-slate-500">
              Halaman <span className="text-secondary font-bold">{currentPage}</span> dari <span className="text-secondary font-bold">{totalPages}</span>
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-xl border border-borderLight bg-white text-secondary hover:bg-slate-100 disabled:opacity-50 transition"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-xl border border-borderLight bg-white text-secondary hover:bg-slate-100 disabled:opacity-50 transition"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DutyHistory;
