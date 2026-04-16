import { useState, useEffect } from 'react';
import type { User, Log, LogType } from '../types';
import { canDeleteLogs } from '../types';
import { getLogs, clearLogs } from '../store';
import { ScrollText, Trash2, Search, RefreshCw } from 'lucide-react';

interface Props {
  user: User;
}

const LOG_ICONS: Record<LogType, string> = {
  LOGIN: '🔑',
  LOGOUT: '🚪',
  ACTION_ADDED: '➕',
  ACTION_VALIDATED: '✅',
  ACTION_DELETED: '🗑',
  USER_CREATED: '👤',
  USER_UPDATED: '✏️',
  USER_DELETED: '❌',
  PASSWORD_CHANGED: '🔒',
  GRADE_CHANGED: '⬆️',
  LOG_CLEARED: '🧹',
};

const LOG_COLORS: Record<LogType, string> = {
  LOGIN: '#22c55e',
  LOGOUT: '#6b7280',
  ACTION_ADDED: '#8b5cf6',
  ACTION_VALIDATED: '#22c55e',
  ACTION_DELETED: '#ef4444',
  USER_CREATED: '#3b82f6',
  USER_UPDATED: '#f59e0b',
  USER_DELETED: '#ef4444',
  PASSWORD_CHANGED: '#f97316',
  GRADE_CHANGED: '#fbbf24',
  LOG_CLEARED: '#ef4444',
};

export default function Logs({ user }: Props) {
  const [logs, setLogs] = useState<Log[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<LogType | 'all'>('all');

  const load = () => setLogs(getLogs());
  useEffect(() => { load(); }, []);

  const handleClear = () => {
    if (!confirm('Effacer TOUS les journaux ? Cette action est irréversible.')) return;
    clearLogs(user.id, user.username);
    load();
  };

  const filtered = logs
    .filter((l) => typeFilter === 'all' ? true : l.type === typeFilter)
    .filter((l) =>
      search === '' ? true :
      l.message.toLowerCase().includes(search.toLowerCase()) ||
      l.username.toLowerCase().includes(search.toLowerCase())
    );

  const canClear = canDeleteLogs(user.grade);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>JOURNAUX</h2>
          <p className="text-gray-500 text-sm mt-1">{logs.length} entrée(s) — toute l'activité de la famille</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all text-sm"
          >
            <RefreshCw className="w-4 h-4" /> Rafraîchir
          </button>
          {canClear && (
            <button
              onClick={handleClear}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-900/20 text-red-400 hover:bg-red-900/40 transition-all text-sm border border-red-800/30"
            >
              <Trash2 className="w-4 h-4" /> Effacer tout
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher dans les logs..."
          className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all text-sm"
        />
      </div>

      {/* Type Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTypeFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            typeFilter === 'all' ? 'bg-white/10 text-white border border-white/20' : 'bg-white/5 text-gray-500 border border-transparent'
          }`}
        >
          Tous
        </button>
        {(Object.keys(LOG_ICONS) as LogType[]).map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              typeFilter === t ? 'text-white border' : 'bg-white/5 text-gray-500 border border-transparent hover:text-gray-300'
            }`}
            style={typeFilter === t ? { borderColor: LOG_COLORS[t] + '60', backgroundColor: LOG_COLORS[t] + '15', color: LOG_COLORS[t] } : {}}
          >
            {LOG_ICONS[t]} {t.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* Log entries */}
      <div className="bg-[#0f0f1a] border border-white/5 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-gray-600">
            <ScrollText className="w-8 h-8 mx-auto mb-3 opacity-40" />
            <p>Aucun journal trouvé</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5 max-h-[600px] overflow-y-auto">
            {filtered.map((log) => (
              <div key={log.id} className="flex items-start gap-4 px-4 py-3 hover:bg-white/[0.02] transition-all">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 mt-0.5"
                  style={{ backgroundColor: LOG_COLORS[log.type] + '20' }}
                >
                  {LOG_ICONS[log.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-200 text-sm">{log.message}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span
                      className="text-xs font-bold px-1.5 py-0.5 rounded"
                      style={{ color: LOG_COLORS[log.type], backgroundColor: LOG_COLORS[log.type] + '15' }}
                    >
                      {log.type.replace(/_/g, ' ')}
                    </span>
                    <span className="text-gray-600 text-xs">
                      {new Date(log.date).toLocaleDateString('fr-FR', {
                        day: '2-digit', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit', second: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
