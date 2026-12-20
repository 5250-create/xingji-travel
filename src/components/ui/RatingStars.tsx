import { Star } from 'lucide-react';

/** 五星评分展示 */
export default function RatingStars({
  value,
  size = 13,
  showValue = true,
}: {
  value: number;
  size?: number;
  showValue?: boolean;
}) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-400">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          fill={i < full ? 'currentColor' : 'none'}
          className={i < full ? '' : 'text-ink-400/50'}
        />
      ))}
      {showValue && (
        <span className="ml-1 text-xs font-semibold text-ink-700">{value.toFixed(1)}</span>
      )}
    </span>
  );
}
