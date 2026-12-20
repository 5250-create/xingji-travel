import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// Vite 配置：React 插件 + @ 路径别名
// GH_BASE：GitHub Pages 项目站点路径前缀（如 /xingji-travel/），本地开发留空即可
export default defineConfig({
  base: process.env.GH_BASE || '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
    // 支付相关请求代理到本项目的 Express 支付服务（npm run server，默认 3001）
    proxy: {
      '/api': {
        target: process.env.PAY_SERVER_ORIGIN || 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
});
