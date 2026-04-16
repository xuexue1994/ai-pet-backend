import { Router } from 'express';
import { asyncHandler, apiResponse } from '../middleware';

// 模拟活动数据
const activities = [
  { id: 1, title: '春季大作战', description: '完成每日任务获得双倍奖励', start_date: '2026-04-01', end_date: '2026-04-30', active: true },
  { id: 2, title: '宠物成长季', description: '宠物升级获得额外经验', start_date: '2026-04-15', end_date: '2026-05-15', active: true },
];

// 模拟公告数据
const announcements = [
  { id: 1, title: '系统升级通知', content: '系统将于今晚22:00-23:00进行升级', created_at: '2026-04-15' },
  { id: 2, title: '新功能上线', content: 'VIP专属表情包功能已上线', created_at: '2026-04-10' },
];

const router = Router();

// GET /api/activities - 活动列表
router.get('/', asyncHandler(async (req, res) => {
  apiResponse(res, true, { activities: activities.filter(a => a.active) });
}));

// GET /api/announcements - 系统公告
router.get('/', asyncHandler(async (req, res) => {
  apiResponse(res, true, { announcements });
}));

export default router;
