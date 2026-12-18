import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Pattern } from './pattern.entity.js';

/** An example sentence of a pattern, written by the owner (spec 07, "Bản quyền"). */
@Entity('pattern_examples')
export class PatternExample {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ name: 'pattern_id', unsigned: true })
  patternId: number;

  @ManyToOne(() => Pattern, (p) => p.examples, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pattern_id' })
  pattern: Relation<Pattern>;

  @Column({ type: 'smallint', unsigned: true })
  position: number;

  /** Kana, words separated by spaces: `わたしは がくせいです`. */
  @Column({ length: 300 })
  jp: string;

  /** Made from `jp`. */
  @Column({ length: 300 })
  romaji: string;

  @Column({ length: 300 })
  vi: string;
}
