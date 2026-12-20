/**
 * 行迹 · 支付服务端（Express + alipay-sdk）
 * 端口默认 3001，前端通过 Vite 代理 /api 访问
 * 启动：npm run server     （或 node server/index.mjs）
 */
import express from 'express';
import { createPayRouter, payErrorHandler } from './routes/pay.mjs';
import { loadStore } from './order-store.mjs';
import { getAlipayConfig } from './alipay-config.mjs';

const PORT = Number(process.env.PAY_SERVER_PORT || 3001);

loadStore();

const app = express();

// 本地开发允许前端 5173 直连调试（生产请收敛为实际域名）
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.PAY_CORS_ORIGIN || 'http://127.0.0.1:5173');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (req, res) => {
  let configured = false;
  try {
    getAlipayConfig();
    configured = true;
  } catch {
    configured = false;
  }
  res.json({ ok: true, service: 'xingji-pay', alipayConfigured: configured });
});

app.use('/api/pay', createPayRouter());

app.use(payErrorHandler);

app.listen(PORT, () => {
  console.log(`[xingji-pay] 支付服务已启动：http://127.0.0.1:${PORT}`);
  try {
    const config = getAlipayConfig();
    console.log(`[xingji-pay] 模式：${config.sandbox ? '沙箱' : '生产'}  网关：${config.gateway}`);
    console.log(`[xingji-pay] 同步回跳：${config.returnUrl}`);
    console.log(`[xingji-pay] 异步通知：${config.notifyUrl || '未配置（本地验收模式，使用交易查询兜底）'}`);
  } catch (err) {
    console.warn(`[xingji-pay] ${err.message}`);
  }
});
