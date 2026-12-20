import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** 支持的语言（预留扩展：新增语种只需在 LANGS 与 DICT 中追加一列） */
export type Lang = 'zh' | 'en';
export const LANGS: { id: Lang; label: string }[] = [
  { id: 'zh', label: '中文' },
  { id: 'en', label: 'English' },
];

/** 词条表：key -> [中文, English]，与 LANGS 顺序一一对应 */
const DICT = {
  // ---------- 通用 ----------
  'common.confirm': ['保存', 'Save'],
  'common.cancel': ['取消', 'Cancel'],
  'common.close': ['关闭', 'Close'],
  'common.skip': ['跳过', 'Skip'],
  'common.search': ['搜索', 'Search'],
  'common.loading': ['加载中…', 'Loading…'],
  'common.back': ['返回', 'Back'],
  'common.viewAll': ['查看全部', 'View All'],
  'common.empty': ['空空如也~', 'Nothing here yet~'],
  'common.free': ['免费', 'Free'],
  'common.priceUnit': ['¥', '¥'],
  'common.hours': ['小时', 'h'],
  'common.like': ['点赞', 'Like'],
  'common.favorite': ['收藏', 'Favorite'],

  // ---------- 开场 ----------
  'intro.tip': ['向下拉动绳子，开启旅程', 'Pull the rope down to start your journey'],
  'intro.enter': ['启程', 'Start Journey'],
  'intro.slogan': ['全国自由行攻略 · 查景点 · 看游记 · 排行程 · 集打卡', 'Nationwide travel guide · Spots · Stories · Trips · Check-ins'],
  'intro.hintDesktop': ['按住木牌向下拖动，拉动绳子开启旅途', 'Press the sign and drag down to pull the rope'],
  'intro.hintTouch': ['按住木牌向下滑动，拉动绳子开启旅途', 'Touch the sign and slide down to pull the rope'],
  'intro.globe': ['正在生成地球…', 'Forming the globe…'],
  'intro.finding': ['正在寻找中国…', 'Locating China…'],
  'intro.unfold': ['正在展开地图…', 'Unfolding the map…'],
  'intro.here': ['这里是你要去的地方 ✦', 'Here is where you want to go ✦'],

  // ---------- 旅行者形象 ----------
  'avatar.title': ['打造你的旅行者', 'Create Your Traveler'],
  'avatar.subtitle': ['自由打造你的旅行者，它可以是一只有趣的 Emoji，也可以是你亲手搭配颜色的小动物', 'Build your traveler freely — a fun emoji or a little animal you color yourself'],
  'avatar.nickname': ['旅行者昵称', 'Traveler Nickname'],
  'avatar.emoji': ['自定义 Emoji 形象', 'Custom Emoji'],
  'avatar.emojiClear': ['用回动物形象', 'Back to animal'],
  'avatar.emojiInput': ['或直接输入任意 Emoji…', 'Or type any emoji…'],
  'avatar.color': ['自定义体色', 'Body Color'],
  'avatar.colorCustom': ['自定义颜色', 'Custom color'],
  'avatar.colorReset': ['重置', 'Reset'],
  'avatar.base': ['基础形象', 'Character'],
  'avatar.accessory': ['装扮多选', 'Gear (multi-select)'],
  'avatar.preview': ['实时预览', 'Live Preview'],
  'avatar.saved': ['形象已保存，祝你旅途愉快！', 'Look saved — happy travels!'],
  'avatar.useDefault': ['先用默认形象', 'Use Default'],
  'avatar.reset': ['重新装扮', 'Redecorate'],
  'avatar.tip': ['小贴士：鼠标指针是一枚小脚印，PC 端移动还会留下脚印拖尾；上面的形象与昵称会在「我的」页面展示', 'Tip: your cursor is a tiny footprint (with a trail on desktop); your look and nickname show up on the "Me" page'],
  'avatar.b.donkey': ['小驴', 'Donkey'],
  'avatar.b.bear': ['小熊', 'Bear'],
  'avatar.b.fox': ['小狐', 'Fox'],
  'avatar.b.panda': ['熊猫', 'Panda'],
  'avatar.b.duck': ['小鸭', 'Duck'],
  'avatar.b.cat': ['小猫', 'Cat'],
  'avatar.a.hat-straw': ['草帽', 'Straw Hat'],
  'avatar.a.hat-cap': ['棒球帽', 'Cap'],
  'avatar.a.glasses': ['圆眼镜', 'Glasses'],
  'avatar.a.scarf': ['围巾', 'Scarf'],
  'avatar.a.backpack': ['小背包', 'Backpack'],
  'avatar.a.camera': ['小相机', 'Camera'],

  // ---------- 背景音乐 ----------
  'music.title': ['国风纯音乐', 'Chinese Instrumental'],
  'music.play': ['播放', 'Play'],
  'music.pause': ['暂停', 'Pause'],
  'music.prev': ['上一首', 'Previous'],
  'music.next': ['下一首', 'Next'],
  'music.volume': ['音量', 'Volume'],
  'music.track': ['选曲', 'Tracks'],
  'music.nowPlaying': ['正在播放', 'Now Playing'],
  'music.t.plum': ['墨梅', 'Ink Plum'],
  'music.t.porcelain': ['青瓷', 'Celadon'],
  'music.t.mountain': ['山行', 'Mountain Walk'],
  'music.t.galaxy': ['星河', 'Galaxy River'],
  'music.t.tea': ['茶马', 'Tea & Horse'],
  'music.m.plum': ['清冷梅香', 'Cool plum blossom'],
  'music.m.porcelain': ['温润如玉', 'Warm as jade'],
  'music.m.mountain': ['林间漫步', 'Forest stroll'],
  'music.m.galaxy': ['夜空浩瀚', 'Vast night sky'],
  'music.m.tea': ['古道悠远', 'Ancient trail'],

  // ---------- 语言 ----------
  'lang.switch': ['Language', 'Language'],

  // ---------- 导航 / 布局 ----------
  'nav.home': ['首页', 'Home'],
  'nav.map': ['地图', 'Map'],
  'nav.spots': ['景点', 'Spots'],
  'nav.notes': ['游记', 'Notes'],
  'nav.me': ['我的', 'Me'],
  'nav.plan': ['开始规划', 'Plan a Trip'],
  'layout.footer': [
    '行迹 · 记录每一段旅程 —— 演示模式，内容为本地手绘 mock 数据，收藏与行程保存在浏览器',
    'Xingji · Record every journey — demo mode with local hand-drawn mock data; favorites and plans are stored in your browser',
  ],
  'search.placeholder': ['搜索城市、景点，比如「西湖」', 'Search cities or spots, e.g. "West Lake"'],
  'search.button': ['搜索', 'Search'],

  // ---------- 首页 ----------
  'home.hero.badge': ['全国 34 省级行政区 · 120 处精选景点', 'All 34 provincial regions · 120 selected spots'],
  'home.hero.title1': ['山水入怀，', 'Mountains and waters,'],
  'home.hero.title2': ['行迹随心动', 'follow your heart'],
  'home.hero.sub': ['手绘风全国旅行攻略：景点讲解、国风纯音乐、行程规划，一次装进背包。', 'A hand-drawn nationwide travel guide: spot stories, guofeng music and trip planning — all in one backpack.'],
  'home.section.spots': ['热门景点', 'Popular Spots'],
  'home.section.banners': ['本周推荐', 'Featured This Week'],
  'home.section.notes': ['旅行者游记', 'Traveler Notes'],
  'home.section.foods': ['风味美食', 'Local Flavors'],
  'home.section.malls': ['逛街好去处', 'Shopping & Strolls'],
  'home.checkin.count': ['已打卡', 'Checked in'],
  'home.checkin.unit': ['处', 'spots'],

  // ---------- 景点 ----------
  'spots.title': ['全部景点', 'All Spots'],
  'spots.subtitle': ['按城市或标签筛选你心仪的目的地', 'Filter destinations by city or tag'],
  'spots.empty': ['没有找到相关景点，换个关键词试试~', 'No matching spots — try another keyword~'],
  'spots.filter.all': ['全部', 'All'],
  'spots.count': ['{n} 个目的地', '{n} destinations'],

  // ---------- 详情 ----------
  'detail.open': ['开放时间', 'Opening Hours'],
  'detail.ticket': ['门票', 'Ticket'],
  'detail.duration': ['建议游玩', 'Suggested Duration'],
  'detail.transport': ['交通', 'Getting There'],
  'detail.culture': ['文旅讲解', 'Culture Stories'],
  'detail.nearby': ['周边美食', 'Nearby Food'],
  'detail.checkin': ['打卡此地', 'Check In'],
  'detail.checked': ['已打卡 ✓', 'Checked In ✓'],
  'detail.like': ['想看', 'Wishlist'],
  'detail.liked': ['已想看 ✓', 'Wishlisted ✓'],
  'detail.backMap': ['在地图中查看', 'View on Map'],
  'detail.notFound': ['景点不存在或已下线', 'Spot not found'],

  // ---------- 游记 ----------
  'notes.title': ['旅行者游记', 'Traveler Notes'],
  'notes.subtitle': ['真实路线、避坑心得与花费清单', 'Real routes, tips and budgets'],
  'notes.read': ['阅读全文', 'Read More'],
  'notes.views': ['浏览', 'views'],
  'notes.days': ['{d} 天', '{d} days'],
  'notes.back': ['返回游记列表', 'Back to Notes'],
  'notes.notFound': ['游记不存在', 'Note not found'],
  'notes.related': ['相关游记', 'Related Notes'],

  // ---------- 行程 ----------
  'plan.title': ['行程规划', 'Trip Planner'],
  'plan.subtitle': ['选目的地、拖拽点位，一天排得明明白白', 'Pick a destination, drag spots, plan each day'],
  'plan.province': ['选择省份', 'Province'],
  'plan.city': ['选择城市', 'City'],
  'plan.dates': ['出行日期', 'Dates'],
  'plan.tripName': ['行程名称', 'Trip Name'],
  'plan.create': ['生成行程', 'Create Itinerary'],
  'plan.myPlans': ['我的行程', 'My Trips'],
  'plan.empty': ['还没有行程，先选一个目的地吧~', 'No trips yet — pick a destination first~'],
  'plan.open': ['打开', 'Open'],
  'plan.delete': ['删除', 'Delete'],
  'plan.pool': ['候选点位（点击或拖入某一天）', 'Spot Pool (click or drag into a day)'],
  'plan.day': ['第 {n} 天', 'Day {n}'],
  'plan.save': ['保存行程', 'Save Trip'],
  'plan.clear': ['清空', 'Clear'],
  'plan.saved': ['行程已保存', 'Trip saved'],
  'plan.needCity': ['请先选择省份与城市', 'Choose a province and city first'],
  'plan.namePlaceholder': ['例如：西湖三日慢游', 'e.g. Slow days around West Lake'],

  // ---------- 我的 ----------
  'me.title': ['个人中心', 'Profile'],
  'me.checkins': ['我的打卡', 'My Check-ins'],
  'me.favSpots': ['收藏的景点', 'Favorite Spots'],
  'me.favNotes': ['收藏的游记', 'Favorite Notes'],
  'me.plans': ['我的行程', 'My Trips'],
  'me.avatarEntry': ['旅行者形象', 'Traveler Look'],
  'me.avatarDesc': ['换装、换指针、换心情', 'New look, new cursor, new mood'],
  'me.stats.checkin': ['打卡', 'Check-ins'],
  'me.stats.fav': ['收藏', 'Favorites'],
  'me.stats.plan': ['行程', 'Trips'],
  'me.empty.checkins': ['还没有打卡记录，去景点页逛逛吧', 'No check-ins yet — go explore spots'],
  'me.empty.favSpots': ['还没有收藏景点', 'No favorite spots yet'],
  'me.empty.favNotes': ['还没有收藏游记', 'No favorite notes yet'],
  'me.empty.plans': ['还没有保存的行程', 'No saved trips yet'],

  // ---------- 地图 ----------
  'map.title': ['手绘全国地图', 'Hand-drawn China Map'],
  'map.subtitle': ['点亮你想去的省份', 'Tap a province to light it up'],
  'map.provinces': ['省级行政区', 'provinces'],
  'map.spots': ['处景点', 'spots'],
  'map.southSea': ['南海诸岛', 'South China Sea Islands'],
  'map.legend': ['图例', 'Legend'],
  'map.hasSpots': ['有景点城市', 'Cities with spots'],
  'map.hover': ['点击省份查看城市', 'Click a province to see cities'],
  'map.tapHint': ['点击省份或城市，撕开看看有什么 ✦', 'Tap a province or city to peek inside ✦'],

  // ---------- 地图导航页 ----------
  'mapPage.title': ['打开地图，挑一座城 ✦', 'Open the map, pick a city ✦'],
  'mapPage.sub': ['手绘版图，只标大致方位 · 点省份或城市看当地好玩好吃好住', 'Hand-drawn map with rough locations · tap a province or city for fun, food & stays'],
  'mapPage.stats.spots': ['景点', 'Spots'],
  'mapPage.stats.foods': ['美食', 'Foods'],
  'mapPage.stats.malls': ['商场', 'Malls'],
  'mapPage.stats.hotels': ['酒店', 'Hotels'],
  'mapPage.items': ['条内容', 'items'],
  'mapPage.checkin': ['打卡 {n}', 'Check-ins {n}'],
  'mapPage.quick.spots': ['景点大全', 'All Spots'],
  'mapPage.quick.spotsDesc': ['{n} 个景点，含文旅讲解', '{n} spots with culture stories'],
  'mapPage.quick.notes': ['游记攻略', 'Traveler Stories'],
  'mapPage.quick.notesDesc': ['真实玩家的行程复盘', 'Real routes from real travelers'],
  'mapPage.quick.plan': ['行程规划', 'Trip Planner'],
  'mapPage.quick.planDesc': ['拖拽排每一天，可导出文本', 'Drag & drop each day, export as text'],

  // ---------- 通用空态/错误 ----------
  'notfound.title': ['迷路啦~', 'Lost in the map~'],
  'notfound.desc': ['指南针转了半天也没找到，回地图看看吧～', 'The compass spun in circles — head back to the map~'],
  'notfound.backMap': ['回到手绘地图', 'Back to Map'],
  'notfound.home': ['去首页', 'Go Home'],
  'notfound.back': ['回到首页', 'Back Home'],
  'map.back': ['回到地图', 'Back to Map'],

  // ---------- 支付 / 收款（vibe pay） ----------
  'pay.title': ['行迹收银台', 'Checkout'],
  'pay.subtitle': ['确认订单信息后前往支付宝付款', 'Confirm your order and pay with Alipay'],
  'pay.product': ['选择套餐', 'Choose a plan'],
  'pay.custom': ['自定义金额', 'Custom amount'],
  'pay.customPlaceholder': ['输入金额（元）', 'Enter amount (CNY)'],
  'pay.subjectLabel': ['订单标题', 'Order title'],
  'pay.amountLabel': ['支付金额', 'Amount'],
  'pay.pay': ['立即支付', 'Pay Now'],
  'pay.paying': ['正在前往支付宝…', 'Redirecting to Alipay...'],
  'pay.notice': ['支付由支付宝担保交易，本站不存储你的支付密码', 'Payments are secured by Alipay; we never store your password'],
  'pay.sandboxTip': ['当前为沙箱环境，不会产生真实扣款', 'Sandbox mode: no real money is charged'],
  'pay.notConfigured': ['服务端尚未配置支付宝密钥，请参考 .env.example 配置后重启服务', 'Alipay keys are not configured on the server. See .env.example, then restart'],
  'pay.serverDown': ['无法连接支付服务，请先运行 npm run server', 'Cannot reach the payment server. Run npm run server first'],
  'pay.jumpHint': ['若浏览器未自动跳转，请点击下方按钮', 'If the page does not redirect, tap the button below'],
  'pay.manualJump': ['手动前往支付宝', 'Go to Alipay'],

  'pay.result.title': ['支付结果', 'Payment Result'],
  'pay.result.paid': ['支付成功', 'Payment Successful'],
  'pay.result.pending': ['等待付款', 'Awaiting Payment'],
  'pay.result.closed': ['交易已关闭', 'Trade Closed'],
  'pay.result.unknown': ['支付状态未知', 'Payment Status Unknown'],
  'pay.result.paidDesc': ['订单已支付成功，祝你旅途愉快', 'Your order is paid. Have a great trip!'],
  'pay.result.pendingDesc': ['支付宝尚未收到付款，可稍后刷新确认', 'Alipay has not received payment yet. Refresh later'],
  'pay.result.closedDesc': ['该交易已关闭，可重新下单', 'This trade was closed. You can order again'],
  'pay.result.unknownDesc': ['暂无法确认状态，请以订单列表为准', 'Status cannot be confirmed now; check your orders'],
  'pay.result.orderNo': ['订单号', 'Order No.'],
  'pay.result.tradeNo': ['支付宝交易号', 'Alipay Trade No.'],
  'pay.result.backOrders': ['查看我的订单', 'View My Orders'],

  'orders.title': ['我的订单', 'My Orders'],
  'orders.empty': ['还没有订单，去逛逛吧', 'No orders yet. Let\'s explore!'],
  'orders.refresh': ['刷新状态', 'Refresh'],
  'orders.close': ['关闭交易', 'Close'],
  'orders.refund': ['申请退款', 'Refund'],
  'orders.refunding': ['退款中', 'Refunding'],
  'orders.refunded': ['已退款', 'Refunded'],
  'orders.paid': ['已支付', 'Paid'],
  'orders.pending': ['待支付', 'Pending'],
  'orders.closedSt': ['已关闭', 'Closed'],
  'orders.failed': ['失败', 'Failed'],
  'orders.refundedAmount': ['已退 ¥{amount}', 'Refunded ¥{amount}'],
  'orders.confirmRefund': ['确认对该订单发起全额退款？', 'Refund this order in full?'],
  'orders.confirmClose': ['确认关闭这笔未支付交易？', 'Close this unpaid trade?'],
  'orders.goPay': ['继续支付', 'Continue Payment'],

  // ---------- 支持创作者（爱发电） ----------
  'support.tip': ['用爱发电 · 请作者喝杯茶', 'Support the creator on Afdian'],
  'support.footer': ['喜欢行迹？去爱发电支持一下', 'Enjoy XingJi? Support it on Afdian'],
  'support.title': ['支持创作者', 'Support the Creator'],
  'support.desc': [
    '行迹是一个由独立创作者维护的全国旅游小站。如果它帮到了你的旅程，欢迎去爱发电请作者喝杯茶~',
    'XingJi is an indie-made China travel guide. If it helped your trip, consider buying the creator a tea on Afdian!',
  ],
  'support.cta': ['去爱发电支持', 'Support on Afdian'],
} as const;

export type DictKey = keyof typeof DICT;

interface LangState {
  lang: Lang;
  setLang: (l: Lang) => void;
}

/** 全局语言 store（localStorage 持久化：xingji-lang） */
export const useLangStore = create<LangState>()(
  persist((set) => ({ lang: 'zh', setLang: (lang) => set({ lang }) }), { name: 'xingji-lang' })
);

type Vars = Record<string, string | number>;

/** 翻译：取当前语种文案，支持 {var} 插值；缺词条时回退中文，再回退 key */
export function translate(lang: Lang, key: DictKey, vars?: Vars): string {
  const row = DICT[key];
  let text: string = row ? (lang === 'zh' ? row[0] : row[1]) : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) text = text.replace(`{${k}}`, String(v));
  }
  return text;
}

/** 组件内便捷 hook：const { t, lang, setLang } = useT() */
export function useT() {
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const t = (key: DictKey, vars?: Vars) => translate(lang, key, vars);
  return { lang, setLang, t };
}

/** 双语数据取值：优先当前语种，缺英文回退中文 */
export function pickText(lang: Lang, zh: string, en?: string): string {
  return lang === 'en' && en ? en : zh;
}
