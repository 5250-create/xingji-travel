/**
 * 中国省级行政区 GeoJSON → SVG 路径转换脚本
 * 数据源：scripts/china_full.json（阿里 DataV 全国省市边界，含 34 省级行政区 + 九段线）
 * 输出：src/mock/chinaGeo.ts
 *  - PROVINCE_SHAPES：34 个省级行政区简化边界路径（手绘风格描边用）
 *  - SEA_FEATURES：南海诸岛九段线（转投影到右下角插页框）
 *  - project()：经纬度 → 主图 SVG 坐标（城市节点与地图共用同一投影）
 *
 * 用法：node scripts/build-geo.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const geo = JSON.parse(readFileSync(join(ROOT, 'scripts/china_full.json'), 'utf8'));

/* ---------------- 投影参数（主图） ---------------- */
// 经度 73.5~135.1 → 0~1000；纬度 53.6~17.5 → 0~~758（纬向 1.25 倍压缩比，接近中纬度 cos 修正）
export const LNG0 = 73.4, LAT0 = 53.62, KX = 16.15, KY = 20.3;
const project = ([lng, lat]) => [(lng - LNG0) * KX, (LAT0 - lat) * KY];

/* 插页框（南海诸岛）：放在主图右下角 */
const INSET = { x: 745, y: 528, w: 246, h: 224 }; // 框左上角与宽高
// 南海范围：lng 105.5~122.3 → 框内边距 10；lat 2.8~24.2
const insProject = ([lng, lat]) => [
  INSET.x + 10 + ((lng - 105.3) / 17.4) * (INSET.w - 20),
  INSET.y + 10 + ((24.4 - lat) / 21.6) * (INSET.h - 20),
];

/* ---------------- Douglas-Peucker 简化 ---------------- */
function perpDist(p, a, b) {
  const [x, y] = p, [x1, y1] = a, [x2, y2] = b;
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(x - x1, y - y1);
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len2));
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy));
}
function simplify(points, tol) {
  if (points.length < 3) return points;
  const keep = new Array(points.length).fill(false);
  keep[0] = keep[points.length - 1] = true;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    let maxD = 0, idx = -1;
    for (let i = s + 1; i < e; i++) {
      const d = perpDist(points[i], points[s], points[e]);
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > tol) {
      keep[idx] = true;
      stack.push([s, idx], [idx, e]);
    }
  }
  return points.filter((_, i) => keep[i]);
}
const r1 = (n) => Math.round(n * 10) / 10; // 1 位小数，控制体积

/** 一条经纬度环 → 简化后 SVG 子路径 "M..L..Z" */
function ringToPath(ring, proj, tol) {
  // 环内点可能超巨量，先粗过滤相邻重复点
  const pts = ring.filter((p, i) => i === 0 || Math.abs(p[0] - ring[i - 1][0]) + Math.abs(p[1] - ring[i - 1][1]) > 1e-7);
  const projed = pts.map(proj);
  const simp = simplify(projed, tol);
  if (simp.length < 3) return '';
  return 'M' + simp.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + 'Z';
}

/* ---------------- 主流程 ---------------- */
const provinces = [];
const seaSubpaths = [];
const islandSubpaths = []; // 主图外的南海岛礁（投影到插页框）
let outTotal = 0;

const MAIN_BOTTOM = (LAT0 - 17.4) * KY + 20; // 主图可视下界附近（约 778）

for (const f of geo.features) {
  const { adcode, name } = f.properties;
  if (!f.geometry) continue;
  const isJD = adcode === '100000_JD'; // 九段线/南海诸岛
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const proj = isJD ? insProject : project;
  const tol = isJD ? 0.02 : 0.028; // 主图容差（度），平衡精度与体积

  const dParts = [];
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;

  for (const poly of polys) {
    for (let r = 0; r < poly.length; r++) {
      const ring = poly[r];
      const d = ringToPath(ring, proj, tol);
      if (!d) continue;
      if (isJD) { seaSubpaths.push(d); continue; }

      // 计算该环包围盒（原始投影坐标）
      let rMinY = 1e9, rMaxY = -1e9;
      for (const [lng, lat] of ring) {
        const y = (LAT0 - lat) * KY;
        if (y < rMinY) rMinY = y;
        if (y > rMaxY) rMaxY = y;
      }
      if (rMinY > MAIN_BOTTOM) {
        // 主图之外的深海岛礁（西沙/中沙/南沙等）→ 投影进南海插页框
        const id = ringToPath(ring, insProject, 0.015);
        if (id) islandSubpaths.push(id);
        continue;
      }
      // 主环或较大岛屿才保留（碎小沿岸岛丢弃，控制体积）
      if (r === 0 || ring.length > 24) {
        dParts.push(d);
        const nums = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
        for (let i = 0; i < nums.length; i += 2) {
          if (nums[i] < minX) minX = nums[i];
          if (nums[i] > maxX) maxX = nums[i];
          if (nums[i + 1] < minY) minY = nums[i + 1];
          if (nums[i + 1] > maxY) maxY = nums[i + 1];
        }
      }
    }
  }

  if (isJD) continue;

  provinces.push({
    name,
    adcode,
    d: dParts.join(''),
    cx: r1((minX + maxX) / 2),
    cy: r1(Math.min((minY + maxY) / 2, 745)), // 标签锚点钳制在主图内
  });
  outTotal += dParts.join('').length;
}

// 省名 → 短名（地图标签用）
const SHORT = {
  北京市: '北京', 天津市: '天津', 河北省: '河北', 山西省: '山西', 内蒙古自治区: '内蒙古',
  辽宁省: '辽宁', 吉林省: '吉林', 黑龙江省: '黑龙江', 上海市: '上海', 江苏省: '江苏',
  浙江省: '浙江', 安徽省: '安徽', 福建省: '福建', 江西省: '江西', 山东省: '山东',
  河南省: '河南', 湖北省: '湖北', 湖南省: '湖南', 广东省: '广东', 广西壮族自治区: '广西',
  海南省: '海南', 重庆市: '重庆', 四川省: '四川', 贵州省: '贵州', 云南省: '云南',
  西藏自治区: '西藏', 陕西省: '陕西', 甘肃省: '甘肃', 青海省: '青海', 宁夏回族自治区: '宁夏',
  新疆维吾尔自治区: '新疆', 台湾省: '台湾', 香港特别行政区: '香港', 澳门特别行政区: '澳门',
};

const header = `/**
 * ⚠️ 本文件由 scripts/build-geo.mjs 自动生成（数据源：DataV 全国省级边界 GeoJSON）
 * 包含全国 34 个省级行政区（23 省 / 5 自治区 / 4 直辖市 / 港澳特区）+ 南海诸岛九段线
 * 纯前端 SVG 数据，未接入任何第三方地图 API
 */

/** 主图投影：经纬度 → SVG 坐标（城市节点必须使用同一投影） */
export const GEO_VIEW = { w: 1000, h: 758 };
export const LNG0 = ${LNG0}, LAT0 = ${LAT0}, KX = ${KX}, KY = ${KY};
export function project(lngLat: readonly [number, number]): [number, number] {
  return [(lngLat[0] - LNG0) * KX, (LAT0 - lngLat[1]) * KY];
}

/** 南海诸岛插页框 */
export const SEA_INSET = { x: ${INSET.x}, y: ${INSET.y}, w: ${INSET.w}, h: ${INSET.h} };

export interface ProvinceShape {
  /** 省级行政区全名 */
  name: string;
  /** 地图标签短名 */
  short: string;
  /** 行政区划码 */
  adcode: string;
  /** SVG 路径（可含多个 M...Z 子路径） */
  d: string;
  /** 包围盒中心（名称标签锚点） */
  cx: number;
  cy: number;
}
`;

const body =
  `export const PROVINCE_SHAPES: ProvinceShape[] = [\n` +
  provinces
    .map((p) => `  { name: '${p.name}', short: '${SHORT[p.name] ?? p.name}', adcode: '${p.adcode}', d: '${p.d}', cx: ${p.cx}, cy: ${p.cy} },`)
    .join('\n') +
  `\n];\n\n` +
  `/** 九段线（已投影到插页框坐标系） */\nexport const SEA_LINE_D = '${seaSubpaths.join('')}';\n\n` +
  `/** 南海岛礁（西沙/中沙/南沙等，已投影到插页框坐标系） */\nexport const SEA_ISLANDS_D = '${islandSubpaths.join('')}';\n`;

writeFileSync(join(ROOT, 'src/mock/chinaGeo.ts'), header + body, 'utf8');

console.log(`省级行政区: ${provinces.length}`);
console.log(`九段线线段: ${seaSubpaths.length}`);
console.log(`输出体积: ${(outTotal / 1024).toFixed(1)} KB`);
provinces.forEach((p) => console.log(`  ${p.name}  d=${(p.d.length / 1024).toFixed(1)}KB  center=(${p.cx},${p.cy})`));
