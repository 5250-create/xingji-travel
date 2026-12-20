import type { ReactNode } from 'react';

/** 空状态占位（无收藏 / 暂无行程等） */
export default function EmptyState({
  emoji = '🧭',
  title,
  desc,
  action,
}: {
  emoji?: string;
  title: string;
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-paper-50 py-16 text-center shadow-paper">
      <div className="text-5xl" aria-hidden>
        {emoji}
      </div>
      <p className="mt-4 text-base font-semibold text-ink-700">{title}</p>
      {desc && <p className="mt-1 max-w-xs text-sm leading-relaxed text-ink-400">{desc}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
