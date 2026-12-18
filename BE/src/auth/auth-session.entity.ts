import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  type Relation,
} from 'typeorm';
import { User } from '../users/user.entity.js';

/** A signed-in browser. Written and read only through `AuthSessionStore`. */
@Entity('auth_sessions')
export class AuthSession {
  /** SHA-256 (hex) of the cookie token. The token itself is never stored. */
  @PrimaryColumn({ type: 'char', length: 64 })
  id: string;

  @Index()
  @Column({ name: 'user_id', unsigned: true })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;

  @Column({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  /** Last request, for the idle timeout. */
  @Column({ name: 'last_active_at', type: 'datetime' })
  lastActiveAt: Date;

  /** Absolute expiry: activity never extends a session past it. */
  @Index()
  @Column({ name: 'expires_at', type: 'datetime' })
  expiresAt: Date;

  @Column({ name: 'user_agent', type: 'varchar', length: 255, nullable: true })
  userAgent: string | null;
}
