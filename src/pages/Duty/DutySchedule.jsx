import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import Table from '../../components/Table';
import LoadingSkeleton from '../../components/LoadingSkeleton';

const DutySchedule = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const res = await api.get('/duties/schedules');
        setSchedules(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedules();
  }, []);

  const formatLocalDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const columns = [
    { header: 'Hari', accessor: (row) => row.dayOfWeek, sortable: true },
    { header: 'Tanggal', accessor: (row) => formatLocalDate(row.date), sortable: true },
    { header: 'Siswa', accessor: (row) => row.student?.name, sortable: true },
    { header: 'Rombel', accessor: (row) => row.student?.classroom?.name }
  ];

  if (loading) return <LoadingSkeleton type="table" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-secondary font-sans">Jadwal Piket</h1>
        <p className="text-slate-400 text-sm font-semibold">Jadwal kelompok kebersihan harian.</p>
      </div>

      <div className="bg-white rounded-2xl border border-borderLight p-6 shadow-sm">
        <Table columns={columns} data={schedules} searchPlaceholder="Cari jadwal..." exportFilename="Jadwal_Piket" />
      </div>
    </div>
  );
};

export default DutySchedule;
