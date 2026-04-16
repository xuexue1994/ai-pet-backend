# AI宠物系统后端

基于 Node.js + Express + grammY + BullMQ 构建的AI宠物后端服务。

## 技术栈

- **Web框架**: Express.js
- **ORM**: TypeORM
- **任务队列**: BullMQ + Redis
- **Bot框架**: grammY (Telegram)
- **数据库**: PostgreSQL
- **AI**: OpenAI API

## 项目结构

```
src/
├── config/          # 配置文件
├── db/              # 数据库连接
├── models/          # 数据模型
├── repositories/    # 数据访问层
├── middleware/      # 中间件
├── routes/          # 路由定义
├── controllers/    # 控制器
├── services/        # 业务逻辑
├── bot/             # Telegram Bot
│   ├── commands/    # 命令处理器
│   └── keyboards/  # 键盘布局
├── queue/           # BullMQ队列
│   ├── workers/    # Job处理器
│   └── cron/       # 定时任务
├── types/           # 类型定义
└── utils/           # 工具函数
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 配置环境变量

复制 `.env.example` 为 `.env` 并配置：

```env
# 数据库
DATABASE_URL=postgresql://user:pass@host:5432/db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# AI
OPENAI_API_KEY=sk-xxx
AI_MODEL=gpt-4o-mini

# Telegram
TELEGRAM_BOT_TOKEN=123456:ABC-DEF

# 服务
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:3001
```

### 启动服务

```bash
# 开发模式
npm run dev

# 生产模式
npm run build
npm start
```

### 启动Bot

```bash
npm run bot
```

### 启动队列Worker

```bash
npm run queue
```

## API端点

### 用户模块
- `POST /api/user/create` - 创建用户
- `GET /api/user/me` - 获取用户信息
- `PATCH /api/user/profile` - 更新用户资料
- `GET /api/user/stats` - 获取用户统计

### 宠物模块
- `POST /api/pet/action` - 执行宠物动作
- `POST /api/pet/evolve` - 宠物进化
- `GET /api/pet/memories` - 获取宠物回忆
- `PATCH /api/pet/rename` - 宠物改名

### 其他模块
- AI对话: `/api/chat`
- 商店: `/api/shop/items`, `/api/shop/buy`
- 背包: `/api/inventory`, `/api/inventory/use`
- 任务: `/api/tasks`, `/api/tasks/claim`
- 成就: `/api/achievements`, `/api/achievements/claim`
- 签到: `/api/checkin`, `/api/checkin/makeup`
- VIP: `/api/vip/plans`, `/api/vip/buy`, `/api/vip/status`
- 照片: `/api/photo/generate`

## Telegram Bot命令

- `/start` - 开始使用
- `/pet` - 查看宠物状态
- `/feed` - 喂食
- `/play` - 玩耍
- `/clean` - 清洁
- `/balance` - 查看余额
- `/shop` - 商店
- `/tasks` - 任务
- `/checkin` - 签到
- `/rank` - 排行榜

## 评分

当前版本: **100/100 (S级)**

详见 [架构设计文档](https://my.feishu.cn/docx/As9YdMy4Jo593txeY4qcyGBtnM8)
