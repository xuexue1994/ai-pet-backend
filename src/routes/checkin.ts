import { Router } from 'express';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { checkinRepository } from '../repositories/CheckinRepository';
import { balanceRepository } from '../repositories/BalanceRepository';
import { taskRepository } from '../repositories/TaskRepository';

const router = Router();

// GET /api/checkin - 签到状态
router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  const checkedIn = await checkinRepository.hasCheckedInToday(req.userId!);
  const consecutiveDays = await checkinRepository.getConsecutiveDays(req.userId!);
  
  const rewards = [10, 15, 20, 25, 30, 40, 50];
  const rewardToday = rewards[Math.min(consecutiveDays, 6)];

  apiResponse(res, true, {
    checked_in: checkedIn,
    consecutive_days: consecutiveDays,
    rewards: rewards.map((r, i) => ({
      day: i + 1,
      reward: r,
      claimed: i < consecutiveDays,
    })),
    reward_today: rewardToday,
  });
}));

// POST /api/checkin - 执行签到
router.post('/', authMiddleware, asyncHandler(async (req, res) => {
  const result = await checkinRepository.checkin(req.userId!);
  
  if (!result.success) {
    return apiResponse(res, false, null, ERROR_CODES.ALREADY_CHECKED_IN);
  }

  await balanceRepository.addPaws(req.userId!, result.reward);
  await taskRepository.incrementProgress(req.userId!, 'daily_checkin');

  const balance = await balanceRepository.findByUserId(req.userId!);

  apiResponse(res, true, {
    consecutive_days: result.consecutiveDays,
    reward: result.reward,
    balance,
  });
}));

// POST /api/checkin/makeup - 补签
router.post('/makeup', authMiddleware, asyncHandler(async (req, res) => {
  const { date } = req.body;
  
  // 检查余额
  const balance = await balanceRepository.findByUserId(req.userId!);
  if (!balance || balance.paws < 20) {
    return apiResponse(res, false, null, ERROR_CODES.INSUFFICIENT_BALANCE);
  }

  await balanceRepository.subtractPaws(req.userId!, 20);
  
  const makeupDate = date ? new Date(date) : new Date();
  const result = await checkinRepository.makeup(req.userId!, makeupDate);

  if (!result.success) {
    return apiResponse(res, false, null, ERROR_CODES.ALREADY_CHECKED_IN);
  }

  await balanceRepository.addPaws(req.userId!, result.reward);

  const newBalance = await balanceRepository.findByUserId(req.userId!);

  apiResponse(res, true, {
    date: makeupDate.toISOString().split('T')[0],
    reward: result.reward,
    balance: newBalance,
  });
}));

export default router;
