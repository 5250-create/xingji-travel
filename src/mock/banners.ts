import type { Banner } from '@/types';

const img = (seed: string) => `https://picsum.photos/seed/xj-b-${seed}/1200/560`;

/** 首页轮播 Banner（清新马卡龙渐变 + 手绘元素） */
export const banners: Banner[] = [
  {
    id: 'b1',
    title: '人间天堂 · 杭州',
    titleEn: 'Paradise on Earth · Hangzhou',
    subtitle: '西湖的水，波光里都是温柔 🌊',
    subtitleEn: 'West Lake shimmers with tenderness 🌊',
    city: '杭州',
    emoji: '🌊',
    gradient: 'from-jade-400 via-jade-500 to-azure-400',
    cover: img('b1'),
  },
  {
    id: 'b2',
    title: '巴适得很 · 成都',
    titleEn: 'Take It Easy · Chengdu',
    subtitle: '熊猫、火锅和慢生活的三重奏 🐼',
    subtitleEn: 'Pandas, hotpot and slow living 🐼',
    city: '成都',
    emoji: '🐼',
    gradient: 'from-bamboo-300 via-jade-400 to-jade-500',
    cover: img('b2'),
  },
  {
    id: 'b3',
    title: '一梦回长安 · 西安',
    titleEn: 'Dream of Chang\'an · Xi\'an',
    subtitle: '城墙、俑阵与盛唐夜色 🏮',
    subtitleEn: 'Walls, warriors and Tang nights 🏮',
    city: '西安',
    emoji: '🏮',
    gradient: 'from-apricot-300 via-apricot-400 to-lotus-300',
    cover: img('b3'),
  },
  {
    id: 'b4',
    title: '海风与啤酒 · 青岛',
    titleEn: 'Sea Breeze & Beer · Qingdao',
    subtitle: '红瓦绿树，碧海蓝天 🍺',
    subtitleEn: 'Red roofs, green trees, blue sea 🍺',
    city: '青岛',
    emoji: '🍺',
    gradient: 'from-azure-300 via-azure-400 to-jade-400',
    cover: img('b4'),
  },
  {
    id: 'b5',
    title: '风花雪月 · 大理',
    titleEn: 'Wind, Flowers, Snow, Moon · Dali',
    subtitle: '苍山不墨千秋画，洱海无弦万古琴 🚲',
    subtitleEn: 'Cangshan paints, Erhai strings a song 🚲',
    city: '大理',
    emoji: '🚲',
    gradient: 'from-lilac-200 via-lotus-200 to-azure-200',
    cover: img('b5'),
  },
];
