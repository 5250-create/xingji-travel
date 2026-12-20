import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpenText,
  Bus,
  CalendarCheck,
  Compass,
  Footprints,
  Heart,
  Lightbulb,
  MapPin,
  MapPinned,
  Plus,
  Ticket,
  Timer,
} from 'lucide-react';
import { GRADIENTS, getSpot } from '@/mock/attractions';
import { useUserStore } from '@/stores/userStore';
import { usePlanStore } from '@/stores/userStore';
import { toast } from '@/components/ui/Toast';
import SmartImage from '@/components/common/SmartImage';
import Badge from '@/components/ui/Badge';
import RatingStars from '@/components/ui/RatingStars';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { TAG_COLOR, TAG_LABEL } from '@/components/common/AttractionCard';
import { useT, useLangStore, pickText } from '@/i18n';
import { CITY_EN } from '@/mock/cities';

/** 景点详情页：基础信息 + 文旅讲解 + 打卡 / 收藏 / 加入行程（全站 i18n） */
export default function SpotDetailPage() {
  const { id } = useParams();
  const spot = getSpot(id ?? '');
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);

  const favoriteSpotIds = useUserStore((s) => s.favoriteSpotIds);
  const toggleSpotFav = useUserStore((s) => s.toggleSpotFav);
  const checkins = useUserStore((s) => s.checkins);
  const addCheckin = useUserStore((s) => s.addCheckin);
  const removeCheckin = useUserStore((s) => s.removeCheckin);
  const draft = usePlanStore((s) => s.draft);
  const createDraft = usePlanStore((s) => s.createDraft);
  const addEntry = usePlanStore((s) => s.addEntry);

  if (!spot) {
    return (
      <EmptyState
        emoji="🫥"
        title={t('detail.notFound')}
        action={
          <Link to="/spots">
            <Button variant="secondary">{lang === 'zh' ? '返回景点列表' : 'Back to Spots'}</Button>
          </Link>
        }
      />
    );
  }

  const fav = favoriteSpotIds.includes(spot.id);
  const checked = checkins.some((c) => c.spotId === spot.id);
  const spotName = pickText(lang, spot.name, spot.nameEn);
  const cityName = pickText(lang, spot.city, CITY_EN[spot.city]);

  /** 加入行程：无草稿则自动创建（目的地=所在城市，未来 3 天） */
  const addTrip = () => {
    if (!draft) {
      const today = new Date();
      const end = new Date(today);
      end.setDate(end.getDate() + 2);
      createDraft({
        province: spot.province,
        city: spot.city,
        startDate: fmt(today),
        endDate: fmt(end),
        title: `${spot.city}之旅`,
      });
    }
    addEntry(0, { refId: spot.id, name: spot.name, emoji: spot.emoji, duration: spot.duration, type: 'attraction' });
    toast(lang === 'zh' ? '已加入行程 Day 1，去「行程规划」看看吧' : 'Added to Day 1 — check the Trip Planner!');
  };

  const toggleCheckin = () => {
    if (checked) {
      removeCheckin(spot.id);
      toast(lang === 'zh' ? '已取消打卡' : 'Check-in cancelled');
    } else {
      addCheckin(spot.id);
      toast(lang === 'zh' ? '打卡成功，足迹 +1 🎉' : 'Checked in! Footprint +1 🎉');
    }
  };

  return (
    <div className="animate-fade-up">
      <Link
        to="/spots"
        className="mb-4 inline-flex items-center gap-1 text-sm text-ink-400 transition hover:text-jade-600"
      >
        <ArrowLeft size={15} />
        {lang === 'zh' ? '返回景点列表' : 'Back to Spots'}
      </Link>

      {/* 大图 */}
      <motion.div
        className="relative h-52 overflow-hidden rounded-4xl shadow-paper md:h-80"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <SmartImage
          src={spot.cover}
          gradient={GRADIENTS[spot.gradient] ?? GRADIENTS.teal}
          emoji={spot.emoji}
          alt={spotName}
          emojiSize="text-7xl"
          className="h-full w-full"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-700/70 to-transparent p-5 pt-16 text-white">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-hand text-2xl font-bold md:text-3xl">{spotName}</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs backdrop-blur">
              <MapPin size={12} />
              {spot.province.replace(/省|市|自治区|壮族|回族|维吾尔/g, '')} · {cityName}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <RatingStars value={spot.rating} showValue={false} />
            <span className="text-xs text-white/90">
              {spot.rating.toFixed(1)} {lang === 'zh' ? '分' : 'rating'} · {lang === 'zh' ? '热度' : 'heat'} {spot.heat}
            </span>
          </div>
        </div>
      </motion.div>

      {/* 标签 + 操作按钮 */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {spot.tags.map((tg) => (
            <Badge key={tg} color={TAG_COLOR[tg] ?? 'slate'} className="!px-3 !py-1 !text-xs">
              {TAG_LABEL[tg] ? pickText(lang, TAG_LABEL[tg][0], TAG_LABEL[tg][1]) : tg}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {/* 打卡：点击有印章落下的反馈动画 */}
          <motion.div whileTap={{ scale: 0.93 }}>
            <Button variant={checked ? 'danger' : 'secondary'} size="sm" onClick={toggleCheckin}>
              {checked ? <CalendarCheck size={14} /> : <Footprints size={14} />}
              {checked
                ? lang === 'zh' ? '已到访 · 取消打卡' : 'Visited · Undo'
                : lang === 'zh' ? '景区打卡' : 'Check In'}
            </Button>
          </motion.div>
          <motion.div whileTap={{ scale: 0.93 }}>
            <Button variant={fav ? 'danger' : 'outline'} size="sm" onClick={() => toggleSpotFav(spot.id)}>
              <Heart size={14} fill={fav ? 'currentColor' : 'none'} />
              {fav ? (lang === 'zh' ? '已收藏' : 'Saved ✓') : lang === 'zh' ? '收藏景点' : 'Save'}
            </Button>
          </motion.div>
          <motion.div whileTap={{ scale: 0.93 }}>
            <Button size="sm" onClick={addTrip}>
              <Plus size={14} />
              {lang === 'zh' ? '加入我的行程' : 'Add to Trip'}
            </Button>
          </motion.div>
        </div>
      </div>

      {/* 基础信息 */}
      <div className="card-paper mt-4 grid grid-cols-2 gap-4 p-4 md:grid-cols-4 md:p-5">
        <InfoItem icon={<MapPin size={15} />} label={lang === 'zh' ? '地址' : 'Address'} value={spot.address} />
        <InfoItem icon={<Compass size={15} />} label={t('detail.open')} value={spot.openTime} />
        <InfoItem
          icon={<Ticket size={15} />}
          label={lang === 'zh' ? '票价参考' : 'Ticket'}
          value={spot.price === 0 ? (lang === 'zh' ? '免费开放' : 'Free') : `¥${spot.price}${lang === 'zh' ? ' 起' : '+'}`}
        />
        <InfoItem icon={<Timer size={15} />} label={t('detail.duration')} value={lang === 'zh' ? `约 ${spot.duration} 小时` : `~${spot.duration}h`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {/* ============ 文旅讲解（重点板块） ============ */}
          <section className="card-paper relative overflow-hidden p-5 md:p-6">
            {/* 竖排标题装饰 */}
            <div className="pointer-events-none absolute right-4 top-5 hidden select-none md:block">
              <p className="font-hand text-2xl leading-7 tracking-[0.35em] text-jade-200">文旅</p>
              <p className="font-hand text-2xl leading-7 tracking-[0.35em] text-jade-200">讲解</p>
            </div>

            <h2 className="flex items-center gap-1.5 font-hand text-lg font-bold text-ink-700">
              <BookOpenText size={17} className="text-jade-500" />
              {t('detail.culture')}
              <span className="ml-1 rounded-full bg-apricot-100 px-2 py-0.5 text-[10px] font-normal text-apricot-400">
                {lang === 'zh' ? '人文历史 · 民俗背景' : 'History · Folk Customs'}
              </span>
            </h2>
            <p className="mt-1.5 text-xs text-ink-400">
              {lang === 'zh' ? '参观前先读一段，风景会变得不一样' : 'Read before you go — the view changes'}
            </p>

            <div className="mt-4 space-y-4">
              {spot.culture.map((sec, i) => (
                <motion.div
                  key={sec.title}
                  className="relative rounded-2xl border border-dashed border-[#e8dcc8] bg-paper-100/70 p-4"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.1 }}
                >
                  <span className="absolute -top-2.5 left-4 rounded-full bg-jade-500 px-2.5 py-0.5 text-[10px] font-medium text-white">
                    {pickText(lang, sec.title, sec.titleEn)}
                  </span>
                  <p className="mt-1 text-sm leading-loose text-ink-600 md:text-[15px]">
                    {pickText(lang, sec.text, sec.textEn)}
                  </p>
                </motion.div>
              ))}
            </div>
          </section>

          <section className="card-paper p-5">
            <h2 className="font-hand text-lg font-bold text-ink-700">{lang === 'zh' ? '景点简介' : 'About this Spot'}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{pickText(lang, spot.desc, spot.descEn)}</p>
          </section>

          <section className="card-paper p-5">
            <h2 className="flex items-center gap-1.5 font-hand text-lg font-bold text-ink-700">
              <Lightbulb size={16} className="text-apricot-400" />
              {lang === 'zh' ? '游玩贴士' : 'Tips'}
            </h2>
            <ul className="mt-2 space-y-1.5">
              {spot.tips.map((t) => (
                <li key={t} className="flex gap-2 text-sm leading-relaxed text-ink-600">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-jade-400" />
                  {t}
                </li>
              ))}
            </ul>
          </section>

          <section className="card-paper p-5">
            <h2 className="flex items-center gap-1.5 font-hand text-lg font-bold text-ink-700">
              <Bus size={16} className="text-azure-400" />
              {t('detail.transport')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{spot.transport}</p>
          </section>

          {/* 用户评论 */}
          <section className="card-paper p-5">
            <h2 className="font-hand text-lg font-bold text-ink-700">
              {lang === 'zh' ? '游客游记评论' : 'Visitor Comments'}
              <span className="ml-2 text-xs font-normal text-ink-400">{spot.comments.length} {lang === 'zh' ? '条' : ''}</span>
            </h2>
            <div className="mt-4 space-y-5">
              {spot.comments.map((c, i) => (
                <motion.div
                  key={c.id}
                  className="flex gap-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-jade-100 to-apricot-100 text-lg">
                    {c.avatar}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-sm font-semibold text-ink-700">{c.user}</span>
                      <span className="text-[11px] text-ink-400">{c.date}</span>
                    </div>
                    <div className="mt-0.5">
                      <RatingStars value={c.rating} size={11} showValue={false} />
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-ink-600">{c.content}</p>
                    {c.photos.length > 0 && (
                      <div className="mt-2 flex gap-2">
                        {c.photos.map((p) => (
                          <SmartImage
                            key={p}
                            src={p}
                            gradient={GRADIENTS.sky}
                            emoji="📷"
                            alt="游客实拍"
                            emojiSize="text-2xl"
                            className="h-20 w-28 rounded-2xl"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        </div>

        {/* 右侧：位置示意 + CTA */}
        <aside className="space-y-4">
          <div className="card-paper p-5">
            <h2 className="flex items-center gap-1.5 font-hand text-lg font-bold text-ink-700">
              <MapPinned size={16} className="text-jade-500" />
              {lang === 'zh' ? '位置示意' : 'Location'}
            </h2>
            <div className="mt-3 flex h-44 items-center justify-center rounded-2xl border-2 border-dashed border-jade-200 bg-gradient-to-br from-jade-50 via-paper-50 to-azure-100">
              <div className="text-center">
                <span className="text-4xl" aria-hidden>
                  📍
                </span>
                <p className="mt-1 text-xs font-medium text-ink-500">
                  {cityName} · {spotName}
                </p>
                <p className="mt-0.5 text-[10px] text-ink-400/70">
                  {lang === 'zh' ? '手绘示意，暂未接入地图服务' : 'Hand-drawn sketch, no map service'}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-400">
              {lang === 'zh'
                ? '已在数据中预留 coords 坐标字段，后续可无缝接入地图能力。'
                : 'Coordinates are reserved in data for future map integration.'}
            </p>
          </div>

          <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-jade-500 to-jade-700 p-5 text-white shadow-soft">
            <span className="pointer-events-none absolute -right-6 -top-6 text-7xl opacity-20">🧭</span>
            <p className="font-hand text-lg font-bold">{lang === 'zh' ? '想去这里？' : 'Want to go?'}</p>
            <p className="mt-1 text-xs leading-relaxed text-white/85">
              {lang === 'zh'
                ? '加入行程，拖拽调整顺序，还能导出一份文本清单发给同行的小伙伴。'
                : 'Add to your trip, drag to reorder, then export a text list for your travel buddies.'}
            </p>
            <button
              onClick={addTrip}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-white py-2.5 text-sm font-medium text-jade-700 transition hover:bg-jade-50"
            >
              <Plus size={15} />
              {lang === 'zh' ? '加入我的行程' : 'Add to Trip'}
            </button>
            <button
              onClick={toggleCheckin}
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-white/40 py-2.5 text-sm text-white transition hover:bg-white/10"
            >
              <Footprints size={15} />
              {checked
                ? lang === 'zh' ? '已打卡 · 点击取消' : 'Checked In · Tap to Undo'
                : lang === 'zh' ? '标记我来过（打卡）' : 'Mark Me Here (Check In)'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-jade-50 text-jade-600">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] text-ink-400">{label}</p>
        <p className="mt-0.5 text-xs font-medium leading-relaxed text-ink-600">{value}</p>
      </div>
    </div>
  );
}

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
