import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './User';

export type PetType = 'cat' | 'dog' | 'rabbit' | 'bird' | 'reptile' | 'fish';
export type PetMood = 'happy' | 'sad' | 'sleepy' | 'sick';
export type PetStage = 1 | 2 | 3;

@Entity('pets')
export class Pet {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index('idx_pets_user_id')
  @Column({ type: 'int', unique: true })
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'varchar', length: 50, default: '小萌宠' })
  name!: string;

  @Index('idx_pets_type')
  @Column({ type: 'varchar', length: 20 })
  type!: PetType;

  @Column({ type: 'varchar', length: 20 })
  variantId!: string;

  @Column({ type: 'int', default: 1 })
  stage!: PetStage;

  @Column({ type: 'int', default: 1 })
  @Index('idx_pets_level')
  level!: number;

  @Column({ type: 'int', default: 80 })
  hunger!: number;

  @Column({ type: 'int', default: 100 })
  energy!: number;

  @Column({ type: 'int', default: 100 })
  cleanliness!: number;

  @Column({ type: 'int', default: 0 })
  intimacy!: number;

  @Column({ type: 'int', default: 100 })
  health!: number;

  @Column({ type: 'varchar', length: 20, default: 'happy' })
  mood!: PetMood;

  @Column({ type: 'int', default: 0 })
  experience!: number;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt!: Date;
}
