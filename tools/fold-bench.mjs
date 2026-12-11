// tools/fold-bench.mjs — P2 真实差值统计（按 inBytesPre - inBytes 与 turns 分层）+ 离线结构安全核验
// 用法：node tools/fold-bench.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { foldToolResp } from '../src/server.mjs';
import { loadLexicon } from '../src/lexicon.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HOST = process.env.ARMOR_HOST || path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'armor-core-host');
const WORDS = path.resolve(HERE, '../data/words.json');
const lex = loadLexicon(WORDS);

const countFn = (cs) => {
  let calls = 0, resps = 0, sigs = [];
  for (const c of (cs || [])) for (const p of (c.parts || [])) {
    if (p && p.functionCall) calls++;
    if (p && p.functionResponse) resps++;
    if (p && p.thoughtSignature) sigs.push(p.thoughtSignature);
  }
  return { calls, resps, sigs };
};

const p50 = (arr) => {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};
const bucketOf = (t) => (t < 20 ? '<20' : t < 60 ? '20-60' : t <= 120 ? '60-120' : '>120');

// 1. 离线结构安全核验
const sampleFiles = [];
for (const f of ['big.json', 'last-generate.json']) {
  const fp = path.join(HOST, 'logs', f);
  if (fs.existsSync(fp)) sampleFiles.push(fp);
}
let orphanTotal = 0, callsEq = 0, sigEq = 0, checked = 0;
for (const fp of sampleFiles) {
  let obj;
  try { obj = JSON.parse(fs.readFileSync(fp, 'utf8')); } catch { continue; }
  const r0 = obj.request || obj;
  if (!Array.isArray(r0.contents)) continue;
  checked++;
  const pre = countFn(r0.contents);
  const clone = JSON.parse(JSON.stringify(obj));
  const r1 = clone.request || clone;
  foldToolResp(r1, { foldEnable: true, foldOldTurns: 4, foldMinBytes: 4096, foldHead: 500, foldTail: 300 }, lex);
  const post = countFn(r1.contents);
  orphanTotal += Math.abs(post.calls - post.resps);
  if (pre.calls === post.calls && pre.resps === post.resps) callsEq++;
  if (JSON.stringify(pre.sigs) === JSON.stringify(post.sigs)) sigEq++;
}
console.log(`[SAFETY_CHECK] checked=${checked} ORPHAN_TOTAL=${orphanTotal} CALLS_EQ=${callsEq}/${checked} SIG_EQ=${sigEq}/${checked}`);

// 2. 真实运行指标统计
const mFile = path.join(HOST, 'logs', 'metrics.jsonl');
if (!fs.existsSync(mFile)) {
  console.log('[LIVE_FOLD_METRICS] no metrics.jsonl found at ' + mFile);
  process.exit(0);
}
const allGen = fs.readFileSync(mFile, 'utf8').trim().split(/\r?\n/)
  .map((l) => { try { return JSON.parse(l); } catch { return null; } })
  .filter((x) => x && x.op === 'generate' && x.status === 200);

const newRows = allGen.filter((x) => typeof x.inBytesPre === 'number' && x.inBytesPre > 0);
const foldedNew = newRows.filter((x) => x.fold && typeof x.fold === 'object' && x.fold.n > 0);
console.log(`\n[LIVE_FOLD_METRICS] total_gen=${allGen.length} | new_schema_n=${newRows.length} | folded_n=${foldedNew.length}`);
console.log('BUCKET   N_FOLD  N_UNFOLD  IN_DROP_P50  FR_DROP_P50  FR>=40%   TTFB_UNFOLD  TTFB_FOLD  TTFB_DELTA');
for (const b of ['<20', '20-60', '60-120', '>120']) {
  const fRows = foldedNew.filter((x) => bucketOf(x.turns || 0) === b);
  const uRows = newRows.filter((x) => !(x.fold && typeof x.fold === 'object' && x.fold.n > 0) && bucketOf(x.turns || 0) === b);
  if (!fRows.length && !uRows.length) continue;
  const inDrops = fRows.map((x) => (1 - x.inBytes / x.inBytesPre) * 100);
  const frDrops = fRows.filter((x) => x.fold.frBefore > 0).map((x) => (1 - x.fold.frAfter / x.fold.frBefore) * 100);
  const frGe40 = frDrops.filter((d) => d >= 40).length;
  const tUn = p50(uRows.map((x) => x.ttfb || 0));
  const tFo = p50(fRows.map((x) => x.ttfb || 0));
  const delta = (tUn > 0 && tFo > 0) ? (((tFo - tUn) / tUn) * 100).toFixed(1) + '%' : 'pending';
  console.log(
    b.padEnd(8), String(fRows.length).padStart(6), String(uRows.length).padStart(9),
    (fRows.length ? p50(inDrops).toFixed(1) + '%' : '-').padStart(12),
    (frDrops.length ? p50(frDrops).toFixed(1) + '%' : '-').padStart(12),
    (frDrops.length ? `${frGe40}/${frDrops.length}` : '-').padStart(9),
    (tUn ? tUn + 'ms' : '-').padStart(12), (tFo ? tFo + 'ms' : '-').padStart(10), delta.padStart(11)
  );
}

const estUpCalls = (x) => {
  if (typeof x.upCalls === 'number' && x.upCalls > 0) return x.upCalls;
  const esc = String(x.esc || '');
  return (x.at || 0) + 1 + (esc.includes('[hedge:pri]') ? 1 : 0) + (esc.includes('[splice:') ? 1 : 0);
};
const statAt0 = (label, arr) => {
  const n = arr.length;
  const pure = arr.filter((x) => x.at === 0 && !x.esc).length;
  const passN = arr.filter((x) => x.v === 'pass').length;
  const hWin = arr.filter((x) => String(x.esc || '').includes('[hedge:win]')).length;
  const hPri = arr.filter((x) => String(x.esc || '').includes('[hedge:pri]')).length;
  const dedupN = arr.filter((x) => x.dedup).length;
  const escOther = arr.filter((x) => x.esc && !String(x.esc).includes('[hedge:')).length;
  const upSum = arr.reduce((s, x) => s + estUpCalls(x), 0);
  const amp = n ? (upSum / n).toFixed(2) : '0.00';
  const at0Pct = n ? (pure * 100 / n).toFixed(1) : '0.0';
  const passPct = n ? (passN * 100 / n).toFixed(1) : '0.0';
  console.log(`  ${label.padEnd(24)} n=${String(n).padStart(3)} | amp=${amp} | at0_no_esc=${pure}/${n} (${at0Pct}%) | pass=${passPct}% | hWin=${hWin} hPri=${hPri} dedup=${dedupN} other=${escOther}`);
  return { n, amp: n ? upSum / n : 0, at0: n ? pure / n : 0, pass: n ? passN / n : 0, hWin, hPri };
};
console.log('\n[AT0_FIRST_PASS_AUDIT]');
const st50 = statAt0('last_50_generate', allGen.slice(-50));
let lastStartTs = '';
try {
  const sup = fs.readFileSync(path.join(HOST, 'logs-supervise.txt'), 'utf8').trim().split(/\r?\n/);
  const lastChild = [...sup].reverse().find((l) => l.includes('CHILD pid='));
  if (lastChild) lastStartTs = lastChild.split(' ')[0];
} catch {}
const curWin = lastStartTs ? allGen.filter((x) => String(x.t || '') >= lastStartTs) : allGen.slice(-50);
const st = lastStartTs ? statAt0('since_last_restart', curWin) : st50;
const hTotal = st.hWin + st.hPri;
const winRate = hTotal ? st.hWin / hTotal : 0;
const ampLimit = winRate >= 0.20 ? 1.25 : 1.05;
const ampOk = st.amp <= ampLimit;
const at0Ok = st.at0 >= 0.30;
const passOk = st.pass >= 0.95;
console.log(`[SEAL_GATE] n=${st.n} hWin=${st.hWin}/${hTotal}(${(winRate * 100).toFixed(1)}%) ampLimit=${ampLimit.toFixed(2)} | amp<=${ampLimit.toFixed(2)}:${ampOk} at0>=30%:${at0Ok} pass>=95%:${passOk} => ${st.n < 10 ? 'COLLECTING(n<10)' : ((ampOk && at0Ok && passOk) ? 'PASS' : 'PENDING')}`);
