import { Router } from 'express';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { userRepository } from '../repositories/UserRepository';
import { balanceRepository } from '../repositories/BalanceRepository';

const router = Router();

// GET /api/ranking - 排行榜
router.get('/', asyncHandler(async (req, res) => {
  const { type = 'paws', limit = 20 } = req.query;
  
  let rankings: any[] = [];
  
  if (type === 'paws') {
    const topBalances = await balanceRepository.getTopPaws(Number(limit));
    rankings = topBalances.map((b, i) => ({
      rank: i + 1,
      userId: b.userId,
      paws: b.paws,
    }));
  } else if (type === 'level') {
    const topUsers = await userRepository.getTopUsers(Number(limit));
    rankings = topUsers.map((u, i) => ({
      rank: i + 1,
      userId: u.id,
      level: u.level,
      experience: u.experience,
    }));
  }

  apiResponse(res, true, { type, rankings });
}));

export default router;
