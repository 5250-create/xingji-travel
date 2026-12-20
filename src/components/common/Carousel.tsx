import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Banner } from '@/types';
import SmartImage from './SmartImage';
import { useLangStore, pickText } from '@/i18n';

/** 首页轮播 Banner：4 秒自动切换，支持左右切换与圆点（文案随语言切换） */
export default function Carousel({ items }: { items: Banner[] }) {
  const [idx, setIdx] = useState(0);
  const lang = useLangStore((s) => s.lang);
  const len = items.length;

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % len), 4000);
    return () => clearInterval(t);
  }, [len]);

  return (
    <div className="relative h-44 overflow-hidden rounded-2xl shadow-soft md:h-64">
      <div
        className="flex h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${idx * 100}%)` }}
      >
        {items.map((b) => (
          <Link
            key={b.id}
            to={`/spots?city=${encodeURIComponent(b.city)}`}
            className="relative block h-full w-full shrink-0"
          >
            <SmartImage
              src={b.cover}
              gradient={`bg-gradient-to-r ${b.gradient}`}
              emoji={b.emoji}
              alt={pickText(lang, b.title, b.titleEn)}
              emojiSize="text-6xl"
              className="h-full w-full"
            />
            {/* 底部文字浮层 */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-4 pt-10 text-white md:p-6">
              <p className="text-lg font-bold md:text-2xl">{pickText(lang, b.title, b.titleEn)}</p>
              <p className="mt-1 text-xs text-white/85 md:text-sm">{pickText(lang, b.subtitle, b.subtitleEn)}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* 左右箭头（桌面端） */}
      <button
        onClick={() => setIdx((idx - 1 + len) % len)}
        className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-paper-50/85 p-1.5 text-ink-700 backdrop-blur transition hover:bg-paper-50 md:block"
        aria-label="上一张"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        onClick={() => setIdx((idx + 1) % len)}
        className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-paper-50/85 p-1.5 text-ink-700 backdrop-blur transition hover:bg-paper-50 md:block"
        aria-label="下一张"
      >
        <ChevronRight size={18} />
      </button>

      {/* 圆点指示器 */}
      <div className="absolute bottom-3 right-4 flex gap-1.5">
        {items.map((b, i) => (
          <button
            key={b.id}
            onClick={() => setIdx(i)}
            aria-label={`跳转第 ${i + 1} 张`}
            className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/50'}`}
          />
        ))}
      </div>
    </div>
  );
}
