/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /** 宣纸底 / 墨色文字 —— 国风手绘基础色 */
        paper: {
          50: '#fffdf9',
          100: '#fdf8f0',
          200: '#f8efe2',
          300: '#f1e3cf',
        },
        ink: {
          400: '#8b8073',
          500: '#6b6156',
          600: '#4a4239',
          700: '#332d26',
        },
        /** 主色：青瓷绿（马卡龙化） */
        jade: {
          50: '#f0faf6',
          100: '#d9f2e8',
          200: '#b3e5d3',
          300: '#83d1b6',
          400: '#57b898',
          500: '#38a07f',
          600: '#2a8065',
          700: '#246652',
          800: '#205244',
          900: '#1c4439',
        },
        /** 辅助色：藕荷粉 / 杏黄 / 天青 / 竹青 */
        lotus: { 100: '#fbe9ef', 200: '#f6cfdd', 300: '#efaec4', 400: '#e285a5' },
        apricot: { 100: '#fdf0dd', 200: '#fbe0b8', 300: '#f7c983', 400: '#f0ab4e' },
        azure: { 100: '#e8f3fb', 200: '#cbе5f7', 300: '#a2d0ef', 400: '#6fb2e3' },
        bamboo: { 100: '#eef7e4', 200: '#d8ecc2', 300: '#bcdf97', 400: '#97c965' },
        /** 兼容旧命名（原 brand 指向新主色） */
        brand: {
          50: '#f0faf6',
          100: '#d9f2e8',
          200: '#b3e5d3',
          300: '#83d1b6',
          400: '#57b898',
          500: '#38a07f',
          600: '#2a8065',
          700: '#246652',
          800: '#205244',
          900: '#1c4439',
        },
        surface: '#fdf8f0',
      },
      fontFamily: {
        /** 国风字体栈：优先楷体/宋体类，兼顾各端可读性 */
        hand: ['"Ma Shan Zheng"', '"STKaiti"', '"KaiTi"', '"Songti SC"', 'serif'],
        sans: ['"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        /** 纸片感阴影：低饱和、柔和扩散 */
        paper: '0 2px 6px -1px rgb(120 100 70 / 0.08), 0 10px 24px -8px rgb(120 100 70 / 0.12)',
        tear: '6px 0 18px -6px rgb(120 100 70 / 0.22)',
        card: '0 2px 10px -2px rgb(120 100 70 / 0.10)',
        soft: '0 4px 18px -4px rgb(56 160 127 / 0.14)',
        glow: '0 0 24px -2px rgb(247 201 131 / 0.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        /** 墨迹晕开 */
        'ink-spread': {
          '0%': { opacity: '0', transform: 'scale(0.85)' },
          '60%': { opacity: '1' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        /** 纸张轻微浮动 */
        'paper-float': {
          '0%,100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-6px) rotate(-0.6deg)' },
        },
        /** 撕拉片边缘的撕纸抖动 */
        'tear-shake': {
          '0%,100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-1.5px)' },
          '75%': { transform: 'translateX(1.5px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out both',
        'fade-in': 'fade-in 0.5s ease-out both',
        'ink-spread': 'ink-spread 0.6s cubic-bezier(0.34, 1.3, 0.64, 1) both',
        'paper-float': 'paper-float 6s ease-in-out infinite',
        'tear-shake': 'tear-shake 0.25s ease-in-out 2',
        shimmer: 'shimmer 2.5s linear infinite',
      },
      backgroundImage: {
        /** 纸纹：细密斜纹叠淡色，模拟宣纸/手绘纸质感 */
        'paper-grain':
          "repeating-linear-gradient(45deg, rgba(140,120,90,0.035) 0 1px, transparent 1px 4px), repeating-linear-gradient(-45deg, rgba(140,120,90,0.025) 0 1px, transparent 1px 6px)",
        'paper-grid':
          'linear-gradient(rgba(140,120,90,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(140,120,90,0.05) 1px, transparent 1px)',
      },
      backgroundSize: { 'paper-grid': '22px 22px' },
    },
  },
  plugins: [],
};
