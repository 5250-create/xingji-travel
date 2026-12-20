/**
 * 脚印鼠标光标 SVG 生成器
 * 全局光标固定为一枚手绘小脚印（呼应「行迹」品牌），与个人中心的旅行者形象相互独立。
 * useCursorAvatar 会把这份 SVG 转成 32px PNG 设为 body cursor。
 */

const INK = '#6b4f36'; // 描边：暖墨棕
const PAD = '#8b6a4f'; // 掌垫：暖棕（与脚印拖尾同色系）

/** 生成脚印光标 SVG（viewBox 固定 32，size 为渲染像素） */
export function buildFootprintCursorSvg(size = 32): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}">
  <g fill="${PAD}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round" opacity="0.96">
    <ellipse cx="8.5" cy="9.2" rx="2.7" ry="3.5" transform="rotate(-18 8.5 9.2)"/>
    <ellipse cx="14" cy="5.9" rx="2.1" ry="2.9" transform="rotate(-6 14 5.9)"/>
    <ellipse cx="19" cy="5.7" rx="1.9" ry="2.6" transform="rotate(4 19 5.7)"/>
    <ellipse cx="23.4" cy="7.1" rx="1.7" ry="2.3" transform="rotate(14 23.4 7.1)"/>
    <ellipse cx="26.8" cy="10" rx="1.5" ry="2" transform="rotate(24 26.8 10)"/>
    <path d="M16 13 C9 13 6 17 6.5 22 C7 27 12 30 18 29.5 C24 29 27.5 25 27 20 C26.5 15.5 22 13 16 13 Z"/>
  </g>
</svg>`;
}
