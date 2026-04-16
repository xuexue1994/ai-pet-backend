import 'reflect-metadata';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Pet } from './Pet';

export type MemoryType = 'photo' | 'chat' | 'interaction';

@Entity('pet_memories')
export class PetMemory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index('idx_pet_memories_pet_id')
  @Column({ type: 'int' })
  petId!: number;

  @ManyToOne(() => Pet, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'petId' })
  pet!: Pet;

  @Column({ type: 'varchar', length: 20 })
  memoryType!: MemoryType;

  @Column({ type: 'varchar', length: 100 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  imageKey!: string | null;

  @Column({ type: 'text', nullable: true })
  chatPreview!: string | null;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt!: Date;
}
