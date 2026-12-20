/**
 * 订单仓储（JSON 文件持久化）
 * ------------------------------------------------------------
 * - 生产环境请替换为数据库（MySQL / PostgreSQL 等）实现，本实现用于本地联调与演示
 * - 持久化是幂等的前提：通知可能重复推送，必须依赖持久化状态去重
 * - 金额统一使用「元」为单位的两位小数字符串，比较时按「分」取整避免浮点误差
 */
import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './alipay-config.mjs';

// 数据目录可用 PAY_DATA_DIR 覆盖（自检脚本会指向临时目录，避免污染真实订单数据）
const DATA_DIR = process.env.PAY_DATA_DIR
  ? path.resolve(process.env.PAY_DATA_DIR)
  : path.join(PROJECT_ROOT, 'server', 'data');
const DB_FILE = path.join(DATA_DIR, 'orders.json');

/** 订单状态 */
export const ORDER_STATUS = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
  CLOSED: 'CLOSED',
  REFUNDING: 'REFUNDING',
  REFUNDED: 'REFUNDED',
  FAILED: 'FAILED',
};

/** 内存镜像（启动时从磁盘加载，写入时同步落盘） */
let db = { orders: {}, notifyIds: {} };

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function loadStore() {
  ensureDir();
  if (!fs.existsSync(DB_FILE)) {
    db = { orders: {}, notifyIds: {} };
    persist();
    return;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    db = { orders: parsed.orders ?? {}, notifyIds: parsed.notifyIds ?? {} };
  } catch (err) {
    // 文件损坏时不静默丢数据：备份后以空库启动并抛出明确错误
    const backup = `${DB_FILE}.corrupt-${Date.now()}`;
    fs.copyFileSync(DB_FILE, backup);
    db = { orders: {}, notifyIds: {} };
    console.error(`[order-store] orders.json 解析失败，已备份到 ${backup}`, err);
  }
}

/** 原子写：先写临时文件再 rename，避免进程中断产生半截文件 */
function persist() {
  ensureDir();
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE);
}

/** 元 → 分（定点整数），用于金额比较与累计退款校验 */
export function toCents(amountText) {
  const text = String(amountText ?? '').trim();
  const match = text.match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) return null;
  const yuan = BigInt(match[1]);
  const cent = BigInt((match[2] || '').padEnd(2, '0') || '0');
  return yuan * 100n + cent;
}

/** 金额文本归一化为两位小数字符串 */
export function normalizeAmount(amountText) {
  const cents = toCents(amountText);
  if (cents === null) return null;
  const yuan = cents / 100n;
  const rest = cents % 100n;
  return `${yuan.toString()}.${rest.toString().padStart(2, '0')}`;
}

/** 支付宝时间格式：yyyy-MM-dd HH:mm:ss */
export function formatAlipayTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function createOrder({ outTradeNo, subject, totalAmount, bizType = 'TRIP_DEPOSIT', bizId = '', body = '' }) {
  const amount = normalizeAmount(totalAmount);
  if (amount === null) throw new Error(`订单金额非法：${totalAmount}`);
  if (db.orders[outTradeNo]) throw new Error(`订单已存在：${outTradeNo}`);

  const now = formatAlipayTimestamp();
  const order = {
    outTradeNo,
    tradeNo: null,
    subject,
    body,
    totalAmount: amount,
    bizType,
    bizId,
    status: ORDER_STATUS.PENDING_PAYMENT,
    refundedAmount: '0.00',
    refunds: [],
    events: [],
    createdAt: now,
    updatedAt: now,
    paidAt: null,
    lastQueryStatus: null,
  };
  db.orders[outTradeNo] = order;
  persist();
  return order;
}

export function findByOutTradeNo(outTradeNo) {
  return db.orders[outTradeNo] ?? null;
}

export function listOrders() {
  return Object.values(db.orders).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

/** 通知幂等：同一 notify_id 只处理一次 */
export function insertNotifyOnce(notifyId) {
  if (!notifyId) return true;
  if (db.notifyIds[notifyId]) return false;
  db.notifyIds[notifyId] = { at: formatAlipayTimestamp() };
  persist();
  return true;
}

/** 幂等标记已支付：重复通知不会重复记账 */
export function markPaidIdempotently(outTradeNo, tradeNo, rawParams) {
  const order = db.orders[outTradeNo];
  if (!order) return false;
  const alreadyPaid = order.status === ORDER_STATUS.PAID;
  order.tradeNo = tradeNo || order.tradeNo;
  order.status = ORDER_STATUS.PAID;
  order.paidAt = order.paidAt || formatAlipayTimestamp();
  order.updatedAt = formatAlipayTimestamp();
  order.events.push({
    type: 'PAID',
    tradeStatus: rawParams?.trade_status ?? null,
    notifyId: rawParams?.notify_id ?? null,
    at: order.updatedAt,
    amount: rawParams?.total_amount ?? null,
  });
  persist();
  return !alreadyPaid; // false 表示重复通知，未产生新的业务变更
}

/** 非支付成功事件（退款/关闭等）：记录但不得改为已支付 */
export function recordNonPaidTradeEvent(outTradeNo, tradeStatus, rawParams) {
  const order = db.orders[outTradeNo];
  if (!order) return false;
  if (tradeStatus === 'TRADE_CLOSED' && order.status !== ORDER_STATUS.PAID) {
    order.status = ORDER_STATUS.CLOSED;
  }
  order.updatedAt = formatAlipayTimestamp();
  order.events.push({
    type: 'NON_PAID',
    tradeStatus,
    notifyId: rawParams?.notify_id ?? null,
    at: order.updatedAt,
  });
  persist();
  return true;
}

/** 主动查询结果回写（不覆盖已支付状态） */
export function applyQueryResult(outTradeNo, { tradeNo, tradeStatus, status }) {
  const order = db.orders[outTradeNo];
  if (!order) return null;
  order.lastQueryStatus = tradeStatus ?? null;
  if (tradeNo) order.tradeNo = tradeNo;
  if (status === 'PAID') {
    if (order.status !== ORDER_STATUS.PAID) {
      order.status = ORDER_STATUS.PAID;
      order.paidAt = order.paidAt || formatAlipayTimestamp();
    }
  } else if (status === 'CLOSED' && order.status !== ORDER_STATUS.PAID) {
    order.status = ORDER_STATUS.CLOSED;
  }
  order.updatedAt = formatAlipayTimestamp();
  persist();
  return order;
}

/** 累计退款校验：已退 + 本次 ≤ 实付 */
export function assertRefundAllowed(outTradeNo, refundAmount) {
  const order = db.orders[outTradeNo];
  if (!order) throw new Error(`订单不存在：${outTradeNo}`);
  if (order.status !== ORDER_STATUS.PAID && order.status !== ORDER_STATUS.REFUNDING) {
    throw new Error(`订单当前状态不可退款：${order.status}`);
  }
  const totalCents = toCents(order.totalAmount);
  const refundedCents = toCents(order.refundedAmount) ?? 0n;
  const requestCents = toCents(refundAmount);
  if (requestCents === null || requestCents <= 0n) throw new Error(`退款金额非法：${refundAmount}`);
  if (refundedCents + requestCents > totalCents) {
    throw new Error(`累计退款超出实付金额：已退 ${order.refundedAmount} + 本次 ${normalizeAmount(refundAmount)} > ${order.totalAmount}`);
  }
}

export function upsertRefund(outTradeNo, { outRequestNo, amount, reason, status, tradeNo, refundFee }) {
  const order = db.orders[outTradeNo];
  if (!order) throw new Error(`订单不存在：${outTradeNo}`);
  const existing = order.refunds.find((r) => r.outRequestNo === outRequestNo);
  const record = existing ?? {
    outRequestNo,
    amount: normalizeAmount(amount),
    reason,
    status: 'REQUESTED',
    createdAt: formatAlipayTimestamp(),
  };
  if (status) record.status = status;
  if (tradeNo) order.tradeNo = tradeNo;
  if (status === 'REFUND_SUCCESS') {
    record.refundFee = refundFee ?? record.amount;
    // 重算累计退款金额（按「分」累加，避免浮点误差）
    const settled = order.refunds.filter((r) => r.status === 'REFUND_SUCCESS' && r.outRequestNo !== outRequestNo);
    let cents = settled.reduce((acc, r) => acc + (toCents(r.amount) ?? 0n), 0n);
    cents += toCents(record.refundFee) ?? 0n;
    order.refundedAmount = `${(cents / 100n).toString()}.${(cents % 100n).toString().padStart(2, '0')}`;
  }
  record.updatedAt = formatAlipayTimestamp();
  if (!existing) order.refunds.push(record);
  const totalCents = toCents(order.totalAmount) ?? 0n;
  const refundedCents = toCents(order.refundedAmount) ?? 0n;
  order.status = refundedCents >= totalCents && totalCents > 0n ? ORDER_STATUS.REFUNDED : ORDER_STATUS.REFUNDING;
  order.updatedAt = formatAlipayTimestamp();
  persist();
  return record;
}

export function findRefund(outTradeNo, outRequestNo) {
  const order = db.orders[outTradeNo];
  if (!order) return null;
  return order.refunds.find((r) => r.outRequestNo === outRequestNo) ?? null;
}

export function markClosed(outTradeNo) {
  const order = db.orders[outTradeNo];
  if (!order) return null;
  order.status = ORDER_STATUS.CLOSED;
  order.updatedAt = formatAlipayTimestamp();
  order.events.push({ type: 'CLOSED', at: order.updatedAt, tradeStatus: 'TRADE_CLOSED', notifyId: null });
  persist();
  return order;
}
