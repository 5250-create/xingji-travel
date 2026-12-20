import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MapPin } from 'lucide-react';
import type { TravelNote } from '@/types';
import { useUserStore } from '@/stores/userStore';
import SmartImage from './SmartImage';
import { useT, useLangStore, pickText } from '@/i18n';
import { CITY_EN } from '@/mock/cities';

/** 游记卡片：封面、标题、作者、城市与天数（标题/摘要随语言切换） */
export default function NoteCard({ note, index = 0 }: { note: TravelNote; index?: number }) {
  const liked = useUserStore((s) => s.likedNoteIds.includes(note.id));
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.35 }}
    >
      <Link
        to={`/notes/${note.id}`}
        className="group block overflow-hidden rounded-4xl border border-[#e8dcc8] bg-paper-50 shadow-paper transition-all hover:-translate-y-1"
      >
        <div className="relative h-36 md:h-40">
          <SmartImage
            src={note.cover}
            gradient={note.coverGradient}
            emoji={note.coverEmoji}
            alt={pickText(lang, note.title, note.titleEn)}
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-paper-50/90 px-2.5 py-0.5 text-[11px] font-medium text-ink-600 backdrop-blur">
            <MapPin size={11} />
            {pickText(lang, note.cities[0], CITY_EN[note.cities[0]])}
          </span>
        </div>

        <div className="p-3.5">
          <h3 className="line-clamp-1 font-hand text-base font-semibold text-ink-700 group-hover:text-jade-600">
            {pickText(lang, note.title, note.titleEn)}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-400">
            {pickText(lang, note.summary, note.summaryEn)}
          </p>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-400">
            <span className="inline-flex items-center gap-1">
              <span className="text-sm" aria-hidden>
                {note.author.avatar}
              </span>
              {note.author.name}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-0.5 text-lotus-400">
                <Heart size={12} fill={liked ? 'currentColor' : 'none'} />
                {(note.likes + (liked ? 1 : 0)).toLocaleString()}
              </span>
              <span>{t('notes.days', { d: note.days })}</span>
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
