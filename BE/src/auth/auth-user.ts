import { contentEditOpen } from '../config/flags.js';
import type { Employee } from '../users/employee.entity.js';
import type { LeaderboardName, Role, User } from '../users/user.entity.js';

/** The signed-in user, as `@CurrentUser()` gives it and the API returns it (`user` in docs/spec/02-api.md). */
export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  greetingName: string;
  nickname: string | null;
  level: string;
  leaderboardName: LeaderboardName;
  role: Role;
  /** May use the content editor: an admin, or anyone while `CONTENT_EDIT_OPEN=1`. */
  canEdit: boolean;
  localImported: boolean;
}

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
    /** `AuthSessionStore.getSession()` reads the user with the session; null when the employee is inactive. */
    sessionExtra: { user: AuthUser | null };
  }
}

export function toAuthUser(user: User, employee: Employee): AuthUser {
  return {
    id: user.id,
    username: user.username,
    fullName: employee.fullName,
    greetingName: employee.greetingName,
    nickname: user.nickname,
    level: employee.level,
    leaderboardName: user.leaderboardName,
    role: user.role,
    canEdit: user.role === 'admin' || contentEditOpen(),
    localImported: user.localImportedAt !== null,
  };
}
