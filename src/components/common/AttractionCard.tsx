import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Heart } from 'lucide-react';
import type { Attraction, AttractionTag } from '@/types';
import { GRADIENTS } from '@/mock/attractions';
import { useUserStore } from '@/stores/userStore';
import SmartImage from './SmartImage';
import Badge from '@/components/ui/Badge';
import RatingStars from '@/components/ui/RatingStars';
import { useT, pickText } from '@/i18n';
import { CITY_EN } from '@/mock/cities';

export const TAG_COLOR: Record<AttractionTag, string> = {
  人文: 'amber',
  自然: 'brand',
  红色文旅: 'rose',
  古镇: 'sky',
  美食: 'violet',
};

/** 标签双语显示名（SpotsPage 筛选条复用） */
export const TAG_LABEL: Record<AttractionTag, [string, string]> = {
  人文: ['人文', 'Culture'],
  自然: ['自然', 'Nature'],
  红色文旅: ['红色文旅', 'Red Heritage'],
  古镇: ['古镇', 'Ancient Town'],
  美食: ['美食', 'Food'],
};

/** 景点卡片：封面、评分、标签、票价与时长（名称/简介/标签随语言切换） */
export default function AttractionCard({ spot, index = 0 }: { spot: Attraction; index?: number }) {
  const fav = useUserStore((s) => s.favoriteSpotIds.includes(spot.id));
  const toggleSpotFav = useUserStore((s) => s.toggleSpotFav);
  const { lang, t } = useT();
  const cityName = pickText(lang, spot.city, CITY_EN[spot.city]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.35 }}
    >
      <Link
        to={`/spots/${spot.id}`}
        className="group block overflow-hidden rounded-4xl border border-[#e8dcc8] bg-paper-50 shadow-paper transition-all hover:-translate-y-1"
      >
        <div className="relative h-40 md:h-44">
          <SmartImage
            src={spot.cover}
            gradient={GRADIENTS[spot.gradient] ?? GRADIENTS.teal}
            emoji={spot.emoji}
            alt={pickText(lang, spot.name, spot.nameEn)}
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-paper-50/90 px-2.5 py-0.5 text-[11px] font-medium text-ink-600 backdrop-blur">
            {cityName}
          </span>
          <button
            aria-label={t('common.favorite')}
            onClick={(e) => {
              e.preventDefault();
              toggleSpotFav(spot.id);
            }}
            className="absolute right-3 top-3 rounded-full bg-paper-50/90 p-1.5 backdrop-blur transition hover:scale-110"
          >
            <Heart size={15} fill={fav ? 'currentColor' : 'none'} className={fav ? 'text-lotus-400' : 'text-ink-400'} />
          </button>
        </div>

        <div className="p-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate font-hand text-base font-semibold text-ink-700 group-hover:text-jade-600">
              {pickText(lang, spot.name, spot.nameEn)}
            </h3>
            <RatingStars value={spot.rating} />
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-400">
            {pickText(lang, spot.desc, spot.descEn)}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {spot.tags.map((tg) => (
              <Badge key={tg} color={TAG_COLOR[tg] ?? 'slate'}>
                {TAG_LABEL[tg] ? pickText(lang, TAG_LABEL[tg][0], TAG_LABEL[tg][1]) : tg}
              </Badge>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#e8dcc8] pt-2.5 text-xs text-ink-400">
            <span className="inline-flex items-center gap-1">
              <Clock size={13} />
              {lang === 'zh' ? `约 ${spot.duration} 小时` : `~${spot.duration}h`}
            </span>
            <span className="font-semibold text-jade-600">
              {spot.price === 0 ? t('common.free') : `¥${spot.price}${lang === 'zh' ? ' 起' : '+'}`}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
