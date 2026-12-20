import type { Attraction, AttractionTag, Season, SpotComment } from '@/types';
import { CITY_SEEDS, CITY_SPOTS, GRADIENTS, SEASONS_ALL, mockImage } from './cities';
import { EXTRA_CITY_SPOTS } from './extraSpots';

/**
 * 景点数据层 v4（双语）
 * 数据来源：cities.ts 的 CITY_SPOTS（每城 3 条精选）+ extraSpots.ts 的 EXTRA_CITY_SPOTS
 *          （每城 6 条扩充），两处合并后覆盖全国 34 个省级行政区。
 * 本文件负责：把简写元组展开为完整 Attraction（补评论、贴士、双语文旅讲解、坐标等）
 */

/** 游玩贴士池 */
const TIP_POOL = [
  '旺季人流量大，建议提前在网上预约购票，省去排队时间。',
  '穿一双舒服的鞋，一天下来要走不少路。',
  '清晨与黄昏光线最好，也是人最少的时候。',
  '景区内餐饮偏贵，可以自带干粮和水。',
  '带学生证等有效证件，多数景点有半价优惠。',
  '关注官方公众号，能查实时客流与开放情况。',
  '夏天注意防晒补水，冬天注意保暖与防滑。',
  '热门机位要早去，晚一步就是长长的队伍。',
  '尽量避开周末与节假日，体验感会好很多。',
  '离开前确认随身物品，旺季容易落下东西。',
];

const COMMENT_USERS: Array<[string, string]> = [
  ['背包客小鹿', '🦌'], ['一只阿崽', '🐻'], ['南风知我意', '🌊'], ['柚子汽水', '🍊'],
  ['旅行家老王', '🦊'], ['山间清风', '⛰️'], ['Momo游呀', '🌸'], ['栗子小姐', '🌰'],
  ['大橙子', '🍊'], ['睡前看海', '🌙'], ['阿柚在路上', '🍋'], ['小满去旅行', '🌾'],
];

const COMMENT_TEXTS = [
  '人是真的多，但值！建议早上七点前到，光线好还不用排队。',
  '整体超出预期，随手一拍都是壁纸，记得穿舒服的鞋。',
  '带爸妈来的，节奏刚刚好，指示牌很清楚，全程不累。',
  '学生证半价，性价比拉满！附近的小吃也很赞。',
  '下午四点后去，人少了很多，夕阳下的景色绝了。',
  '第一次来就被圈粉，打算秋天再来一次。',
  '门票略贵但值得，里面能逛一整天，自带干粮更香。',
  '雨天去的，人少景美，别有一番味道，就是路滑注意安全。',
  '夜场氛围感直接拉满，灯光亮起那一刻真的会哇出声。',
  '交通很方便，公交地铁直达，完全不用打车。',
  '讲解很有料，听完再看景色完全是两种感受。',
  '这地方特别适合拍照，穿浅色衣服最出片。',
];

const COMMENT_DATES = [
  '2026-09-12', '2026-08-31', '2026-08-17', '2026-07-26', '2026-07-04',
  '2026-06-15', '2026-05-02', '2026-04-19', '2026-03-22', '2026-09-01',
];

/** 依据索引确定性生成评论（2-3 条） */
function commentsFor(i: number): SpotComment[] {
  const count = 2 + (i % 2);
  return [i % 12, (i + 4) % 12, (i + 7) % 12].slice(0, count).map((u, j) => ({
    id: `c-${i}-${j}`,
    user: COMMENT_USERS[u][0],
    avatar: COMMENT_USERS[u][1],
    date: COMMENT_DATES[(i * 2 + j) % COMMENT_DATES.length],
    content: COMMENT_TEXTS[(i + j * 5) % 12],
    photos: (i + j) % 3 === 0 ? [mockImage(`c${i}-${j}`)] : [],
    rating: 4 + ((i + j) % 2),
  }));
}

const tipsFor = (i: number) => [i % 10, (i + 3) % 10, (i + 6) % 10].map((k) => TIP_POOL[k]);

const GRAD_KEYS = Object.keys(GRADIENTS);
const gradKey = (i: number) => GRAD_KEYS[i % GRAD_KEYS.length];

/** 展开所有城市的景点（双语）：基础精选 + 扩充库 */
let seq = 0;
export const attractions: Attraction[] = CITY_SEEDS.flatMap((seed) => {
  // 基础 3 条（15 字段：含两段文旅讲解）+ 扩充 6 条（13 字段：人文讲解一段，民俗段自动生成）
  const baseRows = (CITY_SPOTS[seed.city] ?? []).map((r) => ({ r, extra: false }));
  const extraRows = (EXTRA_CITY_SPOTS[seed.city] ?? []).map((r) => ({ r, extra: true }));
  return [...baseRows, ...extraRows].map(({ r, extra }, rowIdx) => {
    const i = seq++; // 全局序号仅用于评分/封面/贴士等视觉差异化
    const [name, nameEn, tags, price, duration, heat, emoji, desc, descEn, openTime, transport, cul1Zh, cul1En, cul2ZhRaw, cul2EnRaw] = r as typeof r & string[];
    // 扩充条目的民俗段用城市名生成，保持详情页文旅讲解板块结构一致
    const cul2Zh = extra
      ? `${name}也是${seed.city}当地人生活的一部分，节庆与市集让这里始终有烟火气。`
      : cul2ZhRaw;
    const cul2En = extra
      ? `${nameEn} is woven into daily life in ${seed.cityEn}, where festivals and markets keep the place lively.`
      : cul2EnRaw;
    return {
      // id 用「来源前缀 + 城市内行索引」保证稳定：往某城增删景点不会导致其他城市 id 移位
      id: extra ? `s-${seed.city}-x${rowIdx}` : `s-${seed.city}-${rowIdx}`,
      name,
      nameEn,
      province: seed.province,
      city: seed.city,
      rating: Number((4.4 + ((i * 7) % 6) * 0.1).toFixed(1)),
      price,
      duration,
      tags: tags as AttractionTag[],
      seasons: SEASONS_ALL as Season[],
      heat,
      desc,
      descEn,
      cover: mockImage(`s${i}`),
      emoji,
      gradient: gradKey(i),
      openTime,
      address: `${seed.province}${seed.city} · ${name}景区`,
      tips: tipsFor(i),
      transport,
      culture: [
        { title: '人文历史', titleEn: 'History & Culture', text: cul1Zh, textEn: cul1En },
        { title: '民俗背景', titleEn: 'Folk Customs', text: cul2Zh, textEn: cul2En },
      ],
      comments: commentsFor(i),
      coords: { lat: seed.lngLat[1], lng: seed.lngLat[0] },
    } satisfies Attraction;
  });
});

// ============ 查询 API ============
export const getSpot = (id: string) => attractions.find((a) => a.id === id);

export const spotsByCity = (city: string) => attractions.filter((a) => a.city === city);

/** 关键词搜索：名称（中英）/ 城市 / 省份 / 标签 */
export const searchSpots = (kw: string): Attraction[] => {
  const q = kw.trim().toLowerCase();
  if (!q) return [...attractions];
  return attractions.filter(
    (a) =>
      a.name.includes(q) ||
      a.nameEn.toLowerCase().includes(q) ||
      a.city.includes(q) ||
      a.province.includes(q) ||
      a.tags.some((t) => t.includes(q))
  );
};

/** 按标签筛选 */
export const spotsByTag = (tag: AttractionTag) => attractions.filter((a) => a.tags.includes(tag));

/** 季节筛选 */
export const seasonSpots = (ss: Season[]) => attractions.filter((a) => a.seasons.some((s) => ss.includes(s)));

/** 热门目的地：按城市聚合热度取前 n */
export function topCities(n = 8) {
  const map = new Map<string, { city: string; province: string; count: number; rating: number; heat: number; emoji: string }>();
  for (const a of attractions) {
    const cur = map.get(a.city);
    if (cur) {
      cur.count++;
      cur.heat += a.heat;
      cur.rating = (cur.rating * (cur.count - 1) + a.rating) / cur.count;
    } else {
      map.set(a.city, { city: a.city, province: a.province, count: 1, rating: a.rating, heat: a.heat, emoji: a.emoji });
    }
  }
  return [...map.values()].sort((x, y) => y.heat - x.heat).slice(0, n);
}

export const SEASON_GROUP = {
  springSummer: ['spring', 'summer'] as Season[],
  autumnWinter: ['autumn', 'winter'] as Season[],
};

export { GRADIENTS };
