// 全局 TS 类型定义（国风手绘版 v3：双语 + 全国省级行政区）

/** 双语文本对 */
export interface I18nText {
  zh: string;
  en: string;
}

/** 景点主标签 */
export type AttractionTag = '人文' | '自然' | '红色文旅' | '古镇' | '美食';
/** 兼容旧代码的通用标签别名 */
export type Tag = '人文' | '自然' | '美食' | '红色文旅' | '古镇';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

/** 城市内容分类（手绘地图撕拉片面板的 4 个标签） */
export type CityTab = 'attraction' | 'food' | 'mall' | 'hotel';

/** 景点用户评论 */
export interface SpotComment {
  id: string;
  user: string;
  avatar: string;
  date: string;
  content: string;
  photos: string[];
  rating: number;
}

/** 文旅讲解段落（详情页「文旅讲解」板块，双语） */
export interface CultureSection {
  /** 小标题（中/英），如「人文历史」/ History */
  title: string;
  titleEn: string;
  /** 讲解正文（散文化表达，中/英） */
  text: string;
  textEn: string;
}

/** 景点（双语：名称与文旅讲解均含英文字段） */
export interface Attraction {
  id: string;
  name: string;
  nameEn: string;
  province: string;
  city: string;
  rating: number;
  price: number; // 门票参考（元），0 表示免费
  duration: number; // 建议游玩时长（小时）
  tags: AttractionTag[];
  seasons: Season[];
  heat: number;
  desc: string;
  descEn: string;
  cover: string; // 封面图（离线自动降级为渐变+emoji）
  emoji: string;
  gradient: string; // 兜底渐变 key
  openTime: string; // 开放时间
  address: string;
  tips: string[];
  transport: string;
  /** 文旅讲解：人文历史 / 民俗背景等分段文本（双语） */
  culture: CultureSection[];
  comments: SpotComment[];
  coords?: { lat: number; lng: number };
}

/** 通用城市条目（美食 / 商场 / 酒店共用，双语名称） */
export interface CityItem {
  id: string;
  name: string;
  nameEn: string;
  city: string;
  province: string;
  /** 美食：菜系；商场：业态；酒店：档次 */
  category: string;
  desc: string;
  /** 人均消费 / 房价指数（元） */
  price: number;
  rating: number;
  address: string;
  openTime: string;
  emoji: string;
  gradient: string;
  cover?: string;
  tags: string[];
}

/** 游记作者 */
export interface NoteAuthor {
  name: string;
  avatar: string;
  bio?: string;
}

/** 游记内容段落 */
export interface NoteSection {
  type: 'text' | 'image';
  text?: string;
  image?: string;
  caption?: string;
}

/** 游记（标题/摘要双语，正文保留中文原文风格） */
export interface TravelNote {
  id: string;
  title: string;
  titleEn: string;
  author: NoteAuthor;
  cities: string[];
  days: number;
  date: string;
  likes: number;
  views: number;
  summary: string;
  summaryEn: string;
  coverEmoji: string;
  coverGradient: string;
  cover?: string;
  tags: Tag[];
  content: NoteSection[];
}

/** 首页轮播 Banner（双语标题） */
export interface Banner {
  id: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  city: string;
  emoji: string;
  gradient: string;
  cover?: string;
}

/** 行程点位 */
export interface PlanItem {
  uid: string;
  refId: string; // 关联景点 / 美食 id
  name: string;
  type: 'attraction' | 'food';
  duration: number;
  emoji: string;
}

/** 行程中的某一天 */
export interface PlanDay {
  date: string;
  items: PlanItem[];
}

/** 一条行程方案 */
export interface TripPlan {
  id: string;
  title: string;
  province: string;
  city: string;
  startDate: string;
  endDate: string;
  days: PlanDay[];
  createdAt: number;
}

/** 景区打卡记录 */
export interface CheckinRecord {
  spotId: string;
  date: string; // yyyy-MM-dd
}

/** 手绘地图城市节点（真实经纬度，渲染时经 project() 投影到 SVG 坐标） */
export interface MapCity {
  id: string;
  name: string;
  nameEn: string;
  province: string;
  /** 真实经纬度 [lng, lat]，与省级地图共用同一投影 */
  lngLat: [number, number];
  /** 节点重要度，决定圆点大小 */
  level: 1 | 2 | 3;
  emoji: string;
}

/** 旅行者形象配置（个人中心展示 + 装扮弹窗预览；鼠标指针恒为脚印，与之独立） */
export interface AvatarConfig {
  /** 基础形象肤色/体色 key */
  base: string;
  /** 装饰 key 列表（帽子/背包/眼镜/头饰/配饰，可多选） */
  accessories: string[];
  /** 自定义昵称（为空则用默认「旅行者小行」） */
  nickname?: string;
  /** 自定义 Emoji 形象：设置后优先于动物形象直接展示该 Emoji */
  emoji?: string;
  /** 自定义体色（#rrggbb）：设置后覆盖基础形象的默认体色 */
  bodyColor?: string;
}

/** 背景音乐曲目元信息 */
export interface MusicTrack {
  id: string;
  name: I18nText;
  /** 五声音阶（MIDI 音高偏移基准），用于 WebAudio 合成 */
  scale: number[];
  root: number;
  /** 每拍时长（秒） */
  beat: number;
  /** 音色 */
  timbre: 'pluck' | 'flute' | 'bell' | 'kalimba';
  /** 是否叠加低音 pad */
  pad: boolean;
  /** 曲目描述（双语） */
  mood: I18nText;
}
