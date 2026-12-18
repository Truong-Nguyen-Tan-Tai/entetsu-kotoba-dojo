import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * A person in the company, entered by hand (`npm run seed:employees`). Signing up needs
 * a matching name here (docs/spec/01-data-model.md). The list is never committed to git.
 */
@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  /** As written, with Vietnamese diacritics: `Nguyễn Tấn Tài`. */
  @Column({ name: 'full_name', length: 100 })
  fullName: string;

  /** `nameKey(fullName)`: what a typed name is matched against. */
  @Column({ name: 'name_key', length: 100, unique: true })
  nameKey: string;

  /** How greetings address the person: `anh Tài`. */
  @Column({ name: 'greeting_name', length: 50 })
  greetingName: string;

  /** JLPT level being studied: `N5`, `N4`… Picks the default welcome message. */
  @Column({ length: 16 })
  level: string;

  /** A welcome written for this person, may contain `{name}`. Null: one of the level's messages. */
  @Column({
    name: 'welcome_message',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  welcomeMessage: string | null;

  /** Inactive people can neither sign up nor sign in. */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
