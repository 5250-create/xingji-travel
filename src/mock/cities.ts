import type { AttractionTag, CityItem, MapCity, Season } from '@/types';

/**
 * 全国城市内容库 v3（双语）
 * -----------------------------------------------------------
 * 数据组织：CITY_SEEDS（40 座城市种子，完整覆盖 34 个省级行政区，
 * 含港澳台）+ 每城 3 条精选景点（名称/简介/文旅讲解中英双语）+
 * 模板化生成美食/商场/酒店，保证每个省级行政区都有足量数据。
 * -----------------------------------------------------------
 */

/** 图片兜底渐变池（马卡龙色系） */
export const GRADIENTS: Record<string, string> = {
  teal: 'from-teal-200 via-emerald-100 to-cyan-200',
  sky: 'from-sky-200 via-blue-100 to-indigo-200',
  amber: 'from-amber-200 via-orange-100 to-rose-200',
  rose: 'from-rose-200 via-pink-100 to-fuchsia-200',
  violet: 'from-violet-200 via-purple-100 to-sky-200',
  lime: 'from-lime-200 via-green-100 to-teal-200',
  ink: 'from-slate-200 via-slate-100 to-sky-100',
  peach: 'from-orange-200 via-amber-100 to-rose-200',
  mint: 'from-emerald-200 via-teal-100 to-lime-100',
  lilac: 'from-purple-200 via-fuchsia-100 to-pink-200',
};

const GRAD_KEYS = ['teal', 'sky', 'amber', 'rose', 'violet', 'lime', 'peach', 'mint', 'lilac', 'ink'];
const grad = (i: number) => GRAD_KEYS[i % GRAD_KEYS.length];

/** 稳定随机图（seed 固定，失败自动兜底） */
const img = (seed: string) => `https://picsum.photos/seed/xj3-${encodeURIComponent(seed)}/800/520`;

export const SEASONS_ALL: Season[] = ['spring', 'summer', 'autumn', 'winter'];

/** 省级行政区英文名（与 chinaGeo.ts 的 34 个行政区一一对应） */
export const PROVINCE_EN: Record<string, string> = {
  北京市: 'Beijing', 天津市: 'Tianjin', 河北省: 'Hebei', 山西省: 'Shanxi',
  内蒙古自治区: 'Inner Mongolia', 辽宁省: 'Liaoning', 吉林省: 'Jilin',
  黑龙江省: 'Heilongjiang', 上海市: 'Shanghai', 江苏省: 'Jiangsu',
  浙江省: 'Zhejiang', 安徽省: 'Anhui', 福建省: 'Fujian', 江西省: 'Jiangxi',
  山东省: 'Shandong', 河南省: 'Henan', 湖北省: 'Hubei', 湖南省: 'Hunan',
  广东省: 'Guangdong', 广西壮族自治区: 'Guangxi', 海南省: 'Hainan',
  重庆市: 'Chongqing', 四川省: 'Sichuan', 贵州省: 'Guizhou', 云南省: 'Yunnan',
  西藏自治区: 'Tibet', 陕西省: 'Shaanxi', 甘肃省: 'Gansu', 青海省: 'Qinghai',
  宁夏回族自治区: 'Ningxia', 新疆维吾尔自治区: 'Xinjiang', 台湾省: 'Taiwan',
  香港特别行政区: 'Hong Kong', 澳门特别行政区: 'Macao',
};

/** 城市种子 */
export interface CitySeed {
  province: string;
  city: string;
  /** 城市英文名 */
  cityEn: string;
  /** 城市 emoji */
  emoji: string;
  /** 真实经纬度 [lng, lat]（地图节点投影用） */
  lngLat: [number, number];
  /** 节点重要度 1-3 */
  level: 1 | 2 | 3;
  /** 城市专属关键词（用于拼接业态内容名） */
  keywords: string[];
}

/**
 * 40 座城市种子 —— 覆盖全国 34 个省级行政区（每区至少 1 城）
 */
export const CITY_SEEDS: CitySeed[] = [
  { province: '北京市', city: '北京', cityEn: 'Beijing', emoji: '🏯', lngLat: [116.41, 39.9], level: 3, keywords: ['故宫', '胡同', '什刹海', '南锣鼓巷', '琉璃厂'] },
  { province: '天津市', city: '天津', cityEn: 'Tianjin', emoji: '🎡', lngLat: [117.2, 39.13], level: 2, keywords: ['五大道', '意式风情区', '古文化街', '天津之眼', '劝业场'] },
  { province: '河北省', city: '承德', cityEn: 'Chengde', emoji: '🏞️', lngLat: [117.94, 40.95], level: 2, keywords: ['避暑山庄', '外八庙', '金山岭', '磬锤峰', '普宁寺'] },
  { province: '山西省', city: '晋中', cityEn: 'Jinzhong', emoji: '🧱', lngLat: [112.75, 37.69], level: 2, keywords: ['平遥古城', '双林寺', '王家大院', '乔家大院', '日升昌'] },
  { province: '内蒙古自治区', city: '呼伦贝尔', cityEn: 'Hulunbuir', emoji: '🐎', lngLat: [119.77, 49.21], level: 2, keywords: ['大草原', '额尔古纳', '满洲里', '莫日格勒河', '室韦'] },
  { province: '辽宁省', city: '大连', cityEn: 'Dalian', emoji: '⚓', lngLat: [121.62, 38.91], level: 2, keywords: ['星海广场', '老虎滩', '滨海路', '旅顺口', '金石滩'] },
  { province: '吉林省', city: '长白山', cityEn: 'Changbai Mountain', emoji: '🏔️', lngLat: [128.1, 42.42], level: 2, keywords: ['天池', '地下森林', '魔界', '二道白河', '温泉群'] },
  { province: '黑龙江省', city: '哈尔滨', cityEn: 'Harbin', emoji: '❄️', lngLat: [126.53, 45.8], level: 3, keywords: ['中央大街', '索菲亚教堂', '冰雪大世界', '松花江', '太阳岛'] },
  { province: '上海市', city: '上海', cityEn: 'Shanghai', emoji: '🌆', lngLat: [121.47, 31.23], level: 3, keywords: ['外滩', '武康路', '豫园', '陆家嘴', '田子坊'] },
  { province: '江苏省', city: '南京', cityEn: 'Nanjing', emoji: '🏛️', lngLat: [118.8, 32.06], level: 2, keywords: ['夫子庙', '中山陵', '老门东', '玄武湖', '明孝陵'] },
  { province: '江苏省', city: '苏州', cityEn: 'Suzhou', emoji: '🎋', lngLat: [120.58, 31.3], level: 2, keywords: ['拙政园', '平江路', '虎丘', '山塘街', '博物馆'] },
  { province: '浙江省', city: '杭州', cityEn: 'Hangzhou', emoji: '🌊', lngLat: [120.15, 30.27], level: 3, keywords: ['西湖', '灵隐寺', '西溪湿地', '良渚', '龙井村'] },
  { province: '浙江省', city: '舟山', cityEn: 'Zhoushan', emoji: '🐟', lngLat: [122.2, 29.99], level: 1, keywords: ['普陀山', '东极岛', '嵊泗列岛', '沈家门', '朱家尖'] },
  { province: '安徽省', city: '黄山', cityEn: 'Huangshan', emoji: '⛰️', lngLat: [118.17, 30.13], level: 2, keywords: ['黄山', '宏村', '西递', '屯溪老街', '新安江'] },
  { province: '福建省', city: '厦门', cityEn: 'Xiamen', emoji: '🏝️', lngLat: [118.09, 24.48], level: 2, keywords: ['鼓浪屿', '沙坡尾', '环岛路', '南普陀', '曾厝垵'] },
  { province: '福建省', city: '泉州', cityEn: 'Quanzhou', emoji: '⛩️', lngLat: [118.68, 24.87], level: 2, keywords: ['开元寺', '西街', '清源山', '蟳埔村', '洛阳桥'] },
  { province: '江西省', city: '九江', cityEn: 'Jiujiang', emoji: '🏞️', lngLat: [115.98, 29.56], level: 1, keywords: ['庐山', '白鹿洞', '烟水亭', '浔阳楼', '石钟山'] },
  { province: '山东省', city: '青岛', cityEn: 'Qingdao', emoji: '🍺', lngLat: [120.38, 36.07], level: 2, keywords: ['八大关', '栈桥', '崂山', '大学路', '小麦岛'] },
  { province: '河南省', city: '洛阳', cityEn: 'Luoyang', emoji: '🗿', lngLat: [112.45, 34.62], level: 2, keywords: ['龙门石窟', '白马寺', '洛邑古城', '应天门', '老君山'] },
  { province: '湖北省', city: '武汉', cityEn: 'Wuhan', emoji: '🌉', lngLat: [114.3, 30.59], level: 2, keywords: ['黄鹤楼', '东湖', '户部巷', '昙华林', '江汉路'] },
  { province: '湖南省', city: '长沙', cityEn: 'Changsha', emoji: '🌶️', lngLat: [112.94, 28.23], level: 2, keywords: ['橘子洲', '岳麓山', '太平街', '文和友', '省博物馆'] },
  { province: '湖南省', city: '张家界', cityEn: 'Zhangjiajie', emoji: '🌲', lngLat: [110.48, 29.13], level: 2, keywords: ['武陵源', '天门山', '金鞭溪', '天子山', '玻璃桥'] },
  { province: '广东省', city: '广州', cityEn: 'Guangzhou', emoji: '🥟', lngLat: [113.26, 23.13], level: 2, keywords: ['广州塔', '永庆坊', '沙面', '陈家祠', '北京路'] },
  { province: '广西壮族自治区', city: '桂林', cityEn: 'Guilin', emoji: '🚣', lngLat: [110.29, 25.28], level: 2, keywords: ['漓江', '阳朔西街', '象鼻山', '龙脊梯田', '两江四湖'] },
  { province: '海南省', city: '三亚', cityEn: 'Sanya', emoji: '🏖️', lngLat: [109.51, 18.25], level: 2, keywords: ['亚龙湾', '蜈支洲岛', '南山', '天涯海角', '大小洞天'] },
  { province: '重庆市', city: '重庆', cityEn: 'Chongqing', emoji: '🏙️', lngLat: [106.55, 29.56], level: 3, keywords: ['洪崖洞', '磁器口', '山城步道', '长江索道', '李子坝'] },
  { province: '四川省', city: '成都', cityEn: 'Chengdu', emoji: '🐼', lngLat: [104.07, 30.57], level: 3, keywords: ['大熊猫基地', '宽窄巷子', '锦里', '人民公园', '武侯祠'] },
  { province: '贵州省', city: '贵阳', cityEn: 'Guiyang', emoji: '⛰️', lngLat: [106.63, 26.65], level: 1, keywords: ['青岩古镇', '黔灵山', '甲秀楼', '花溪', '文昌阁'] },
  { province: '云南省', city: '大理', cityEn: 'Dali', emoji: '🚲', lngLat: [100.27, 25.61], level: 2, keywords: ['洱海', '喜洲', '双廊', '崇圣寺', '苍山'] },
  { province: '云南省', city: '丽江', cityEn: 'Lijiang', emoji: '🏔️', lngLat: [100.23, 26.87], level: 2, keywords: ['丽江古城', '玉龙雪山', '束河', '白沙', '虎跳峡'] },
  { province: '西藏自治区', city: '拉萨', cityEn: 'Lhasa', emoji: '🏔️', lngLat: [91.11, 29.65], level: 2, keywords: ['布达拉宫', '大昭寺', '八廓街', '罗布林卡', '色拉寺'] },
  { province: '陕西省', city: '西安', cityEn: "Xi'an", emoji: '🏮', lngLat: [108.94, 34.34], level: 3, keywords: ['兵马俑', '大唐不夜城', '城墙', '回民街', '大雁塔'] },
  { province: '陕西省', city: '延安', cityEn: "Yan'an", emoji: '🔴', lngLat: [109.49, 36.59], level: 1, keywords: ['枣园', '宝塔山', '杨家岭', '清凉山', '南泥湾'] },
  { province: '甘肃省', city: '敦煌', cityEn: 'Dunhuang', emoji: '🐪', lngLat: [94.66, 40.14], level: 2, keywords: ['莫高窟', '鸣沙山', '月牙泉', '玉门关', '夜市'] },
  { province: '青海省', city: '西宁', cityEn: 'Xining', emoji: '🕋', lngLat: [101.78, 36.62], level: 1, keywords: ['塔尔寺', '东关大寺', '青海湖', '日月山', '高原野生动物园'] },
  { province: '宁夏回族自治区', city: '银川', cityEn: 'Yinchuan', emoji: '🏜️', lngLat: [106.23, 38.49], level: 1, keywords: ['西夏陵', '镇北堡', '贺兰山岩画', '水洞沟', '怀远夜市'] },
  { province: '新疆维吾尔自治区', city: '乌鲁木齐', cityEn: 'Urumqi', emoji: '🍈', lngLat: [87.62, 43.83], level: 2, keywords: ['大巴扎', '天山天池', '红山公园', '新疆博物馆', '二道桥'] },
  { province: '台湾省', city: '台北', cityEn: 'Taipei', emoji: '🏙️', lngLat: [121.56, 25.03], level: 2, keywords: ['台北故宫', '士林夜市', '北投温泉', '101大楼', '淡水'] },
  { province: '香港特别行政区', city: '香港', cityEn: 'Hong Kong', emoji: '🌆', lngLat: [114.17, 22.32], level: 2, keywords: ['维多利亚港', '太平山顶', '天坛大佛', '尖沙咀', '旺角'] },
  { province: '澳门特别行政区', city: '澳门', cityEn: 'Macao', emoji: '🎭', lngLat: [113.55, 22.2], level: 1, keywords: ['大三巴', '官也街', '妈阁庙', '龙环葡韵', '议事亭前地'] },
];

export const CITY_NAMES = CITY_SEEDS.map((c) => c.city);
/** 中文名 → 英文名映射（i18n 展示用；含英文名的城市才有条目） */
export const CITY_EN: Record<string, string> = Object.fromEntries(
  CITY_SEEDS.filter((c) => c.cityEn).map((c) => [c.city, c.cityEn])
);

/** 手绘地图城市节点：真实经纬度 + 投影函数由 chinaGeo 提供 */
export const mapCities: MapCity[] = CITY_SEEDS.map((s) => ({
  id: `mc-${s.city}`,
  name: s.city,
  nameEn: s.cityEn,
  province: s.province,
  lngLat: s.lngLat,
  level: s.level,
  emoji: s.emoji,
}));

// ============ 二、景点数据（双语，每城 3 条精选） ============
type SpotRow = [
  string, // 名称（中）
  string, // 名称（英）
  AttractionTag[], // 标签
  number, // 票价
  number, // 时长（小时）
  number, // 热度
  string, // emoji
  string, // 简介（中）
  string, // 简介（英）
  string, // 开放时间
  string, // 交通
  string, // 文旅讲解①：人文历史（中）
  string, // 文旅讲解①（英）
  string, // 文旅讲解②：民俗背景（中）
  string, // 文旅讲解②（英）
];

export const CITY_SPOTS: Record<string, SpotRow[]> = {
  北京: [
    ['故宫博物院', 'The Palace Museum', ['人文'], 60, 4, 99, '🏛️', '明清两代皇宫，世界现存规模最大的木结构宫殿群。', 'Imperial palace of Ming and Qing, the largest wooden palace complex on earth.', '08:30-17:00（周一闭馆）', '地铁1号线天安门东站', '明永乐十八年（1420年）建成，先后有 24 位皇帝在此居住理政，三大殿是古代礼制与建筑美学的巅峰。', 'Built in 1420, home to 24 emperors; its three great halls crown ancient Chinese ritual architecture.', '屋脊小兽的数量代表等级，红墙黄瓦只属于皇家。如今宫廷文创与配色成了年轻人的打卡方式。', 'Roof-beast counts once marked rank; today imperial-inspired designs fuel a young fan culture.'],
    ['八达岭长城', 'Badaling Great Wall', ['人文', '红色文旅'], 40, 4, 98, '🧱', '不到长城非好汉，层层烽火台记录戍边将士的日与夜。', '"No true man till the Great Wall" — watchtowers tell frontier tales.', '06:30-16:30', '德胜门乘877路', '始建于明弘治年间，是明长城的重要隘口与居庸关前哨，城墙依山而建，最陡处近 70 度。', 'A Ming-era stronghold rebuilt under Hongzhi, with ramps near 70 degrees up the ridge.', '"孟姜女哭长城"的传说流传沿线村落，秋天的长城层林尽染，最像一幅水墨长卷。', 'Legend of Meng Jiangnu lives on in nearby villages; autumn turns the wall into an ink scroll.'],
    ['颐和园', 'Summer Palace', ['人文', '自然'], 30, 3, 90, '⛲', '皇家园林博物馆，昆明湖泛舟、长廊漫步。', 'Imperial garden of Kunming Lake and the painted Long Corridor.', '06:30-18:00', '地铁4号线北宫门站', '清乾隆年间建为清漪园，1860 年毁于战火后重建。长廊 728 米、彩画 1.4 万幅，是中国园林最长的画廊。', 'Built under Qianlong, burned in 1860, rebuilt; its 728m corridor carries 14,000 paintings.', '昆明湖模仿西湖而掘，如今清晨的湖边，跑步与打太极的人共绘北京最松弛的时刻。', 'The lake echoes West Lake; morning joggers and tai-chi elders make it Beijing at ease.'],
  ],
  天津: [
    ['五大道', 'Wudadao (Five Great Avenues)', ['人文'], 0, 3, 86, '🏡', '两千多幢异国风格洋楼，被称为万国建筑博览苑。', 'Over 2,000 European-style villas form an open-air architecture fair.', '全天开放', '地铁1号线小白楼站', '近代租界时期形成，英式、法式、意式花园住宅集中于此，被称为"万国建筑博览苑"。', 'Shaped by the concession era, its villas span British, French and Italian styles.', '五大道的马车巡游与洋楼咖啡，是天津人周末的"小洋楼情结"。民园广场的跑道如今成了市民客厅。', 'Carriage rides and villa cafés feed Tianjin nostalgia; Minyuan Plaza is now the city\'s living room.'],
    ['古文化街', 'Ancient Culture Street', ['古镇', '人文'], 0, 2, 85, '🏮', '津味民俗大本营，泥人张与杨柳青年画的故乡。', 'Home of Clay Figure Zhang and Yangliuqing New Year prints.', '全天开放', '地铁2号线东南角站', '街以元代天后宫为中心展开，是天津城市的发祥地之一，"先有天后宫，后有天津卫"。', 'Centered on the Tianhou Palace from the Yuan era — "first the temple, then the city".', '泥人张、风筝魏、果仁张等老字号沿用师徒相承的手艺。每年皇会表演重现漕运时代的庙会盛景。', 'Old crafts pass master to apprentice; the annual Huanghui fair revives canal-era festivities.'],
    ['天津之眼', 'Tianjin Eye', ['人文'], 70, 1, 84, '🎡', '架在桥上的摩天轮，转一圈看尽海河两岸。', 'A Ferris wheel built on a bridge over the Hai River.', '09:00-21:30', '公交至永乐桥站', '永乐桥摩天轮 2009 年启用，是世界上少数建在桥上的摩天轮，直径 110 米。', 'Opened in 2009, this 110m wheel is among the few in the world built atop a bridge.', '天津人传说情侣同乘一圈会长久，"天津之眼的传说"成了年轻人的浪漫打卡理由。', 'Legend says couples riding it together stay together — a favorite romantic ritual.'],
  ],
  承德: [
    ['避暑山庄', 'Chengde Mountain Resort', ['人文', '自然'], 145, 4, 88, '🏞️', '中国现存最大的皇家园林，半个清朝的政治后花园。', 'The largest surviving imperial garden — half park, half political stage.', '08:00-17:30', '承德南站乘公交至避暑山庄站', '康熙四十二年（1703年）始建，耗时 89 年，占地 564 万平方米，1994 年列入世界文化遗产。', 'Begun in 1703, 89 years in the making; UNESCO-listed in 1994 for its vast imperial landscape.', '山庄将江南园林与塞外草原"移天缩地"纳入一园，清代帝王在此接见蒙古王公、行围狩猎。', 'It folds Jiangnan gardens and steppe grassland into one park where Qing emperors met Mongol lords.'],
    ['普宁寺', 'Puning Temple', ['人文'], 80, 2, 84, '🛕', '汉藏合璧的皇家寺庙，千手千眼观音金漆木雕之最。', 'A Han-Tibetan royal temple housing the world\'s largest gilded wooden Guanyin.', '08:00-17:30', '承德市区乘公交', '乾隆二十年为纪念平定准噶尔而建，仿西藏三摩耶庙形制，是清帝与蒙藏上层宗教交流的场所。', 'Built in 1755 to mark the pacification of the Dzungars, mirroring Tibet\'s Samye Monastery.', '大乘之阁的千手千眼观音高 27.21 米，用木材 120 立方米，至今寺内仍有喇嘛驻寺诵经。', 'Its 27.2m thousand-armed Avalokiteshvara used 120 cubic meters of timber; monks still chant here.'],
    ['金山岭长城', 'Jinshanling Great Wall', ['人文'], 65, 4, 86, '🧗', '摄影长城的代名词，敌楼云海与野趣兼备。', 'The photographers\' Great Wall, with 156 watchtowers and sea-of-clouds dawns.', '06:00-18:00', '承德/北京乘车至滦平', '明隆庆年间由戚继光、谭纶主持修建，是明长城防御体系的精华段，障墙、文字砖与挡马石俱全。', 'Rebuilt under Qi Jiguang in the 1570s, it preserves the Ming defense system in finest detail.', '当地流传戚家军义乌兵后裔世居关下的故事，清晨的日出云海是摄影家的朝圣时刻。', 'Descendants of Qi\'s soldiers still live below; sunrise above the clouds draws photographers yearly.'],
  ],
  晋中: [
    ['平遥古城', 'Pingyao Ancient City', ['古镇', '人文'], 125, 5, 91, '🏘️', '中国保存最完整的明清古县城，票号神话从这里走向全国。', 'The best-preserved Ming-Qing county town, cradle of China\'s first banks.', '08:00-18:00', '平遥古城站乘公交', '2700 余年历史，1997 年整体列入世界文化遗产，城墙、街市、庙宇、票号格局完整。', 'UNESCO-listed in 1997; its walls, markets, temples and bank offices survive intact.', '日升昌票号创立于 1823 年，是"中国第一家票号"，以"汇通天下"闻名。社火、庙会延续晋商习俗。', 'Rishengchang, founded 1823, was China\'s first bank "linking silver nationwide"; fairs keep Jin traditions alive.'],
    ['双林寺', 'Shuanglin Temple', ['人文'], 35, 2, 83, '🛕', '两千余尊宋元至明彩塑，"东方彩塑艺术宝库"。', 'Over 2,000 painted sculptures — a treasure house of Eastern polychrome art.', '08:30-17:30', '平遥县城乘公交', '始建于北魏，现存建筑多为明代重修，与平遥古城一同列入世界文化遗产。', 'Founded in the Northern Wei era and rebuilt in Ming times, listed with Pingyao in 1997.', '天王殿的金刚与千佛殿的韦驮像被誉为"天下第一韦驮"，悬塑艺术令联合国专家惊叹。', 'Its Veda statue is hailed as the finest anywhere; UNESCO experts marvel at its suspended clay art.'],
    ['王家大院', 'Wang Family Compound', ['人文'], 55, 3, 85, '🏯', '民间故宫，三雕艺术里藏着晋商五百年。', 'A "folk Forbidden City" where carved wood, stone and brick tell 500 years of merchant lore.', '08:00-18:00', '灵石县公交至静升镇', '清代静升王氏家族宅院，总面积 25 万平方米，鼎盛时有"王家归来不看院"之说。', 'The Qing-era Wang family estate spans 250,000 sqm — "see Wang\'s and no other courtyard will do".', '三雕题材从二十四孝到渔樵耕读，是晋商伦理与审美的百科全书，也记录着家族兴衰。', 'Its carvings form an encyclopedia of merchant ethics, from filial tales to farming scenes.'],
  ],
  呼伦贝尔: [
    ['呼伦贝尔大草原', 'Hulunbuir Grassland', ['自然'], 0, 6, 92, '🐎', '世界四大草原之一，风吹草低见牛羊的现场。', 'One of the world\'s four great grasslands — herds swaying under endless sky.', '全天开放', '海拉尔区乘车前往', '蒙古族的发祥地之一，成吉思汗自此起步统一草原，游牧民族四季轮牧的传统延续至今。', 'A cradle of the Mongols where Genghis Khan rose; seasonal herding continues today.', '那达慕大会上摔跤、赛马、射箭"男儿三艺"传承八百年，牧民的奶茶与手把肉是最直接的待客之道。', 'Naadam\'s "three manly games" span 800 years; milk tea and boiled mutton are classic hospitality.'],
    ['额尔古纳湿地', 'Ergun Wetland', ['自然'], 65, 3, 86, '🦢', '亚洲第一湿地，根河在草原上画出九曲十八弯。', 'Asia\'s top wetland, where the Gen River loops like ribbon through grassland.', '08:00-18:00', '额尔古纳市区乘公交', '额尔古纳是蒙古语"奉献"之意，河为中俄界河，湿地是候鸟迁徙的重要通道。', '"Ergun" means dedication in Mongolian; the border river is a key flyway for migrating birds.', '河畔的恩和、室韦是俄罗斯族聚居村，木刻楞民居与列巴手艺是边境线上的多元文化风景。', 'Russian-Chinese villages nearby keep log houses and bread ovens alive on the frontier.'],
    ['满洲里国门', 'Manzhouli Border Gate', ['人文'], 70, 2, 82, '🛂', '中俄边境的百年口岸，一眼望俄蒙。', 'A century-old border crossing where China meets Russia and Mongolia.', '09:00-17:30', '满洲里市区乘公交', '满洲里因中东铁路而兴，1901 年建站，第五代国门 2008 年落成，是中俄贸易的门户。', 'Born of the 1901 Chinese Eastern Railway; the fifth-generation gate opened in 2008.', '城市建筑融汇俄式风情，套娃广场与列巴房让这里被称作"不出国的出境游"。', 'Russian-style streets and the Matryoshka Square make it an "overseas trip without leaving".'],
  ],
  大连: [
    ['星海广场', 'Xinghai Square', ['人文', '自然'], 0, 2, 88, '🌅', '亚洲最大城市广场，海风、喷泉与风筝齐飞。', 'Asia\'s largest city square, windswept with fountains and kites.', '全天开放', '地铁1号线星海广场站', '1993 年为纪念大连建市百年而填海建广场，取"星海湾"之名，总面积 176 万平方米。', 'Reclaimed for the city\'s centenary in 1993, covering 1.76 million sqm by Xinghai Bay.', '广场的百年城雕记录着大连的城市脚印，傍晚的音乐喷泉与风筝夜市是市民的日常。', 'A centennial sculpture traces the city\'s footprints; nightly fountains and kite stalls follow.'],
    ['老虎滩海洋公园', 'Laohutan Ocean Park', ['人文'], 220, 4, 86, '🐬', '极地馆与珊瑚馆，看企鹅白鲸的海洋乐园。', 'Polar aquarium and coral halls — penguins and belugas up close.', '08:30-17:30', '公交至老虎滩站', '坐落在大连南部海滨，是国家首批 5A 级景区，极地馆饲养着白鲸、企鹅等极地动物。', 'A national 5A seaside park whose polar aquarium keeps belugas and penguins.', '大连人管去老虎滩叫"看海豹"，海边的海洋科普与海豚表演陪伴了几代孩子的童年。', 'Locals simply call it "seal watching" — generations of kids grew up on its dolphin shows.'],
    ['滨海路', 'Binhai Road', ['自然'], 0, 3, 87, '🚶', '一边山一边海的滨海木栈道，徒步爱好者的天堂。', 'A cliff-hugging boardwalk between hills and sea.', '全天开放', '滨海路沿线多处入口', '始建于 1970 年代的战备路，后改造为观光路，串联棒棰岛、燕窝岭、北大桥等景致。', 'Once a 1970s defense road, now a scenic drive linking coves and headlands.', '大连人婚礼流行来北大桥"走一走"，取"过桥长久"的彩头，这段栈道也被称为"情人桥"。', 'Newlyweds walk the "Lovers\' Bridge" for luck — a beloved local wedding ritual.'],
  ],
  长白山: [
    ['长白山天池', 'Heaven Lake (Tianchi)', ['自然'], 105, 5, 93, '🏔️', '中朝界湖，十六峰环抱的火山口湖，云开即仙境。', 'A caldera lake ringed by sixteen peaks — pure magic when clouds part.', '06:30-16:00', '二道白河乘景区环保车', '长白山 1702 年最后一次喷发，天池是火山口积水而成，海拔 2189 米，是中国最深的湖泊。', 'Formed by the 1702 eruption at 2,189m, it is China\'s deepest lake.', '长白山是满族发祥地，清代封禁二百年奉为"圣地"。天池水怪的传说让这里更添神秘色彩。', 'Sacred cradle of the Manchus, closed for 200 years in Qing times; its "lake monster" adds mystery.'],
    ['地下森林', 'Underground Forest', ['自然'], 85, 3, 84, '🌲', '火山口陷落的原始森林，走在谷底仰望树梢。', 'Primeval forest sunk in a collapsed volcano crater.', '07:00-16:30', '北坡景区环保车', '因火山喷发后火山口塌陷，整片原始森林生长于谷底，被称为"地下森林"。', 'When the crater collapsed, a whole forest settled below ground level.', '谷底林海是满族采参人"放山"习俗的故乡，老把头山神爷的传说至今在山民中流传。', 'Ginseng hunters\' "mountain-walking" rites and the Old Root-Head legend live on here.'],
    ['魔界风景区', 'Mojie (Magic Realm)', ['自然'], 98, 2, 82, '🌫️', '不冻河上的雾凇清晨，像误入魔幻世界。', 'Rime-frosted dawns on an unfreezing river — an otherworldly scene.', '06:00-11:00', '二道白河镇乘车', '长白山温泉水汇入二道白河，冬季河水不冻，低温水汽凝结成漫天雾凇。', 'Hot-spring-fed river water refuses to freeze, coating banks in rime each winter morning.', '清晨的"魔界"光景只有日出后两小时，摄影人凌晨四点蹲守，是长白山的隐秘浪漫。', 'The magic lasts two hours after dawn; photographers stake out at 4am for it.'],
  ],
  哈尔滨: [
    ['中央大街', 'Central Street', ['人文', '古镇'], 0, 3, 90, '🍞', '百年面包石街道，欧式建筑与马迭尔冰棍。', 'A century of European facades on "bread-stone" pavement.', '全天开放', '地铁2号线中央大街站', '始建于 1900 年，与中东铁路同步生长，71 幢文艺复兴、巴洛克等风格建筑沿街排开。', 'Laid out in 1900 with the railway, lined by 71 Renaissance and Baroque buildings.', '街上的面包石一块价值一块银元，马迭尔冰棍"甜而不腻"是几代哈尔滨人的味觉记忆。', 'Each paving stone once cost a silver dollar; Modern (Madie\'er) ice cream is a city classic.'],
    ['圣索菲亚大教堂', 'Saint Sophia Cathedral', ['人文'], 20, 1, 89, '⛪', '拜占庭风格的绿穹顶，哈尔滨的城市名片。', 'Byzantine green domes — the face of Harbin.', '08:30-17:00', '地铁2号线尚志大街站', '1907 年为随军东正教徒而建，1923 年重建为远东最大的东正教堂，现作建筑艺术馆。', 'Built in 1907 for Russian troops, rebuilt in 1923 as the Far East\'s largest Orthodox church.', '教堂红砖墙与"洋葱头"穹顶是俄侨文化的见证，鸽群绕塔飞过，被称为"东方莫斯科"的画面。', 'Red brick and onion domes witness the Russian émigré era — "Moscow of the East".'],
    ['冰雪大世界', 'Ice and Snow World', ['人文'], 328, 4, 94, '🧊', '松花江冰块浇筑的冰建筑之城，夜幕下流光溢彩。', 'A city of ice palaces carved from Songhua River blocks.', '11:00-22:00（冬季）', '地铁2号线冰雪大世界站', '始创于 1999 年，每年用松花江采冰 30 万立方米，是世界最大的冰雪主题乐园。', 'Founded in 1999, built each winter from 300,000 cubic meters of river ice.', '冰灯源于渔民冬季凿冰罩灯的智慧，如今冰雕师传承三代，开凿仪式仍是哈尔滨的年度大事。', 'Ice lanterns began as fishermen\'s craft; three generations of carvers keep the ritual alive.'],
  ],
  上海: [
    ['外滩', 'The Bund', ['人文'], 0, 2, 95, '🌃', '万国建筑群与陆家嘴天际线隔江相望。', 'Historic facades face the Lujiazui skyline across the river.', '全天开放', '地铁2/10号线南京东路站', '1844 年起逐步建成，52 幢历史建筑被称为"万国建筑博览群"，曾是远东最重要的金融街。', 'Grown since 1844, its 52 buildings once formed the Far East\'s financial heart.', '外滩钟楼的报时曲与江上汽笛是上海的声音记忆，每年跨年夜这里挤满看灯的人潮。', 'The customs-house chimes and river whistles are Shanghai\'s soundtrack, packed every New Year.'],
    ['豫园·城隍庙', 'Yu Garden & City God Temple', ['人文', '古镇'], 40, 3, 87, '🏮', '江南园林与烟火庙会一墙之隔。', 'A Ming garden beside the temple-fair bustle.', '08:45-16:45', '地铁10号线豫园站', '豫园始建于明嘉靖年间，是江南古典园林代表，园内玉玲珑与苏州瑞云峰并称江南三大名石。', 'A Ming-era Jiangnan garden famed for the Yulinglong rock, one of the south\'s three wonders.', '每年元宵的豫园灯会是国家级非遗，九曲桥上的灯组与南翔小笼，是几代上海人的年味。', 'Its Lantern Festival is national heritage; bridge lanterns and xiaolongbao taste of New Year.'],
    ['武康路', 'Wukang Road', ['人文', '古镇'], 0, 2, 89, '🌳', '梧桐树下的老洋房，武康大楼是手机里的上海。', 'Plane-tree shade and the iconic Wukang Mansion.', '全天开放', '地铁10/11号线交通大学站', '原名福开森路，1907 年辟筑，两侧花园住宅是上海洋房的标本，武康大楼建于 1924 年。', 'Paved in 1907 as Route Ferguson; the 1924 Normandie Apartments anchor the street.', '巴金、黄兴等名人曾居于此，如今梧桐树下的咖啡馆与小店是城市漫游者的必经路线。', 'Home once to Ba Jin and Huang Xing, now a pilgrimage street for urban wanderers.'],
  ],
  南京: [
    ['夫子庙·秦淮河', 'Confucius Temple & Qinhuai River', ['人文', '古镇'], 0, 3, 90, '🏮', '桨声灯影里的秦淮河，白天逛庙会，晚上看灯影。', 'Lantern-lit river rides past the Confucius Temple.', '全天（游船09:00-22:00）', '地铁3号线夫子庙站', '夫子庙始建于东晋，是中国第一所国家最高学府，江南贡院鼎盛时可容两万名考生。', 'Founded in the Eastern Jin as China\'s top academy; its exam hall held 20,000 candidates.', '秦淮灯会始于南朝，是中国最早的灯会之一。如今每年正月满河灯影，画舫评弹仍在唱《桃花扇》。', 'Its lantern fair dates to the Southern Dynasties; boats still carry pingtan opera each spring.'],
    ['中山陵', 'Sun Yat-sen Mausoleum', ['人文', '红色文旅'], 0, 3, 88, '🕊️', '392 级台阶向上，是一段关于家国的庄严仪式。', '392 steps rise to a solemn modern shrine.', '08:30-17:00（周一闭馆）', '地铁2号线苜蓿园站转观光车', '1929 年建成，吕彦直设计的"自由钟"平面，392 级台阶对应当时三亿九千二百万同胞。', 'Completed in 1929 with a bell-shaped plan — 392 steps for 392 million compatriots.', '台阶从下望只见台阶、从上望只见平台，是建筑的巧思。每年谒陵仪式延续至今。', 'A clever optical trick hides the landings; memorial rites continue every year.'],
    ['老门东', 'Laomendong', ['古镇', '人文'], 0, 3, 84, '🧧', '青砖小瓦马头墙，老城南的烟火气被完整保留。', 'Grey brick and horse-head walls keep old Nanjing alive.', '全天开放', '地铁3号线武定门站', '老门东是南京老城南的核心，明清时商贾云集，保留着最完整的传统民居风貌。', 'The heart of old south Nanjing, its Ming-Qing streetscapes intact.', '箍桶巷、剪子巷等巷名沿用自明代作坊，手作灯笼、糖画与先锋书店同框出片。', 'Lane names date to Ming workshops; lantern stalls and bookshops share the same walls today.'],
  ],
  苏州: [
    ['拙政园', 'Humble Administrator\'s Garden', ['人文'], 80, 3, 92, '🎋', '江南园林之首，一步一景的造园巅峰。', 'The pinnacle of Jiangnan garden design.', '07:30-17:30', '地铁4号线北寺塔站', '明正德年间由御史王献臣所建，取"拙者之为政"之意，与颐和园等并称中国四大名园。', 'Built in the Zhengde era, named "governance of the humble" — one of China\'s four great gardens.', '造园讲究借景、框景、对景，"与谁同坐轩"取苏轼词意，荷花节沿袭明清文人雅集传统。', 'Scenic framing techniques and Su Shi\'s poetry still guide its seasonal garden parties.'],
    ['平江路', 'Pingjiang Road', ['古镇', '人文'], 0, 3, 89, '🛶', '宋代街巷格局完整保留，河街相邻，一步一桥。', 'A Song-era street plan with riverside walks and stone bridges.', '全天开放', '地铁1号线相门站', '宋代《平江图》上就有的街道，800 多年位置未变，被称为"苏州古城的活标本"。', 'Shown on the Song-era Pingjiang map, unchanged for 800 years.', '评弹馆下午常有票友唱《玉蜻蜓》，一碗糖粥、一杯碧螺春就是苏州的下午。', 'Afternoon pingtan, sweet porridge and Biluochun tea — Suzhou\'s unhurried afternoon.'],
    ['虎丘', 'Tiger Hill', ['人文'], 80, 3, 87, '🗼', '吴中第一名胜，斜塔与剑池藏着两千五百年传说。', 'Suzhou\'s landmark leaning pagoda and the legendary Sword Pool.', '07:30-17:30', '公交至虎丘站', '相传吴王阖闾葬于此，葬后三日白虎踞其上。云岩寺塔建于五代，被誉为"中国比萨斜塔"。', 'King Helü was buried here; the Five-Dynasties pagoda leans like Pisa\'s twin.', '剑池传说藏有宝剑三千，历代文人题刻满壁，"不游虎丘乃憾事也"是苏东坡的感叹。', 'Three thousand swords sleep in the pool; Su Shi called missing it a true regret.'],
  ],
  杭州: [
    ['西湖', 'West Lake', ['自然', '人文'], 0, 4, 98, '🌊', '三面云山一面城，苏堤春晓、断桥残雪四季皆景。', 'Cloud hills, causeways and the Broken Bridge in every season.', '全天开放', '地铁1号线龙翔桥站', '2011 年列入世界文化遗产，白居易、苏轼两任杭州知州先后疏浚筑堤，造就湖山格局。', 'UNESCO-listed in 2011; Bai Juyi and Su Shi shaped its causeways a millennium apart.', '白娘子与许仙的断桥相会让西湖成为中国人共同的爱情想象，清晨湖边跑步与打太极的人各有各的西湖。', 'The White Snake legend made it China\'s romantic heart; dawn joggers and tai-chi share it today.'],
    ['灵隐寺', 'Lingyin Temple', ['人文'], 75, 3, 90, '🛕', '东晋古刹，飞来峰石窟造像与济公传说。', 'A 4th-century temple beneath the Feilai Peak carvings.', '06:30-18:00', '公交7路灵隐站', '东晋咸和元年（326年）印度僧人慧理创建，是江南最古老的佛教名刹之一。', 'Founded in 326 by the Indian monk Huili, among Jiangnan\'s oldest temples.', '济公在此出家，腊八节施粥的队伍排出几里。飞来峰现存五代至元代造像 340 余尊。', 'Monk Jigong trained here; porridge queues stretch far on Laba Day amid 340 rock carvings.'],
    ['良渚古城遗址公园', 'Liangzhu Archaeological Park', ['人文'], 60, 4, 86, '🏺', '五千年中华文明的实证之地。', 'Where 5,000 years of Chinese civilization is proven.', '09:00-17:00（周一闭园）', '地铁2号线良渚站转接驳车', '2019 年列入世界遗产，古城、水利系统与玉琮证明这里已有早期国家形态。', 'UNESCO-listed in 2019; its dams and jade cong reveal an early state.', '玉琮上的神人兽面纹被称为"良渚的眼睛"，稻作体验与考古研学很受年轻人欢迎。', 'Its divine-emblem jade is "the eye of Liangzhu"; rice-field study tours draw young visitors.'],
  ],
  舟山: [
    ['普陀山', 'Mount Putuo', ['人文', '自然'], 160, 6, 90, '🪷', '观音道场的海天佛国，晨钟暮鼓里听潮声。', 'A sea-bound Buddhist isle dedicated to Guanyin.', '06:30-17:30', '沈家门半升洞码头乘船', '中国佛教四大名山之一，唐代开山，千年香火不断，三大寺格局完整。', 'One of Buddhism\'s four sacred mountains, established in the Tang era.', '农历二月十九等三大香会期人潮如织，渔民出海前必来祈福，是舟山群岛的信仰中心。', 'Pilgrimage peaks fill the isle thrice a year; fishermen pray here before every voyage.'],
    ['东极岛', 'Dongji Islands', ['自然'], 0, 5, 86, '🌅', '中国大陆最东的住人岛，第一缕阳光落在这里。', 'China\'s easternmost inhabited isles catch the first sunrise.', '全天（船班08:00左右）', '沈家门码头乘船至庙子湖', '由庙子湖、青浜、东福山等岛组成，电影《后会无期》在此取景后成为文艺青年的向往。', 'Made famous by the film "The Continent", these islands greet dawn first.', '东极渔民画色彩浓烈，被称作"东方毕加索"，清晨的曙光观测点是来舟山的理由。', 'Vivid fisherman paintings and a first-light viewpoint anchor the journey.'],
    ['沈家门渔港', 'Shenjiamen Fishing Port', ['人文', '古镇'], 0, 2, 84, '🐟', '夜幕下的海鲜排档，东海渔场的味道现场。', 'Seafood stalls glow all night at a legendary fishing port.', '全天（排档17:00-次日）', '舟山普陀区滨港路', '世界三大群众性渔港之一，与挪威卑尔根港、秘鲁卡亚俄港齐名。', 'One of the world\'s three great fishing ports, alongside Bergen and Callao.', '每年 9 月开渔后渔港灯火通宵不熄，当地人的"海鲜十八吃"与夜排档是舟山最生动的夜。', 'After the September fleet opening, lights never sleep — seafood eats follow all night.'],
  ],
  黄山: [
    ['黄山风景区', 'Huangshan (Yellow Mountain)', ['自然'], 190, 8, 96, '⛰️', '五岳归来不看山，黄山归来不看岳。', 'After Huangshan, no other mountain will do.', '06:30-16:30', '黄山北站乘景区班车', '世界文化与自然双遗产，奇松、怪石、云海、温泉"四绝"知名，迎客松是中国的待客象征。', 'Double UNESCO heritage famed for pines, rocks, seas of cloud and springs.', '明代徐霞客留下"薄海内外无如徽之黄山"的赞叹，当地人一年能看 200 多天云海。', 'Xu Xiake praised it above all under heaven; clouds gather 200 days a year.'],
    ['宏村', 'Hongcun Village', ['古镇', '人文'], 104, 3, 88, '🏘️', '中国画里的乡村，南湖与月沼倒映粉墙黛瓦。', 'A village straight out of an ink painting.', '07:30-17:30', '黟县公交/景区直通车', '南宋绍兴年间汪氏聚居建村，2000 年列入世界文化遗产，月沼是村中心的半月形池塘。', 'Settled in the Southern Song, UNESCO-listed in 2000 around Moon Pond.', '牛形村落水系设计堪称古代水利典范，水圳流经家家户户，火腿与毛豆腐是徽州招牌。', 'Its ox-shaped water system feeds every home; ham and hairy tofu are Huizhou classics.'],
    ['屯溪老街', 'Tunxi Old Street', ['古镇', '人文'], 0, 2, 85, '🏮', '宋代街市格局的老街，一条街吃遍徽州。', 'A Song-dynasty market street serving all Huizhou flavors.', '全天开放', '黄山市屯溪区中心', '起于宋代，全长 1272 米，是中国保存最完整的古代商业街之一。', 'Surviving from the Song era, 1,272m of continuous shopfronts.', '徽墨、歙砚与徽州四雕是传统手艺，毛豆腐、臭鳜鱼与挞馃是游客必尝的徽州味道。', 'Ink, inkstone and Huizhou carvings beside hairy tofu and stinky mandarin fish.'],
  ],
  厦门: [
    ['鼓浪屿', 'Gulangyu Island', ['人文', '自然'], 50, 4, 93, '🎶', '琴声与海浪交织的小岛，万国建筑与文艺小店。', 'A piano-flecked isle of historic villas and boutiques.', '全天（轮渡07:00-23:45）', '厦鼓轮渡码头上船', '2017 年列入世界文化遗产，1902 年起为公共租界，留下 1000 多幢中西合璧老建筑。', 'UNESCO-listed in 2017 with 1,000+ Sino-Western buildings from the concession era.', '钢琴拥有密度全国前列，被称为"琴岛"。日光岩、菽庄花园与龙头路馅饼是几代人的童年。', 'Nicknamed "Piano Isle"; Sunlight Rock and judge-pie shops raise every local\'s childhood.'],
    ['环岛路', 'Island Ring Road', ['自然'], 0, 3, 88, '🚲', '一边是海一边是棕榈，把整条路吹成青春片。', 'Palms, sea breeze and a famous cycling coast.', '全天开放', '公交29路至曾厝垵', '全长约 31 公里，串联厦大白城、胡里山炮台、曾厝垵，是马拉松与骑行的经典线路。', 'A 31km route linking beaches and forts, beloved by runners and riders.', '路边的书法广场镌刻两岸书法家的作品，海风与日落让骑行自带青春滤镜。', 'A calligraphy plaza honors strait-wide artists; every ride ends at sunset.'],
    ['南普陀寺', 'South Putuo Temple', ['人文'], 0, 2, 86, '🛕', '千年古刹与百年学府相邻，素饼是香客手信。', 'A Tang-era temple beside Xiamen University.', '05:00-18:00', '公交至厦大站', '始建于唐代，因供奉观世音菩萨与浙江普陀山呼应而得名，是闽南佛教重地。', 'Tang-founded, paired with Putuo Mountain in the north for its Guanyin worship.', '寺后的五老峰可俯瞰厦大与海景，南普陀素饼是几代厦门人的伴手礼，禅修体验很受年轻人欢迎。', 'Climb Wulao Peak for campus views; its vegetarian pastry and zen retreats draw the young.'],
  ],
  泉州: [
    ['开元寺', 'Kaiyuan Temple', ['人文'], 0, 2, 88, '⛩️', '东西双塔立于千年古城，梵音与市井一墙之隔。', 'Twin stone pagodas above a living old city.', '07:30-17:30', '公交至开元寺站', '始建于唐垂拱二年（686年），是福建最大的佛教寺院，宋代石塔历经八级地震不倒。', 'Founded in 686; its Song stone towers survived an eighth-magnitude quake.', '泉州是"世界宗教博物馆"，寺内印度教石刻与飞天乐伎是海上丝绸之路的物证。', 'Hindu carvings inside a Buddhist temple testify to the Maritime Silk Road.'],
    ['西街', 'West Street', ['古镇', '人文'], 0, 3, 87, '🍜', '泉州最老的街区，古厝、庙宇与小吃连成时间线。', 'The city\'s oldest street of old houses and street food.', '全天开放', '公交至钟楼站', '自唐代起就是泉州最繁华的商业街，串联开元寺、钟楼与多座古厝。', 'The commercial heart since Tang times, linking temple, clock tower and old homes.', '泉州 2021 年列入世界遗产，面线糊、烧肉粽、土笋冻是西街的味觉记忆。', 'A 2021 World Heritage core zone; thick noodle soup and rice dumplings feed memory.'],
    ['蟳埔村', 'Xunpu Fishing Village', ['人文', '古镇'], 0, 2, 89, '🌸', '簪花围戴起来，海风里的头上花园。', 'Fresh-flower crowns in a sea-wind village.', '全天开放', '公交至蟳埔站', '蟳埔是泉州湾的古渔村，村民多为阿拉伯后裔，簪花围与大裾衫是国家级非遗。', 'An ancient fishing village of Arab descent; flower crowns are national heritage.', '簪花围以鲜花串成花环围戴发髻，寓意"四季平安"，如今成为年轻人爆火的旅拍体验。', 'Blossom wreaths promise year-round peace — now the hottest photo ritual for travelers.'],
  ],
  九江: [
    ['庐山', 'Mount Lu (Lushan)', ['自然', '人文'], 160, 6, 91, '⛰️', '"匡庐奇秀甲天下"，云雾、别墅与诗篇同在。', 'Misty peaks, poetry and hillside villas above the Yangtze.', '全天开放', '九江站乘班车至牯岭镇', '世界文化景观遗产，苏轼"不识庐山真面目"、李白"飞流直下三千尺"皆咏于此。', 'A UNESCO cultural landscape sung by Li Bai and Su Shi alike.', '近代西式别墅群让牯岭成为"云中山城"，庐山会议旧址是重要的近代史现场。', 'Villa-studded Guling rides the clouds; modern history was written here too.'],
    ['白鹿洞书院', 'White Deer Grotto Academy', ['人文'], 40, 2, 83, '📜', '四大书院之首，朱熹在此立学规。', 'First of the four great academies, shaped by Zhu Xi.', '08:00-17:30', '庐山景区专车', '始建于南唐，朱熹重建并制定《白鹿洞书院揭示》，成为中国书院制度的范本。', 'Founded in the Southern Tang; Zhu Xi\'s academy rules became the national model.', '"格物致知"的治学精神随学规传遍东亚，书院研学至今延续诵读传统。', 'Its rules spread across East Asia; recitation classes continue today.'],
    ['烟水亭', 'Yanshui Pavilion', ['人文'], 0, 1, 78, '⛩️', '甘棠湖上的周瑜点将台故址。', 'A lake pavilion on the site of Zhou Yu\'s command platform.', '08:00-17:30', '九江市区步行可达', '相传三国周瑜在此点将操练水军，后人在故址建亭纪念，取名"烟水亭"。', 'Where Zhou Yu drilled his navy in the Three Kingdoms era; later a memorial pavilion.', '九江人清晨在甘棠湖畔打太极、下棋，湖上亭台是本地生活与三国传说的交汇点。', 'Morning tai-chi around the lake blends daily life with Three Kingdoms legend.'],
  ],
  青岛: [
    ['栈桥', 'Zhanqiao Pier', ['人文'], 0, 2, 87, '🌊', '回澜阁伸进海里，是青岛人心里的城市原点。', 'A pier pavilion reaching into the bay — Qingdao\'s point zero.', '全天开放', '地铁3号线青岛站', '建于清光绪十七年（1891年），原是军用码头，后成为青岛最早的旅游地标。', 'Built in 1891 as a naval pier, later the city\'s first landmark.', '每年冬天海鸥从西伯利亚飞来，栈桥喂海鸥是青岛最温暖的冬日画面。', 'Siberian gulls winter here; feeding them is Qingdao\'s warmest winter ritual.'],
    ['八大关', 'Badaguan Scenic Area', ['人文', '自然'], 0, 2, 86, '🏖️', '万国建筑与海边梧桐，随手拍都是复古大片。', 'Eight avenues of villa architecture by the sea.', '全天开放', '地铁3号线太平角公园站', '建于 1930 年代，因八条以关隘命名的道路得名，200 余幢别墅被称为"万国建筑博览会"。', 'Eight "pass"-named avenues hold 200+ international villas from the 1930s.', '这里是"红瓦绿树、碧海蓝天"的城市名片，秋季落叶与春季紫藤是摄影师的最爱。', 'Red roofs, green trees, blue sea — autumn leaves and spring wisteria keep cameras busy.'],
    ['崂山', 'Mount Lao (Laoshan)', ['自然', '人文'], 100, 6, 85, '⛰️', '海上第一名山，道教宫观藏在云雾深处。', 'China\'s tallest coastal mountain with Taoist temples in the mist.', '07:00-17:00', '地铁11号线转景区专线', '主峰巨峰海拔 1132 米，太清宫始建于西汉，蒲松龄曾在此写作《聊斋》。', 'Mount Ju peaks at 1,132m; Taiqing Temple dates to the Han era.', '崂山矿泉水与绿茶是当地双绝，俗语说"千难万难不离崂山"，是青岛人的精神原乡。', 'Its spring water and tea are local treasures — "never leave Laoshan", the saying goes.'],
  ],
  洛阳: [
    ['龙门石窟', 'Longmen Grottoes', ['人文'], 90, 4, 92, '🗿', '伊河两岸十万余尊造像，卢舍那大佛微笑千年。', '100,000 buddhas carved along the Yi River.', '08:00-18:00', '洛阳站乘公交71路', '2000 年列入世界文化遗产，开凿于北魏至唐宋，历经 400 余年营造。', 'UNESCO-listed in 2000; carved over four centuries from Northern Wei to Song.', '卢舍那大佛高 17.14 米，据传以武则天面容为原型，夜游龙门的灯光倒映伊河。', 'The 17.1m Vairocana is said to wear Wu Zetian\'s face; night lights glow on the river.'],
    ['白马寺', 'White Horse Temple', ['人文'], 35, 2, 87, '🛕', '中国第一古刹，佛教东传第一站。', 'China\'s first Buddhist temple, where the faith arrived.', '07:30-17:30', '公交至白马寺站', '创建于东汉永平十一年（68年），是佛教传入中国后官办的第一座寺院，尊为"祖庭"。', 'Founded in 68 CE — the first state temple of Buddhism in China.', '寺内国际佛殿苑有印泰缅风格佛殿，是世界上唯一的国际性佛殿建筑群。', 'Its international garden holds Indian, Thai and Myanmar-style halls.'],
    ['洛邑古城', 'Luoyi Ancient City', ['古镇', '人文'], 0, 3, 88, '🏮', '汉服同袍密度全国第一的夜。', 'The best place to see Hanfu fashion light up the night.', '10:00-22:00', '地铁1号线青年宫站', '依托金元古城墙与文峰塔修复而成，文峰塔建于宋代，是洛阳现存不多的古塔。', 'Built around Song-era Wenfeng Pagoda and old city walls.', '每晚的灯光秀与水上演艺吸引大量年轻人穿汉服打卡，重现盛唐洛阳的神都气象。', 'Nightly light shows and Hanfu crowds recreate the Tang capital\'s splendor.'],
  ],
  武汉: [
    ['黄鹤楼', 'Yellow Crane Tower', ['人文'], 70, 2, 91, '🏯', '江南三大名楼，登楼远眺长江与三镇。', 'The storied tower over the Yangtze and three towns.', '08:30-18:00', '地铁5号线司门口黄鹤楼站', '始建于三国吴黄武二年（223年），历代屡毁屡建，现存为 1985 年重建。', 'First built in 223, destroyed and rebuilt through the ages, latest in 1985.', '崔颢、李白都曾在此题诗，"昔人已乘黄鹤去"是中国人共同的乡愁。', 'Poems by Cui Hao and Li Bai made it a shared Chinese nostalgia.'],
    ['东湖绿道', 'East Lake Greenway', ['自然'], 0, 3, 88, '🚲', '中国最大城中湖，一百公里绿道串起四季。', 'China\'s largest urban lake ringed by a 100km greenway.', '全天开放', '地铁8号线东湖风景区站', '东湖水域面积 33 平方公里，绿道全长 101.98 公里，被评为"最美城市绿道"。', 'A 33-sqm lake with 102km of award-winning greenway.', '梅园、樱园与荷园各有季节主场，湖畔骑行是武汉人的集体记忆。', 'Plum, cherry and lotus gardens take turns; cycling the lake is a city memory.'],
    ['户部巷', 'Hubu Alley', ['古镇', '人文'], 0, 2, 85, '🍜', '热干面的故乡，一条巷子吃遍武汉过早。', 'Breakfast alley of hot dry noodles and more.', '全天（摊点06:00-22:00）', '地铁5号线司门口黄鹤楼站', '形成于明代，因毗邻户部下属粮库得名，是武汉最有名的早点巷。', 'Ming-era lane named for the Treasury granaries nearby.', '"过早"是武汉独特的城市习俗，热干面、豆皮、面窝是标配，边走边吃被称"武汉速度"。', '"Guozao" (breakfast on the run) defines Wuhan — noodles eaten while walking.'],
  ],
  长沙: [
    ['橘子洲', 'Orange Isle', ['人文', '红色文旅'], 0, 3, 90, '🌅', '湘江中的绿洲，青年毛泽东雕像与焰火之夜。', 'A river isle crowned by the young Mao Zedong statue.', '07:00-22:00', '地铁2号线橘子洲站', '1925 年毛泽东在此写下《沁园春·长沙》，青年艺术雕塑高 32 米，是国内最大的伟人雕塑。', 'Mao wrote his famous 1925 poem here; the 32m statue dominates the isle.', '每逢节假日的橘洲焰火是长沙的固定节目，江风、焰火与欢呼是这座城市的青春注脚。', 'Holiday fireworks over the river are Changsha\'s signature youthful spectacle.'],
    ['岳麓山·岳麓书院', 'Yuelu Mountain & Academy', ['人文', '自然'], 0, 4, 89, '📜', '千年学府与山水之间，惟楚有材的注脚。', 'A thousand-year academy at the mountain\'s foot.', '07:30-18:00', '地铁4号线阜埠河站', '岳麓书院创建于北宋开宝九年（976年），是中国四大书院中唯一延续办学至今的学府。', 'Founded in 976, the only great academy still teaching today.', '"惟楚有材，于斯为盛"的对联是湖南文脉的宣言，爱晚亭的秋枫是长沙人的周末日常。', '"Chu breeds talent" declares Hunan\'s scholarly pride; autumn maples frame leisure.'],
    ['太平老街', 'Taiping Old Street', ['古镇', '人文'], 0, 3, 86, '🏮', '青石板路与老字号，长沙夜生活的起点。', 'Flagstone lanes where Changsha\'s night begins.', '全天开放', '地铁2号线五一广场站', '保留着清代至民国街巷格局，贾谊故居坐落其中，是古城保留最完整的街巷之一。', 'Qing-era lanes around Jia Yi\'s former residence.', '臭豆腐、糖油粑粑、口味虾是这里的味觉名片，入夜灯牌齐亮是长沙"不夜城"的缩影。', 'Stinky tofu and sugar cakes under neon — the city that never sleeps, lane-sized.'],
  ],
  张家界: [
    ['张家界国家森林公园', 'Zhangjiajie National Forest Park', ['自然'], 225, 8, 95, '🌲', '阿凡达悬浮山的原型，三千奇峰八百秀水。', 'The real-world "floating mountains" of Avatar.', '07:00-18:00', '张家界西站乘武陵源专线', '中国第一个国家森林公园，1992 年列入世界自然遗产，石英砂岩峰林地貌举世罕见。', 'China\'s first forest park, UNESCO natural heritage in 1992.', '土家族山歌与摆手舞是非遗代表，袁家界的乾坤柱是《阿凡达》取景原型。', 'Tujia songs and hand-waving dance are heritage; Avatar\'s Hallelujah peaks stand here.'],
    ['天门山', 'Tianmen Mountain', ['自然'], 275, 6, 93, '🚡', '天门洞与玻璃栈道，一条索道穿云而上。', 'Heaven\'s Gate cave reached by a 7.4km cableway.', '08:00-16:00', '张家界市区索道站', '天门洞是世界海拔最高的天然穿山溶洞，索道全长 7455 米，是国内最长的高山客运索道。', 'Heaven\'s Gate is the world\'s highest natural arch through a mountain.', '翼装飞行世锦赛在此举办，盘山公路"通天大道"99 道弯，是极限运动的地标。', 'Wingsuit championships fly here; the 99-bend road is a driver\'s rite.'],
    ['金鞭溪', 'Golden Whip Stream', ['自然'], 0, 3, 88, '💧', '七公里溪水与猴子，森林公园最舒服的一段。', 'A 7km stream walk beneath sandstone pillars.', '07:00-18:00', '森林公园门票站步行进入', '全长约 7.5 公里，因流经金鞭岩得名，两岸奇峰夹峙，是张家界最经典的徒步线。', 'Named for the Golden Whip Rock it passes, the park\'s classic trail.', '溪边野生猕猴是"原住民"，土家族传说金鞭岩是秦始皇赶山填海的神鞭所化。', 'Wild macaques patrol the banks; legend ties the rock to Qin Shihuang\'s whip.'],
  ],
  广州: [
    ['广州塔', 'Canton Tower', ['人文'], 150, 2, 91, '🗼', '"小蛮腰"，中国第一高塔，塔顶俯瞰珠江夜色。', 'The "slim-waisted" tower over the Pearl River.', '09:30-22:30', '地铁3号线广州塔站', '高 600 米，塔身由 24 根钢柱扭转而成，细腰造型得名"小蛮腰"。', '600m tall, its 24 twisted steel columns form the famous waist.', '塔顶摩天轮与极速云霄是世界最高的同类设施，元宵与跨年灯光秀是广州人的仪式感。', 'The world\'s highest ferris wheel spins on top; festival light shows crown the year.'],
    ['永庆坊', 'Yongqingfang', ['古镇', '人文'], 0, 3, 87, '🏘️', '骑楼老街微改造的样本，西关大屋长出新生。', 'A restored arcade quarter of old Xiguan.', '全天开放', '地铁1号线长寿路站', '位于恩宁路，是广州保存最完整的骑楼街之一，保留了青砖、灰塑与趟栊门等西关元素。', 'On Enning Road, the city\'s best-preserved qilou street with Xiguan details.', '粤剧艺术博物馆与李小龙祖居在此，文创与咖啡让老西关有了年轻表情。', 'A Cantonese opera museum and Bruce Lee\'s ancestral home meet new cafés.'],
    ['陈家祠', 'Chen Clan Ancestral Hall', ['人文'], 10, 2, 86, '🏯', '岭南建筑装饰艺术集大成，屋脊上都是戏。', 'Lingnan craft at its peak — opera scenes on the rooflines.', '09:00-17:00', '地铁1号线陈家祠站', '建于清光绪十四年（1888年），广东七十二县陈姓合族祠，"七绝"装饰工艺俱全。', 'Built in 1888 for Chen clans across 72 counties, showing seven craft arts.', '屋脊陶塑戏文是岭南建筑巅峰之作，如今是广东民间工艺博物馆与研学热门地。', 'Roof figurines top Lingnan art; the hall is now a folk-craft museum.'],
  ],
  桂林: [
    ['漓江', 'Li River', ['自然'], 215, 5, 93, '🚣', '桂林山水甲天下，20 元人民币背景的实景。', 'The karst cruise printed on the 20-yuan note.', '09:00-10:30 发船', '磨盘山码头乘游船', '漓江是珠江水系支流，桂林至阳朔段 83 公里山水画廊，喀斯特峰丛世界自然遗产。', 'An 83km karst gallery from Guilin to Yangshuo, part of a World Heritage site.', '渔火与鸬鹚捕鱼是漓江延续千年的夜色，"刘三姐"的歌谣随江水流传。', 'Cormorant fishing lights the river as Liu Sanjie\'s folk songs drift by.'],
    ['阳朔西街', 'Yangshuo West Street', ['古镇', '人文'], 0, 3, 87, '🥂', '1400 余年历史的中西合璧老街。', 'A 1,400-year street with a global vibe.', '全天开放', '阳朔县城步行', '隋代建县时成街，因东西走向得名，是中国最早的"洋人街"之一。', 'Laid out in the Sui era, it became one of China\'s first "foreigner streets".', '啤酒鱼与桂花糕是街上的味道担当，晚上酒吧与民谣让老街夜色微醺。', 'Beer fish and osmanthus cakes by day; folk bars hum at night.'],
    ['象鼻山', 'Elephant Trunk Hill', ['自然', '人文'], 55, 1, 84, '🐘', '漓江与桃花江交汇处的桂林城徽。', 'The elephant-shaped emblem of Guilin.', '07:00-18:30', '桂林市区乘公交', '山形酷似饮水巨象，象鼻与象腿间水月洞通透，是亿万年喀斯特作用的杰作。', 'A karst hill shaped like an elephant drinking at the river confluence.', '"象山水月"是桂林古八景之一，水月洞中历代石刻记录着千年题咏。', 'Its "moon in the trunk" ranks among Guilin\'s eight classic views.'],
  ],
  三亚: [
    ['亚龙湾', 'Yalong Bay', ['自然'], 0, 4, 91, '🏖️', '号称"天下第一湾"的月牙形海湾。', 'A crescent bay billed as "first bay under heaven".', '全天开放', '三亚市区乘公交/打车', '亚龙湾沙滩绵延 7 千米，沙质细腻洁白，海水能见度可达 9 米，是国家级旅游度假区。', '7km of fine white sand with 9m underwater visibility.', '海边婚纱摄影与晚霞一样出名，本地人在湾边赶海拾贝是最日常的画面。', 'Wedding shoots and beachcombing share the sand at dusk.'],
    ['蜈支洲岛', 'Wuzhizhou Island', ['自然'], 144, 5, 90, '🤿', '中国的马尔代夫，潜水与水上项目大本营。', 'Diving and water-sports base camp.', '08:00-17:30', '后海码头上船', '岛形似蝴蝶，周边海域珊瑚种类丰富，是中国首个海洋牧场示范区。', 'Butterfly-shaped island ringed by coral, a pioneer marine ranch.', '情人桥、观日岩与妈祖庙同岛共处，疍家渔民的海上生活是这里的旧日底色。', 'Lovers\' Bridge and a Mazu temple recall the Tanka fishermen\'s past.'],
    ['南山文化旅游区', 'Nanshan Cultural Tourism Zone', ['人文'], 129, 4, 88, '🙏', '108 米海上观音，南山与南海的佛国气象。', 'A 108m sea-facing Guanyin statue.', '08:00-17:30', '三亚市区乘公交16路', '海上观音圣像一体三面，高 108 米，2005 年建成开光。', 'The tripartite Guanyin statue opened in 2005.', '南山素斋与长寿谷的"福寿文化"相映，是海南人祈愿与家庭游的经典选择。', 'Vegetarian feasts and longevity lore make it a family pilgrimage.'],
  ],
  重庆: [
    ['洪崖洞', 'Hongya Cave', ['人文', '古镇'], 0, 2, 93, '🏮', '现实版千与千寻，夜景灯光亮起梦幻拉满。', 'A real-life Spirited Away nightscape.', '全天（商铺10:00-22:00）', '轨道2号线临江门站', '依山而建的吊脚楼群共 11 层，是重庆吊脚楼建筑的集大成者。', 'Eleven stacked floors of stilted architecture on the cliff.', '千厮门大桥上是最佳机位，嘉陵江的江风与层叠灯光让山城的魔幻有了具体形状。', 'Best viewed from Qiansimen Bridge, where river wind meets stacked lights.'],
    ['磁器口古镇', 'Ciqikou Ancient Town', ['古镇', '人文'], 0, 3, 88, '🏘️', '千年古镇，一条街吃遍山城小吃。', 'A millennium-old town of street snacks.', '全天开放', '轨道1号线磁器口站', '始建于宋代，明清时是嘉陵江边重要的水陆码头，"白日千人拱手，入夜万盏明灯"。', 'A Song-era wharf — "a thousand bows by day, ten thousand lamps by night".', '陈麻花、酸辣粉与毛血旺是味道代表，老茶馆的川剧坐唱是重庆市井的缩影。', 'Fried dough twists and Sichuan opera teahouses keep the old town humming.'],
    ['长江索道', 'Yangtze River Cableway', ['人文', '自然'], 30, 1, 87, '🚠', '横跨长江的空中巴士，四分钟看尽两岸。', 'The "aerial bus" across the Yangtze.', '07:30-22:30', '轨道1号线小什字站', '1987 年建成，全长 1166 米，曾是长江上唯一的过江索道。', 'Opened in 1987 as the river\'s only cable crossing.', '从过江工具变为旅游体验，承载几代重庆人的过江记忆，建议买往返票。', 'From commute to sightseeing, it carries generations of river memories.'],
  ],
  成都: [
    ['大熊猫繁育研究基地', 'Chengdu Panda Base', ['自然'], 55, 3, 95, '🐼', '来看滚滚吃播，早上的熊猫最活跃。', 'Panda brunch hour is peak cuteness.', '07:30-18:00', '地铁3号线熊猫大道站', '始建于 1987 年，是全球最大的大熊猫迁地保护与繁育基地。', 'Founded in 1987, the world\'s leading panda breeding sanctuary.', '"熊猫幼儿园"直播曾吸引全球观众，清晨是熊猫最活跃的时间，游客要趁早。', 'Its cub-cam went global; arrive early for the morning munchies.'],
    ['宽窄巷子', 'Kuanzhai Alleys', ['古镇', '人文'], 0, 2, 89, '🍜', '老成都的生活样本，盖碗茶与三大炮。', 'Old Chengdu life in three laneways.', '全天开放', '地铁4号线宽窄巷子站', '由宽巷子、窄巷子、井巷子组成，是清代满城遗留的街坊格局。', 'Three lanes left from the Qing "Manchu city" grid.', '盖碗茶、掏耳朵与川剧变脸是日常，老成都人坐在竹椅上喝一下午茶。', 'Tea bowls, ear-cleaning and face-changing opera fill bamboo-chair afternoons.'],
    ['武侯祠', 'Wuhou Shrine', ['人文', '红色文旅'], 50, 3, 87, '📜', '三国圣地，中国唯一的君臣合祀祠庙。', 'The one shrine where lord and minister share an altar.', '08:00-18:00', '地铁3号线高升桥站', '始建于西晋，是全国影响最大的三国遗迹博物馆，诸葛亮与刘备同祀于此。', 'Western Jin origins; Liu Bei and Zhuge Liang worshipped together.', '"攻心为上"的三国智慧与"鞠躬尽瘁"的精神，是这里研学教育的核心内容。', 'Zhuge Liang\'s statecraft and loyalty anchor its study programs.'],
  ],
  贵阳: [
    ['青岩古镇', 'Qingyan Ancient Town', ['古镇', '人文'], 60, 3, 85, '🧱', '明代军事古镇，石板巷与状元府。', 'A Ming fortress town of stone lanes.', '08:00-18:00', '贵阳花溪区乘车', '明洪武年间设青岩堡屯兵，是贵州四大古镇之一，城墙顺山势起伏。', 'Established in 1382 as a garrison, its walls follow the ridgeline.', '青岩出过云贵第一位文状元赵以炯，状元蹄与玫瑰糖是镇上的味道招牌。', 'Home of Yunnan-Guizhou\'s first top scholar; braised pork and rose candy rule the streets.'],
    ['黔灵山公园', 'Qianling Mountain Park', ['自然'], 5, 3, 83, '🐒', '城中喀斯特公园，野生猕猴满山。', 'A karst park full of wild macaques downtown.', '06:00-21:00', '地铁1号线八鸽岩站', '始建于 1957 年，因"黔南第一山"得名，弘福寺立于山腰。', 'Opened in 1957 around Hongfu Temple on "the first mountain of Guizhou".', '贵阳人上山打水、遛鸟、看猴是几十年的日常，猕猴拦路"讨食"是全国知名的名场面。', 'Water drawers, bird keepers and snack-seeking macaques share the paths daily.'],
    ['甲秀楼', 'Jiaxiu Tower', ['人文'], 0, 1, 80, '🌉', '南明河上四百年楼阁，贵阳的城市原点。', 'A 400-year pavilion on the Nanming River.', '09:00-18:00', '贵阳市区步行', '始建于明万历二十六年（1598年），取"科甲挺秀"之意，三层楼阁立于鳌矶石上。', 'Built in 1598 atop Aoji Rock, wishing "scholarly excellence" on the city.', '夜晚灯亮倒映河面，是贵阳人心里的城市封面，浮玉桥连接两岸的九孔石拱是旧八景之一。', 'Night reflections make the city\'s postcard; the nine-arch bridge is an old wonder.'],
  ],
  大理: [
    ['洱海', 'Erhai Lake', ['自然'], 0, 4, 93, '🚲', '环海骑行，风花雪月，苍山洱海治愈一切。', 'Cycling a highland lake under Cangshan\'s snow.', '全天开放', '大理古城租车环海', '云南第二大淡水湖，因形似人耳得名，与苍山构成"苍山雪、洱海月"。', 'An ear-shaped lake beneath the Cangshan nineteen peaks.', '白族世代环海而居，沿岸有本主信仰与"绕三灵"习俗，环海公路随手是风景。', 'Bai villages ring the lake with patron-god temples and lakeside vistas.'],
    ['喜洲古镇', 'Xizhou Ancient Town', ['古镇', '人文'], 0, 3, 88, '🌾', '稻田与白族大院，下午最适合发呆。', 'Rice paddies and Bai courtyard mansions.', '全天开放', '大理古城乘公交或骑行', '白族聚居的千年古镇，保存着明代至民国的大量白族民居建筑群。', 'A millennium of Bai mansions from Ming to Republican times.', '喜洲破酥粑粑是名小吃，每年农历六月的火把节，白族人举火把绕田祈丰年。', 'Flaky baba flatbread and the torch festival\'s field-circling flames mark the year.'],
    ['崇圣寺三塔', 'Three Pagodas of Chongsheng Temple', ['人文'], 75, 3, 85, '🗼', '大理的地标，三塔倒影里有一座城的信仰。', 'Three pagodas, one city\'s faith.', '08:00-18:00', '大理古城乘公交', '主塔千寻塔建于南诏国时期，两小塔建于大理国时期，是云南现存最古老的建筑之一。', 'Qianxun Pagoda dates to the Nanzhao kingdom, flanked by two Dali-era towers.', '崇圣寺曾是大理国皇家寺院，九位大理国王在此出家，三塔历经千年地震而不倒。', 'Nine Dali kings became monks here; the towers outstood a thousand years of quakes.'],
  ],
  丽江: [
    ['丽江古城', 'Lijiang Old Town', ['古镇', '人文'], 50, 4, 92, '🏮', '小桥流水的纳西古城，四方街的夜比白天热闹。', 'Naxi canals and the buzzing Sifang Square.', '全天开放', '丽江站乘公交18路', '始建于宋末元初，1997 年列入世界文化遗产，是中国以整座古城入选的仅有两处之一。', 'UNESCO-listed in 1997 — one of only two whole ancient towns on the list.', '纳西东巴文化是古城灵魂，东巴文是世界上唯一活着的象形文字。', 'Dongba script — the world\'s last living pictographic writing — lives here.'],
    ['玉龙雪山', 'Jade Dragon Snow Mountain', ['自然'], 100, 6, 93, '🏔️', '纳西人的神山，4680 米冰川公园。', 'The Naxi sacred peak with a glacier park at 4,680m.', '07:30-16:00', '丽江古城乘景区直通车', '北半球纬度最低的现代海洋性冰川，主峰扇子陡海拔 5596 米。', 'The lowest-latitude maritime glacier in the northern hemisphere.', '纳西传说中玉龙雪山是保护神"三多"的化身，每年农历二月初八的"三多节"最隆重。', 'Guardian god Sanduo is said to embody the mountain, honored each February.'],
    ['束河古镇', 'Shuhe Ancient Town', ['古镇'], 0, 3, 86, '🛶', '比大研更安静的古镇，青龙桥下水声长。', 'The quieter twin of Lijiang old town.', '全天开放', '丽江古城乘公交11路', '茶马古道上的重要驿站，1997 年与丽江古城一同列入世界文化遗产。', 'A Tea Horse Road station, UNESCO-listed with Lijiang in 1997.', '束河的皮匠手艺曾是茶马古道的重要支撑，"一根锥子走天下"的说法流传至今。', 'Leather craft once carried traders along the whole ancient road.'],
  ],
  拉萨: [
    ['布达拉宫', 'Potala Palace', ['人文'], 200, 3, 96, '🏔️', '世界最高的宫殿，藏传佛教圣殿。', 'The world\'s highest palace, a Buddhist sanctum.', '09:00-16:00（旺季预约）', '公交至药王山站', '始建于公元 7 世纪松赞干布时期，17 世纪五世达赖喇嘛重建后成为历代达赖喇嘛冬宫。', 'Founded under Songtsen Gampo in the 7th century, rebuilt in the 17th.', '宫内存放历代达赖喇嘛灵塔与大量经卷，红白宫墙是拉萨的天际线，1994 年列入世界遗产。', 'Its red-white mass defines the skyline; UNESCO-listed in 1994 with priceless stupas.'],
    ['大昭寺', 'Jokhang Temple', ['人文'], 85, 2, 92, '🛕', '藏族信仰的中心，觉沃佛前长明酥油灯。', 'The spiritual heart of Tibet, lit by butter lamps.', '08:30-17:30', '公交至藏医院路站', '始建于 7 世纪，寺内供奉文成公主入藏带来的释迦牟尼十二岁等身像。', 'A 7th-century temple housing the statue brought by Princess Wencheng.', '朝圣者磕长头而来的终点，藏语"觉康"意为佛堂，寺前石板被信众磨得发亮。', 'Pilgrims end their prostrating journeys here, polishing the stone threshold.'],
    ['八廓街', 'Barkhor Street', ['人文', '古镇'], 0, 2, 88, '🛍️', '转经道环绕的老城，酥油与甜茶的味道。', 'The pilgrim circuit of old Lhasa.', '全天开放', '大昭寺外环形街道', '环绕大昭寺的千年转经道，是拉萨古城的中心与商业原点。', 'A thousand-year kora circuit encircling Jokhang Temple.', '甜茶馆文化在此兴盛，转经筒、藏面与甜茶构成拉萨人的日常节奏。', 'Sweet-tea houses set the city\'s rhythm between prayer wheels and noodles.'],
  ],
  西安: [
    ['兵马俑', 'Terracotta Army', ['人文'], 120, 4, 97, '🗿', '世界第八大奇迹，一号坑军阵震撼到失语。', 'The eighth wonder of the world.', '08:30-18:00', '地铁9号线转游5路公交', '1974 年当地农民打井时发现，是秦始皇陵的陪葬坑，三个坑共出土陶俑 8000 余件。', 'Discovered by well-diggers in 1974; 8,000 figures guard Qin Shihuang\'s tomb.', '每个陶俑面容各异，铜车马铸造工艺被誉为"青铜之冠"。', 'Every face differs; the bronze chariots crown ancient metallurgy.'],
    ['大唐不夜城', 'Great Tang All Day Mall', ['人文', '古镇'], 0, 3, 94, '🏮', '盛唐灯光夜景，不倒翁小姐姐与街头演艺。', 'Tang-themed nights of lights and street shows.', '全天（演艺19:00-22:00）', '地铁3/4号线大雁塔站', '以大雁塔为轴心的步行街，全长 1500 米，再现唐代里坊格局。', 'A 1.5km promenade aligned on the Wild Goose Pagoda.', '唐风演艺与灯光装置让"盛唐"可触，汉服体验与唐食市集是西安夜经济的核心。', 'Hanfu rentals and Tang snacks power the night economy.'],
    ['西安城墙', 'Xi\'an City Wall', ['人文'], 54, 3, 92, '🧱', '中国现存最完整的古城墙，骑行一圈 13.7 公里。', 'Ride 13.7km atop the best-kept city wall in China.', '08:00-22:00', '地铁2号线永宁门站', '明洪武年间在唐皇城基础上扩建，周长 13.74 公里，是规模最大、保存最完整的古代城垣。', 'Ming-built on Tang foundations, 13.74km around.', '城墙上可租自行车环城骑行，元宵城墙灯会已举办三十余届。', 'Bike rentals on top; lantern fairs have lit it for 30-plus years.'],
  ],
  延安: [
    ['枣园革命旧址', 'Zaoyuan Revolutionary Site', ['红色文旅'], 0, 2, 85, '🔴', '中共中央书记处 1943-1947 年驻地。', 'CCP Secretariat headquarters, 1943-47.', '08:00-18:00', '延安市区乘公交', '毛泽东、周恩来等在此居住期间，召开了延安文艺座谈会前的系列筹备工作。', 'Where Mao and Zhou worked through the Yan\'an decade\'s final years.', '窑洞里的旧桌椅与纺车记录着"自己动手、丰衣足食"的大生产运动岁月。', 'Cave desks and spinning wheels recall the "produce for ourselves" campaign.'],
    ['宝塔山', 'Baota Mountain', ['红色文旅', '人文'], 60, 2, 87, '🗼', '延安精神地标，延河桥畔的经典剪影。', 'The pagoda silhouette of Yan\'an spirit.', '06:30-19:00', '延安市区步行可达', '始建于唐代，现存砖塔为明代重建，是革命圣地延安的标志与象征。', 'A Tang-founded pagoda rebuilt in Ming times, symbol of the revolutionary base.', '"几回回梦里回延安"的诗句让它成为几代人的精神图腾，夜晚灯光秀讲述延安往事。', '"Return to Yan\'an in dreams" — a generational icon now lit by night shows.'],
    ['杨家岭', 'Yangjialing', ['红色文旅'], 0, 2, 84, '🚩', '中共七大会址，中央大礼堂里的历史现场。', 'Site of the Seventh Party Congress hall.', '08:00-18:00', '延安市区乘公交', '1938-1947 年中共中央驻地，中央大礼堂见证了党的七大召开。', 'The CCP\'s home 1938-47, where the Seventh Congress convened.', '毛泽东在此发表《论联合政府》，窑洞群与会议旧址保存完好。', 'Cave offices and halls keep the era\'s meetings intact.'],
  ],
  敦煌: [
    ['莫高窟', 'Mogao Grottoes', ['人文'], 238, 4, 95, '🎨', '千佛洞的飞天与经卷，丝绸之路上的人类艺术宝库。', 'A millennium of murals on the Silk Road.', '08:00-18:00（预约制）', '敦煌市区乘专线车', '始凿于公元 366 年，历经十六国至元代千年营造，现存洞窟 735 个、壁画 4.5 万平方米。', 'Begun in 366 CE; 735 caves and 45,000 sqm of murals followed.', '1900 年藏经洞的发现催生"敦煌学"，飞天的衣袂与藻井图案是世界美术史的奇迹。', 'The 1900 library cave founded Dunhuang studies; its flying apsaras stun art history.'],
    ['鸣沙山·月牙泉', 'Mingsha Dunes & Crescent Lake', ['自然'], 110, 4, 93, '🐪', '沙水共生的沙漠奇观，驼铃与滑沙齐鸣。', 'A spring held in the embrace of singing dunes.', '05:30-21:00', '敦煌市区乘公交3路', '鸣沙山沙动成响，月牙泉处于沙山环抱之中千年不涸，是"敦煌八景"之一。', 'Singing sands surround a crescent spring that has never dried.', '当地人称月牙泉为"沙漠第一泉"，农历四月八的庙会延续数百年，骆驼队是标配体验。', 'A centuries-old temple fair and camel trains keep the dunes lively.'],
    ['玉门关', 'Yumen Pass', ['人文', '红色文旅'], 40, 2, 82, '🏯', '"春风不度玉门关"，汉长城西端的孤城。', 'The Han frontier pass of Tang poetry.', '08:00-18:00', '敦煌市区包车前往', '汉武帝时期设置，是汉代丝绸之路北道的咽喉，现存小方盘城遗址。', 'Established under Emperor Wu of Han as the northern Silk Road\'s gate.', '"羌笛何须怨杨柳，春风不度玉门关"让这座孤城成为中国人边塞想象的坐标。', 'Tang frontier poetry made these ruins a national symbol.'],
  ],
  西宁: [
    ['塔尔寺', 'Kumbum Monastery (Taer Temple)', ['人文'], 70, 3, 90, '🕋', '宗喀巴大师诞生地，酥油花、壁画、堆绣"三绝"。', 'Birthplace of Tsongkhapa, famed for butter-sculpture art.', '07:30-18:00', '西宁市区乘公交90路', '始建于明洪武年间，是藏传佛教格鲁派六大寺院之一，"三绝"工艺是国家级非遗。', 'Founded in the Ming era among Gelug\'s six great monasteries.', '每年农历正月十五的酥油花展吸引数十万信众，辩经声与佛乐回荡高原。', 'Lantern-day butter sculptures draw vast crowds to the highland halls.'],
    ['东关清真大寺', 'Dongguan Grand Mosque', ['人文'], 0, 1, 82, '🕌', '西北四大清真寺之一，汉回建筑风格的融合。', 'One of the northwest\'s four great mosques.', '08:00-18:00（礼拜时间谢绝参观）', '西宁市区步行可达', '始建于明洪武年间，融合中国传统建筑与伊斯兰风格，可容万人礼拜。', 'Ming-era, blending Han and Islamic architecture for 10,000 worshippers.', '主麻日的邦克声与河湟多民族街区共存，是西宁多元文化的日常注脚。', 'Friday calls to prayer echo through a multi-ethnic neighborhood.'],
    ['青藏高原野生动物园', 'Qinghai-Tibet Plateau Wildlife Park', ['自然'], 50, 3, 84, '🐆', '雪豹与兔狲的家乡，高原动物明星园。', 'Snow leopards and celebrity Pallas\'s cats.', '09:00-17:00', '公交至动物园站', '海拔 2300 米的高原动物园，饲养雪豹、兔狲、荒漠猫等高原特有物种。', 'A plateau zoo at 2,300m dedicated to alpine species.', '网红兔狲"狲思尚"让这里成为年轻人的云吸猫圣地，也是高原物种保护研究的基地。', 'Its viral Pallas\'s cats made it a "cloud cat" shrine and research base.'],
  ],
  银川: [
    ['西夏陵', 'Western Xia Imperial Tombs', ['人文'], 75, 3, 85, '🏜️', '"东方金字塔"，党项王朝的陵墓群。', 'The "pyramids of the East" — Tangut royal tombs.', '08:00-18:00', '银川市区乘公交', '西夏王朝的皇家陵寝，现存帝陵 9 座、陪葬墓 250 余座，贺兰山下绵延数十里。', 'Nine imperial tombs and 250 satellite graves stretch along Helan Mountain.', '西夏文至今未被完全破译，陵区的夯土巨冢在夕阳下被称为"最孤独的风景"。', 'Undeciphered Tangut script and lonely earthen pyramids glow at dusk.'],
    ['镇北堡西部影城', 'Zhenbeipu Western Film Studio', ['人文'], 80, 3, 87, '🎬', '《大话西游》取景地，在明城堡里当一天紫霞。', 'Where "A Chinese Odyssey" was filmed.', '08:00-18:00', '银川市区乘公交', '由明清边防城堡改造，张贤亮创办，是中国西部题材电影的重要拍摄基地。', 'Converted from Ming border forts by writer Zhang Xianliang.', '《红高粱》《大话西游》的城墙与城门原样保留，游客可以换装当一天"至尊宝"。', 'Sets from Red Sorghum and A Chinese Odyssey invite costume cosplay.'],
    ['贺兰山岩画', 'Helan Mountain Rock Art', ['人文'], 60, 2, 83, '🖌️', '史前先民的岩刻画廊，太阳神的故乡。', 'Prehistoric petroglyphs of the sun god.', '08:00-18:00', '银川市区乘车', '记录了远古游牧民族 3000-10000 年前的生活场景，是全国重点文物保护单位。', 'Ancient herders carved life scenes here 3,000-10,000 years ago.', '"太阳神"岩画是镇馆之宝，山下的岩羊与人近距离相处，是贺兰山的活名片。', 'The sun-god figure is iconic; blue sheep graze within camera range.'],
  ],
  乌鲁木齐: [
    ['新疆国际大巴扎', 'International Grand Bazaar', ['人文', '古镇'], 0, 3, 89, '🕌', '世界规模最大的巴扎，歌舞、干果与烤香齐飞。', 'The world\'s largest bazaar of song and spice.', '10:00-22:00', '地铁1号线二道桥站', '2003 年落成，集伊斯兰建筑、商贸与民俗于一体，是"新疆之窗"。', 'Opened in 2003 as the "window of Xinjiang" in Islamic style.', '八十米观光塔与一天一场的歌舞表演延续丝路巴扎传统，无花果干与烤包子是标配。', 'Its 80m tower and daily dance shows carry Silk Road bazaar customs.'],
    ['天山天池', 'Heavenly Lake of Tianshan', ['自然'], 155, 5, 91, '🏔️', '雪峰倒映的"西王母瑶池"。', 'The "Jade Pool" of Queen Mother legend.', '09:00-19:00', '乌鲁木齐乘车约 1.5 小时', '高山堰塞湖，海拔 1910 米，2007 年列入世界自然遗产"新疆天山"范围。', 'A 1,910m landslide lake within the UNESCO Xinjiang Tianshan site.', '传说中的西王母宴请周穆王之地，哈萨克牧民的毡房与马队环湖而居。', 'Kazakh yurts and horsemen circle the lake of Queen Mother legend.'],
    ['红山公园', 'Hongshan Park', ['自然', '人文'], 0, 2, 80, '🌄', '乌鲁木齐的城市地标，登高看雪山与城市同框。', 'The city\'s viewpoint hill.', '07:00-22:00', '公交至红山公园站', '因山体呈赭红色得名，镇龙宝塔立于山巅已有两百余年。', 'Named for its red rock, crowned by a 200-year-old pagoda.', '乌鲁木齐人晨练与拍日落的固定去处，山顶可同框博格达雪峰与城市天际线。', 'Sunset here frames snow peaks against the skyline.'],
  ],
  台北: [
    ['台北故宫博物院', 'National Palace Museum', ['人文'], 350, 4, 90, '🏛️', '翠玉白菜与毛公鼎，中华文物珍藏之大成。', 'Jade cabbage and bronze classics of Chinese art.', '08:30-18:30（周一部分闭馆）', '捷运士林站转公交', '馆藏近 70 万件文物，承袭自宋代以来的皇家收藏脉络。', 'Nearly 700,000 works trace the imperial collecting tradition.', '镇馆的翠玉白菜与肉形石常年排队，书画轮展让"故宫三宝"常看常新。', 'Queues form for the cabbage jade; rotating exhibitions refresh the classics.'],
    ['士林夜市', 'Shilin Night Market', ['美食', '人文'], 0, 2, 88, '🍢', '台湾小吃大本营，蚵仔煎与鸡排的深夜江湖。', 'Oyster omelets and giant cutlets after dark.', '16:00-次日01:00', '捷运剑潭站', '台北最大的夜市，自 1909 年发展至今，分为室内美食街与露天街区。', 'The city\'s largest market, growing since 1909.', '夜市文化是台湾的平民美食信仰，"逛夜市"是本地人与游客共同的深夜仪式。', 'Night-market hopping is the island\'s shared midnight ritual.'],
    ['北投温泉', 'Beitou Hot Springs', ['自然'], 0, 3, 82, '♨️', '百年温泉乡，地热谷的白烟与日式汤屋。', 'A century-old hot-spring quarter.', '全天（汤屋10:00-22:00）', '捷运北投站', '日据时期发展的温泉乡，北投石是世界唯一以台湾地名命名的矿石。', 'A Japanese-era spa town; hokutolite is named after it.', '温泉博物馆与图书馆同享绿荫，泡汤文化融合了日式汤屋与本地人情。', 'The spring museum and public baths blend Japanese and local traditions.'],
  ],
  香港: [
    ['维多利亚港', 'Victoria Harbour', ['人文', '自然'], 0, 2, 92, '🌆', '世界三大夜景之一，天星小轮与幻彩咏香江。', 'One of the world\'s great harbours after dark.', '全天（灯光秀20:00）', '港铁尖沙咀站', '尖沙咀与中环之间的天然良港，"幻彩咏香江"是全球最大规模灯光音乐汇演之一。', 'A natural harbour hosting the Symphony of Lights show.', '天星小轮百年来往返两岸，是香港人通勤与游客夜游的共同记忆。', 'The Star Ferry has crossed for a century, commuters and tourists alike.'],
    ['太平山顶', 'Victoria Peak', ['自然'], 148, 3, 90, '🚋', '山顶缆车百年爬坡，俯瞰香港岛天际线。', 'Ride the 1888 funicular to the skyline view.', '07:00-24:00', '中环乘山顶缆车', '香港岛最高点，山顶缆车 1888 年通车，是世界上最陡的缆索铁路之一。', 'The Peak Tram, opened 1888, climbs one of the world\'s steepest rails.', '凌霄阁观景台的"一线天"机位最抢手，港岛夜景被称为"东方之珠的钻石幕布"。', 'Sky Terrace 428 frames the "Pearl of the Orient" after dusk.'],
    ['天坛大佛', 'Tian Tan Buddha', ['人文'], 0, 3, 85, '🙏', '大屿山上的青铜坐佛，宝莲禅寺相依。', 'A giant bronze Buddha atop Lantau Island.', '10:00-17:30', '东涌站转昂坪360缆车', '1993 年开光，高 34 米，是世界最大的户外青铜坐佛之一。', 'Enthroned in 1993 at 34m — among the world\'s largest seated bronze Buddhas.', '昂坪缆车与心经简林构成"禅意之旅"，斋堂的素面是登山大屿山的固定彩蛋。', 'The Ngong Ping cable car and vegetarian noodles complete the zen day.'],
  ],
  澳门: [
    ['大三巴牌坊', 'Ruins of St. Paul\'s', ['人文'], 0, 1, 90, '⛪', '圣保禄教堂前壁，澳门的世界遗产地标。', 'The stone façade of Macao\'s World Heritage core.', '全天（地下室09:00-18:00）', '公交至新马路站', '圣保禄教堂 1602 年建成，1835 年毁于大火后仅存前壁，2005 年列入世界文化遗产。', 'The 1602 church burned in 1835, leaving its granite façade, UNESCO-listed in 2005.', '牌坊上的中西浮雕混搭是澳门 400 年中西交融的缩影，成为城市的精神图腾。', 'Its mixed carvings embody four centuries of East-meets-West.'],
    ['妈阁庙', 'A-Ma Temple', ['人文'], 0, 1, 84, '⛩️', '澳门名字由来的庙宇，妈祖信仰的南方重地。', 'The temple that named Macao.', '08:00-18:00', '公交至妈阁庙站', '始建于明弘治元年（1488年），葡萄牙人登陆问地名，误将"妈阁"记为 Macau。', 'Built in 1488; Portuguese sailors misheard "A-Ma Gau" as "Macau".', '每年天后诞辰的香火最旺，庙后摩崖石刻与帆船石记录着渔港时代的澳门。', 'Mazu festival day fills the temple, recalling Macao\'s fishing-port era.'],
    ['官也街', 'Rua do Cunha', ['美食', '古镇'], 0, 2, 86, '🥟', '氹仔手信美食街，猪扒包与葡式蛋挞。', 'Pork buns and Portuguese egg tarts on Taipa.', '全天（店铺10:00-21:00）', '氹仔旧城区步行', '氹仔旧城区的百年短街，汇聚澳门最有名的手信与老字号食府。', 'A century-old lane of heritage food shops.', '葡式蛋挞的酥皮之争与猪扒包的"澳式下午茶"是这条街最甜蜜的江湖。', 'Egg-tart rivalries and pork-chop buns rule the afternoon tea scene.'],
  ],
};

// ============ 三、城市美食 / 商场 / 酒店（模板生成，双语名称） ============
type BizRow = [string, string, string, number, number, string, string, string, string[]];

/** 美食精选（每城 5 条：本地招牌 + 小吃街 + 夜市 + 甜品 + 伴手礼） */
const FOOD_TPL: Array<(c: CitySeed, i: number) => BizRow> = [
  (c) => [`${c.city}老字号总店`, `Time-honored Restaurant of ${c.cityEn}`, '地方菜', 72, 4.7, '🍲', `${c.city}开了几十年的本地馆子，招牌菜是老饕心中的标准答案。`, `${c.city}市老城区核心街区`, ['本地人常去', '老字号']],
  (c) => [`${c.keywords[0]}风味小吃街`, `${c.cityEn} Signature Snack Street`, '小吃快餐', 35, 4.5, '🍢', `一条街吃遍${c.city}小吃，人均三四十吃到扶墙出。`, `${c.city}市${c.keywords[0]}周边`, ['学生党友好', '夜市']],
  (c) => [`${c.city}夜市·烟火集`, `${c.cityEn} Night Market`, '夜市排档', 55, 4.6, '🌙', `本地人的深夜食堂，烧烤、糖水与啤酒。`, `${c.city}市夜市街`, ['深夜营业', '烟火气']],
  (c) => [`手作甜品研究所（${c.city}店）`, `${c.cityEn} Dessert Lab`, '甜品饮品', 32, 4.6, '🍧', '年轻人扎堆的甜品店，季节限定、出片率极高。', `${c.city}市文创街区`, ['拍照出片', '适合下午茶']],
  (c) => [`非遗手作糕点铺（${c.city}）`, `${c.cityEn} Heritage Pastry Shop`, '伴手礼', 45, 4.7, '🥮', `${c.city}传统糕点手作，礼盒适合当伴手礼。`, `${c.city}市老街`, ['非遗手艺', '伴手礼']],
];

/** 商场精选（每城 3 条） */
const MALL_TPL: Array<(c: CitySeed) => BizRow> = [
  (c) => [`${c.city}万象城`, `${c.cityEn} MixC Mall`, '综合购物中心', 0, 4.7, '🛍️', '一站式购物中心，餐饮、影院、快时尚齐全。', `${c.city}市核心商圈`, ['地铁直达', '餐饮丰富']],
  (c) => [`${c.city}潮流街区`, `${c.cityEn} Trendy Block`, '潮流街区', 0, 4.6, '🛹', '由老厂房或老街改造，集合买手店、咖啡与展览。', `${c.city}市文创园`, ['街头文化', '出片地']],
  (c) => [`${c.city}老街文创市集`, `${c.cityEn} Heritage Craft Market`, '文创市集', 0, 4.5, '🧧', '手作、非遗与原创设计的周末集市。', `${c.city}市历史街区`, ['周末限定', '手作']],
];

/** 酒店精选（每城 3 条） */
const HOTEL_TPL: Array<(c: CitySeed) => BizRow> = [
  (c) => [`${c.city}老城青旅·背包驿站`, `${c.cityEn} Backpacker Hostel`, '青年旅舍', 65, 4.6, '🎒', '床位 60 元上下，公共区域常有旅行者分享路线。', `${c.city}市老城区`, ['床位性价比', '旅行社交']],
  (c) => [`${c.city}设计感民宿`, `${c.cityEn} Designer Guesthouse`, '精品民宿', 320, 4.7, '🏡', '设计师改造的老宅或小院，有特色、适合拍照。', `${c.city}市古城/景区周边`, ['有设计感', '含早餐']],
  (c) => [`连锁快捷酒店（${c.city}市中心店）`, `${c.cityEn} Budget Chain Hotel`, '经济连锁', 199, 4.4, '🏨', '标准化连锁，多在地铁沿线，干净稳定。', `${c.city}市中心/地铁站旁`, ['交通便利', '干净稳定']],
];

/** 生成某城市的美食 / 商场 / 酒店 */
export function buildBizItems(seed: CitySeed, index: number): {
  foods: CityItem[];
  malls: CityItem[];
  hotels: CityItem[];
} {
  const make = (rows: BizRow[], prefix: string): CityItem[] =>
    rows.map((r, i) => ({
      id: `${prefix}-${seed.city}-${i}`,
      name: r[0],
      nameEn: r[1],
      city: seed.city,
      province: seed.province,
      category: r[2],
      price: r[3],
      rating: r[4],
      emoji: r[5],
      desc: r[6],
      address: r[7],
      tags: r[8],
      openTime: prefix === 'hotel' ? '24 小时前台' : '10:00-22:00',
      gradient: grad(index + i),
      cover: img(`${prefix}-${seed.city}-${i}`),
    }));

  return {
    foods: make(FOOD_TPL.map((f, i) => f(seed, i)), 'food'),
    malls: make(MALL_TPL.map((m) => m(seed)), 'mall'),
    hotels: make(HOTEL_TPL.map((h) => h(seed)), 'hotel'),
  };
}

export const cityBiz = CITY_SEEDS.map((seed, i) => ({ seed, ...buildBizItems(seed, i) }));

export const allFoods: CityItem[] = cityBiz.flatMap((b) => b.foods);
export const allMalls: CityItem[] = cityBiz.flatMap((b) => b.malls);
export const allHotels: CityItem[] = cityBiz.flatMap((b) => b.hotels);

export const foodsByCity = (city: string) => allFoods.filter((f) => f.city === city);
export const mallsByCity = (city: string) => allMalls.filter((f) => f.city === city);
export const hotelsByCity = (city: string) => allHotels.filter((f) => f.city === city);

export { img as mockImage, grad as mockGradient };
