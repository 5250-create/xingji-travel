import { motion } from 'framer-motion';
import { Languages } from 'lucide-react';
import { useT, useLangStore, LANGS } from '@/i18n';

/** 悬浮语言切换控件：点击在 中/EN 间切换，偏好由 useLangStore 持久化 */
export default function LangSwitch() {
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const next = lang === 'zh' ? 'en' : 'zh';

  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      onClick={() => setLang(next)}
      aria-label={t('lang.switch')}
      title={`${LANGS.find((l) => l.id === lang)?.label} → ${LANGS.find((l) => l.id === next)?.label}`}
      className="flex h-[40px] items-center gap-1 rounded-full border-2 border-paper-300 bg-paper-50 px-3 text-xs font-bold text-ink-600 shadow-lg transition hover:bg-paper-100"
    >
      <Languages size={15} className="text-brand-500" />
      {lang === 'zh' ? 'EN' : '中文'}
    </motion.button>
  );
}
