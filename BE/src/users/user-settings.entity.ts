import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { Lesson } from '../content/lesson.entity.js';
import { User } from './user.entity.js';

/** A user's settings. Created with the account; read and changed from phase 1c. */
@Entity('user_settings')
export class UserSettings {
  @PrimaryColumn({ name: 'user_id', unsigned: true })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;

  /** Seconds per question, 0 for no limit. */
  @Column({
    name: 'time_limit_sec',
    type: 'tinyint',
    unsigned: true,
    default: 0,
  })
  timeLimitSec: number;

  /** `hira`, `kata` or `vocab`. */
  @Column({ name: 'last_section', type: 'varchar', length: 16, nullable: true })
  lastSection: string | null;

  @Column({
    name: 'last_lesson_id',
    type: 'int',
    unsigned: true,
    nullable: true,
  })
  lastLessonId: number | null;

  @ManyToOne(() => Lesson, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'last_lesson_id' })
  lastLesson: Relation<Lesson> | null;

  @Column({ name: 'door_animation', default: true })
  doorAnimation: boolean;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
