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
    localImported: user.localImportedAt !== null,
  };
}
