import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { User } from './User';

@Entity('user_balance')
export class UserBalance {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int', unique: true })
  userId!: number;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'int', default: 100 })
  paws!: number;

  @Column({ type: 'int', default: 0 })
  hyacinth!: number;

  @Column({ type: 'int', default: 0 })
  totalSpent!: number;

  @Column({ type: 'timestamp with time zone', default: () => 'NOW()' })
  updatedAt!: Date;
}
