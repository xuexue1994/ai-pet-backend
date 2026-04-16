import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import { config } from './config';
import { initializeDatabase, closeDatabase } from './db';
import { apiLimiter, chatLimiter, photoLimiter } from './middleware';
import {
  userRouter, petRouter, shopRouter, inventoryRouter,
  tasksRouter, checkinRouter, vipRouter, rankingRouter,
  exchangeRouter, chatRouter, photoRouter, announcementsRouter,
  achievementsRouter
} from './routes';

// 加载环境变量
dotenv.config();

const app = express();

// 中间件
app.use(helmet());
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 限流
app.use('/api/', apiLimiter);
app.use('/api/chat', chatLimiter);
app.use('/api/photo/generate', photoLimiter);

// 路由
app.use('/api/user', userRouter);
app.use('/api/pet', petRouter);
app.use('/api/shop', shopRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/checkin', checkinRouter);
app.use('/api/vip', vipRouter);
app.use('/api/ranking', rankingRouter);
app.use('/api/exchange', exchangeRouter);
app.use('/api/chat', chatRouter);
app.use('/api/photo', photoRouter);
app.use('/api/activities', announcementsRouter);
app.use('/api/announcements', announcementsRouter);
app.use('/api/achievements', achievementsRouter);

// 路径兼容：支持 / 开头的路径
app.use('/', userRouter);
app.use('/', petRouter);
app.use('/', shopRouter);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API文档 (OpenAPI格式)
app.get('/api-docs', (req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'AI宠物系统API',
      version: '1.0.0',
      description: 'AI宠物后端RESTful API文档',
    },
    servers: [
      { url: 'https://botpet.zeabur.app/api', description: '生产环境' },
      { url: 'http://localhost:3000/api', description: '开发环境' },
    ],
    paths: {
      '/user/create': {
        post: {
          summary: '创建用户',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    telegram_id: { type: 'integer' },
                    display_name: { type: 'string' },
                  },
                  required: ['telegram_id'],
                },
              },
            },
          },
          responses: {
            '200': { description: '成功' },
            '400': { description: '参数错误' },
            '409': { description: '用户已存在' },
          },
        },
      },
      '/user/me': {
        get: {
          summary: '获取用户信息',
          security: [{ telegramAuth: [] }],
          responses: { '200': { description: '成功' } },
        },
      },
      '/pet/action': {
        post: {
          summary: '执行宠物动作',
          security: [{ telegramAuth: [] }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { action: { type: 'string', enum: ['feed', 'play', 'clean', 'rest', 'touch', 'talk', 'train', 'frisbee', 'hide', 'run', 'sing'] } },
                  required: ['action'],
                },
              },
            },
          },
          responses: { '200': { description: '成功' } },
        },
      },
    },
    components: {
      securitySchemes: {
        telegramAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-Telegram-ID',
          description: 'Telegram用户ID',
        },
      },
    },
  });
});

// 错误处理
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.httpStatus || 500).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || '服务器内部错误',
    },
  });
});

// 启动服务器
async function start() {
  try {
    await initializeDatabase();
    app.listen(config.port, () => {
      console.log(`🚀 Server running on port ${config.port}`);
      console.log(`🌍 Environment: ${config.env}`);
      console.log(`📚 API Docs: http://localhost:${config.port}/api-docs`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down...');
  await closeDatabase();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down...');
  await closeDatabase();
  process.exit(0);
});

start();

export default app;