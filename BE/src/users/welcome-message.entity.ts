import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** A default welcome for a level (`*`: any level). Seeded from seed/welcome-messages.json. */
@Entity('welcome_messages')
export class WelcomeMessage {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Index()
  @Column({ length: 16 })
  level: string;

  /** May contain `{name}`, replaced by the employee's greeting name. */
  @Column({ length: 500 })
  message: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
