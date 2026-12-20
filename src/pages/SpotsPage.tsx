import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, X } from 'lucide-react';
import type { AttractionTag } from '@/types';
import { provinces } from '@/mock/provinces';
import { searchSpots } from '@/mock/attractions';
import { CITY_NAMES, CITY_EN } from '@/mock/cities';
import AttractionCard, { TAG_LABEL } from '@/components/common/AttractionCard';
import SearchBar from '@/components/common/SearchBar';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import { useT, useLangStore, pickText } from '@/i18n';

const TAGS: Array<AttractionTag | ''> = ['', '人文', '自然', '红色文旅', '古镇', '美食'];
const SORTS = [
  { key: 'heat', zh: '最热优先', en: 'Hottest first' },
  { key: 'price-asc', zh: '票价低→高', en: 'Price low → high' },
  { key: 'price-desc', zh: '票价高→低', en: 'Price high → low' },
  { key: 'time', zh: '时长短→长', en: 'Duration short → long' },
  { key: 'rating', zh: '评分优先', en: 'Top rated' },
];
const PRICES = [
  { key: '', zh: '票价不限', en: 'Any price' },
  { key: 'free', zh: '免费', en: 'Free' },
  { key: 'le50', zh: '≤¥50', en: '≤¥50' },
  { key: 'le100', zh: '≤¥100', en: '≤¥100' },
];

/** 城市 / 景点列表页：省市联动 + 标签 / 票价 / 排序筛选 */
export default function SpotsPage() {
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);
  const [params, setParams] = useSearchParams();
  const province = params.get('province') ?? '';
  const city = params.get('city') ?? '';
  const kw = params.get('kw') ?? '';
  const tag = params.get('tag') ?? '';
  const sort = params.get('sort') ?? 'heat';
  const price = params.get('price') ?? '';
  const [showFilters, setShowFilters] = useState(false);

  /** 省份/城市显示名（英文优先，缺省回中文） */
  const provinceEn = provinces.find((p) => p.name === province)?.nameEn;
  const showProvince = province ? pickText(lang, province, provinceEn) : '';
  const showCity = city ? pickText(lang, city, CITY_EN[city]) : '';

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    let arr = searchSpots(kw);
    if (province) arr = arr.filter((a) => a.province === province);
    if (city) arr = arr.filter((a) => a.city === city);
    if (tag) arr = arr.filter((a) => a.tags.includes(tag as AttractionTag));
    if (price === 'free') arr = arr.filter((a) => a.price === 0);
    if (price === 'le50') arr = arr.filter((a) => a.price <= 50);
    if (price === 'le100') arr = arr.filter((a) => a.price <= 100);
    switch (sort) {
      case 'price-asc':
        return [...arr].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...arr].sort((a, b) => b.price - a.price);
      case 'time':
        return [...arr].sort((a, b) => a.duration - b.duration);
      case 'rating':
        return [...arr].sort((a, b) => b.rating - a.rating);
      default:
        return [...arr].sort((a, b) => b.heat - a.heat);
    }
  }, [kw, province, city, tag, sort, price]);

  /** 省市联动选择块（桌面侧栏 / 移动抽屉共用） */
  const ProvincePicker = (
    <div>
      <p className="px-2 pb-2 text-xs font-semibold text-ink-400">{lang === 'zh' ? '选择省市' : 'Region'}</p>
      <div className="max-h-[56vh] space-y-0.5 overflow-y-auto pr-1">
        <button
          onClick={() => update({ province: '', city: '' })}
          className={`w-full rounded-xl px-3 py-2 text-left text-sm transition ${
            !province ? 'bg-jade-50 font-semibold text-jade-700' : 'text-ink-600 hover:bg-paper-200'
          }`}
        >
          {lang === 'zh' ? '全国' : 'Nationwide'}
        </button>
        {provinces.map((p) => (
          <div key={p.name}>
            <button
              onClick={() => update({ province: p.name === province ? '' : p.name, city: '' })}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                p.name === province ? 'bg-jade-50 font-semibold text-jade-700' : 'text-ink-600 hover:bg-paper-200'
              }`}
            >
              {pickText(lang, p.name, p.nameEn)}
              {p.name === province && <ChevronDown size={14} />}
            </button>
            {p.name === province && (
              <div className="flex flex-wrap gap-1.5 px-3 pb-2.5 pt-1">
                <button
                  onClick={() => update({ city: '' })}
                  className={`rounded-full px-2.5 py-1 text-xs transition ${
                    !city ? 'bg-jade-500 text-white' : 'bg-paper-200 text-ink-500 hover:bg-paper-300'
                  }`}
                >
                  {t('spots.filter.all')}
                </button>
                {p.cities.map((c) => (
                  <button
                    key={c}
                    onClick={() => update({ city: c === city ? '' : c })}
                    className={`rounded-full px-2.5 py-1 text-xs transition ${
                      c === city ? 'bg-jade-500 text-white' : 'bg-paper-200 text-ink-500 hover:bg-paper-300'
                    }`}
                  >
                    {pickText(lang, c, CITY_EN[c])}
                    {CITY_NAMES.includes(c) && <span className="ml-1 text-[9px] opacity-70">●</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  /** 筛选条 */
  const FilterBar = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-ink-400">{lang === 'zh' ? '标签' : 'Tags'}</span>
        {TAGS.map((tg) => (
          <button
            key={tg || 'all'}
            onClick={() => update({ tag: tg })}
            className={`rounded-full px-3 py-1 text-xs transition ${
              tag === tg ? 'bg-jade-500 text-white' : 'bg-paper-200 text-ink-500 hover:bg-paper-300'
            }`}
          >
            {tg ? pickText(lang, TAG_LABEL[tg][0], TAG_LABEL[tg][1]) : t('spots.filter.all')}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-ink-400">{lang === 'zh' ? '票价' : 'Ticket'}</span>
        {PRICES.map((p) => (
          <button
            key={p.key || 'any'}
            onClick={() => update({ price: p.key })}
            className={`rounded-full px-3 py-1 text-xs transition ${
              price === p.key ? 'bg-jade-500 text-white' : 'bg-paper-200 text-ink-500 hover:bg-paper-300'
            }`}
          >
            {pickText(lang, p.zh, p.en)}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-ink-400">{lang === 'zh' ? '排序' : 'Sort'}</span>
        <select
          value={sort}
          onChange={(e) => update({ sort: e.target.value })}
          className="rounded-xl border border-[#e8dcc8] bg-paper-50 px-2 py-1.5 text-xs text-ink-600 outline-none focus:border-jade-300"
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {pickText(lang, s.zh, s.en)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  const scopeTitle = showCity || showProvince || (lang === 'zh' ? '全国' : 'Nationwide');

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-hand text-xl font-bold text-ink-700 md:text-2xl">
            {scopeTitle}{lang === 'zh' ? '景点' : ' Spots'}
          </h1>
          <p className="mt-0.5 text-xs text-ink-400">
            {lang === 'zh' ? '山川湖海，慢慢逛 · 总有新的目的地等你发现' : 'Mountains and seas, take your time — there is always somewhere new'}
          </p>
        </div>
        <SearchBar defaultValue={kw} className="w-full max-w-xs" />
      </div>

      {kw && (
        <div className="mb-3">
          <Badge color="brand" className="!py-1 !text-xs">
            {lang === 'zh' ? '关键词：' : 'Keyword: '}{kw}
            <button onClick={() => update({ kw: '' })} className="ml-1 inline-flex" aria-label="clear">
              <X size={12} />
            </button>
          </Badge>
        </div>
      )}

      {/* 移动端筛选 */}
      <div className="mb-4 md:hidden">
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <Button variant="outline" size="sm" className="shrink-0" onClick={() => setShowFilters(true)}>
            {lang === 'zh' ? '省市筛选' : 'Region Filter'}
          </Button>
          {province && (
            <button
              onClick={() => update({ province: '', city: '' })}
              className="shrink-0 rounded-full bg-jade-500 px-3 py-1.5 text-xs text-white"
            >
              {showProvince} ×
            </button>
          )}
          {city && (
            <button onClick={() => update({ city: '' })} className="shrink-0 rounded-full bg-jade-500 px-3 py-1.5 text-xs text-white">
              {showCity} ×
            </button>
          )}
        </div>
        {FilterBar}
      </div>

      <div className="flex gap-6">
        <aside className="hidden w-56 shrink-0 md:block">
          <div className="card-paper sticky top-20 p-3">{ProvincePicker}</div>
        </aside>

        <div className="min-w-0 flex-1">
          {list.length === 0 ? (
            <EmptyState
              emoji="🗺️"
              title={lang === 'zh' ? '没有找到匹配的景点' : 'No matching spots'}
              desc={
                lang === 'zh'
                  ? '换个关键词试试，或者清除筛选条件看看全国的目的地～'
                  : 'Try another keyword, or clear filters to browse nationwide~'
              }
              action={
                <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>
                  {lang === 'zh' ? '清除全部筛选' : 'Clear All Filters'}
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((s) => (
                <AttractionCard key={s.id} spot={s} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 移动端省市抽屉 */}
      {showFilters && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setShowFilters(false)}>
          <div className="absolute inset-0 bg-ink-700/30 backdrop-blur-sm" />
          <div
            className="absolute inset-x-0 bottom-0 max-h-[75vh] overflow-y-auto rounded-t-4xl bg-paper-50 p-4 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="font-hand font-bold text-ink-700">{lang === 'zh' ? '选择省市' : 'Region'}</p>
              <button onClick={() => setShowFilters(false)} className="rounded-xl p-1.5 text-ink-400 hover:bg-paper-200">
                <X size={18} />
              </button>
            </div>
            {ProvincePicker}
            <Button className="mt-4 w-full" onClick={() => setShowFilters(false)}>
              {t('common.confirm')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
