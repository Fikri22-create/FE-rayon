import React from 'react';
import useAuth from '../../hooks/useAuth.js';
import PembimbingDashboard from './PembimbingDashboard.jsx';
import SiswaDashboard from './SiswaDashboard.jsx';
import AlumniDashboard from './AlumniDashboard.jsx';

const DashboardDispatcher = () => {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case 'Pembimbing Rayon':
      return <PembimbingDashboard />;
    case 'Siswa':
      return <SiswaDashboard />;
    case 'Alumni':
      return <AlumniDashboard />;
    default:
      return (
        <div className="flex h-64 items-center justify-center rounded-2xl bg-card p-6 shadow-sm border border-borderLight">
          <p className="text-secondary font-medium">Role tidak dikenal</p>
        </div>
      );
  }
};

export default DashboardDispatcher;
