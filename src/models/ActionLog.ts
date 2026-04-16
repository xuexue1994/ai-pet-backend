import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './User';
import { Pet } from './Pet';

@Entity('action_logs')
export class ActionLog {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index('idx_action_logs_user_id')
  @Column({ type: 'int' })
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'int' })
  petId!: number;

  @ManyToOne(() => Pet, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'petId' })
  pet!: Pet;

  @Column({ type: 'varchar', length: 50 })
  action!: string;

  @Column({ type: 'int', default: 0 })
  reward!: number;

  @Column({ type: 'int', default: 0 })
  expense!: number;

  @Index('idx_action_logs_created_at')
  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt!: Date;
}
