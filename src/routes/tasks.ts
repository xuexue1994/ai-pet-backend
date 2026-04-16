import { Router } from 'express';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { taskRepository, TASK_DEFINITIONS } from '../repositories/TaskRepository';
import { balanceRepository } from '../repositories/BalanceRepository';

const router = Router();

// GET /api/tasks - 任务列表
router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  const userTasks = await taskRepository.findByUserId(req.userId!);
  
  const tasks = TASK_DEFINITIONS.map(def => {
    const userTask = userTasks.find(t => t.taskKey === def.key);
    return {
      key: def.key,
      title: def.title,
      description: def.description,
      progress: userTask?.progress || 0,
      target: def.target,
      claimed: userTask?.claimed || false,
      reward: def.reward,
    };
  });

  apiResponse(res, true, { tasks });
}));

// POST /api/tasks/claim - 领取奖励
router.post('/claim', authMiddleware, asyncHandler(async (req, res) => {
  const { task_key } = req.body;
  
  const userTask = await taskRepository.findTask(req.userId!, task_key);
  if (!userTask) {
    return apiResponse(res, false, null, ERROR_CODES.TASK_NOT_FOUND);
  }

  if (userTask.claimed) {
    return apiResponse(res, false, null, ERROR_CODES.ALREADY_CLAIMED);
  }

  if (userTask.progress < userTask.target) {
    return apiResponse(res, false, null, ERROR_CODES.PROGRESS_NOT_COMPLETE);
  }

  const result = await taskRepository.claimReward(req.userId!, task_key);
  if (!result.success) {
    return apiResponse(res, false, null, ERROR_CODES.INTERNAL_ERROR);
  }

  // 发放奖励
  if (result.reward.paws) {
    await balanceRepository.addPaws(req.userId!, result.reward.paws);
  }

  const balance = await balanceRepository.findByUserId(req.userId!);

  apiResponse(res, true, {
    task_key,
    reward: result.reward,
    balance,
  });
}));

export default router;
