import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Compass, Footprints, Route, Sparkles } from 'lucide-react';
import type { MapCity } from '@/types';
import HandDrawnMap from '@/components/map/HandDrawnMap';
import TearPanel from '@/components/map/TearPanel';
import { attractions } from '@/mock/attractions';
import { allFoods, allHotels, allMalls } from '@/mock/cities';
import { useUserStore } from '@/stores/userStore';
import { useT } from '@/i18n';

/**
 * 手绘地图导航页（主业务入口）
 * 点击省份或城市节点 → 撕拉片展开该城市的景点/美食/商场/酒店
 */
export default function MapPage() {
  const { t } = useT();
  const [city, setCity] = useState<MapCity | null>(null);
  const checkins = useUserStore((s) => s.checkins);
  const plans = useUserStore((s) => s.plans);

  const stats = [
    { icon: Compass, label: t('mapPage.stats.spots'), value: attractions.length },
    { icon: Sparkles, label: t('mapPage.stats.foods'), value: allFoods.length },
    { icon: Compass, label: t('mapPage.stats.malls'), value: allMalls.length },
    { icon: Compass, label: t('mapPage.stats.hotels'), value: allHotels.length },
  ];

  return (
    <div className="relative animate-fade-up">
      {/* 顶部问候 */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-hand text-2xl font-bold text-ink-700 md:text-3xl">{t('mapPage.title')}</h1>
          <p className="mt-1 text-xs text-ink-400">{t('mapPage.sub')}</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/plan"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-jade-500 px-4 py-2 text-xs font-medium text-white shadow-soft transition hover:bg-jade-600"
          >
            <Route size={14} />
            {t('nav.plan')}
          </Link>
          <Link
            to="/me"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-[#e8dcc8] bg-paper-50 px-4 py-2 text-xs font-medium text-ink-500 transition hover:bg-paper-200"
          >
            <Footprints size={14} />
            {t('mapPage.checkin', { n: checkins.length })}
          </Link>
        </div>
      </div>

      {/* 数据概览 */}
      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {stats.map(({ icon: Icon, label, value }, i) => (
          <motion.div
            key={label + i}
            className="card-paper flex items-center gap-3 px-3.5 py-3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-jade-50 text-jade-600">
              <Icon size={16} />
            </span>
            <div>
              <p className="font-hand text-lg font-bold leading-none text-ink-700">{value}</p>
              <p className="mt-0.5 text-[11px] text-ink-400">
                {label}
                {t('mapPage.items')}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* 地图本体 */}
      <motion.div
        className="card-paper overflow-hidden p-3 md:p-5"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <HandDrawnMap onSelectCity={setCity} activeCityId={city?.name} />
      </motion.div>

      {/* 快捷入口提示 */}
      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        {[
          { to: '/spots', title: t('mapPage.quick.spots'), desc: t('mapPage.quick.spotsDesc', { n: attractions.length }), emoji: '🏞️' },
          { to: '/notes', title: t('mapPage.quick.notes'), desc: t('mapPage.quick.notesDesc'), emoji: '📖' },
          { to: '/plan', title: t('mapPage.quick.plan'), desc: t('mapPage.quick.planDesc'), emoji: '🗺️' },
        ].map((q, i) => (
          <motion.div key={q.to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.07 }}>
            <Link
              to={q.to}
              className="card-paper flex items-center gap-3 px-4 py-3.5 transition hover:-translate-y-0.5"
            >
              <span className="text-2xl">{q.emoji}</span>
              <span>
                <span className="block font-hand text-base font-semibold text-ink-700">{q.title}</span>
                <span className="mt-0.5 block text-[11px] text-ink-400">{q.desc}</span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* 撕拉片面板 */}
      <TearPanel city={city} onClose={() => setCity(null)} />
    </div>
  );
}
