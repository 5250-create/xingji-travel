import { useEffect, useRef, useState } from 'react';

export interface Particle {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  size: number;
  hue: string;
}

export interface GlobeEngine {
  particles: Particle[];
  /** 拖拽进度 0-1：粒子从散乱聚拢成球 */
  assemble: number;
  /** 自转角（弧度） */
  rotation: number;
  /** 是否已锁定中国面向视图 */
  locked: boolean;
}

const COLORS = ['#57b898', '#38a07f', '#f7c983', '#efaec4', '#a2d0ef', '#bcdf97'];

/**
 * 粒子地球引擎
 * 用 requestAnimationFrame 手写 3D 投影（无需 three.js，体积更小）：
 * - 粒子初始随机分布在球体外部（散乱）
 * - assemble 从 0 → 1 时，粒子按球面坐标聚拢，形成"粒子生成地球"的效果
 * - rotation 持续增加实现自转；当转到中国朝向观察者时锁定（locked = true）
 */
export function useGlobeEngine(count = 620, radius = 168) {
  const ref = useRef<GlobeEngine>({
    particles: [],
    assemble: 0,
    rotation: 0,
    locked: false,
  });

  // 初始化粒子：目标位置均匀分布在球面上，初始位置向外随机散开
  if (ref.current.particles.length === 0) {
    const pts: Particle[] = [];
    for (let i = 0; i < count; i++) {
      // 斐波那契球面分布，球面点更均匀
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = Math.PI * (3 - Math.sqrt(5)) * i;
      const tx = Math.cos(theta) * r;
      const ty = y;
      const tz = Math.sin(theta) * r;
      // 初始散开：沿球面法线外扩 1.6-3.4 倍
      const spread = 1.6 + Math.random() * 1.8;
      pts.push({
        x: tx * radius * spread,
        y: ty * radius * spread,
        z: tz * radius * spread,
        tx: tx * radius,
        ty: ty * radius,
        tz: tz * radius,
        size: 1.1 + Math.random() * 1.7,
        hue: COLORS[i % COLORS.length],
      });
    }
    ref.current.particles = pts;
  }

  return ref;
}

/** 中国方向的参考角：把粒子球上接近中国方位（约东经 105°、北纬 35°）的粒子标记出来 */
export const CHINA_ANGLE = 1.05;

/**
 * 判断当前自转角是否已把中国方位转到正对视图。
 * 粒子球以 Y 轴自转，rotation 增加时整体旋转；
 * 当 rotation 对 2π 取模接近 CHINA_ANGLE 的补角时，认为中国正对屏幕。
 */
export function isChinaFacing(rotation: number) {
  const norm = ((rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const target = (Math.PI * 2 - CHINA_ANGLE) % (Math.PI * 2);
  const diff = Math.abs(norm - target);
  return Math.min(diff, Math.PI * 2 - diff) < 0.035;
}

/** 判断设备是否支持触摸，用于绳子拖拽提示文案 */
export function useIsTouch() {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    setTouch(typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
  }, []);
  return touch;
}
