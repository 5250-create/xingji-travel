import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAvatarStore } from '@/stores/avatarStore';
import { useCursorAvatar } from '@/components/avatar/useCursorAvatar';
import FootprintTrail from '@/components/fx/FootprintTrail';
import AvatarCustomizer from '@/components/avatar/AvatarCustomizer';

/**
 * 旅行者特效总集成（挂在 App 根部）：
 * 1. useCursorAvatar —— 形象替换全局鼠标指针
 * 2. FootprintTrail  —— PC 端鼠标移动脚印拖尾
 * 3. AvatarCustomizer —— 首次进入主业务页自动弹出装扮弹窗（仅一次）
 */
export default function TravelerFX() {
  const location = useLocation();
  const configured = useAvatarStore((s) => s.configured);
  const uiOpen = useAvatarStore((s) => s.uiOpen);
  const openUi = useAvatarStore((s) => s.openUi);
  const closeUi = useAvatarStore((s) => s.closeUi);
  const skip = useAvatarStore((s) => s.skip);

  useCursorAvatar();

  const onIntro = location.pathname === '/intro';

  // 首次进入主业务页（非开场页）时自动弹出一次
  useEffect(() => {
    if (!configured && !onIntro) openUi();
  }, [configured, onIntro, openUi]);

  /** 弹窗以任何方式关闭且从未配置过 → 视为「跳过」，避免每次切页反复打扰 */
  const handleClose = () => {
    if (!configured) skip();
    closeUi();
  };

  return (
    <>
      <FootprintTrail />
      <AvatarCustomizer open={uiOpen} onClose={handleClose} />
    </>
  );
}
