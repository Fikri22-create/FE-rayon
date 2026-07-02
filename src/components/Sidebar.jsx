import React from 'react';
import { Link } from 'react-router-dom';
import { X, LogOut } from 'lucide-react';

const Sidebar = ({
  user,
  location,
  sidebarOpen,
  setSidebarOpen,
  handleLogout,
  currentMenu
}) => {
  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-borderLight bg-white p-5 transition-transform md:translate-x-0 md:static ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
      <div className="flex items-center justify-between pb-6 border-b border-borderLight">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-black text-xl shadow-md">
            C10
          </div>
          <div>
            <h1 className="text-sm font-bold text-secondary">Cicurug 10</h1>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wide">SMK WIKRAMA BOGOR</p>
          </div>
        </div>
        <button className="rounded-lg p-1 hover:bg-slate-100 md:hidden" onClick={() => setSidebarOpen(false)}>
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="mt-6 space-y-1 overflow-y-auto flex-1 pr-1">
        {currentMenu.map((item, index) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={index}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${isActive ? 'bg-primary text-white shadow-md shadow-primary/10' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-borderLight mt-auto">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold text-danger hover:bg-rose-50/50 transition-all"
        >
          <LogOut className="h-5 w-5" />
          Keluar Aplikasi
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
