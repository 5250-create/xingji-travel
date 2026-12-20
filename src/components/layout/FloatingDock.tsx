import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import MusicWidget from '@/components/music/MusicWidget';
import LangSwitch from './LangSwitch';
import { useAvatarStore } from '@/stores/avatarStore';
import { useT } from '@/i18n';
import { AFDIAN_LINK_PROPS } from '@/config/support';
import TravelerAvatar from '@/components/avatar/TravelerAvatar';

/**
 * 右下角悬浮坞：音乐组件（可展开面板 + 唱片钮）+ 形象装扮按钮 + 支持作者 + 语言切换。
 * 均为全站悬浮控件；面板向上展开互不遮挡。
 */
export default function FloatingDock() {
  const { t } = useT();
  const config = useAvatarStore((s) => s.config);
  const openUi = useAvatarStore((s) => s.openUi);

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex flex-col items-end gap-2">
      {/* 音乐：展开面板在其 DOM 之前 → 视觉上位于按钮上方 */}
      <MusicWidget />
      {/* 支持 + 形象 + 语言行 */}
      <div className="flex items-center gap-2">
        {/* 爱发电支持入口：低调的爱心，悬停点亮 */}
        <motion.a
          {...AFDIAN_LINK_PROPS}
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.08 }}
          aria-label={t('support.tip')}
          title={t('support.tip')}
          className="flex h-[40px] w-[40px] items-center justify-center rounded-full border-2 border-paper-300 bg-paper-50 text-ink-300 shadow-lg transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500"
        >
          <Heart size={17} />
        </motion.a>
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={openUi}
          aria-label={t('avatar.reset')}
          title={t('avatar.reset')}
          className="flex h-[40px] w-[40px] items-center justify-center rounded-full border-2 border-paper-300 bg-paper-50 shadow-lg transition hover:bg-paper-100"
        >
          <TravelerAvatar config={config} size={26} />
        </motion.button>
        <LangSwitch />
      </div>
    </div>
  );
}
