import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import { useT } from '@/i18n';

/** 404 / 空态兜底页 */
export default function NotFoundPage() {
  const { t } = useT();
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-up">
      <motion.span
        className="text-7xl"
        aria-hidden
        initial={{ rotate: -12, scale: 0.9 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 12 }}
      >
        🧭
      </motion.span>
      <h1 className="mt-5 font-hand text-2xl font-bold text-ink-700">{t('notfound.title')}</h1>
      <p className="mt-2 text-sm text-ink-400">{t('notfound.desc')}</p>
      <div className="mt-6 flex gap-3">
        <Link to="/map">
          <Button size="lg">{t('notfound.backMap')}</Button>
        </Link>
        <Link to="/home">
          <Button size="lg" variant="outline">
            {t('notfound.home')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
