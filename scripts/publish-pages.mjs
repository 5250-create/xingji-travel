/**
 * 把本地构建好的 dist 发布到 gh-pages 分支，并开启 GitHub Pages（分支源，无需 Actions）。
 * 用法：GH_TOKEN=xxx node scripts/publish-pages.mjs
 *
 * 背景：当前 PAT 只有 repo scope，没有 workflow scope，无法写入 .github/workflows/，
 * 因此改用「本地构建 + 分支源 Pages」方案，避开 Actions 工作流文件的权限限制。
 */
import fs from 'node:fs';
import path from 'node:path';

const TOKEN = process.env.GH_TOKEN;
const OWNER = '5250-create';
const REPO = 'xingji-travel';
const BRANCH = 'gh-pages';
const API = 'https://api.github.com';
const DIST = path.resolve(process.cwd(), 'dist');

if (!TOKEN) throw new Error('缺少 GH_TOKEN');
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  throw new Error('缺少 dist/index.html，请先执行 GH_BASE=/xingji-travel/ npm run build');
}

async function api(url, options = {}) {
  const res = await fetch(`${API}${url}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    throw new Error(`API ${url} 失败 (${res.status}): ${JSON.stringify(data).slice(0, 500)}`);
  }
  return data;
}

// 递归收集 dist 下所有文件
function walk(dir, prefix = '') {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    if (fs.statSync(abs).isDirectory()) out.push(...walk(abs, rel));
    else out.push(rel);
  }
  return out;
}

const files = walk(DIST);
console.log(`待发布静态文件数：${files.length}`);

// 1. 为每个文件创建 blob
const tree = [];
for (const rel of files) {
  const abs = path.join(DIST, rel);
  const content = fs.readFileSync(abs);
  const blob = await api(`/repos/${OWNER}/${REPO}/git/blobs`, {
    method: 'POST',
    body: JSON.stringify({ content: content.toString('base64'), encoding: 'base64' }),
  });
  tree.push({ path: rel, mode: '100644', type: 'blob', sha: blob.sha });
}
console.log('  blobs 创建完成');

// 2. 创建新 tree（gh-pages 是孤立分支，不需要 base_tree）
const newTree = await api(`/repos/${OWNER}/${REPO}/git/trees`, {
  method: 'POST',
  body: JSON.stringify({ tree }),
});

// 3. 创建 commit
const commit = await api(`/repos/${OWNER}/${REPO}/git/commits`, {
  method: 'POST',
  body: JSON.stringify({
    message: `Publish XingJi travel site (${new Date().toISOString()})`,
    tree: newTree.sha,
    parents: [],
  }),
});

// 4. 创建或更新 gh-pages 分支 ref
let existed = false;
try {
  await api(`/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`);
  existed = true;
} catch {
  existed = false;
}
if (existed) {
  await api(`/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha, force: true }),
  });
  console.log(`  更新 gh-pages 分支 → ${commit.sha.slice(0, 8)}`);
} else {
  await api(`/repos/${OWNER}/${REPO}/git/refs`, {
    method: 'POST',
    body: JSON.stringify({ ref: `refs/heads/${BRANCH}`, sha: commit.sha }),
  });
  console.log(`  创建 gh-pages 分支 → ${commit.sha.slice(0, 8)}`);
}

// 5. 开启 / 确认 GitHub Pages（分支源）
let pages;
try {
  pages = await api(`/repos/${OWNER}/${REPO}/pages`, {
    method: 'POST',
    body: JSON.stringify({
      build_type: 'legacy',
      source: { branch: BRANCH, path: '/' },
    }),
  });
} catch (e) {
  // 409 = 已开启，直接读取现有配置即可；PATCH 该接口在部分情况下返回 404，不作为失败处理
  if (e.message.includes('(409)') || e.message.includes('already')) {
    pages = await api(`/repos/${OWNER}/${REPO}/pages`);
  } else {
    throw e;
  }
}
console.log(`\n✓ GitHub Pages 状态：${pages.status} · ${pages.html_url}`);
console.log(`  源：${pages.source?.branch}:${pages.source?.path}`);

console.log(`站点地址：https://${OWNER}.github.io/${REPO}/`);
