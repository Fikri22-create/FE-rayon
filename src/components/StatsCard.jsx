import React from 'react';
import { motion } from 'framer-motion';

const StatsCard = ({ title, value, icon: Icon, color = 'primary' }) => {
  const colorMap = {
    primary: 'bg-blue-50 text-primary border-blue-100',
    success: 'bg-emerald-50 text-success border-emerald-100',
    warning: 'bg-amber-50 text-warning border-amber-100',
    danger: 'bg-rose-50 text-danger border-rose-100',
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="flex items-center justify-between rounded-2xl border border-borderLight bg-white p-6 shadow-sm transition-all"
    >
      <div className="space-y-1">
        <span className="text-sm font-semibold text-slate-500">{title}</span>
        <h4 className="text-2xl font-bold text-secondary">{value}</h4>
      </div>
      <div className={`rounded-xl border p-3 ${colorMap[color] || colorMap.primary}`}>
        <Icon className="h-6 w-6" />
      </div>
    </motion.div>
  );
};

export default StatsCard;
