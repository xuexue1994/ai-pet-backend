import { Router } from 'express';
import { Queue } from 'bullmq';
import { redisConfig } from '../config';
import { authMiddleware, asyncHandler, apiResponse } from '../middleware';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// 创建照片生成队列
const photoQueue = new Queue('photo-generate', { connection: redisConfig });

// POST /api/photo/generate - 生成宠物照片
router.post('/generate', authMiddleware, asyncHandler(async (req, res) => {
  const { scene } = req.body;
  
  const imageKey = `photo_${uuidv4().substring(0, 8)}`;
  
  // 添加到队列处理
  await photoQueue.add('generate', {
    userId: req.userId,
    imageKey,
    scene: scene || '在主人身边',
  });

  apiResponse(res, true, {
    image_key: imageKey,
    status: 'processing',
  });
}));

export default router;
