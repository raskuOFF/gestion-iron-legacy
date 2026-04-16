import type { User } from '../types';
import { GRADE_COLORS, GRADE_BADGES, canManageUsers, canViewLogs, canViewAllActions } from '../types';
import {
  LayoutDashboard, Swords, Users, ScrollText, LogOut,
  ChevronRight, Settings, DollarSign, Shield
} from 'lucide-react';

export type Page = 'dashboard' | 'my-actions' | 'all-actions' | 'members' | 'logs' | 'settings' | 'admin';

interface Props {
  user: User;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
}

export default function Sidebar({ user, currentPage, onNavigate, onLogout }: Props) {
  const gradeColor = GRADE_COLORS[user.grade];
  const gradeBadge = GRADE_BADGES[user.grade];

  const navItems: { page: Page; label: string; icon: React.ReactNode; show: boolean; badge?: string }[] = [
    { page: 'dashboard', label: 'Tableau de bord', icon: <LayoutDashboard className="w-5 h-5" />, show: true },
    { page: 'my-actions', label: 'Mes Actions', icon: <Swords className="w-5 h-5" />, show: true },
    { page: 'all-actions', label: 'Toutes les Actions', icon: <Shield className="w-5 h-5" />, show: canViewAllActions(user.grade) },
    { page: 'members', label: 'Membres', icon: <Users className="w-5 h-5" />, show: canViewAllActions(user.grade) },
    { page: 'logs', label: 'Journaux', icon: <ScrollText className="w-5 h-5" />, show: canViewLogs(user.grade) },
    { page: 'admin', label: 'Admin HG', icon: <Settings className="w-5 h-5" />, show: canManageUsers(user.grade), badge: '👑' },
    { page: 'settings', label: 'Mon Profil', icon: <DollarSign className="w-5 h-5" />, show: true },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-[#0c0c14] border-r border-white/5 flex flex-col z-50">
      {/* Header */}
      <div className="p-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl bg-gradient-to-br from-red-900 to-red-700 border border-red-600/30 shadow-lg shadow-red-900/40">
            🔱
          </div>
          <div>
            <h1 className="text-white font-black text-sm tracking-widest" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              LOS DIABLOS
            </h1>
            <p className="text-gray-600 text-xs tracking-wider">Illegal RP</p>
          </div>
        </div>
      </div>

      {/* User Card */}
      <div className="m-3 p-3 rounded-xl bg-[#13131e] border border-white/5">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold border-2"
            style={{ borderColor: gradeColor + '60', backgroundColor: gradeColor + '20', color: gradeColor }}
          >
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm truncate">{user.username}</p>
            <p className="text-xs font-semibold" style={{ color: gradeColor }}>
              {gradeBadge} {user.grade}
            </p>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between">
          <span className="text-gray-500 text-xs">Gains validés</span>
          <span className="text-green-400 font-bold text-xs">${user.totalEarned.toLocaleString()}</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.filter((i) => i.show).map((item) => (
          <button
            key={item.page}
            onClick={() => onNavigate(item.page)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
              currentPage === item.page
                ? 'bg-red-900/30 text-white border border-red-700/30'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}
          >
            <span className={currentPage === item.page ? 'text-red-400' : 'text-gray-600 group-hover:text-gray-400'}>
              {item.icon}
            </span>
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge && <span className="text-sm">{item.badge}</span>}
            {currentPage === item.page && <ChevronRight className="w-4 h-4 text-red-500" />}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/5">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:text-red-400 hover:bg-red-900/10 transition-all"
          style={{ fontFamily: 'Rajdhani, sans-serif' }}
        >
          <LogOut className="w-5 h-5" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
