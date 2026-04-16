import { Bot } from 'grammy';
import { appConfig } from '../config';
import botCommands from './commands';

export function createBot() {
  const bot = new Bot(appConfig.telegram.botToken);
  
  // 注册命令
  bot.use(botCommands);
  
  // 启动Bot
  bot.start();
  
  console.log('🤖 Telegram Bot 已启动');
  
  return bot;
}

// 错误处理
process.on('unhandledRejection', (reason) => {
  console.error('Bot error:', reason);
});
