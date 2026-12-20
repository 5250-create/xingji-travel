import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/** 板块标题 + 可选「更多」入口 */
export default function SectionTitle({
  title,
  subtitle,
  more,
}: {
  title: string;
  subtitle?: string;
  more?: { to: string; label?: string };
}) {
  return (
    <div className="mb-4 flex items-end justify-between">
      <div>
        <h2 className="text-lg font-bold text-ink-700 md:text-xl">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-ink-400">{subtitle}</p>}
      </div>
      {more && (
        <Link
          to={more.to}
          className="inline-flex shrink-0 items-center gap-0.5 text-sm text-brand-600 hover:text-brand-700"
        >
          {more.label ?? '更多'}
          <ChevronRight size={16} />
        </Link>
      )}
    </div>
  );
}
