import { Router } from 'express';
import { authMiddleware, asyncHandler, apiResponse, ERROR_CODES } from '../middleware';
import { balanceRepository } from '../repositories/BalanceRepository';

// 成就定义
const ACHIEVEMENTS = [
  { key: 'first_pet', title: '初养萌宠', description: '创建你的第一只宠物', reward: { paws: 10 } },
  { key: 'feed_100', title: '喂养达人', description: '累计喂食100次', reward: { paws: 50 } },
  { key: 'play_50', title: '玩耍专家', description: '累计玩耍50次', reward: { paws: 30 } },
  { key: 'checkin_7', title: '签到达人', description: '连续签到7天', reward: { paws: 20 } },
  { key: 'checkin_30', title: '坚持不懈', description: '连续签到30天', reward: { paws: 100 } },
  { key: 'level_5', title: '小有所成', description: '宠物等级达到5', reward: { paws: 30 } },
  { key: 'level_10', title: '养宠高手', description: '宠物等级达到10', reward: { paws: 50 } },
  { key: 'intimacy_50', title: '亲密伙伴', description: '亲密度达到50', reward: { paws: 20 } },
  { key: 'intimacy_100', title: '生死之交', description: '亲密度达到100', reward: { paws: 50 } },
  { key: 'evolve_2', title: '成长蜕变', description: '宠物进化到第二阶段', reward: { paws: 30 } },
  { key: 'evolve_3', title: '完全体', description: '宠物进化到第三阶段', reward: { paws: 50 } },
  { key: 'spend_1000', title: '消费达人', description: '累计消费1000爪爪', reward: { paws: 50 } },
];

const router = Router();

// GET /api/achievements - 成就列表
router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  const { AppDataSource } = await import('../db');
  const UserAchievement = (await import('../models/UserAchievement')).UserAchievement;
  
  const repo = AppDataSource.getRepository(UserAchievement);
  const userAchievements = await repo.find({ where: { userId: req.userId } });
  
  const achievements = ACHIEVEMENTS.map(def => {
    const userAchievement = userAchievements.find(a => a.achievementKey === def.key);
    return {
      key: def.key,
      title: def.title,
      description: def.description,
      claimed: userAchievement?.claimed || false,
      achieved: !!userAchievement,
      reward: def.reward,
    };
  });

  apiResponse(res, true, { achievements });
}));

// POST /api/achievements/claim - 领取奖励
router.post('/claim', authMiddleware, asyncHandler(async (req, res) => {
  const { achievement_key } = req.body;
  
  const { AppDataSource } = await import('../db');
  const UserAchievement = (await import('../models/UserAchievement')).UserAchievement;
  
  const repo = AppDataSource.getRepository(UserAchievement);
  const userAchievement = await repo.findOne({ 
    where: { userId: req.userId, achievementKey: achievement_key } 
  });
  
  if (!userAchievement) {
    return apiResponse(res, false, null, ERROR_CODES.TASK_NOT_FOUND);
  }
  
  if (userAchievement.claimed) {
    return apiResponse(res, false, null, ERROR_CODES.ALREADY_CLAIMED);
  }

  const achievement = ACHIEVEMENTS.find(a => a.key === achievement_key);
  if (!achievement) {
    return apiResponse(res, false, null, ERROR_CODES.TASK_NOT_FOUND);
  }

  userAchievement.claimed = true;
  userAchievement.claimedAt = new Date();
  await repo.save(userAchievement);

  if (achievement.reward.paws) {
    await balanceRepository.addPaws(req.userId!, achievement.reward.paws);
  }

  const balance = await balanceRepository.findByUserId(req.userId!);

  apiResponse(res, true, {
    achievement_key,
    reward: achievement.reward,
    balance,
  });
}));

export default router;