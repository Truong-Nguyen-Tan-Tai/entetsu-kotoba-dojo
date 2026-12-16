import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  type Relation,
} from 'typeorm';
import { LessonGroup } from './lesson-group.entity.js';
import { Lesson } from './lesson.entity.js';

@Entity('words')
@Index(['lessonId', 'position'], { unique: true })
export class Word {
  /**
   * Stable id, assigned by hand (not auto-increment). Saved progress is keyed by it,
   * so never reuse or renumber an id. A new word gets the highest id + 1.
   */
  @PrimaryColumn({ unsigned: true })
  id: number;

  @Column({ name: 'lesson_id', unsigned: true })
  lessonId: number;

  @ManyToOne(() => Lesson, (lesson) => lesson.words, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Relation<Lesson>;

  @Column({ name: 'group_id', unsigned: true })
  groupId: number;

  @ManyToOne(() => LessonGroup, (group) => group.words)
  @JoinColumn({ name: 'group_id' })
  group: Relation<LessonGroup>;

  /** Order within the lesson. */
  @Column({ type: 'smallint', unsigned: true })
  position: number;

  /** The written word, with furigana markup `{漢字|かな}`. */
  @Column({ length: 255 })
  markup: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  romaji: string | null;

  /** Meaning, in the course's UI language. */
  @Column({ length: 500 })
  meaning: string;

  /** Recorded pronunciation, a fallback for text-to-speech. */
  @Column({ name: 'audio_url', type: 'varchar', length: 500, nullable: true })
  audioUrl: string | null;
}
