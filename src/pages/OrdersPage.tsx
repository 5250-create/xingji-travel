import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, RefreshCw, Wallet } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { toast } from '@/components/ui/Toast';
import { useT } from '@/i18n';
import { closeOrder, listOrders, queryOrderStatus, refundOrder, type OrderStatus, type PayOrder } from '@/api/pay';

/** 订单状态 → 徽章配色与文案键 */
const STATUS_META: Record<OrderStatus, { color: string; key: 'orders.paid' | 'orders.pending' | 'orders.closedSt' | 'orders.refunding' | 'orders.refunded' | 'orders.failed' }> = {
  PAID: { color: 'brand', key: 'orders.paid' },
  PENDING_PAYMENT: { color: 'amber', key: 'orders.pending' },
  CLOSED: { color: 'slate', key: 'orders.closedSt' },
  REFUNDING: { color: 'sky', key: 'orders.refunding' },
  REFUNDED: { color: 'violet', key: 'orders.refunded' },
  FAILED: { color: 'rose', key: 'orders.failed' },
};

export default function OrdersPage() {
  const { lang, t } = useT();
  const [orders, setOrders] = useState<PayOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyNo, setBusyNo] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await listOrders();
      setOrders(res.orders);
    } catch {
      toast(t('pay.serverDown'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    load();
  }, [load]);

  /** 刷新单笔：服务端会主动调用 alipay.trade.query 补偿，不依赖通知 */
  async function handleRefresh(outTradeNo: string) {
    setBusyNo(outTradeNo);
    try {
      const res = await queryOrderStatus(outTradeNo);
      setOrders((prev) => prev.map((o) => (o.outTradeNo === outTradeNo ? res.order : o)));
      toast(t('orders.refresh'));
    } catch (err) {
      toast((err as Error).message);
    } finally {
      setBusyNo(null);
    }
  }

  async function handleClose(outTradeNo: string) {
    if (!window.confirm(t('orders.confirmClose'))) return;
    setBusyNo(outTradeNo);
    try {
      const res = await closeOrder(outTradeNo);
      setOrders((prev) => prev.map((o) => (o.outTradeNo === outTradeNo ? res.order : o)));
    } catch (err) {
      toast((err as Error).message);
    } finally {
      setBusyNo(null);
    }
  }

  async function handleRefund(order: PayOrder) {
    if (!window.confirm(t('orders.confirmRefund'))) return;
    setBusyNo(order.outTradeNo);
    try {
      await refundOrder({ outTradeNo: order.outTradeNo, amount: order.totalAmount, reason: '用户申请退款' });
      // 退款受理后回查一次，刷新累计退款与状态
      const res = await queryOrderStatus(order.outTradeNo);
      setOrders((prev) => prev.map((o) => (o.outTradeNo === order.outTradeNo ? res.order : o)));
      toast(t('orders.refunding'));
    } catch (err) {
      toast((err as Error).message);
    } finally {
      setBusyNo(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-ink-400">
        <Loader2 size={22} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-fade-up">
      <header className="flex items-center justify-between">
        <h1 className="font-hand text-2xl font-bold text-ink-700">{t('orders.title')}</h1>
        <Link to="/pay">
          <Button variant="secondary" size="sm">
            <Wallet size={14} />
            {t('pay.title')}
          </Button>
        </Link>
      </header>

      {orders.length === 0 ? (
        <div className="mt-10 text-center text-sm text-ink-400">{t('orders.empty')}</div>
      ) : (
        <ul className="mt-5 space-y-3">
          {orders.map((order) => {
            const meta = STATUS_META[order.status] ?? STATUS_META.FAILED;
            const busy = busyNo === order.outTradeNo;
            return (
              <li key={order.outTradeNo} className="rounded-2xl border border-[#e8dcc8] bg-paper-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink-700">{order.subject}</div>
                    <div className="mt-1 break-all text-[11px] text-ink-400">{order.outTradeNo}</div>
                  </div>
                  <Badge color={meta.color}>{t(meta.key)}</Badge>
                </div>

                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <div className="font-hand text-2xl font-bold text-brand-600">¥{order.totalAmount}</div>
                    {Number(order.refundedAmount) > 0 && (
                      <div className="text-[11px] text-ink-400">
                        {t('orders.refundedAmount', { amount: order.refundedAmount })}
                      </div>
                    )}
                  </div>
                  <div className="text-right text-[11px] text-ink-400">
                    <div>{order.createdAt}</div>
                    {order.paidAt && <div>{order.paidAt}</div>}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => handleRefresh(order.outTradeNo)}>
                    <RefreshCw size={12} className={busy ? 'animate-spin' : ''} />
                    {t('orders.refresh')}
                  </Button>
                  {order.status === 'PENDING_PAYMENT' && (
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => handleClose(order.outTradeNo)}>
                      {t('orders.close')}
                    </Button>
                  )}
                  {order.status === 'PAID' && (
                    <Button size="sm" variant="danger" disabled={busy} onClick={() => handleRefund(order)}>
                      {t('orders.refund')}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-6 text-center text-[11px] text-ink-400">
        {lang === 'zh'
          ? '订单状态以服务端主动查询结果为准，异步通知仅作加速'
          : 'Order status comes from server-side queries; async notify only accelerates it'}
      </p>
    </div>
  );
}
