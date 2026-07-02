import React from 'react';
import { ChevronRight, Award, GraduationCap, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

const MemberCard = ({ student, cms, onDetailClick }) => {
  const heroImage = cms?.hero_image
    ? (cms.hero_image.startsWith('http') ? cms.hero_image : `http://localhost:5000${cms.hero_image}`)
    : '';

  const avatar = student?.user?.avatarUrl
    ? (student.user.avatarUrl.startsWith('http') ? student.user.avatarUrl : `http://localhost:5000${student.user.avatarUrl}`)
    : '';

  const skills = student?.skills ? student.skills.split(',').slice(0, 3) : ['Siswa Berprestasi'];
  
  const statusColor = student?.status === 'Aktif' 
    ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
    : 'bg-indigo-50 text-indigo-600 border-indigo-200';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group relative bg-white border border-borderLight rounded-[2rem] p-6 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 flex flex-col items-center text-center overflow-hidden"
    >
      <div
        className="absolute top-0 left-0 w-full h-28 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
        style={{ backgroundImage: `url('${heroImage}')` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-primary/30 to-slate-900/40 backdrop-blur-[2px]"></div>
      </div>

      <div className="relative z-10 mt-6 mb-4">
        <div className="h-24 w-24 rounded-2xl bg-white shadow-xl border-4 border-white flex items-center justify-center overflow-hidden group-hover:border-blue-50 transition-colors duration-300">
          <div className="w-full h-full rounded-xl bg-blue-100 flex items-center justify-center overflow-hidden relative">
            {avatar ? (
              <img src={avatar} alt={student.name} className="w-full h-full object-cover" loading="lazy" />
            ) : (
              <span className="text-3xl font-black text-primary">{(student?.name || '?')[0].toUpperCase()}</span>
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
          </div>
        </div>
        
        {}
        <div className={`absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider shadow-sm whitespace-nowrap ${statusColor}`}>
          {student?.status || 'Aktif'}
        </div>
      </div>

      <h3 className="relative z-10 font-black text-secondary text-lg mt-2 mb-1 leading-tight group-hover:text-primary transition-colors">
        {student?.name}
      </h3>
      
      <div className="relative z-10 flex items-center justify-center gap-3 text-xs font-bold text-slate-400 mb-5 w-full">
        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {student?.classroom?.name || 'Rombel'}</span>
        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
        <span className="flex items-center gap-1"><GraduationCap className="h-3 w-3" /> Angkatan {student?.angkatan || '-'}</span>
      </div>

      <div className="relative z-10 flex flex-wrap justify-center gap-1.5 mb-6 w-full px-2">
        {skills.map((skill, i) => (
          <span
            key={i}
            className="text-[10px] font-extrabold px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100 text-slate-500 whitespace-nowrap flex items-center gap-1"
          >
            {i === 0 && <Award className="h-3 w-3 text-amber-500" />}
            {skill.trim()}
          </span>
        ))}
      </div>

      <div className="mt-auto w-full relative z-10">
        <button
          onClick={onDetailClick}
          className="w-full py-3 rounded-2xl bg-blue-50 text-xs font-black text-primary hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 flex items-center justify-center gap-2 group/btn"
        >
          Lihat Portofolio
          <ChevronRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
        </button>
      </div>
    </motion.div>
  );
};

export default MemberCard;
