import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../users/user.entity.js';
import { Lesson } from './lesson.entity.js';
import { PatternExample } from './pattern-example.entity.js';

/** A sentence pattern of a lesson (docs/spec/07-content-editor.md, 7c): `N1 は N2 です`. */
@Entity('patterns')
@Index(['lessonId', 'position'], { unique: true })
export class Pattern {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ name: 'lesson_id', unsigned: true })
  lessonId: number;

  @ManyToOne(() => Lesson)
  @JoinColumn({ name: 'lesson_id' })
  lesson: Relation<Lesson>;

  /** Order within the lesson, from 0. */
  @Column({ type: 'smallint', unsigned: true })
  position: number;

  /** Kana and placeholders such as N1, V, A: `N1 は N2 です`. */
  @Column({ length: 200 })
  structure: string;

  /** What it means and how it is used, in Vietnamese. */
  @Column({ length: 1000 })
  meaning: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note: string | null;

  /** Hidden instead of deleted (C5). */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @OneToMany(() => PatternExample, (e) => e.pattern)
  examples: Relation<PatternExample[]>;

  @Column({ name: 'updated_at', type: 'datetime', nullable: true })
  updatedAt: Date | null;

  @Column({ name: 'updated_by', type: 'int', unsigned: true, nullable: true })
  updatedBy: number | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'updated_by' })
  updater: Relation<User> | null;
}
