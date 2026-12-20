import type { I18nText } from '@/types';
import { CITY_SEEDS, PROVINCE_EN } from './cities';

/** 全国省市联级数据（省 -> 市，双语省名） */
export interface Province {
  name: string;
  nameEn: string;
  cities: string[];
}

/**
 * 由城市种子聚合生成省市联级数据。
 * 只聚合 CITY_SEEDS 中有真实数据的城市，保证每个可选省市都有内容（不允许省市为空）。
 */
function build(): Province[] {
  const map = new Map<string, string[]>();
  for (const s of CITY_SEEDS) {
    const arr = map.get(s.province) ?? [];
    if (!arr.includes(s.city)) arr.push(s.city);
    map.set(s.province, arr);
  }
  return [...map.entries()].map(([name, cities]) => ({
    name,
    nameEn: PROVINCE_EN[name] ?? name,
    cities,
  }));
}

export const provinces: Province[] = build();

/** 全部城市名（含仅作为目的地选项的城市） */
export const ALL_CITY_NAMES = provinces.flatMap((p) => p.cities);
