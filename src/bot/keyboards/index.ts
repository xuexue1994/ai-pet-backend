import { InlineKeyboard } from 'grammy';

export function mainKeyboard() {
  return new InlineKeyboard()
    .text('🐾 查看宠物', 'menu_pet')
    .text('💰 余额', 'menu_balance')
    .row()
    .text('📝 任务', 'menu_tasks')
    .text('🏠 商店', 'menu_shop')
    .row()
    .text('📅 签到', 'menu_checkin')
    .text('🏆 排行榜', 'menu_rank');
}

export function actionKeyboard() {
  return new InlineKeyboard()
    .text('🍖 喂食', 'action_feed')
    .text('🎾 玩耍', 'action_play')
    .text('🛁 清洁', 'action_clean')
    .row()
    .text('💤 休息', 'action_rest')
    .text('🤚 抚摸', 'action_touch')
    .text('💬 说话', 'action_talk');
}

export function backKeyboard() {
  return new InlineKeyboard()
    .text('⬅️ 返回', 'back_main');
}
