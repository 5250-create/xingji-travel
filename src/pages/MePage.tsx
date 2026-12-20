import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Footprints,
  Heart,
  Map,
  MapPin,
  Receipt,
  Route,
  Shirt,
  Trash2,
  Trophy,
  Wallet,
} from 'lucide-react';
import { getSpot, spotsByCity } from '@/mock/attractions';
import { CITY_NAMES, CITY_EN } from '@/mock/cities';
import { notes } from '@/mock/notes';
import { usePlanStore, useUserStore } from '@/stores/userStore';
import { useAvatarStore } from '@/stores/avatarStore';
import { toast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import TravelerAvatar from '@/components/avatar/TravelerAvatar';
import { AFDIAN_LINK_PROPS } from '@/config/support';
import { useT, useLangStore, pickText } from '@/i18n';

/** 打卡成就定义（双语标题与描述） */
interface Achievement {
  id: string;
  need: number;
  title: string;
  en: string;
  desc: string;
  descEn: string;
  emoji: string;
  cityBased?: boolean;
}
const ACHIEVEMENTS: Achievement[] = [
  { id: 'a1', need: 1, title: '出发的人', en: 'The Departed', desc: '完成第一次景区打卡', descEn: 'First check-in', emoji: '🌱' },
  { id: 'a2', need: 3, title: '小有行迹', en: 'Getting Around', desc: '打卡 3 个景点', descEn: 'Check in 3 spots', emoji: '🌿' },
  { id: 'a3', need: 6, title: '城市漫游者', en: 'City Wanderer', desc: '打卡 6 个景点', descEn: 'Check in 6 spots', emoji: '🌳' },
  { id: 'a4', need: 12, title: '足迹收集家', en: 'Footprint Collector', desc: '打卡 12 个景点', descEn: 'Check in 12 spots', emoji: '🏅' },
  { id: 'a5', need: 3, title: '三城记', en: 'Three Cities', desc: '在 3 座不同城市留下足迹', descEn: 'Visit 3 different cities', emoji: '🗺️', cityBased: true },
  { id: 'a6', need: 6, title: '山河行者', en: 'Mountain & River', desc: '在 6 座不同城市留下足迹', descEn: 'Visit 6 different cities', emoji: '🏔️', cityBased: true },
];

/** 个人中心：形象展示 / 我的收藏 / 我的行程 / 我的景区打卡（成就） */
export default function MePage() {
  const navigate = useNavigate();
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);
  const [tab, setTab] = useState<'fav' | 'plan' | 'checkin'>('fav');
  const [favSub, setFavSub] = useState<'spot' | 'note'>('spot');

  const favoriteSpotIds = useUserStore((s) => s.favoriteSpotIds);
  const favoriteNoteIds = useUserStore((s) => s.favoriteNoteIds);
  const toggleSpotFav = useUserStore((s) => s.toggleSpotFav);
  const toggleNoteFav = useUserStore((s) => s.toggleNoteFav);
  const checkins = useUserStore((s) => s.checkins);
  const removeCheckin = useUserStore((s) => s.removeCheckin);
  const plans = useUserStore((s) => s.plans);
  const deletePlan = useUserStore((s) => s.deletePlan);
  const loadPlan = usePlanStore((s) => s.loadPlan);
  const avatarConfig = useAvatarStore((s) => s.config);
  const openAvatarUi = useAvatarStore((s) => s.openUi);

  const favSpots = favoriteSpotIds.map(getSpot).filter((s): s is NonNullable<typeof s> => Boolean(s));
  const favNotes = notes.filter((n) => favoriteNoteIds.includes(n.id));
  const checkedSpots = checkins.map((c) => ({ record: c, spot: getSpot(c.spotId) })).filter((x) => x.spot);

  /** 打卡城市集合与进度 */
  const checkedCities = [...new Set(checkedSpots.map((x) => x.spot!.city))];
  const unlocked = ACHIEVEMENTS.filter((a) =>
    a.cityBased ? checkedCities.length >= a.need : checkins.length >= a.need
  );
  const nextAch = ACHIEVEMENTS.filter((a) => !unlocked.includes(a)).sort((x, y) => x.need - y.need)[0];

  const TABS = [
    { key: 'fav', label: t('me.favSpots'), icon: Heart, count: favoriteSpotIds.length + favoriteNoteIds.length },
    { key: 'plan', label: t('me.plans'), icon: Route, count: plans.length },
    { key: 'checkin', label: t('me.checkins'), icon: Footprints, count: checkins.length },
  ] as const;

  return (
    <div className="animate-fade-up">
      {/* 个人信息卡：旅行者形象 + 城市收集进度 */}
      <div className="relative overflow-hidden rounded-4xl border border-[#e8dcc8] bg-gradient-to-br from-jade-100 via-paper-100 to-apricot-100 p-6 shadow-paper">
        <span className="pointer-events-none absolute -right-4 -top-6 text-8xl opacity-15">🎒</span>
        <div className="flex items-center gap-4">
          {/* 形象（点击重新装扮） */}
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={openAvatarUi}
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-4xl border border-[#e8dcc8] bg-paper-50 shadow-card"
            title={t('me.avatarDesc')}
          >
            <TravelerAvatar config={avatarConfig} size={44} />
          </motion.button>
          <div className="flex-1">
            <p className="font-hand text-xl font-bold text-ink-700">
              {avatarConfig.nickname?.trim() || (lang === 'zh' ? '旅行者小行' : 'Traveler Xiaoxing')}
            </p>
            <p className="mt-0.5 text-xs text-ink-400">
              {lang === 'zh'
                ? `已踏足 ${checkedCities.length} 座城市 · 打卡 ${checkins.length} 个景点`
                : `${checkedCities.length} cities · ${checkins.length} check-ins`}
            </p>
            {/* 收集进度条 */}
            <div className="mt-2.5 h-2 w-full max-w-xs overflow-hidden rounded-full bg-paper-200">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-jade-400 to-apricot-300"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (checkedCities.length / CITY_NAMES.length) * 100)}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
            <p className="mt-1 text-[11px] text-ink-400">
              {lang === 'zh'
                ? `城市收集进度 ${checkedCities.length} / ${CITY_NAMES.length}`
                : `City collection ${checkedCities.length} / ${CITY_NAMES.length}`}
            </p>
          </div>
          {/* 换装入口 */}
          <button
            onClick={openAvatarUi}
            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#e8dcc8] bg-paper-50 px-3.5 py-2 text-xs font-medium text-ink-600 transition hover:bg-paper-200 sm:inline-flex"
          >
            <Shirt size={14} className="text-jade-500" />
            {t('me.avatarEntry')}
          </button>
        </div>
      </div>

      {/* 支付入口：收银台 / 我的订单（vibe pay 收款） */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link to="/pay" className="block">
          <div className="flex items-center gap-2 rounded-2xl border border-[#e8dcc8] bg-paper-50 px-3.5 py-3 transition hover:border-brand-300 hover:bg-brand-50">
            <Wallet size={16} className="text-brand-500" />
            <span className="text-xs font-medium text-ink-700">{t('pay.title')}</span>
          </div>
        </Link>
        <Link to="/orders" className="block">
          <div className="flex items-center gap-2 rounded-2xl border border-[#e8dcc8] bg-paper-50 px-3.5 py-3 transition hover:border-brand-300 hover:bg-brand-50">
            <Receipt size={16} className="text-jade-500" />
            <span className="text-xs font-medium text-ink-700">{t('orders.title')}</span>
          </div>
        </Link>
      </div>

      {/* 支持创作者（爱发电外链卡片） */}
      <a {...AFDIAN_LINK_PROPS} className="mt-3 block">
        <div className="group flex items-center gap-3 rounded-2xl border border-rose-100 bg-gradient-to-r from-rose-50 to-amber-50 px-4 py-3.5 transition hover:border-rose-200 hover:shadow-card">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-rose-500 shadow-sm transition group-hover:scale-110">
            <Heart size={17} className="fill-rose-100" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-ink-700">{t('support.title')}</span>
            <span className="mt-0.5 block truncate text-[11px] text-ink-400">{t('support.desc')}</span>
          </span>
          <span className="shrink-0 rounded-full bg-rose-500 px-3 py-1.5 text-[11px] font-medium text-white shadow-sm transition group-hover:bg-rose-600">
            {t('support.cta')}
          </span>
        </div>
      </a>

      {/* Tab */}
      <div className="mt-5 flex gap-1 rounded-4xl border border-[#e8dcc8] bg-paper-50 p-1.5 shadow-card">
        {TABS.map(({ key, label, icon: Icon, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-3xl py-2.5 text-sm font-medium transition ${
              tab === key ? 'text-white' : 'text-ink-400 hover:text-ink-600'
            }`}
          >
            {tab === key && (
              <motion.span layoutId="me-tab" className="absolute inset-0 -z-10 rounded-3xl bg-jade-500" transition={{ type: 'spring', stiffness: 320, damping: 28 }} />
            )}
            <Icon size={15} />
            {label}
            {count > 0 && (
              <span className={`rounded-full px-1.5 text-[10px] font-bold ${tab === key ? 'bg-white/25' : 'bg-jade-100 text-jade-700'}`}>
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {/* ============ 我的收藏 ============ */}
        {tab === 'fav' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              {(
                [
                  { k: 'spot', label: `${lang === 'zh' ? '景点' : 'Spots'} ${favoriteSpotIds.length}` },
                  { k: 'note', label: `${lang === 'zh' ? '游记' : 'Notes'} ${favoriteNoteIds.length}` },
                ] as const
              ).map((x) => (
                <button
                  key={x.k}
                  onClick={() => setFavSub(x.k)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    favSub === x.k ? 'bg-jade-500 text-white' : 'border border-[#e8dcc8] bg-paper-50 text-ink-500'
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>

            {favSub === 'spot' &&
              (favSpots.length === 0 ? (
                <EmptyState
                  emoji="💜"
                  title={t('me.empty.favSpots')}
                  desc={lang === 'zh' ? '逛逛景点页，看到心动的地方点亮小爱心吧' : 'Browse spots and tap the heart when one moves you'}
                  action={
                    <Link to="/spots">
                      <Button>{lang === 'zh' ? '去逛景点' : 'Explore Spots'}</Button>
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-2.5">
                  {favSpots.map((s) => (
                    <div key={s.id} className="card-paper flex items-center gap-3 p-3.5">
                      <span className="text-2xl">{s.emoji}</span>
                      <Link to={`/spots/${s.id}`} className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink-700 hover:text-jade-600">
                          {pickText(lang, s.name, s.nameEn)}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-ink-400">
                          <MapPin size={11} />
                          {pickText(lang, s.city, CITY_EN[s.city])} · {s.price === 0 ? t('common.free') : `¥${s.price}`} · {s.rating} {lang === 'zh' ? '分' : 'rating'}
                        </p>
                      </Link>
                      <button
                        aria-label={lang === 'zh' ? '取消收藏' : 'Unfavorite'}
                        onClick={() => toggleSpotFav(s.id)}
                        className="rounded-xl p-2 text-lotus-400 transition hover:bg-lotus-100"
                      >
                        <Heart size={16} fill="currentColor" />
                      </button>
                    </div>
                  ))}
                </div>
              ))}

            {favSub === 'note' &&
              (favNotes.length === 0 ? (
                <EmptyState
                  emoji="📚"
                  title={t('me.empty.favNotes')}
                  desc={lang === 'zh' ? '把喜欢的攻略收起来，下次出行直接抄作业' : 'Save guides now, copy the homework later'}
                  action={
                    <Link to="/notes">
                      <Button>{lang === 'zh' ? '去看看游记' : 'Browse Notes'}</Button>
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-2.5">
                  {favNotes.map((n) => (
                    <div key={n.id} className="card-paper flex items-center gap-3 p-3.5">
                      <span className="text-2xl">{n.coverEmoji}</span>
                      <Link to={`/notes/${n.id}`} className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink-700 hover:text-jade-600">
                          {pickText(lang, n.title, n.titleEn)}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-ink-400">
                          <BookOpen size={11} />
                          {n.author.name} · {t('notes.days', { d: n.days })} · {n.cities.map((c) => pickText(lang, c, CITY_EN[c])).join('/')}
                        </p>
                      </Link>
                      <button
                        aria-label={lang === 'zh' ? '取消收藏' : 'Unfavorite'}
                        onClick={() => toggleNoteFav(n.id)}
                        className="rounded-xl p-2 text-lotus-400 transition hover:bg-lotus-100"
                      >
                        <Heart size={16} fill="currentColor" />
                      </button>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        )}

        {/* ============ 我的行程 ============ */}
        {tab === 'plan' &&
          (plans.length === 0 ? (
            <EmptyState
              emoji="🗺️"
              title={t('me.empty.plans')}
              desc={lang === 'zh' ? '创建行程、拖拽安排每天玩什么，还能导出文本清单' : 'Create a trip, drag spots into days, export a text list'}
              action={<Button onClick={() => navigate('/plan')}>{lang === 'zh' ? '去规划行程' : 'Plan a Trip'}</Button>}
            />
          ) : (
            <div className="space-y-3">
              {plans.map((p) => (
                <div key={p.id} className="card-paper p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-hand text-base font-semibold text-ink-700">{p.title}</p>
                      <p className="mt-1 text-xs text-ink-400">
                        {pickText(lang, p.city, CITY_EN[p.city])} · {p.startDate} ~ {p.endDate} ·{' '}
                        {t('notes.days', { d: p.days.length })} · {p.days.reduce((n, d) => n + d.items.length, 0)} {lang === 'zh' ? '个点位' : 'stops'}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          loadPlan(p);
                          navigate('/plan');
                        }}
                      >
                        {lang === 'zh' ? '查看 / 编辑' : 'Open'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (window.confirm(lang === 'zh' ? `删除方案「${p.title}」？` : `Delete trip "${p.title}"?`)) {
                            deletePlan(p.id);
                            toast(lang === 'zh' ? '方案已删除' : 'Trip deleted');
                          }
                        }}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {p.days.map((d, i) => (
                      <span key={d.date + i} className="shrink-0 rounded-xl bg-paper-200 px-2.5 py-1.5 text-[11px] text-ink-500">
                        D{i + 1} · {d.items.length ? `${d.items.length}${lang === 'zh' ? '个点' : ' stops'}` : lang === 'zh' ? '自由' : 'free'}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}

        {/* ============ 我的景区打卡（成就系统） ============ */}
        {tab === 'checkin' &&
          (checkins.length === 0 ? (
            <EmptyState
              emoji="👣"
              title={t('me.empty.checkins')}
              desc={lang === 'zh' ? '去过的景点在详情页点「景区打卡」，就能收集城市与徽章' : 'Tap "Check In" on spot pages to collect cities and badges'}
              action={
                <Link to="/spots">
                  <Button>{lang === 'zh' ? '去打卡景点' : 'Go Check In'}</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-5">
              {/* 成就徽章墙 */}
              <section className="card-paper p-5">
                <h2 className="flex items-center gap-1.5 font-hand text-lg font-bold text-ink-700">
                  <Trophy size={17} className="text-apricot-400" />
                  {lang === 'zh' ? '打卡成就' : 'Achievements'}
                  <span className="ml-1 text-xs font-normal text-ink-400">
                    {lang === 'zh' ? '已解锁' : 'Unlocked'} {unlocked.length} / {ACHIEVEMENTS.length}
                  </span>
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {ACHIEVEMENTS.map((a, i) => {
                    const got = unlocked.includes(a);
                    return (
                      <motion.div
                        key={a.id}
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className={`relative rounded-3xl border p-3.5 text-center transition ${
                          got ? 'border-apricot-200 bg-gradient-to-br from-apricot-100 to-paper-50 shadow-card' : 'border-dashed border-[#e8dcc8] bg-paper-100/60'
                        }`}
                      >
                        <span className={`text-3xl ${got ? '' : 'grayscale opacity-40'}`}>{a.emoji}</span>
                        <p className={`mt-1.5 font-hand text-sm font-semibold ${got ? 'text-ink-700' : 'text-ink-400'}`}>
                          {lang === 'zh' ? a.title : a.en}
                        </p>
                        <p className="mt-0.5 text-[10px] leading-relaxed text-ink-400">
                          {lang === 'zh' ? a.desc : a.descEn}
                        </p>
                        {got && (
                          <span className="absolute right-2 top-2 rounded-full bg-jade-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                            {lang === 'zh' ? '已达成' : 'DONE'}
                          </span>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
                {nextAch && (
                  <p className="mt-3 flex items-center gap-1.5 rounded-2xl bg-paper-200/70 px-3 py-2 text-[11px] text-ink-500">
                    <Award size={12} className="shrink-0 text-apricot-400" />
                    {lang === 'zh'
                      ? `下一个成就「${nextAch.title}」还差 ${nextAch.cityBased ? nextAch.need - checkedCities.length : nextAch.need - checkins.length} 个${nextAch.cityBased ? '城市' : '景点'}，加油！`
                      : `Next: "${nextAch.en}" — ${nextAch.cityBased ? nextAch.need - checkedCities.length : nextAch.need - checkins.length} more ${nextAch.cityBased ? 'cities' : 'spots'} to go!`}
                  </p>
                )}
              </section>

              {/* 收集到的城市 */}
              <section className="card-paper p-5">
                <h2 className="flex items-center gap-1.5 font-hand text-lg font-bold text-ink-700">
                  <Map size={17} className="text-jade-500" />
                  {lang === 'zh' ? '已踏足的城市' : 'Cities Visited'}
                  <span className="ml-1 text-xs font-normal text-ink-400">
                    {checkedCities.length} {lang === 'zh' ? '座' : ''}
                  </span>
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {checkedCities.map((c) => {
                    const total = spotsByCity(c).length;
                    const done = checkedSpots.filter((x) => x.spot!.city === c).length;
                    return (
                      <span key={c} className="inline-flex items-center gap-1.5 rounded-full border border-jade-200 bg-jade-50 px-3 py-1.5 text-xs text-jade-700">
                        🏙️ {pickText(lang, c, CITY_EN[c])}
                        <span className="text-[10px] text-jade-500">
                          {done}/{total}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </section>

              {/* 打卡明细 */}
              <section>
                <h2 className="mb-3 font-hand text-lg font-bold text-ink-700">
                  {lang === 'zh' ? '打卡明细' : 'Check-in Details'}
                </h2>
                <div className="space-y-2.5">
                  {checkedSpots.map(({ record, spot }, i) => (
                    <motion.div
                      key={record.spotId}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="card-paper flex items-center gap-3 p-3.5"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-jade-100 to-apricot-100 text-2xl">
                        {spot!.emoji}
                      </span>
                      <Link to={`/spots/${spot!.id}`} className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink-700 hover:text-jade-600">
                          {pickText(lang, spot!.name, spot!.nameEn)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-400">
                          {pickText(lang, spot!.city, CITY_EN[spot!.city])} ·{' '}
                          {lang === 'zh' ? `打卡于 ${record.date}` : `Checked in ${record.date}`}
                        </p>
                      </Link>
                      <span className="shrink-0 rounded-full bg-jade-50 px-2.5 py-1 text-[10px] font-medium text-jade-600">
                        {lang === 'zh' ? '已到访' : 'VISITED'}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          removeCheckin(record.spotId);
                          toast(lang === 'zh' ? '已取消打卡' : 'Check-in cancelled');
                        }}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </section>
            </div>
          ))}
      </div>
    </div>
  );
}
