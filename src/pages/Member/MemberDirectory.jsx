import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import MemberCard from '../../components/MemberCard';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { Search, UserCircle, GraduationCap } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

const MemberDirectory = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [cms, setCms] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('Siswa');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentsRes, cmsRes] = await Promise.all([
          api.get('/users/students'),
          api.get('/dashboard/public-cms')
        ]);
        setStudents(studentsRes.data.data);
        setCms(cmsRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = students.filter(s => {
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = activeTab === 'Siswa' ? s.status === 'Active' : s.status === 'Graduated';
    return matchSearch && matchStatus;
  });

  if (loading) return <LoadingSkeleton type="cards" />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-secondary tracking-tight">Direktori Anggota</h1>
          <p className="text-slate-400 text-sm font-semibold mt-1">Jelajahi profil lengkap dan portofolio kebanggaan Rayon Cicurug 10.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex border border-borderLight rounded-xl p-1 bg-white shadow-sm inline-flex">
          <button
            onClick={() => setActiveTab('Siswa')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'Siswa' ? 'bg-primary text-white shadow-md' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
          >
            <UserCircle className="h-4 w-4" />
            Siswa Aktif
          </button>
          <button
            onClick={() => setActiveTab('Alumni')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'Alumni' ? 'bg-primary text-white shadow-md' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
          >
            <GraduationCap className="h-4 w-4" />
            Alumni
          </button>
        </div>

        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Cari nama ${activeTab.toLowerCase()}...`}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-xl border border-borderLight bg-white py-2.5 pl-10 pr-4 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none shadow-sm transition"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.map(student => (
              <MemberCard
                key={student.id}
                student={student}
                cms={cms}
                onDetailClick={() => navigate(`/portfolio/${student.id}`)}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="py-24 flex flex-col items-center justify-center bg-white border border-dashed border-slate-200 rounded-3xl">
          <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <UserCircle className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-bold text-secondary mb-1">Tidak Ditemukan</h3>
          <p className="text-sm font-medium text-slate-400">Tidak ada {activeTab.toLowerCase()} yang cocok dengan pencarian Anda.</p>
        </div>
      )}
    </div>
  );
};

export default MemberDirectory;
