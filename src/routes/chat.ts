import { Router } from 'express';
import { Queue } from 'bullmq';
import { redisConfig } from '../config';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { petRepository } from '../repositories/PetRepository';

const router = Router();

// 创建AI对话队列
const aiChatQueue = new Queue('ai-chat', { connection: redisConfig });

// POST /api/chat - AI对话
router.post('/', authMiddleware, asyncHandler(async (req, res) => {
  const { message } = req.body;
  
  if (message.length > 500) {
    return apiResponse(res, false, null, ERROR_CODES.MESSAGE_TOO_LONG);
  }

  const user = await import('../repositories/UserRepository').then(m => m.userRepository.findById(req.userId!));
  const pet = await petRepository.findByUserId(req.userId!);
  
  if (!pet) {
    return apiResponse(res, false, null, ERROR_CODES.PET_NOT_FOUND);
  }

  // 检查VIP限制（非VIP每天限10次）
  if (!user?.isPremium) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // 这里简化处理，实际应该查询对话次数
  }

  // 添加到队列处理
  await aiChatQueue.add('chat', {
    userId: req.userId,
    petId: pet.id,
    message,
  });

  // 立即返回，实际回复由队列处理
  apiResponse(res, true, {
    reply: '正在思考中...',
    mood: pet.mood,
    pet_name: pet.name,
  });
}));

export default router;
