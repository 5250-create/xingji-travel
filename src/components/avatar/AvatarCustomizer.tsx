import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useAvatarStore, DEFAULT_AVATAR } from '@/stores/avatarStore';
import { AVATAR_BASES, AVATAR_ACCESSORIES } from './avatarSvg';
import TravelerAvatar from './TravelerAvatar';
import { useT, useLangStore } from '@/i18n';
import type { AvatarConfig } from '@/types';
import { toast } from '@/components/ui/Toast';

/** 预设 Emoji 形象（可任选，也可在下方输入任意 Emoji） */
const EMOJI_PRESETS = ['🐶', '🦊', '🐼', '🐻', '🐱', '🐰', '🐸', '🐧', '🦁', '🐯', '🐨', '🐵', '🦄', '🐢', '🐬', '🦋', '🌻', '⭐', '🍀', '🎒'];
/** 预设体色 */
const COLOR_PRESETS = ['#aeb6c2', '#c99a6a', '#f29a5b', '#fdfdfb', '#ffd95e', '#f6d8a6', '#9ec5a4', '#b7a7d6', '#e88b8b', '#7fb8c9'];

/**
 * 旅行者形象设置弹窗：
 * - 首次进入主业务页自动弹出（configured=false 时由 TravelerFX 触发）
 * - 支持：基础形象 / 装饰 / 自定义 Emoji 形象 / 自定义体色 / 自定义昵称
 * - 实时预览；保存后同步到个人中心（鼠标指针恒为脚印，与形象独立）
 */
export default function AvatarCustomizer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useT();
  const lang = useLangStore((s) => s.lang);
  const config = useAvatarStore((s) => s.config);
  const save = useAvatarStore((s) => s.save);

  const [draft, setDraft] = useState<AvatarConfig>(config);

  // 每次打开时同步已保存形象
  useEffect(() => {
    if (open) setDraft(config);
  }, [open, config]);

  const toggleAccessory = (id: string) =>
    setDraft((d) => ({
      ...d,
      accessories: d.accessories.includes(id)
        ? d.accessories.filter((a) => a !== id)
        : [...d.accessories, id],
    }));

  const handleSave = () => {
    save(draft);
    toast(t('avatar.saved'));
    window.setTimeout(onClose, 650);
  };

  const handleDefault = () => {
    save(DEFAULT_AVATAR);
    onClose();
  };

  /** 从自定义 Emoji 形象切回动物形象（清除 emoji 字段） */
  const clearEmoji = () => setDraft((d) => {
    const next = { ...d };
    delete next.emoji;
    return next;
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-ink-900/35 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-paper-300 bg-paper-50 p-6 shadow-2xl no-scrollbar"
            initial={{ scale: 0.86, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              aria-label={t('common.close')}
              className="absolute right-4 top-4 rounded-full p-1.5 text-ink-400 transition hover:bg-paper-200 hover:text-ink-700"
            >
              <X size={18} />
            </button>

            <h2 className="pr-8 text-xl font-bold text-ink-800">🎒 {t('avatar.title')}</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-500">{t('avatar.subtitle')}</p>

            {/* 预览台 */}
            <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-paper-300 bg-gradient-to-b from-brand-50 to-paper-100 py-4">
              <motion.div
                key={`${draft.emoji || draft.base}-${draft.bodyColor || ''}-${draft.accessories.join(',')}`}
                initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              >
                <TravelerAvatar config={draft} size={96} />
              </motion.div>
              <span className="mt-1 text-[11px] text-ink-400">{t('avatar.preview')}</span>
            </div>

            {/* 自定义昵称 */}
            <div className="mt-4">
              <label htmlFor="avatar-nickname" className="mb-1.5 block text-sm font-semibold text-ink-700">
                {t('avatar.nickname')}
              </label>
              <input
                id="avatar-nickname"
                type="text"
                maxLength={12}
                value={draft.nickname ?? ''}
                onChange={(e) => setDraft((d) => ({ ...d, nickname: e.target.value }))}
                placeholder={lang === 'zh' ? '旅行者小行' : 'Traveler Xiaoxing'}
                className="w-full rounded-xl border border-paper-300 bg-white px-3 py-2 text-sm text-ink-700 outline-none transition focus:border-brand-400"
              />
            </div>

            {/* 自定义 Emoji 形象 */}
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-sm font-semibold text-ink-700">{t('avatar.emoji')}</p>
                {draft.emoji && (
                  <button onClick={clearEmoji} className="text-[11px] text-brand-600 underline">
                    {t('avatar.emojiClear')}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-10 gap-1">
                {EMOJI_PRESETS.map((e) => (
                  <motion.button
                    key={e}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setDraft((d) => ({ ...d, emoji: e }))}
                    className={`flex aspect-square items-center justify-center rounded-lg border text-lg transition ${
                      draft.emoji === e
                        ? 'border-brand-400 bg-brand-50'
                        : 'border-transparent bg-paper-100 hover:bg-paper-200'
                    }`}
                  >
                    {e}
                  </motion.button>
                ))}
              </div>
              <input
                type="text"
                value={draft.emoji ?? ''}
                onChange={(e) => setDraft((d) => ({ ...d, emoji: Array.from(e.target.value).slice(0, 4).join('') }))}
                placeholder={t('avatar.emojiInput')}
                className="mt-2 w-full rounded-xl border border-paper-300 bg-white px-3 py-2 text-center text-lg outline-none transition focus:border-brand-400"
              />
            </div>

            {/* 自定义体色 */}
            <div className="mt-4">
              <p className="mb-1.5 text-sm font-semibold text-ink-700">{t('avatar.color')}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {COLOR_PRESETS.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setDraft((d) => ({ ...d, bodyColor: c }))}
                    aria-label={c}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      draft.bodyColor?.toLowerCase() === c.toLowerCase()
                        ? 'border-brand-500 ring-2 ring-brand-200'
                        : 'border-paper-300 hover:scale-110'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <label className="relative flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-paper-300 text-ink-400" title={t('avatar.colorCustom')}>
                  <span className="text-sm leading-none">+</span>
                  <input
                    type="color"
                    value={draft.bodyColor ?? '#aeb6c2'}
                    onChange={(e) => setDraft((d) => ({ ...d, bodyColor: e.target.value }))}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </label>
                {draft.bodyColor && (
                  <button onClick={() => setDraft((d) => { const n = { ...d }; delete n.bodyColor; return n; })} className="text-[11px] text-ink-400 underline">
                    {t('avatar.colorReset')}
                  </button>
                )}
              </div>
            </div>

            {/* 基础形象（单选，设置 Emoji 形象后仍可选，切回动物形象时生效） */}
            <div className={`mt-4 ${draft.emoji ? 'opacity-50' : ''}`}>
              <p className="mb-2 text-sm font-semibold text-ink-700">{t('avatar.base')}</p>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_BASES.map((b) => (
                  <motion.button
                    key={b}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setDraft((d) => ({ ...d, base: b }))}
                    title={t(`avatar.b.${b}`)}
                    className={`flex flex-col items-center rounded-2xl border-2 py-2 transition ${
                      draft.base === b && !draft.emoji
                        ? 'border-brand-400 bg-brand-50 shadow-md'
                        : 'border-transparent bg-paper-100 hover:border-paper-300'
                    }`}
                  >
                    <TravelerAvatar config={{ base: b, accessories: [] }} size={34} />
                  </motion.button>
                ))}
              </div>
            </div>

            {/* 装饰（多选） */}
            <div className={`mt-4 ${draft.emoji ? 'opacity-50' : ''}`}>
              <p className="mb-2 text-sm font-semibold text-ink-700">{t('avatar.accessory')}</p>
              <div className="flex flex-wrap gap-2">
                {AVATAR_ACCESSORIES.map((a) => {
                  const on = draft.accessories.includes(a);
                  return (
                    <motion.button
                      key={a}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => toggleAccessory(a)}
                      className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs transition ${
                        on
                          ? 'border-brand-400 bg-brand-100 text-brand-700'
                          : 'border-paper-300 bg-paper-100 text-ink-500 hover:bg-paper-200'
                      }`}
                    >
                      <TravelerAvatar config={{ base: draft.base, accessories: [a] }} size={20} />
                      {t(`avatar.a.${a}`)}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-700">
              💡 {t('avatar.tip')}
            </p>

            {/* 操作区 */}
            <div className="mt-4 flex gap-3">
              <button
                onClick={handleDefault}
                className="flex-1 rounded-full border-2 border-paper-300 py-2.5 text-sm font-medium text-ink-500 transition hover:bg-paper-200"
              >
                {t('avatar.useDefault')}
              </button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleSave}
                className="flex-[1.6] rounded-full bg-brand-500 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600"
              >
                {t('common.confirm')} ✈️
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
