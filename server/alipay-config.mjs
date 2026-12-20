/**
 * 支付宝支付配置（AI 网页应用收款 / alipay.trade.page.pay）
 * ------------------------------------------------------------
 * 安全边界：
 * - 私钥只从环境变量 / .env 读取，禁止硬编码进代码或提交到仓库
 * - Node.js 必须使用 PKCS#1 格式应用私钥（appPrivatePkcsKey）
 * - 私钥值直接使用原始字符串，不添加 PEM 头尾、不做 Base64 二次编解码
 * - 配置缺失时明确失败，绝不回退示例值或占位密钥
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, '..');

/** 极简 .env 解析（避免额外依赖；已存在的环境变量优先） */
function loadEnvFile() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const text = line.trim();
    if (!text || text.startsWith('#')) continue;
    const idx = text.indexOf('=');
    if (idx < 0) continue;
    const key = text.slice(0, idx).trim();
    let value = text.slice(idx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}
loadEnvFile();

export const SANDBOX_GATEWAY = 'https://openapi-sandbox.dl.alipaydev.com/gateway.do';
export const PRODUCTION_GATEWAY = 'https://openapi.alipay.com/gateway.do';

/**
 * 校验私钥形态：只做形态提示，不做任何改写。
 * 支付宝开放平台导出的应用私钥为单行 Base64（无 PEM 头尾），SDK 直接使用原值。
 */
function inspectPrivateKey(key) {
  if (/-----BEGIN/.test(key) || /-----END/.test(key)) {
    // 不改写内容，仅提示：带 PEM 头尾通常来自错误的复制方式
    console.warn('[alipay] 私钥包含 PEM 头尾，请确认使用的是开放平台导出的原始私钥字符串（无头尾、无换行污染）');
  }
  if (/\s/.test(key.trim())) {
    console.warn('[alipay] 私钥中包含空白字符，请确认复制过程未引入换行或空格');
  }
}

/**
 * 读取并校验运行时支付配置
 * @returns {{appId:string,privateKey:string,alipayPublicKey:string,gateway:string,signType:'RSA2',sandbox:boolean,returnUrl:string,notifyUrl:string,sellerId:string,sellerEmail:string}}
 */
export function getAlipayConfig() {
  const appId = (process.env.ALIPAY_APP_ID || '').trim();
  const privateKey = (process.env.ALIPAY_APP_PRIVATE_KEY || '').trim();
  const alipayPublicKey = (process.env.ALIPAY_PUBLIC_KEY || '').trim();

  const missing = [];
  if (!appId) missing.push('ALIPAY_APP_ID');
  if (!privateKey) missing.push('ALIPAY_APP_PRIVATE_KEY');
  if (!alipayPublicKey) missing.push('ALIPAY_PUBLIC_KEY');
  if (missing.length) {
    // 明确失败：禁止回退示例值或占位密钥
    const err = new Error(`支付宝配置缺失：${missing.join('、')}。请复制 .env.example 为 .env 并填写真实值`);
    err.code = 'ALIPAY_CONFIG_MISSING';
    throw err;
  }
  inspectPrivateKey(privateKey);

  const sandbox = (process.env.ALIPAY_SANDBOX || 'true').trim().toLowerCase() !== 'false';
  const gateway = (process.env.ALIPAY_GATEWAY || '').trim() || (sandbox ? SANDBOX_GATEWAY : PRODUCTION_GATEWAY);

  return {
    appId,
    privateKey,
    alipayPublicKey,
    gateway,
    signType: 'RSA2',
    sandbox,
    // 同步回跳：必须指向本项目真实可访问的 GET 路由（前端 /pay/return）
    returnUrl: (process.env.ALIPAY_RETURN_URL || 'http://127.0.0.1:5173/pay/return').trim(),
    // 异步通知：本地无公网 HTTPS 地址时可留空，代码将自动省略该字段（不传占位值）
    notifyUrl: (process.env.ALIPAY_NOTIFY_URL || '').trim(),
    sellerId: (process.env.ALIPAY_SELLER_ID || '').trim(),
    sellerEmail: (process.env.ALIPAY_SELLER_EMAIL || '').trim(),
  };
}

/** 供 SDK 使用的配置对象（键名与 alipay-sdk v4 一致） */
export function toSdkConfig(config) {
  return {
    appId: config.appId,
    privateKey: config.privateKey,
    alipayPublicKey: config.alipayPublicKey,
    gateway: config.gateway,
    signType: config.signType,
  };
}
