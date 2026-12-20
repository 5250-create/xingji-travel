import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CheckinRecord, PlanDay, PlanItem, TripPlan } from '@/types';
import { fmtDate } from '@/utils/date';

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

/** 起止日期 -> 每日空行程（最多 15 天） */
function buildDays(startDate: string, endDate: string): PlanDay[] {
  const s = new Date(startDate + 'T00:00:00');
  const e = new Date(endDate + 'T00:00:00');
  if (isNaN(s.getTime())) s.setTime(Date.now());
  if (isNaN(e.getTime()) || e < s) e.setTime(s.getTime());
  const days: PlanDay[] = [];
  const cur = new Date(s);
  let guard = 0;
  while (cur <= e && guard < 15) {
    days.push({ date: fmtDate(cur), items: [] });
    cur.setDate(cur.getDate() + 1);
    guard++;
  }
  return days;
}

/** 用户相关状态：收藏 / 点赞 / 打卡 / 行程，localStorage 持久化 */
interface UserState {
  favoriteSpotIds: string[];
  favoriteNoteIds: string[];
  likedNoteIds: string[];
  checkins: CheckinRecord[];
  plans: TripPlan[];
  toggleSpotFav: (id: string) => void;
  toggleNoteFav: (id: string) => void;
  toggleNoteLike: (id: string) => void;
  addCheckin: (spotId: string) => void;
  removeCheckin: (spotId: string) => void;
  savePlan: (plan: TripPlan) => void;
  deletePlan: (id: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      favoriteSpotIds: [],
      favoriteNoteIds: [],
      likedNoteIds: [],
      checkins: [],
      plans: [],

      toggleSpotFav: (id) =>
        set((s) => ({
          favoriteSpotIds: s.favoriteSpotIds.includes(id)
            ? s.favoriteSpotIds.filter((x) => x !== id)
            : [...s.favoriteSpotIds, id],
        })),

      toggleNoteFav: (id) =>
        set((s) => ({
          favoriteNoteIds: s.favoriteNoteIds.includes(id)
            ? s.favoriteNoteIds.filter((x) => x !== id)
            : [...s.favoriteNoteIds, id],
        })),

      toggleNoteLike: (id) =>
        set((s) => ({
          likedNoteIds: s.likedNoteIds.includes(id)
            ? s.likedNoteIds.filter((x) => x !== id)
            : [...s.likedNoteIds, id],
        })),

      addCheckin: (spotId) =>
        set((s) =>
          s.checkins.some((c) => c.spotId === spotId)
            ? s
            : { checkins: [{ spotId, date: fmtDate(new Date()) }, ...s.checkins] }
        ),

      removeCheckin: (spotId) => set((s) => ({ checkins: s.checkins.filter((c) => c.spotId !== spotId) })),

      savePlan: (plan) => set((s) => ({ plans: [plan, ...s.plans.filter((p) => p.id !== plan.id)] })),

      deletePlan: (id) => set((s) => ({ plans: s.plans.filter((p) => p.id !== id) })),
    }),
    { name: 'xingji-user' }
  )
);

// ==================== 行程草稿 store ====================
interface DraftState {
  draft: TripPlan | null;
  createDraft: (p: { province: string; city: string; startDate: string; endDate: string; title?: string }) => void;
  loadPlan: (plan: TripPlan) => void;
  clearDraft: () => void;
  setTitle: (t: string) => void;
  /** 新增点位：景点或美食 */
  addEntry: (dayIndex: number, entry: { refId: string; name: string; emoji: string; duration: number; type: PlanItem['type'] }) => void;
  removeItem: (dayIndex: number, uid: string) => void;
  moveItem: (from: { day: number; uid: string }, to: { day: number; uid?: string }) => void;
}

export const usePlanStore = create<DraftState>()(
  persist(
    (set) => ({
      draft: null,

      createDraft: ({ province, city, startDate, endDate, title }) =>
        set(() => {
          const days = buildDays(startDate, endDate);
          return {
            draft: {
              id: uid(),
              title: title?.trim() || `${city}之旅`,
              province,
              city,
              startDate: days[0]?.date ?? startDate,
              endDate: days[days.length - 1]?.date ?? endDate,
              days,
              createdAt: Date.now(),
            },
          };
        }),

      loadPlan: (plan) => set({ draft: plan }),
      clearDraft: () => set({ draft: null }),
      setTitle: (t) => set((st) => (st.draft ? { draft: { ...st.draft, title: t } } : st)),

      addEntry: (dayIndex, entry) =>
        set((st) => {
          const d = st.draft;
          if (!d || !d.days[dayIndex]) return st;
          const days = d.days.map((day) => ({ ...day, items: [...day.items] }));
          days[dayIndex].items.push({ uid: uid(), ...entry });
          return { draft: { ...d, days } };
        }),

      removeItem: (dayIndex, uidVal) =>
        set((st) => {
          const d = st.draft;
          if (!d || !d.days[dayIndex]) return st;
          const days = d.days.map((day) => ({ ...day, items: [...day.items] }));
          days[dayIndex].items = days[dayIndex].items.filter((i) => i.uid !== uidVal);
          return { draft: { ...d, days } };
        }),

      moveItem: (from, to) =>
        set((st) => {
          const d = st.draft;
          if (!d) return st;
          const days = d.days.map((day) => ({ ...day, items: [...day.items] }));
          const src = days[from.day]?.items;
          if (!src) return st;
          const idx = src.findIndex((i) => i.uid === from.uid);
          if (idx < 0) return st;
          const [item] = src.splice(idx, 1);
          const dst = days[to.day]?.items;
          if (!dst) {
            src.splice(idx, 0, item);
            return st;
          }
          if (to.uid) {
            const ti = dst.findIndex((i) => i.uid === to.uid);
            if (ti < 0) dst.push(item);
            else dst.splice(ti, 0, item);
          } else {
            dst.push(item);
          }
          return { draft: { ...d, days } };
        }),
    }),
    { name: 'xingji-draft' }
  )
);
