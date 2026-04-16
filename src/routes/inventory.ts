import { Router } from 'express';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { itemRepository } from '../repositories/ItemRepository';
import { balanceRepository } from '../repositories/BalanceRepository';
import { petRepository } from '../repositories/PetRepository';

const router = Router();

// GET /api/inventory - 背包
router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  const items = await itemRepository.findByUserId(req.userId!);
  apiResponse(res, true, { items });
}));

// POST /api/inventory/use - 使用物品
router.post('/use', authMiddleware, asyncHandler(async (req, res) => {
  const { item_key } = req.body;
  
  const result = await itemRepository.useItem(req.userId!, item_key);
  if (!result.success) {
    return apiResponse(res, false, null, ERROR_CODES.ITEM_NOT_FOUND);
  }

  // 应用物品效果
  const pet = await petRepository.findByUserId(req.userId!);
  if (pet && result.effect) {
    const updates: any = {};
    if (result.effect.hunger) updates.hunger = Math.min(100, pet.hunger + result.effect.hunger);
    if (result.effect.health) updates.health = Math.min(100, pet.health + result.effect.health);
    if (result.effect.energy) updates.energy = Math.min(100, pet.energy + result.effect.energy);
    if (result.effect.cleanliness) updates.cleanliness = Math.min(100, pet.cleanliness + result.effect.cleanliness);
    
    if (Object.keys(updates).length > 0) {
      await petRepository.update(pet.id, updates);
    }
  }

  const newBalance = await balanceRepository.findByUserId(req.userId!);
  const newPet = await petRepository.findByUserId(req.userId!);

  apiResponse(res, true, {
    item_key,
    effect: result.effect,
    balance: newBalance,
    pet: newPet,
  });
}));

export default router;
