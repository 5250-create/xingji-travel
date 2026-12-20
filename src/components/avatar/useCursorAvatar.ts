import { useEffect } from 'react';
import { buildFootprintCursorSvg } from './cursorSvg';

/** 是否为「真指针」设备（PC）：触屏/无悬停设备不替换光标、不生成拖尾 */
export function isFinePointer(): boolean {
  return typeof window !== 'undefined'
    && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * 把全局鼠标指针替换为一枚手绘脚印（呼应「行迹」品牌）。
 * - 光标与个人中心形象相互独立：改形象不会改变光标，光标恒为脚印
 * - 仅 PC（hover + fine pointer）生效，触屏设备保持系统默认
 * - 组件卸载时恢复原光标
 */
export function useCursorAvatar() {
  useEffect(() => {
    if (!isFinePointer()) return;

    let cancelled = false;
    const prevCursor = document.body.style.cursor;

    // SVG → Image → 32px canvas → PNG dataURL（浏览器 cursor 用 PNG 兼容性最好）
    const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildFootprintCursorSvg(64))}`;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 32, 32);
      const url = canvas.toDataURL('image/png');
      // 热点对准掌垫中心（约 16,21）；脚印可换成 system fallback
      document.body.style.cursor = `url(${url}) 16 21, auto`;
    };
    img.src = svgUrl;

    return () => {
      cancelled = true;
      document.body.style.cursor = prevCursor;
    };
  }, []);
}
