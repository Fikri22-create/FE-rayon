import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Table from '../../components/Table.jsx';
import Modal from '../../components/Modal.jsx';
import ChartWrapper from '../../components/ChartWrapper.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import useAuth from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, LineChart, Target, ClipboardCheck } from 'lucide-react';

const GuidancePanel = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('notes');
  const [notes, setNotes] = useState([]);
  const [scores, setScores] = useState([]);
  const [targets, setTargets] = useState([]);
  const [students, setStudents] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedStudentChartId, setSelectedStudentChartId] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    studentId: '', note: '', type: 'Pembinaan', date: '',
    integrity: 80, religious: 80, nationalist: 80, independent: 80, cooperation: 80, academicYearId: '', notes: '',
    title: '', description: '', deadline: '', status: 'Pending'
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [nRes, sRes, tRes, stRes, aRes] = await Promise.all([
        api.get('/operational/guidance'),
        api.get('/operational/character-scores'),
        api.get('/operational/targets'),
        api.get('/users/students'),
        api.get('/master/academic-years')
      ]);
      setNotes(nRes.data.data);
      setScores(sRes.data.data);
      setTargets(tRes.data.data);
      const activeSt = stRes.data.data.filter(s => s.status === 'Active');
      setStudents(activeSt);
      setAcademicYears(aRes.data.data);
      if (activeSt.length > 0) {
        setSelectedStudentChartId(activeSt[0].id);
      }
    } catch (err) {
      toast.error('Gagal mengambil data pembinaan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      studentId: students[0]?.id || '', note: '', type: 'Pembinaan', date: new Date().toISOString().split('T')[0],
      integrity: 80, religious: 80, nationalist: 80, independent: 80, cooperation: 80,
      academicYearId: academicYears.find(y => y.status === 'Active')?.id || '', notes: '',
      title: '', description: '', deadline: new Date().toISOString().split('T')[0], status: 'Pending'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      studentId: item.studentId || '',
      note: item.note || '',
      type: item.type || 'Pembinaan',
      date: item.date || '',
      integrity: item.integrity || 80,
      religious: item.religious || 80,
      nationalist: item.nationalist || 80,
      independent: item.independent || 80,
      cooperation: item.cooperation || 80,
      academicYearId: item.academicYearId || '',
      notes: item.notes || '',
      title: item.title || '',
      description: item.description || '',
      deadline: item.deadline || '',
      status: item.status || 'Pending'
    });
    setModalOpen(true);
  };

  const handleDelete = (id) => {
    toast((t) => (
      <div className="space-y-2">
        <p className="text-xs font-bold text-secondary">Apakah Anda yakin ingin menghapus data ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="px-2.5 py-1 text-xs font-bold bg-slate-100 rounded-lg text-slate-500 hover:bg-slate-200 transition">Batal</button>
          <button onClick={async () => {
            toast.dismiss(t.id);
            try {
              await api.delete(`/operational/${activeTab === 'notes' ? 'guidance' : activeTab}/${id}`);
              toast.success('Data berhasil dihapus');
              fetchData();
            } catch (err) {
              toast.error('Gagal menghapus data');
            }
          }} className="px-2.5 py-1 text-xs font-bold bg-danger text-white rounded-lg hover:bg-red-600 transition">Hapus</button>
        </div>
      </div>
    ), { position: 'top-center' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = activeTab === 'notes' ? 'guidance' : activeTab;
      if (editingItem) {
        await api.put(`/operational/${endpoint}/${editingItem.id}`, formData);
        toast.success('Data berhasil diperbarui');
      } else {
        await api.post(`/operational/${endpoint}`, formData);
        toast.success('Data berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleUpdateTargetStatus = async (id, status) => {
    try {
      await api.put(`/operational/targets/${id}`, { status });
      toast.success('Status target diperbarui');
      fetchData();
    } catch (err) {
      toast.error('Gagal memperbarui status');
    }
  };

  const studentChartData = (() => {
    const studentScores = scores
      .filter(s => s.studentId === Number(selectedStudentChartId))
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    if (studentScores.length === 0) return null;

    return {
      labels: studentScores.map((s, idx) => `Bulan ${idx + 1}`),
      datasets: [
        {
          label: 'Disiplin',
          data: studentScores.map(s => s.integrity),
          borderColor: '#2563EB',
          tension: 0.2,
          fill: false
        },
        {
          label: 'Tanggung Jawab',
          data: studentScores.map(s => s.religious),
          borderColor: '#22C55E',
          tension: 0.2,
          fill: false
        },
        {
          label: 'Kerja Sama',
          data: studentScores.map(s => s.cooperation),
          borderColor: '#F59E0B',
          tension: 0.2,
          fill: false
        }
      ]
    };
  })();

  const noteColumns = [
    { header: 'Tanggal', accessor: (row) => row.date, sortable: true },
    { header: 'Siswa', accessor: (row) => row.student?.name, sortable: true },
    { header: 'Tipe', accessor: (row) => row.type, sortable: true },
    { header: 'Catatan Bimbingan', accessor: (row) => row.note },
    { header: 'Pembimbing', accessor: (row) => row.teacher?.name },
    ...(user.role !== 'Siswa' ? [{
      header: 'Aksi',
      accessor: (row) => row.id,
      render: (row) => (
        <div className="flex gap-2">
          <button onClick={() => handleOpenEdit(row)} className="p-1.5 text-primary hover:bg-blue-50 rounded-lg"><Edit2 className="h-4 w-4" /></button>
          <button onClick={() => handleDelete(row.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
        </div>
      )
    }] : [])
  ];

  const scoreColumns = [
    { header: 'Siswa', accessor: (row) => row.student?.name, sortable: true },
    { header: 'Tahun Ajaran', accessor: (row) => row.academicYear?.year },
    { header: 'Disiplin', accessor: (row) => row.integrity, sortable: true },
    { header: 'Tanggung Jawab', accessor: (row) => row.religious, sortable: true },
    { header: 'Kepemimpinan', accessor: (row) => row.nationalist, sortable: true },
    { header: 'Kerja Sama', accessor: (row) => row.cooperation, sortable: true },
    ...(user.role !== 'Siswa' ? [{
      header: 'Aksi',
      accessor: (row) => row.id,
      render: (row) => (
        <div className="flex gap-2">
          <button onClick={() => handleOpenEdit(row)} className="p-1.5 text-primary hover:bg-blue-50 rounded-lg"><Edit2 className="h-4 w-4" /></button>
          <button onClick={() => handleDelete(row.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
        </div>
      )
    }] : [])
  ];

  const targetColumns = [
    { header: 'Nama Target', accessor: (row) => row.title, sortable: true },
    { header: 'Siswa', accessor: (row) => row.student?.name, sortable: true },
    { header: 'Deadline', accessor: (row) => row.deadline, sortable: true },
    {
      header: 'Status',
      accessor: (row) => row.status,
      render: (row) => (
        <select
          value={row.status}
          onChange={(e) => handleUpdateTargetStatus(row.id, e.target.value)}
          className="rounded-lg border border-borderLight bg-white px-2 py-1 text-xs focus:outline-none"
        >
          <option value="Pending">Pending</option>
          <option value="InProgress">InProgress</option>
          <option value="Completed">Completed</option>
        </select>
      )
    },
    ...(user.role !== 'Siswa' ? [{
      header: 'Aksi',
      accessor: (row) => row.id,
      render: (row) => (
        <div className="flex gap-2">
          <button onClick={() => handleOpenEdit(row)} className="p-1.5 text-primary hover:bg-blue-50 rounded-lg"><Edit2 className="h-4 w-4" /></button>
          <button onClick={() => handleDelete(row.id)} className="p-1.5 text-danger hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
        </div>
      )
    }] : [])
  ];

  if (loading) return <LoadingSkeleton type="table" />;

  if (user.role === 'Siswa') {
    const completedTargets = targets.filter(t => t.status === 'Completed').length;
    const progressPercent = targets.length > 0 ? Math.round((completedTargets / targets.length) * 100) : 0;

    const myChartData = scores.length > 0 ? {
      labels: scores.map((s, idx) => `Bulan ${idx + 1}`),
      datasets: [
        { label: 'Disiplin', data: scores.map(s => s.integrity), borderColor: '#2563EB', tension: 0.2, fill: false },
        { label: 'Tanggung Jawab', data: scores.map(s => s.religious), borderColor: '#22C55E', tension: 0.2, fill: false },
        { label: 'Kerja Sama', data: scores.map(s => s.cooperation), borderColor: '#F59E0B', tension: 0.2, fill: false }
      ]
    } : null;

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-black text-secondary">Target & Pembinaan</h1>
          <p className="text-slate-400 text-sm font-semibold">Pantau perkembangan karakter dan target yang diberikan pembimbing.</p>
        </div>

        {}
        <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <h3 className="text-lg font-bold text-secondary">Progres Target</h3>
              <p className="text-sm text-slate-400 font-semibold">{completedTargets} dari {targets.length} target selesai</p>
            </div>
            <span className="text-3xl font-black text-primary">{progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
            <div className="bg-primary h-3 rounded-full transition-all duration-1000" style={{ width: `${progressPercent}%` }}></div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-secondary flex items-center gap-2"><Target className="h-5 w-5 text-primary" /> Daftar Target</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {targets.length > 0 ? targets.map(t => (
                <div key={t.id} className="bg-white border border-borderLight rounded-2xl p-4 shadow-sm hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-secondary text-sm">{t.title}</h4>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-lg uppercase ${
                      t.status === 'Completed' ? 'bg-emerald-50 text-success' :
                      t.status === 'InProgress' ? 'bg-blue-50 text-primary' : 'bg-amber-50 text-amber-600'
                    }`}>{t.status}</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{t.description}</p>
                  <div className="text-[10px] text-slate-400 font-bold bg-slate-50 inline-block px-2 py-1 rounded">
                    Tenggat: {t.deadline}
                  </div>
                </div>
              )) : <p className="text-sm text-slate-400">Belum ada target yang diberikan.</p>}
            </div>
          </div>

          <div className="space-y-8">
            {}
            <div className="bg-white border border-borderLight rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-secondary flex items-center gap-2 mb-4"><LineChart className="h-5 w-5 text-primary" /> Grafik Karakter</h3>
              {myChartData ? <ChartWrapper type="line" data={myChartData} /> : <p className="text-sm text-slate-400">Belum ada penilaian karakter.</p>}
            </div>

            {}
            <div className="bg-white border border-borderLight rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-secondary flex items-center gap-2"><ClipboardCheck className="h-5 w-5 text-primary" /> Catatan Pembimbing</h3>
              <div className="relative border-l-2 border-slate-100 ml-3 space-y-6">
                {notes.length > 0 ? notes.map(n => (
                  <div key={n.id} className="relative pl-6">
                    <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1.5 ring-4 ring-white"></div>
                    <span className="text-[10px] font-bold text-slate-400">{n.date}</span>
                    <h4 className="font-bold text-sm text-secondary mt-0.5">{n.type}</h4>
                    <p className="text-xs text-slate-500 mt-1">{n.note}</p>
                  </div>
                )) : <p className="text-sm text-slate-400 pl-4">Belum ada catatan pembinaan.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-secondary">Catatan & Karakter</h1>
          <p className="text-slate-400 text-sm font-semibold">Tinjau nilai karakter bulanan, catatan pelanggaran, dan progress target bimbingan.</p>
        </div>
        {user.role !== 'Siswa' && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" />
            Tambah Data
          </button>
        )}
      </div>

      {}
      <div className="flex border-b border-borderLight gap-6">
        <button onClick={() => setActiveTab('notes')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'notes' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Catatan Pembinaan</button>
        <button onClick={() => setActiveTab('character-scores')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'character-scores' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Penilaian Karakter</button>
        <button onClick={() => setActiveTab('targets')} className={`pb-3 text-sm font-bold border-b-2 transition ${activeTab === 'targets' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Target Pembinaan</button>
      </div>

      {}
      {activeTab === 'character-scores' && (
        <div className="rounded-2xl border border-borderLight bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-secondary flex items-center gap-2">
              <LineChart className="h-5 w-5 text-primary" />
              Histori Perkembangan Karakter Siswa
            </h3>
            {user.role !== 'Siswa' && (
              <select
                value={selectedStudentChartId}
                onChange={(e) => setSelectedStudentChartId(e.target.value)}
                className="rounded-xl border border-borderLight bg-bgLight px-3 py-1.5 text-xs font-bold focus:outline-none"
              >
                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            )}
          </div>
          {studentChartData ? (
            <ChartWrapper type="line" data={studentChartData} />
          ) : (
            <p className="text-center py-10 text-slate-400 text-sm font-semibold">Belum ada riwayat karakter bulanan untuk siswa terpilih.</p>
          )}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm">
        {activeTab === 'notes' && <Table columns={noteColumns} data={notes} searchPlaceholder="Cari catatan..." exportFilename="Laporan_Pembinaan" />}
        {activeTab === 'character-scores' && <Table columns={scoreColumns} data={scores} searchPlaceholder="Cari nilai..." exportFilename="Nilai_Karakter" />}
        {activeTab === 'targets' && <Table columns={targetColumns} data={targets} searchPlaceholder="Cari target..." exportFilename="Target_Pembinaan" />}
      </div>

      {}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingItem ? 'Edit Entri' : 'Tambah Entri'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'notes' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Siswa</label>
                <select required value={formData.studentId} onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="">Pilih Siswa...</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.nis})</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Jenis Catatan</label>
                <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="Pelanggaran">Pelanggaran</option>
                  <option value="Pembinaan">Pembinaan</option>
                  <option value="Motivasi">Motivasi</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Tanggal</label>
                <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Isi Catatan Bimbingan</label>
                <textarea required value={formData.note} onChange={(e) => setFormData({ ...formData, note: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary" rows={3} />
              </div>
            </>
          )}

          {activeTab === 'character-scores' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Siswa</label>
                <select required value={formData.studentId} onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih Siswa...</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Disiplin (1-100)</label>
                  <input type="number" required min="1" max="100" value={formData.integrity} onChange={(e) => setFormData({ ...formData, integrity: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Tanggung Jawab (1-100)</label>
                  <input type="number" required min="1" max="100" value={formData.religious} onChange={(e) => setFormData({ ...formData, religious: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Kepemimpinan (1-100)</label>
                  <input type="number" required min="1" max="100" value={formData.nationalist} onChange={(e) => setFormData({ ...formData, nationalist: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Kerja Sama (1-100)</label>
                  <input type="number" required min="1" max="100" value={formData.cooperation} onChange={(e) => setFormData({ ...formData, cooperation: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Catatan</label>
                <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={2} />
              </div>
            </>
          )}

          {activeTab === 'targets' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nama Target</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Siswa</label>
                <select required value={formData.studentId} onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih Siswa...</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Deadline</label>
                <input type="date" required value={formData.deadline} onChange={(e) => setFormData({ ...formData, deadline: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Deskripsi</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none" rows={3} />
              </div>
            </>
          )}

          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition">Simpan Data</button>
        </form>
      </Modal>
    </div>
  );
};

export default GuidancePanel;
