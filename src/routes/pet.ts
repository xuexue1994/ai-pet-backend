import { Router } from 'express';
import { petRepository } from '../repositories/PetRepository';
import { balanceRepository } from '../repositories/BalanceRepository';
import { taskRepository } from '../repositories/TaskRepository';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { petConfig } from '../config';

const router = Router();

// POST /api/pet/action - 执行宠物动作
router.post('/action', authMiddleware, asyncHandler(async (req, res) => {
  const { action } = req.body;
  const pet = await petRepository.findByUserId(req.userId!);
  
  if (!pet) {
    return apiResponse(res, false, null, ERROR_CODES.PET_NOT_FOUND);
  }

  // 查找动作定义
  const actionDef = petConfig.petActions.find(a => a.name === action);
  if (!actionDef) {
    return apiResponse(res, false, null, ERROR_CODES.INVALID_ACTION);
  }

  // 检查VIP限制
  if (actionDef.vipOnly) {
    const user = await import('../repositories/UserRepository').then(m => m.userRepository.findById(req.userId!));
    if (!user?.isPremium) {
      return apiResponse(res, false, null, ERROR_CODES.VIP_REQUIRED);
    }
  }

  // 检查余额
  if (actionDef.cost > 0) {
    const balance = await balanceRepository.findByUserId(req.userId!);
    if (!balance || balance.paws < actionDef.cost) {
      return apiResponse(res, false, null, ERROR_CODES.INSUFFICIENT_BALANCE);
    }
    await balanceRepository.subtractPaws(req.userId!, actionDef.cost);
  }

  // 执行动作
  const updatedPet = await petRepository.performAction(pet.id, action, {
    cost: actionDef.cost,
    energyDelta: actionDef.energyDelta,
    exp: actionDef.exp,
    intimacy: actionDef.intimacy,
  });

  // 更新任务进度
  if (action === 'feed') {
    await taskRepository.incrementProgress(req.userId!, 'daily_feed_10');
  } else if (action === 'play') {
    await taskRepository.incrementProgress(req.userId!, 'daily_play_5');
  } else if (action === 'clean') {
    await taskRepository.incrementProgress(req.userId!, 'daily_clean_3');
  }

  const balance = await balanceRepository.findByUserId(req.userId!);
  const levelUp = updatedPet!.level > pet.level;

  apiResponse(res, true, {
    action,
    reward: actionDef.intimacy,
    balance,
    pet: updatedPet,
    cooldown: false,
    level_up: levelUp,
  });
}));

// POST /api/pet/evolve - 宠物进化
router.post('/evolve', authMiddleware, asyncHandler(async (req, res) => {
  const pet = await petRepository.findByUserId(req.userId!);
  
  if (!pet) {
    return apiResponse(res, false, null, ERROR_CODES.PET_NOT_FOUND);
  }

  if (pet.stage >= 3) {
    return apiResponse(res, false, null, ERROR_CODES.ALREADY_MAX_STAGE);
  }

  const requirements = {
    1: { level: 5, intimacy: 30 },
    2: { level: 10, intimacy: 60 },
  };
  const req = requirements[pet.stage as 1 | 2];

  if (pet.level < req.level) {
    return apiResponse(res, false, null, ERROR_CODES.LEVEL_NOT_MET);
  }
  if (pet.intimacy < req.intimacy) {
    return apiResponse(res, false, null, ERROR_CODES.INTIMACY_NOT_MET);
  }

  const result = await petRepository.evolve(pet.id);
  if (!result) {
    return apiResponse(res, false, null, ERROR_CODES.INTERNAL_ERROR);
  }

  // 发放进化奖励
  const rewards = { 2: 100, 3: 200 };
  await balanceRepository.addPaws(req.userId!, rewards[result.toStage as 2 | 3]);
  
  const balance = await balanceRepository.findByUserId(req.userId!);

  apiResponse(res, true, {
    old_stage: result.fromStage,
    new_stage: result.toStage,
    old_name: result.oldName,
    new_name: result.newName,
    reward: { paws: rewards[result.toStage as 2 | 3] },
    balance,
  });
}));

// GET /api/pet/memories - 获取宠物回忆
router.get('/memories', authMiddleware, asyncHandler(async (req, res) => {
  const pet = await petRepository.findByUserId(req.userId!);
  if (!pet) {
    return apiResponse(res, false, null, ERROR_CODES.PET_NOT_FOUND);
  }

  const memories = await import('../models/PetMemory').then(m => 
    import('../db').then(db => db.AppDataSource.getRepository(m.PetMemory).find({
      where: { petId: pet.id },
      order: { createdAt: 'DESC' },
      take: 50,
    }))
  );

  apiResponse(res, true, { memories });
}));

// PATCH /api/pet/rename - 宠物改名
router.patch('/rename', authMiddleware, asyncHandler(async (req, res) => {
  const { name } = req.body;
  const pet = await petRepository.findByUserId(req.userId!);
  
  if (!pet) {
    return apiResponse(res, false, null, ERROR_CODES.PET_NOT_FOUND);
  }

  const updatedPet = await petRepository.rename(pet.id, name);
  apiResponse(res, true, updatedPet);
}));

export default router;
