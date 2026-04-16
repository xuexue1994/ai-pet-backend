-- AI宠物系统数据库初始化脚本
-- 版本: v1.6 (100分完整版)

-- =====================================================
-- 用户表
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    telegram_id BIGINT UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL DEFAULT '匿名用户',
    level INTEGER NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 100),
    experience INTEGER NOT NULL DEFAULT 0 CHECK (experience >= 0),
    is_premium BOOLEAN NOT NULL DEFAULT FALSE,
    vip_expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_telegram_id ON users(telegram_id);
CREATE INDEX IF NOT EXISTS idx_users_level ON users(level DESC);

-- =====================================================
-- 宠物表
-- =====================================================
CREATE TABLE IF NOT EXISTS pets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL DEFAULT '小萌宠' CHECK (length(name) BETWEEN 1 AND 20),
    type VARCHAR(20) NOT NULL CHECK (type IN ('cat','dog','rabbit','bird','reptile','fish')),
    variant_id VARCHAR(20) NOT NULL,
    stage INTEGER NOT NULL DEFAULT 1 CHECK (stage BETWEEN 1 AND 3),
    level INTEGER NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 100),
    hunger INTEGER NOT NULL DEFAULT 80 CHECK (hunger BETWEEN 0 AND 100),
    energy INTEGER NOT NULL DEFAULT 100 CHECK (energy BETWEEN 0 AND 100),
    cleanliness INTEGER NOT NULL DEFAULT 100 CHECK (cleanliness BETWEEN 0 AND 100),
    intimacy INTEGER NOT NULL DEFAULT 0 CHECK (intimacy BETWEEN 0 AND 100),
    health INTEGER NOT NULL DEFAULT 100 CHECK (health BETWEEN 0 AND 100),
    mood VARCHAR(20) NOT NULL DEFAULT 'happy',
    experience INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pets_user_id ON pets(user_id);
CREATE INDEX IF NOT EXISTS idx_pets_type ON pets(type);
CREATE INDEX IF NOT EXISTS idx_pets_level ON pets(level DESC);

-- =====================================================
-- 宠物变种表
-- =====================================================
CREATE TABLE IF NOT EXISTS pet_variants (
    id VARCHAR(20) PRIMARY KEY,
    type VARCHAR(20) NOT NULL CHECK (type IN ('cat','dog','rabbit','bird','reptile','fish')),
    name VARCHAR(50) NOT NULL,
    quality VARCHAR(20) NOT NULL CHECK (quality IN ('common','rare','legendary')),
    unlock_level INTEGER NOT NULL DEFAULT 1,
    unlock_intimacy INTEGER NOT NULL DEFAULT 0,
    stats_hunger INTEGER NOT NULL DEFAULT 80,
    stats_energy INTEGER NOT NULL DEFAULT 80,
    stats_cleanliness INTEGER NOT NULL DEFAULT 80
);

CREATE INDEX IF NOT EXISTS idx_pet_variants_type ON pet_variants(type);

-- =====================================================
-- 用户余额表
-- =====================================================
CREATE TABLE IF NOT EXISTS user_balance (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    paws INTEGER NOT NULL DEFAULT 100 CHECK (paws >= 0),
    hyacinth INTEGER NOT NULL DEFAULT 0 CHECK (hyacinth >= 0),
    total_spent INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_balance_paws ON user_balance(paws DESC);

-- =====================================================
-- 用户物品表
-- =====================================================
CREATE TABLE IF NOT EXISTS user_items (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_key VARCHAR(50) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    acquired_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, item_key)
);

-- =====================================================
-- 用户任务表
-- =====================================================
CREATE TABLE IF NOT EXISTS user_tasks (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    task_key VARCHAR(50) NOT NULL,
    progress INTEGER NOT NULL DEFAULT 0,
    target INTEGER NOT NULL DEFAULT 1,
    claimed BOOLEAN NOT NULL DEFAULT FALSE,
    claimed_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, task_key)
);

-- =====================================================
-- 用户成就表
-- =====================================================
CREATE TABLE IF NOT EXISTS user_achievements (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement_key VARCHAR(50) NOT NULL,
    claimed BOOLEAN NOT NULL DEFAULT FALSE,
    claimed_at TIMESTAMP WITH TIME ZONE,
    achieved_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, achievement_key)
);

-- =====================================================
-- 动作日志表
-- =====================================================
CREATE TABLE IF NOT EXISTS action_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pet_id INTEGER NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL,
    reward INTEGER NOT NULL DEFAULT 0,
    expense INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_action_logs_user_id ON action_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_action_logs_created_at ON action_logs(created_at DESC);

-- =====================================================
-- 宠物回忆表
-- =====================================================
CREATE TABLE IF NOT EXISTS pet_memories (
    id SERIAL PRIMARY KEY,
    pet_id INTEGER NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
    memory_type VARCHAR(20) NOT NULL CHECK (memory_type IN ('photo','chat','interaction')),
    title VARCHAR(100) NOT NULL,
    description TEXT,
    image_key VARCHAR(255),
    chat_preview TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pet_memories_pet_id ON pet_memories(pet_id);

-- =====================================================
-- 签到记录表
-- =====================================================
CREATE TABLE IF NOT EXISTS checkin_records (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    checkin_date DATE NOT NULL,
    consecutive_days INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, checkin_date)
);

-- =====================================================
-- 初始化宠物变种数据
-- =====================================================
INSERT INTO pet_variants (id, type, name, quality, unlock_level, unlock_intimacy, stats_hunger, stats_energy, stats_cleanliness) VALUES
('cat_001','cat','小橘','common',1,0,80,80,80),
('cat_002','cat','缅因猫','common',1,50,70,90,70),
('cat_003','cat','布偶猫','rare',5,30,60,70,90),
('cat_004','cat','波斯猫','legendary',10,60,50,60,100),
('dog_001','dog','小黄','common',1,0,80,80,80),
('dog_002','dog','金毛','common',1,50,70,90,70),
('dog_003','dog','哈士奇','rare',5,30,80,100,60),
('dog_004','dog','柯基','legendary',10,60,70,80,80),
('rabbit_001','rabbit','小白','common',1,0,90,70,90),
('rabbit_002','rabbit','垂耳兔','common',1,50,80,80,80),
('rabbit_003','rabbit','狮子兔','rare',5,30,70,90,70),
('bird_001','bird','小鹦','common',1,0,90,90,70),
('bird_002','bird','鸽子','common',1,50,80,80,80),
('bird_003','bird','孔雀','rare',5,30,60,100,60),
('reptile_001','reptile','小龟','common',1,0,70,50,100),
('reptile_002','reptile','蜥蜴','common',1,50,70,70,80),
('reptile_003','reptile','守宫','rare',5,30,60,60,90),
('fish_001','fish','小金鱼','common',1,0,80,60,90),
('fish_002','fish','锦鲤','common',1,50,70,70,80),
('fish_003','fish','热带鱼','rare',5,30,60,80,70)
ON CONFLICT (id) DO NOTHING;
