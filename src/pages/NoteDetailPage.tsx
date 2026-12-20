import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Eye, Flag, Heart, MapPin } from 'lucide-react';
import { notes } from '@/mock/notes';
import { useUserStore } from '@/stores/userStore';
import { toast } from '@/components/ui/Toast';
import SmartImage from '@/components/common/SmartImage';
import NoteCard from '@/components/common/NoteCard';
import GuideSources from '@/components/common/GuideSources';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { TAG_COLOR } from '@/components/common/AttractionCard';
import { useT, useLangStore, pickText } from '@/i18n';
import { CITY_EN } from '@/mock/cities';

/** 游记详情页：图文内容 + 点赞收藏 + 相关推荐（标题/摘要双语，正文为模拟 UGC 中文内容） */
export default function NoteDetailPage() {
  const { id } = useParams();
  const note = notes.find((n) => n.id === id);
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);

  const liked = useUserStore((s) => (note ? s.likedNoteIds.includes(note.id) : false));
  const toggleNoteLike = useUserStore((s) => s.toggleNoteLike);
  const faved = useUserStore((s) => (note ? s.favoriteNoteIds.includes(note.id) : false));
  const toggleNoteFav = useUserStore((s) => s.toggleNoteFav);

  if (!note) {
    return (
      <EmptyState
        emoji="📖"
        title={t('notes.notFound')}
        action={
          <Link to="/notes">
            <Button variant="secondary">{t('notes.back')}</Button>
          </Link>
        }
      />
    );
  }

  // 相关推荐：同城市游记（排除自己）
  const related = notes
    .filter((n) => n.id !== note.id && n.cities.some((c) => note.cities.includes(c)))
    .slice(0, 2);

  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <Link
        to="/notes"
        className="mb-4 inline-flex items-center gap-1 text-sm text-ink-500 transition hover:text-brand-600"
      >
        <ArrowLeft size={15} />
        {t('notes.back')}
      </Link>

      {/* 头图 */}
      <div className="relative h-48 overflow-hidden rounded-3xl shadow-paper md:h-64">
        <SmartImage
          src={note.cover}
          gradient={note.coverGradient}
          emoji={note.coverEmoji}
          alt={pickText(lang, note.title, note.titleEn)}
          emojiSize="text-6xl"
          className="h-full w-full"
        />
      </div>

      {/* 标题与作者 */}
      <div className="mt-5">
        <h1 className="text-xl font-bold leading-snug text-ink-700 md:text-2xl">
          {pickText(lang, note.title, note.titleEn)}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-400">
          <span className="flex items-center gap-1.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-brand-50 text-sm">
              {note.author.avatar}
            </span>
            <span className="font-medium text-ink-600">{note.author.name}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin size={12} />
            {note.cities.map((c) => pickText(lang, c, CITY_EN[c])).join(' · ')}
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays size={12} />
            {t('notes.days', { d: note.days })} · {note.date}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye size={12} />
            {note.views.toLocaleString()} {t('notes.views')}
          </span>
        </div>
        <div className="mt-3 flex gap-1.5">
          {note.tags.map((tg) => (
            <Badge key={tg} color={TAG_COLOR[tg as keyof typeof TAG_COLOR] ?? 'slate'}>
              {tg}
            </Badge>
          ))}
        </div>
      </div>

      {/* 图文正文 */}
      <article className="mt-6 space-y-4 rounded-2xl bg-paper-50 p-5 shadow-paper md:p-7">
        {note.content.map((sec, i) =>
          sec.type === 'text' ? (
            <p key={i} className="text-sm leading-loose text-ink-700 md:text-[15px]">
              {sec.text}
            </p>
          ) : (
            <figure key={i}>
              <SmartImage
                src={sec.image}
                gradient={note.coverGradient}
                emoji="📷"
                alt={sec.caption ?? '游记配图'}
                className="h-52 w-full rounded-2xl md:h-72"
              />
              {sec.caption && (
                <figcaption className="mt-2 text-center text-xs text-ink-400">{sec.caption}</figcaption>
              )}
            </figure>
          )
        )}
      </article>

      {/* 点赞 / 收藏 */}
      <div className="mt-5 flex items-center justify-center gap-3">
        <Button variant={liked ? 'primary' : 'outline'} onClick={() => toggleNoteLike(note.id)}>
          <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
          {liked ? (lang === 'zh' ? '已点赞' : 'Liked') : t('common.like')} · {(note.likes + (liked ? 1 : 0)).toLocaleString()}
        </Button>
        <Button
          variant={faved ? 'secondary' : 'outline'}
          onClick={() => {
            toggleNoteFav(note.id);
            toast(lang === 'zh' ? (faved ? '已取消收藏' : '已收藏到「我的收藏」') : faved ? 'Removed from favorites' : 'Saved to favorites');
          }}
        >
          <Flag size={16} />
          {faved ? (lang === 'zh' ? '已收藏' : 'Saved') : t('common.favorite')}
        </Button>
      </div>

      {/* 攻略直达：按本篇目的地一键搜索各平台最新攻略 */}
      <section className="mt-8">
        <GuideSources defaultQuery={`${note.cities[0]}旅游攻略`} compact />
      </section>

      {/* 相关游记 */}
      {related.length > 0 && (
        <section className="mt-9">
          <h2 className="mb-4 text-lg font-bold text-ink-700">
            {lang === 'zh' ? '去过这些地方的人也看了' : 'Travelers also viewed'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {related.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
