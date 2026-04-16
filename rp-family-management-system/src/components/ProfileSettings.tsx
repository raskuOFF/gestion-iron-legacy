import React, { useState } from 'react';
import type { User } from '../types';
import { GRADE_COLORS, GRADE_BADGES } from '../types';
import { changePassword } from '../store';
import { Lock, Eye, EyeOff, Save, User as UserIcon, TrendingUp, Calendar, Clock } from 'lucide-react';

interface Props {
  user: User;
  onRefresh: () => void;
}

export default function ProfileSettings({ user, onRefresh }: Props) {
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState<'ok' | 'err'>('ok');

  const showMessage = (m: string, t: 'ok' | 'err') => {
    setMsg(m); setMsgType(t);
    setTimeout(() => setMsg(''), 4000);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (oldPwd !== user.password) return showMessage('Ancien mot de passe incorrect.', 'err');
    if (newPwd.length < 4) return showMessage('Nouveau mot de passe trop court (min. 4 car.).', 'err');
    if (newPwd !== confirmPwd) return showMessage('Les mots de passe ne correspondent pas.', 'err');
    const r = changePassword(user.id, user.username, user.id, newPwd);
    if (r.error) return showMessage(r.error, 'err');
    showMessage('Mot de passe modifié avec succès !', 'ok');
    setOldPwd(''); setNewPwd(''); setConfirmPwd('');
    onRefresh();
  };

  const gradeColor = GRADE_COLORS[user.grade];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>MON PROFIL</h2>
        <p className="text-gray-500 text-sm mt-1">Gère tes informations personnelles</p>
      </div>

      {/* Profile Card */}
      <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-black border-2"
            style={{
              borderColor: gradeColor + '60',
              backgroundColor: gradeColor + '15',
              color: gradeColor
            }}
          >
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-2xl font-black text-white" style={{ fontFamily: 'Rajdhani, sans-serif' }}>{user.username}</h3>
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold border mt-1"
              style={{ color: gradeColor, borderColor: gradeColor + '40', backgroundColor: gradeColor + '15' }}
            >
              {GRADE_BADGES[user.grade]} {user.grade}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          {[
            { icon: <TrendingUp className="w-4 h-4" />, label: 'Gains totaux', val: `$${user.totalEarned.toLocaleString()}`, color: '#22c55e' },
            { icon: <UserIcon className="w-4 h-4" />, label: 'Statut', val: user.active ? 'Actif' : 'Inactif', color: user.active ? '#22c55e' : '#ef4444' },
            { icon: <Calendar className="w-4 h-4" />, label: 'Membre depuis', val: new Date(user.createdAt).toLocaleDateString('fr-FR'), color: '#6b7280' },
            { icon: <Clock className="w-4 h-4" />, label: 'Dernière connexion', val: user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('fr-FR') : 'Première fois', color: '#6b7280' },
          ].map((s) => (
            <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
              <div className="flex justify-center mb-1" style={{ color: s.color }}>{s.icon}</div>
              <div className="text-white font-bold text-sm" style={{ color: s.color }}>{s.val}</div>
              <div className="text-gray-600 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {user.note && (
          <div className="mt-4 p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Note</p>
            <p className="text-gray-300 text-sm italic">{user.note}</p>
          </div>
        )}
      </div>

      {/* Change Password */}
      <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <Lock className="w-5 h-5 text-red-500" />
          <h3 className="text-white font-bold text-lg" style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}>
            CHANGER MON MOT DE PASSE
          </h3>
        </div>

        {msg && (
          <div className={`mb-4 p-3 rounded-lg border text-sm ${
            msgType === 'ok' ? 'bg-green-900/30 border-green-700/40 text-green-300' : 'bg-red-900/30 border-red-700/40 text-red-300'
          }`}>{msg}</div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">Ancien mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type={showOld ? 'text' : 'password'}
                value={oldPwd}
                onChange={(e) => setOldPwd(e.target.value)}
                className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg pl-10 pr-10 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all"
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowOld(!showOld)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">Nouveau mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type={showNew ? 'text' : 'password'}
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg pl-10 pr-10 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all"
                placeholder="Min. 4 caractères"
              />
              <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">Confirmer le nouveau mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-bold text-sm transition-all shadow-lg shadow-red-900/30"
            style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}
          >
            <Save className="w-4 h-4" /> SAUVEGARDER
          </button>
        </form>
      </div>
    </div>
  );
}
