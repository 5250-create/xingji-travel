/**
 * 支付路由（AI 网页应用收款）
 * ------------------------------------------------------------
 * POST /api/pay/create          创建订单并返回支付宝支付表单 HTML
 * GET  /api/pay/status/:no      订单状态（本地非终态时主动查询支付宝兜底）
 * POST /api/pay/notify          支付宝异步通知（表单提交，非 JSON）
 * POST /api/pay/refund          退款
 * GET  /api/pay/refund/query    退款查询
 * POST /api/pay/close           关闭未支付交易
 * GET  /api/pay/orders          订单列表
 * GET  /api/pay/config          当前运行模式（不含任何密钥，供前端提示）
 */
import express from 'express';
import {
  assertAmount,
  closeTrade,
  createPagePayment,
  generateOutTradeNo,
  queryRefund,
  queryTrade,
  refundTrade,
  verifyNotifySign,
} from '../alipay-service.mjs';
import { getAlipayConfig } from '../alipay-config.mjs';
import {
  applyQueryResult,
  assertRefundAllowed,
  createOrder,
  findByOutTradeNo,
  findRefund,
  formatAlipayTimestamp,
  insertNotifyOnce,
  listOrders,
  markClosed,
  markPaidIdempotently,
  normalizeAmount,
  recordNonPaidTradeEvent,
  upsertRefund,
  ORDER_STATUS,
} from '../order-store.mjs';

/** 业务异常：携带 code，便于前端区分处理 */
class BizError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

/** 通知日志脱敏：移除签名等敏感字段 */
function sanitize(params) {
  const { sign, sign_type, ...safe } = params || {};
  return safe;
}

/** 判断是否付款成功通知（排除退款/关单/分账等事件） */
function isPaidTradeNotification(params) {
  const paid = params.trade_status === 'TRADE_SUCCESS' || params.trade_status === 'TRADE_FINISHED';
  return paid && !params.out_biz_no && !params.gmt_refund && !params.refund_fee;
}

export function createPayRouter() {
  const router = express.Router();
  router.use(express.json());
  router.use(express.urlencoded({ extended: false }));

  // ---------------- 下单 ----------------
  router.post('/create', async (req, res, next) => {
    try {
      const { subject, amount, bizType, bizId, body } = req.body || {};
      if (!subject || typeof subject !== 'string' || !subject.trim()) {
        throw new BizError('INVALID_SUBJECT', '订单标题不能为空');
      }
      const totalAmount = assertAmount(amount);
      const outTradeNo = generateOutTradeNo();

      // 顺序要求：pageExec 是本地签名（不发网络请求），先签后落库。
      // 若签名/配置失败直接抛错，不会在本地留下无法支付的脏订单。
      const { paymentHtml, notifyUrl } = await createPagePayment({
        outTradeNo,
        subject: subject.trim(),
        amount: totalAmount,
        body,
      });
      // 签名成功后再落本地订单，保证后续通知与查询都能匹配到本地记录
      createOrder({ outTradeNo, subject: subject.trim(), totalAmount, bizType, bizId, body });

      res.json({ ok: true, outTradeNo, paymentHtml, notifyUrl });
    } catch (err) {
      next(err);
    }
  });

  // ---------------- 订单状态（含主动查询兜底） ----------------
  router.get('/status/:outTradeNo', async (req, res, next) => {
    try {
      const { outTradeNo } = req.params;
      const order = findByOutTradeNo(outTradeNo);
      if (!order) throw new BizError('ORDER_NOT_FOUND', '订单不存在', 404);

      // 本地非终态时调用 alipay.trade.query 补偿查询，避免依赖不可信的同步回跳参数
      let query = null;
      if (order.status !== ORDER_STATUS.PAID && order.status !== ORDER_STATUS.CLOSED) {
        try {
          query = await queryTrade({ outTradeNo, tradeNo: order.tradeNo });
          applyQueryResult(outTradeNo, query);
        } catch (err) {
          // 查询失败不影响返回本地状态，但必须标记结果未知
          query = { ok: false, error: err.message };
        }
      }

      res.json({ ok: true, order: findByOutTradeNo(outTradeNo), query });
    } catch (err) {
      next(err);
    }
  });

  // ---------------- 异步通知 ----------------
  // 注意：支付宝以 application/x-www-form-urlencoded POST 表单通知，不能用 JSON 解析
  router.post('/notify', async (req, res) => {
    const params = { ...(req.body || {}) };
    try {
      const config = getAlipayConfig();

      // 1) 用通知中的 app_id 选择运行时配置（不表示信任通知内容）
      if (!params.app_id || params.app_id !== config.appId) {
        console.warn('[alipay.notify] app_id 不匹配', { received: params.app_id });
        return res.type('text/plain').send('fail');
      }

      // 2) 验签：必须使用 SDK 验签能力
      let signOk = false;
      try {
        signOk = verifyNotifySign(params);
      } catch (err) {
        console.error('[alipay.notify] 验签异常', err.message);
        return res.type('text/plain').send('fail');
      }
      if (!signOk) {
        console.warn('[alipay.notify] 验签失败', sanitize(params));
        return res.type('text/plain').send('fail');
      }

      // 3) 业务字段校验：app_id / out_trade_no / total_amount / seller
      const order = findByOutTradeNo(params.out_trade_no);
      if (!order) {
        console.warn('[alipay.notify] 订单不存在', sanitize(params));
        return res.type('text/plain').send('fail');
      }
      if (normalizeAmount(params.total_amount) !== normalizeAmount(order.totalAmount)) {
        console.warn('[alipay.notify] 金额不一致', sanitize(params));
        return res.type('text/plain').send('fail');
      }
      const sellerOk = (config.sellerId && params.seller_id === config.sellerId)
        || (config.sellerEmail && params.seller_email === config.sellerEmail);
      if ((config.sellerId || config.sellerEmail) && !sellerOk) {
        console.warn('[alipay.notify] seller 校验失败', sanitize(params));
        return res.type('text/plain').send('fail');
      }
      if (!config.sellerId && !config.sellerEmail) {
        // 未配置 seller 时不做 seller 校验，但明确记录（生产上线前必须配置 ALIPAY_SELLER_ID）
        console.warn('[alipay.notify] 未配置 ALIPAY_SELLER_ID / ALIPAY_SELLER_EMAIL，跳过 seller 校验（生产环境必须配置）');
      }

      // 4) 幂等：同一 notify_id 只处理一次
      if (!insertNotifyOnce(params.notify_id)) {
        return res.type('text/plain').send('success');
      }

      // 5) 状态更新：仅付款成功事件才标记已支付
      if (isPaidTradeNotification(params)) {
        markPaidIdempotently(order.outTradeNo, params.trade_no, params);
        console.log(`[alipay.notify] 订单已支付 ${order.outTradeNo} @ ${formatAlipayTimestamp()}`);
      } else {
        recordNonPaidTradeEvent(order.outTradeNo, params.trade_status, params);
        console.log(`[alipay.notify] 非支付事件 ${order.outTradeNo} status=${params.trade_status}`);
      }

      // 6) 返回纯文本 success，否则支付宝会按策略重试
      return res.type('text/plain').send('success');
    } catch (err) {
      console.error('[alipay.notify] 处理异常', err.message, sanitize(params));
      return res.type('text/plain').send('fail');
    }
  });

  // ---------------- 退款 ----------------
  router.post('/refund', async (req, res, next) => {
    try {
      const { outTradeNo, amount, reason } = req.body || {};
      if (!outTradeNo) throw new BizError('INVALID_PARAM', 'outTradeNo 不能为空');
      const order = findByOutTradeNo(outTradeNo);
      if (!order) throw new BizError('ORDER_NOT_FOUND', '订单不存在', 404);

      // 调用前校验累计退款不超过实付金额（定点比较）
      assertRefundAllowed(outTradeNo, amount);

      // 新退款使用新编号；同一笔退款失败重试时必须复用此编号
      const outRequestNo = `R${outTradeNo}${Date.now().toString().slice(-6)}`;
      const result = await refundTrade({
        outTradeNo,
        tradeNo: order.tradeNo,
        refundAmount: amount,
        outRequestNo,
        reason,
      });
      if (!result.ok) {
        throw new BizError('REFUND_FAILED', `退款受理失败：${result.subMsg || result.msg || result.code}`, 502);
      }

      // fund_change=Y 表示资金已变化；N 或缺失时必须用同一 out_request_no 退款查询确认
      const status = result.fundChange === 'Y' ? 'REFUND_SUCCESS' : 'REFUND_PENDING';
      const record = upsertRefund(outTradeNo, {
        outRequestNo,
        amount,
        reason,
        status: result.fundChange === 'Y' ? 'REFUND_SUCCESS' : 'REQUESTED',
        tradeNo: result.tradeNo,
        refundFee: result.refundFee,
      });

      res.json({ ok: true, refund: record, fundChange: result.fundChange ?? null, outRequestNo });
    } catch (err) {
      next(err);
    }
  });

  // ---------------- 退款查询 ----------------
  router.get('/refund/query', async (req, res, next) => {
    try {
      const { outTradeNo, outRequestNo } = req.query;
      if (!outTradeNo || !outRequestNo) throw new BizError('INVALID_PARAM', 'outTradeNo 与 outRequestNo 均为必填');
      const order = findByOutTradeNo(outTradeNo);
      if (!order) throw new BizError('ORDER_NOT_FOUND', '订单不存在', 404);

      const result = await queryRefund({ outTradeNo, tradeNo: order.tradeNo, outRequestNo });
      if (result.ok && result.refundSuccess) {
        upsertRefund(outTradeNo, {
          outRequestNo,
          amount: result.refundAmount ?? findRefund(outTradeNo, outRequestNo)?.amount ?? '0.00',
          status: 'REFUND_SUCCESS',
          tradeNo: order.tradeNo,
          refundFee: result.refundAmount,
        });
      }
      res.json({ ok: true, query: result, refund: findRefund(outTradeNo, outRequestNo) });
    } catch (err) {
      next(err);
    }
  });

  // ---------------- 关闭交易 ----------------
  router.post('/close', async (req, res, next) => {
    try {
      const { outTradeNo } = req.body || {};
      if (!outTradeNo) throw new BizError('INVALID_PARAM', 'outTradeNo 不能为空');
      const order = findByOutTradeNo(outTradeNo);
      if (!order) throw new BizError('ORDER_NOT_FOUND', '订单不存在', 404);
      if (order.status === ORDER_STATUS.PAID) {
        throw new BizError('ORDER_PAID', '订单已支付，请使用退款接口');
      }

      const result = await closeTrade({ outTradeNo, tradeNo: order.tradeNo });
      if (!result.ok) {
        throw new BizError('CLOSE_FAILED', `关闭失败：${result.subMsg || result.msg || result.code}`, 502);
      }
      markClosed(outTradeNo);
      res.json({ ok: true, order: findByOutTradeNo(outTradeNo) });
    } catch (err) {
      next(err);
    }
  });

  // ---------------- 订单列表 ----------------
  router.get('/orders', (req, res, next) => {
    try {
      res.json({ ok: true, orders: listOrders() });
    } catch (err) {
      next(err);
    }
  });

  // ---------------- 运行模式（不含密钥） ----------------
  router.get('/config', (req, res) => {
    try {
      const config = getAlipayConfig();
      res.json({
        ok: true,
        sandbox: config.sandbox,
        gateway: config.gateway,
        returnUrl: config.returnUrl,
        notifyUrlConfigured: Boolean(config.notifyUrl),
        sellerConfigured: Boolean(config.sellerId || config.sellerEmail),
      });
    } catch (err) {
      res.status(500).json({ ok: false, error: { code: err.code || 'CONFIG_ERROR', message: err.message } });
    }
  });

  return router;
}

/** 统一错误处理：脱敏后返回，不泄露密钥等敏感信息 */
export function payErrorHandler(err, req, res, next) {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = status === 500 ? '服务端内部错误' : err.message;
  if (status === 500) console.error('[pay.error]', err);
  res.status(status).json({ ok: false, error: { code, message } });
}
