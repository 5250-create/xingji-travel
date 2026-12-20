import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Music2, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { TRACKS, musicEngine } from './musicEngine';
import { useMusicStore } from '@/stores/musicStore';
import { useT, pickText, LANGS, useLangStore } from '@/i18n';

/**
 * 全站悬浮音乐组件（固定于右下角）：
 * - 折叠态：圆形唱片按钮，播放中旋转 + 均衡器点
 * - 展开态：上一首 / 播放暂停 / 下一首 / 音量滑杆 / 选曲列表
 * - 偏好（曲目/音量/播放态）由 musicStore 持久化；开场动画页同样可用
 */
export default function MusicWidget() {
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const playing = useMusicStore((s) => s.playing);
  const trackIdx = useMusicStore((s) => s.trackIdx);
  const volume = useMusicStore((s) => s.volume);
  const setPlaying = useMusicStore((s) => s.setPlaying);
  const setTrackIdx = useMusicStore((s) => s.setTrackIdx);
  const setVolume = useMusicStore((s) => s.setVolume);
  const [expanded, setExpanded] = useState(false);

  const track = TRACKS[trackIdx] ?? TRACKS[0];

  /** 引擎与 store 单向同步：store 是唯一事实来源 */
  useEffect(() => {
    if (playing) musicEngine.start(trackIdx);
    else musicEngine.stop();
  }, [playing, trackIdx]);

  useEffect(() => {
    musicEngine.setVolume(volume);
  }, [volume]);

  const shift = (d: number) => setTrackIdx((trackIdx + d + TRACKS.length) % TRACKS.length);

  return (
    <div className="flex items-end gap-2">
      {/* 展开面板 */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, x: 16, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="w-64 rounded-3xl border-2 border-paper-300 bg-paper-50/95 p-4 shadow-xl backdrop-blur"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                {t('music.nowPlaying')}
              </p>
              {/* 语言快捷切换（与悬浮坞一致的小开关） */}
              <button
                onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
                className="rounded-full bg-paper-200 px-2 py-0.5 text-[10px] font-bold text-ink-500 transition hover:bg-paper-300"
              >
                {lang === 'zh' ? 'EN' : '中'}
              </button>
            </div>
            <motion.p
              key={track.id + lang}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1 text-lg font-bold text-ink-800"
            >
              ♪ {pickText(lang, track.name.zh, track.name.en)}
            </motion.p>
            <p className="text-[11px] text-ink-400">{pickText(lang, track.mood.zh, track.mood.en)}</p>

            {/* 控制：上一首 / 播放暂停 / 下一首 */}
            <div className="mt-3 flex items-center justify-center gap-3">
              <button
                onClick={() => shift(-1)}
                aria-label={t('music.prev')}
                className="rounded-full p-2 text-ink-500 transition hover:bg-paper-200"
              >
                <SkipBack size={18} />
              </button>
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={() => setPlaying(!playing)}
                aria-label={playing ? t('music.pause') : t('music.play')}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600"
              >
                {playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
              </motion.button>
              <button
                onClick={() => shift(1)}
                aria-label={t('music.next')}
                className="rounded-full p-2 text-ink-500 transition hover:bg-paper-200"
              >
                <SkipForward size={18} />
              </button>
            </div>

            {/* 音量 */}
            <div className="mt-3 flex items-center gap-2">
              <Volume2 size={15} className="shrink-0 text-ink-400" aria-label={t('music.volume')} />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                aria-label={t('music.volume')}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-paper-300 accent-brand-500"
              />
            </div>

            {/* 选曲列表 */}
            <div className="mt-3 max-h-36 space-y-1 overflow-y-auto pr-1">
              {TRACKS.map((tk, i) => (
                <button
                  key={tk.id}
                  onClick={() => {
                    setTrackIdx(i);
                    setPlaying(true);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs transition ${
                    i === trackIdx
                      ? 'bg-brand-100 font-bold text-brand-700'
                      : 'text-ink-500 hover:bg-paper-200'
                  }`}
                >
                  <span>{pickText(lang, tk.name.zh, tk.name.en)}</span>
                  <span className="text-[10px] text-ink-400">
                    {pickText(lang, tk.mood.zh, tk.mood.en)}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 唱片按钮（折叠/展开开关） */}
      <motion.button
        layout
        onClick={() => setExpanded((v) => !v)}
        aria-label={t('music.title')}
        className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-paper-300 bg-paper-50 text-ink-600 shadow-lg"
        whileTap={{ scale: 0.92 }}
      >
        <motion.span
          animate={playing ? { rotate: 360 } : { rotate: 0 }}
          transition={playing ? { repeat: Infinity, duration: 5, ease: 'linear' } : { duration: 0.3 }}
          className="flex"
        >
          <Music2 size={22} className={playing ? 'text-brand-500' : ''} />
        </motion.span>
        {/* 播放中的均衡器小点 */}
        {playing && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3 items-end gap-[2px] rounded-full bg-brand-500 px-[3px] pb-[2px] pt-[1px]">
            <motion.i animate={{ height: [3, 6, 3] }} transition={{ repeat: Infinity, duration: 0.7 }} className="block w-[2px] rounded bg-white" />
            <motion.i animate={{ height: [5, 2, 5] }} transition={{ repeat: Infinity, duration: 0.6 }} className="block w-[2px] rounded bg-white" />
          </span>
        )}
      </motion.button>
    </div>
  );
}
