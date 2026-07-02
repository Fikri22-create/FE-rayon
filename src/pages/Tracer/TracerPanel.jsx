import React, { useState, useEffect } from 'react';
import api from '../../services/api.js';
import Table from '../../components/Table.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import useAuth from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';
import { Briefcase, Send } from 'lucide-react';

const TracerPanel = () => {
  const { user } = useAuth();
  const [tracers, setTracers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    graduationYear: 2025,
    status: 'Mencari Kerja',
    companyOrUniversity: '',
    positionOrMajor: '',
    salaryRange: 'Rp 3.000.000 - Rp 5.000.000',
    contactNumber: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      if (user.role === 'Admin' || user.role === 'Pembimbing Rayon') {
        const res = await api.get('/tracers');
        setTracers(res.data.data);
      } else if (user.role === 'Alumni') {
        
        const res = await api.get('/tracers');
        const personal = res.data.data.find(t => t.userId === user.id);
        if (personal) {
          setFormData({
            graduationYear: personal.graduationYear,
            status: personal.status,
            companyOrUniversity: personal.companyOrUniversity || '',
            positionOrMajor: personal.positionOrMajor || '',
            salaryRange: personal.salaryRange || '',
            contactNumber: personal.contactNumber || ''
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/tracers/submit', formData);
      toast.success('Kuesioner tracer study berhasil dikirim');
      fetchData();
    } catch (err) {
      toast.error('Gagal mengirim kuesioner');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { header: 'Nama Alumni', accessor: (row) => row.user?.student?.name || 'N/A', sortable: true },
    { header: 'Tahun Lulus', accessor: (row) => row.graduationYear, sortable: true },
    { header: 'Status Karir', accessor: (row) => row.status, sortable: true },
    { header: 'Instansi / Perusahaan', accessor: (row) => row.companyOrUniversity || '-', sortable: true },
    { header: 'Jurusan / Posisi', accessor: (row) => row.positionOrMajor || '-' },
    { header: 'Rentang Gaji', accessor: (row) => row.salaryRange || '-' },
    { header: 'No. Kontak', accessor: (row) => row.contactNumber || '-' }
  ];

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-secondary">Tracer Study</h1>
        <p className="text-slate-400 text-sm font-semibold">Tinjau rekam jejak lulusan untuk mengukur keterkaitan sekolah dengan dunia kerja.</p>
      </div>

      {user.role === 'Alumni' ? (
        <div className="max-w-2xl bg-white rounded-2xl border border-borderLight p-8 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Kuesioner Tracer Study Alumni
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Tahun Kelulusan</label>
                <input
                  type="number"
                  required
                  value={formData.graduationYear}
                  onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Status Saat Ini</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="Kuliah">Kuliah</option>
                  <option value="Kerja">Kerja</option>
                  <option value="Wirausaha">Wirausaha</option>
                  <option value="Mencari Kerja">Mencari Kerja</option>
                </select>
              </div>

              {formData.status !== 'Mencari Kerja' && (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Nama Perusahaan / Universitas</label>
                    <input
                      type="text"
                      required
                      value={formData.companyOrUniversity}
                      onChange={(e) => setFormData({ ...formData, companyOrUniversity: e.target.value })}
                      className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Posisi / Program Studi</label>
                    <input
                      type="text"
                      required
                      value={formData.positionOrMajor}
                      onChange={(e) => setFormData({ ...formData, positionOrMajor: e.target.value })}
                      className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none"
                    />
                  </div>

                  {formData.status !== 'Kuliah' && (
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">Rentang Gaji Bulanan</label>
                      <select
                        value={formData.salaryRange}
                        onChange={(e) => setFormData({ ...formData, salaryRange: e.target.value })}
                        className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none"
                      >
                        <option value="Di bawah Rp 3.000.000">Di bawah Rp 3.000.000</option>
                        <option value="Rp 3.000.000 - Rp 5.000.000">Rp 3.000.000 - Rp 5.000.000</option>
                        <option value="Rp 5.000.000 - Rp 7.500.000">Rp 5.000.000 - Rp 7.500.000</option>
                        <option value="Di atas Rp 7.500.000">Di atas Rp 7.500.000</option>
                      </select>
                    </div>
                  )}
                </>
              )}

              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Nomor WhatsApp Aktif</label>
                <input
                  type="text"
                  required
                  placeholder="08xxxxxxxxxx"
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  className="w-full rounded-xl border border-borderLight px-3 py-2 text-sm focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition w-full"
            >
              <Send className="h-4 w-4" />
              Kirim Kuesioner Tracer
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm">
          <Table
            columns={columns}
            data={tracers}
            searchPlaceholder="Cari alumni..."
            exportFilename="Laporan_Tracer_Study"
            filterOptions={[
              { columnHeader: 'Status Karir', options: ['Kuliah', 'Kerja', 'Wirausaha', 'Mencari Kerja'] }
            ]}
          />
        </div>
      )}
    </div>
  );
};

export default TracerPanel;
