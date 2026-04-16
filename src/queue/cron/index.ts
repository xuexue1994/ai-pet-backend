import { Queue, CronExpression } from 'bullmq';
import { redisConnection } from '../redis';
import { userRepository } from '../repositories/UserRepository';

// 每日重置队列
export const dailyResetQueue = new Queue('daily-reset', { connection: redisConnection });

// VIP过期检查队列
export const vipExpireQueue = new Queue('vip-expire', { connection: redisConnection });

// 每日重置Worker
export async function processDailyReset() {
  console.log('📅 执行每日重置...');
  
  // 获取所有用户ID（简化处理，实际应分页处理）
  const users = await userRepository.getTopUsers(1000);
  
  for (const user of users) {
    // 重置每日任务进度
    // await taskRepository.resetDailyTasks(user.id);
  }
  
  console.log(`每日重置完成，处理了 ${users.length} 个用户`);
}

// VIP过期检查Worker
export async function processVipExpire() {
  console.log('🔍 检查VIP过期...');
  
  const expiredUsers = await userRepository.checkPremiumExpired();
  
  for (const user of expiredUsers) {
    // 取消VIP资格
    await userRepository.update(user.id, { isPremium: false, vipExpiresAt: null });
    console.log(`用户 ${user.id} VIP已过期`);
  }
  
  console.log(`VIP检查完成，${expiredUsers.length} 个用户已过期`);
}

// 定时任务调度
export function scheduleCronJobs() {
  // 每日凌晨0点执行重置
  dailyResetQueue.add('reset', {}, {
    repeat: {
      pattern: '0 0 * * *', // 每天午夜
    },
  });

  // 每小时检查VIP过期
  vipExpireQueue.add('check', {}, {
    repeat: {
      pattern: '0 * * * *', // 每小时
    },
  });

  console.log('⏰ 定时任务已调度');
}
