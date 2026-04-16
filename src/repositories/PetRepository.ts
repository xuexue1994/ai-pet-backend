import { AppDataSource } from '../db';
import { Pet, PetMood, PetStage } from '../models/Pet';
import { PetVariant } from '../models/PetVariant';

export class PetRepository {
  private repo = AppDataSource.getRepository(Pet);
  private variantRepo = AppDataSource.getRepository(PetVariant);

  async findByUserId(userId: number): Promise<Pet | null> {
    return this.repo.findOne({ where: { userId } });
  }

  async findById(id: number): Promise<Pet | null> {
    return this.repo.findOne({ where: { id } });
  }

  async create(userId: number, type: string, variantId: string): Promise<Pet> {
    const variant = await this.variantRepo.findOne({ where: { id: variantId } });
    const baseStats = variant || { statsHunger: 80, statsEnergy: 80, statsCleanliness: 80 };

    const pet = this.repo.create({
      userId,
      name: variant?.name || '小萌宠',
      type: type as any,
      variantId,
      stage: 1,
      level: 1,
      hunger: baseStats.statsHunger,
      energy: baseStats.statsEnergy,
      cleanliness: baseStats.statsCleanliness,
      intimacy: 0,
      health: 100,
      mood: 'happy',
      experience: 0,
    });
    return this.repo.save(pet);
  }

  async update(id: number, data: Partial<Pet>): Promise<Pet | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async calculateMood(pet: Pet): Promise<PetMood> {
    if (pet.health < 30) return 'sick';
    if (pet.energy < 20) return 'sleepy';
    if (pet.intimacy < 30) return 'sad';
    return 'happy';
  }

  async performAction(
    petId: number, 
    action: string, 
    { cost, energyDelta, exp, intimacy }: { cost: number; energyDelta: number; exp: number; intimacy: number }
  ): Promise<Pet | null> {
    const pet = await this.findById(petId);
    if (!pet) return null;

    // 更新属性
    const updates: Partial<Pet> = {
      hunger: Math.max(0, Math.min(100, pet.hunger - 5)),
      energy: Math.max(0, Math.min(100, pet.energy + energyDelta)),
      cleanliness: Math.max(0, Math.min(100, pet.cleanliness - 2)),
      intimacy: Math.min(100, pet.intimacy + intimacy),
      experience: pet.experience + exp,
    };

    // 计算心情
    updates.mood = await this.calculateMood({ ...pet, ...updates } as Pet);

    // 检查升级
    let levelUp = false;
    let newLevel = pet.level;
    let newExp = updates.experience || 0;
    while (newExp >= (newLevel + 1) * 100) {
      newExp -= (newLevel + 1) * 100;
      newLevel++;
      levelUp = true;
    }
    updates.level = newLevel;
    updates.experience = newExp;

    await this.repo.update(petId, updates);
    return this.findById(petId);
  }

  async rename(petId: number, newName: string): Promise<Pet | null> {
    if (newName.length < 1 || newName.length > 20) return null;
    await this.repo.update(petId, { name: newName });
    return this.findById(petId);
  }

  async evolve(petId: number): Promise<{ success: boolean; fromStage: number; toStage: number; oldName: string; newName: string } | null> {
    const pet = await this.findById(petId);
    if (!pet) return null;

    // 进化条件: 1→2: Lv.5, 亲密度30 | 2→3: Lv.10, 亲密度60
    const requirements = {
      1: { level: 5, intimacy: 30 },
      2: { level: 10, intimacy: 60 },
    };

    const req = requirements[pet.stage as 1 | 2];
    if (!req || pet.level < req.level || pet.intimacy < req.intimacy) {
      return null;
    }

    const newStage = (pet.stage + 1) as PetStage;
    const variantId = `${pet.type}_00${newStage}`;
    const variant = await this.variantRepo.findOne({ where: { id: variantId } });

    await this.repo.update(petId, {
      stage: newStage,
      variantId: variant?.id || pet.variantId,
      name: variant?.name || pet.name,
    });

    return {
      success: true,
      fromStage: pet.stage,
      toStage: newStage,
      oldName: pet.name,
      newName: variant?.name || pet.name,
    };
  }

  async getVariants(type: string): Promise<PetVariant[]> {
    return this.variantRepo.find({ 
      where: { type },
      order: { unlockLevel: 'ASC', unlockIntimacy: 'ASC' }
    });
  }

  async getAllVariants(): Promise<PetVariant[]> {
    return this.variantRepo.find();
  }
}

export const petRepository = new PetRepository();
