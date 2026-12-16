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
import { Lesson } from './lesson.entity.js';
import { Word } from './word.entity.js';

/** A themed group of words within a lesson ("Nghề nghiệp", "Quốc gia"…). */
@Entity('lesson_groups')
@Index(['lessonId', 'position'], { unique: true })
export class LessonGroup {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ name: 'lesson_id', unsigned: true })
  lessonId: number;

  @ManyToOne(() => Lesson, (lesson) => lesson.groups, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Relation<Lesson>;

  /** Order within the lesson, from 0. */
  @Column({ type: 'tinyint', unsigned: true })
  position: number;

  @Column({ length: 200 })
  name: string;

  @OneToMany(() => Word, (word) => word.group)
  words: Relation<Word[]>;
}
