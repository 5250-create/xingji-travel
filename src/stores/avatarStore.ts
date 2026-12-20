import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AvatarConfig } from '@/types';

/** 默认形象：小驴 + 草帽 + 小背包 */
export const DEFAULT_AVATAR: AvatarConfig = {
  base: 'donkey',
  accessories: ['hat-straw', 'backpack'],
};

interface AvatarState {
  /** 当前形象配置（无保存记录时用 DEFAULT_AVATAR） */
  config: AvatarConfig;
  /** 用户是否已主动设置/跳过（控制首进主业务页的弹窗只出现一次） */
  configured: boolean;
  /** 装扮弹窗开关（UI 态，不持久化） */
  uiOpen: boolean;
  /** 保存形象（视为已配置） */
  save: (c: AvatarConfig) => void;
  /** 跳过设置（保留默认形象） */
  skip: () => void;
  /** 打开/关闭装扮弹窗（悬浮坞、个人中心可随时重开） */
  openUi: () => void;
  closeUi: () => void;
}

/** 旅行者形象 store，localStorage 持久化：xingji-avatar */
export const useAvatarStore = create<AvatarState>()(
  persist(
    (set) => ({
      config: DEFAULT_AVATAR,
      configured: false,
      uiOpen: false,
      save: (config) => set({ config, configured: true }),
      skip: () => set({ configured: true }),
      openUi: () => set({ uiOpen: true }),
      closeUi: () => set({ uiOpen: false }),
    }),
    {
      name: 'xingji-avatar',
      // 仅持久化形象与配置标记，弹窗 UI 态不落盘
      partialize: (s) => ({ config: s.config, configured: s.configured }),
    }
  )
);
