import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Lesson } from './lesson.entity.js';

/** One edition of the app: `ja-vi` teaches Japanese with a Vietnamese UI. */
@Entity('courses')
export class Course {
  @PrimaryGeneratedColumn({ type: 'smallint', unsigned: true })
  id: number;

  @Column({ length: 16, unique: true })
  code: string;

  @Column({ length: 100 })
  name: string;

  /** Language being learned. */
  @Column({ name: 'target_lang', type: 'char', length: 2 })
  targetLang: string;

  /** Language of the UI and of word meanings. */
  @Column({ name: 'ui_lang', type: 'char', length: 2 })
  uiLang: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @OneToMany(() => Lesson, (lesson) => lesson.course)
  lessons: Relation<Lesson[]>;
}
