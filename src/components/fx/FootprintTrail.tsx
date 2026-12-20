import { useEffect, useRef } from 'react';
import { isFinePointer } from '@/components/avatar/useCursorAvatar';

/** 单个脚印粒子 */
interface Paw {
  x: number;
  y: number;
  /** 朝向（弧度，指向移动方向） */
  a: number;
  /** 左右脚交替：-1 左 / 1 右 */
  side: number;
  /** 出生时间戳 */
  born: number;
}

const STEP = 26; // 每移动多少 px 落一只脚印
const LIFE = 1900; // 脚印寿命 ms（慢慢消散）
const MAX = 72; // 粒子上限，保障低性能设备流畅
const COLOR = '139, 106, 70'; // 暖棕

/**
 * 可爱脚印拖尾：跟随鼠标、左右脚交替、慢慢淡出。
 * 仅 PC（hover + fine pointer）启用；触屏与 reduce-motion 设备渲染 null，不报错。
 */
export default function FootprintTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isFinePointer()) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const paws: Paw[] = [];
    let last: { x: number; y: number } | null = null;
    let acc = 0;
    let side = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.ceil(window.innerWidth * dpr);
      canvas.height = Math.ceil(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: PointerEvent) => {
      if (!last) {
        last = { x: e.clientX, y: e.clientY };
        return;
      }
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      acc += Math.hypot(dx, dy);
      if (acc < STEP) return; // 距离不够，不落脚印
      acc = 0;
      side = -side; // 左右脚交替
      paws.push({
        x: e.clientX,
        y: e.clientY,
        a: Math.atan2(dy, dx),
        side,
        born: performance.now(),
      });
      if (paws.length > MAX) paws.shift();
      last = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    /** 画一只小爪印：掌垫 + 三趾，朝向随移动方向 */
    const drawPaw = (p: Paw, alpha: number) => {
      ctx.save();
      ctx.translate(p.x * dpr, p.y * dpr);
      ctx.rotate(p.a);
      // 左右脚沿行进法线方向错开
      const off = p.side * 5 * dpr;
      ctx.translate(0, off);
      ctx.fillStyle = `rgba(${COLOR}, ${alpha})`;
      // 掌垫
      ctx.beginPath();
      ctx.ellipse(-2 * dpr, 0, 3.4 * dpr, 2.6 * dpr, 0, 0, Math.PI * 2);
      ctx.fill();
      // 三根脚趾
      for (const [tx, ty] of [[3.2, -2.6], [4.2, 0], [3.2, 2.6]] as const) {
        ctx.beginPath();
        ctx.arc(tx * dpr, ty * dpr, 1.15 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const frame = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = paws.length - 1; i >= 0; i--) {
        const p = paws[i];
        const age = (now - p.born) / LIFE;
        if (age >= 1) {
          paws.splice(i, 1);
          continue;
        }
        // 前 35% 停留稳定，之后线性淡出并微微缩小（慢慢消散）
        const alpha = age < 0.35 ? 0.5 : 0.5 * (1 - (age - 0.35) / 0.65);
        const shrink = 1 - 0.25 * age;
        ctx.save();
        ctx.scale(shrink, shrink);
        drawPaw(p, alpha);
        ctx.restore();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, []);

  // 非PC / reduce-motion：不渲染任何节点
  if (typeof window !== 'undefined' && !isFinePointer()) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[46]"
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}
