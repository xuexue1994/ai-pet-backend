import { createAIChatWorker, createPhotoGenerateWorker, createPushNotificationWorker } from './workers';
import { scheduleCronJobs } from './cron';

// 初始化队列
export function initializeQueue() {
  // 创建Workers
  const aiChatWorker = createAIChatWorker();
  const photoWorker = createPhotoGenerateWorker();
  const pushWorker = createPushNotificationWorker();
  
  // 调度定时任务
  scheduleCronJobs();
  
  console.log('📬 BullMQ队列已初始化');
  
  return {
    aiChatWorker,
    photoWorker,
    pushWorker,
  };
}

// 关闭队列
export async function closeQueue() {
  // Workers会在进程结束时自动关闭
  console.log('📬 BullMQ队列已关闭');
}
