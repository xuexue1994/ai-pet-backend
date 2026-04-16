import { Router } from 'express';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { shopConfig, vipConfig } from '../config';
import { balanceRepository } from '../repositories/BalanceRepository';
import { itemRepository } from '../repositories/ItemRepository';
import { userRepository } from '../repositories/UserRepository';

const router = Router();

// GET /api/shop/items - 商品列表
router.get('/items', asyncHandler(async (req, res) => {
  apiResponse(res, true, { items: shopConfig.items });
}));

// POST /api/shop/buy - 购买商品
router.post('/buy', authMiddleware, asyncHandler(async (req, res) => {
  const { item_key, quantity = 1 } = req.body;
  
  const item = shopConfig.items.find(i => i.key === item_key);
  if (!item) {
    return apiResponse(res, false, null, ERROR_CODES.ITEM_NOT_FOUND);
  }

  const totalCost = item.price * quantity;
  const balance = await balanceRepository.findByUserId(req.userId!);
  
  if (!balance || balance.paws < totalCost) {
    return apiResponse(res, false, null, ERROR_CODES.INSUFFICIENT_BALANCE);
  }

  await balanceRepository.subtractPaws(req.userId!, totalCost);
  await itemRepository.addItem(req.userId!, item_key, quantity);

  const newBalance = await balanceRepository.findByUserId(req.userId!);

  apiResponse(res, true, {
    item,
    quantity,
    total_cost: totalCost,
    balance: newBalance,
  });
}));

export default router;
