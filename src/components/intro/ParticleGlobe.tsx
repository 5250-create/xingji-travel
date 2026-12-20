import { useEffect, useMemo, useRef } from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';
import type { Particle } from '@/hooks/useGlobeEngine';

/**
 * 粒子地球（3D 风格简约动画地球）
 * 接收粒子数据，用 CSS transform translate3d 做正交投影；
 * 体积小、性能好，移动端同样流畅。
 */
export default function ParticleGlobe({
  particles,
  rotation,
  assemble,
  size = 420,
}: {
  particles: Particle[];
  /** 自转角（弧度） */
  rotation: number;
  /** 聚拢进度 0-1 */
  assemble: number;
  size?: number;
}) {
  const center = size / 2;
  const radius = size * 0.4;

  // 每帧渲染：把 3D 坐标旋转后投影到 2D（用 motionValue 驱动会更顺滑，
  // 这里粒子量大，直接按 rotation 渲染，配合外部 rAF 更新即可）
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  const points = useMemo(
    () =>
      particles.map((p, i) => {
        // 聚拢插值：初始散乱 -> 球面目标
        const px = p.x + (p.tx - p.x) * assemble;
        const py = p.y + (p.ty - p.y) * assemble;
        const pz = p.z + (p.tz - p.z) * assemble;
        // 绕 Y 轴旋转
        const rx = px * cos - pz * sin;
        const rz = px * sin + pz * cos;
        // 透视投影
        const scale = radius / (radius + rz * 0.55);
        const x = center + rx * scale;
        const y = center + py * scale;
        // 深度决定尺寸与透明度
        const depth = (rz + radius) / (radius * 2);
        return {
          i,
          x,
          y,
          s: p.size * (0.5 + depth * 1.1) * scale,
          o: 0.28 + depth * 0.72,
          color: p.hue,
        };
      }),
    [particles, cos, sin, assemble, center, radius]
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0 overflow-visible"
      style={{ opacity: assemble <= 0 ? 0 : 1, transition: 'opacity 220ms linear' }}
      aria-hidden
    >
      {/* 球体光晕 */}
      <defs>
        <radialGradient id="globeHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d9f2e8" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#b3e5d3" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#a2d0ef" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="globeCore" cx="38%" cy="34%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#e8f3fb" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#a2d0ef" stopOpacity="0.18" />
        </radialGradient>
      </defs>

      <circle cx={center} cy={center} r={radius * 1.42} fill="url(#globeHalo)" />
      <circle cx={center} cy={center} r={radius} fill="url(#globeCore)" />

      {/* 经纬线：简约 3D 风格的两道椭圆环 */}
      <g opacity={0.5 * assemble}>
        <ellipse cx={center} cy={center} rx={radius} ry={radius * 0.3} fill="none" stroke="#83d1b6" strokeWidth="0.8" strokeDasharray="3 5" />
        <ellipse cx={center} cy={center} rx={radius * 0.3} ry={radius} fill="none" stroke="#a2d0ef" strokeWidth="0.7" strokeDasharray="3 6" />
      </g>

      {/* 粒子 */}
      {points.map((p) => (
        <circle key={p.i} cx={p.x} cy={p.y} r={p.s} fill={p.color} opacity={p.o} />
      ))}
    </svg>
  );
}

/**
 * 拖拽绳子组件
 * 支持鼠标拖拽（PC）与手指滑动（移动端），
 * 向后拉动超过阈值触发 onPull。
 */
export function PullRope({
  onPullProgress,
  onPullComplete,
  disabled,
}: {
  onPullProgress: (p: number) => void;
  onPullComplete: () => void;
  disabled?: boolean;
}) {
  const y = useMotionValue(0);
  const dragging = useRef(false);
  const startY = useRef(0);
  const MAX = 190; // 最大可拉伸距离

  const clamp = (v: number) => Math.max(0, Math.min(MAX, v));

  const begin = (clientY: number) => {
    if (disabled) return;
    dragging.current = true;
    startY.current = clientY;
  };

  const move = (clientY: number) => {
    if (!dragging.current || disabled) return;
    const delta = clamp(clientY - startY.current);
    y.set(delta);
    onPullProgress(delta / MAX);
    if (delta >= MAX - 2) {
      dragging.current = false;
      onPullComplete();
    }
  };

  const end = () => {
    if (!dragging.current) return;
    dragging.current = false;
    onPullProgress(0);
    // 未拉满则回弹
    animate(y, 0, { type: 'spring', stiffness: 240, damping: 18 });
  };

  // 全局监听，保证拖出元素也能跟随
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => move(e.clientY);
    const onMouseUp = () => end();
    const onTouchMove = (e: TouchEvent) => {
      if (dragging.current) {
        e.preventDefault();
        move(e.touches[0].clientY);
      }
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onMouseUp);
    };
  }, [disabled, onPullProgress, onPullComplete]);

  return (
    <motion.div
      className="relative flex cursor-grab touch-none select-none flex-col items-center active:cursor-grabbing"
      style={{ y }}
      onMouseDown={(e) => begin(e.clientY)}
      onTouchStart={(e) => begin(e.touches[0].clientY)}
    >
      {/* 绳子 */}
      <div className="relative flex flex-col items-center">
        <svg width="30" height={120} viewBox="0 0 30 120" aria-hidden>
          {/* 编织绳：两条交错的曲线 */}
          <path
            d="M9 0 C 4 20, 14 30, 9 50 C 4 70, 14 80, 9 100 C 6 110, 9 116, 15 120"
            fill="none"
            stroke="#c4b49a"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M21 0 C 26 20, 16 30, 21 50 C 26 70, 16 80, 21 100 C 24 110, 21 116, 15 120"
            fill="none"
            stroke="#e8dcc8"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* 绳结高光 */}
          {[16, 40, 64, 88].map((cy) => (
            <ellipse key={cy} cx="15" cy={cy} rx="8" ry="4" fill="#f7efe1" opacity="0.85" />
          ))}
        </svg>

        {/* 绳尾木牌 */}
        <div className="-mt-1 flex h-11 w-20 rotate-[-3deg] items-center justify-center rounded-lg border border-[#d9cdb8] bg-gradient-to-br from-[#fdf8f0] to-[#f1e3cf] shadow-paper">
          <span className="font-hand text-sm text-ink-600">拉我</span>
        </div>
      </div>
    </motion.div>
  );
}
