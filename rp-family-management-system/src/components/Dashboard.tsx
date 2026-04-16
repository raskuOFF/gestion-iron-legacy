import { useEffect, useState } from 'react';
import type { User, Action } from '../types';
import { GRADE_COLORS, GRADE_BADGES, GRADE_ORDER } from '../types';
import { getActions, getUsers } from '../store';
import { TrendingUp, Swords, Clock, DollarSign, Users, Trophy, Activity } from 'lucide-react';

interface Props {
  user: User;
}

export default function Dashboard({ user }: Props) {
  const [actions, setActions] = useState<Action[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    setActions(getActions());
    setAllUsers(getUsers());
  }, []);

  const myActions = actions.filter((a) => a.userId === user.id);
  const myValidated = myActions.filter((a) => a.validated);
  const myPending = myActions.filter((a) => !a.validated);
  const myTotalLoot = myActions.reduce((s, a) => s + a.totalLoot, 0);

  const gradeColor = GRADE_COLORS[user.grade];
  const gradeLevel = GRADE_ORDER.indexOf(user.grade);
  const nextGrade = GRADE_ORDER[gradeLevel + 1];

  // Top earners
  const topEarners = [...allUsers]
    .filter((u) => u.totalEarned > 0)
    .sort((a, b) => b.totalEarned - a.totalEarned)
    .slice(0, 5);

  // Recent family actions
  const recentActions = actions.slice(0, 5);

  const statCards = [
    {
      label: 'Mes Actions',
      value: myActions.length,
      icon: <Swords className="w-6 h-6" />,
      color: '#8b5cf6',
      sub: `${myValidated.length} validée(s)`,
    },
    {
      label: 'En attente',
      value: myPending.length,
      icon: <Clock className="w-6 h-6" />,
      color: '#f59e0b',
      sub: 'à valider',
    },
    {
      label: 'Total butin',
      value: `$${myTotalLoot.toLocaleString()}`,
      icon: <DollarSign className="w-6 h-6" />,
      color: '#22c55e',
      sub: 'tous types confondus',
    },
    {
      label: 'Gains perso (20%)',
      value: `$${user.totalEarned.toLocaleString()}`,
      icon: <TrendingUp className="w-6 h-6" />,
      color: '#ef4444',
      sub: 'validés par la famille',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-[#0f0f1a] to-[#1a0a0a] border border-white/5">
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle at 80% 50%, #ef4444 0%, transparent 60%)'
          }}
        />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm tracking-widest uppercase">Bienvenue,</p>
            <h2 className="text-3xl font-black text-white mt-1" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              {user.username}
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <span
                className="px-3 py-1 rounded-full text-xs font-bold border"
                style={{ color: gradeColor, borderColor: gradeColor + '40', backgroundColor: gradeColor + '15' }}
              >
                {GRADE_BADGES[user.grade]} {user.grade}
              </span>
              {nextGrade && (
                <span className="text-gray-600 text-xs">→ prochain grade: <span className="text-gray-400">{nextGrade}</span></span>
              )}
            </div>
          </div>
          <div className="text-6xl opacity-40">🔱</div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-[#0f0f1a] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 rounded-lg" style={{ backgroundColor: card.color + '20' }}>
                <span style={{ color: card.color }}>{card.icon}</span>
              </div>
            </div>
            <div className="text-2xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.4rem' }}>
              {card.value}
            </div>
            <div className="text-gray-500 text-xs mt-1">{card.label}</div>
            <div className="text-gray-600 text-xs mt-0.5">{card.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Actions */}
        <div className="bg-[#0f0f1a] border border-white/5 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center gap-2">
            <Activity className="w-4 h-4 text-red-500" />
            <h3 className="text-white font-bold text-sm tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
              ACTIVITÉ RÉCENTE
            </h3>
          </div>
          <div className="divide-y divide-white/5">
            {recentActions.length === 0 ? (
              <div className="p-6 text-center text-gray-600 text-sm">Aucune action enregistrée</div>
            ) : (
              recentActions.map((action) => (
                <div key={action.id} className="px-4 py-3 flex items-center justify-between hover:bg-white/[0.02] transition-all">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">
                      {action.type === 'Braquage' ? '🔫' :
                       action.type === 'Deal' ? '💊' :
                       action.type === 'Mission' ? '🎯' :
                       action.type === 'Garde' ? '🛡' : '📋'}
                    </span>
                    <div>
                      <p className="text-white text-sm font-medium">{action.username}</p>
                      <p className="text-gray-500 text-xs">{action.type} — {action.description.slice(0, 40)}{action.description.length > 40 ? '…' : ''}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-green-400 text-sm font-bold">${action.totalLoot.toLocaleString()}</p>
                    <span className={`text-xs ${action.validated ? 'text-green-500' : 'text-yellow-500'}`}>
                      {action.validated ? '✓ Validé' : '⌛ Attente'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Earners */}
        <div className="bg-[#0f0f1a] border border-white/5 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-white/5 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <h3 className="text-white font-bold text-sm tracking-wider" style={{ fontFamily: 'Rajdhani, sans-serif' }}>
              TOP EARNERS
            </h3>
          </div>
          <div className="divide-y divide-white/5">
            {topEarners.length === 0 ? (
              <div className="p-6 text-center text-gray-600 text-sm">Aucun gain validé pour l'instant</div>
            ) : (
              topEarners.map((u, i) => (
                <div key={u.id} className="px-4 py-3 flex items-center gap-3 hover:bg-white/[0.02] transition-all">
                  <span className="text-xl w-8 text-center">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                  </span>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border"
                    style={{ borderColor: GRADE_COLORS[u.grade] + '50', backgroundColor: GRADE_COLORS[u.grade] + '20', color: GRADE_COLORS[u.grade] }}
                  >
                    {u.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{u.username}</p>
                    <p className="text-xs" style={{ color: GRADE_COLORS[u.grade] }}>{GRADE_BADGES[u.grade]} {u.grade}</p>
                  </div>
                  <span className="text-green-400 font-bold text-sm">${u.totalEarned.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>

          {/* Member count */}
          <div className="p-4 border-t border-white/5 flex items-center gap-2">
            <Users className="w-4 h-4 text-gray-600" />
            <span className="text-gray-500 text-xs">{allUsers.filter((u) => u.active).length} membre(s) actif(s)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
