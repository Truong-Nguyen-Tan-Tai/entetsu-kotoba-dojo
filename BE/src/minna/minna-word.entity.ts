import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  type Relation,
} from 'typeorm';
import { MinnaLesson } from './minna-lesson.entity.js';

@Entity('minna_words')
@Index(['lessonNo', 'position'], { unique: true })
export class MinnaWord {
  /**
   * Stable id, assigned by hand (not auto-increment). The frontend keys saved progress by it,
   * so never reuse or renumber an id. A new word gets the highest id + 1.
   */
  @PrimaryColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'smallint', unsigned: true })
  lessonNo: number;

  @ManyToOne(() => MinnaLesson, (lesson) => lesson.words, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'lessonNo' })
  lesson: Relation<MinnaLesson>;

  /** Order of the word within its lesson. */
  @Column({ type: 'smallint', unsigned: true })
  position: number;

  /** Japanese with furigana markup: `{漢字|かな}`. */
  @Column({ length: 255 })
  markup: string;

  @Column({ length: 255 })
  romaji: string;

  /** Vietnamese meaning. */
  @Column({ length: 500 })
  meaning: string;

  @Column({ type: 'tinyint', unsigned: true })
  groupIndex: number;
}
