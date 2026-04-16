import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, Index } from 'typeorm';
import { Pet } from './Pet';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index('idx_users_telegram_id')
  @Column({ type: 'bigint', unique: true })
  telegramId!: number;

  @Column({ type: 'varchar', length: 100, default: '匿名用户' })
  displayName!: string;

  @Column({ type: 'int', default: 1 })
  @Index('idx_users_level')
  level!: number;

  @Column({ type: 'int', default: 0 })
  experience!: number;

  @Column({ type: 'boolean', default: false })
  isPremium!: boolean;

  @Column({ type: 'timestamp with time zone', nullable: true })
  vipExpiresAt!: Date | null;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt!: Date;

  @OneToOne(() => Pet, { onDelete: 'CASCADE' })
  @JoinColumn()
  pet!: Pet;
}
