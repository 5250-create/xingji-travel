/**
 * 创作者支持（爱发电）配置
 * ------------------------------------------------------------
 * 收款/赞助外链统一在此维护，页面各处（悬浮坞 / 页脚 / 个人中心）引用同一常量。
 * 修改主页地址只需改这里。
 */
export const AFDIAN_URL = 'https://ifdian.net/a/LL0329';

/** 外链统一打开方式：新标签页 + 防止 window.opener 泄漏 */
export const AFDIAN_LINK_PROPS = {
  href: AFDIAN_URL,
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;
