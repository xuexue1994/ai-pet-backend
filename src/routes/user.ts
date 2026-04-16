import { Router } from 'express';
import { userRepository } from '../repositories/UserRepository';
import { balanceRepository } from '../repositories/BalanceRepository';
import { petRepository } from '../repositories/PetRepository';
import { authMiddleware, asyncHandler, apiResponse } from '../middleware';

const router = Router();

// POST /api/user/create - 创建用户
router.post('/create', asyncHandler(async (req, res) => {
  const { telegram_id, display_name } = req.body;
  
  const existing = await userRepository.findByTelegramId(telegram_id);
  if (existing) {
    return apiResponse(res, false, null, { code: 'USER_ALREADY_EXISTS', message: '用户已存在', httpStatus: 409 });
  }

  const user = await userRepository.create({ telegramId: telegram_id, displayName: display_name || '匿名用户' });
  await balanceRepository.create(user.id);
  const pet = await petRepository.create(user.id, 'cat', 'cat_001');

  apiResponse(res, true, { user, pet });
}));

// GET /api/user/me - 获取用户+宠物+余额
router.get('/me', authMiddleware, asyncHandler(async (req, res) => {
  const user = await userRepository.findById(req.userId!);
  const balance = await balanceRepository.findByUserId(req.userId!);
  const pet = await petRepository.findByUserId(req.userId!);

  apiResponse(res, true, { user, pet, balance });
}));

// PATCH /api/user/profile - 更新用户资料
router.patch('/profile', authMiddleware, asyncHandler(async (req, res) => {
  const { display_name } = req.body;
  const user = await userRepository.update(req.userId!, { displayName: display_name });
  apiResponse(res, true, user);
}));

// GET /api/user/stats - 获取用户统计
router.get('/stats', authMiddleware, asyncHandler(async (req, res) => {
  const user = await userRepository.findById(req.userId!);
  const balance = await balanceRepository.findByUserId(req.userId!);
  
  apiResponse(res, true, {
    level: user?.level || 1,
    experience: user?.experience || 0,
    totalPaws: balance?.paws || 0,
    totalHyacinth: balance?.hyacinth || 0,
    totalSpent: balance?.totalSpent || 0,
    isPremium: user?.isPremium || false,
  });
}));

export default router;
