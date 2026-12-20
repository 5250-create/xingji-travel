// 修复单引号字符串内的英文撇号：内容型 ' → \'，结构型保留
// 规则：处于字符串内时，' 后紧跟 ,)]?;:}+& 或行尾，或空格后紧跟这些结构符 → 视为闭引号；否则为内容撇号
import { readFileSync, writeFileSync } from 'node:fs';

const files = [
  'src/mock/cities.ts', 'src/mock/banners.ts', 'src/mock/attractions.ts',
  'src/mock/provinces.ts', 'src/mock/notes.ts',
];
const STRUCT = new Set([',', ')', ']', '?', ':', ';', '}', '+', '&']);

/** 判断位置 i 的 ' 是否为字符串闭合引号 */
function isClosing(line, i) {
  let j = i + 1;
  if (j >= line.length) return true;
  if (STRUCT.has(line[j])) return true;
  if (line[j] === ' ' || line[j] === '\t') {
    while (j < line.length && (line[j] === ' ' || line[j] === '\t')) j++;
    if (j >= line.length || STRUCT.has(line[j])) return true;
  }
  return false;
}

function fixLine(line) {
  let out = '', inStr = false, changed = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (!inStr) {
      if (ch === "'") inStr = true;
      out += ch;
    } else if (ch === '\\') { // 保留既有转义
      out += ch + (line[i + 1] ?? ''); i++;
    } else if (ch === "'") {
      if (isClosing(line, i)) { inStr = false; out += ch; }
      else { out += "\\'"; changed = true; }
    } else out += ch;
  }
  return { line: out, changed, unterminated: inStr };
}

for (const f of files) {
  const lines = readFileSync(f, 'utf8').split('\n');
  let fixed = 0;
  const out = lines.map((ln) => {
    // 仅处理疑似数据行：以 [ 开头的行，或 banner/字段的 En 赋值行，且行内确有字母撇号
    const isData = /^\s*\[/.test(ln) || /^\s*\w+En\s*:/.test(ln) || /^\s*\w+:\s*'/.test(ln);
    if (!isData || !/[a-zA-Z]'[a-zA-Z,.\s]/.test(ln)) return ln;
    const r = fixLine(ln);
    if (r.changed) fixed++;
    if (r.unterminated) console.log(`  ! 行内字符串未闭合: ${f}: ${ln.slice(0, 60)}`);
    return r.line;
  });
  writeFileSync(f, out.join('\n'), 'utf8');
  console.log(`${f}: fixed ${fixed} line(s)`);
}
