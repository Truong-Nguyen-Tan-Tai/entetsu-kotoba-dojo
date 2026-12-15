import {
  Column,
  Entity,
  OneToMany,
  PrimaryColumn,
  type Relation,
} from 'typeorm';
import { MinnaWord } from './minna-word.entity.js';

/** One lesson of Minna no Nihongo (2nd edition), with Vietnamese meanings. */
@Entity('minna_lessons')
export class MinnaLesson {
  /** Lesson number in the textbook. */
  @PrimaryColumn({ type: 'smallint', unsigned: true })
  no: number;

  @Column({ length: 200 })
  title: string;

  /** Group names. A word's `groupIndex` points into this list. */
  @Column({ type: 'simple-json' })
  groups: string[];

  @OneToMany(() => MinnaWord, (word) => word.lesson)
  words: Relation<MinnaWord[]>;
}
