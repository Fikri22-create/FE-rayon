import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import api from '../services/api.js';
import {
  Menu, X, Bell, LogOut, User as UserIcon, BookOpen, Calendar, CheckSquare,
  Award, ShieldAlert, FileText, ClipboardList, Activity, Briefcase, Info, Home, Image,
  Settings, Users
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        setNotifications(res.data.data);
      } catch (err) {
        console.error(err);
      }
    };
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      toast.success('Semua notifikasi ditandai telah dibaca');
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = {
    'Pembimbing Rayon': [
      { label: 'Dashboard', path: '/dashboard', icon: Home },
      { label: 'Profil Cicurug 10', path: '/rayon-profile', icon: BookOpen },
      { label: 'Direktori Anggota', path: '/directory', icon: Users },
      { label: 'Manajemen User', path: '/users', icon: Users },
      { label: 'Master Data', path: '/master', icon: ClipboardList },
      { label: 'Pembinaan & Karakter', path: '/guidance', icon: ShieldAlert },
      { label: 'Piket Rayon', path: '/duty', icon: CheckSquare },
      { label: 'Riwayat Piket', path: '/duty/history', icon: Calendar },
      { label: 'Kegiatan Rayon', path: '/activities', icon: Activity },
      { label: 'Tracer Study', path: '/tracers', icon: Briefcase },
      { label: 'Galeri Rayon', path: '/gallery', icon: Image },
      { label: 'Pengumuman', path: '/announcements', icon: Bell },
      { label: 'Kelola Website & CMS', path: '/cms', icon: Settings },
      { label: 'Profil Saya', path: '/profile', icon: UserIcon }
    ],
    Siswa: [
      { label: 'Dashboard', path: '/dashboard', icon: Home },
      { label: 'Profil Cicurug 10', path: '/rayon-profile', icon: BookOpen },
      { label: 'Direktori Anggota', path: '/directory', icon: Users },
      { label: 'Target & Pembinaan', path: '/guidance', icon: ShieldAlert },
      { label: 'Piket Rayon', path: '/duty', icon: CheckSquare },
      { label: 'Riwayat Piket', path: '/duty/history', icon: Calendar },
      { label: 'Kegiatan Rayon', path: '/activities', icon: Activity },
      { label: 'Portofolio Saya', path: '/portfolios', icon: Award },
      { label: 'Galeri Rayon', path: '/gallery', icon: Image },
      { label: 'Pengumuman', path: '/announcements', icon: Bell },
      { label: 'Profil Saya', path: '/profile', icon: UserIcon }
    ],
    Alumni: [
      { label: 'Dashboard', path: '/dashboard', icon: Home },
      { label: 'Profil Cicurug 10', path: '/rayon-profile', icon: BookOpen },
      { label: 'Direktori Anggota', path: '/directory', icon: Users },
      { label: 'Portofolio Alumni', path: '/portfolios', icon: Award },
      { label: 'Tracer Study', path: '/tracers', icon: Briefcase },
      { label: 'Galeri Rayon', path: '/gallery', icon: Image },
      { label: 'Pengumuman', path: '/announcements', icon: Bell },
      { label: 'Profil Saya', path: '/profile', icon: UserIcon }
    ]
  };

  const currentMenu = menuItems[user?.role] || [];
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="flex h-screen bg-bgLight">
      {}
      <Sidebar
        user={user}
        location={location}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        handleLogout={handleLogout}
        currentMenu={currentMenu}
      />

      {}
      <div className="flex flex-1 flex-col overflow-hidden">
        {}
        <Navbar
          user={user}
          setSidebarOpen={setSidebarOpen}
          notifications={notifications}
          notifOpen={notifOpen}
          setNotifOpen={setNotifOpen}
          unreadCount={unreadCount}
          handleMarkAllRead={handleMarkAllRead}
        />

        {}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>

      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
        title="Konfirmasi Keluar"
        message="Apakah Anda yakin ingin keluar dari sistem SIM Rayon Cicurug 10?"
        confirmText="Ya, Logout"
        cancelText="Batal"
        isDanger={true}
      />
    </div>
  );
};

export default DashboardLayout;
