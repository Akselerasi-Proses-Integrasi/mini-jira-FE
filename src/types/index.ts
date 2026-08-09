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
