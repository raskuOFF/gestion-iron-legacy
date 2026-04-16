import React, { useState, useEffect } from 'react';
import type { User, Action, ActionType } from '../types';
import { ACTION_COLORS } from '../types';
import { addAction, getActions, deleteAction } from '../store';
import { Plus, Trash2, Clock, CheckCircle, DollarSign, MapPin, Users, X } from 'lucide-react';

interface Props {
  user: User;
  onRefresh: () => void;
}

const ACTION_TYPES: ActionType[] = ['Braquage', 'Deal', 'Mission', 'Garde', 'Autre'];
const ACTION_ICONS: Record<ActionType, string> = {
  Braquage: '🔫',
  Deal: '💊',
  Mission: '🎯',
  Garde: '🛡',
  Autre: '📋',
};

export default function MyActions({ user, onRefresh }: Props) {
  const [actions, setActions] = useState<Action[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: 'Braquage' as ActionType,
    description: '',
    totalLoot: '',
    location: '',
    participants: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => setActions(getActions(user.id));

  useEffect(() => { load(); }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const loot = parseInt(form.totalLoot, 10);
    if (!form.description.trim()) return setError('Décris l\'action.');
    if (isNaN(loot) || loot <= 0) return setError('Montant invalide.');

    addAction(user.id, user.username, {
      type: form.type,
      description: form.description,
      totalLoot: loot,
      location: form.location || undefined,
      participants: form.participants ? form.participants.split(',').map((s) => s.trim()) : undefined,
    });

    setForm({ type: 'Braquage', description: '', totalLoot: '', location: '', participants: '' });
    setError('');
    setSuccess(`Action déclarée ! Ta part (20%): $${Math.round(loot * 0.2).toLocaleString()}`);
    setShowForm(false);
    load();
    onRefresh();
    setTimeout(() => setSuccess(''), 4000);
  };

  const handleDelete = (actionId: string) => {
    if (!confirm('Supprimer cette action ?')) return;
    deleteAction(user.id, user.username, actionId);
    load();
    onRefresh();
  };

  const pending = actions.filter((a) => !a.validated);
  const validated = actions.filter((a) => a.validated);
  const totalPersonal = validated.reduce((s, a) => s + a.personalCut, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>MES ACTIONS</h2>
          <p className="text-gray-500 text-sm mt-1">Déclare tes opérations et consulte tes gains</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-bold text-sm transition-all shadow-lg shadow-red-900/30"
          style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}
        >
          <Plus className="w-4 h-4" /> DÉCLARER UNE ACTION
        </button>
      </div>

      {/* Success */}
      {success && (
        <div className="p-4 rounded-xl bg-green-900/30 border border-green-700/40 text-green-300 text-sm font-medium">
          ✅ {success}
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total actions', val: actions.length, icon: '🎯', color: '#8b5cf6' },
          { label: 'En attente', val: pending.length, icon: '⏳', color: '#f59e0b' },
          { label: 'Gains validés (20%)', val: `$${totalPersonal.toLocaleString()}`, icon: '💰', color: '#22c55e' },
        ].map((s) => (
          <div key={s.label} className="bg-[#0f0f1a] border border-white/5 rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif', color: s.color }}>{s.val}</div>
            <div className="text-gray-500 text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Actions list */}
      {actions.length === 0 ? (
        <div className="text-center py-16 text-gray-600">
          <span className="text-4xl">🔫</span>
          <p className="mt-4 text-lg">Aucune action déclarée</p>
          <p className="text-sm mt-1">Clique sur "Déclarer une action" pour commencer</p>
        </div>
      ) : (
        <div className="space-y-3">
          {actions.map((action) => (
            <div
              key={action.id}
              className="bg-[#0f0f1a] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{ backgroundColor: ACTION_COLORS[action.type] + '20' }}
                  >
                    {ACTION_ICONS[action.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="px-2 py-0.5 rounded text-xs font-bold"
                        style={{ color: ACTION_COLORS[action.type], backgroundColor: ACTION_COLORS[action.type] + '20' }}
                      >
                        {action.type}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1 ${
                        action.validated ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'
                      }`}>
                        {action.validated ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {action.validated ? `Validé par ${action.validatedBy}` : 'En attente'}
                      </span>
                    </div>
                    <p className="text-white text-sm mt-2 font-medium">{action.description}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      {action.location && (
                        <span className="flex items-center gap-1 text-gray-500 text-xs">
                          <MapPin className="w-3 h-3" /> {action.location}
                        </span>
                      )}
                      {action.participants && action.participants.length > 0 && (
                        <span className="flex items-center gap-1 text-gray-500 text-xs">
                          <Users className="w-3 h-3" /> {action.participants.join(', ')}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-gray-500 text-xs">
                        📅 {new Date(action.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <div className="text-white font-bold">
                    <span className="text-gray-500 text-xs">Butin: </span>
                    <span className="text-white">${action.totalLoot.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1 justify-end mt-0.5">
                    <DollarSign className="w-3 h-3 text-green-500" />
                    <span className="text-green-400 font-bold text-sm">${action.personalCut.toLocaleString()}</span>
                    <span className="text-gray-600 text-xs">(20%)</span>
                  </div>
                  <button
                    onClick={() => handleDelete(action.id)}
                    className="mt-2 p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-900/20 transition-all"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f0f1a] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <h3 className="text-white font-black text-lg" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                DÉCLARER UNE ACTION
              </h3>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-900/30 border border-red-700/40 text-red-300 text-sm">
                  ⚠ {error}
                </div>
              )}

              {/* Type */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">Type d'action</label>
                <div className="grid grid-cols-5 gap-2">
                  {ACTION_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm({ ...form, type: t })}
                      className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg border text-xs font-medium transition-all ${
                        form.type === t
                          ? 'border-red-600/50 bg-red-900/20 text-white'
                          : 'border-white/5 bg-white/[0.02] text-gray-500 hover:border-white/10'
                      }`}
                    >
                      <span className="text-lg">{ACTION_ICONS[t]}</span>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all resize-none"
                  rows={3}
                  placeholder="Décris l'opération effectuée..."
                />
              </div>

              {/* Montant */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">
                  Total butin ($) — <span className="text-green-400">Ta part: 20% = ${form.totalLoot ? Math.round(parseInt(form.totalLoot || '0', 10) * 0.2).toLocaleString() : '0'}</span>
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="number"
                    min="1"
                    value={form.totalLoot}
                    onChange={(e) => setForm({ ...form, totalLoot: e.target.value })}
                    className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all"
                    placeholder="Ex: 50000"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">Lieu (optionnel)</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all"
                  placeholder="Ex: Banque de Los Santos"
                />
              </div>

              {/* Participants */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">Participants (optionnel, séparés par des virgules)</label>
                <input
                  type="text"
                  value={form.participants}
                  onChange={(e) => setForm({ ...form, participants: e.target.value })}
                  className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all"
                  placeholder="Ex: Diablo, Santos, Ghost"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-all text-sm font-medium"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-bold text-sm transition-all shadow-lg shadow-red-900/30"
                  style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}
                >
                  DÉCLARER
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
