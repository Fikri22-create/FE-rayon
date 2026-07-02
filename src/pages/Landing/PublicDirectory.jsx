import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api.js';
import MemberCard from '../../components/MemberCard.jsx';
import LoadingSkeleton from '../../components/LoadingSkeleton.jsx';
import { Search, Filter, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PublicDirectory = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cms, setCms] = useState({});

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [rombelFilter, setRombelFilter] = useState('Semua');
  const [angkatanFilter, setAngkatanFilter] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    const fetchDirectory = async () => {
      try {
        const [studentRes, cmsRes] = await Promise.all([
          api.get('/dashboard/public-directory'),
          api.get('/dashboard/public-cms')
        ]);
        setStudents(studentRes.data.data || []);
        setCms(cmsRes.data.data || {});
      } catch (err) {
        console.error('Failed to load directory data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDirectory();
  }, []);

  const uniqueRombels = ['Semua', ...new Set(students.map(s => s.classroom?.name).filter(Boolean))].sort();
  const uniqueAngkatans = ['Semua', ...new Set(students.map(s => s.angkatan).filter(Boolean))].sort((a, b) => b - a);

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchSearch = s.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.nis?.includes(searchTerm);
      const matchStatus = statusFilter === 'Semua' || s.status === statusFilter;
      const matchRombel = rombelFilter === 'Semua' || s.classroom?.name === rombelFilter;
      const matchAngkatan = angkatanFilter === 'Semua' || s.angkatan?.toString() === angkatanFilter?.toString();
      
      return matchSearch && matchStatus && matchRombel && matchAngkatan;
    });
  }, [students, searchTerm, statusFilter, rombelFilter, angkatanFilter]);

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredStudents.slice(start, start + itemsPerPage);
  }, [filteredStudents, currentPage]);

  const handleDetailClick = (id) => {
    navigate(`/portfolio/${id}`);
  };

  return (
    <div className="bg-bgLight min-h-screen py-12 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-4 py-1.5 text-xs font-black text-primary uppercase tracking-wider shadow-sm">
            <Users className="h-4 w-4" />
            Direktori Anggota
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-secondary tracking-tight">Kenali Lebih Dekat Anggota Kami</h1>
          <p className="text-slate-500 font-medium leading-relaxed">
            Temukan profil, portofolio, dan pencapaian dari seluruh siswa dan alumni Rayon Cicurug 10.
          </p>
        </div>

        {}
        <div className="bg-white rounded-[2rem] border border-borderLight p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-1/3">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama atau NIS..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-borderLight text-sm font-semibold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all bg-slate-50 hover:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-slate-50 border border-borderLight rounded-2xl px-4 py-3 w-full sm:w-auto">
              <Filter className="h-4 w-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                className="bg-transparent text-sm font-bold text-secondary focus:outline-none cursor-pointer"
              >
                <option value="Semua">Semua Status</option>
                <option value="Aktif">Siswa Aktif</option>
                <option value="Lulus">Alumni (Lulus)</option>
              </select>
            </div>
            
            <select
              value={rombelFilter}
              onChange={(e) => { setRombelFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-50 border border-borderLight rounded-2xl px-4 py-3 text-sm font-bold text-secondary focus:outline-none cursor-pointer w-full sm:w-auto"
            >
              <option value="Semua">Semua Rombel</option>
              {uniqueRombels.filter(r => r !== 'Semua').map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>

            <select
              value={angkatanFilter}
              onChange={(e) => { setAngkatanFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-50 border border-borderLight rounded-2xl px-4 py-3 text-sm font-bold text-secondary focus:outline-none cursor-pointer w-full sm:w-auto"
            >
              <option value="Semua">Semua Angkatan</option>
              {uniqueAngkatans.filter(a => a !== 'Semua').map(a => (
                <option key={a} value={a}>Angkatan {a}</option>
              ))}
            </select>
          </div>
        </div>

        {}
        <div className="flex justify-between items-center px-2">
          <p className="text-sm font-bold text-slate-500">
            Menampilkan <span className="text-primary">{paginatedStudents.length}</span> dari <span className="text-primary">{filteredStudents.length}</span> anggota
          </p>
        </div>

        {}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <LoadingSkeleton type="card" />
            <LoadingSkeleton type="card" />
            <LoadingSkeleton type="card" />
            <LoadingSkeleton type="card" />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white rounded-[2rem] border border-borderLight p-16 text-center shadow-sm">
            <Users className="h-16 w-16 text-slate-200 mx-auto mb-4" />
            <h3 className="text-xl font-black text-secondary">Tidak ada anggota ditemukan</h3>
            <p className="text-slate-400 font-medium mt-2">Coba ubah kata kunci pencarian atau sesuaikan filter Anda.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {paginatedStudents.map((student) => (
                <MemberCard 
                  key={student.id} 
                  student={student} 
                  cms={cms} 
                  onDetailClick={() => handleDetailClick(student.id)} 
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 pt-8">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-borderLight text-sm font-bold text-secondary hover:bg-slate-50 disabled:opacity-50 transition shadow-sm"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            <span className="text-sm font-bold text-slate-500">
              Hal <span className="text-secondary">{currentPage}</span> dari {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-borderLight text-sm font-bold text-secondary hover:bg-slate-50 disabled:opacity-50 transition shadow-sm"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicDirectory;
