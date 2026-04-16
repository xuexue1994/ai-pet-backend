import { AppDataSource } from '../db';
import { UserBalance } from '../models/UserBalance';

export class BalanceRepository {
  private repo = AppDataSource.getRepository(UserBalance);

  async findByUserId(userId: number): Promise<UserBalance | null> {
    return this.repo.findOne({ where: { userId } });
  }

  async create(userId: number, initialPaws: number = 100): Promise<UserBalance> {
    const balance = this.repo.create({
      userId,
      paws: initialPaws,
      hyacinth: 0,
      totalSpent: 0,
    });
    return this.repo.save(balance);
  }

  async addPaws(userId: number, amount: number): Promise<UserBalance | null> {
    await this.repo.increment({ userId }, 'paws', amount);
    return this.findByUserId(userId);
  }

  async subtractPaws(userId: number, amount: number): Promise<{ success: boolean; balance: UserBalance | null }> {
    const balance = await this.findByUserId(userId);
    if (!balance || balance.paws < amount) {
      return { success: false, balance: null };
    }
    await this.repo.decrement({ userId }, 'paws', amount);
    return { success: true, balance: await this.findByUserId(userId) };
  }

  async addHyacinth(userId: number, amount: number): Promise<UserBalance | null> {
    await this.repo.increment({ userId }, 'hyacinth', amount);
    return this.findByUserId(userId);
  }

  async exchange(userId: number, from: 'paws' | 'hyacinth', to: 'paws' | 'hyacinth', amount: number): Promise<boolean> {
    const balance = await this.findByUserId(userId);
    if (!balance) return false;

    // 汇率: 1 风信子 = 10 爪爪
    const rate = 10;
    
    if (from === 'paws' && to === 'hyacinth') {
      if (balance.paws < amount) return false;
      await this.repo.decrement({ userId }, 'paws', amount);
      await this.repo.increment({ userId }, 'hyacinth', Math.floor(amount / rate));
    } else if (from === 'hyacinth' && to === 'paws') {
      if (balance.hyacinth < amount) return false;
      await this.repo.decrement({ userId }, 'hyacinth', amount);
      await this.repo.increment({ userId }, 'paws', amount * rate);
    }
    return true;
  }

  async getTopPaws(limit: number = 20): Promise<UserBalance[]> {
    return this.repo.find({
      order: { paws: 'DESC' },
      take: limit,
    });
  }

  async recordSpend(userId: number, amount: number): Promise<void> {
    await this.repo.increment({ userId }, 'totalSpent', amount);
  }
}

export const balanceRepository = new BalanceRepository();
