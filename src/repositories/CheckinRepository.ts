import { AppDataSource } from '../db';
import { CheckinRecord } from '../models/CheckinRecord';

export class CheckinRepository {
  private repo = AppDataSource.getRepository(CheckinRecord);

  async findByUserId(userId: number): Promise<CheckinRecord[]> {
    return this.repo.find({ 
      where: { userId },
      order: { checkinDate: 'DESC' },
      take: 30,
    });
  }

  async hasCheckedInToday(userId: number): Promise<boolean> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const record = await this.repo.findOne({
      where: { 
        userId,
        checkinDate: today,
      }
    });
    return !!record;
  }

  async getConsecutiveDays(userId: number): Promise<number> {
    const records = await this.repo.find({
      where: { userId },
      order: { checkinDate: 'DESC' },
      take: 7,
    });

    if (records.length === 0) return 0;

    let consecutive = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      
      const record = records.find(r => r.checkinDate.toISOString().split('T')[0] === dateStr);
      if (record) {
        consecutive = record.consecutiveDays;
        break;
      }
    }
    return consecutive;
  }

  async checkin(userId: number): Promise<{ success: boolean; consecutiveDays: number; reward: number }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await this.hasCheckedInToday(userId);
    if (existing) {
      return { success: false, consecutiveDays: 0, reward: 0 };
    }

    const lastRecord = await this.repo.findOne({
      where: { userId },
      order: { checkinDate: 'DESC' },
    });

    let consecutiveDays = 1;
    if (lastRecord) {
      const lastDate = new Date(lastRecord.checkinDate);
      lastDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        consecutiveDays = lastRecord.consecutiveDays + 1;
      }
    }

    const record = this.repo.create({
      userId,
      checkinDate: today,
      consecutiveDays,
    });
    await this.repo.save(record);

    // 奖励: 第1-7天 [10, 15, 20, 25, 30, 40, 50]
    const rewards = [10, 15, 20, 25, 30, 40, 50];
    const reward = rewards[Math.min(consecutiveDays - 1, 6)] || 10;

    return { success: true, consecutiveDays, reward };
  }

  async makeup(userId: number, date: Date): Promise<{ success: boolean; reward: number }> {
    date.setHours(0, 0, 0, 0);
    
    const existing = await this.repo.findOne({
      where: { 
        userId,
        checkinDate: date,
      }
    });

    if (existing) {
      return { success: false, reward: 0 };
    }

    // 补签消耗20爪爪
    const record = this.repo.create({
      userId,
      checkinDate: date,
      consecutiveDays: 1,
    });
    await this.repo.save(record);

    return { success: true, reward: 10 };
  }
}

export const checkinRepository = new CheckinRepository();
