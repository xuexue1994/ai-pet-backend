import { Composer, InlineKeyboard } from 'grammy';
import { userRepository } from '../../repositories/UserRepository';
import { balanceRepository } from '../../repositories/BalanceRepository';
import { petRepository } from '../../repositories/PetRepository';

const bot = new Composer();

// 格式化宠物状态
function formatPetStatus(pet: any): string {
  const moodEmoji: Record<string, string> = {
    happy: '😊', sad: 'sleepy': '😴', sick: '🤒', sad: '😢'
  };
  
  return `
🐾 ${pet.name} 的状态

类型: ${pet.type} | 等级: Lv.${pet.level}
心情: ${moodEmoji[pet.mood] || '😊'} ${pet.mood}
❤️ 健康: ${pet.health}/100
🍖 饥饿: ${pet.hunger}/100
⚡ 精力: ${pet.energy}/100
🧼 清洁: ${pet.cleanliness}/100
💕 亲密度: ${pet.intimacy}/100
`;
}

// 生成宠物动作键盘
function petActionKeyboard() {
  return new InlineKeyboard()
    .text('🍖 喂食', 'action_feed')
    .text('🎾 玩耍', 'action_play')
    .row()
    .text('🛁 清洁', 'action_clean')
    .text('💤 休息', 'action_rest')
    .row()
    .text('🤚 抚摸', 'action_touch')
    .text('💬 说话', 'action_talk');
}

// /start 命令
bot.command('start', async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await userRepository.findByTelegramId(telegramId);
  
  if (!user) {
    await ctx.reply('欢迎来到 AI 宠物系统！\n\n发送 /create 创建你的宠物~');
  } else {
    await ctx.reply('欢迎回来！发送 /pet 查看你的宠物状态~');
  }
});

// /create 命令 - 创建宠物
bot.command('create', async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const existing = await userRepository.findByTelegramId(telegramId);
  if (existing) {
    return ctx.reply('你已经有宠物了！发送 /pet 查看~');
  }

  // 选择宠物类型键盘
  const keyboard = new InlineKeyboard()
    .text('🐱 猫咪', 'create_cat')
    .text('🐶 狗狗', 'create_dog')
    .row()
    .text('🐰 兔子', 'create_rabbit')
    .text('🐦 小鸟', 'create_bird');

  await ctx.reply('选择你的宠物类型：', { reply_markup: keyboard });
});

// /pet 命令
bot.command('pet', async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await userRepository.findByTelegramId(telegramId);
  if (!user) return ctx.reply('请先发送 /start 创建宠物~');

  const pet = await petRepository.findByUserId(user.id);
  if (!pet) return ctx.reply('你还没有宠物~');

  await ctx.reply(formatPetStatus(pet), { reply_markup: petActionKeyboard() });
});

// /feed 命令
bot.command('feed', async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await userRepository.findByTelegramId(telegramId);
  if (!user) return;

  const pet = await petRepository.findByUserId(user.id);
  if (!pet) return;

  const balance = await balanceRepository.findByUserId(user.id);
  if (!balance || balance.paws < 10) return ctx.reply('余额不足，需要10🐾');

  await balanceRepository.subtractPaws(user.id, 10);
  const updatedPet = await petRepository.performAction(pet.id, 'feed', { cost: 10, energyDelta: 0, exp: 5, intimacy: 5 });

  await ctx.reply(`🍖 你给${updatedPet?.name}喂了食，亲密度+5！`);
});

// /play 命令
bot.command('play', async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await userRepository.findByTelegramId(telegramId);
  if (!user) return;

  const pet = await petRepository.findByUserId(user.id);
  if (!pet) return;

  const balance = await balanceRepository.findByUserId(user.id);
  if (!balance || balance.paws < 5) return ctx.reply('余额不足，需要5🐾');

  await balanceRepository.subtractPaws(user.id, 5);
  const updatedPet = await petRepository.performAction(pet.id, 'play', { cost: 5, energyDelta: -10, exp: 8, intimacy: 10 });

  await ctx.reply(`🎾 你和${updatedPet?.name}一起玩耍，亲密度+10！`);
});

// /clean 命令
bot.command('clean', async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await userRepository.findByTelegramId(telegramId);
  if (!user) return;

  const pet = await petRepository.findByUserId(user.id);
  if (!pet) return;

  const balance = await balanceRepository.findByUserId(user.id);
  if (!balance || balance.paws < 5) return ctx.reply('余额不足，需要5🐾');

  await balanceRepository.subtractPaws(user.id, 5);
  const updatedPet = await petRepository.performAction(pet.id, 'clean', { cost: 5, energyDelta: 0, exp: 3, intimacy: 3 });

  await ctx.reply(`🛁 你给${updatedPet?.name}洗了澡，亲密度+3！`);
});

// /balance 命令
bot.command('balance', async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await userRepository.findByTelegramId(telegramId);
  if (!user) return;

  const balance = await balanceRepository.findByUserId(user.id);
  await ctx.reply(`💰 你的余额\n\n🐾 爪爪: ${balance?.paws || 0}\n💐 风信子: ${balance?.hyacinth || 0}`);
});

// /checkin 命令
bot.command('checkin', async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await userRepository.findByTelegramId(telegramId);
  if (!user) return;

  const { checkinRepository } = await import('../../repositories/CheckinRepository');
  const result = await checkinRepository.checkin(user.id);
  
  if (result.success) {
    await balanceRepository.addPaws(user.id, result.reward);
    await ctx.reply(`✅ 签到成功！\n\n连续天数: ${result.consecutiveDays}\n奖励: +${result.reward}🐾`);
  } else {
    await ctx.reply('今天已经签到过了~');
  }
});

// /rank 命令
bot.command('rank', async (ctx) => {
  const topBalances = await balanceRepository.getTopPaws(10);
  
  let text = '🏆 排行榜 Top 10\n\n';
  topBalances.forEach((b, i) => {
    text += `${i + 1}. 用户${b.userId}: ${b.paws}🐾\n`;
  });
  
  await ctx.reply(text);
});

// /shop 命令
bot.command('shop', async (ctx) => {
  const { shopConfig } = await import('../../config');
  
  let text = '🏪 商店\n\n';
  shopConfig.items.forEach(item => {
    text += `${item.icon} ${item.name} - ${item.price}🐾\n`;
  });
  
  await ctx.reply(text);
});

// /tasks 命令
bot.command('tasks', async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await userRepository.findByTelegramId(telegramId);
  if (!user) return;

  const { taskRepository, TASK_DEFINITIONS } = await import('../../repositories/TaskRepository');
  const userTasks = await taskRepository.findByUserId(user.id);
  
  let text = '📝 任务\n\n';
  TASK_DEFINITIONS.slice(0, 5).forEach(def => {
    const task = userTasks.find(t => t.taskKey === def.key);
    const progress = task?.progress || 0;
    const claimed = task?.claimed || false;
    const status = claimed ? '✅' : progress >= def.target ? '🎁' : '📋';
    text += `${status} ${def.title}: ${progress}/${def.target}\n`;
  });
  
  await ctx.reply(text);
});

// ========== 回调处理 ==========

// 创建宠物回调
bot.callbackQuery(/^create_(.+)$/, async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const type = ctx.match![1];
  const typeMap: Record<string, string> = {
    cat: 'cat_001', dog: 'dog_001', rabbit: 'rabbit_001', bird: 'bird_001'
  };

  const existing = await userRepository.findByTelegramId(telegramId);
  if (existing) {
    return ctx.answerCallbackQuery('你已经有宠物了！');
  }

  const user = await userRepository.create({ telegramId, displayName: ctx.from?.first_name || '匿名用户' });
  await balanceRepository.create(user.id);
  await petRepository.create(user.id, type, typeMap[type] || 'cat_001');

  await ctx.answerCallbackQuery('🎉 宠物创建成功！');
  await ctx.editMessageText(`🎉 欢迎！你获得了 ${type === 'cat' ? '🐱' : type === 'dog' ? '🐶' : type === 'rabbit' ? '🐰' : '🐦'} 宠物！\n\n发送 /pet 查看状态~`);
});

// 宠物动作回调
bot.callbackQuery(/^action_(.+)$/, async (ctx) => {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const action = ctx.match![1];
  const actionCosts: Record<string, number> = { feed: 10, play: 5, clean: 5, rest: 0, touch: 0, talk: 0 };

  const user = await userRepository.findByTelegramId(telegramId);
  if (!user) return ctx.answerCallbackQuery('请先创建宠物~');

  const pet = await petRepository.findByUserId(user.id);
  if (!pet) return ctx.answerCallbackQuery('请先创建宠物~');

  const cost = actionCosts[action] || 0;
  if (cost > 0) {
    const balance = await balanceRepository.findByUserId(user.id);
    if (!balance || balance.paws < cost) {
      return ctx.answerCallbackQuery('余额不足！');
    }
    await balanceRepository.subtractPaws(user.id, cost);
  }

  const actionEffects: Record<string, any> = {
    feed: { cost: 10, energyDelta: 0, exp: 5, intimacy: 5 },
    play: { cost: 5, energyDelta: -10, exp: 8, intimacy: 10 },
    clean: { cost: 5, energyDelta: 0, exp: 3, intimacy: 3 },
    rest: { cost: 0, energyDelta: 30, exp: 2, intimacy: 1 },
    touch: { cost: 0, energyDelta: 0, exp: 2, intimacy: 3 },
    talk: { cost: 0, energyDelta: 0, exp: 1, intimacy: 1 },
  };

  const effect = actionEffects[action];
  const updatedPet = await petRepository.performAction(pet.id, action, effect);

  const actionNames: Record<string, string> = {
    feed: '喂食', play: '玩耍', clean: '清洁', rest: '休息', touch: '抚摸', talk: '说话'
  };

  await ctx.answerCallbackQuery(`${actionNames[action]}成功！`);
  await ctx.editMessageText(`${action === 'feed' ? '🍖' : action === 'play' ? '🎾' : action === 'clean' ? '🛁' : action === 'rest' ? '💤' : action === 'touch' ? '🤚' : '💬'} ${actionNames[action]}完成！\n\n亲密度+${effect.intimacy}`);
});

export default bot;