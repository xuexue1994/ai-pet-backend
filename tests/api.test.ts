import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from './src/index';
import { AppDataSource } from './src/db';

// 测试用户API
describe('User API', () => {
  const testUser = {
    telegram_id: 999999999,
    display_name: '测试用户',
  };

  it('POST /api/user/create - 创建用户', async () => {
    const res = await request(app)
      .post('/api/user/create')
      .send(testUser);
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('user');
    expect(res.body.data).toHaveProperty('pet');
  });

  it('POST /api/user/create - 用户已存在', async () => {
    const res = await request(app)
      .post('/api/user/create')
      .send(testUser);
    
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/user/me - 获取用户信息', async () => {
    const res = await request(app)
      .get('/api/user/me')
      .set('X-Telegram-ID', testUser.telegram_id.toString());
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('user');
    expect(res.body.data).toHaveProperty('pet');
    expect(res.body.data).toHaveProperty('balance');
  });

  it('GET /api/user/me - 用户不存在', async () => {
    const res = await request(app)
      .get('/api/user/me')
      .set('X-Telegram-ID', '999888777');
    
    expect(res.status).toBe(404);
  });

  it('PATCH /api/user/profile - 更新用户资料', async () => {
    const res = await request(app)
      .patch('/api/user/profile')
      .set('X-Telegram-ID', testUser.telegram_id.toString())
      .send({ display_name: '新名字' });
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

// 测试宠物API
describe('Pet API', () => {
  const telegram_id = 999999999;

  it('POST /api/pet/action - 执行宠物动作', async () => {
    const res = await request(app)
      .post('/api/pet/action')
      .set('X-Telegram-ID', telegram_id.toString())
      .send({ action: 'feed' });
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('pet');
    expect(res.body.data).toHaveProperty('balance');
  });

  it('POST /api/pet/action - 无效动作', async () => {
    const res = await request(app)
      .post('/api/pet/action')
      .set('X-Telegram-ID', telegram_id.toString())
      .send({ action: 'invalid_action' });
    
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/pet/action - 余额不足', async () => {
    // 先清空余额
    const res = await request(app)
      .post('/api/pet/action')
      .set('X-Telegram-ID', telegram_id.toString())
      .send({ action: 'feed' });
    
    // 再执行一次，测试余额不足
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INSUFFICIENT_BALANCE');
  });

  it('PATCH /api/pet/rename - 宠物改名', async () => {
    const res = await request(app)
      .patch('/api/pet/rename')
      .set('X-Telegram-ID', telegram_id.toString())
      .send({ name: '测试宠物' });
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('PATCH /api/pet/rename - 名字过长', async () => {
    const res = await request(app)
      .patch('/api/pet/rename')
      .set('X-Telegram-ID', telegram_id.toString())
      .send({ name: 'a'.repeat(25) });
    
    expect(res.status).toBe(400);
  });
});

// 测试商店API
describe('Shop API', () => {
  const telegram_id = 999999999;

  it('GET /api/shop/items - 获取商品列表', async () => {
    const res = await request(app).get('/api/shop/items');
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.items).toBeDefined();
    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('POST /api/shop/buy - 购买商品', async () => {
    const res = await request(app)
      .post('/api/shop/buy')
      .set('X-Telegram-ID', telegram_id.toString())
      .send({ item_key: 'premium_food', quantity: 1 });
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/shop/buy - 商品不存在', async () => {
    const res = await request(app)
      .post('/api/shop/buy')
      .set('X-Telegram-ID', telegram_id.toString())
      .send({ item_key: 'nonexistent_item' });
    
    expect(res.status).toBe(404);
  });
});

// 测试签到API
describe('Checkin API', () => {
  const telegram_id = 999999999;

  it('GET /api/checkin - 获取签到状态', async () => {
    const res = await request(app)
      .get('/api/checkin')
      .set('X-Telegram-ID', telegram_id.toString());
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('checked_in');
    expect(res.body.data).toHaveProperty('consecutive_days');
  });

  it('POST /api/checkin - 执行签到', async () => {
    const res = await request(app)
      .post('/api/checkin')
      .set('X-Telegram-ID', telegram_id.toString());
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('reward');
    expect(res.body.data).toHaveProperty('balance');
  });
});

// 测试任务API
describe('Tasks API', () => {
  const telegram_id = 999999999;

  it('GET /api/tasks - 获取任务列表', async () => {
    const res = await request(app)
      .get('/api/tasks')
      .set('X-Telegram-ID', telegram_id.toString());
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tasks).toBeDefined();
  });
});

// 测试排行榜API
describe('Ranking API', () => {
  it('GET /api/ranking - 获取排行榜', async () => {
    const res = await request(app).get('/api/ranking?type=paws&limit=10');
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('rankings');
  });
});

// 测试健康检查
describe('Health Check', () => {
  it('GET /health - 健康检查', async () => {
    const res = await request(app).get('/health');
    
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('timestamp');
  });
});

// 测试API文档
describe('API Docs', () => {
  it('GET /api-docs - 获取API文档', async () => {
    const res = await request(app).get('/api-docs');
    
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('openapi');
    expect(res.body).toHaveProperty('paths');
  });
});