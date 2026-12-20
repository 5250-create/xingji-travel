import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ShieldCheck } from 'lucide-react';
import Button from '@/components/ui/Button';
import { toast } from '@/components/ui/Toast';
import { useT } from '@/i18n';
import { createOrder, getPayConfig, PayError } from '@/api/pay';

/** 预设套餐：无外部传参时的默认收款商品（金额以「元」字符串表示，服务端会二次校验） */
const PLANS = [
  { id: 'postcard', zh: '行迹明信片 · 单张', en: 'XingJi Postcard · Single', amount: '0.01' },
  { id: 'guide', zh: '城市深度讲解包', en: 'City Audio Guide Pack', amount: '29.90' },
  { id: 'pass', zh: '全年旅行通票', en: 'Annual Travel Pass', amount: '99.00' },
] as const;

/** 把服务端返回的支付宝 <form> 注入页面并自动提交（页面跳转类接口的唯一正确用法） */
function submitAlipayForm(paymentHtml: string) {
  const holder = document.createElement('div');
  holder.style.display = 'none';
  holder.innerHTML = paymentHtml;
  document.body.appendChild(holder);
  const form = holder.querySelector('form');
  if (!form) {
    holder.remove();
    throw new Error('支付宝返回内容中没有可提交的表单');
  }
  form.setAttribute('target', '_self');
  form.submit();
  return holder;
}

export default function PayPage() {
  const { lang, t } = useT();
  const [params] = useSearchParams();

  // 支持从其他页面带参数直达收银台：/pay?subject=xxx&amount=9.90&bizId=spot-1
  const presetSubject = params.get('subject') || '';
  const presetAmount = params.get('amount') || '';

  const [planId, setPlanId] = useState<string>(presetSubject ? 'custom' : PLANS[1].id);
  const [customAmount, setCustomAmount] = useState(presetAmount);
  const [subject, setSubject] = useState(presetSubject || (lang === 'zh' ? PLANS[1].zh : PLANS[1].en));
  const [submitting, setSubmitting] = useState(false);
  const [manualHtml, setManualHtml] = useState<string | null>(null);
  const [sandbox, setSandbox] = useState<boolean | null>(null);
  const holderRef = useRef<HTMLDivElement | null>(null);

  // 读取运行模式（沙箱/生产），仅用于界面提示，密钥永不返回前端
  useEffect(() => {
    getPayConfig()
      .then((res) => setSandbox(res.sandbox))
      .catch(() => setSandbox(null));
  }, []);

  // 套餐文案随语言切换，但用户手填的标题优先保留
  useEffect(() => {
    if (presetSubject) return;
    const plan = PLANS.find((p) => p.id === planId);
    if (plan) setSubject(lang === 'zh' ? plan.zh : plan.en);
  }, [lang, planId, presetSubject]);

  const activePlan = PLANS.find((p) => p.id === planId);
  const amount = planId === 'custom' ? customAmount.trim() : activePlan?.amount ?? '';
  const amountValid = /^\d+(\.\d{1,2})?$/.test(amount) && Number(amount) > 0;

  async function handlePay() {
    if (!subject.trim()) {
      toast(lang === 'zh' ? '请填写订单标题' : 'Please enter an order title');
      return;
    }
    if (!amountValid) {
      toast(
        lang === 'zh'
          ? '金额格式有误，应为最多两位小数的正数'
          : 'Invalid amount: positive number with up to 2 decimals'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await createOrder({
        subject: subject.trim(),
        amount,
        bizType: params.get('bizType') || 'TRIP_PACKAGE',
        bizId: params.get('bizId') || planId,
        body: params.get('body') || '行迹 XingJi · 旅行体验',
      });
      // 注入表单并跳转支付宝；失败时保留 HTML 供用户手动触发
      setManualHtml(res.paymentHtml);
      const holder = submitAlipayForm(res.paymentHtml);
      holderRef.current = holder;
    } catch (err) {
      setSubmitting(false);
      if (err instanceof PayError) {
        // 区分「未配置密钥」与「服务未启动」，给出可执行的下一步
        if (err.code === 'ALIPAY_CONFIG_MISSING') toast(t('pay.notConfigured'));
        else if (err.code === 'PAY_SERVER_UNREACHABLE') toast(t('pay.serverDown'));
        else toast(err.message);
      } else {
        toast((err as Error).message || '支付发起失败');
      }
    }
  }

  /** 自动提交被浏览器拦截时的兜底入口 */
  function handleManualJump() {
    if (!manualHtml) return;
    try {
      const holder = submitAlipayForm(manualHtml);
      holderRef.current = holder;
    } catch {
      toast(lang === 'zh' ? '跳转失败，请返回重试' : 'Redirect failed, please retry');
    }
  }

  // 卸载时清理注入的临时表单容器
  useEffect(() => () => holderRef.current?.remove(), []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 animate-fade-up">
      <header className="text-center">
        <h1 className="font-hand text-2xl font-bold text-ink-700">{t('pay.title')}</h1>
        <p className="mt-1 text-sm text-ink-400">{t('pay.subtitle')}</p>
      </header>

      {sandbox === true && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
          <ShieldCheck size={14} />
          {t('pay.sandboxTip')}
        </div>
      )}

      <section className="mt-6">
        <h2 className="text-sm font-semibold text-ink-600">{t('pay.product')}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {PLANS.map((p) => {
            const active = planId === p.id;
            return (
              <motion.button
                key={p.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => setPlanId(p.id)}
                className={`rounded-2xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-brand-400 bg-brand-50'
                    : 'border-[#e8dcc8] bg-paper-50 hover:border-brand-200'
                }`}
              >
                <div className="text-xs text-ink-500">{lang === 'zh' ? p.zh : p.en}</div>
                <div className="mt-1 font-hand text-xl font-bold text-brand-600">¥{p.amount}</div>
              </motion.button>
            );
          })}
        </div>

        <button
          onClick={() => setPlanId('custom')}
          className={`mt-3 w-full rounded-2xl border px-3 py-2.5 text-left text-xs transition-colors ${
            planId === 'custom'
              ? 'border-brand-400 bg-brand-50 text-brand-700'
              : 'border-[#e8dcc8] bg-paper-50 text-ink-500 hover:border-brand-200'
          }`}
        >
          {t('pay.custom')}
        </button>
      </section>

      <section className="mt-5 space-y-3">
        <div>
          <label className="text-xs font-medium text-ink-500" htmlFor="pay-subject">
            {t('pay.subjectLabel')}
          </label>
          <input
            id="pay-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#e8dcc8] bg-paper-50 px-3 py-2 text-sm text-ink-700 outline-none focus:border-brand-400"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-ink-500" htmlFor="pay-amount">
            {t('pay.amountLabel')}（¥）
          </label>
          <input
            id="pay-amount"
            inputMode="decimal"
            value={amount}
            disabled={planId !== 'custom'}
            onChange={(e) => setCustomAmount(e.target.value)}
            placeholder={t('pay.customPlaceholder')}
            className="mt-1 w-full rounded-xl border border-[#e8dcc8] bg-paper-50 px-3 py-2 text-sm text-ink-700 outline-none focus:border-brand-400 disabled:opacity-60"
          />
        </div>
      </section>

      <div className="mt-6">
        <Button size="lg" className="w-full" onClick={handlePay} disabled={submitting || !amountValid}>
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              {t('pay.paying')}
            </>
          ) : (
            `${t('pay.pay')} ¥${amount || '0.00'}`
          )}
        </Button>
        <p className="mt-3 text-center text-[11px] text-ink-400">{t('pay.notice')}</p>

        {/* 自动提交被拦截时的手动兜底 */}
        {manualHtml && (
          <div className="mt-3 text-center">
            <p className="text-[11px] text-ink-400">{t('pay.jumpHint')}</p>
            <Button variant="outline" className="mt-2" onClick={handleManualJump}>
              {t('pay.manualJump')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
