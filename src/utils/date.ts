/** 日期工具 */

const pad = (n: number) => String(n).padStart(2, '0');

export const fmtDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const addDays = (d: Date, n: number) => {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};

const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const WEEK_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** '2026-09-17' -> '周四' */
export const weekday = (date: string) => `周${WEEK[new Date(date + 'T00:00:00').getDay()]}`;

/** '2026-09-17' -> 'Thu'（英文星期，i18n 用） */
export const weekdayEn = (date: string) => WEEK_EN[new Date(date + 'T00:00:00').getDay()];

/** '2026-09-17' -> '9月17日' */
export const md = (date: string) => {
  const d = new Date(date + 'T00:00:00');
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};

/** '2026-09-17' -> 'Sep 17'（英文月日，i18n 用） */
export const mdEn = (date: string) => {
  const d = new Date(date + 'T00:00:00');
  return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getDate();
};
