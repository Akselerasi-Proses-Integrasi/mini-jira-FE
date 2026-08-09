import type { UserRole } from '../types';

export type Action =
  | 'MANAGE_PROJECT' // close project, reopen, edit settings (Owner only)
  | 'MANAGE_MEMBERS' // invite, remove, set team leader (Owner, Team Leader)
  | 'CREATE_SPRINT'
  | 'EDIT_SPRINT'
  | 'CREATE_TASK'
  | 'EDIT_TASK'
  | 'APPROVE_TASK' // Wait approval -> Done
  | 'REOPEN_TASK'; // Done -> In progress

export function hasPermission(
  role: UserRole | undefined,
  action: Action,
  approvalMode: 'default' | 'restricted' = 'default'
): boolean {
  // If user is not part of project, no access
  if (!role) return false;

  switch (action) {
    case 'MANAGE_PROJECT':
      return role === 'owner';
    case 'MANAGE_MEMBERS':
    case 'CREATE_SPRINT':
    case 'EDIT_SPRINT':
    case 'REOPEN_TASK':
      return role === 'owner' || role === 'team_leader';
    case 'CREATE_TASK':
    case 'EDIT_TASK':
      return true; // All roles can create/edit task details
    case 'APPROVE_TASK':
      if (approvalMode === 'restricted') {
        return role === 'owner' || role === 'team_leader';
      }
      return true; // default mode allows anyone to approve
    default:
      return false;
  }
}
