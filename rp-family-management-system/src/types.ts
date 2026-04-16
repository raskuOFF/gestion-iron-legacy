export type Grade =
  | 'Prospect'
  | 'Membre'
  | 'Soldat'
  | 'Caporal'
  | 'Lieutenant'
  | 'Sous-Boss'
  | 'Boss'
  | 'HG';

export interface User {
  id: string;
  username: string;
  password: string;
  grade: Grade;
  avatar?: string;
  createdAt: string;
  lastLogin?: string;
  active: boolean;
  totalEarned: number; // total $ gagné (20% des braquages)
  note?: string;
}

export type ActionType =
  | 'Braquage'
  | 'Deal'
  | 'Mission'
  | 'Garde'
  | 'Autre';

export interface Action {
  id: string;
  userId: string;
  username: string;
  type: ActionType;
  description: string;
  totalLoot: number;      // total braqué
  personalCut: number;    // 20% du total
  date: string;
  validated: boolean;     // validé par HG/Boss
  validatedBy?: string;
  location?: string;
  participants?: string[]; // autres membres impliqués
}

export type LogType =
  | 'LOGIN'
  | 'LOGOUT'
  | 'ACTION_ADDED'
  | 'ACTION_VALIDATED'
  | 'ACTION_DELETED'
  | 'USER_CREATED'
  | 'USER_UPDATED'
  | 'USER_DELETED'
  | 'PASSWORD_CHANGED'
  | 'GRADE_CHANGED'
  | 'LOG_CLEARED';

export interface Log {
  id: string;
  type: LogType;
  userId: string;
  username: string;
  targetId?: string;
  targetUsername?: string;
  message: string;
  date: string;
  ip?: string;
}

export interface AppState {
  users: User[];
  actions: Action[];
  logs: Log[];
  currentUser: User | null;
}

export const GRADE_ORDER: Grade[] = [
  'Prospect',
  'Membre',
  'Soldat',
  'Caporal',
  'Lieutenant',
  'Sous-Boss',
  'Boss',
  'HG',
];

export const GRADE_COLORS: Record<Grade, string> = {
  Prospect: '#6b7280',
  Membre: '#3b82f6',
  Soldat: '#8b5cf6',
  Caporal: '#f59e0b',
  Lieutenant: '#f97316',
  'Sous-Boss': '#ef4444',
  Boss: '#dc2626',
  HG: '#fbbf24',
};

export const GRADE_BADGES: Record<Grade, string> = {
  Prospect: '🔘',
  Membre: '🔵',
  Soldat: '🟣',
  Caporal: '🟡',
  Lieutenant: '🟠',
  'Sous-Boss': '🔴',
  Boss: '💀',
  HG: '👑',
};

export const ACTION_COLORS: Record<ActionType, string> = {
  Braquage: '#ef4444',
  Deal: '#22c55e',
  Mission: '#3b82f6',
  Garde: '#f59e0b',
  Autre: '#6b7280',
};

export function canManageUsers(grade: Grade): boolean {
  return grade === 'HG';
}

export function canValidateActions(grade: Grade): boolean {
  return ['Boss', 'Sous-Boss', 'HG'].includes(grade);
}

export function canViewAllActions(grade: Grade): boolean {
  return ['Lieutenant', 'Sous-Boss', 'Boss', 'HG'].includes(grade);
}

export function canViewLogs(grade: Grade): boolean {
  return ['Sous-Boss', 'Boss', 'HG'].includes(grade);
}

export function canDeleteLogs(grade: Grade): boolean {
  return grade === 'HG';
}

export function getGradeLevel(grade: Grade): number {
  return GRADE_ORDER.indexOf(grade);
}
