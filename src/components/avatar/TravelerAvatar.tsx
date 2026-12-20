import { useMemo } from 'react';
import type { AvatarConfig } from '@/types';
import { buildAvatarSvg } from './avatarSvg';

/** 旅行者形象：纯 SVG 渲染（弹窗预览 / 个人中心展示共用） */
export default function TravelerAvatar({
  config,
  size = 64,
  className = '',
}: {
  config: AvatarConfig;
  size?: number;
  className?: string;
}) {
  const svg = useMemo(() => buildAvatarSvg(config, size), [config, size]);
  return (
    <span
      className={`inline-block leading-none ${className}`}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
