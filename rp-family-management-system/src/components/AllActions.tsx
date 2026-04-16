import { useState, useEffect } from 'react';
import type { User, Action, ActionType } from '../types';
import { ACTION_COLORS, canValidateActions, canManageUsers } from '../types';
import { getActions, validateAction, deleteAction } from '../store';
import { CheckCircle, Trash2, Clock, Filter, DollarSign, MapPin, Users } from 'lucide-react';

interface Props {
  user: User;
  onRefresh: () => void;
}

const ACTION_ICONS: Record<ActionType, string> = {
  Braquage: '🔫',
  Deal: '💊',
  Mission: '🎯',
  Garde: '🛡',
  Autre: '📋',
};

export default function AllActions({ user, onRefresh }: Props) {
  const [actions, setActions] = useState<Action[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'validated'>('all');
  const [typeFilter, setTypeFilter] = useState<ActionType | 'all'>('all');
  const [msg, setMsg] = useState('');

  const load = () => setActions(getActions());

  useEffect(() => { load(); }, []);

  const showMsg = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const handleValidate = (actionId: string) => {
    const r = validateAction(user.id, user.username, actionId);
    if (r.error) showMsg('❌ ' + r.error);
    else { showMsg('✅ Action validée !'); load(); onRefresh(); }
  };

  const handleDelete = (actionId: string) => {
    if (!confirm('Supprimer cette action ?')) return;
    deleteAction(user.id, user.username, actionId);
    load();
    onRefresh();
  };

  const filtered = actions
    .filter((a) => filter === 'all' ? true : filter === 'pending' ? !a.validated : a.validated)
    .filter((a) => typeFilter === 'all' ? true : a.type === typeFilter);

  const totalLoot = filtered.reduce((s, a) => s + a.totalLoot, 0);
  const totalPending = actions.filter((a) => !a.validated).length;

  const canValidate = canValidateActions(user.grade);
  const canDelete = canManageUsers(user.grade);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>TOUTES LES ACTIONS</h2>
          <p className="text-gray-500 text-sm mt-1">Historique des opérations de la famille</p>
        </div>
        {totalPending > 0 && canValidate && (
          <div className="px-3 py-1.5 rounded-lg bg-yellow-900/30 border border-yellow-700/40 text-yellow-400 text-sm font-bold flex items-center gap-2">
            <Clock className="w-4 h-4" /> {totalPending} en attente
          </div>
        )}
      </div>

      {msg && (
        <div className={`p-3 rounded-lg border text-sm font-medium ${
          msg.startsWith('✅') ? 'bg-green-900/30 border-green-700/40 text-green-300' : 'bg-red-900/30 border-red-700/40 text-red-300'
        }`}>{msg}</div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          {(['all', 'pending', 'validated'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filter === f
                  ? 'bg-red-900/40 text-red-300 border border-red-700/40'
                  : 'bg-white/5 text-gray-500 hover:text-gray-300 border border-transparent'
              }`}
            >
              {f === 'all' ? 'Toutes' : f === 'pending' ? '⏳ En attente' : '✓ Validées'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {(['all', 'Braquage', 'Deal', 'Mission', 'Garde', 'Autre'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                typeFilter === t
                  ? 'bg-white/10 text-white border border-white/20'
                  : 'bg-white/5 text-gray-500 hover:text-gray-300 border border-transparent'
              }`}
            >
              {t === 'all' ? 'Tous types' : `${ACTION_ICONS[t]} ${t}`}
            </button>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Actions affichées', val: filtered.length, color: '#8b5cf6' },
          { label: 'Butin total', val: `$${totalLoot.toLocaleString()}`, color: '#22c55e' },
          { label: 'Parts membres (20%)', val: `$${Math.round(totalLoot * 0.2).toLocaleString()}`, color: '#ef4444' },
        ].map((s) => (
          <div key={s.label} className="bg-[#0f0f1a] border border-white/5 rounded-xl p-3 text-center">
            <div className="font-black text-lg" style={{ color: s.color, fontFamily: 'Orbitron, sans-serif' }}>{s.val}</div>
            <div className="text-gray-500 text-xs mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <span className="text-4xl">📭</span>
          <p className="mt-4">Aucune action trouvée</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((action) => (
            <div
              key={action.id}
              className={`bg-[#0f0f1a] border rounded-xl p-4 hover:border-white/10 transition-all ${
                !action.validated ? 'border-yellow-900/30' : 'border-white/5'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{ backgroundColor: ACTION_COLORS[action.type] + '20' }}
                  >
                    {ACTION_ICONS[action.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white font-bold text-sm">{action.username}</span>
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
                        {action.validated ? `par ${action.validatedBy}` : 'En attente'}
                      </span>
                    </div>
                    <p className="text-gray-300 text-sm mt-1.5">{action.description}</p>
                    <div className="flex flex-wrap gap-3 mt-2">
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
                      <span className="text-gray-600 text-xs">
                        📅 {new Date(action.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex-shrink-0 text-right">
                  <div className="text-white font-bold">${action.totalLoot.toLocaleString()}</div>
                  <div className="flex items-center gap-1 justify-end mt-0.5">
                    <DollarSign className="w-3 h-3 text-green-500" />
                    <span className="text-green-400 font-bold text-sm">${action.personalCut.toLocaleString()}</span>
                    <span className="text-gray-600 text-xs">(20%)</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 justify-end">
                    {canValidate && !action.validated && (
                      <button
                        onClick={() => handleValidate(action.id)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-green-900/30 text-green-400 hover:bg-green-900/50 transition-all text-xs font-bold border border-green-700/30"
                        title="Valider"
                      >
                        <CheckCircle className="w-3 h-3" /> Valider
                      </button>
                    )}
                    {(canDelete || action.userId === user.id) && (
                      <button
                        onClick={() => handleDelete(action.id)}
                        className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-900/20 transition-all"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
