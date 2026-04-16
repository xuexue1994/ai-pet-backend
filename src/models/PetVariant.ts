import 'reflect-metadata';
import { Entity, PrimaryColumn, Column } from 'typeorm';

export type PetQuality = 'common' | 'rare' | 'legendary';

@Entity('pet_variants')
export class PetVariant {
  @PrimaryColumn({ type: 'varchar', length: 20 })
  id!: string;

  @Column({ type: 'varchar', length: 20 })
  type!: string;

  @Column({ type: 'varchar', length: 50 })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  quality!: PetQuality;

  @Column({ type: 'int', default: 1 })
  unlockLevel!: number;

  @Column({ type: 'int', default: 0 })
  unlockIntimacy!: number;

  @Column({ type: 'int', default: 80 })
  statsHunger!: number;

  @Column({ type: 'int', default: 80 })
  statsEnergy!: number;

  @Column({ type: 'int', default: 80 })
  statsCleanliness!: number;
}
