import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import type { AuthUser } from './auth-user.js';

/** Signs requests in by the session cookie. The user comes with the session (`AuthSessionStore.getSession`). */
@Injectable()
export class SessionAuth extends SessionCookieProvider<AuthUser> {
  constructor(registry: AuthenticationRegistry) {
    super();
    registry.registerProvider(this);
  }

  /** Null (inactive employee, deleted user) ends the session. */
  protected validate(session: SessionRecord): AuthUser | null {
    return session.extra?.user ?? null;
  }
}
