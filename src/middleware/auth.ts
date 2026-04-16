import { Request, Response, NextFunction } from 'express';
import { userRepository } from '../repositories/UserRepository';
import { errorHandler, ERROR_CODES } from './errorHandler';

declare global {
  namespace Express {
    interface Request {
      userId?: number;
      telegramId?: number;
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    // 优先从 Header 获取
    let telegramId = req.headers['x-telegram-id'] as string;
    
    // 其次从 Query 获取
    if (!telegramId) {
      telegramId = req.query.telegram_id as string;
    }

    if (!telegramId) {
      return res.status(401).json({
        success: false,
        error: ERROR_CODES.MISSING_TELEGRAM_ID,
      });
    }

    const telegramIdNum = parseInt(telegramId);
    if (isNaN(telegramIdNum) || telegramIdNum <= 0) {
      return res.status(400).json({
        success: false,
        error: ERROR_CODES.INVALID_TELEGRAM_ID,
      });
    }

    const user = await userRepository.findByTelegramId(telegramIdNum);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: ERROR_CODES.USER_NOT_FOUND,
      });
    }

    req.userId = user.id;
    req.telegramId = telegramIdNum;
    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    let telegramId = req.headers['x-telegram-id'] as string;
    if (!telegramId) {
      telegramId = req.query.telegram_id as string;
    }

    if (telegramId) {
      const telegramIdNum = parseInt(telegramId);
      if (!isNaN(telegramIdNum) && telegramIdNum > 0) {
        const user = await userRepository.findByTelegramId(telegramIdNum);
        if (user) {
          req.userId = user.id;
          req.telegramId = telegramIdNum;
        }
      }
    }
    next();
  } catch (error) {
    next(error);
  }
}
