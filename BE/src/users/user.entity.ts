import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Employee } from './employee.entity.js';

export type LeaderboardName = 'full_name' | 'nickname' | 'hidden';
export type Role = 'learner' | 'admin';

/** An account. Each employee has at most one. */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ name: 'employee_id', unsigned: true, unique: true })
  employeeId: number;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'employee_id' })
  employee: Relation<Employee>;

  /** Lower case, 1–50 characters. */
  @Column({ length: 50, unique: true })
  username: string;

  /** scrypt, encoded by `PasswordHasher` (`$scrypt$ln=…`). Never leaves the auth service. */
  @Column({ name: 'password_hash', length: 255, select: false })
  passwordHash: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  nickname: string | null;

  @Column({
    name: 'leaderboard_name',
    type: 'enum',
    enum: ['full_name', 'nickname', 'hidden'],
    default: 'full_name',
  })
  leaderboardName: LeaderboardName;

  @Column({
    type: 'enum',
    enum: ['learner', 'admin'],
    default: 'learner',
  })
  role: Role;

  /** When this browser's old localStorage progress was imported (phase 1c). */
  @Column({ name: 'local_imported_at', type: 'datetime', nullable: true })
  localImportedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'last_login_at', type: 'datetime', nullable: true })
  lastLoginAt: Date | null;
}
