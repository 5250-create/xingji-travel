/**
 * 行迹 · 生产单端口服务
 * ------------------------------------------------------------
 * 用于公网部署：一个端口同时托管
 *   1) 前端构建产物 dist/（含 SPA 路由回退，支持 /map /pay 等深链直接打开）
 *   2) 支付 API /api/pay（复用与本地开发完全相同的路由与订单逻辑）
 *
 * 监听 PORT 环境变量并绑定 0.0.0.0（发布沙箱/云平台的硬性要求）。
 * 启动：npm run start   （需先 npm run build 生成 dist/）
 */
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createPayRouter, payErrorHandler } from './routes/pay.mjs';
import { loadStore } from './order-store.mjs';
import { getAlipayConfig } from './alipay-config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const DIST = path.join(PROJECT_ROOT, 'dist');
const PORT = Number(process.env.PORT || 3000);

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('[xingji-prod] 缺少 dist/index.html，请先执行 npm run build');
  process.exit(1);
}

loadStore();

const app = express();

// 健康检查（不含密钥）
app.get('/api/health', (req, res) => {
  let alipayConfigured = false;
  try {
    getAlipayConfig();
    alipayConfigured = true;
  } catch {
    alipayConfigured = false;
  }
  res.json({ ok: true, service: 'xingji-pay', alipayConfigured });
});

// 支付 API（与本地 server/index.mjs 共用同一套路由）
app.use('/api/pay', createPayRouter());

// 未匹配的 /api 返回 JSON 404，避免被 SPA 回退成 index.html
app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, error: { code: 'API_NOT_FOUND', message: 'API not found' } });
});

// 支付路由错误统一处理（脱敏，5xx 不回显内部信息）
app.use(payErrorHandler);

// 静态资源（index:false → 交给下面的 SPA 回退统一处理根路径与深链）
app.use(express.static(DIST, { index: false }));

// SPA 回退：所有非 API 的 GET 请求返回 index.html，交由 react-router 接管
app.use((req, res) => {
  if (req.method !== 'GET') {
    return res.status(404).json({ ok: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
  }
  res.sendFile(path.join(DIST, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[xingji-prod] 行迹已启动：http://0.0.0.0:${PORT}`);
  console.log(`[xingji-prod] 静态目录：${DIST}`);
});
