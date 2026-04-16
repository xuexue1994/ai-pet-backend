import { AppDataSource } from '../db';
import { User } from '../models/User';
import { FindOptionsWhere, Like } from 'typeorm';

export class UserRepository {
  private repo = AppDataSource.getRepository(User);

  async findByTelegramId(telegramId: number): Promise<User | null> {
    return this.repo.findOne({ 
      where: { telegramId: telegramId as any },
      relations: ['pet'] 
    });
  }

  async findById(id: number): Promise<User | null> {
    return this.repo.findOne({ 
      where: { id },
      relations: ['pet'] 
    });
  }

  async create(data: { telegramId: number; displayName: string }): Promise<User> {
    const user = this.repo.create({
      telegramId: data.telegramId,
      displayName: data.displayName,
      level: 1,
      experience: 0,
      isPremium: false,
    });
    return this.repo.save(user);
  }

  async update(id: number, data: Partial<User>): Promise<User | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async addExperience(id: number, exp: number): Promise<{ levelUp: boolean; newLevel: number }> {
    const user = await this.findById(id);
    if (!user) return { levelUp: false, newLevel: 1 };

    let newExp = user.experience + exp;
    let newLevel = user.level;
    
    // 升级公式: (level + 1) * 100
    while (newExp >= (newLevel + 1) * 100) {
      newExp -= (newLevel + 1) * 100;
      newLevel++;
    }

    if (newLevel !== user.level) {
      await this.repo.update(id, { level: newLevel, experience: newExp });
      return { levelUp: true, newLevel };
    }

    await this.repo.update(id, { experience: newExp });
    return { levelUp: false, newLevel };
  }

  async setPremium(id: number, expiresAt: Date): Promise<void> {
    await this.repo.update(id, { 
      isPremium: true, 
      vipExpiresAt: expiresAt 
    });
  }

  async checkPremiumExpired(): Promise<User[]> {
    return this.repo.find({
      where: { 
        isPremium: true,
        vipExpiresAt: new Date()
      }
    });
  }

  async getTopUsers(limit: number = 20): Promise<User[]> {
    return this.repo.find({
      order: { level: 'DESC', experience: 'DESC' },
      take: limit,
    });
  }

  async count(): Promise<number> {
    return this.repo.count();
  }
}

export const userRepository = new UserRepository();
