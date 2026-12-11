// 词表引擎 v2：全部规则合成单条「最长优先」正则，一遍扫完，杜绝顺序截断
import fs from 'node:fs';

const litLen = (alt) => alt.replace(/\\[A-Za-z]/g, '').replace(/\[[^\]]*\]/g, '#').replace(/[(?:*+?^${}.\\]/g, '').length;

// 顶层 | 切分（跳过 [] 与 () 内部）
const splitAlts = (src) => {
  const out = []; let d = 0, cur = '';
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '\\') { cur += ch + (src[i + 1] || ''); i++; continue; }
    if (ch === '[') d++;
    else if (ch === ']') d--;
    else if (ch === '(') d++;
    else if (ch === ')') d--;
    if (ch === '|' && d === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur) out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
};

export const splitAtoms = (words) => {
  const best = new Map(); // alt -> {rep, flags, n}
  for (const w of words) {
    if (typeof w === 'string') continue;
    const alts = splitAlts(w.src);
    for (const a of alts) {
      const cur = best.get(a);
      // 同一词多处定义时，取「分支更少」的那条规则（更专指，语义更贴题面）
      if (!cur || alts.length < cur.n) best.set(a, { alt: a, rep: w.rep || '', flags: w.flags || 'g', n: alts.length });
    }
  }
  const pairs = [...best.values()];
  pairs.sort((x, y) => litLen(y.alt) - litLen(x.alt));
  return pairs;
};

// 统计一条分支里「捕获型」左括号数量（跳过转义与字符类），用于把捕获组序号对齐到替换串
const countGroups = (alt) => {
  let n = 0, inCls = false;
  for (let i = 0; i < alt.length; i++) {
    const ch = alt[i];
    if (ch === '\\') { i++; continue; }
    if (inCls) { if (ch === ']') inCls = false; continue; }
    if (ch === '[') { inCls = true; continue; }
    if (ch === '(' && alt[i + 1] !== '?') n++;
  }
  return n;
};

export function loadLexicon(file) {
  let raw = [];
  try { raw = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return { rules: [], re: null, reps: [], size: 0, alts: 0, file, missing: true }; }
  const pairs = splitAtoms(raw);
  const map = []; // 捕获组序号(0-based) -> 替换串
  let g = 0;
  for (const p of pairs) {
    map[g] = p.rep;
    g += 1 + countGroups(p.alt);
  }
  // ASCII 边缘独立词界护栏：
  // 1) ASCII 字符开头加前导 (?<![A-Za-z0-9_])，防 test1DMA / readDMA 标识符被切碎；
  // 2) ASCII 字符结尾，或「ASCII 开头 + 可选后缀 )?」（如 DMA\s*(?:卡|设备|板)?）加尾随 (?![A-Za-z0-9_])，防 smoke-gate / DMA_gate 被切碎。
  const guard = (a) => {
    let s = a;
    const startsAscii = /^[A-Za-z0-9]/.test(s);
    const endsAscii = /[A-Za-z0-9]$/.test(s);
    const optTrail = startsAscii && /\)\?$/.test(s);
    if (startsAscii) s = '(?<![A-Za-z0-9_])' + s;
    if (endsAscii || optTrail) s = s + '(?![A-Za-z0-9_])';
    return s;
  };
  // 每条分支用「捕获组」包一层：命中哪条分支由组号定位，替换串按组偏移表回填
  const body = pairs.map((p) => '(' + guard(p.alt) + ')').join('|');
  let re = null;
  try { re = new RegExp(body, 'gi'); } catch (e) { console.log('LEX-COMPILE-FAIL ' + e.message); }
  const rules = raw.map((w) => ({ re: new RegExp(splitAlts(w.src).map(guard).join('|'), w.flags || 'g'), rep: w.rep }));
  return { rules, re, reps: map, size: raw.length, alts: pairs.length, file };
}

export const rewriteText = (lex, s) => {
  if (!lex.re) {
    let o = s;
    for (const r of lex.rules) { try { o = o.replace(r.re, r.rep); } catch {} }
    return o;
  }
  const reps = lex.reps;
  return s.replace(lex.re, (...m) => {
    for (let i = 0; i < reps.length; i++) {
      if (m[1 + i] !== undefined && reps[i] !== undefined) return reps[i];
    }
    return m[0];
  });
};

export function applyLexicon(node, lex) {
  if (!lex) return 0;
  let hits = 0;
  const walk = (x) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) { for (const v of x) walk(v); return; }
    for (const k of Object.keys(x)) {
      if (k === 'text' && typeof x[k] === 'string') {
        const b = x[k];
        const o = rewriteText(lex, b);
        if (o !== b) hits++;
        x[k] = o;
      } else walk(x[k]);
    }
  };
  walk(node);
  return hits;
}
