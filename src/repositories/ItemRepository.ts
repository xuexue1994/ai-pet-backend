import { AppDataSource } from '../db';
import { UserItem } from '../models/UserItem';

export class ItemRepository {
  private repo = AppDataSource.getRepository(UserItem);

  async findByUserId(userId: number): Promise<UserItem[]> {
    return this.repo.find({ where: { userId } });
  }

  async findItem(userId: number, itemKey: string): Promise<UserItem | null> {
    return this.repo.findOne({ where: { userId, itemKey } });
  }

  async addItem(userId: number, itemKey: string, quantity: number = 1): Promise<UserItem> {
    let item = await this.findItem(userId, itemKey);
    if (item) {
      item.quantity += quantity;
      return this.repo.save(item);
    }
    item = this.repo.create({ userId, itemKey, quantity });
    return this.repo.save(item);
  }

  async removeItem(userId: number, itemKey: string, quantity: number = 1): Promise<boolean> {
    const item = await this.findItem(userId, itemKey);
    if (!item || item.quantity < quantity) return false;
    
    item.quantity -= quantity;
    if (item.quantity <= 0) {
      await this.repo.remove(item);
    } else {
      await this.repo.save(item);
    }
    return true;
  }

  async useItem(userId: number, itemKey: string): Promise<{ success: boolean; effect: any }> {
    const item = await this.findItem(userId, itemKey);
    if (!item || item.quantity < 1) {
      return { success: false, effect: null };
    }

    // 物品效果定义
    const effects: Record<string, any> = {
      premium_food: { hunger: +30, health: +10 },
      medicine: { health: +50 },
      vitamin: { energy: +20 },
      toy_ball: { intimacy: +5, exp: +5 },
      premium_toy: { intimacy: +15, exp: +15 },
      bath_soap: { cleanliness: +50 },
    };

    const effect = effects[itemKey] || {};
    await this.removeItem(userId, itemKey, 1);
    
    return { success: true, effect };
  }
}

export const itemRepository = new ItemRepository();
