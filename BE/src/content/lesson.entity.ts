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
import { Course } from './course.entity.js';
import { LessonGroup } from './lesson-group.entity.js';
import { Word } from './word.entity.js';

export type LessonKind = 'lesson' | 'topic';
export type LessonStatus = 'draft' | 'published';

/** One lesson of a course's textbook, or a topic such as "Số đếm" (kind 'topic', no from 100). */
@Entity('lessons')
@Index(['courseId', 'no'], { unique: true })
export class Lesson {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ name: 'course_id', type: 'smallint', unsigned: true })
  courseId: number;

  @ManyToOne(() => Course, (course) => course.lessons)
  @JoinColumn({ name: 'course_id' })
  course: Relation<Course>;

  /** Lesson number in the textbook. */
  @Column({ type: 'smallint', unsigned: true })
  no: number;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'enum', enum: ['lesson', 'topic'], default: 'lesson' })
  kind: LessonKind;

  /** A draft is seen only in the editor; learners see published lessons. */
  @Column({ type: 'enum', enum: ['draft', 'published'], default: 'published' })
  status: LessonStatus;

  @OneToMany(() => LessonGroup, (group) => group.lesson)
  groups: Relation<LessonGroup[]>;

  @OneToMany(() => Word, (word) => word.lesson)
  words: Relation<Word[]>;
}
