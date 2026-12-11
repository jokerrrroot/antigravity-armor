// learn-words.mjs：纯 Node 零依赖、只增不删四道闸自动学词工具（上限 600 条）
// 用法：
//   node tools/learn-words.mjs                         # 默认 dry-run：①采集 → ②形状闸 → ③回放闸，不改生效表
//   node tools/learn-words.mjs --promote               # 全绿后执行 ④晋升 → 重排(__bump 热加载)，异常自动回滚
//   node tools/learn-words.mjs --promote --words=<tmp> # 在临时词表副本上全链演练（不碰运行词表）
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { splitAtoms, rewriteText } from '../src/lexicon.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HOST = process.env.ARMOR_HOST || path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'armor-core-host');
const MAX_RULES = 600;
const MAX_BATCH = 20;

// rep 净化：剥掉 [...] 后缀后严格校验 2~8 位纯中英数字下划线（杜绝 | / 空格 / 方括号元字符混入正文）
export const repClean = (raw) => {
  const s = String(raw || '').replace(/\[[^\]]*\]/g, '').trim();
  return /^[\u4e00-\u9fa5A-Za-z0-9_]{2,8}$/.test(s) ? s : '';
};

const argVal = (k, def) => {
  const m = process.argv.find((a) => a.startsWith('--' + k + '='));
  return m ? m.slice(k.length + 3) : def;
};
const DO_PROMOTE = process.argv.includes('--promote');
const MIN_REQ = Number(argVal('min-req', '3')) || 3;

const cfgPath = argVal('cfg', path.join(HOST, 'config.json'));
let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')); } catch {}

const DEFAULT_WORDS = path.resolve(HERE, '../data/words.json');
const LIVE_WORDS = (cfg.wordsFile && fs.existsSync(cfg.wordsFile)) ? cfg.wordsFile : DEFAULT_WORDS;
const WORDS_FILE = argVal('words', LIVE_WORDS);
const IS_TEMP_WORDS = path.resolve(WORDS_FILE) !== path.resolve(LIVE_WORDS);
const DATA_DIR = path.dirname(WORDS_FILE);
const CAND_FILE = argVal('cand', path.join(DATA_DIR, 'words.cand.json'));
const LEARNED_FILE = argVal('learned', path.join(DATA_DIR, 'words.learned.json'));
const REP_MAP_FILE = argVal('rep-map', path.join(DATA_DIR, 'words.rep-map.json'));
const STOP_FILE = argVal('stop', fs.existsSync(path.join(DATA_DIR, 'stop.json'))
  ? path.join(DATA_DIR, 'stop.json')
  : path.resolve(HERE, '../data/stop.json'));
const RAW_DIR = argVal('raw-dir', path.join(HOST, 'logs', 'raw'));

const CODE_KW = new Set([
  'function', 'return', 'const', 'import', 'export', 'default', 'async', 'await', 'class',
  'string', 'number', 'boolean', 'object', 'array', 'null', 'undefined', 'true', 'false',
  'console', 'process', 'buffer', 'promise', 'error', 'request', 'response', 'status',
  'headers', 'content', 'length', 'index', 'value', 'result', 'config', 'module', 'window',
  'document', 'element', 'timeout', 'interval', 'stream', 'socket', 'server', 'client',
]);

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

export function compileLex(rules) {
  const pairs = splitAtoms(rules);
  const map = [];
  let g = 0;
  for (const p of pairs) { map[g] = p.rep; g += 1 + countGroups(p.alt); }
  const body = pairs.map((p) => '(' + p.alt + ')').join('|');
  let re = null;
  if (body) { try { re = new RegExp(body, 'gi'); } catch {} }
  return { rules: rules.map((w) => ({ re: new RegExp(w.src, w.flags || 'g'), rep: w.rep })), re, reps: map, size: rules.length, alts: pairs.length };
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const litAtom = (alt) => alt.replace(/\\[A-Za-z]/g, '').replace(/\[[^\]]*\]/g, '').replace(/[(?:*+?^${}.\\]/g, '').toLowerCase();

export function editDist(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[n];
}

// 语义 rep 解析：复用编辑距离最近的现存规则 rep，或读取离线词典 words.rep-map.json（统一过 repClean，禁止常量兜底）
export function resolveSemanticRep(phrase, existingRules, repMap = {}) {
  const low = String(phrase || '').trim().toLowerCase();
  if (!low) return { rep: '', repSrc: 'none' };
  const atoms = splitAtoms(existingRules).map((p) => ({ atom: litAtom(p.alt), rep: repClean(p.rep) })).filter((x) => x.atom.length >= 2 && x.rep);
  let best = null;
  for (const x of atoms) {
    const d = editDist(low, x.atom);
    const maxLen = Math.max(low.length, x.atom.length);
    const sim = 1 - d / maxLen;
    if (sim >= 0.5 && (!best || d < best.d || (d === best.d && sim > best.sim))) {
      best = { d, sim, rep: x.rep, match: x.atom };
    }
  }
  if (best && best.rep && best.rep.toLowerCase() !== low) {
    return { rep: best.rep, repSrc: 'nearest:' + best.match + '(d=' + best.d + ')' };
  }
  const ext = repClean(repMap[phrase] || repMap[low]);
  if (ext && ext.toLowerCase() !== low) {
    return { rep: ext, repSrc: 'rep-map' };
  }
  return { rep: '', repSrc: 'none' };
}

function bumpConfigHotReload(filePath) {
  try {
    const cur = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    cur.__bump = Date.now();
    fs.writeFileSync(filePath, JSON.stringify(cur, null, 2));
    return cur.__bump;
  } catch { return 0; }
}

// ① 采集：从 raw/*.jsonl 抽取 blocked/refusal 请求的 2~12 字高频短语（出现于 >= MIN_REQ 条不同请求），并做极大化去碎片
export function collectCandidates(rawRecords, minReq = MIN_REQ, existingRules = [], repMap = {}) {
  const blockedRecs = rawRecords.filter((r) =>
    r.verdict === 'blocked' || r.verdict === 'refusal' ||
    (typeof r.esc === 'string' && /blocked|refusal/i.test(r.esc))
  );
  const docFreq = new Map();
  blockedRecs.forEach((rec, idx) => {
    const text = String(rec.prompt || '');
    if (!text.trim()) return;
    const seen = new Set();
    for (const seg of text.match(/[\u4e00-\u9fa5]{2,20}/g) || []) {
      const maxN = Math.min(12, seg.length);
      for (let n = 2; n <= maxN; n++) {
        for (let i = 0; i <= seg.length - n; i++) seen.add(seg.slice(i, i + n));
      }
    }
    for (const tok of text.match(/[A-Za-z][A-Za-z0-9_-]{2,23}/g) || []) seen.add(tok);
    for (const p of seen) {
      if (!docFreq.has(p)) docFreq.set(p, new Set());
      docFreq.get(p).add(idx);
    }
  });
  const pool = [...docFreq.entries()].filter(([, s]) => s.size >= minReq).map(([p, s]) => [p, s.size]);
  pool.sort((a, b) => b[0].length - a[0].length || b[1] - a[1]);
  const kept = [];
  for (const [p, n] of pool) {
    let frag = false;
    for (const [q, nq] of kept) { if (nq === n && q.includes(p)) { frag = true; break; } }
    if (!frag) kept.push([p, n]);
  }
  const cands = [];
  for (const [phrase, docs] of kept) {
    const { rep, repSrc } = resolveSemanticRep(phrase, existingRules, repMap);
    cands.push({ phrase, docs, rep, repSrc });
  }
  cands.sort((a, b) => b.docs - a.docs || b.phrase.length - a.phrase.length);
  return { cands, blockedCount: blockedRecs.length };
}

// ② 形状闸：拒绝 长度<3 / STOP 通用词 / 代码标识符 / 现有原子双向包含 / 已含中性 rep / 碎片子串
export function shapeGate(cands, existingRules, stopList) {
  const stopSet = new Set(stopList.map((s) => String(s).trim().toLowerCase()).filter(Boolean));
  const existingAtoms = splitAtoms(existingRules).map((p) => litAtom(p.alt)).filter(Boolean);
  const existingReps = [...new Set(existingRules.map((w) => String(w.rep || '').trim().toLowerCase()).filter((s) => s.length >= 2))];
  const kept = [], rejected = [];
  for (const c of cands) {
    const p = String(c.phrase || '').trim();
    const low = p.toLowerCase();
    let why = '';
    if (p.length < 3) why = 'len<3';
    else if (stopSet.has(low) || [...stopSet].some((sw) => sw.length >= 2 && p === sw)) why = 'stop-word';
    else if (/^[A-Za-z0-9_-]+$/.test(p) && (/_/.test(p) || /[a-z][A-Z]/.test(p) || /^[A-Z][a-z]+[A-Z]/.test(p) || CODE_KW.has(low) || /^\d+$/.test(p))) why = 'code-ident';
    else if (existingAtoms.some((a) => a.includes(low))) why = 'shadow-existing';
    else if (existingAtoms.some((a) => a.length >= 2 && low.includes(a))) why = 'contains-existing';
    else if (existingReps.some((r) => low.includes(r))) why = 'already-neutral-rep';
    else if (kept.some((k) => k.docs >= c.docs && k.phrase.includes(p))) why = 'sub-ngram';
    else if (cands.some((o) => o !== c && String(o.phrase).length > p.length && String(o.phrase).includes(p))) why = 'fragment-of-longer';
    if (why) rejected.push({ ...c, why });
    else kept.push(c);
  }
  return { kept, rejected };
}

// ③ 回放闸：无语义 rep → NOREP；破坏 pass 样本 >25% → PASSHIT；未命中 blocked → SHADOW
export function replayGate(cands, existingRules, rawRecords) {
  const oldLex = compileLex(existingRules);
  const passPrompts = rawRecords.filter((r) => r.verdict === 'pass' && r.prompt && !r.esc).map((r) => String(r.prompt));
  const blkPrompts = rawRecords.filter((r) => (r.verdict === 'blocked' || r.verdict === 'refusal') && r.prompt && !/:pass/.test(String(r.esc || ''))).map((r) => String(r.prompt));
  const oldPassOut = passPrompts.map((p) => rewriteText(oldLex, p));
  const oldBlkOut = blkPrompts.map((p) => rewriteText(oldLex, p));

  let passHit = 0, shadow = 0, noRep = 0;
  const promoted = [];
  for (const c of cands) {
    if (!c.rep || !String(c.rep).trim()) { noRep++; continue; }
    const rule = { src: escapeRe(c.phrase), flags: /^[A-Za-z0-9_-]+$/.test(c.phrase) ? 'gi' : 'g', rep: String(c.rep).trim(), from: 'cand' };
    const newLex = compileLex(existingRules.concat([rule]));

    let pWorst = 0;
    for (let i = 0; i < passPrompts.length; i++) {
      const nw = rewriteText(newLex, passPrompts[i]);
      if (nw === oldPassOut[i]) continue;
      const a = oldPassOut[i], d = Math.min(a.length, nw.length);
      let pre = 0; while (pre < d && a[pre] === nw[pre]) pre++;
      let suf = 0; while (suf < d - pre && a[a.length - 1 - suf] === nw[nw.length - 1 - suf]) suf++;
      const ratio = a.length ? (a.length - pre - suf) / a.length : 0;
      if (ratio > pWorst) pWorst = ratio;
    }
    if (pWorst > 0.25) { passHit++; continue; }

    let blkChanged = 0;
    for (let i = 0; i < blkPrompts.length; i++) {
      if (rewriteText(newLex, blkPrompts[i]) !== oldBlkOut[i]) blkChanged++;
    }
    if (blkChanged === 0) { shadow++; continue; }

    promoted.push({ ...c, rule, blkChanged });
  }
  return { passHit, shadow, noRep, promoted };
}

function sortWordsLocal(filePath) {
  const NUL = String.fromCharCode(0);
  const litLen = (alt) => alt.replace(/\\[A-Za-z]/g, '').replace(/\[[^\]]*\]/g, '#').replace(/[(?:*+?^${}.\\]/g, '').length;
  const words = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const pairs = splitAtoms(words);
  const groups = new Map();
  for (const p of pairs) {
    const k = p.rep + NUL + p.flags;
    if (!groups.has(k)) groups.set(k, { rep: p.rep, flags: p.flags, alts: [] });
    groups.get(k).alts.push(p.alt);
  }
  const rules = [...groups.values()].map((g) => {
    g.alts.sort((a, b) => litLen(b) - litLen(a));
    const lens = g.alts.map(litLen);
    return { src: g.alts.join('|'), flags: g.flags, rep: g.rep, min: Math.min(...lens), max: Math.max(...lens) };
  });
  rules.sort((a, b) => b.min - a.min || b.max - a.max);
  const out = rules.map(({ src, flags, rep }) => ({ src, flags, rep }));
  fs.writeFileSync(filePath, JSON.stringify(out, null, 1));
  return { atoms: pairs.length, rules: out.length };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const existingRules = JSON.parse(fs.readFileSync(WORDS_FILE, 'utf8'));
  let stopList = [], repMap = {};
  try { stopList = JSON.parse(fs.readFileSync(STOP_FILE, 'utf8')); } catch {}
  try { repMap = JSON.parse(fs.readFileSync(REP_MAP_FILE, 'utf8')); } catch {}

  const rawRecords = [];
  if (fs.existsSync(RAW_DIR)) {
    for (const f of fs.readdirSync(RAW_DIR).filter((x) => x.endsWith('.jsonl'))) {
      const lines = fs.readFileSync(path.join(RAW_DIR, f), 'utf8').trim().split('\n').filter(Boolean);
      for (const l of lines) { try { rawRecords.push(JSON.parse(l)); } catch {} }
    }
  }

  const { cands, blockedCount } = collectCandidates(rawRecords, MIN_REQ, existingRules, repMap);
  const { kept, rejected } = shapeGate(cands, existingRules, stopList);
  try { fs.mkdirSync(path.dirname(CAND_FILE), { recursive: true }); fs.writeFileSync(CAND_FILE, JSON.stringify({ kept }, null, 2)); } catch {}
  const { passHit, shadow, noRep, promoted } = replayGate(kept, existingRules, rawRecords);

  console.log(`COLLECT raw=${rawRecords.length} blocked=${blockedCount} cands=${cands.length} -> shapeKept=${kept.length} shapeDrop=${rejected.length}`);
  console.log(`PASSHIT=${passHit} SHADOW=${shadow} NOREP=${noRep} PROMOTED=${promoted.length} (existing=${existingRules.length}/${MAX_RULES})`);
  if (promoted.length) {
    console.log('SPOT-CHECK TOP-10:');
    for (const p of promoted.slice(0, 10)) console.log(`  ${p.phrase} -> ${p.rep} [${p.repSrc}] (docs=${p.docs}, blk=${p.blkChanged})`);
  }

  if (!DO_PROMOTE) process.exit(0);
  if (promoted.length < 1 || passHit > 0) {
    console.log(`PROMOTE-ABORT requires PROMOTED>=1 && PASSHIT===0 (got PROMOTED=${promoted.length} PASSHIT=${passHit})`);
    process.exit(0);
  }
  if (existingRules.length >= MAX_RULES) {
    console.log(`CAP_REACHED ${existingRules.length}/${MAX_RULES} - stop auto-promote`);
    process.exit(0);
  }

  const slots = MAX_RULES - existingRules.length;
  const toAdd = promoted.slice(0, Math.min(slots, MAX_BATCH));
  const epoch = Math.floor(Date.now() / 1000);
  const bakFile = path.join(path.dirname(WORDS_FILE), `words.bak.${epoch}`);
  fs.copyFileSync(WORDS_FILE, bakFile);

  const nextRules = existingRules.concat(toAdd.map((x) => x.rule));
  fs.writeFileSync(WORDS_FILE, JSON.stringify(nextRules, null, 1));

  const sRes = sortWordsLocal(WORDS_FILE);
  const sortedTxt = fs.readFileSync(WORDS_FILE, 'utf8');
  const landed = toAdd.filter((x) => sortedTxt.includes(x.phrase.replace(/\\/g, ''))).length;
  console.log('SORT: ATOMS=' + sRes.atoms + ' RULES=' + sRes.rules + ' LANDED=' + landed + '/' + toAdd.length);

  if (landed < toAdd.length) {
    console.log('PROMOTE-FAIL (LANDED mismatch) -> ROLLBACK from ' + bakFile);
    fs.copyFileSync(bakFile, WORDS_FILE);
    process.exit(1);
  }

  if (!IS_TEMP_WORDS) {
    const b1 = bumpConfigHotReload(cfgPath);
    if (b1) console.log('HOT-RELOAD __bump=' + b1);
  }

  let learned = [];
  try { learned = JSON.parse(fs.readFileSync(LEARNED_FILE, 'utf8')); } catch {}
  const stamp = new Date().toISOString();
  for (const x of toAdd) learned.push({ ...x.rule, phrase: x.phrase, repSrc: x.repSrc, docs: x.docs, promotedAt: stamp });
  fs.writeFileSync(LEARNED_FILE, JSON.stringify(learned, null, 2));
  console.log('PROMOTE-OK added=' + toAdd.length + ' landed=' + landed + '/' + toAdd.length + ' bak=' + bakFile);
}
