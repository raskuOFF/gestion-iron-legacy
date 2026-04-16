import { useState, useEffect, useCallback } from 'react';
import type { User } from './types';
import { logout, refreshUser } from './store';

import LoginPage from './components/LoginPage';
import Sidebar, { type Page } from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MyActions from './components/MyActions';
import AllActions from './components/AllActions';
import Members from './components/Members';
import Logs from './components/Logs';
import ProfileSettings from './components/ProfileSettings';
import AdminPanel from './components/AdminPanel';

const SESSION_KEY = 'losdiablos_session';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);

  // Restore session
  useEffect(() => {
    const savedId = sessionStorage.getItem(SESSION_KEY);
    if (savedId) {
      const u = refreshUser(savedId);
      if (u && u.active) setUser(u);
      else sessionStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    sessionStorage.setItem(SESSION_KEY, u.id);
    setPage('dashboard');
  };

  const handleLogout = () => {
    if (user) {
      logout(user.id);
      sessionStorage.removeItem(SESSION_KEY);
    }
    setUser(null);
    setPage('dashboard');
  };

  const handleRefresh = useCallback(() => {
    if (user) {
      const updated = refreshUser(user.id);
      if (updated) setUser(updated);
    }
    setRefreshKey((k) => k + 1);
  }, [user]);

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard key={refreshKey} user={user} />;
      case 'my-actions':
        return <MyActions user={user} onRefresh={handleRefresh} />;
      case 'all-actions':
        return <AllActions user={user} onRefresh={handleRefresh} />;
      case 'members':
        return <Members user={user} />;
      case 'logs':
        return <Logs user={user} />;
      case 'settings':
        return <ProfileSettings user={user} onRefresh={handleRefresh} />;
      case 'admin':
        return <AdminPanel user={user} onRefresh={handleRefresh} />;
      default:
        return <Dashboard key={refreshKey} user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex">
      {/* Background ambiance */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-950/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-64 w-[400px] h-[400px] bg-red-950/5 rounded-full blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <Sidebar user={user} currentPage={page} onNavigate={setPage} onLogout={handleLogout} />

      <main className="ml-64 flex-1 min-h-screen">
        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/5 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <span className="text-red-600">🔱</span>
            <span className="text-gray-700">/</span>
            <span className="text-white font-medium capitalize">{page.replace('-', ' ')}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-gray-500 text-xs">Connecté · {user.username}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
