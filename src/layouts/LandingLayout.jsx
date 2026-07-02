import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const LandingLayout = () => {
  const location = useLocation();

  const navLinks = [
    { name: 'Beranda', path: '/' },
    { name: 'Tentang', path: '/about' },
    { name: 'Struktur', path: '/structure' },
    { name: 'Galeri & Prestasi', path: '/landing-gallery' },
    { name: 'Direktori Anggota', path: '/public-directory' },
  ];

  return (
    <div className="min-h-screen bg-bgLight antialiased selection:bg-primary selection:text-white flex flex-col">
      {}
      <nav className="sticky top-0 z-50 border-b border-borderLight bg-white/80 backdrop-blur-md px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-black text-lg shadow-md shadow-primary/20 group-hover:scale-105 transition-transform">C10</div>
            <div className="leading-tight">
              <span className="text-lg font-black text-secondary tracking-tight block group-hover:text-primary transition-colors">Cicurug 10</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">SMK Wikrama Bogor</span>
            </div>
          </Link>
          
          <div className="hidden lg:flex items-center gap-8 text-sm font-bold text-slate-500">
            {navLinks.map(link => (
              <Link 
                key={link.path} 
                to={link.path} 
                className={`transition-colors ${location.pathname === link.path ? 'text-primary' : 'hover:text-primary'}`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/20 hover:bg-blue-700 hover:shadow-lg transition-all active:scale-95"
            >
              Masuk Portal
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </nav>

      {}
      <main className="flex-1">
        <Outlet />
      </main>

      {}
      <footer className="border-t border-borderLight bg-white py-12 px-6 mt-auto">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white font-black">C10</div>
            <div className="leading-tight text-left">
              <span className="font-extrabold text-secondary block">Rayon Cicurug 10</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase">SMK Wikrama Bogor</span>
            </div>
          </div>
          <div className="flex gap-4 text-xs font-bold text-slate-500">
            <Link to="/about" className="hover:text-primary transition">Tentang Kami</Link>
            <Link to="/contact" className="hover:text-primary transition">Kontak</Link>
            <Link to="/faq" className="hover:text-primary transition">Bantuan / FAQ</Link>
          </div>
          <p className="text-xs font-semibold text-slate-400">© {new Date().getFullYear()} Rayon Cicurug 10. Hak Cipta Dilindungi.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingLayout;
