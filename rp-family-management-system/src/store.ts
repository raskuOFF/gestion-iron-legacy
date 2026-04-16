import { v4 as uuidv4 } from 'uuid';
import type { User, Action, Log, LogType, Grade, ActionType } from './types';

const STORAGE_KEY = 'losdiablos_app';

interface StoredData {
  users: User[];
  actions: Action[];
  logs: Log[];
}

function loadData(): StoredData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { users: [], actions: [], logs: [] };
}

function saveData(data: StoredData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Init avec un compte HG par défaut si vide
function initDefault() {
  const data = loadData();
  if (data.users.length === 0) {
    const hg: User = {
      id: uuidv4(),
      username: 'DiabloHG',
      password: 'admin123',
      grade: 'HG',
      createdAt: new Date().toISOString(),
      active: true,
      totalEarned: 0,
      note: 'Compte HG par défaut',
    };
    data.users.push(hg);
    addLog(data, {
      type: 'USER_CREATED',
      userId: hg.id,
      username: 'System',
      targetId: hg.id,
      targetUsername: hg.username,
      message: `Compte HG par défaut créé : ${hg.username}`,
    });
    saveData(data);
  }
}

function addLog(
  data: StoredData,
  entry: {
    type: LogType;
    userId: string;
    username: string;
    targetId?: string;
    targetUsername?: string;
    message: string;
  }
) {
  const log: Log = {
    id: uuidv4(),
    ...entry,
    date: new Date().toISOString(),
  };
  data.logs.unshift(log);
}

// AUTH
export function login(username: string, password: string): { user: User | null; error?: string } {
  const data = loadData();
  const user = data.users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );
  if (!user) return { user: null, error: 'Identifiants incorrects.' };
  if (!user.active) return { user: null, error: 'Compte désactivé. Contactez un HG.' };

  user.lastLogin = new Date().toISOString();
  addLog(data, {
    type: 'LOGIN',
    userId: user.id,
    username: user.username,
    message: `${user.username} s'est connecté.`,
  });
  saveData(data);
  return { user };
}

export function logout(userId: string) {
  const data = loadData();
  const user = data.users.find((u) => u.id === userId);
  if (user) {
    addLog(data, {
      type: 'LOGOUT',
      userId: user.id,
      username: user.username,
      message: `${user.username} s'est déconnecté.`,
    });
    saveData(data);
  }
}

// USERS
export function getUsers(): User[] {
  return loadData().users;
}

export function getUserById(id: string): User | undefined {
  return loadData().users.find((u) => u.id === id);
}

export function createUser(
  actorId: string,
  actorUsername: string,
  params: {
    username: string;
    password: string;
    grade: Grade;
    note?: string;
  }
): { user?: User; error?: string } {
  const data = loadData();
  if (data.users.find((u) => u.username.toLowerCase() === params.username.toLowerCase())) {
    return { error: 'Ce pseudo est déjà utilisé.' };
  }
  const user: User = {
    id: uuidv4(),
    username: params.username,
    password: params.password,
    grade: params.grade,
    createdAt: new Date().toISOString(),
    active: true,
    totalEarned: 0,
    note: params.note,
  };
  data.users.push(user);
  addLog(data, {
    type: 'USER_CREATED',
    userId: actorId,
    username: actorUsername,
    targetId: user.id,
    targetUsername: user.username,
    message: `${actorUsername} a créé le compte de ${user.username} (${user.grade}).`,
  });
  saveData(data);
  return { user };
}

export function updateUser(
  actorId: string,
  actorUsername: string,
  userId: string,
  updates: Partial<Pick<User, 'username' | 'grade' | 'active' | 'note' | 'avatar'>>
): { error?: string } {
  const data = loadData();
  const user = data.users.find((u) => u.id === userId);
  if (!user) return { error: 'Utilisateur introuvable.' };

  const changes: string[] = [];
  if (updates.username && updates.username !== user.username) {
    if (data.users.find((u) => u.username.toLowerCase() === updates.username!.toLowerCase() && u.id !== userId)) {
      return { error: 'Ce pseudo est déjà utilisé.' };
    }
    changes.push(`pseudo: ${user.username} → ${updates.username}`);
    user.username = updates.username;
  }
  if (updates.grade && updates.grade !== user.grade) {
    changes.push(`grade: ${user.grade} → ${updates.grade}`);
    user.grade = updates.grade;
  }
  if (updates.active !== undefined && updates.active !== user.active) {
    changes.push(`statut: ${user.active ? 'actif' : 'inactif'} → ${updates.active ? 'actif' : 'inactif'}`);
    user.active = updates.active;
  }
  if (updates.note !== undefined) user.note = updates.note;
  if (updates.avatar !== undefined) user.avatar = updates.avatar;

  addLog(data, {
    type: 'USER_UPDATED',
    userId: actorId,
    username: actorUsername,
    targetId: user.id,
    targetUsername: user.username,
    message: `${actorUsername} a modifié ${user.username}: ${changes.join(', ') || 'mise à jour'}`,
  });
  saveData(data);
  return {};
}

export function changePassword(
  actorId: string,
  actorUsername: string,
  userId: string,
  newPassword: string
): { error?: string } {
  const data = loadData();
  const user = data.users.find((u) => u.id === userId);
  if (!user) return { error: 'Utilisateur introuvable.' };
  if (newPassword.length < 4) return { error: 'Mot de passe trop court (min. 4 caractères).' };

  user.password = newPassword;
  addLog(data, {
    type: 'PASSWORD_CHANGED',
    userId: actorId,
    username: actorUsername,
    targetId: user.id,
    targetUsername: user.username,
    message: `${actorUsername} a changé le mot de passe de ${user.username}.`,
  });
  saveData(data);
  return {};
}

export function deleteUser(
  actorId: string,
  actorUsername: string,
  userId: string
): { error?: string } {
  const data = loadData();
  const user = data.users.find((u) => u.id === userId);
  if (!user) return { error: 'Utilisateur introuvable.' };
  if (user.id === actorId) return { error: 'Vous ne pouvez pas supprimer votre propre compte.' };

  data.users = data.users.filter((u) => u.id !== userId);
  addLog(data, {
    type: 'USER_DELETED',
    userId: actorId,
    username: actorUsername,
    targetId: userId,
    targetUsername: user.username,
    message: `${actorUsername} a supprimé le compte de ${user.username}.`,
  });
  saveData(data);
  return {};
}

// ACTIONS
export function getActions(userId?: string): Action[] {
  const data = loadData();
  if (userId) return data.actions.filter((a) => a.userId === userId);
  return data.actions;
}

export function addAction(
  actorId: string,
  actorUsername: string,
  params: {
    type: ActionType;
    description: string;
    totalLoot: number;
    location?: string;
    participants?: string[];
  }
): Action {
  const data = loadData();
  const personalCut = Math.round(params.totalLoot * 0.2);
  const action: Action = {
    id: uuidv4(),
    userId: actorId,
    username: actorUsername,
    type: params.type,
    description: params.description,
    totalLoot: params.totalLoot,
    personalCut,
    date: new Date().toISOString(),
    validated: false,
    location: params.location,
    participants: params.participants,
  };
  data.actions.unshift(action);

  // Mise à jour du total gagné après validation (non encore validé donc on ne touche pas totalEarned ici)
  addLog(data, {
    type: 'ACTION_ADDED',
    userId: actorId,
    username: actorUsername,
    targetId: action.id,
    message: `${actorUsername} a déclaré un(e) ${action.type} : $${action.totalLoot.toLocaleString()} butin (part: $${action.personalCut.toLocaleString()}).`,
  });
  saveData(data);
  return action;
}

export function validateAction(
  actorId: string,
  actorUsername: string,
  actionId: string
): { error?: string } {
  const data = loadData();
  const action = data.actions.find((a) => a.id === actionId);
  if (!action) return { error: 'Action introuvable.' };
  if (action.validated) return { error: 'Action déjà validée.' };

  action.validated = true;
  action.validatedBy = actorUsername;

  // Créditer la part de l'utilisateur
  const user = data.users.find((u) => u.id === action.userId);
  if (user) {
    user.totalEarned += action.personalCut;
  }

  addLog(data, {
    type: 'ACTION_VALIDATED',
    userId: actorId,
    username: actorUsername,
    targetId: actionId,
    targetUsername: action.username,
    message: `${actorUsername} a validé l'action de ${action.username} (+$${action.personalCut.toLocaleString()}).`,
  });
  saveData(data);
  return {};
}

export function deleteAction(
  actorId: string,
  actorUsername: string,
  actionId: string
): { error?: string } {
  const data = loadData();
  const action = data.actions.find((a) => a.id === actionId);
  if (!action) return { error: 'Action introuvable.' };

  // Si l'action était validée, déduire la part
  if (action.validated) {
    const user = data.users.find((u) => u.id === action.userId);
    if (user) {
      user.totalEarned = Math.max(0, user.totalEarned - action.personalCut);
    }
  }

  data.actions = data.actions.filter((a) => a.id !== actionId);
  addLog(data, {
    type: 'ACTION_DELETED',
    userId: actorId,
    username: actorUsername,
    targetId: actionId,
    targetUsername: action.username,
    message: `${actorUsername} a supprimé l'action de ${action.username} (${action.type}).`,
  });
  saveData(data);
  return {};
}

// LOGS
export function getLogs(): Log[] {
  return loadData().logs;
}

export function clearLogs(actorId: string, actorUsername: string): void {
  const data = loadData();
  data.logs = [];
  addLog(data, {
    type: 'LOG_CLEARED',
    userId: actorId,
    username: actorUsername,
    message: `${actorUsername} a effacé tous les logs.`,
  });
  saveData(data);
}

// INIT
initDefault();

export function refreshUser(userId: string): User | null {
  const data = loadData();
  return data.users.find((u) => u.id === userId) ?? null;
}
