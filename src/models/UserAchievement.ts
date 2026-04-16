import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { User } from './User';

@Entity('user_achievements')
@Unique(['userId', 'achievementKey'])
export class UserAchievement {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'varchar', length: 50 })
  achievementKey!: string;

  @Column({ type: 'boolean', default: false })
  claimed!: boolean;

  @Column({ type: 'timestamp with time zone', nullable: true })
  claimedAt!: Date | null;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  achievedAt!: Date;
}
