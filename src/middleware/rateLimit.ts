import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import { ERROR_CODES } from './errorHandler';

// API通用限流
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1分钟
  max: 100,
  message: {
    success: false,
    error: ERROR_CODES.RATE_LIMITED,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Chat限流
export const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: {
    success: false,
    error: ERROR_CODES.RATE_LIMITED,
  },
});

// 照片生成限流
export const photoLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: {
    success: false,
    error: ERROR_CODES.RATE_LIMITED,
  },
});
