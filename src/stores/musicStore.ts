import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MusicState {
  /** 是否播放中（记住偏好，回到站点一键恢复） */
  playing: boolean;
  /** 当前曲目下标 */
  trackIdx: number;
  /** 音量 0-1 */
  volume: number;
  setPlaying: (v: boolean) => void;
  setTrackIdx: (i: number) => void;
  setVolume: (v: number) => void;
}

/** 音乐偏好 store，localStorage 持久化：xingji-music */
export const useMusicStore = create<MusicState>()(
  persist(
    (set) => ({
      playing: false,
      trackIdx: 0,
      volume: 0.6,
      setPlaying: (playing) => set({ playing }),
      setTrackIdx: (trackIdx) => set({ trackIdx }),
      setVolume: (volume) => set({ volume }),
    }),
    { name: 'xingji-music' }
  )
);
