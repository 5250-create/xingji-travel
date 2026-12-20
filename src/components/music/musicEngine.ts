import type { MusicTrack } from '@/types';

/**
 * 国风纯音乐合成引擎（WebAudio，零音频文件）
 * - 五声音阶（宫商角徵羽）随机漫步生成旋律，种子固定 → 每首曲子每次播放都一样
 * - 四种音色：pluck 拨弦（古琴感）/ flute 笛 / bell 钟铃 / kalimba 卡林巴
 * - 可选持续 pad 铺底（低音双振荡器 + 慢速滤波 LFO）
 */

/** 曲目库（5 首） */
export const TRACKS: MusicTrack[] = [
  {
    id: 'plum',
    name: { zh: '墨梅', en: 'Ink Plum' },
    scale: [0, 2, 4, 7, 9],
    root: 69, // A4 起，清冷高音区
    beat: 66,
    timbre: 'pluck',
    pad: true,
    mood: { zh: '清冷梅香', en: 'Cool plum blossom' },
  },
  {
    id: 'porcelain',
    name: { zh: '青瓷', en: 'Celadon' },
    scale: [0, 2, 4, 7, 9],
    root: 64, // E4，温润中音
    beat: 76,
    timbre: 'flute',
    pad: true,
    mood: { zh: '温润如玉', en: 'Warm as jade' },
  },
  {
    id: 'mountain',
    name: { zh: '山行', en: 'Mountain Walk' },
    scale: [0, 2, 4, 7, 9],
    root: 60, // C4，明快跳跃
    beat: 92,
    timbre: 'kalimba',
    pad: false,
    mood: { zh: '林间漫步', en: 'Forest stroll' },
  },
  {
    id: 'galaxy',
    name: { zh: '星河', en: 'Galaxy River' },
    scale: [0, 3, 5, 7, 10], // 小调五声，夜空感
    root: 57, // A3，低沉悠远
    beat: 52,
    timbre: 'bell',
    pad: true,
    mood: { zh: '夜空浩瀚', en: 'Vast night sky' },
  },
  {
    id: 'tea',
    name: { zh: '茶马', en: 'Tea & Horse' },
    scale: [0, 2, 4, 7, 9],
    root: 62, // D4，古道节奏
    beat: 104,
    timbre: 'pluck',
    pad: false,
    mood: { zh: '古道悠远', en: 'Ancient trail' },
  },
];

/** mulberry32 伪随机（种子固定 → 旋律可复现） */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** MIDI 音号 → 频率 */
const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

class MusicEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private padNodes: { osc: OscillatorNode[]; gain: GainNode } | null = null;
  private timer: number | null = null;
  private step = 0; // 持续步进（暂停不重置，切曲重置）
  private nextTime = 0; // 下一个音符的调度时间
  private trackIdx = 0;
  private volume = 0.6;
  private rng = mulberry32(1);
  private degree = 4; // 旋律音级游标（随机漫步）

  /** 懒创建 AudioContext（需用户手势后调用以符合自动播放策略） */
  private ensureCtx() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  // ---------- 音色 ----------
  /** 单音符：按音色合成，at 为绝对时间，dur 为持续秒 */
  private note(timbre: MusicTrack['timbre'], freq: number, at: number, dur: number, vel: number) {
    const ctx = this.ctx!;
    const out = this.master!;
    const g = ctx.createGain();
    g.connect(out);

    if (timbre === 'pluck') {
      // 拨弦：双三角波轻微失谐 + 快衰减
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = Math.min(freq * 3, 4200);
      f.Q.value = 1.1;
      f.connect(g);
      for (const det of [-4, 4]) {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = freq;
        o.detune.value = det;
        o.connect(f);
        o.start(at);
        o.stop(at + dur * 2);
      }
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vel * 0.5, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur * 1.9);
    } else if (timbre === 'flute') {
      // 笛：正弦 + 颤音 LFO + 柔和起音
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 5.2;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = freq * 0.006;
      lfo.connect(lfoGain).connect(o.frequency);
      o.connect(g);
      o.start(at);
      o.stop(at + dur + 0.3);
      lfo.start(at);
      lfo.stop(at + dur + 0.3);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vel * 0.34, at + 0.09);
      g.gain.setValueAtTime(vel * 0.3, at + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.25);
    } else if (timbre === 'bell') {
      // 钟：基频 + 非谐分音，长衰减
      for (const [mult, amp] of [[1, 0.5], [2.76, 0.18], [5.4, 0.07]] as const) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = freq * mult;
        const og = ctx.createGain();
        og.gain.setValueAtTime(vel * amp, at);
        og.gain.exponentialRampToValueAtTime(0.0001, at + dur * (mult === 1 ? 3 : 1.6));
        o.connect(og).connect(out);
        o.start(at);
        o.stop(at + dur * 3.2);
      }
      g.gain.value = 0; // 分音已直接接 out
    } else {
      // kalimba：三角波短促 + 八度泛音点缀
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = freq;
      o.connect(g);
      o.start(at);
      o.stop(at + dur);
      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.value = freq * 2;
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(vel * 0.12, at);
      g2.gain.exponentialRampToValueAtTime(0.0001, at + dur * 0.8);
      o2.connect(g2).connect(out);
      o2.start(at);
      o2.stop(at + dur);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vel * 0.42, at + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    }
  }

  /** 低音铺底 pad：双振荡器 + 慢速低通 LFO */
  private startPad(track: MusicTrack) {
    const ctx = this.ctx!;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    filter.connect(gain).connect(this.master!);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();
    const osc: OscillatorNode[] = [];
    for (const semi of [0, 7, 12]) {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = midiToFreq(track.root - 12 + semi);
      o.connect(filter);
      o.start();
      osc.push(o);
    }
    this.padNodes = { osc, gain };
  }

  private stopPad() {
    if (!this.padNodes || !this.ctx) return;
    const { osc, gain } = this.padNodes;
    const t = this.ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.5);
    for (const o of osc) o.stop(t + 0.6);
    this.padNodes = null;
  }

  /** 前瞻调度器：每 120ms 补排未来 0.35s 内的音符 */
  private schedule = () => {
    const ctx = this.ctx;
    if (!ctx) return;
    const track = TRACKS[this.trackIdx];
    const stepDur = 60 / track.beat / 2; // 八分音符
    while (this.nextTime < ctx.currentTime + 0.35) {
      const r = this.rng;
      const at = this.nextTime;
      const s = this.step % 16;
      // 旋律：约 55% 概率发音，音级随机漫步（限制在两个八度内）
      if (r() < 0.55) {
        this.degree = Math.max(0, Math.min(track.scale.length * 2, this.degree + [-2, -1, -1, 1, 1, 2][(r() * 6) | 0]));
        const oct = Math.floor(this.degree / track.scale.length);
        const semi = track.scale[this.degree % track.scale.length] + oct * 12;
        this.note(track.timbre, midiToFreq(track.root + semi), at, stepDur * (r() < 0.3 ? 2.2 : 1.1), 0.8 + r() * 0.2);
      }
      // 低音：每小节头（16 步一小节）奏根音/五度
      if (s === 0) {
        const bassSemi = this.step % 32 === 0 ? -12 : -5;
        this.note('pluck', midiToFreq(track.root + bassSemi), at, stepDur * 4, 0.5);
      }
      this.nextTime += stepDur;
      this.step++;
    }
  };

  // ---------- 对外 API ----------
  /** 开始播放第 idx 首（再次调用同曲不重播） */
  start(idx: number) {
    this.ensureCtx();
    if (this.timer !== null && idx === this.trackIdx) return;
    this.stop(false);
    this.trackIdx = idx;
    this.rng = mulberry32(20260917 + idx * 7919); // 每曲固定种子
    this.degree = 4;
    this.step = 0;
    const track = TRACKS[idx];
    if (track.pad) this.startPad(track);
    this.nextTime = this.ctx!.currentTime + 0.08;
    this.schedule();
    this.timer = window.setInterval(this.schedule, 120);
  }

  /** 停止（fade=true 渐出，切曲时用） */
  stop(fade = true) {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.master) {
      const t = this.ctx.currentTime;
      if (fade) {
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setValueAtTime(this.master.gain.value, t);
        this.master.gain.linearRampToValueAtTime(0, t + 0.3);
        window.setTimeout(() => {
          if (this.master && this.ctx) {
            this.master.gain.setValueAtTime(this.volume, this.ctx.currentTime);
          }
          this.stopPad();
        }, 360);
      } else {
        this.stopPad();
      }
    }
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }
}

/** 全局单例 */
export const musicEngine = new MusicEngine();
