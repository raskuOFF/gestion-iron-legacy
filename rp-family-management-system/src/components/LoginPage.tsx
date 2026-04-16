import React, { useState } from 'react';
import { login } from '../store';
import type { User } from '../types';
import { Shield, Eye, EyeOff, Lock, User as UserIcon } from 'lucide-react';

interface Props {
  onLogin: (user: User) => void;
}

export default function LoginPage({ onLogin }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }
    setLoading(true);
    setError('');
    setTimeout(() => {
      const result = login(username, password);
      if (result.user) {
        onLogin(result.user);
      } else {
        setError(result.error || 'Erreur inconnue.');
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-900/10 rounded-full blur-3xl" />
        <div className="absolute top-0 left-0 w-64 h-64 bg-red-950/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-yellow-900/10 rounded-full blur-3xl" />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)',
            backgroundSize: '50px 50px'
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-red-900 to-red-700 border-2 border-red-500/50 shadow-2xl shadow-red-900/50 mb-4">
            <span className="text-4xl">🔱</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-wider" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            LOS DIABLOS
          </h1>
          <p className="text-red-400/70 text-sm mt-1 tracking-[0.3em] uppercase">Famille • Loyalty • Power</p>
          <div className="mt-3 flex items-center gap-2 justify-center">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-red-800/50" />
            <Shield className="w-4 h-4 text-red-600" />
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-red-800/50" />
          </div>
        </div>

        {/* Form */}
        <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-8 shadow-2xl backdrop-blur-sm">
          <h2 className="text-xl font-bold text-white mb-6 text-center" style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.1em' }}>
            ACCÈS MEMBRE
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-900/30 border border-red-700/50 text-red-300 text-sm flex items-center gap-2">
              <span className="text-red-400">⚠</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">Pseudo</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 focus:bg-[#1f1f38] transition-all"
                  placeholder="Ton pseudo dans la famille"
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg pl-10 pr-12 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 focus:bg-[#1f1f38] transition-all"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-bold tracking-widest uppercase transition-all shadow-lg shadow-red-900/40 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              style={{ fontFamily: 'Rajdhani, sans-serif' }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Vérification...
                </span>
              ) : (
                'ENTRER'
              )}
            </button>
          </form>

          <p className="text-center text-gray-600 text-xs mt-6">
            Compte par défaut : <span className="text-gray-400">DiabloHG / admin123</span>
          </p>
        </div>

        <p className="text-center text-gray-700 text-xs mt-6">
          Système sécurisé — Accès réservé aux membres
        </p>
      </div>
    </div>
  );
}
