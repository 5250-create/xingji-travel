/**
 * 用 GitHub REST API 把当前项目源码推送到仓库（绕开本机 git 代理问题）。
 * 用法：GH_TOKEN=xxx node scripts/push-to-github.mjs
 * 原理：创建 blobs → 创建 tree → 创建 commit → 更新 main 分支 ref。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const TOKEN = process.env.GH_TOKEN;
const OWNER = '5250-create';
const REPO = 'xingji-travel';
const BRANCH = 'main';
const API = 'https://api.github.com';

if (!TOKEN) throw new Error('缺少 GH_TOKEN');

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

// 用 git ls-files 拿到待提交文件（已排除 node_modules/dist/.env 等）
const root = process.cwd();
const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split(/\r?\n/)
  .map((f) => f.trim())
  // 排除站点打包产物、本地数据，以及当前 token 无 workflow scope 无法写入的 Actions 目录
  .filter((f) => f && !/\.zip$/i.test(f) && !/(^|\/)server\/data\//.test(f) && !f.startsWith('.github/workflows/'));

console.log(`待上传文件数：${files.length}`);

// 1. 为每个文件创建 blob
const tree = [];
for (const rel of files) {
  const abs = path.join(root, rel);
  const content = fs.readFileSync(abs);
  const base64 = content.toString('base64');
  const blob = await api(`/repos/${OWNER}/${REPO}/git/blobs`, {
    method: 'POST',
    body: JSON.stringify({ content: base64, encoding: 'base64' }),
  });
  tree.push({ path: rel, mode: '100644', type: 'blob', sha: blob.sha });
  console.log(`  blob: ${rel}`);
}

// 2. 获取当前 main 分支最新 commit（用于 parent 与 base_tree）
let parent = null;
let baseTree = null;
try {
  const ref = await api(`/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`);
  parent = ref.object.sha;
  // base_tree 必须是 tree SHA，不能直接传 commit SHA（否则 404）
  const parentCommit = await api(`/repos/${OWNER}/${REPO}/git/commits/${parent}`);
  // GET /git/commits/{sha} 返回体里的 tree 在顶层（不是 commit.tree）
  baseTree = parentCommit.tree.sha;
  console.log(`基于已有 commit ${parent.slice(0, 8)} / tree ${baseTree.slice(0, 8)}`);
} catch (e) {
  console.log('仓库为空或无法读取父提交，创建首个 commit:', e.message);
}

// 3. 创建 tree
const treeBody = { tree };
if (baseTree) treeBody.base_tree = baseTree;
const newTree = await api(`/repos/${OWNER}/${REPO}/git/trees`, {
  method: 'POST',
  body: JSON.stringify(treeBody),
});

// 4. 创建 commit
const commit = await api(`/repos/${OWNER}/${REPO}/git/commits`, {
  method: 'POST',
  body: JSON.stringify({
    message: 'Deploy XingJi travel site to GitHub Pages',
    tree: newTree.sha,
    parents: parent ? [parent] : [],
  }),
});

// 5. 更新 ref
if (parent) {
  await api(`/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha, force: true }),
  });
} else {
  await api(`/repos/${OWNER}/${REPO}/git/refs`, {
    method: 'POST',
    body: JSON.stringify({ ref: `refs/heads/${BRANCH}`, sha: commit.sha }),
  });
}

console.log(`\n✓ 推送完成 commit ${commit.sha.slice(0, 8)}`);
console.log(`仓库地址：https://github.com/${OWNER}/${REPO}`);
