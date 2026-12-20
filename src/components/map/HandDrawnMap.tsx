import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { MapCity } from '@/types';
import {
  GEO_VIEW,
  PROVINCE_SHAPES,
  SEA_INSET,
  SEA_ISLANDS_D,
  SEA_LINE_D,
  project,
} from '@/mock/chinaGeo';
import { mapCities, PROVINCE_EN } from '@/mock/cities';
import { useUserStore } from '@/stores/userStore';
import { pickText, useT } from '@/i18n';

/**
 * 手绘风中国地图（纯 SVG，无任何第三方地图 API）
 * - 省级边界来自 DataV GeoJSON 经简化投影（34 个省级行政区，地理轮廓准确）
 * - 城市节点由真实经纬度经 project() 投影，与省级边界共用同一投影
 * - 主图整体缩放让位于右下角「南海诸岛」插页框（九段线 + 岛礁），符合标准中国地图版式
 * - 省份 hover 高亮 / 点击省份打开该省首城；城市节点点击打开撕拉片
 * - 已打卡城市节点带金色标记，形成收集感
 */

/** 主图缩放系数与垂直偏移：让出右下角插页框，同时保证台湾等东部省份不被遮挡 */
const MAIN_SCALE = 0.72;
const MAIN_TY = 108;

/** 省份马卡龙底色（按索引循环铺色，近似真实地图的分色观感） */
const PROV_FILLS = [
  '#f6efe1', '#edf3e3', '#fdeee2', '#e9f3ef', '#f7edec',
  '#eff0e2', '#fdf3e3', '#ecf1ee', '#f5eedd', '#f1efe9',
];
const PROV_HOVER_FILL = '#f8e3c0';
const PROV_ACTIVE_FILL = '#d6f0e2';

/** 按显示文本估算名牌宽度（中文字符按全宽、其余按半宽） */
function labelWidth(text: string, full: number, half: number): number {
  let w = 0;
  for (const ch of text) w += ch.charCodeAt(0) > 255 ? full : half;
  return w;
}

export default function HandDrawnMap({
  onSelectCity,
  activeCityId,
  className = '',
}: {
  onSelectCity: (city: MapCity) => void;
  activeCityId?: string;
  className?: string;
}) {
  const checkins = useUserStore((s) => s.checkins);
  const { lang, t } = useT();
  const [hoverProv, setHoverProv] = useState<string | null>(null);
  const [hoverCity, setHoverCity] = useState<string | null>(null);

  /** 城市投影坐标（与省级边界共用同一投影，只算一次） */
  const cities = useMemo(
    () => mapCities.map((c) => ({ city: c, x: project(c.lngLat)[0], y: project(c.lngLat)[1] })),
    []
  );

  /** 省份全名 → 该省首城（点击省份即打开它的第一座城市） */
  const firstCityOf = useMemo(() => {
    const m = new Map<string, MapCity>();
    for (const c of mapCities) if (!m.has(c.province)) m.set(c.province, c);
    return m;
  }, []);

  /** 当前选中城市所在的省（用于省份常亮） */
  const activeProv = cities.find((c) => c.city.name === activeCityId)?.city.province ?? null;

  return (
    <div className={`relative w-full ${className}`}>
      <svg
        viewBox={`0 0 ${GEO_VIEW.w} ${GEO_VIEW.h}`}
        className="mx-auto block h-auto w-full"
        style={{ maxHeight: '72vh' }}
        role="img"
        aria-label={t('map.title')}
      >
        <defs>
          {/* 海域底纹：浅蓝 + 细波点 */}
          <pattern id="seaPattern" width="26" height="26" patternUnits="userSpaceOnUse">
            <rect width="26" height="26" fill="#e6f0f6" />
            <circle cx="6" cy="8" r="1" fill="#d2e4ee" />
            <circle cx="18" cy="20" r="1" fill="#d2e4ee" />
          </pattern>
          {/* 陆地海岸线投影 */}
          <filter id="shoreShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="2.5" dy="5" stdDeviation="6" floodColor="#8fa8b8" floodOpacity="0.35" />
          </filter>
        </defs>

        {/* 海域底 */}
        <rect width={GEO_VIEW.w} height={GEO_VIEW.h} rx="14" fill="url(#seaPattern)" />

        {/* ---------- 主图组：整体缩放让位插页框 ---------- */}
        <g transform={`translate(0 ${MAIN_TY}) scale(${MAIN_SCALE})`} filter="url(#shoreShadow)">
          {/* 34 个省级行政区边界 */}
          {PROVINCE_SHAPES.map((p, i) => {
            const isHover = hoverProv === p.name;
            const isActive = activeProv === p.name;
            const firstCity = firstCityOf.get(p.name);
            return (
              <path
                key={p.adcode}
                d={p.d}
                fill={isActive ? PROV_ACTIVE_FILL : isHover ? PROV_HOVER_FILL : PROV_FILLS[i % PROV_FILLS.length]}
                stroke="#5d5348"
                strokeWidth={isHover || isActive ? 1.9 : 1.25}
                strokeLinejoin="round"
                style={{ cursor: firstCity ? 'pointer' : 'default', transition: 'fill 0.25s ease' }}
                onClick={() => firstCity && onSelectCity(firstCity)}
                onMouseEnter={() => setHoverProv(p.name)}
                onMouseLeave={() => setHoverProv(null)}
              >
                <title>{pickText(lang, p.name, PROVINCE_EN[p.name])}</title>
              </path>
            );
          })}
        </g>

        {/* ---------- 主图标签与城市节点（同组变换，保证与边界对齐） ---------- */}
        <g transform={`translate(0 ${MAIN_TY}) scale(${MAIN_SCALE})`}>
          {/* 省份短名标签（常显） */}
          {PROVINCE_SHAPES.map((p) => {
            const isHot = hoverProv === p.name || activeProv === p.name;
            const small = p.adcode === '810000' || p.adcode === '820000';
            return (
              <text
                key={`l-${p.adcode}`}
                x={p.cx}
                y={p.cy}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={small ? 14 : 16.5}
                fontWeight={isHot ? 600 : 400}
                fill={isHot ? '#2f8d6f' : '#7a7061'}
                style={{
                  fontFamily: 'STKaiti, KaiTi, PingFang SC, sans-serif',
                  pointerEvents: 'none',
                  transition: 'fill 0.25s ease',
                }}
              >
                {pickText(lang, p.short, PROVINCE_EN[p.name])}
              </text>
            );
          })}

          {/* 城市节点（真实经纬度投影） */}
          {cities.map(({ city: c, x, y }, idx) => {
            const checked = checkins.some((ck) => ck.spotId.startsWith(`s-${c.name}-`));
            const active = activeCityId === c.name;
            const isHover = hoverCity === c.name;
            const r = c.level === 3 ? 15 : c.level === 2 ? 12.5 : 10.5;
            const disp = pickText(lang, c.name, c.nameEn);

            return (
              <motion.g
                key={c.id}
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + idx * 0.028, type: 'spring', stiffness: 240, damping: 16 }}
                style={{ cursor: 'pointer', transformOrigin: `${x}px ${y}px` }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectCity(c);
                }}
                onMouseEnter={() => {
                  setHoverCity(c.name);
                  setHoverProv(c.province);
                }}
                onMouseLeave={() => {
                  setHoverCity(null);
                  setHoverProv(null);
                }}
              >
                {/* 光晕 */}
                {(active || isHover) && <circle cx={x} cy={y} r={r + 14} fill="#38a07f" opacity="0.16" />}
                {/* 节点底座 */}
                <circle
                  cx={x}
                  cy={y}
                  r={r + 3.5}
                  fill="#fffdf9"
                  stroke={active ? '#38a07f' : '#4a4239'}
                  strokeWidth={active ? 3 : 1.8}
                  opacity="0.96"
                />
                <circle cx={x} cy={y} r={r} fill={checked ? '#f7c983' : '#83d1b6'} />
                <circle cx={x} cy={y} r={r * 0.42} fill="#fffdf9" opacity="0.9" />

                {/* 已打卡：小印章 */}
                {checked && (
                  <text x={x + r + 2} y={y - r - 2} fontSize="16" aria-label="已打卡">
                    ✅
                  </text>
                )}

                {/* 城市名：省会/重点城市常显，其余 hover 或选中时显示 */}
                <g opacity={c.level === 3 || isHover || active ? 1 : 0}>
                  <rect
                    x={x - (labelWidth(disp, 17, 9) + 16) / 2}
                    y={y + r + 6}
                    width={labelWidth(disp, 17, 9) + 16}
                    height="21"
                    rx="10.5"
                    fill="#fffdf9"
                    opacity="0.92"
                  />
                  <text
                    x={x}
                    y={y + r + 20.5}
                    textAnchor="middle"
                    fontSize="16"
                    fill="#332d26"
                    fontWeight={c.level === 3 ? 600 : 400}
                    style={{ fontFamily: 'STKaiti, KaiTi, PingFang SC, sans-serif' }}
                  >
                    {disp}
                  </text>
                </g>
              </motion.g>
            );
          })}
        </g>

        {/* ---------- 南海诸岛插页框（绝对坐标，右下角） ---------- */}
        <g>
          <rect
            x={SEA_INSET.x}
            y={SEA_INSET.y}
            width={SEA_INSET.w}
            height={SEA_INSET.h}
            rx="12"
            fill="#fdfbf6"
            stroke="#c9bda9"
            strokeWidth="1.6"
          />
          {/* 九段线 + 南海岛礁（已投影到插页框坐标系） */}
          <path d={SEA_LINE_D} fill="#7d8fa0" stroke="#7d8fa0" strokeWidth="0.6" strokeLinejoin="round" />
          <path d={SEA_ISLANDS_D} fill="#9db8cc" stroke="#7d8fa0" strokeWidth="0.4" />
          <text
            x={SEA_INSET.x + 12}
            y={SEA_INSET.y + 24}
            fontSize="15"
            fill="#8b8073"
            style={{ fontFamily: 'STKaiti, KaiTi, PingFang SC, sans-serif' }}
          >
            {t('map.southSea')}
          </text>
        </g>
      </svg>

      {/* 图注：手写体小标签 */}
      <div className="pointer-events-none absolute left-4 top-4 rotate-[-2deg] rounded-xl border border-[#e8dcc8] bg-paper-50/90 px-3 py-1.5 shadow-paper">
        <span className="font-hand text-xs text-ink-500">{t('map.tapHint')}</span>
      </div>
    </div>
  );
}
