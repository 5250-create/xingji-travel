import { useState } from 'react';
import { ExternalLink, Search, Sparkles } from 'lucide-react';
import { useLangStore } from '@/i18n';

/** 攻略平台直达：各平台公开搜索页，点击即可在 App / 网页查看最新攻略 */
export interface GuidePlatform {
  id: string;
  name: string;
  nameEn: string;
  emoji: string;
  /** 平台主题色（tailwind 渐变） */
  gradient: string;
  /** 生成搜索链接 */
  url: (q: string) => string;
  /** 一句话说明 */
  hint: string;
  hintEn: string;
}

export const GUIDE_PLATFORMS: GuidePlatform[] = [
  {
    id: 'xhs',
    name: '小红书',
    nameEn: 'REDnote',
    emoji: '📕',
    gradient: 'from-rose-400 to-red-500',
    hint: '真实图文笔记 · 出片机位',
    hintEn: 'Real photo notes & photo spots',
    url: (q) => `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(q)}`,
  },
  {
    id: 'mafengwo',
    name: '马蜂窝',
    nameEn: 'Mafengwo',
    emoji: '🐝',
    gradient: 'from-amber-400 to-orange-500',
    hint: '行程攻略 · 游记路书',
    hintEn: 'Itineraries & travel logs',
    url: (q) => `https://www.mafengwo.cn/search/q.php?q=${encodeURIComponent(q)}`,
  },
  {
    id: 'ctrip',
    name: '携程旅行',
    nameEn: 'Ctrip',
    emoji: '🛫',
    gradient: 'from-sky-400 to-blue-600',
    hint: '门票住宿 · 实时比价',
    hintEn: 'Tickets & stays, live prices',
    url: (q) => `https://you.ctrip.com/searchsite/all?query=${encodeURIComponent(q)}`,
  },
  {
    id: 'douyin',
    name: '抖音',
    nameEn: 'Douyin',
    emoji: '🎵',
    gradient: 'from-slate-700 to-slate-900',
    hint: '短视频攻略 · 沉浸式云游',
    hintEn: 'Short videos & virtual tours',
    url: (q) => `https://www.douyin.com/search/${encodeURIComponent(q)}`,
  },
  {
    id: 'bilibili',
    name: '哔哩哔哩',
    nameEn: 'Bilibili',
    emoji: '📺',
    gradient: 'from-cyan-400 to-blue-500',
    hint: '长视频 Vlog · 深度测评',
    hintEn: 'Long vlogs & deep reviews',
    url: (q) => `https://search.bilibili.com/all?keyword=${encodeURIComponent(q)}`,
  },
];

/** 热门攻略关键词（点击即填） */
const HOT_QUERIES_ZH = ['杭州旅游攻略', '重庆三天两夜', '大理环洱海', '成都美食探店', '新疆伊犁', '北京周末去哪儿'];
const HOT_QUERIES_EN = ['Hangzhou travel', 'Chongqing 3 days', 'Dali Erhai', 'Chengdu food', 'Xinjiang Ili', 'Beijing weekend'];

interface GuideSourcesProps {
  /** 默认关键词（详情页传入城市名） */
  defaultQuery?: string;
  /** 紧凑模式：用于详情页 */
  compact?: boolean;
}

/**
 * 游记页「攻略直达」组件：输入城市 / 景点 / 玩法关键词，
 * 一键跳转小红书、马蜂窝、携程、抖音、B站查看实时攻略。
 * 各平台搜索页为公开链接，手机端可唤起对应 App。
 */
export default function GuideSources({ defaultQuery = '', compact = false }: GuideSourcesProps) {
  const lang = useLangStore((s) => s.lang);
  const [query, setQuery] = useState(defaultQuery);
  const finalQuery = query.trim() || (lang === 'zh' ? '自由行攻略' : 'free travel guide');
  const hotQueries = lang === 'zh' ? HOT_QUERIES_ZH : HOT_QUERIES_EN;

  return (
    <section className={`card-paper ${compact ? 'p-4' : 'p-5'}`}>
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-rose-100 to-orange-100 text-base">
          🧭
        </span>
        <div>
          <h2 className="font-hand text-base font-bold text-ink-700">
            {lang === 'zh' ? '站内看不够？去这些平台接着刷' : 'Want more? Keep exploring on these apps'}
          </h2>
          <p className="mt-0.5 text-[11px] text-ink-400">
            {lang === 'zh'
              ? '输入城市、景点或玩法，一键直达小红书 / 马蜂窝 / 携程 / 抖音 / B站 的最新攻略'
              : 'Type a city, spot or theme — jump straight to live guides on REDnote, Mafengwo, Ctrip, Douyin & Bilibili'}
          </p>
        </div>
      </div>

      {/* 搜索输入 */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#e8dcc8] bg-paper-50 px-3 py-2 focus-within:border-jade-300">
          <Search size={15} className="shrink-0 text-ink-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && setQuery(query)}
            placeholder={lang === 'zh' ? '例如：厦门三天两夜、故宫拍照机位…' : 'e.g. Xiamen 3 days, Forbidden City photo spots…'}
            className="min-w-0 flex-1 bg-transparent text-sm text-ink-700 outline-none placeholder:text-ink-300"
          />
        </div>
      </div>

      {/* 热门关键词 */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Sparkles size={12} className="text-apricot-300" />
        {hotQueries.map((q) => (
          <button
            key={q}
            onClick={() => setQuery(q)}
            className="rounded-full bg-paper-200 px-2.5 py-1 text-[11px] text-ink-500 transition hover:bg-jade-50 hover:text-jade-600"
          >
            {q}
          </button>
        ))}
      </div>

      {/* 平台入口 */}
      <div className={`mt-3 grid gap-2 ${compact ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'}`}>
        {GUIDE_PLATFORMS.map((p) => (
          <a
            key={p.id}
            href={p.url(finalQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 rounded-2xl border border-[#e8dcc8] bg-paper-50 p-2.5 transition hover:-translate-y-0.5 hover:shadow-card"
            title={`${lang === 'zh' ? '在' : 'Search on '}${p.name}${lang === 'zh' ? '搜索' : ''}：${finalQuery}`}
          >
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${p.gradient} text-base shadow-card`}>
              {p.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-ink-700 group-hover:text-jade-600">
                {lang === 'zh' ? p.name : p.nameEn}
              </span>
              <span className="block truncate text-[10px] text-ink-400">
                {lang === 'zh' ? p.hint : p.hintEn}
              </span>
            </span>
            <ExternalLink size={12} className="shrink-0 text-ink-300 group-hover:text-jade-500" />
          </a>
        ))}
      </div>

      <p className="mt-3 text-center text-[10px] text-ink-300">
        {lang === 'zh'
          ? `点击将搜索「${finalQuery}」，手机上可直接唤起对应 App`
          : `Opens a search for "${finalQuery}" — mobile devices can open the matching app`}
      </p>
    </section>
  );
}
