// 数据库连接配置
export const dbConfig = {
  // 从 DATABASE_URL 解析或直接配置
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'ai_pet',
  
  // 连接池配置
  pool: {
    min: 2,
    max: 10,
  },
  
  // SSL配置（生产环境）
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
};

// Redis连接配置
export const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0'),
  
  // 连接选项
  maxRetriesPerRequest: 3,
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
};

// 应用配置
export const appConfig = {
  port: parseInt(process.env.PORT || '3000'),
  env: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001',
  
  // API配置
  api: {
    prefix: '/api',
    rateLimit: {
      windowMs: 60 * 1000, // 1分钟
      maxRequests: 100,
    },
  },
  
  // AI配置
  ai: {
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    maxTokens: 500,
    temperature: 0.7,
  },
  
  // Telegram配置
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
  },
};

// 宠物配置
export const petConfig = {
  // 初始属性
  initialStats: {
    hunger: 80,
    energy: 100,
    cleanliness: 100,
    health: 100,
    intimacy: 0,
  },
  
  // 属性范围
  statLimits: {
    min: 0,
    max: 100,
  },
  
  // 升级经验公式
  expFormula: (level: number) => (level + 1) * 100,
  
  // 心情计算
  moodThresholds: {
    health: 30,
    energy: 20,
    intimacy: 30,
  },
  
  // 进化条件
  evolveRequirements: [
    { fromStage: 1, toStage: 2, level: 5, intimacy: 30, reward: 100 },
    { fromStage: 2, toStage: 3, level: 10, intimacy: 60, reward: 200 },
  ],
  
  // 宠物类型
  petTypes: ['cat', 'dog', 'rabbit', 'bird', 'reptile', 'fish'],
  
  // 宠物动作
  petActions: [
    { name: 'feed', icon: '🍖', cost: 10, energyDelta: 0, exp: 5, intimacy: 5, vipOnly: false },
    { name: 'clean', icon: '🛁', cost: 5, energyDelta: 0, exp: 3, intimacy: 3, vipOnly: false },
    { name: 'rest', icon: '💤', cost: 0, energyDelta: 30, exp: 2, intimacy: 1, vipOnly: false },
    { name: 'hospital', icon: '🏥', cost: 20, energyDelta: 0, exp: 10, intimacy: 0, vipOnly: false },
    { name: 'play', icon: '🎾', cost: 5, energyDelta: -10, exp: 8, intimacy: 10, vipOnly: false },
    { name: 'touch', icon: '🤚', cost: 0, energyDelta: 0, exp: 2, intimacy: 3, vipOnly: false },
    { name: 'talk', icon: '💬', cost: 0, energyDelta: 0, exp: 1, intimacy: 1, vipOnly: false },
    { name: 'train', icon: '📚', cost: 15, energyDelta: 0, exp: 20, intimacy: 5, vipOnly: false },
    { name: 'frisbee', icon: '🥏', cost: 10, energyDelta: -15, exp: 15, intimacy: 8, vipOnly: false },
    { name: 'hide', icon: '🔍', cost: 8, energyDelta: -10, exp: 10, intimacy: 8, vipOnly: false },
    { name: 'run', icon: '🏃', cost: 12, energyDelta: -20, exp: 25, intimacy: 10, vipOnly: false },
    { name: 'sing', icon: '🎵', cost: 0, energyDelta: 0, exp: 8, intimacy: 5, vipOnly: false },
    { name: 'birthday', icon: '🎂', cost: 50, energyDelta: 0, exp: 100, intimacy: 50, vipOnly: true },
    { name: 'gift', icon: '🎁', cost: 30, energyDelta: 0, exp: 30, intimacy: 20, vipOnly: true },
  ],
};

// VIP配置
export const vipConfig = {
  plans: [
    { id: 'monthly', name: '月卡', price: 6, durationDays: 30 },
    { id: 'quarterly', name: '季卡', price: 15, durationDays: 90 },
    { id: 'yearly', name: '年卡', price: 50, durationDays: 365 },
  ],
  
  benefits: {
    monthly: ['VIP动作', '成长加速+20%', '表情包'],
    quarterly: ['月卡全部', '头像框', '每月礼包'],
    yearly: ['季卡全部', '专属称号', '宠物皮肤'],
  },
};

// 商店配置
export const shopConfig = {
  items: [
    { key: 'premium_food', name: '高级猫粮', icon: '🍖', price: 50, category: 'food' },
    { key: 'toy_ball', name: '玩具球', icon: '⚽', price: 30, category: 'toy' },
    { key: 'bath_soap', name: '香皂', icon: '🧼', price: 20, category: 'clean' },
    { key: 'medicine', name: '药品', icon: '💊', price: 40, category: 'health' },
    { key: 'vitamin', name: '维生素', icon: '💊', price: 35, category: 'health' },
    { key: 'premium_toy', name: '豪华玩具', icon: '🎁', price: 80, category: 'toy' },
  ],
};

// 签到配置
export const checkinConfig = {
  dailyReward: [10, 15, 20, 25, 30, 40, 50], // 第1-7天奖励
  makeupCost: 20, // 补签消耗
};
