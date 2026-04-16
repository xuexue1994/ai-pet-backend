import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { User } from './User';

@Entity('user_tasks')
@Unique(['userId', 'taskKey'])
export class UserTask {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'varchar', length: 50 })
  taskKey!: string;

  @Column({ type: 'int', default: 0 })
  progress!: number;

  @Column({ type: 'int', default: 1 })
  target!: number;

  @Column({ type: 'boolean', default: false })
  claimed!: boolean;

  @Column({ type: 'timestamp with time zone', nullable: true })
  claimedAt!: Date | null;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt!: Date;
}
