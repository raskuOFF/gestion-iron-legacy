import React, { useState, useEffect } from 'react';
import type { User, Grade } from '../types';
import { GRADE_ORDER, GRADE_COLORS, GRADE_BADGES } from '../types';
import {
  getUsers, createUser, updateUser, deleteUser,
  changePassword, getActions, deleteAction
} from '../store';
import {
  UserPlus, Pencil, Trash2, Lock, Eye, EyeOff,
  X, Check, Crown, Search, ChevronDown
} from 'lucide-react';

interface Props {
  user: User;
  onRefresh: () => void;
}

type Modal =
  | { type: 'create' }
  | { type: 'edit'; target: User }
  | { type: 'password'; target: User }
  | { type: 'delete'; target: User }
  | null;

export default function AdminPanel({ user, onRefresh }: Props) {
  const [members, setMembers] = useState<User[]>([]);
  const [modal, setModal] = useState<Modal>(null);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState<'ok' | 'err'>('ok');

  const load = () => setMembers(getUsers());

  useEffect(() => { load(); }, []);

  const showMsg = (m: string, t: 'ok' | 'err' = 'ok') => {
    setMsg(m); setMsgType(t);
    setTimeout(() => setMsg(''), 4000);
  };

  const filtered = members.filter((m) =>
    m.username.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => GRADE_ORDER.indexOf(b.grade) - GRADE_ORDER.indexOf(a.grade));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-black text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>
              PANEL HG
            </h2>
          </div>
          <p className="text-gray-500 text-sm mt-1">Gestion complète des membres et des comptes</p>
        </div>
        <button
          onClick={() => setModal({ type: 'create' })}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-black font-bold text-sm transition-all shadow-lg shadow-yellow-900/30"
          style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}
        >
          <UserPlus className="w-4 h-4" /> CRÉER UN COMPTE
        </button>
      </div>

      {msg && (
        <div className={`p-3 rounded-lg border text-sm font-medium ${
          msgType === 'ok' ? 'bg-green-900/30 border-green-700/40 text-green-300' : 'bg-red-900/30 border-red-700/40 text-red-300'
        }`}>{msg}</div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Membres total', val: members.length, icon: '👥', color: '#3b82f6' },
          { label: 'Actifs', val: members.filter((m) => m.active).length, icon: '✅', color: '#22c55e' },
          { label: 'Inactifs', val: members.filter((m) => !m.active).length, icon: '🔴', color: '#ef4444' },
          { label: 'HG', val: members.filter((m) => m.grade === 'HG').length, icon: '👑', color: '#fbbf24' },
        ].map((s) => (
          <div key={s.label} className="bg-[#0f0f1a] border border-white/5 rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="font-black text-xl" style={{ color: s.color, fontFamily: 'Orbitron, sans-serif' }}>{s.val}</div>
            <div className="text-gray-500 text-xs mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un membre..."
          className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-yellow-600/60 transition-all text-sm"
        />
      </div>

      {/* Member Table */}
      <div className="bg-[#0f0f1a] border border-white/5 rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-white/5 text-xs text-gray-500 uppercase tracking-widest">
          <span className="col-span-3">Membre</span>
          <span className="col-span-2">Grade</span>
          <span className="col-span-2">Gains validés</span>
          <span className="col-span-2">Statut</span>
          <span className="col-span-3 text-right">Actions</span>
        </div>
        <div className="divide-y divide-white/5">
          {filtered.map((member) => (
            <div key={member.id} className="grid grid-cols-12 gap-2 px-4 py-3 items-center hover:bg-white/[0.02] transition-all">
              <div className="col-span-3 flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold border flex-shrink-0"
                  style={{
                    borderColor: GRADE_COLORS[member.grade] + '50',
                    backgroundColor: GRADE_COLORS[member.grade] + '15',
                    color: GRADE_COLORS[member.grade]
                  }}
                >
                  {member.username.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-white text-sm font-medium truncate">{member.username}</p>
                  <p className="text-gray-600 text-xs truncate">
                    {new Date(member.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
              <div className="col-span-2">
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded"
                  style={{ color: GRADE_COLORS[member.grade], backgroundColor: GRADE_COLORS[member.grade] + '20' }}
                >
                  {GRADE_BADGES[member.grade]} {member.grade}
                </span>
              </div>
              <div className="col-span-2 text-green-400 font-bold text-sm">
                ${member.totalEarned.toLocaleString()}
              </div>
              <div className="col-span-2">
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                  member.active ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                }`}>
                  {member.active ? '● Actif' : '● Inactif'}
                </span>
              </div>
              <div className="col-span-3 flex items-center gap-1 justify-end">
                <button
                  onClick={() => setModal({ type: 'edit', target: member })}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-900/20 transition-all"
                  title="Modifier"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setModal({ type: 'password', target: member })}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-yellow-400 hover:bg-yellow-900/20 transition-all"
                  title="Changer le mot de passe"
                >
                  <Lock className="w-4 h-4" />
                </button>
                {member.id !== user.id && (
                  <button
                    onClick={() => setModal({ type: 'delete', target: member })}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-900/20 transition-all"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ====== MODALS ====== */}

      {/* Create */}
      {modal?.type === 'create' && (
        <CreateModal
          actorId={user.id}
          actorUsername={user.username}
          onClose={() => { setModal(null); load(); onRefresh(); }}
          onSuccess={(m) => showMsg(m)}
          onError={(m) => showMsg(m, 'err')}
        />
      )}

      {/* Edit */}
      {modal?.type === 'edit' && (
        <EditModal
          actorId={user.id}
          actorUsername={user.username}
          target={modal.target}
          onClose={() => { setModal(null); load(); onRefresh(); }}
          onSuccess={(m) => showMsg(m)}
          onError={(m) => showMsg(m, 'err')}
        />
      )}

      {/* Password */}
      {modal?.type === 'password' && (
        <PasswordModal
          actorId={user.id}
          actorUsername={user.username}
          target={modal.target}
          onClose={() => { setModal(null); load(); }}
          onSuccess={(m) => showMsg(m)}
          onError={(m) => showMsg(m, 'err')}
        />
      )}

      {/* Delete */}
      {modal?.type === 'delete' && (
        <DeleteModal
          actorId={user.id}
          actorUsername={user.username}
          target={modal.target}
          onClose={() => { setModal(null); load(); onRefresh(); }}
          onSuccess={(m) => showMsg(m)}
          onError={(m) => showMsg(m, 'err')}
        />
      )}
    </div>
  );
}

// ---- Create Modal ----
function CreateModal({ actorId, actorUsername, onClose, onSuccess, onError }: {
  actorId: string; actorUsername: string;
  onClose: () => void; onSuccess: (m: string) => void; onError: (m: string) => void;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState<Grade>('Membre');
  const [note, setNote] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return onError('Remplis tous les champs obligatoires.');
    const r = createUser(actorId, actorUsername, { username, password, grade, note: note || undefined });
    if (r.error) return onError(r.error);
    onSuccess(`✅ Compte "${username}" créé avec succès !`);
    onClose();
  };

  return (
    <ModalWrapper title="CRÉER UN COMPTE" onClose={onClose} icon={<UserPlus className="w-5 h-5 text-yellow-400" />}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Pseudo *">
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
            className={inputCls} placeholder="Pseudo du membre" />
        </Field>
        <Field label="Mot de passe *">
          <div className="relative">
            <input type={showPwd ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
              className={inputCls + ' pr-10'} placeholder="Min. 4 caractères" />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </Field>
        <Field label="Grade">
          <GradeSelect value={grade} onChange={setGrade} />
        </Field>
        <Field label="Note (optionnel)">
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)}
            className={inputCls} placeholder="Note sur le membre..." />
        </Field>
        <ModalButtons onClose={onClose} submitLabel="CRÉER" submitColor="yellow" />
      </form>
    </ModalWrapper>
  );
}

// ---- Edit Modal ----
function EditModal({ actorId, actorUsername, target, onClose, onSuccess, onError }: {
  actorId: string; actorUsername: string; target: User;
  onClose: () => void; onSuccess: (m: string) => void; onError: (m: string) => void;
}) {
  const [username, setUsername] = useState(target.username);
  const [grade, setGrade] = useState<Grade>(target.grade);
  const [active, setActive] = useState(target.active);
  const [note, setNote] = useState(target.note || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = updateUser(actorId, actorUsername, target.id, { username, grade, active, note });
    if (r.error) return onError(r.error);
    onSuccess(`✅ Compte "${username}" mis à jour !`);
    onClose();
  };

  return (
    <ModalWrapper title={`MODIFIER — ${target.username}`} onClose={onClose} icon={<Pencil className="w-5 h-5 text-blue-400" />}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Pseudo">
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Grade">
          <GradeSelect value={grade} onChange={setGrade} />
        </Field>
        <Field label="Statut">
          <div className="flex gap-3">
            {[true, false].map((v) => (
              <button key={String(v)} type="button" onClick={() => setActive(v)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-bold border transition-all ${
                  active === v
                    ? v ? 'bg-green-900/40 border-green-700/50 text-green-300' : 'bg-red-900/40 border-red-700/50 text-red-300'
                    : 'bg-white/5 border-white/10 text-gray-500'
                }`}>
                {v ? '● Actif' : '● Inactif'}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Note">
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} placeholder="Note..." />
        </Field>
        <ModalButtons onClose={onClose} submitLabel="SAUVEGARDER" submitColor="blue" />
      </form>
    </ModalWrapper>
  );
}

// ---- Password Modal ----
function PasswordModal({ actorId, actorUsername, target, onClose, onSuccess, onError }: {
  actorId: string; actorUsername: string; target: User;
  onClose: () => void; onSuccess: (m: string) => void; onError: (m: string) => void;
}) {
  const [newPwd, setNewPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirm) return onError('Les mots de passe ne correspondent pas.');
    const r = changePassword(actorId, actorUsername, target.id, newPwd);
    if (r.error) return onError(r.error);
    onSuccess(`✅ Mot de passe de "${target.username}" modifié !`);
    onClose();
  };

  return (
    <ModalWrapper title={`MOT DE PASSE — ${target.username}`} onClose={onClose} icon={<Lock className="w-5 h-5 text-yellow-400" />}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Nouveau mot de passe">
          <div className="relative">
            <input type={show ? 'text' : 'password'} value={newPwd} onChange={(e) => setNewPwd(e.target.value)}
              className={inputCls + ' pr-10'} placeholder="Min. 4 caractères" />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
              {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </Field>
        <Field label="Confirmer">
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
            className={inputCls} placeholder="••••••••" />
        </Field>
        <ModalButtons onClose={onClose} submitLabel="MODIFIER" submitColor="yellow" />
      </form>
    </ModalWrapper>
  );
}

// ---- Delete Modal ----
function DeleteModal({ actorId, actorUsername, target, onClose, onSuccess, onError }: {
  actorId: string; actorUsername: string; target: User;
  onClose: () => void; onSuccess: (m: string) => void; onError: (m: string) => void;
}) {
  const [confirm, setConfirm] = useState('');
  const [deleteActions, setDeleteActions] = useState(false);

  const handleDelete = () => {
    if (confirm !== target.username) return onError('Pseudo incorrect.');
    if (deleteActions) {
      const acts = getActions(target.id);
      acts.forEach((a) => deleteAction(actorId, actorUsername, a.id));
    }
    const r = deleteUser(actorId, actorUsername, target.id);
    if (r.error) return onError(r.error);
    onSuccess(`🗑 Compte "${target.username}" supprimé.`);
    onClose();
  };

  return (
    <ModalWrapper title="SUPPRIMER UN COMPTE" onClose={onClose} icon={<Trash2 className="w-5 h-5 text-red-400" />}>
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-red-900/20 border border-red-800/40 text-red-300 text-sm">
          ⚠️ Tu es sur le point de supprimer définitivement le compte de <strong>{target.username}</strong>. Cette action est irréversible.
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="delActs" checked={deleteActions} onChange={(e) => setDeleteActions(e.target.checked)}
            className="w-4 h-4 accent-red-600 rounded" />
          <label htmlFor="delActs" className="text-gray-400 text-sm">Supprimer aussi toutes ses actions</label>
        </div>
        <Field label={`Tape "${target.username}" pour confirmer`}>
          <input type="text" value={confirm} onChange={(e) => setConfirm(e.target.value)}
            className={inputCls} placeholder={target.username} />
        </Field>
        <div className="flex gap-3">
          <button type="button" onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-white/10 text-gray-400 hover:text-white transition-all text-sm font-medium">
            Annuler
          </button>
          <button type="button" onClick={handleDelete}
            disabled={confirm !== target.username}
            className="flex-1 py-3 rounded-xl bg-red-700 hover:bg-red-600 text-white font-bold text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}>
            <Trash2 className="w-4 h-4" /> SUPPRIMER
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

// ---- Helpers ----
function ModalWrapper({ title, children, onClose, icon }: { title: string; children: React.ReactNode; onClose: () => void; icon?: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0f0f1a] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="text-white font-black text-base" style={{ fontFamily: 'Orbitron, sans-serif' }}>{title}</h3>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-gray-400 uppercase tracking-widest mb-2">{label}</label>
      {children}
    </div>
  );
}

function GradeSelect({ value, onChange }: { value: Grade; onChange: (g: Grade) => void }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Grade)}
        className="w-full bg-[#1a1a2e] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-600/60 transition-all appearance-none"
        style={{ color: GRADE_COLORS[value] }}
      >
        {GRADE_ORDER.map((g) => (
          <option key={g} value={g} style={{ color: GRADE_COLORS[g], backgroundColor: '#1a1a2e' }}>
            {GRADE_BADGES[g]} {g}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
    </div>
  );
}

const colorMap: Record<string, string> = {
  yellow: 'from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-black shadow-yellow-900/30',
  blue: 'from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white shadow-blue-900/30',
  red: 'from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white shadow-red-900/30',
};

function ModalButtons({ onClose, submitLabel, submitColor }: { onClose: () => void; submitLabel: string; submitColor: string }) {
  const colors = colorMap[submitColor] ?? colorMap.red;
  return (
    <div className="flex gap-3 pt-2">
      <button type="button" onClick={onClose}
        className="flex-1 py-3 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-all text-sm font-medium">
        Annuler
      </button>
      <button type="submit"
        className={`flex-1 py-3 rounded-xl bg-gradient-to-r ${colors} font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2`}
        style={{ fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.05em' }}>
        <Check className="w-4 h-4" /> {submitLabel}
      </button>
    </div>
  );
}

const inputCls = 'w-full bg-[#1a1a2e] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-red-600/60 transition-all';
