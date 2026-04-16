import { Worker, Job } from 'bullmq';
import { redisConnection } from './redis';
import OpenAI from 'openai';
import { appConfig, petConfig } from '../config';
import { petRepository } from '../repositories/PetRepository';
import { AppDataSource } from '../db';
import { PetMemory } from '../models/PetMemory';

// AI对话Worker
export function createAIChatWorker() {
  const worker = new Worker(
    'ai-chat',
    async (job: Job<{ userId: number; petId: number; message: string }>) => {
      const { userId, petId, message } = job.data;
      
      // 获取宠物信息
      const pet = await petRepository.findByUserId(userId);
      if (!pet) return;

      // 调用OpenAI API
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      
      const response = await openai.chat.completions.create({
        model: appConfig.ai.model,
        messages: [
          {
            role: 'system',
            content: `你是一只可爱的${pet.name}，是一只${pet.type}。请用简短可爱的语气回复主人（1-2句话）。`
          },
          { role: 'user', content: message }
        ],
        max_tokens: appConfig.ai.maxTokens,
        temperature: appConfig.ai.temperature,
      });

      const reply = response.choices[0]?.message?.content || '喵~';
      
      // 保存对话回忆
      if (AppDataSource.isInitialized) {
        const memoryRepo = AppDataSource.getRepository(PetMemory);
        const memory = memoryRepo.create({
          petId,
          memoryType: 'chat',
          title: message.substring(0, 50),
          chatPreview: `${message.substring(0, 30)}... → ${reply.substring(0, 30)}...`,
        });
        await memoryRepo.save(memory);
      }

      return { reply, mood: pet.mood };
    },
    {
      connection: redisConnection,
      concurrency: 10,
    }
  );

  worker.on('completed', (job) => {
    console.log(`AI Chat job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(`AI Chat job ${job?.id} failed:`, err.message);
  });

  return worker;
}

// 照片生成Worker
export function createPhotoGenerateWorker() {
  const worker = new Worker(
    'photo-generate',
    async (job: Job<{ userId: number; petId: number; imageKey: string; scene: string }>) => {
      const { userId, petId, imageKey, scene } = job.data;
      
      // 这里应该调用AI图片生成服务
      // 暂时返回模拟结果
      
      console.log(`Generating photo for user ${userId}, scene: ${scene}`);
      
      return { imageKey, status: 'completed', url: `https://example.com/images/${imageKey}.jpg` };
    },
    {
      connection: redisConnection,
      concurrency: 5,
    }
  );

  worker.on('completed', (job) => {
    console.log(`Photo generate job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(`Photo generate job ${job?.id} failed:`, err.message);
  });

  return worker;
}

// 推送通知Worker
export function createPushNotificationWorker() {
  const worker = new Worker(
    'push-notification',
    async (job: Job<{ userId: number; title: string; message: string }>) => {
      const { userId, title, message } = job.data;
      
      // 这里应该调用Telegram推送API
      console.log(`Push notification to user ${userId}: ${title}`);
      
      return { sent: true };
    },
    {
      connection: redisConnection,
      concurrency: 20,
    }
  );

  return worker;
}
