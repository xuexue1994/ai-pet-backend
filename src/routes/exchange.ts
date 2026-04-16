import { Router } from 'express';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { balanceRepository } from '../repositories/BalanceRepository';

const router = Router();

// POST /api/exchange - 货币兑换
router.post('/', authMiddleware, asyncHandler(async (req, res) => {
  const { from, to, amount } = req.body;
  
  if (from === to) {
    return apiResponse(res, false, null, { code: 'INVALID_EXCHANGE', message: '不能兑换同一种货币', httpStatus: 400 });
  }

  const success = await balanceRepository.exchange(req.userId!, from, to, amount);
  
  if (!success) {
    return apiResponse(res, false, null, ERROR_CODES.INSUFFICIENT_BALANCE);
  }

  const balance = await balanceRepository.findByUserId(req.userId!);

  apiResponse(res, true, {
    from,
    to,
    amount,
    balance,
  });
}));

export default router;
