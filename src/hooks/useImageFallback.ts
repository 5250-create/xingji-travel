import { useEffect, useState } from 'react';

/**
 * 图片加载失败兜底：失败时返回 failed=true，
 * 由 SmartImage 组件渲染渐变 + emoji 占位。
 */
export function useImageFallback(src?: string) {
  const [failed, setFailed] = useState(false);
  // 图片地址变化时重置状态
  useEffect(() => {
    setFailed(false);
  }, [src]);
  return {
    failed,
    onError: () => setFailed(true),
    reset: () => setFailed(false),
  };
}
