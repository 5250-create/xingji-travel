import { Link } from 'react-router-dom';
import { PenLine } from 'lucide-react';
import { notes } from '@/mock/notes';
import NoteCard from '@/components/common/NoteCard';
import GuideSources from '@/components/common/GuideSources';
import Badge from '@/components/ui/Badge';
import { useT, useLangStore } from '@/i18n';

/** 游记攻略列表页 */
export default function NotesPage() {
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);
  const sorted = [...notes].sort((a, b) => b.likes - a.likes);

  return (
    <div className="animate-fade-up">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-hand text-xl font-bold text-ink-700 md:text-2xl">{t('notes.title')}</h1>
          <p className="mt-0.5 text-xs text-ink-400">
            {lang === 'zh'
              ? '真实玩家的行程复盘，抄作业之前先看看别人的踩坑记录'
              : 'Real itineraries from real travelers — read their lessons before you copy'}
          </p>
        </div>
        <Badge color="brand" className="!px-3 !py-1 !text-xs">
          <PenLine size={12} className="mr-1" />
          {lang === 'zh' ? '经验合集' : 'Curated stories'}
        </Badge>
      </div>

      {/* 攻略直达：小红书 / 马蜂窝 / 携程 / 抖音 / B站 */}
      <GuideSources />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((n, i) => (
          <NoteCard key={n.id} note={n} index={i} />
        ))}
      </div>

      <p className="mt-8 text-center text-xs text-ink-400">
        {lang === 'zh' ? '想分享你的旅行故事？' : 'Want to share your story?'}
        <Link to="/plan" className="text-jade-600">
          {lang === 'zh' ? '先去规划一条线路 →' : 'Plan a route first →'}
        </Link>
      </p>
    </div>
  );
}
