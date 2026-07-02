import React from 'react';
import { Menu, Bell } from 'lucide-react';

const Navbar = ({
  user,
  setSidebarOpen,
  notifications,
  notifOpen,
  setNotifOpen,
  unreadCount,
  handleMarkAllRead
}) => {
  return (
    <header className="flex h-16 items-center justify-between border-b border-borderLight bg-white px-6">
      <div className="flex items-center gap-4">
        <button className="rounded-xl border border-borderLight p-2 hover:bg-slate-50 md:hidden" onClick={() => setSidebarOpen(true)}>
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h2 className="hidden text-xs font-semibold text-slate-500 md:block">SIM Rayon Cicurug 10</h2>
          <p className="text-sm font-bold text-secondary">SIM Rayon Cicurug 10</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative rounded-xl border border-borderLight p-2.5 text-slate-500 hover:bg-slate-50 transition"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-danger animate-pulse" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2.5 w-80 rounded-2xl border border-borderLight bg-white p-4 shadow-xl z-50">
              <div className="flex items-center justify-between border-b border-borderLight pb-3 mb-2.5">
                <span className="font-bold text-secondary text-sm">Notifikasi ({unreadCount})</span>
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs font-semibold text-primary hover:underline">
                    Tandai Semua Dibaca
                  </button>
                )}
              </div>
              <div className="max-h-60 overflow-y-auto space-y-2.5">
                {notifications.length > 0 ? (
                  notifications.map(n => (
                    <div key={n.id} className={`rounded-xl p-3 text-xs border ${n.isRead ? 'bg-slate-50 border-slate-100 text-slate-500' : 'bg-blue-50/50 border-blue-100 text-slate-700'}`}>
                      <p className="font-bold text-secondary">{n.title}</p>
                      <p className="mt-0.5">{n.content}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-center py-6 text-slate-400 font-medium">Tidak ada notifikasi</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 border-l border-borderLight pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-secondary font-bold text-sm overflow-hidden border border-slate-200">
            {user?.avatarUrl ? (
              <img
                src={`${user.avatarUrl.startsWith('http') ? user.avatarUrl : `http://localhost:5000${user.avatarUrl}`}?t=${Date.now()}`}
                alt={user?.name || user?.role}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-sm font-black">{(user?.name || user?.role || '?')[0].toUpperCase()}</span>
            )}
          </div>
          <div className="hidden text-left md:block">
            {}
            <p className="text-xs font-bold text-secondary leading-none">{user?.name || user?.student?.name || user?.teacher?.name || user?.role}</p>
            <span className="text-[10px] text-slate-400 font-semibold uppercase">{user?.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
