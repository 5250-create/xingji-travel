import type { ReactNode } from 'react';

const COLORS: Record<string, string> = {
  brand: 'bg-brand-50 text-brand-700',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-500',
  sky: 'bg-sky-50 text-sky-600',
  violet: 'bg-violet-50 text-violet-600',
  slate: 'bg-paper-200 text-ink-500',
};

/** 小圆角标签 */
export default function Badge({
  color = 'slate',
  children,
  className = '',
}: {
  color?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${COLORS[color] ?? COLORS.slate} ${className}`}
    >
      {children}
    </span>
  );
}
