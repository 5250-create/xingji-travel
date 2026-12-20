import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MousePointerClick, Sparkles } from 'lucide-react';
import ParticleGlobe, { PullRope } from '@/components/intro/ParticleGlobe';
import HandDrawnMap from '@/components/map/HandDrawnMap';
import MusicWidget from '@/components/music/MusicWidget';
import { isChinaFacing, useGlobeEngine, useIsTouch } from '@/hooks/useGlobeEngine';
import { useT } from '@/i18n';

/** 开场流程阶段 */
type Phase = 'idle' | 'pulling' | 'globe' | 'rotating' | 'zoomOut' | 'map' | 'done';

/**
 * 开场交互动画页（每次打开网页都会完整播放，不可跳过）
 * 流程：拉绳子 → 粒子生成地球 → 地球自转至中国正对 → 缩放淡出 → 展开手绘中国地图 → 进入主应用
 * 页面内挂载 MusicWidget：开场阶段即可播放国风纯音乐
 */
export default function IntroPage() {
  const navigate = useNavigate();
  const isTouch = useIsTouch();
  const { t } = useT();

  const [phase, setPhase] = useState<Phase>('idle');
  const [pullProgress, setPullProgress] = useState(0);
  const [assemble, setAssemble] = useState(0);
  const [rotation, setRotation] = useState(0);
  const engine = useGlobeEngine(620, 168);
  const rafRef = useRef<number>(0);
  const lastTs = useRef(0);
  const phaseRef = useRef<Phase>('idle');
  phaseRef.current = phase;

  /** 拉满绳子：进入地球生成阶段 */
  const handlePullComplete = useCallback(() => {
    if (phaseRef.current !== 'idle' && phaseRef.current !== 'pulling') return;
    setPhase('globe');
  }, []);

  /** 绳子拖拽进度：拉得越多，粒子聚拢越多（即时反馈） */
  const handleProgress = useCallback((p: number) => {
    setPullProgress(p);
    setPhase((prev) => (prev === 'idle' && p > 0.03 ? 'pulling' : prev === 'pulling' && p <= 0.03 ? 'idle' : prev));
    // 拖拽过程让粒子先聚起 35%，形成"提前响应"的手感
    if (phaseRef.current === 'idle' || phaseRef.current === 'pulling') setAssemble(p * 0.35);
  }, []);

  // 主循环：控制粒子聚拢与地球自转
  useEffect(() => {
    const tick = (ts: number) => {
      const dt = Math.min((ts - lastTs.current) / 1000, 0.05);
      lastTs.current = ts;
      const cur = phaseRef.current;

      if (cur === 'globe') {
        // 粒子聚拢成型（约 1.1s）
        setAssemble((a) => {
          const next = a + dt * 0.9;
          if (next >= 1) {
            setPhase('rotating');
            return 1;
          }
          return next;
        });
      } else if (cur === 'rotating') {
        // 自转：角速度约 1.15 rad/s，转到中国正对视图后锁定
        setRotation((r) => {
          const next = r + dt * 1.15;
          if (isChinaFacing(next)) {
            setPhase('zoomOut');
            return next;
          }
          return next;
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // zoomOut -> map：缩放淡出结束后展开地图
  useEffect(() => {
    if (phase === 'zoomOut') {
      const t = window.setTimeout(() => setPhase('map'), 900);
      return () => window.clearTimeout(t);
    }
    if (phase === 'map') {
      const t = window.setTimeout(() => setPhase('done'), 2400);
      return () => window.clearTimeout(t);
    }
  }, [phase]);

  /** 进入主应用（开场不可跳过，只能走完全流程后进入） */
  const enter = useCallback(() => {
    navigate('/map', { replace: true });
  }, [navigate]);

  const showHint = phase === 'done';

  return (
    <div className="relative min-h-screen overflow-hidden bg-paper-100">
      {/* 背景：宣纸底 + 柔光 */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-jade-100/60 via-apricot-100/40 to-lotus-100/50 blur-3xl" />
      </div>

      {/* 背景音乐（开场阶段即可播放） */}
      <MusicWidget />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-10">
        {/* ============ 阶段一：绳子 ============ */}
        <AnimatePresence>
          {(phase === 'idle' || phase === 'pulling') && (
            <motion.div
              key="rope"
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30, transition: { duration: 0.35 } }}
            >
              <motion.h1
                className="font-hand text-center text-3xl font-bold leading-relaxed text-ink-700 md:text-4xl"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                行迹<sup className="ml-1 align-super text-sm text-jade-500">XINGJI</sup>
              </motion.h1>
              <p className="mt-3 text-center text-sm text-ink-400 md:text-base">{t('intro.slogan')}</p>

              {/* 绳子：按住向后拉 */}
              <div className="relative mt-12 flex flex-col items-center">
                <PullRope
                  onPullProgress={handleProgress}
                  onPullComplete={handlePullComplete}
                  disabled={phase === 'pulling' && pullProgress >= 1}
                />
                {/* 拉拽进度提示 */}
                <div className="mt-5 h-1.5 w-40 overflow-hidden rounded-full bg-paper-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-jade-300 to-apricot-300 transition-[width] duration-100"
                    style={{ width: `${Math.round(pullProgress * 100)}%` }}
                  />
                </div>
                <motion.p
                  className="mt-4 flex items-center gap-1.5 text-xs text-ink-400"
                  animate={{ opacity: [1, 0.55, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                >
                  <MousePointerClick size={13} />
                  {t(isTouch ? 'intro.hintTouch' : 'intro.hintDesktop')}
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ============ 阶段二 / 三：粒子地球 ============ */}
        <AnimatePresence>
          {(phase === 'globe' || phase === 'rotating' || phase === 'zoomOut') && (
            <motion.div
              key="globe"
              className="absolute inset-0 flex flex-col items-center justify-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={
                phase === 'zoomOut'
                  ? { opacity: 0, scale: 1.6, transition: { duration: 0.85, ease: 'easeInOut' } }
                  : { opacity: 1, scale: 1 }
              }
              exit={{ opacity: 0 }}
            >
              <ParticleGlobe particles={engine.current.particles} rotation={rotation} assemble={assemble} size={440} />
              <motion.p
                className="mt-6 flex items-center gap-1.5 text-sm text-ink-400"
                animate={{ opacity: phase === 'rotating' ? [1, 0.5, 1] : 1 }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles size={14} className="text-apricot-300" />
                {phase === 'globe' ? t('intro.globe') : phase === 'rotating' ? t('intro.finding') : t('intro.unfold')}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ============ 阶段四：手绘中国地图展开 ============ */}
        <AnimatePresence>
          {(phase === 'map' || phase === 'done') && (
            <motion.div
              key="map"
              className="w-full max-w-4xl"
              initial={{ opacity: 0, scale: 0.82, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.p
                className="mb-2 text-center font-hand text-lg text-ink-600 md:text-xl"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                {t('intro.here')}
              </motion.p>
              <HandDrawnMap onSelectCity={() => enter()} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 进入按钮 */}
        <AnimatePresence>
          {showHint && (
            <motion.button
              onClick={enter}
              className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-jade-500 px-7 py-3.5 font-medium text-white shadow-soft transition hover:bg-jade-600"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {t('intro.enter')}
              <ArrowRight size={17} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
