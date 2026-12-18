import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, type Repository } from 'typeorm';
import { AuthSession } from './auth-session.entity.js';
import { toAuthUser } from './auth-user.js';

/**
 * Keeps `@nestjs/authentication`'s sessions in `auth_sessions`, so they survive a restart.
 * Each method follows the rule written on `SessionStore`.
 */
@Injectable()
export class AuthSessionStore implements SessionStore {
  constructor(
    @InjectRepository(AuthSession)
    private readonly sessions: Repository<AuthSession>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  /** The session with its user, read in one query, so a request costs one read. */
  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.sessions.findOne({
      where: { id },
      relations: { user: { employee: true } },
    });
    if (!row) return undefined;
    const { employee } = row.user;
    return {
      ...toRecord(row),
      // An employee marked inactive is signed out at their next request.
      extra: {
        user: employee.isActive ? toAuthUser(row.user, employee) : null,
      },
    };
  }

  /** Also deletes the user's expired sessions: the table stays small without a cron job. */
  async createSession(record: SessionRecord): Promise<void> {
    const userId = Number(record.userId);
    await this.sessions.delete({
      userId,
      expiresAt: LessThan(record.createdAt),
    });
    const userAgent = record.metadata?.userAgent;
    await this.sessions.insert({
      id: record.id,
      userId,
      createdAt: record.createdAt,
      lastActiveAt: record.lastActiveAt,
      expiresAt: record.expiresAt,
      userAgent: typeof userAgent === 'string' ? userAgent.slice(0, 255) : null,
    });
  }

  /** One conditional write: never brings back a session deleted meanwhile, and only moves forward. */
  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.sessions.update(
      { id, lastActiveAt: LessThan(lastActiveAt) },
      { lastActiveAt },
    );
  }

  async deleteSession(id: string): Promise<boolean> {
    const result = await this.sessions.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.sessions.findBy({ userId: Number(userId) });
    return rows.map(toRecord);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.sessions.delete({ userId: Number(userId) });
  }
}

function toRecord(row: AuthSession): SessionRecord {
  return {
    id: row.id,
    userId: String(row.userId),
    createdAt: row.createdAt,
    lastActiveAt: row.lastActiveAt,
    expiresAt: row.expiresAt,
    // Optional fields are left out rather than null (SessionStore's rule).
    ...(row.userAgent !== null && { metadata: { userAgent: row.userAgent } }),
  };
}
