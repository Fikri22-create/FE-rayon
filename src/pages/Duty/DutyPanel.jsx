import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Table from '../../components/Table.jsx';
import Modal from '../../components/Modal.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import useAuth from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';
import { Plus, Check, X, Play, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';

const DutyPanel = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('schedules');
  const [schedules, setSchedules] = useState([]);
  const [reports, setReports] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    dayOfWeek: 'Senin', notes: '', dutyScheduleId: '', date: new Date().toISOString().split('T')[0]
  });
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [photoBefore, setPhotoBefore] = useState(null);
  const [photoAfter, setPhotoAfter] = useState(null);

  const [valModalOpen, setValModalOpen] = useState(false);
  const [validatingReport, setValidatingReport] = useState(null);
  const [validationData, setValidationData] = useState({ status: 'Validated', validationNotes: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [schRes, repRes, stRes] = await Promise.all([
        api.get('/duties/schedules'),
        api.get('/duties/reports'),
        api.get('/users/students')
      ]);
      setSchedules(schRes.data.data);
      setReports(repRes.data.data);
      setStudents(stRes.data.data.filter(s => s.status === 'Active'));
    } catch (err) {
      toast.error('Gagal mengambil data piket');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setFormData({
      dayOfWeek: 'Senin', notes: '', dutyScheduleId: schedules[0]?.id || '', date: new Date().toISOString().split('T')[0]
    });
    setSelectedStudentIds([]);
    setPhotoBefore(null);
    setPhotoAfter(null);
    setModalOpen(true);
  };

  const handleToggleStudent = (id) => {
    if (selectedStudentIds.includes(id)) {
      setSelectedStudentIds(selectedStudentIds.filter(x => x !== id));
    } else {
      setSelectedStudentIds([...selectedStudentIds, id]);
    }
  };

  const handleDeleteSchedule = (id) => {
    toast((t) => (
      <div className="space-y-2">
        <p className="text-xs font-bold text-secondary">Hapus jadwal piket ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-2.5 py-1 text-xs font-bold bg-slate-100 rounded-lg text-slate-500 hover:bg-slate-200 transition">Batal</button>
          <button onClick={async () => {
            toast.dismiss(t.id);
            try {
              await api.delete(`/duties/schedules/${id}`);
              toast.success('Jadwal piket berhasil dihapus');
              fetchData();
            } catch (err) {
              toast.error('Gagal menghapus jadwal');
            }
          }} className="px-2.5 py-1 text-xs font-bold bg-danger text-white rounded-lg hover:bg-red-600 transition">Hapus</button>
        </div>
      </div>
    ), { position: 'top-center' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (activeTab === 'schedules') {
        if (selectedStudentIds.length === 0) {
          toast.error('Pilih setidaknya satu siswa');
          return;
        }
        
        await api.post('/duties/schedules', {
          rayonId: 1, 
          studentIds: selectedStudentIds,
          dayOfWeek: formData.dayOfWeek,
          date: formData.date
        });
        toast.success('Kelompok jadwal piket berhasil dibuat');
      } else {
        const data = new FormData();
        data.append('dutyScheduleId', formData.dutyScheduleId);
        data.append('date', formData.date);
        data.append('notes', formData.notes);
        if (photoBefore) data.append('photoBefore', photoBefore);
        if (photoAfter) data.append('photoAfter', photoAfter);

        await api.post('/duties/reports', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Laporan piket berhasil diajukan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleStartDuty = async (scheduleId) => {
    try {
      await api.post('/duties/reports', {
        dutyScheduleId: scheduleId,
        date: new Date().toISOString().split('T')[0],
        notes: 'Piket sedang dikerjakan',
        status: 'Pending'
      });
      toast.success('Piket dimulai! Jangan lupa unggah dokumentasi jika sudah selesai.');
      fetchData();
    } catch (err) {
      toast.error('Gagal memulai piket');
    }
  };

  const handleExport = async () => {
    try {
      const year = new Date().getFullYear().toString();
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

  const handleOpenValidation = (report) => {
    setValidatingReport(report);
    setValidationData({ status: 'Validated', validationNotes: '' });
    setValModalOpen(true);
  };

  const handleValidationSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/duties/reports/${validatingReport.id}/validate`, validationData);
      toast.success('Laporan piket telah divalidasi');
      setValModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error('Gagal memvalidasi laporan');
    }
  };

  const getPiketStatus = (sch) => {
    const today = new Date().toISOString().split('T')[0];
    const report = reports.find(r => r.dutyScheduleId === sch.id && r.date === today);
    if (!report) return { text: 'Belum Dimulai', color: 'bg-slate-100 text-slate-500 border-slate-200', icon: Clock };

    if (report.notes === 'Piket sedang dikerjakan' && !report.photoAfterUrl) {
      return { text: 'Sedang Dikerjakan', color: 'bg-amber-50 text-warning border-amber-200', icon: Play };
    }

    switch (report.status) {
      case 'Pending':
        return { text: 'Menunggu Validasi', color: 'bg-blue-50 text-primary border-blue-200', icon: Clock };
      case 'Validated':
        return { text: 'Selesai', color: 'bg-emerald-50 text-success border-emerald-200', icon: CheckCircle2 };
      case 'Rejected':
        return { text: 'Ditolak', color: 'bg-rose-50 text-danger border-rose-200', icon: AlertTriangle };
      default:
        return { text: 'Belum Dimulai', color: 'bg-slate-100 text-slate-500 border-slate-200', icon: Clock };
    }
  };

  const scheduleColumns = [
    { header: 'Hari', accessor: (row) => row.dayOfWeek, sortable: true },
    { header: 'Tanggal', accessor: (row) => row.date, sortable: true },
    { header: 'Siswa', accessor: (row) => row.student?.name, sortable: true },
    { header: 'Rombel', accessor: (row) => row.student?.classroom?.name },
    {
      header: 'Status Hari Ini',
      accessor: (row) => row.id,
      render: (row) => {
        const stat = getPiketStatus(row);
        const Icon = stat.icon;
        return (
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${stat.color}`}>
              <Icon className="h-3.5 w-3.5" />
              {stat.text}
            </span>
            {user.role === 'Siswa' && stat.text === 'Belum Dimulai' && (
              <button
                onClick={() => handleStartDuty(row.id)}
                className="flex items-center gap-1 rounded-lg bg-primary text-white px-2 py-1 text-xs font-bold hover:bg-blue-700 transition"
              >
                Mulai Piket
              </button>
            )}
          </div>
        );
      }
    },
    ...(user.role !== 'Siswa' ? [{
      header: 'Aksi',
      accessor: (row) => row.id,
      render: (row) => (
        <button onClick={() => handleDeleteSchedule(row.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><X className="h-4 w-4" /></button>
      )
    }] : [])
  ];

  const reportColumns = [
    { header: 'Tanggal', accessor: (row) => row.date, sortable: true },
    { header: 'Siswa', accessor: (row) => row.schedule?.student?.name, sortable: true },
    {
      header: 'Foto Sebelum',
      accessor: (row) => row.photoBeforeUrl,
      render: (row) => row.photoBeforeUrl ? (
        <a href={`http://localhost:5000${row.photoBeforeUrl}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-primary hover:underline">Lihat Foto</a>
      ) : '-'
    },
    {
      header: 'Foto Sesudah',
      accessor: (row) => row.photoAfterUrl,
      render: (row) => row.photoAfterUrl ? (
        <a href={`http://localhost:5000${row.photoAfterUrl}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-primary hover:underline">Lihat Foto</a>
      ) : '-'
    },
    { header: 'Status Validasi', accessor: (row) => row.status, sortable: true },
    { header: 'Catatan Pembimbing', accessor: (row) => row.validationNotes || '-' },
    ...(user.role !== 'Siswa' ? [{
      header: 'Validasi',
      accessor: (row) => row.id,
      render: (row) => row.status === 'Pending' ? (
        <button onClick={() => handleOpenValidation(row)} className="flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-success hover:bg-emerald-100 transition">
          <Check className="h-3.5 w-3.5" />
          Verifikasi
        </button>
      ) : <span className="text-xs text-slate-400 font-semibold">Tervalidasi</span>
    }] : [])
  ];

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-secondary">Piket Kelompok</h1>
          <p className="text-slate-400 text-sm font-semibold">Manajemen tugas kebersihan harian bersama bagi anggota Rayon Cicurug 10.</p>
        </div>
        {(user.role !== 'Siswa' || activeTab === 'reports') && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" />
            {activeTab === 'schedules' ? 'Buat Kelompok Piket' : 'Unggah Laporan'}
          </button>
        )}
      </div>

      {}
      <div className="flex border-b border-borderLight gap-6">
        <button onClick={() => setActiveTab('schedules')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'schedules' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Jadwal Kelompok</button>
        <button onClick={() => setActiveTab('reports')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'reports' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Laporan & Bukti Foto</button>
      </div>

      <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm">
        {activeTab === 'schedules' && <Table columns={scheduleColumns} data={schedules} searchPlaceholder="Cari jadwal..." exportFilename="Jadwal_Kelompok_Piket" />}
        {activeTab === 'reports' && (
          <>
            <div className="flex justify-end mb-2">
              <button
                onClick={handleExport}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
              >
                Export Excel
              </button>
            </div>
            <Table 
              columns={reportColumns} 
              data={reports} 
              searchPlaceholder="Cari laporan..." 
              exportFilename="Laporan_Kelompok_Piket" 
              filterOptions={[
                { columnHeader: 'Siswa', options: Array.from(new Set(reports.map(r => r.schedule?.student?.name).filter(Boolean))) },
                { columnHeader: 'Status Validasi', options: ['Pending', 'Validated', 'Rejected'] }
              ]}
            />
          </>
        )}
      </div>

      {}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={activeTab === 'schedules' ? 'Atur Kelompok Piket' : 'Unggah Bukti Laporan'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'schedules' ? (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Hari Bertugas</label>
                <select value={formData.dayOfWeek} onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="Senin">Senin</option>
                  <option value="Selasa">Selasa</option>
                  <option value="Rabu">Rabu</option>
                  <option value="Kamis">Kamis</option>
                  <option value="Jumat">Jumat</option>
                </select>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Tanggal</label>
                  <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Pilih Anggota Kelompok (Multi-Select)</label>
                <div className="border border-borderLight rounded-xl p-3 max-h-48 overflow-y-auto space-y-2">
                  {students.map((student) => (
                    <label key={student.id} className="flex items-center gap-2 text-sm text-slate-600 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedStudentIds.includes(student.id)}
                        onChange={() => handleToggleStudent(student.id)}
                        className="rounded text-primary focus:ring-primary"
                      />
                      {student.name} ({student.classroom?.name})
                    </label>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Jadwal Tugas</label>
                <select required value={formData.dutyScheduleId} onChange={(e) => setFormData({ ...formData, dutyScheduleId: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih Jadwal...</option>
                  {schedules.map(s => <option key={s.id} value={s.id}>{s.dayOfWeek} - {s.student?.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Tanggal</label>
                <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Foto Kondisi Sebelum Piket</label>
                <input type="file" required accept="image/*" onChange={(e) => setPhotoBefore(e.target.files[0])} className="w-full text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-bold file:text-primary hover:file:bg-blue-100" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Foto Kondisi Sesudah Piket</label>
                <input type="file" required accept="image/*" onChange={(e) => setPhotoAfter(e.target.files[0])} className="w-full text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-bold file:text-primary hover:file:bg-blue-100" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Catatan Laporan</label>
                <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={3} placeholder="Contoh: Lantai sudah disapu dan dipel..." />
              </div>
            </>
          )}
          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Simpan</button>
        </form>
      </Modal>

      <Modal isOpen={valModalOpen} onClose={() => setValModalOpen(false)} title="Verifikasi Laporan Piket">
        <form onSubmit={handleValidationSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Keputusan Verifikasi</label>
            <select value={validationData.status} onChange={(e) => setValidationData({ ...validationData, status: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
              <option value="Validated">Disetujui (Selesai)</option>
              <option value="Rejected">Ditolak (Perlu Perbaikan)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Catatan Pembimbing</label>
            <textarea value={validationData.validationNotes} onChange={(e) => setValidationData({ ...validationData, validationNotes: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={3} placeholder="Berikan saran..." />
          </div>
          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Kirim Verifikasi</button>
        </form>
      </Modal>
    </div>
  );
};

export default DutyPanel;
