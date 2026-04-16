import { Request, Response, NextFunction } from 'express';

export interface ApiError {
  code: string;
  message: string;
  httpStatus: number;
}

export const ERROR_CODES: Record<string, ApiError> = {
  MISSING_TELEGRAM_ID: { code: 'MISSING_TELEGRAM_ID', message: '缺少 Telegram ID', httpStatus: 401 },
  INVALID_TELEGRAM_ID: { code: 'INVALID_TELEGRAM_ID', message: '无效的 Telegram ID', httpStatus: 400 },
  USER_NOT_FOUND: { code: 'USER_NOT_FOUND', message: '用户不存在', httpStatus: 404 },
  PET_NOT_FOUND: { code: 'PET_NOT_FOUND', message: '宠物不存在', httpStatus: 404 },
  INSUFFICIENT_BALANCE: { code: 'INSUFFICIENT_BALANCE', message: '余额不足', httpStatus: 400 },
  COOLDOWN_NOT_READY: { code: 'COOLDOWN_NOT_READY', message: '冷却中', httpStatus: 429 },
  LEVEL_NOT_MET: { code: 'LEVEL_NOT_MET', message: '等级不足', httpStatus: 400 },
  INTIMACY_NOT_MET: { code: 'INTIMACY_NOT_MET', message: '亲密度不足', httpStatus: 400 },
  ALREADY_CLAIMED: { code: 'ALREADY_CLAIMED', message: '已领取', httpStatus: 400 },
  ALREADY_CHECKED_IN: { code: 'ALREADY_CHECKED_IN', message: '已签到', httpStatus: 400 },
  ALREADY_MAX_STAGE: { code: 'ALREADY_MAX_STAGE', message: '已满级', httpStatus: 400 },
  VIP_REQUIRED: { code: 'VIP_REQUIRED', message: '需要VIP', httpStatus: 403 },
  INVALID_ACTION: { code: 'INVALID_ACTION', message: '无效的宠物动作', httpStatus: 400 },
  ITEM_NOT_FOUND: { code: 'ITEM_NOT_FOUND', message: '商品不存在', httpStatus: 404 },
  TASK_NOT_FOUND: { code: 'TASK_NOT_FOUND', message: '任务不存在', httpStatus: 404 },
  PROGRESS_NOT_COMPLETE: { code: 'PROGRESS_NOT_COMPLETE', message: '进度未完成', httpStatus: 400 },
  MESSAGE_TOO_LONG: { code: 'MESSAGE_TOO_LONG', message: '消息过长', httpStatus: 400 },
  RATE_LIMITED: { code: 'RATE_LIMITED', message: '频率限制', httpStatus: 429 },
  GENERATION_FAILED: { code: 'GENERATION_FAILED', message: '生成失败', httpStatus: 500 },
  USER_ALREADY_EXISTS: { code: 'USER_ALREADY_EXISTS', message: '用户已存在', httpStatus: 409 },
  INTERNAL_ERROR: { code: 'INTERNAL_ERROR', message: '服务器内部错误', httpStatus: 500 },
};

export function errorHandler(errorCode: string, message?: string): Error & ApiError {
  const error = ERROR_CODES[errorCode] || ERROR_CODES.INTERNAL_ERROR;
  const err = new Error(message || error.message) as Error & ApiError;
  err.code = error.code;
  err.httpStatus = error.httpStatus;
  return err;
}

export function apiResponse(res: Response, success: boolean, data?: any, error?: ApiError & { code: string }) {
  if (success) {
    return res.status(200).json({ success: true, data });
  }
  return res.status(error?.httpStatus || 500).json({
    success: false,
    error: {
      code: error?.code || 'INTERNAL_ERROR',
      message: error?.message || '服务器内部错误',
    },
  });
}

export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
