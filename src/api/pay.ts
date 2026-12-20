/**
 * 支付 API 客户端（/api/pay → Vite 代理 → Express 服务 3001）
 * ------------------------------------------------------------
 * 前端只负责「发起下单」与「展示状态」：
 * - 金额、订单号一律由服务端生成与校验，前端不做任何可信计算
 * - 支付结果以服务端 /status 查询结果为准，不信任同步回跳 URL 上的参数
 */

/** 订单状态（与 server/order-store.mjs 的 ORDER_STATUS 保持一致） */
export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'CLOSED'
  | 'REFUNDING'
  | 'REFUNDED'
  | 'FAILED';

export interface RefundRecord {
  outRequestNo: string;
  amount: string;
  reason: string;
  status: 'REQUESTED' | 'REFUND_SUCCESS' | 'REFUND_FAIL';
  createdAt: string;
  updatedAt?: string;
  refundFee?: string;
}

export interface PayOrder {
  outTradeNo: string;
  tradeNo: string | null;
  subject: string;
  body: string;
  totalAmount: string;
  bizType: string;
  bizId: string;
  status: OrderStatus;
  refundedAmount: string;
  refunds: RefundRecord[];
  events: { type: string; tradeStatus: string | null; notifyId: string | null; at: string; amount?: string | null }[];
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  lastQueryStatus: string | null;
}

/** 交易查询结果（服务端主动查询支付宝后的归一化结果） */
export interface TradeQuery {
  ok: boolean;
  code?: string;
  msg?: string;
  subCode?: string | null;
  subMsg?: string | null;
  tradeNo?: string | null;
  outTradeNo?: string | null;
  tradeStatus?: string | null;
  businessStatus?: 'PAID' | 'PENDING_PAYMENT' | 'CLOSED' | 'UNKNOWN';
  error?: string;
}

export interface PayConfig {
  sandbox: boolean;
  gateway: string;
  returnUrl: string;
  notifyUrlConfigured: boolean;
  sellerConfigured: boolean;
}

/** 统一错误对象：携带服务端返回的 code，便于区分「未配置密钥」「服务未启动」等场景 */
export class PayError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

/**
 * 统一请求封装
 * - 网络层失败统一归类为 PAY_SERVER_UNREACHABLE，提示用户启动支付服务
 * - 业务失败使用服务端返回的 code（如 ALIPAY_CONFIG_MISSING）
 */
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    });
  } catch {
    throw new PayError('PAY_SERVER_UNREACHABLE', '无法连接支付服务');
  }

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new PayError('BAD_RESPONSE', '支付服务返回了非 JSON 内容');
  }

  const payload = data as { ok?: boolean; error?: { code?: string; message?: string } } & T;
  if (!res.ok || payload.ok === false) {
    const err = payload.error;
    throw new PayError(err?.code || 'PAY_FAILED', err?.message || '支付请求失败');
  }
  return payload as T;
}

/** 创建订单，返回支付宝自动提交表单 HTML */
export function createOrder(params: {
  subject: string;
  amount: string;
  bizType?: string;
  bizId?: string;
  body?: string;
}): Promise<{ ok: true; outTradeNo: string; paymentHtml: string; notifyUrl: string | null }> {
  return request('/api/pay/create', { method: 'POST', body: JSON.stringify(params) });
}

/** 查询订单状态（服务端在非终态时会主动调用 alipay.trade.query 兜底） */
export function queryOrderStatus(
  outTradeNo: string
): Promise<{ ok: true; order: PayOrder; query: TradeQuery | null }> {
  return request(`/api/pay/status/${encodeURIComponent(outTradeNo)}`);
}

/** 订单列表 */
export function listOrders(): Promise<{ ok: true; orders: PayOrder[] }> {
  return request('/api/pay/orders');
}

/** 关闭未支付交易 */
export function closeOrder(outTradeNo: string): Promise<{ ok: true; order: PayOrder }> {
  return request('/api/pay/close', { method: 'POST', body: JSON.stringify({ outTradeNo }) });
}

/** 全额/部分退款 */
export function refundOrder(params: {
  outTradeNo: string;
  amount: string;
  reason?: string;
}): Promise<{ ok: true; refund: RefundRecord; fundChange: string | null; outRequestNo: string }> {
  return request('/api/pay/refund', { method: 'POST', body: JSON.stringify(params) });
}

/** 运行时配置（不含任何密钥），用于前端提示当前是沙箱还是生产 */
export function getPayConfig(): Promise<{ ok: true } & PayConfig> {
  return request('/api/pay/config');
}
