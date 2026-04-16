import { useState, useEffect } from 'react';
import type { User } from '../types';
import { GRADE_COLORS, GRADE_BADGES, GRADE_ORDER } from '../types';
import { getUsers, getActions } from '../store';
import { Search, TrendingUp, Swords, Shield } from 'lucide-react';

interface Props {
  user: User;
}

export default function Members({ user: _user }: Props) {
  const [members, setMembers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('all');

  useEffect(() => {
    const users = getUsers();
    const actions = getActions();
    // Enrichir avec les stats
    setMembers(users.map((u) => {
      const userActions = actions.filter((a) => a.userId === u.id);
      return {
        ...u,
        _actionCount: userActions.length,
        _validatedCount: userActions.filter((a) => a.validated).length,
      } as User & { _actionCount: number; _validatedCount: number };
    }));
  }, []);

  const filtered = members
    .filter((m) => m.username.toLowerCase().includes(search.toLowerCase()))
    .filter((m) => gradeFilter === 'all' ? true : m.grade === gradeFilter)
    .sort((a, b) => GRADE_ORDER.indexOf(b.grade) - GRADE_ORDER.indexOf(a.grade));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>MEMBRES</h2>
        <p className="text-gray-500 text-sm mt-1">Répertoire de la famille Los Diablos</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un membre..."
            className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setGradeFilter('all')}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              gradeFilter === 'all' ? 'bg-white/10 text-white border border-white/20' : 'bg-white/5 text-gray-500 border border-transparent hover:border-white/10'
            }`}
          >
            Tous
          </button>
          {GRADE_ORDER.slice().reverse().map((g) => (
            <button
              key={g}
              onClick={() => setGradeFilter(g)}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                gradeFilter === g ? 'border text-white' : 'bg-white/5 text-gray-500 border border-transparent hover:border-white/10'
              }`}
              style={gradeFilter === g ? { borderColor: GRADE_COLORS[g] + '60', backgroundColor: GRADE_COLORS[g] + '20', color: GRADE_COLORS[g] } : {}}
            >
              {GRADE_BADGES[g]} {g}
            </button>
          ))}
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-3">
        {GRADE_ORDER.slice().reverse().slice(0, 4).map((g) => {
          const count = members.filter((m) => m.grade === g).length;
          return (
            <div key={g} className="bg-[#0f0f1a] border border-white/5 rounded-xl p-3 text-center">
              <div className="text-xl">{GRADE_BADGES[g]}</div>
              <div className="font-black text-lg text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>{count}</div>
              <div className="text-xs mt-0.5" style={{ color: GRADE_COLORS[g] }}>{g}</div>
            </div>
          );
        })}
      </div>

      {/* List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {filtered.map((member) => {
          const m = member as User & { _actionCount?: number; _validatedCount?: number };
          return (
            <div
              key={member.id}
              className={`bg-[#0f0f1a] border rounded-xl p-4 hover:border-white/10 transition-all ${
                !member.active ? 'opacity-50 border-white/5' : 'border-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black border-2"
                  style={{
                    borderColor: GRADE_COLORS[member.grade] + '60',
                    backgroundColor: GRADE_COLORS[member.grade] + '15',
                    color: GRADE_COLORS[member.grade]
                  }}
                >
                  {member.username.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-bold">{member.username}</span>
                    {!member.active && <span className="px-1.5 py-0.5 rounded text-xs bg-red-900/30 text-red-400 border border-red-800/30">Inactif</span>}
                  </div>
                  <span
                    className="text-xs font-bold"
                    style={{ color: GRADE_COLORS[member.grade] }}
                  >
                    {GRADE_BADGES[member.grade]} {member.grade}
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="flex items-center justify-center gap-1 text-purple-400">
                    <Swords className="w-3 h-3" />
                    <span className="font-bold text-sm">{m._actionCount ?? 0}</span>
                  </div>
                  <div className="text-gray-600 text-xs">actions</div>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-green-400">
                    <Shield className="w-3 h-3" />
                    <span className="font-bold text-sm">{m._validatedCount ?? 0}</span>
                  </div>
                  <div className="text-gray-600 text-xs">validées</div>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 text-yellow-400">
                    <TrendingUp className="w-3 h-3" />
                    <span className="font-bold text-sm">${member.totalEarned.toLocaleString()}</span>
                  </div>
                  <div className="text-gray-600 text-xs">gains</div>
                </div>
              </div>

              {member.note && (
                <div className="mt-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/5 text-gray-500 text-xs italic">
                  {member.note}
                </div>
              )}

              <div className="mt-2 text-gray-700 text-xs">
                Membre depuis {new Date(member.createdAt).toLocaleDateString('fr-FR')}
                {member.lastLogin && ` · Dernière connexion ${new Date(member.lastLogin).toLocaleDateString('fr-FR')}`}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-600">
          <span className="text-4xl">👥</span>
          <p className="mt-4">Aucun membre trouvé</p>
        </div>
      )}
    </div>
  );
}
