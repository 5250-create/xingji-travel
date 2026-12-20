/**
 * 支付宝服务能力封装（AI 网页应用收款）
 * ------------------------------------------------------------
 * 接口覆盖：alipay.trade.page.pay（下单）/ trade.query（查询）/
 *           trade.refund（退款）/ trade.fastpay.refund.query（退款查询）/ trade.close（关闭）
 *
 * 关键约定（务必遵守）：
 * - 下单是页面跳转类 API，必须用 pageExec(method, 'POST', ...)，禁止用 exec()
 * - pageExec 返回 HTML <form> 字符串，前端必须渲染并自动提交，不能用 URL 跳转
 * - 验签必须用 SDK 的 checkNotifySignV2，禁止手写 RSA 验签
 * - 没有公网 HTTPS notify_url 时直接省略该字段，不传 undefined / 空串 / 占位 URL
 */
import { AlipaySdk } from 'alipay-sdk';
import { getAlipayConfig, toSdkConfig } from './alipay-config.mjs';
import { normalizeAmount, toCents } from './order-store.mjs';

/** SDK 实例按配置缓存（配置不变时复用） */
let cachedSdk = null;
let cachedKey = '';

export function getAlipaySdk() {
  const config = getAlipayConfig();
  const key = `${config.appId}|${config.gateway}|${config.signType}`;
  if (!cachedSdk || key !== cachedKey) {
    cachedSdk = new AlipaySdk(toSdkConfig(config));
    cachedKey = key;
  }
  return cachedSdk;
}

/** 生成本地商户订单号（商户侧唯一） */
export function generateOutTradeNo(prefix = 'XJ') {
  const stamp = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14);
  const rand = Math.floor(Math.random() * 1e6).toString().padStart(6, '0');
  return `${prefix}${stamp}${rand}`;
}

/** 下单参数校验：金额范围 [0.01, 100000000] */
export function assertAmount(amountText) {
  const amount = normalizeAmount(amountText);
  if (amount === null) {
    const err = new Error(`金额格式非法：${amountText}（应为最多两位小数的正数）`);
    err.code = 'INVALID_AMOUNT';
    throw err;
  }
  const cents = toCents(amount);
  if (cents < 1n || cents > 10000000000n) {
    const err = new Error(`金额超出允许范围 [0.01, 100000000]：${amount}`);
    err.code = 'INVALID_AMOUNT';
    throw err;
  }
  return amount;
}

/**
 * 创建网页支付订单
 * @returns {Promise<{outTradeNo:string, paymentHtml:string, notifyUrl:string|null}>}
 */
export async function createPagePayment({ outTradeNo, subject, amount, body = '' }) {
  const config = getAlipayConfig();
  const sdk = getAlipaySdk();
  const totalAmount = assertAmount(amount);

  const params = {
    bizContent: {
      out_trade_no: outTradeNo,
      total_amount: totalAmount,
      subject,
      product_code: 'FAST_INSTANT_TRADE_PAY',
      ...(body ? { body } : {}),
    },
    // 同步回跳：用户未关闭同步回跳时默认传入，指向本项目真实 GET 路由
    returnUrl: config.returnUrl,
  };
  // 仅当配置了公网 HTTPS 通知地址时才传入，避免占位值导致异常
  if (config.notifyUrl) params.notifyUrl = config.notifyUrl;

  // 页面跳转类 API：pageExec + POST，返回 HTML form 字符串
  const paymentHtml = sdk.pageExec('alipay.trade.page.pay', 'POST', params);
  return { outTradeNo, paymentHtml, notifyUrl: config.notifyUrl || null };
}

/** 支付宝交易状态 → 业务状态映射 */
export function mapTradeStatus(tradeStatus) {
  switch (tradeStatus) {
    case 'TRADE_SUCCESS':
    case 'TRADE_FINISHED':
      return 'PAID';
    case 'WAIT_BUYER_PAY':
      return 'PENDING_PAYMENT';
    case 'TRADE_CLOSED':
      return 'CLOSED';
    default:
      return 'UNKNOWN';
  }
}

/** 交易查询（补偿查询 / 支付结果确认的唯一可信兜底） */
export async function queryTrade({ outTradeNo, tradeNo }) {
  const sdk = getAlipaySdk();
  const bizContent = tradeNo ? { trade_no: tradeNo } : { out_trade_no: outTradeNo };
  const result = await sdk.exec('alipay.trade.query', { bizContent });
  return {
    ok: result.code === '10000',
    code: result.code,
    msg: result.msg,
    subCode: result.subCode ?? result.sub_code ?? null,
    subMsg: result.subMsg ?? result.sub_msg ?? null,
    tradeNo: result.tradeNo ?? result.trade_no ?? null,
    outTradeNo: result.outTradeNo ?? result.out_trade_no ?? outTradeNo ?? null,
    tradeStatus: result.tradeStatus ?? result.trade_status ?? null,
    businessStatus: mapTradeStatus(result.tradeStatus ?? result.trade_status),
  };
}

/** 退款：新退款用新 out_request_no，失败重试必须复用原编号与原参数 */
export async function refundTrade({ outTradeNo, tradeNo, refundAmount, outRequestNo, reason = '' }) {
  const sdk = getAlipaySdk();
  const amount = assertAmount(refundAmount);
  const bizContent = {
    ...(tradeNo ? { trade_no: tradeNo } : { out_trade_no: outTradeNo }),
    refund_amount: amount,
    out_request_no: outRequestNo,
    ...(reason ? { refund_reason: reason } : {}),
  };
  const result = await sdk.exec('alipay.trade.refund', { bizContent });
  return {
    ok: result.code === '10000',
    code: result.code,
    msg: result.msg,
    subCode: result.subCode ?? result.sub_code ?? null,
    subMsg: result.subMsg ?? result.sub_msg ?? null,
    tradeNo: result.tradeNo ?? result.trade_no ?? null,
    // fund_change=Y 才表示资金发生变化；N/缺失时必须用同一 out_request_no 退款查询确认
    fundChange: result.fundChange ?? result.fund_change ?? null,
    refundFee: result.refundFee ?? result.refund_fee ?? null,
  };
}

/** 退款查询：只有 refund_status=REFUND_SUCCESS 表示退款成功 */
export async function queryRefund({ outTradeNo, tradeNo, outRequestNo }) {
  const sdk = getAlipaySdk();
  const bizContent = {
    ...(tradeNo ? { trade_no: tradeNo } : { out_trade_no: outTradeNo }),
    out_request_no: outRequestNo,
  };
  const result = await sdk.exec('alipay.trade.fastpay.refund.query', { bizContent });
  const refundStatus = result.refundStatus ?? result.refund_status ?? null;
  return {
    ok: result.code === '10000',
    code: result.code,
    msg: result.msg,
    subCode: result.subCode ?? result.sub_code ?? null,
    subMsg: result.subMsg ?? result.sub_msg ?? null,
    refundStatus,
    refundSuccess: refundStatus === 'REFUND_SUCCESS',
    refundAmount: result.refundAmount ?? result.refund_amount ?? null,
  };
}

/** 关闭未支付交易 */
export async function closeTrade({ outTradeNo, tradeNo }) {
  const sdk = getAlipaySdk();
  const bizContent = tradeNo ? { trade_no: tradeNo } : { out_trade_no: outTradeNo };
  const result = await sdk.exec('alipay.trade.close', { bizContent });
  return {
    ok: result.code === '10000',
    code: result.code,
    msg: result.msg,
    subCode: result.subCode ?? result.sub_code ?? null,
    subMsg: result.subMsg ?? result.sub_msg ?? null,
    tradeNo: result.tradeNo ?? result.trade_no ?? null,
  };
}

/** 异步通知验签：使用 SDK 实际 API，禁止手写验签实现 */
export function verifyNotifySign(params) {
  const sdk = getAlipaySdk();
  if (typeof sdk.checkNotifySignV2 !== 'function') {
    const err = new Error('当前 alipay-sdk 未暴露 checkNotifySignV2，请确认 SDK 版本');
    err.code = 'SDK_API_MISSING';
    throw err;
  }
  return Boolean(sdk.checkNotifySignV2(params));
}
