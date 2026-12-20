import { create } from 'zustand';
import { CheckCircle2 } from 'lucide-react';

/** 轻量 Toast：全局 show(msg)，2.2 秒后自动消失 */
interface ToastState {
  msg: string;
  show: (m: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  msg: '',
  show: (m) => {
    set({ msg: m });
    window.setTimeout(() => set({ msg: '' }), 2200);
  },
}));

/** 命令式调用：toast('已保存') */
export const toast = (m: string) => useToastStore.getState().show(m);

export default function Toast() {
  const msg = useToastStore((s) => s.msg);
  if (!msg) return null;
  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 animate-fade-up md:bottom-10">
      <div className="flex items-center gap-2 rounded-full bg-ink-700/90 px-4 py-2 text-sm text-white shadow-lg backdrop-blur">
        <CheckCircle2 size={16} className="shrink-0 text-emerald-300" />
        {msg}
      </div>
    </div>
  );
}
