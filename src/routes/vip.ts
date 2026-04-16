import { Router } from 'express';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { vipConfig } from '../config';
import { userRepository } from '../repositories/UserRepository';
import { balanceRepository } from '../repositories/BalanceRepository';

const router = Router();

// GET /api/vip/plans - VIP套餐
router.get('/plans', asyncHandler(async (req, res) => {
  apiResponse(res, true, { plans: vipConfig.plans });
}));

// GET /api/vip/status - VIP状态
router.get('/status', authMiddleware, asyncHandler(async (req, res) => {
  const user = await userRepository.findById(req.userId!);
  
  apiResponse(res, true, {
    is_premium: user?.isPremium || false,
    expires_at: user?.vipExpiresAt || null,
    benefits: user?.isPremium ? vipConfig.benefits : [],
  });
}));

// POST /api/vip/buy - 购买VIP
router.post('/buy', authMiddleware, asyncHandler(async (req, res) => {
  const { plan_id, payment_method = 'prepaid' } = req.body;
  
  const plan = vipConfig.plans.find(p => p.id === plan_id);
  if (!plan) {
    return apiResponse(res, false, null, ERROR_CODES.ITEM_NOT_FOUND);
  }

  const balance = await balanceRepository.findByUserId(req.userId!);
  if (!balance || balance.paws < plan.price * 10) { // 假设1元=10爪爪
    return apiResponse(res, false, null, ERROR_CODES.INSUFFICIENT_BALANCE);
  }

  await balanceRepository.subtractPaws(req.userId!, plan.price * 10);
  
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + plan.durationDays);
  await userRepository.setPremium(req.userId!, expiresAt);

  const newBalance = await balanceRepository.findByUserId(req.userId!);

  apiResponse(res, true, {
    plan_id,
    expires_at: expiresAt.toISOString(),
    balance: newBalance,
  });
}));

export default router;
