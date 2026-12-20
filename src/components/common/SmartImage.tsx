import { useImageFallback } from '@/hooks/useImageFallback';

/**
 * 智能图片：加载失败（或离线）时降级为渐变 + emoji 占位
 */
export default function SmartImage({
  src,
  gradient,
  emoji,
  alt = '',
  className = '',
  emojiSize = 'text-5xl',
}: {
  src?: string;
  gradient: string; // tailwind 渐变类，如 'from-teal-200 to-cyan-200'
  emoji: string;
  alt?: string;
  className?: string;
  emojiSize?: string;
}) {
  const { failed, onError } = useImageFallback(src);

  if (!src || failed) {
    return (
      <div
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br ${gradient} ${className}`}
      >
        <span className={emojiSize} aria-hidden>
          {emoji}
        </span>
      </div>
    );
  }

  return <img src={src} alt={alt} onError={onError} loading="lazy" className={`object-cover ${className}`} />;
}
