import type { AvatarConfig } from '@/types';

/**
 * 旅行者形象 SVG 生成器（手绘可爱风，viewBox 64×64）
 * 单一数据源：TravelerAvatar 组件、光标 canvas、装扮弹窗预览共用同一份字符串，
 * 保证「所见即所得」——预览里是什么样，鼠标指针就是什么样。
 */

/** 基础形象 id 列表（文案走 i18n：avatar.b.<id>） */
export const AVATAR_BASES = ['donkey', 'bear', 'fox', 'panda', 'duck', 'cat'] as const;
/** 装饰 id 列表（文案走 i18n：avatar.a.<id>，可多选） */
export const AVATAR_ACCESSORIES = ['hat-straw', 'hat-cap', 'glasses', 'scarf', 'backpack', 'camera'] as const;

interface BaseStyle {
  body: string; // 头/身体主色
  belly: string; // 肚皮浅色
  ear: 'long' | 'round' | 'point' | 'panda' | 'none'; // 耳朵形态
  earColor?: string; // 耳朵颜色（缺省用 body）
  beak?: boolean; // 鸭嘴替代常规口鼻
  whisker?: boolean; // 猫须
  eyePatch?: boolean; // 熊猫黑眼圈
}

/** 各基础形象的配色与特征 */
const BASE_STYLE: Record<string, BaseStyle> = {
  donkey: { body: '#aeb6c2', belly: '#eef1f5', ear: 'long' },
  bear: { body: '#c99a6a', belly: '#f3e3cd', ear: 'round', earColor: '#b9854f' },
  fox: { body: '#f29a5b', belly: '#fdf0e3', ear: 'point', earColor: '#e07f3f' },
  panda: { body: '#fdfdfb', belly: '#ffffff', ear: 'panda', earColor: '#3a3a3a', eyePatch: true },
  duck: { body: '#ffd95e', belly: '#ffedb8', ear: 'none', beak: true },
  cat: { body: '#f6d8a6', belly: '#fdf4e3', ear: 'point', earColor: '#e8bd7e', whisker: true },
};

const INK = '#4a4038'; // 描边色（暖墨色）
const BLUSH = '#f7b3a2'; // 腮红

/** 耳朵/口鼻等基础形象差异部件 */
function baseParts(id: string, s: BaseStyle): string {
  const ec = s.earColor ?? s.body;
  switch (s.ear) {
    case 'long': // 驴：长耳朵
      return `<ellipse cx="21" cy="10" rx="4.5" ry="11" fill="${ec}" stroke="${INK}" stroke-width="1.6" transform="rotate(-14 21 10)"/>
        <ellipse cx="43" cy="10" rx="4.5" ry="11" fill="${ec}" stroke="${INK}" stroke-width="1.6" transform="rotate(14 43 10)"/>`;
    case 'round': // 熊：圆耳朵
      return `<circle cx="17" cy="12" r="6.5" fill="${ec}" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="47" cy="12" r="6.5" fill="${ec}" stroke="${INK}" stroke-width="1.6"/>`;
    case 'point': // 狐/猫：尖耳朵
      return `<path d="M15 16 L19 3 L28 10 Z" fill="${ec}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M49 16 L45 3 L36 10 Z" fill="${ec}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case 'panda': // 熊猫：黑圆耳
      return `<circle cx="17" cy="11" r="6.5" fill="#3a3a3a"/>
        <circle cx="47" cy="11" r="6.5" fill="#3a3a3a"/>`;
    default:
      return '';
  }
}

/** 脸部：眼睛 / 腮红 / 口鼻 */
function face(id: string, s: BaseStyle): string {
  const eyeY = 27;
  let out = '';
  if (s.eyePatch) {
    out += `<ellipse cx="24.5" cy="${eyeY}" rx="6" ry="7.5" fill="#3a3a3a" transform="rotate(-12 24.5 ${eyeY})"/>
      <ellipse cx="39.5" cy="${eyeY}" rx="6" ry="7.5" fill="#3a3a3a" transform="rotate(12 39.5 ${eyeY})"/>`;
  }
  // 眼睛（高光点）
  out += `<circle cx="24.5" cy="${eyeY}" r="2.3" fill="${INK}"/><circle cx="25.3" cy="${eyeY - 0.8}" r="0.8" fill="#fff"/>
    <circle cx="39.5" cy="${eyeY}" r="2.3" fill="${INK}"/><circle cx="40.3" cy="${eyeY - 0.8}" r="0.8" fill="#fff"/>`;
  // 腮红
  out += `<ellipse cx="18.5" cy="33.5" rx="3.4" ry="2.2" fill="${BLUSH}" opacity="0.75"/>
    <ellipse cx="45.5" cy="33.5" rx="3.4" ry="2.2" fill="${BLUSH}" opacity="0.75"/>`;
  if (s.beak) {
    out += `<path d="M29 33.5 Q32 30.5 35 33.5 Q32 37.5 29 33.5 Z" fill="#f79a3e" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`;
  } else {
    out += `<circle cx="32" cy="32.5" r="1.5" fill="${INK}"/>`;
    out += `<path d="M29.5 35.5 Q32 38 34.5 35.5" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`;
  }
  if (s.whisker) {
    out += `<path d="M12 30 L18 31 M12.5 34.5 L18 33.5 M46 31 L52 30 M46 33.5 L51.5 34.5" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity="0.65"/>`;
  }
  return out;
}

/** 各装饰部件 */
function accessoryPart(id: string): string {
  switch (id) {
    case 'hat-straw': // 草帽
      return `<ellipse cx="32" cy="9.5" rx="19" ry="4.6" fill="#f2ce7b" stroke="${INK}" stroke-width="1.6"/>
        <path d="M20 9.5 Q20 -1.5 32 -1.5 Q44 -1.5 44 9.5 Z" fill="#f8df9d" stroke="${INK}" stroke-width="1.6"/>
        <path d="M20.5 6.5 Q32 3.5 43.5 6.5" fill="none" stroke="#d98f4e" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'hat-cap': // 棒球帽
      return `<path d="M17 10 Q17 -2 32 -2 Q47 -2 47 10 Z" fill="#7fb8a4" stroke="${INK}" stroke-width="1.6"/>
        <path d="M30 9.5 Q46 7 50.5 12.5 Q42 14.5 30 12 Z" fill="#5f9d89" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="32" cy="2" r="2.2" fill="#f4e6c8" stroke="${INK}" stroke-width="1.2"/>`;
    case 'glasses': // 圆眼镜
      return `<circle cx="24.5" cy="27" r="6.2" fill="rgba(255,255,255,0.28)" stroke="${INK}" stroke-width="1.7"/>
        <circle cx="39.5" cy="27" r="6.2" fill="rgba(255,255,255,0.28)" stroke="${INK}" stroke-width="1.7"/>
        <path d="M30.7 27 L33.3 27 M18.3 26 L13.5 25 M45.7 26 L50.5 25" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" fill="none"/>`;
    case 'scarf': // 围巾
      return `<path d="M17.5 41.5 Q32 47.5 46.5 41.5 L47.5 46.5 Q32 52.5 16.5 46.5 Z" fill="#e8806f" stroke="${INK}" stroke-width="1.5"/>
        <path d="M43 46.5 L47 56 Q43.5 57.5 40.5 55.5 L40 48 Z" fill="#e8806f" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
    case 'backpack': // 小背包（背带 + 侧面包体）
      return `<rect x="48.5" y="36" width="12" height="15" rx="5" fill="#c97b4a" stroke="${INK}" stroke-width="1.6"/>
        <path d="M50 38.5 Q52.5 41 50 43.5" stroke="${INK}" stroke-width="1.3" fill="none"/>
        <path d="M19 46 Q24 52 28 50.5" stroke="#c97b4a" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M45 46 Q40 52 36 50.5" stroke="#c97b4a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'camera': // 小相机挂胸前
      return `<rect x="26" y="47" width="12" height="9" rx="2.4" fill="#5b6b78" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="32" cy="51.5" r="3" fill="#9fc4d8" stroke="${INK}" stroke-width="1.3"/>
        <rect x="34" y="45.5" width="4" height="3" rx="1" fill="#5b6b78" stroke="${INK}" stroke-width="1.2"/>
        <path d="M24 46 Q26 42 28 45 M36 45 Q38 42 40 46" stroke="#a08762" stroke-width="1.6" fill="none"/>`;
    default:
      return '';
  }
}

/** XML 文本转义（Emoji 一般安全，仍防患未然） */
function escXml(s: string): string {
  return s.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!);
}

/** 生成完整 SVG 字符串（size 为渲染像素，viewBox 固定 64） */
export function buildAvatarSvg(config: AvatarConfig, size = 64): string {
  // 自定义 Emoji 形象：优先级最高，直接把 Emoji 居中渲染
  if (config.emoji && config.emoji.trim()) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">
  <circle cx="32" cy="32" r="30" fill="#fdf8f0" stroke="#e8dcc8" stroke-width="1.6"/>
  <text x="32" y="45" text-anchor="middle" font-size="44" font-family="Apple Color Emoji, Segoe UI Emoji, Segoe UI Symbol, Noto Color Emoji, sans-serif">${escXml(config.emoji.trim().slice(0, 4))}</text>
</svg>`;
  }

  const id = config.base in BASE_STYLE ? config.base : 'donkey';
  // 自定义体色覆盖默认体色
  const base = BASE_STYLE[id];
  const s: BaseStyle = config.bodyColor && /^#[0-9a-fA-F]{6}$/.test(config.bodyColor)
    ? { ...base, body: config.bodyColor }
    : base;
  const acc = Array.isArray(config.accessories) ? config.accessories : [];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">
  <!-- 身体 -->
  <ellipse cx="32" cy="52" rx="15.5" ry="10.5" fill="${s.body}" stroke="${INK}" stroke-width="1.8"/>
  <ellipse cx="32" cy="55" rx="9" ry="5.5" fill="${s.belly}"/>
  <ellipse cx="22" cy="60.5" rx="5" ry="3" fill="${s.body}" stroke="${INK}" stroke-width="1.5"/>
  <ellipse cx="42" cy="60.5" rx="5" ry="3" fill="${s.body}" stroke="${INK}" stroke-width="1.5"/>
  <ellipse cx="17.5" cy="50" rx="3.4" ry="5" fill="${s.body}" stroke="${INK}" stroke-width="1.5" transform="rotate(24 17.5 50)"/>
  <ellipse cx="46.5" cy="50" rx="3.4" ry="5" fill="${s.body}" stroke="${INK}" stroke-width="1.5" transform="rotate(-24 46.5 50)"/>
  <!-- 头 -->
  ${baseParts(id, s)}
  <circle cx="32" cy="29" r="19" fill="${s.body}" stroke="${INK}" stroke-width="1.8"/>
  <ellipse cx="32" cy="37.5" rx="11" ry="7" fill="${s.belly}" opacity="0.9"/>
  ${face(id, s)}
  <!-- 装饰 -->
  ${acc.map((a) => accessoryPart(a)).join('\n  ')}
</svg>`;
}

/** data:image/svg+xml（供 <img> 或 Framer 动画容器直接使用） */
export function avatarDataUrl(config: AvatarConfig, size = 64): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(buildAvatarSvg(config, size))}`;
}
