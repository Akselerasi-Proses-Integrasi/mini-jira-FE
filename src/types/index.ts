// ==========================================
// Mini Jira — Type Definitions
// ==========================================

export type ProjectStatus = 'active' | 'closed';
export type ApprovalMode = 'default' | 'restricted';
export type UserRole = 'owner' | 'team_leader' | 'member';
export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'waiting_approval' | 'done';
export type SprintStatus = 'planning' | 'active' | 'completed';
export type SprintBoardStatus = 'todo' | 'in_progress' | 'blocked' | 'waiting_approval' | 'done';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface ProjectMember {
  user: User;
  role: UserRole;
  joinedAt: string;
}

export interface ExternalLink {
  id: string;
  label: string;
  url: string;
  type: 'github' | 'figma' | 'sheets' | 'other';
}

export interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  status: ProjectStatus;
  approvalMode: ApprovalMode;
  hasTeamLeader: boolean;
  startDate: string;
  endDate: string;
  members: ProjectMember[];
  externalLinks: ExternalLink[];
  createdAt: string;
}

export interface SprintAttachment {
  id: string;
  name: string;
  size: string;
  type?: 'pdf' | 'doc' | 'other';
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  goal?: string;
  status: SprintStatus;
  boardStatus?: SprintBoardStatus; // Position in 5-column kanban board
  startDate: string;
  endDate: string;
  tasks: Task[];
  assignedMemberIds?: string[]; // Added for system flow
  notesUrl?: string;
  attachments?: SprintAttachment[];
}

export interface Task {
  id: string;
  sprintId: string;
  projectId: string;
  code: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category?: 'DESIGN' | 'FRONTEND' | 'BACKEND' | 'OPS';
  creatorTeam?: string;
  haltedReason?: string;
  assignee?: User;
  reporter: User;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  author: User;
  content: string;
  imageUrl?: string;
  hyperlink?: string;
  createdAt: string;
  timeString?: string;
}

// Status label maps
export const taskStatusLabels: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  waiting_approval: 'Waiting Approval',
  done: 'Done',
};

export const taskStatusColors: Record<TaskStatus, string> = {
  todo: '#6b7280',
  in_progress: '#3b82f6',
  blocked: '#ef4444',
  waiting_approval: '#f59e0b',
  done: '#22c55e',
};

export const projectStatusLabels: Record<ProjectStatus, string> = {
  active: 'Aktif',
  closed: 'Tutup',
};

export const roleLabels: Record<UserRole, string> = {
  owner: 'Project Owner',
  team_leader: 'Team Leader',
  member: 'Member',
};

// ==========================================
// Task Status Transition Matrix (FR-STM-05)
// ==========================================

/**
 * Defines which status transitions are allowed for tasks.
 * - todo             → in_progress
 * - in_progress      → todo, blocked, waiting_approval
 * - blocked          → in_progress
 * - waiting_approval → in_progress (reject, FR-STM-06), done (approve)
 * - done             → in_progress (reopen, FR-STM-07 — RBAC deferred)
 */
export const ALLOWED_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  todo:             ['in_progress'],
  in_progress:      ['todo', 'blocked', 'waiting_approval'],
  blocked:          ['in_progress'],
  waiting_approval: ['in_progress', 'done'],
  done:             ['in_progress'],
};

/** Check if a task status transition is valid per the matrix. */
export function isTransitionAllowed(from: TaskStatus, to: TaskStatus): boolean {
  if (from === to) return false;
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

/** Human-readable label for a specific transition. */
export function getTransitionLabel(from: TaskStatus, to: TaskStatus): string {
  const labels: Record<string, string> = {
    'todo->in_progress':             'Mulai Kerjakan',
    'in_progress->todo':             'Kembalikan ke To Do',
    'in_progress->blocked':          'Tandai Terblokir',
    'in_progress->waiting_approval': 'Ajukan Approval',
    'blocked->in_progress':          'Buka Blokir',
    'waiting_approval->in_progress': 'Tolak / Kembalikan',
    'waiting_approval->done':        'Setujui & Selesai',
    'done->in_progress':             'Buka Kembali (Reopen)',
  };
  return labels[`${from}->${to}`] ?? `${taskStatusLabels[from]} → ${taskStatusLabels[to]}`;
}

/** Human-readable reason why a transition is NOT allowed. */
export function getTransitionBlockedReason(from: TaskStatus, to: TaskStatus): string {
  const allowed = ALLOWED_TRANSITIONS[from] ?? [];
  const allowedLabels = allowed.map((s) => taskStatusLabels[s]).join(', ');
  return `Task berstatus "${taskStatusLabels[from]}" hanya dapat dipindahkan ke: ${allowedLabels || '(tidak ada transisi)'}`;
}
