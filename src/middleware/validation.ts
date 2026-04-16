import { z } from 'zod';

// 用户创建
export const createUserSchema = z.object({
  telegram_id: z.number().positive().max(999999999999999),
  display_name: z.string().min(1).max(100).optional(),
});

// 用户资料更新
export const updateProfileSchema = z.object({
  display_name: z.string().min(1).max(100).optional(),
});

// 宠物动作
export const petActionSchema = z.object({
  action: z.string().min(1),
});

// 宠物改名
export const petRenameSchema = z.object({
  name: z.string().min(1).max(20),
});

// 商店购买
export const shopBuySchema = z.object({
  item_key: z.string().min(1),
  quantity: z.number().int().positive().max(99).optional(),
});

// 任务领取
export const taskClaimSchema = z.object({
  task_key: z.string().min(1),
});

// 物品使用
export const itemUseSchema = z.object({
  item_key: z.string().min(1),
});

// 签到
export const checkinSchema = z.object({
  date: z.string().optional(), // 补签日期
});

// VIP购买
export const vipBuySchema = z.object({
  plan_id: z.string().min(1),
  payment_method: z.string().optional(),
});

// AI对话
export const chatSchema = z.object({
  message: z.string().min(1).max(500),
});

// 照片生成
export const photoGenerateSchema = z.object({
  scene: z.string().max(200).optional(),
});

// 货币兑换
export const exchangeSchema = z.object({
  from: z.enum(['paws', 'hyacinth']),
  to: z.enum(['paws', 'hyacinth']),
  amount: z.number().int().positive(),
});

export function validateBody(schema: z.ZodSchema) {
  return (req: any, res: any, next: any) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: error.errors[0].message,
          },
        });
      }
      next(error);
    }
  };
}
