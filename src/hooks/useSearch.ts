import { useMemo } from 'react';
import { searchSpots } from '@/mock/attractions';
import type { Attraction } from '@/types';

/**
 * 景点搜索 Hook：按名称 / 城市 / 省份 / 标签模糊匹配
 */
export function useSpotSearch(kw: string): Attraction[] {
  return useMemo(() => searchSpots(kw), [kw]);
}
