import { AppDataSource } from '../db';
import { UserTask } from '../models/UserTask';

export const TASK_DEFINITIONS = [
  { key: 'daily_feed_10', title: '喂养达人', description: '每日喂食10次', target: 10, reward: { paws: 20 } },
  { key: 'daily_play_5', title: '玩耍达人', description: '每日玩耍5次', target: 5, reward: { paws: 15 } },
  { key: 'daily_clean_3', title: '清洁达人', description: '每日清洁3次', target: 3, reward: { paws: 10 } },
  { key: 'daily_checkin', title: '每日签到', description: '每日签到', target: 1, reward: { paws: 5 } },
  { key: 'weekly_exp_500', title: '经验达人', description: '本周获得500经验', target: 500, reward: { paws: 50 } },
  { key: 'intimacy_100', title: '亲密无间', description: '亲密度达到100', target: 100, reward: { paws: 100 } },
  { key: 'level_5', title: '小有所成', description: '等级达到5', target: 5, reward: { paws: 50 } },
  { key: 'level_10', title: '养宠高手', description: '等级达到10', target: 10, reward: { paws: 100 } },
];

export class TaskRepository {
  private repo = AppDataSource.getRepository(UserTask);

  async findByUserId(userId: number): Promise<UserTask[]> {
    return this.repo.find({ where: { userId } });
  }

  async findTask(userId: number, taskKey: string): Promise<UserTask | null> {
    return this.repo.findOne({ where: { userId, taskKey } });
  }

  async updateProgress(userId: number, taskKey: string, progress: number): Promise<UserTask | null> {
    let task = await this.findTask(userId, taskKey);
    if (!task) {
      const def = TASK_DEFINITIONS.find(t => t.key === taskKey);
      task = this.repo.create({
        userId,
        taskKey,
        progress,
        target: def?.target || 1,
        claimed: false,
      });
    } else {
      task.progress = Math.max(task.progress, progress);
    }
    return this.repo.save(task);
  }

  async incrementProgress(userId: number, taskKey: string, amount: number = 1): Promise<UserTask | null> {
    const task = await this.findTask(userId, taskKey);
    if (!task) {
      return this.updateProgress(userId, taskKey, amount);
    }
    task.progress += amount;
    return this.repo.save(task);
  }

  async claimReward(userId: number, taskKey: string): Promise<{ success: boolean; reward: any }> {
    const task = await this.findTask(userId, taskKey);
    if (!task || task.claimed || task.progress < task.target) {
      return { success: false, reward: null };
    }

    const def = TASK_DEFINITIONS.find(t => t.key === taskKey);
    task.claimed = true;
    task.claimedAt = new Date();
    await this.repo.save(task);

    return { success: true, reward: def?.reward || { paws: 10 } };
  }

  async getDailyTasks(): Promise<typeof TASK_DEFINITIONS> {
    return TASK_DEFINITIONS.filter(t => t.key.startsWith('daily_'));
  }

  async resetDailyTasks(userId: number): Promise<void> {
    const dailyKeys = TASK_DEFINITIONS.filter(t => t.key.startsWith('daily_')).map(t => t.key);
    for (const key of dailyKeys) {
      const task = await this.findTask(userId, key);
      if (task) {
        task.progress = 0;
        task.claimed = false;
        task.claimedAt = null;
        await this.repo.save(task);
      }
    }
  }
}

export const taskRepository = new TaskRepository();
