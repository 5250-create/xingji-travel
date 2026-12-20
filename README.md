# 行迹 XingJi · 一站式全国自由行旅游攻略（国风手绘版）

面向大学生与年轻自由行游客的轻量化旅游攻略 Web 应用：**每次打开网页完整播放「拉绳 → 粒子地球 → 旋转定位中国 → 手绘中国地图展开」四段式开场动画**（不可跳过），进入后可用**自定义旅行者形象**（保存后替换全局鼠标指针，PC 端移动鼠标留下可爱脚印拖尾）、听**国风纯音乐**、切换**中英双语**；地图上点省份/城市「撕拉片」看当地内容；查景点、读文旅讲解、看游记、拖拽规划行程、打卡收集徽章。

## 技术栈

- **前端框架**：React 18 + TypeScript（strict）+ Vite 5
- **动画**：Framer Motion（弹簧、AnimatePresence、逐节点 stagger 入场）
- **样式**：TailwindCSS（清新国风马卡龙主题：宣纸底 / 墨色 / 青瓷绿 / 藕荷粉 / 杏黄 / 天青）
- **路由**：React Router v6（`/` 强制重定向 `/intro`，保证每次完整开场）
- **状态管理**：Zustand（localStorage 持久化：用户数据 / 形象 / 语言 / 音乐偏好）
- **国际化**：自研轻量 i18n（扁平键 + `[中文, English]` 词表 + `{var}` 插值 + 数据层 `pickText` 回退）
- **音乐**：WebAudio 纯合成引擎（五声音阶算法作曲 + pluck/flute/bell/kalimba 四种音色 + pad 铺底），零音频文件
- **开场地球**：手写 rAF 粒子引擎（斐波那契球面分布 + 透视投影），无 three.js，体积小
- **地图**：纯 SVG——DataV 全国省级边界 GeoJSON 经 Douglas-Peucker 简化投影（`scripts/build-geo.mjs` 生成 `chinaGeo.ts`），34 个省级行政区轮廓准确 + 南海诸岛九段线插页框，**未接入任何第三方地图 API**
- **图标**：lucide-react
- **数据**：本地 mock 双语数据——**40 座城市种子（完整覆盖 34 个省级行政区，含港澳台）× 3 景点 = 120 条双语景点**（每条含文旅讲解），440 条模板化美食/商场/酒店，8 篇游记

## 快速开始

```bash
cd xingji-travel
npm install     # 安装依赖
npm run dev     # 启动开发服务器（默认 http://localhost:5173）
```

其他命令：

```bash
npm run build       # 生产构建
npm run preview     # 预览生产构建
npm run typecheck   # TypeScript 类型检查
node scripts/build-geo.mjs   # 重新生成省级边界数据（需 scripts/china_full.json）

# 支付收款（vibe pay / 支付宝 AI 网页应用收款）
npm run server      # 启动支付服务（默认 http://127.0.0.1:3001，前端经 Vite 代理 /api 转发）
npm run pay:selftest   # 支付链路自检（订单状态机幂等 + 伪造通知必须被拒，23 项）
```

## 功能地图

| 页面 | 路由 | 核心功能 |
| --- | --- | --- |
| 开场动画 | `/intro` | 每次打开网页必播：① 拖拽绳子（PC 鼠标 / 移动端手指）→ ② 620 粒子聚拢成 3D 地球 → ③ 自转锁定中国正对视图 → ④ 手绘中国地图弹簧展开 → 「启程」；**无跳过按钮**，`/` 强制重定向到此页；开场阶段即可点左上角唱片听音乐 |
| 首页 | `/home` | 国风手账 Hero、搜索 + 热搜词、城市轮播、热门目的地、季节推荐、精选游记 |
| 地图导航 | `/map` | 真实省级边界手绘中国地图（34 省 hover 高亮、点击省份打开该省首城）+ 40 城节点（真实经纬度投影）；撕拉片 4 标签：景点 / 当地美食 / 商场 / 酒店；南海诸岛插页框 |
| 景点列表 | `/spots` | 省市联级筛选、标签（人文/自然/红色文旅/古镇/美食）、评分/票价/时长排序，双语 |
| 景点详情 | `/spots/:id` | 大图、信息卡、**文旅讲解**（人文历史 + 民俗背景）、打卡 / 收藏 / 加入行程 |
| 游记列表 / 详情 | `/notes` `/notes/:id` | 8 篇双语游记（标题/摘要）、点赞收藏、相关推荐 |
| 行程规划 | `/plan` | 目的地与日期 → 景点**和美食**拖入每日行程 → 跨天拖拽排序 → 按当前语言导出文本 → 多方案保存 |
| 个人中心 | `/me` | 收藏 / 行程 / 打卡成就徽章墙（6 枚徽章 + 城市收集进度）；**旅行者形象**头像直达换装 |
| 404 | `*` | 双语友好兜底页 |

## 本轮新增模块

### 1. 旅行者形象自定义（全局指针 + 脚印拖尾）

- 进入主业务页（非开场页）若未配置过形象，自动弹窗引导换装：6 种基础形象（小驴/小熊/小狐/熊猫/小鸭/小猫）× 6 种装扮（草帽/棒球帽/眼镜/围巾/背包/相机）多选
- `buildAvatarSvg()` 单一数据源：同一份 SVG 字符串既渲染弹窗预览/头像，又经 `Image → canvas → PNG dataURL` 生成 **`document.body.style.cursor` 全局鼠标指针**（32px，热点 16,15）
- **PC 端可爱脚印拖尾**：`FootprintTrail` 全屏 canvas 叠层，掌垫椭圆 + 三趾、左右脚法线错开；脚印缓慢淡出缩小消散；仅 `(hover: hover) and (pointer: fine)` 设备启用，且尊重 `prefers-reduced-motion`
- 配置持久化 `xingji-avatar`，关闭弹窗未保存则本次不再打扰

### 2. 国风纯音乐系统（WebAudio 合成，零音频文件）

- 5 首算法作曲曲目：墨梅（66bpm 古琴拨弦）/ 青瓷（76bpm 笛）/ 山行（92bpm 卡林巴）/ 星河（52bpm 铃，小调五声）/ 茶马（104bpm 拨弦）
- 五声音阶随机漫步（mulberry32 种子固定，每曲旋律可复现）、120ms 前瞻调度器、四种音色合成 + pad 铺底
- 悬浮唱片按钮：播放中旋转 + 均衡器点动画；展开面板含上一首/播放暂停/下一首、音量滑杆、选曲列表、**语言快捷切换**
- 播放状态与选曲持久化 `xingji-music`；**开场动画页即挂载**，进入网站就能听

### 3. 完整中英双语 i18n

- `src/i18n/index.ts`：约 150 键词表（`[中文, English]` 二元组），`useT()` 取词、`pickText()` 处理数据层双语（景点名/简介/城市名/省名，缺英文回退中文）
- 右下角浮动坞一键 中/EN 切换，**立即生效**（含日期格式 `Sep 17` / 周四、行程导出文本语言），持久化 `xingji-lang`，词表结构预留多语种扩展

### 4. 省级真实边界地图（替换旧手绘示意图）

- `scripts/build-geo.mjs`：DataV GeoJSON → Douglas-Peucker 简化 → 主图投影（73.4E~135.1E × 53.6N~17.5N → 1000×758）
- `HandDrawnMap`：34 省 `<path>` 马卡龙分色 + hover 高亮 + `<title>` 原生提示；40 城节点经同一 `project()` 投影落点（level 决定大小）；主图组整体缩放 0.72 让位右下角**南海诸岛插页框**（九段线 + 岛礁，符合标准中国地图版式）
- 点击省份 = 打开该省首城撕拉片；已打卡城市金色标记 + ✅ 印章

## 目录结构

```
xingji-travel/
├── index.html                      # 入口（移动端 viewport / 主题色）
├── tailwind.config.js              # 国风主题（paper/ink/jade/lotus/apricot/azure/bamboo）
├── scripts/
│   ├── build-geo.mjs               # GeoJSON → 省级 SVG 路径生成脚本
│   ├── china_full.json             # DataV 全国省级边界数据源
│   └── fix-quotes.mjs              # mock 双语文案撇号转义工具
└── src/
    ├── App.tsx                     # 路由表（/ 强制 → /intro；业务页套 Layout）
    ├── i18n/index.ts               # i18n 核心：DICT 词表 / useT / pickText / 语言 store
    ├── types/index.ts              # 全量 TS 类型（MapCity.lngLat 真实经纬度等）
    ├── mock/
    │   ├── chinaGeo.ts             # 【生成】34 省 path + project() + 南海九段线/岛礁
    │   ├── cities.ts               # 40 城种子（覆盖 34 省级行政区）：120 双语景点 + 440 业态 + PROVINCE_EN
    │   ├── attractions.ts          # 景点组装 + 查询 API（id 规则 s-城市-序号）
    │   └── provinces.ts / notes.ts / banners.ts
    ├── stores/
    │   ├── userStore.ts            # 收藏/点赞/打卡/行程（xingji-user）
    │   ├── avatarStore.ts          # 旅行者形象配置（xingji-avatar）
    │   ├── musicStore.ts           # 播放/选曲/音量（xingji-music）
    │   └── ...                     # planStore 草稿等
    ├── hooks/
    │   ├── useGlobeEngine.ts       # 粒子地球引擎 + isChinaFacing + useIsTouch
    │   └── useSearch / useImageFallback
    ├── components/
    │   ├── avatar/
    │   │   ├── avatarSvg.ts        # buildAvatarSvg：形象 SVG 单一数据源
    │   │   ├── AvatarCustomizer.tsx# 换装弹窗（spring 入场）
    │   │   ├── TravelerAvatar.tsx  # 头像渲染组件
    │   │   └── useCursorAvatar.ts  # 配置 → 32px PNG → 全局鼠标指针
    │   ├── fx/FootprintTrail.tsx   # PC 脚印粒子拖尾（canvas，自动消散）
    │   ├── music/
    │   │   ├── musicEngine.ts      # WebAudio 合成引擎（5 曲 + 四音色 + pad）
    │   │   └── MusicWidget.tsx     # 悬浮唱片 + 播放面板 + 选曲
    │   ├── map/
    │   │   ├── HandDrawnMap.tsx    # 省级真实边界地图 + 城市投影节点 + 南海插页
    │   │   └── TearPanel.tsx       # 撕拉片面板（scaleX 0.04→1 撕开 + layoutId 标签）
    │   ├── layout/
    │   │   ├── Layout.tsx          # 顶栏 + 移动端底部导航 + TravelerFX + FloatingDock
    │   │   ├── TravelerFX.tsx      # 形象指针/脚印/换装弹窗自动触发
    │   │   ├── FloatingDock.tsx    # 右下浮动坞：音乐 + 形象换装 + 语言切换
    │   │   └── LangSwitch.tsx      # 中/EN 切换 pill
    │   └── ui/ common/
    └── pages/                      # Intro / Home / Map / Spots / SpotDetail / Notes / NoteDetail / Plan / Me / 404（全部双语）
```

## 使用演示（3 分钟上手）

1. **开场**：每次打开网站，按住木牌向下拖动拉满绳子 → 粒子地球转出中国 → 地图展开 → 点「启程」或点地图任意省份/城市进入（开场页左上角即可点唱片听音乐；无跳过按钮）。
2. **装扮旅行者**：进入主业务页自动弹窗 → 选形象与装扮保存 → 鼠标指针变成你的旅行者，PC 端移动鼠标留下慢慢消散的小脚印；之后可在右下角浮动坞点击头像重新装扮。
3. **逛地图**：在 `/map` 悬停省份高亮，点击省份或城市节点 → 撕拉片撕开 → 切换「景点 / 当地美食 / 商场 / 酒店」→ 景点可直接「加入行程 / 收藏」；右下角看南海诸岛插页。
4. **听音乐**：右下角唱片钮 → 播放/暂停/切歌/调音量/选曲（5 首国风纯音乐）。
5. **切换语言**：右下角「中 / EN」一键切换，全站文案、日期、导出文本立即变英文，刷新后仍记住选择。
6. **读讲解 & 做行程**：景点详情页有文旅讲解与「打卡此地」；「行程规划」把景点和美食拖进每一天，可导出文本、保存方案。
7. **集徽章**：「我的」页查看打卡徽章墙与城市收集进度。

## 支付收款（vibe pay / 支付宝 AI 网页应用收款）

项目已接入支付宝「AI 网页应用收款」（`alipay.trade.page.pay`），提供完整收款能力：下单 → 跳转支付宝 → 异步通知/主动查询更新订单 → 退款/关单。

### 一、接入结构

| 文件 | 职责 |
| --- | --- |
| `server/alipay-config.mjs` | 从 `.env` 读取配置并强校验：缺密钥直接抛错，**绝不回退占位值**；私钥只做形态提示、不做任何改写 |
| `server/alipay-service.mjs` | 封装 `alipay-sdk`：下单（pageExec）、查询、退款、退款查询、关单、通知验签（checkNotifySignV2） |
| `server/order-store.mjs` | 订单仓储（JSON 持久化）：状态机、`notify_id` 去重、金额按「分」定点比较、累计退款校验 |
| `server/routes/pay.mjs` | REST 路由 + 统一错误处理（5xx 不回显内部信息） |
| `server/index.mjs` | Express 服务入口（默认 3001，含 CORS 与 `/api/health`） |
| `src/api/pay.ts` | 前端 API 客户端：错误分类（未配置密钥 / 服务未启动） |
| `src/pages/PayPage.tsx` | 收银台：套餐选择、下单、注入并自动提交支付宝表单（含手动兜底） |
| `src/pages/PayReturnPage.tsx` | 同步回跳结果页：**不信任 URL 参数**，以服务端 `/status` 查询为准 |
| `src/pages/OrdersPage.tsx` | 我的订单：刷新状态（主动查询兜底）、关闭未支付交易、退款 |
| `scripts/pay-selftest.mjs` | 自检脚本（23 项）：订单状态机幂等 + 伪造/无签名通知必须被拒 |

接口一览：`POST /api/pay/create`、`GET /api/pay/status/:no`、`POST /api/pay/notify`、`POST /api/pay/refund`、`GET /api/pay/refund/query`、`POST /api/pay/close`、`GET /api/pay/orders`、`GET /api/pay/config`。

### 二、配置密钥与回调地址

```bash
cp .env.example .env     # 复制模板后填写（.env 已加入 .gitignore）
```

| 变量 | 说明 |
| --- | --- |
| `ALIPAY_APP_ID` | 沙箱/生产应用 APPID |
| `ALIPAY_APP_PRIVATE_KEY` | 应用私钥（**Node.js 用 PKCS#1**），只填开放平台导出的原始字符串，不加 PEM 头尾、不换行 |
| `ALIPAY_PUBLIC_KEY` | 支付宝公钥 |
| `ALIPAY_SANDBOX` | `true` 走沙箱网关，`false` 走生产网关 |
| `ALIPAY_RETURN_URL` | 同步回跳，默认 `http://127.0.0.1:5173/pay/return`（对应前端路由） |
| `ALIPAY_NOTIFY_URL` | 异步通知，**必须公网 HTTPS**；本地留空即可（代码会自动省略该字段，并用交易查询兜底） |
| `ALIPAY_SELLER_ID` / `ALIPAY_SELLER_EMAIL` | 选填，生产环境务必配置，用于通知的 seller 校验 |

> Windows 环境不支持自动创建快速沙箱。请前往 <https://aipay.alipay.com/?from=alipay-aipay-skill> 的「选择产品 → 一站式接入 → 技术集成」获取沙箱 APPID、支付宝公钥、应用公钥、应用私钥与沙箱账号，填入 `.env` 后重启服务。**生产环境应用私钥与密码请勿提供给任何 Agent。**

### 三、本地验证收款流程

无需密钥即可验证：

```bash
npm run pay:selftest     # 应输出 PASS 23 / FAIL 0
```

配置沙箱密钥后走完整链路：

```bash
npm run server   # 终端 A：支付服务 3001
npm run dev      # 终端 B：前端 5173（/api 已配置 Vite 代理）
```

1. 打开 `http://127.0.0.1:5173/pay`（或从「我的」页进「行迹收银台」），选套餐 → 点「立即支付」→ 自动跳转支付宝。
2. 用**沙箱买家账号**登录付款；付款后浏览器回到 `/pay/return`，页面展示结果（状态来自服务端查询，而非 URL 参数）。
3. 本地无公网 notify 地址时，到 `/orders` 点「刷新状态」——服务端会主动调用 `alipay.trade.query` 把订单更新为已支付。
4. `/orders` 可对未支付订单「关闭交易」、对已支付订单「申请退款」。
5. 要验证**异步通知**，需用内网穿透（ngrok / cpolar 等）把 3001 映射为公网 HTTPS 地址，填入 `ALIPAY_NOTIFY_URL` 后重启服务再付款。

未配置密钥时点击支付会提示「服务端尚未配置支付宝密钥…」，且不会在本地留下任何订单（签名成功才落库）。

### 四、关键正确性设计

- **下单顺序**：`pageExec` 是本地签名，先签名成功再落库，避免签名失败产生无法支付的脏订单。
- **通知验签**：用 SDK 的 `checkNotifySignV2`，不手写 RSA；验签通过后再校验 `app_id`、`out_trade_no`、`total_amount`、seller。
- **幂等**：`notify_id` 去重 + 重复支付通知不会重复记账；已支付订单不会被 `TRADE_CLOSED` 事件覆盖。
- **金额**：统一「元」字符串存储，比较与累加按「分」用 BigInt，杜绝浮点误差；超额退款在调用支付宝前即被拒绝。
- **不可信输入**：同步回跳 URL 参数只用于定位订单；退款成功以 `refund_status=REFUND_SUCCESS` 为准，`fund_change=N` 时用同一 `out_request_no` 回查确认。
- **生产替换**：`server/order-store.mjs` 为本地 JSON 演示实现，上线请替换为数据库并加行锁/唯一索引。

## 说明与扩展

- 数据均保存在浏览器 localStorage：`xingji-user`（收藏/行程/打卡）、`xingji-draft`、`xingji-avatar`、`xingji-music`、`xingji-lang`，无需后端即可演示。
- 订单数据另存于 `server/data/orders.json`（已 gitignore，仅演示用）；密钥仅存在于 `.env`，不进仓库、不返回前端。
- 景点图片使用 picsum 随机图，离线时自动降级为「渐变 + emoji」占位。
- 地图为纯前端 SVG，未接入第三方地图 API；`Attraction.coords` 已预留经纬度，后续接入地图服务即可无缝升级。
- 性能：粒子引擎 rAF 驱动、脚印拖尾 DPR≤2 且 `prefers-reduced-motion` 自动降级、地图静态边界 + 仅城市节点动画，低性能设备流畅。
