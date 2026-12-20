import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, HelpCircle, Loader2, XCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useT } from '@/i18n';
import { queryOrderStatus, type OrderStatus } from '@/api/pay';

/** 状态 → 展示配置（图标 / 标题 / 描述） */
const RESULT_MAP: Record<
  'PAID' | 'PENDING' | 'CLOSED' | 'UNKNOWN',
  { icon: typeof CheckCircle2; tone: string; titleKey: 'pay.result.paid' | 'pay.result.pending' | 'pay.result.closed' | 'pay.result.unknown'; descKey: 'pay.result.paidDesc' | 'pay.result.pendingDesc' | 'pay.result.closedDesc' | 'pay.result.unknownDesc' }
> = {
  PAID: { icon: CheckCircle2, tone: 'text-emerald-500', titleKey: 'pay.result.paid', descKey: 'pay.result.paidDesc' },
  PENDING: { icon: Clock, tone: 'text-amber-500', titleKey: 'pay.result.pending', descKey: 'pay.result.pendingDesc' },
  CLOSED: { icon: XCircle, tone: 'text-ink-400', titleKey: 'pay.result.closed', descKey: 'pay.result.closedDesc' },
  UNKNOWN: { icon: HelpCircle, tone: 'text-ink-400', titleKey: 'pay.result.unknown', descKey: 'pay.result.unknownDesc' },
};

function toView(status: OrderStatus | undefined): 'PAID' | 'PENDING' | 'CLOSED' | 'UNKNOWN' {
  switch (status) {
    case 'PAID':
    case 'REFUNDING':
    case 'REFUNDED':
      return 'PAID';
    case 'PENDING_PAYMENT':
      return 'PENDING';
    case 'CLOSED':
    case 'FAILED':
      return 'CLOSED';
    default:
      return 'UNKNOWN';
  }
}

/**
 * 同步回跳结果页
 * 注意：URL 上的 out_trade_no 等参数不可信，仅用于定位订单；
 * 真实状态必须以服务端 /api/pay/status（内部会调用 alipay.trade.query）为准。
 */
export default function PayReturnPage() {
  const { t } = useT();
  const [params] = useSearchParams();
  const outTradeNo = params.get('out_trade_no') || '';

  const [loading, setLoading] = useState(Boolean(outTradeNo));
  const [view, setView] = useState<'PAID' | 'PENDING' | 'CLOSED' | 'UNKNOWN'>('UNKNOWN');
  const [tradeNo, setTradeNo] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>('');

  useEffect(() => {
    if (!outTradeNo) {
      setLoading(false);
      return;
    }
    let alive = true;
    queryOrderStatus(outTradeNo)
      .then((res) => {
        if (!alive) return;
        setView(toView(res.order?.status));
        setTradeNo(res.order?.tradeNo ?? null);
        setAmount(res.order?.totalAmount ?? '');
      })
      .catch(() => {
        if (alive) setView('UNKNOWN');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [outTradeNo]);

  const conf = RESULT_MAP[view];
  const Icon = conf.icon;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center animate-fade-up">
      {loading ? (
        <>
          <Loader2 size={44} className="animate-spin text-brand-400" />
          <p className="mt-4 text-sm text-ink-400">{t('pay.result.title')}</p>
        </>
      ) : (
        <>
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 180, damping: 14 }}
            className={conf.tone}
          >
            <Icon size={56} strokeWidth={1.8} />
          </motion.span>
          <h1 className="mt-4 font-hand text-2xl font-bold text-ink-700">{t(conf.titleKey)}</h1>
          <p className="mt-1 text-sm text-ink-400">{t(conf.descKey)}</p>

          <dl className="mt-6 w-full space-y-2 rounded-2xl border border-[#e8dcc8] bg-paper-50 p-4 text-left text-xs">
            {amount && (
              <div className="flex justify-between">
                <dt className="text-ink-400">{t('pay.amountLabel')}</dt>
                <dd className="font-medium text-ink-700">¥{amount}</dd>
              </div>
            )}
            {outTradeNo && (
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-ink-400">{t('pay.result.orderNo')}</dt>
                <dd className="break-all text-right text-ink-600">{outTradeNo}</dd>
              </div>
            )}
            {tradeNo && (
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-ink-400">{t('pay.result.tradeNo')}</dt>
                <dd className="break-all text-right text-ink-600">{tradeNo}</dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex w-full gap-3">
            <Link to="/orders" className="flex-1">
              <Button className="w-full">{t('pay.result.backOrders')}</Button>
            </Link>
            <Link to="/home" className="flex-1">
              <Button variant="outline" className="w-full">
                {t('notfound.home')}
              </Button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
