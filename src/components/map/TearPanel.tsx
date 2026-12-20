import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Plus, Star, Ticket, Utensils, X } from 'lucide-react';
import type { CityItem, CityTab, MapCity } from '@/types';
import { foodsByCity, hotelsByCity, mallsByCity } from '@/mock/cities';
import { spotsByCity } from '@/mock/attractions';
import { useUserStore } from '@/stores/userStore';
import { usePlanStore } from '@/stores/userStore';
import { toast } from '@/components/ui/Toast';

const TABS: Array<{ key: CityTab; label: string; emoji: string }> = [
  { key: 'attraction', label: '景点', emoji: '🏞️' },
  { key: 'food', label: '当地美食', emoji: '🍜' },
  { key: 'mall', label: '商场', emoji: '🛍️' },
  { key: 'hotel', label: '酒店', emoji: '🏨' },
];

/**
 * 撕拉片面板
 * 视觉效果：像从地图侧面撕下一片纸 ——
 *   1) 面板从右侧滑出，同时 scaleX 从 0.02 → 1，模拟"撕开"的展开过程
 *   2) 左侧有一条毛边（tear-jagged）+ 撕痕阴影（tear-paper）
 *   3) 关闭时反向收回
 */
export default function TearPanel({
  city,
  onClose,
}: {
  city: MapCity | null;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<CityTab>('attraction');
  const draft = usePlanStore((s) => s.draft);
  const addEntry = usePlanStore((s) => s.addEntry);
  const toggleSpotFav = useUserStore((s) => s.toggleSpotFav);
  const favoriteSpotIds = useUserStore((s) => s.favoriteSpotIds);

  const spots = city ? spotsByCity(city.name) : [];
  const foods = city ? foodsByCity(city.name) : [];
  const malls = city ? mallsByCity(city.name) : [];
  const hotels = city ? hotelsByCity(city.name) : [];

  /** 把景点加入行程 Day 1（无草稿时给出提示） */
  const addSpotToPlan = (id: string, name: string, emoji: string) => {
    if (!draft) {
      toast('还没有行程，先去「行程规划」创建一条吧');
      return;
    }
    addEntry(0, { refId: id, name, emoji, duration: 2, type: 'attraction' });
    toast(`已把「${name}」加入 Day 1`);
  };

  return (
    <AnimatePresence>
      {city && (
        <>
          {/* 遮罩 */}
          <motion.div
            className="fixed inset-0 z-40 bg-ink-700/25 backdrop-blur-[2px] md:bg-ink-700/15"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />

          {/* 撕拉片面板：移动端从底部撕开，PC 从右侧撕开 */}
          <motion.aside
            key={city.id}
            className="tear-paper fixed bottom-0 left-0 right-0 z-50 flex max-h-[82vh] flex-col overflow-hidden bg-paper-50
                       md:bottom-6 md:left-auto md:right-6 md:top-6 md:max-h-none md:w-[30rem]"
            initial={{ x: '100%', scaleX: 0.04, opacity: 0.2 }}
            animate={{ x: 0, scaleX: 1, opacity: 1 }}
            exit={{ x: '100%', scaleX: 0.04, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 190, damping: 26, mass: 0.9 }}
            style={{ transformOrigin: 'right center' }}
          >
            {/* 撕纸毛边（左侧） */}
            <span className="tear-jagged pointer-events-none absolute inset-y-0 left-0 w-2 opacity-90" />
            {/* 纸张纹理 */}
            <span className="pointer-events-none absolute inset-0 bg-paper-grain opacity-80" />

            {/* 头部 */}
            <header className="relative flex items-center justify-between gap-3 border-b border-dashed border-[#ded0b8] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-jade-100 to-apricot-100 text-2xl shadow-card">
                  {city.emoji}
                </span>
                <div>
                  <h2 className="font-hand text-xl font-bold text-ink-700">{city.name}</h2>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-400">
                    <MapPin size={11} />
                    {city.province}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="收回撕拉片"
                className="rounded-xl border border-[#e8dcc8] bg-paper-100 p-2 text-ink-500 transition hover:bg-paper-200"
              >
                <X size={16} />
              </button>
            </header>

            {/* 分类标签 */}
            <nav className="relative flex gap-1.5 overflow-x-auto border-b border-dashed border-[#ded0b8] px-4 py-3 no-scrollbar">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    tab === t.key ? 'text-white' : 'text-ink-500 hover:bg-paper-200'
                  }`}
                >
                  {tab === t.key && (
                    <motion.span
                      layoutId="tear-tab"
                      className="absolute inset-0 -z-10 rounded-full bg-jade-500"
                      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                    />
                  )}
                  <span className="mr-1">{t.emoji}</span>
                  {t.label}
                </button>
              ))}
            </nav>

            {/* 内容区 */}
            <div className="relative flex-1 overflow-y-auto px-4 py-4">
              {/* 景点 */}
              {tab === 'attraction' && (
                <ul className="space-y-3">
                  {spots.map((s, i) => (
                    <motion.li
                      key={s.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.05, 0.3) }}
                      className="card-paper overflow-hidden p-3"
                    >
                      <div className="relative">
                        <Link to={`/spots/${s.id}`} className="block">
                          <div className="flex items-start gap-3">
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-jade-100 to-azure-100 text-2xl">
                              {s.emoji}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <p className="truncate font-semibold text-ink-700">{s.name}</p>
                                <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] text-apricot-400">
                                  <Star size={11} fill="currentColor" />
                                  {s.rating}
                                </span>
                              </div>
                              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink-400">{s.desc}</p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-ink-400">
                                <span className="inline-flex items-center gap-0.5">
                                  <Ticket size={11} />
                                  {s.price === 0 ? '免费' : `¥${s.price}`}
                                </span>
                                <span>约 {s.duration}h</span>
                                <span className="rounded-full bg-jade-50 px-2 py-0.5 text-jade-600">{s.tags[0]}</span>
                              </div>
                            </div>
                          </div>
                        </Link>
                        <div className="mt-2.5 flex gap-2">
                          <button
                            onClick={() => addSpotToPlan(s.id, s.name, s.emoji)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-jade-500 py-1.5 text-[11px] font-medium text-white transition hover:bg-jade-600"
                          >
                            <Plus size={12} />
                            加入行程
                          </button>
                          <button
                            onClick={() => toggleSpotFav(s.id)}
                            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] transition ${
                              favoriteSpotIds.includes(s.id)
                                ? 'border-lotus-300 bg-lotus-100 text-lotus-400'
                                : 'border-[#e8dcc8] text-ink-400 hover:bg-paper-200'
                            }`}
                          >
                            <Heart size={12} fill={favoriteSpotIds.includes(s.id) ? 'currentColor' : 'none'} />
                            {favoriteSpotIds.includes(s.id) ? '已藏' : '收藏'}
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              )}

              {/* 美食 / 商场 / 酒店：共用卡片 */}
              {tab !== 'attraction' && (
                <ul className="space-y-3">
                  {(tab === 'food' ? foods : tab === 'mall' ? malls : hotels).map((item: CityItem, i) => (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.05, 0.3) }}
                      className="card-paper flex items-start gap-3 p-3"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-apricot-100 to-lotus-100 text-xl">
                        {item.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-semibold text-ink-700">{item.name}</p>
                          <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] text-apricot-400">
                            <Star size={11} fill="currentColor" />
                            {item.rating}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-ink-400">
                          {item.category} · {item.price === 0 ? '免费进入' : `人均 ¥${item.price}`}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink-400">{item.desc}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {item.tags.map((t) => (
                            <span key={t} className="rounded-full bg-paper-200 px-2 py-0.5 text-[10px] text-ink-500">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.li>
                  ))}
                  {tab === 'hotel' && (
                    <li className="mt-2 rounded-2xl border border-dashed border-[#ded0b8] px-4 py-3 text-[11px] leading-relaxed text-ink-400">
                      <Utensils size={12} className="mr-1 inline" />
                      价格为人均参考区间，旺季会有浮动；学生党优先看「青年旅舍」与「经济连锁」。
                    </li>
                  )}
                </ul>
              )}
            </div>

            {/* 底部：进入完整列表 */}
            <footer className="relative border-t border-dashed border-[#ded0b8] px-4 py-3">
              <Link
                to={`/spots?city=${encodeURIComponent(city.name)}`}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-paper-200 py-2.5 text-xs font-medium text-ink-600 transition hover:bg-paper-300"
              >
                查看 {city.name} 全部内容 →
              </Link>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
