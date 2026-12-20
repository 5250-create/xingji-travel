import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Footprints, Map, Route, Sparkles } from 'lucide-react';
import { banners } from '@/mock/banners';
import { SEASON_GROUP, seasonSpots, topCities } from '@/mock/attractions';
import { notes } from '@/mock/notes';
import SearchBar from '@/components/common/SearchBar';
import Carousel from '@/components/common/Carousel';
import AttractionCard from '@/components/common/AttractionCard';
import NoteCard from '@/components/common/NoteCard';
import GuideSources from '@/components/common/GuideSources';
import SectionTitle from '@/components/ui/SectionTitle';
import { useT, useLangStore, pickText } from '@/i18n';

const HOT_KEYWORDS = ['西湖', '故宫', '大熊猫', '洱海', '鼓浪屿', '兵马俑'];
/** 季节 tab：双语标签 */
const SEASON_TABS = [
  { key: 'springSummer', zh: '☀️ 春夏出游', en: '☀️ Spring & Summer' },
  { key: 'autumnWinter', zh: '🍂 秋冬出游', en: '🍂 Autumn & Winter' },
] as const;

/** 首页：搜索 / 轮播 / 快捷入口 / 热门目的地 / 季节推荐 / 精选游记 */
export default function HomePage() {
  const navigate = useNavigate();
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);
  const [seasonTab, setSeasonTab] = useState<'springSummer' | 'autumnWinter'>('springSummer');

  const cities = topCities(8);
  const seasonList = seasonSpots(SEASON_GROUP[seasonTab]).slice(0, 4);
  const hotNotes = [...notes].sort((a, b) => b.likes - a.likes).slice(0, 3);

  const QUICK = [
    { to: '/map', icon: Map, title: t('map.title'), desc: lang === 'zh' ? '点城市撕开内容' : 'Tear open a city', count: lang === 'zh' ? '全国地图' : 'Nationwide', cls: 'from-jade-400 to-jade-600' },
    { to: '/plan', icon: Route, title: t('plan.title'), desc: lang === 'zh' ? '拖拽安排每一天' : 'Drag & drop each day', count: lang === 'zh' ? '可导出' : 'Exportable', cls: 'from-apricot-300 to-apricot-400' },
    { to: '/spots', icon: Footprints, title: lang === 'zh' ? '景点打卡' : 'Check-in Spots', desc: lang === 'zh' ? '收集你的足迹' : 'Collect your footprints', count: lang === 'zh' ? '随心探索' : 'Explore freely', cls: 'from-lotus-300 to-lotus-400' },
    { to: '/notes', icon: BookOpen, title: lang === 'zh' ? '攻略合集' : 'Travel Notes', desc: lang === 'zh' ? '真实游记随便抄' : 'Steal real itineraries', count: lang === 'zh' ? '真实复盘' : 'Real stories', cls: 'from-azure-300 to-azure-400' },
  ];

  return (
    <div className="space-y-9 animate-fade-up">
      {/* Hero */}
      <motion.section
        className="relative overflow-hidden rounded-4xl border border-[#e8dcc8] bg-gradient-to-br from-jade-100 via-paper-100 to-apricot-100 px-5 py-10 text-center shadow-paper md:py-14"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="pointer-events-none absolute -left-6 top-6 text-6xl opacity-25">🏔️</span>
        <span className="pointer-events-none absolute -right-4 bottom-4 text-6xl opacity-20">⛩️</span>
        <h1 className="font-hand text-2xl font-bold text-ink-700 md:text-4xl">
          {lang === 'zh' ? '去哪儿玩？先翻翻这本旅行手账 📖' : 'Where to next? Open this travel journal 📖'}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-500">
          {lang === 'zh'
            ? '从雪域高原到江南水乡，从千年古都到海岛秘境，景点、美食、住宿与真实游记都在这里，还能拖拽规划你的专属行程'
            : 'From alpine plateaus to water towns, ancient capitals to island hideaways — spots, food, stays and real travel notes, plus drag-and-drop trip planning'}
        </p>
        <SearchBar className="mx-auto mt-6 max-w-xl" />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {HOT_KEYWORDS.map((k) => (
            <button
              key={k}
              onClick={() => navigate(`/spots?kw=${encodeURIComponent(k)}`)}
              className="rounded-full border border-[#e8dcc8] bg-paper-50/80 px-3 py-1 text-xs text-ink-500 transition hover:bg-paper-200"
            >
              {k}
            </button>
          ))}
        </div>
      </motion.section>

      <Carousel items={banners} />

      {/* 快捷入口 */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {QUICK.map(({ to, icon: Icon, title, desc, cls, count }, i) => (
          <motion.div key={to} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Link
              to={to}
              className="card-paper group flex h-full items-center gap-3 px-4 py-4 transition hover:-translate-y-0.5"
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${cls} text-white shadow-card`}>
                <Icon size={18} />
              </span>
              <span className="min-w-0">
                <span className="block font-hand text-base font-semibold text-ink-700 group-hover:text-jade-600">{title}</span>
                <span className="mt-0.5 block truncate text-[11px] text-ink-400">
                  {desc} · {count}
                </span>
              </span>
            </Link>
          </motion.div>
        ))}
      </section>

      {/* 热门目的地 */}
      <section>
        <SectionTitle
          title={lang === 'zh' ? '热门目的地' : 'Popular Destinations'}
          subtitle={lang === 'zh' ? '大家都在去哪儿' : 'Where everyone is heading'}
          more={{ to: '/spots' }}
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {cities.map((c, i) => (
            <motion.div key={c.city} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}>
              <Link
                to={`/spots?city=${encodeURIComponent(c.city)}`}
                className="card-paper flex items-center gap-3 p-4 transition hover:-translate-y-0.5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-jade-100 to-apricot-100 text-2xl">
                  {c.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-hand text-base font-semibold text-ink-700">{c.city}</span>
                  <span className="mt-0.5 block text-[11px] text-ink-400">
                    {lang === 'zh' ? '热门目的地' : 'Popular'} · {c.rating.toFixed(1)} {lang === 'zh' ? '分' : 'rating'}
                  </span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 季节推荐 */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-hand text-lg font-bold text-ink-700 md:text-xl">{lang === 'zh' ? '季节推荐' : 'Seasonal Picks'}</h2>
          <div className="flex gap-1 rounded-full border border-[#e8dcc8] bg-paper-50 p-1">
            {SEASON_TABS.map((s) => (
              <button
                key={s.key}
                onClick={() => setSeasonTab(s.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  seasonTab === s.key ? 'bg-jade-500 text-white' : 'text-ink-400'
                }`}
              >
                {pickText(lang, s.zh, s.en)}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {seasonList.map((s) => (
            <AttractionCard key={s.id} spot={s} />
          ))}
        </div>
      </section>

      {/* 精选游记 */}
      <section>
        <SectionTitle
          title={t('home.section.notes')}
          subtitle={lang === 'zh' ? '真实玩家的行程复盘' : 'Real itineraries, replayed'}
          more={{ to: '/notes' }}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hotNotes.map((n) => (
            <NoteCard key={n.id} note={n} />
          ))}
        </div>
        <div className="mt-4">
          <GuideSources defaultQuery="" compact />
        </div>
      </section>

      <p className="flex items-center justify-center gap-1.5 pt-4 text-center text-xs text-ink-400">
        <Sparkles size={13} className="text-apricot-300" />
        {lang === 'zh'
          ? '数据均为本地 mock，收藏与行程保存在你的浏览器里'
          : 'All data is local mock; favorites and trips live in your browser'}
      </p>
    </div>
  );
}
