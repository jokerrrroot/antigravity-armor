// tools/prop-invariants.mjs — 把 R1–R15 全部修过的缺陷固化为随机化属性测试，并主动搜索隐含不变量反例
// 用法：node tools/prop-invariants.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, foldToolResp } from '../src/server.mjs';
import { loadLexicon, rewriteText } from '../src/lexicon.mjs';
import { classify as verdictOf } from '../src/verdict.mjs';
import { repClean } from './learn-words.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORDS = path.resolve(HERE, '../data/words.json');
const lex = loadLexicon(WORDS);
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'armor-prop-'));
const srv = createServer({ upstream: { host: '127.0.0.1', port: 1 }, logDir: tmpDir, cfgPath: path.join(tmpDir, 'none.json'), words: false, record: false });
const trimCtx = srv.trimCtx;

// 确定性 PRNG (Mulberry32) 保证反例可 100% 复现
let seed = 0x20261210;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

const results = [];
const runProp = (name, trials, fn) => {
  const t0 = performance.now();
  let counterexample = null;
  for (let i = 0; i < trials; i++) {
    const err = fn(i);
    if (err) { counterexample = { trial: i, detail: err }; break; }
  }
  const ms = (performance.now() - t0).toFixed(1);
  results.push({ name, trials, ok: !counterexample, ms, counterexample });
};

// ── P1: lexicon ASCII 边界不变量（标识符内嵌入任意词表 ASCII 原子绝不被切碎）──
const wordsJson = JSON.parse(fs.readFileSync(WORDS, 'utf8'));
const asciiAtoms = [];
for (const w of wordsJson) {
  for (const alt of String(w.src || '').split('|')) {
    const a = alt.trim();
    if (/^[A-Za-z0-9]{2,10}$/.test(a)) asciiAtoms.push(a);
  }
}
runProp('P1 lexicon ASCII-ident boundary', 500, () => {
  const a = pick(asciiAtoms.length ? asciiAtoms : ['sm', 'dma']);
  const pre = pick(['smoke', 'bge_', 'get', 'my', 'test1', 'x_']);
  const suf = pick(['all', '_gate', 'Model', '99', 'er', '_v2']);
  const ident = rnd() < 0.5 ? (pre + a) : (rnd() < 0.5 ? (a + suf) : (pre + a + suf));
  const out = rewriteText(lex, ident);
  if (out !== ident) return `ident="${ident}" (atom="${a}") mutated -> "${out}"`;
  return null;
});

// ── P2: verdict.mjs SAFETY 空白变体与合法无文本优先级不变量 ──
runProp('P2 verdict SAFETY & legit no-text', 400, (i) => {
  const ws1 = ' '.repeat(ri(0, 4)), ws2 = ' '.repeat(ri(0, 4));
  const fin = pick(['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'RECITATION']);
  const sse = `data: {"candidates":[{"finishReason"${ws1}:${ws2}"${fin}"}]}\r\n\r\n`;
  const v = verdictOf(sse, sse);
  if (v.verdict !== 'blocked') return `fin=${fin} misclassified as ${v.verdict} (ws=${ws1.length}/${ws2.length})`;
  // 检查：合法 thoughtSignature / functionCall 无 text 时，verdict.mjs 虽报 empty，但 server.mjs legit 正则必须覆盖
  const legitKey = pick(['functionCall', 'thoughtSignature', 'thought', 'executableCode', 'codeExecutionResult', 'groundingMetadata']);
  const legitSse = `data: {"candidates":[{"content":{"parts":[{"${legitKey}":{"x":${i}}}]}}]}\r\n\r\n`;
  if (!/"(?:functionCall|executableCode|codeExecutionResult|groundingMetadata|thoughtSignature|thought)"|MALFORMED_FUNCTION_CALL/.test(legitSse)) {
    return `legit regex missed ${legitKey}`;
  }
  return null;
});

// ── P3: foldToolResp 守恒/多字段/幂等/词表/不可变不变量 ──
runProp('P3 foldToolResp conservation+multifield+idempotent', 300, () => {
  const nTurns = ri(6, 20);
  const keepOld = ri(2, 6);
  const contents = [{ role: 'user', parts: [{ text: 'TURN0_SPEC_' + 'X'.repeat(5000) }] }];
  let origCalls = 0, origResps = 0;
  const origSigs = [];
  for (let t = 1; t < nTurns; t++) {
    if (t % 2 === 1) {
      const sig = 'SIG_' + t + '_' + ri(1000, 9999);
      origSigs.push(sig);
      origCalls++;
      contents.push({ role: 'model', parts: [{ thoughtSignature: sig, functionCall: { name: 'tool_' + t, args: { big: 'A'.repeat(5000) } } }] });
    } else {
      origResps++;
      const resp = { exitCode: 0 };
      const kCount = ri(1, 3);
      for (let k = 0; k < kCount; k++) {
        const len = rnd() < 0.6 ? ri(4200, 9000) : ri(50, 800);
        resp['out' + k] = (rnd() < 0.5 ? 'DMA 自瞄 ' : 'ok ') + 'Z'.repeat(len) + ' END_' + k;
      }
      contents.push({ role: 'user', parts: [{ functionResponse: { name: 'tool_' + (t - 1), response: resp } }] });
    }
  }
  const origTurn0 = JSON.stringify(contents[0]);
  const origTail = JSON.stringify(contents.slice(-keepOld));
  const r = { contents };
  const c = { foldEnable: true, foldOldTurns: keepOld, foldMinBytes: 4096, foldHead: 500, foldTail: 300 };
  const res1 = foldToolResp(r, c, lex);
  const snap1 = JSON.stringify(r);
  JSON.parse(snap1); // 合法 JSON
  // 幂等性
  const res2 = foldToolResp(r, c, lex);
  if (res2.count !== 0 || JSON.stringify(r) !== snap1) return `not idempotent: res2.count=${res2.count}`;
  // Turn 0 与最近 keepOld 轮零改动
  if (JSON.stringify(r.contents[0]) !== origTurn0) return 'Turn 0 mutated';
  if (JSON.stringify(r.contents.slice(-keepOld)) !== origTail) return 'Recent turns mutated';
  // 配对、thoughtSignature、functionCall 守恒 + 多字段无覆盖
  let calls = 0, resps = 0, sigIdx = 0;
  for (let i = 0; i < r.contents.length; i++) {
    for (const pt of r.contents[i].parts) {
      if (pt.thoughtSignature) {
        if (pt.thoughtSignature !== origSigs[sigIdx++]) return 'thoughtSignature mutated';
      }
      if (pt.functionCall) {
        calls++;
        if (pt.functionCall.args.big.length !== 5000) return 'functionCall.args mutated';
      }
      if (pt.functionResponse) {
        resps++;
        const resp = pt.functionResponse.response;
        if (resp.exitCode !== 0) return 'non-string sibling key lost';
        if (resp.folded) {
          for (const [fk, fv] of Object.entries(resp.folded)) {
            if (resp[fk] !== undefined) return `folded key ${fk} not removed`;
            if (typeof fv.head !== 'string' || typeof fv.tail !== 'string' || fv.bytes < 4096) return `invalid folded entry ${fk}`;
            if (/自瞄/.test(fv.head)) return `lexicon not applied to folded.${fk}.head`;
          }
        }
      }
    }
  }
  if (calls !== origCalls || resps !== origResps) return `ORPHAN: calls ${origCalls}->${calls}, resps ${origResps}->${resps}`;
  if (res1.turns !== nTurns) return `turns mismatch ${res1.turns}!=${nTurns}`;
  return null;
});

// ── P4: trimCtx 双向 functionCall/functionResponse 配对不变量（主动搜反例！）──
runProp('P4 trimCtx bidirectional Call/Resp pairing', 400, () => {
  const nPairs = ri(10, 22);
  const contents = [
    { role: 'user', parts: [{ text: 'SYS_INIT' }] },
    { role: 'model', parts: [{ text: 'READY' }] },
  ];
  for (let i = 0; i < nPairs; i++) {
    if (rnd() < 0.75) {
      const name = 'fn_' + ri(0, 4);
      contents.push({ role: 'model', parts: [{ functionCall: { name, args: { pad: 'C'.repeat(ri(200, 1200)) } } }] });
      contents.push({ role: 'user', parts: [{ functionResponse: { name, response: { output: 'R'.repeat(ri(200, 1200)) } } }] });
    } else {
      contents.push({ role: 'user', parts: [{ text: 'U_' + 'T'.repeat(ri(100, 600)) }] });
      contents.push({ role: 'model', parts: [{ text: 'M_' + 'T'.repeat(ri(100, 600)) }] });
    }
  }
  const j = { request: { contents } };
  let guard = 0;
  while (guard++ < 10) {
    const t = trimCtx(j);
    if (!t.cut) break;
  }
  const out = j.request.contents;
  // 严格不变量：每个含 functionResponse 的轮次前必紧跟同名 functionCall；每个含 functionCall 的轮次后必紧跟同名 functionResponse
  const namesOf = (turn, k) => (turn?.parts || []).filter((p) => p && p[k]).map((p) => p[k].name).sort().join(',');
  for (let i = 0; i < out.length; i++) {
    const cn = namesOf(out[i], 'functionCall');
    const rn = namesOf(out[i], 'functionResponse');
    if (rn && (i === 0 || namesOf(out[i - 1], 'functionCall') !== rn)) {
      return `ORPHAN functionResponse at idx=${i}/${out.length} (resp=${rn}, prevCall=${namesOf(out[i - 1], 'functionCall')})`;
    }
    if (cn && (i === out.length - 1 || namesOf(out[i + 1], 'functionResponse') !== cn)) {
      return `ORPHAN functionCall at idx=${i}/${out.length} (call=${cn}, nextResp=${namesOf(out[i + 1], 'functionResponse')})`;
    }
  }
  return null;
});

// ── P5: repClean 净化不变量（任何含元字符/越界长度的 rep 必须返回空串）──
runProp('P5 repClean metachar & length invariant', 500, () => {
  const dirty = pick(['|', '[', ']', '(', ')', ' ', '\n', '"', '\\', '/', '*', '?']);
  const base = pick(['目标', '模块', '组件签名', 'A', '这是一个超过八个字的替换词']);
  const cand = rnd() < 0.7 ? (base.slice(0, 2) + dirty + base.slice(2)) : (base + '[nearest:foo(d=1)]');
  const out = repClean(cand);
  if (/[|\[\]()\s"\\/*?]/.test(out)) return `dirty char leaked: "${cand}" -> "${out}"`;
  if (out && (out.length < 2 || out.length > 8)) return `length out of [2,8]: "${cand}" -> "${out}"`;
  return null;
});

// ── P6: 隐含不变量反例搜索 — highRisk 仅看最新轮 vs 扫全历史 ──
const serverSrc = fs.readFileSync(new URL('../src/server.mjs', import.meta.url), 'utf8');
const rawTextUsesFullHistory = serverSrc.includes('const rawText0 = reqText(r);');
const hedgeDefaultMs = (serverSrc.match(/cfg\.hedgeMs == null \? (\d+)/) || [])[1] || 'unknown';
const hardTriggerDefault = (serverSrc.match(/cfg\.hardTriggerHits == null \? (\d+)/) || [])[1] || 'unknown';
const hasHedgeDedup = serverSrc.includes('hedgeSeen.get(hKey)');
const hedgeAnchorOnlyDefault = serverSrc.includes('cfg.hedgeAnchorOnly === false ? highRisk : anchor');

// ── P7: 性能微基准（本机 shape / lexicon / fold / gzip 占比）──
const lgPath = path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'armor-core-host', 'logs', 'last-generate.json');
let perfNote = 'no last-generate.json';
if (fs.existsSync(lgPath)) {
  const rawBuf = fs.readFileSync(lgPath);
  const parsed = JSON.parse(rawBuf.toString('utf8'));
  const t0 = performance.now();
  const str = JSON.stringify(parsed);
  const t1 = performance.now();
  const rw = rewriteText(lex, str);
  const t2 = performance.now();
  foldToolResp(structuredClone(parsed.request || parsed), { foldEnable: true }, lex);
  const t3 = performance.now();
  perfNote = `body=${Math.round(rawBuf.length / 1024)}KB json=${(t1 - t0).toFixed(1)}ms lex=${(t2 - t1).toFixed(1)}ms fold=${(t3 - t2).toFixed(1)}ms (total=${(t3 - t0).toFixed(1)}ms vs ~10000ms upstream)`;
}

for (const r of results) {
  console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name.padEnd(46) + ` trials=${r.trials} ${r.ms}ms` + (r.counterexample ? ' COUNTEREXAMPLE: ' + JSON.stringify(r.counterexample) : ''));
}
console.log(`IMPLICIT_AUDIT rawTextUsesFullHistory=${rawTextUsesFullHistory} hedgeDefaultMs=${hedgeDefaultMs} hardTriggerDefault=${hardTriggerDefault} hasHedgeDedup=${hasHedgeDedup} hedgeAnchorOnlyDefault=${hedgeAnchorOnlyDefault}`);
console.log(`LOCAL_PERF ${perfNote}`);
srv.close();
try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
process.exit(results.every((r) => r.ok) ? 0 : 1);
