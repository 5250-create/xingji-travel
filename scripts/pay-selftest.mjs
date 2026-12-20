/**
 * 支付链路自检脚本
 * ------------------------------------------------------------
 * 运行：node scripts/pay-selftest.mjs [--base http://127.0.0.1:3001]
 *
 * 覆盖两类验证（均不需要真实密钥即可运行）：
 * A. 订单状态机：创建 → 支付（幂等）→ 退款累计 → 关闭，含金额定点比较
 * B. 异步通知安全边界：未签名 / 伪造签名的通知必须被拒（返回 fail）
 *
 * 说明：支付宝的异步通知由支付宝私钥签名，商户无法伪造，
 *      因此本地只能验证「非法通知必须被拒绝」，不能伪造成功通知。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const argBase = process.argv.indexOf('--base');
const BASE = argBase > -1 ? process.argv[argBase + 1] : 'http://127.0.0.1:3001';

// 用临时目录隔离，避免污染真实订单数据
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xingji-pay-test-'));
process.env.PAY_DATA_DIR = tmpDir;

const store = await import('../server/order-store.mjs');

let passed = 0;
let failed = 0;

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    console.log(`  FAIL  ${name}${detail ? ` -> ${detail}` : ''}`);
  }
}

function expectThrow(name, fn) {
  try {
    fn();
    check(name, false, 'expected to throw but did not');
  } catch (err) {
    check(name, true);
    return err;
  }
  return null;
}

console.log('\n[A] 订单状态机验证');
store.loadStore();

// A1 金额定点比较（避免浮点误差）
check('金额归一化 0.1 -> 0.10', store.normalizeAmount('0.1') === '0.10', store.normalizeAmount('0.1'));
check('金额归一化 99 -> 99.00', store.normalizeAmount('99') === '99.00', store.normalizeAmount('99'));
check('非法金额返回 null', store.normalizeAmount('12.345') === null);
check('非法金额 abc 返回 null', store.normalizeAmount('abc') === null);

// A2 创建订单
const outTradeNo = 'TEST202601010000000001';
const order = store.createOrder({
  outTradeNo,
  subject: '自检订单',
  totalAmount: '29.90',
  bizType: 'TRIP_PACKAGE',
});
check('新建订单为待支付', order.status === 'PENDING_PAYMENT', order.status);
check('订单金额已归一化', order.totalAmount === '29.90', order.totalAmount);
expectThrow('重复订单号应拒绝', () =>
  store.createOrder({ outTradeNo, subject: '重复', totalAmount: '1.00' })
);

// A3 支付幂等：第一次返回 true，重复通知返回 false
const first = store.markPaidIdempotently(outTradeNo, 'ALIPAY-TRADE-001', {
  trade_status: 'TRADE_SUCCESS',
  notify_id: 'notify-001',
  total_amount: '29.90',
});
const again = store.markPaidIdempotently(outTradeNo, 'ALIPAY-TRADE-001', {
  trade_status: 'TRADE_SUCCESS',
  notify_id: 'notify-001',
  total_amount: '29.90',
});
check('首次支付标记返回 true', first === true);
check('重复通知返回 false（幂等）', again === false);
check('订单状态为已支付', store.findByOutTradeNo(outTradeNo).status === 'PAID');
check('已记录支付宝交易号', store.findByOutTradeNo(outTradeNo).tradeNo === 'ALIPAY-TRADE-001');

// A4 notify_id 去重
check('notify_id 首次写入 true', store.insertNotifyOnce('notify-001') === true);
check('notify_id 重复写入 false', store.insertNotifyOnce('notify-001') === false);

// A5 退款累计校验
expectThrow('超额退款应被拒绝', () => store.assertRefundAllowed(outTradeNo, '30.00'));
expectThrow('非法退款金额应被拒绝', () => store.assertRefundAllowed(outTradeNo, '0'));
expectThrow('非数字退款金额应被拒绝', () => store.assertRefundAllowed(outTradeNo, 'abc'));

// A6 全额退款后状态与累计金额
store.assertRefundAllowed(outTradeNo, '29.90');
store.upsertRefund(outTradeNo, {
  outRequestNo: 'R001',
  amount: '29.90',
  reason: '自检',
  status: 'REFUND_SUCCESS',
  refundFee: '29.90',
});
const refunded = store.findByOutTradeNo(outTradeNo);
check('全额退款后状态为 REFUNDED', refunded.status === 'REFUNDED', refunded.status);
check('累计退款金额为 29.90', refunded.refundedAmount === '29.90', refunded.refundedAmount);

// A7 未支付订单收到 TRADE_CLOSED 事件 -> 关闭
const closeNo = 'TEST202601010000000002';
store.createOrder({ outTradeNo: closeNo, subject: '待关闭', totalAmount: '0.01' });
store.recordNonPaidTradeEvent(closeNo, 'TRADE_CLOSED', { notify_id: 'notify-002' });
check('未支付订单收到关闭事件后为 CLOSED', store.findByOutTradeNo(closeNo).status === 'CLOSED');

// A8 已支付订单不会被关闭事件覆盖
const paidNo = 'TEST202601010000000003';
store.createOrder({ outTradeNo: paidNo, subject: '已支付', totalAmount: '1.00' });
store.markPaidIdempotently(paidNo, 'ALIPAY-TRADE-003', { trade_status: 'TRADE_SUCCESS' });
store.recordNonPaidTradeEvent(paidNo, 'TRADE_CLOSED', {});
check('已支付订单不被关闭事件覆盖', store.findByOutTradeNo(paidNo).status === 'PAID');

// A9 主动查询结果回写
const qNo = 'TEST202601010000000004';
store.createOrder({ outTradeNo: qNo, subject: '查询回写', totalAmount: '1.00' });
store.applyQueryResult(qNo, { tradeNo: 'ALIPAY-TRADE-004', tradeStatus: 'TRADE_SUCCESS', status: 'PAID' });
check('主动查询到已支付后回写 PAID', store.findByOutTradeNo(qNo).status === 'PAID');

console.log('\n[B] 异步通知安全边界验证（伪造通知必须被拒绝）');
async function postNotify(payload) {
  const body = new URLSearchParams(payload).toString();
  const res = await fetch(`${BASE}/api/pay/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  return { status: res.status, text: (await res.text()).trim() };
}

try {
  const forged = await postNotify({
    out_trade_no: outTradeNo,
    trade_status: 'TRADE_SUCCESS',
    total_amount: '29.90',
    app_id: '0000000000000000',
    notify_id: 'forged-1',
    sign: 'ZmFrZQ==', // 伪造签名
    sign_type: 'RSA2',
  });
  check('伪造通知返回 fail', forged.text === 'fail', `status=${forged.status} body=${forged.text}`);

  const unsigned = await postNotify({
    out_trade_no: outTradeNo,
    trade_status: 'TRADE_SUCCESS',
    total_amount: '29.90',
    notify_id: 'forged-2',
  });
  check('无签名通知返回 fail', unsigned.text === 'fail', `status=${unsigned.status} body=${unsigned.text}`);
} catch (err) {
  check('通知接口可达', false, err.message);
  console.log('  提示：请先运行 npm run server 后再执行本脚本');
}

// 清理临时数据
fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n结果：PASS ${passed} / FAIL ${failed}\n`);
process.exit(failed === 0 ? 0 : 1);
