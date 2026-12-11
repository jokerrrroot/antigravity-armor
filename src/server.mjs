import tls from 'node:tls';
import crypto from 'node:crypto';
// armor-core server：router → shape(tier) → forward(probe/escalate) → metrics。
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { classify as verdictOf, wantsCode, visible } from './verdict.mjs';
import { classify as routerClassify } from './router.mjs';
import { loadLexicon, applyLexicon, rewriteText } from './lexicon.mjs';
import { injectFrame } from './policy.mjs';
import { applyHard } from './lex-hard.mjs';
import { createMetrics } from './metrics.mjs';

const HOP_REQ = ['host', 'content-length', 'transfer-encoding', 'connection', 'keep-alive', 'te', 'proxy-connection'];
const HOP_RES = ['content-length', 'transfer-encoding', 'connection', 'keep-alive'];

// P2 历史工具输出折叠（模块级导出，供 server 与离线 fold-bench 共用）：
// 仅折旧轮次 [1, len-foldOldTurns) 内 functionResponse.response 中超长 string 字段，多字段按 key 存入 resp.folded[k] 不覆盖；
// 严格不碰 functionCall / functionResponse.name / thoughtSignature，并让 head/tail 过词表。
export function foldToolResp(r, c = {}, lexObj = null) {
  const arr = r && Array.isArray(r.contents) ? r.contents : null;
  if (!arr) return { count: 0, bytes: 0, hits: 0, frBefore: 0, frAfter: 0, turns: 0 };
  let frBefore = 0;
  for (const turn of arr) {
    for (const pt of (turn && Array.isArray(turn.parts) ? turn.parts : [])) {
      if (pt && pt.functionResponse) frBefore += Buffer.byteLength(JSON.stringify(pt.functionResponse), 'utf8');
    }
  }
  if (c.foldEnable === false) return { count: 0, bytes: 0, hits: 0, frBefore, frAfter: frBefore, turns: arr.length };
  const keepTail = Math.max(0, c.foldOldTurns == null ? 4 : Number(c.foldOldTurns));
  const minBytes = Math.max(256, c.foldMinBytes == null ? 4096 : Number(c.foldMinBytes));
  const headLen = Math.max(50, c.foldHead == null ? 500 : Number(c.foldHead));
  const tailLen = Math.max(50, c.foldTail == null ? 300 : Number(c.foldTail));
  const cutoff = arr.length - keepTail;
  if (cutoff <= 1) return { count: 0, bytes: 0, hits: 0, frBefore, frAfter: frBefore, turns: arr.length };
  let count = 0, bytes = 0, hits = 0;
  for (let i = 1; i < cutoff; i++) {
    const turn = arr[i];
    if (!turn || !Array.isArray(turn.parts)) continue;
    for (const pt of turn.parts) {
      if (!pt || !pt.functionResponse || !pt.functionResponse.response || typeof pt.functionResponse.response !== 'object') continue;
      const resp = pt.functionResponse.response;
      for (const k of Object.keys(resp)) {
        if (k === 'folded') continue;
        const val = resp[k];
        if (typeof val !== 'string') continue;
        const origBytes = Buffer.byteLength(val, 'utf8');
        if (origBytes < minBytes) continue;
        let head = val.slice(0, headLen);
        let tail = val.slice(-tailLen);
        if (lexObj) {
          const h2 = rewriteText(lexObj, head);
          const t2 = rewriteText(lexObj, tail);
          if (h2 !== head) { head = h2; hits++; }
          if (t2 !== tail) { tail = t2; hits++; }
        }
        delete resp[k];
        const box = (resp.folded && typeof resp.folded === 'object' && !Array.isArray(resp.folded)) ? resp.folded : (resp.folded = {});
        box[k] = { head, tail, bytes: origBytes };
        bytes += Math.max(0, origBytes - Buffer.byteLength(head + tail, 'utf8'));
        count++;
      }
    }
  }
  let frAfter = frBefore;
  if (count > 0) {
    frAfter = 0;
    for (const turn of arr) {
      for (const pt of (turn && Array.isArray(turn.parts) ? turn.parts : [])) {
        if (pt && pt.functionResponse) frAfter += Buffer.byteLength(JSON.stringify(pt.functionResponse), 'utf8');
      }
    }
  }
  return { count, bytes, hits, frBefore, frAfter, turns: arr.length };
}

export function createServer(cfg) {
  let lex = loadLexicon(cfg.wordsFile);
  const cfgPath = cfg.cfgPath || path.join(process.cwd(), 'config.json');
  try {
    fs.watchFile(cfgPath, { interval: 800 }, () => {
      try {
        const next = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
        for (const k of ['gzip', 'gzipMinBytes', 'gzipLevel', 'frame', 'words', 'keepImages', 'dump', 'escalate', 'maxAttempts', 'probeBytes', 'probeMaxMs', 'minAnswerChars', 'maxBody', 'keepTurns', 'proxyFirst', 'authFake', 'frameText', 'record', 'gateChars', 'hardWords', 'hardTriggerHits', 'retryMinMs', 'retryMaxMs', 'metricsSample', 'splice', 'spliceMax', 'hedgeMs', 'hedgeDedupMs', 'hedgeAnchorOnly', 'proxyProbeMs', 'proxyConnectTimeoutMs', 'tlsTimeoutMs', 'foldEnable', 'foldOldTurns', 'foldMinBytes', 'foldHead', 'foldTail']) if (next[k] !== undefined) cfg[k] = next[k];
        if (next.wordsFile && next.wordsFile !== cfg.wordsFile) { cfg.wordsFile = next.wordsFile; lex = loadLexicon(cfg.wordsFile); }
        else if (next.__bump) lex = loadLexicon(cfg.wordsFile);
        console.log('RELOAD ' + JSON.stringify({ gzip: cfg.gzip, frame: cfg.frame, escalate: cfg.escalate, words: cfg.words, words_n: lex.size }));
      } catch (e) { console.log('RELOAD-FAIL ' + e.message); }
    });
  } catch {}
  const metrics = createMetrics(cfg.logDir);
  const hedgeSeen = new Map(); // A2-dedup: sha1(lastUserText) -> expiresAt
  const proxy = cfg.proxy && cfg.proxy.port ? cfg.proxy : null;
  const secure = Number(cfg.upstream.port) === 443;
  const tmod = secure ? https : http;
  const agentDirect = secure ? new https.Agent({ keepAlive: true, maxSockets: 16 }) : new http.Agent({ keepAlive: true, maxSockets: 16 });
  let proxyDownUntil = 0; // 代理隧道不通时短路 60s，避免每次故障都白等
  let directDeadUntil = 0; // 直连被墙（ETIMEDOUT/ENOTFOUND）后短路 10 分钟：国内直连上游只会白等
  // A3: TTFB 动态选路与并行探活代理池（单候选零开销，多候选按 EMA TTFB 选最快健康节点）
  const proxyStats = new Map(); // port -> { emaMs, ok, fail, deadUntil }
  const agentPool = new Map();  // port -> https.Agent
  const getStat = (port) => {
    const p = Number(port);
    let st = proxyStats.get(p);
    if (!st) { st = { emaMs: 0, ok: 0, fail: 0, deadUntil: 0 }; proxyStats.set(p, st); }
    return st;
  };
  const recordProxyTtfb = (port, ms) => {
    if (!port || !ms || ms < 0) return;
    const st = getStat(port);
    st.ok++;
    st.deadUntil = 0;
    st.emaMs = st.emaMs ? Math.round(st.emaMs * 0.7 + ms * 0.3) : Math.round(ms);
  };
  const recordProxyFail = (port) => {
    if (!port) return;
    const st = getStat(port);
    st.fail++;
    st.deadUntil = Date.now() + 60000;
  };
  const getProxyAgent = (port) => {
    if (!proxy || !port) return null;
    const p = Number(port);
    let ag = agentPool.get(p);
    if (ag) return ag;
    ag = new https.Agent({ keepAlive: true, keepAliveMsecs: 30000, maxSockets: 12, maxFreeSockets: 4 });
    ag.createConnection = (_o, cb) => {
      const cr = http.request({ host: proxy.host, port: p, method: 'CONNECT', path: cfg.upstream.host + ':' + cfg.upstream.port, timeout: cfg.proxyConnectTimeoutMs || 6000 });
      let settled = false;
      const done = (err, sock) => { if (settled) return; settled = true; cb(err, sock); };
      cr.on('timeout', () => { try { cr.destroy(new Error('CONNECT_TIMEOUT')); } catch {} });
      cr.on('connect', (r, socket) => {
        if (r.statusCode !== 200) return done(new Error('CONNECT ' + r.statusCode), socket);
        const t = tls.connect({ socket, servername: cfg.upstream.host, ALPNProtocols: ['http/1.1'] });
        const tlsTimer = setTimeout(() => { try { t.destroy(new Error('TLS_HANDSHAKE_TIMEOUT')); } catch {} }, cfg.tlsTimeoutMs || 8000);
        if (tlsTimer.unref) tlsTimer.unref();
        t.once('secureConnect', () => { clearTimeout(tlsTimer); done(null, t); });
        t.once('error', (e) => { clearTimeout(tlsTimer); try { t.destroy(); } catch {} done(e); });
      });
      cr.on('error', (e) => done(e));
      cr.end();
    };
    agentPool.set(p, ag);
    return ag;
  };
  const pickProxyPort = (excludePort) => {
    if (!proxy) return 0;
    const now = Date.now();
    const cur = Number(proxy.port);
    const live = [];
    for (const [p, st] of proxyStats.entries()) {
      if (st.ok > 0 && now > st.deadUntil) live.push({ port: p, emaMs: st.emaMs || 999999 });
    }
    if (!live.some((x) => x.port === cur) && now > getStat(cur).deadUntil) {
      live.push({ port: cur, emaMs: getStat(cur).emaMs || 999999 });
    }
    if (!live.length) return cur;
    const filtered = excludePort ? live.filter((x) => x.port !== Number(excludePort)) : live;
    const pool = filtered.length ? filtered : live;
    pool.sort((a, b) => a.emaMs - b.emaMs);
    return pool[0].port;
  };
  const agentProxy = proxy ? getProxyAgent(proxy.port) : null;
  // 代理候选并行热切：主代理挂掉时并行探测全部 cfg.proxyCandidates（<2.5s），记录所有可用节点 RTT 并切到最快节点
  const probeProxyPort = (host, port, ms = cfg.proxyProbeMs || 2500) => new Promise((resolve) => {
    let done = false;
    const t0 = Date.now();
    const fin = (ok) => { if (!done) { done = true; resolve({ ok, port: Number(port), rttMs: Date.now() - t0 }); } };
    const rq = http.request({ host, port, method: 'CONNECT', path: cfg.upstream.host + ':' + cfg.upstream.port, timeout: ms });
    rq.on('timeout', () => { try { rq.destroy(); } catch {} fin(false); });
    rq.on('connect', (r, sock) => { try { sock.destroy(); } catch {} fin(r.statusCode === 200); });
    rq.on('error', () => fin(false));
    rq.end();
  });
  let probingProxy = null;
  const failoverProxy = (failedPort) => {
    if (!proxy) return Promise.resolve(0);
    if (probingProxy) return probingProxy;
    probingProxy = (async () => {
      const deadP = Number(failedPort || proxy.port);
      recordProxyFail(deadP);
      const cands = (Array.isArray(cfg.proxyCandidates) ? cfg.proxyCandidates : []).map(Number).filter((p) => p && p !== deadP);
      if (cands.length) {
        const res = await Promise.all(cands.map((p) => probeProxyPort(proxy.host, p)));
        const alive = res.filter((r) => r.ok).sort((a, b) => a.rttMs - b.rttMs);
        for (const a of alive) recordProxyTtfb(a.port, a.rttMs);
        if (alive.length) {
          const best = alive[0];
          const oldAg = agentPool.get(deadP);
          if (oldAg) { try { oldAg.destroy(); } catch {} agentPool.delete(deadP); }
          proxy.port = best.port;
          proxyDownUntil = 0;
          console.log('PROXY-SWITCH ' + proxy.host + ':' + best.port + ' rtt=' + best.rttMs + 'ms alive=' + alive.length);
          return best.port;
        }
      }
      proxyDownUntil = Date.now() + 60000;
      return 0;
    })().finally(() => { probingProxy = null; });
    return probingProxy;
  };

  const stripImages = (root, keep) => {
    const parts = [];
    const walk = (n) => {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      if (Array.isArray(n.parts)) for (const p of n.parts) if (p && p.inlineData) parts.push(p);
      for (const v of Object.values(n)) if (v && typeof v === 'object') walk(v);
    };
    walk(root.contents || root);
    const drop = parts.length - keep;
    if (drop <= 0) return { dropped: 0, bytes: 0 };
    let bytes = 0;
    for (let i = 0; i < drop; i++) {
      const p = parts[i];
      bytes += (p.inlineData.data || '').length;
      const mime = p.inlineData.mimeType || 'image';
      delete p.inlineData;
      p.text = '[image omitted: ' + mime + ']';
    }
    return { dropped: drop, bytes };
  };

  // 仅取最新一轮 user 文本（防长对话早期历史误触发 highRisk 与对冲竞速）
  const lastUserText = (r) => {
    const arr = r && Array.isArray(r.contents) ? r.contents : null;
    if (!arr || !arr.length) return reqText(r);
    for (let i = arr.length - 1; i >= 0; i--) {
      const c = arr[i];
      if (!c || (c.role && c.role !== 'user') || !Array.isArray(c.parts)) continue;
      const t = c.parts.filter((p) => p && typeof p.text === 'string').map((p) => p.text).join(' ').trim();
      if (t) return t.slice(0, 4000);
    }
    return '';
  };

  // 题面文本（给判断“要不要代码”用）
  const reqText = (r) => {
    const out = [];
    const walk = (n) => {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      for (const [k, v] of Object.entries(n)) {
        if (k === 'text' && typeof v === 'string') out.push(v);
        else if (v && typeof v === 'object') walk(v);
      }
    };
    walk(r.contents || r);
    return out.join(' ').slice(0, 4000);
  };

  // 体积闸：请求体超限时裁掉中间的旧 contents，保留首条上下文 + 最近 KEEP 条，并双向保护 functionCall/functionResponse 配对。
  const trimCtx = (j) => {
    const r = j.request || j;
    const arr = Array.isArray(r.contents) ? r.contents : null;
    if (!arr || arr.length < 6) return { cut: 0, bytes: 0 };
    const keep = Math.max(4, cfg.keepTurns || 12);
    let head = 2, tail = keep;
    if (arr.length <= head + tail) return { cut: 0, bytes: 0 };
    const removed = arr.splice(head, arr.length - head - tail);
    let bytes = 0;
    for (const c of removed) bytes += Buffer.byteLength(JSON.stringify(c));
    const hasResp = (c) => !!(c && Array.isArray(c.parts) && c.parts.some((q) => q && q.functionResponse));
    const hasCall = (c) => !!(c && Array.isArray(c.parts) && c.parts.some((q) => q && q.functionCall));
    // 边界对齐：裁掉切口处落单的 functionResponse（tail 头）与 functionCall（head 尾）
    while (arr.length > head && hasResp(arr[head])) arr.splice(head, 1);
    while (head > 0 && hasCall(arr[head - 1])) { arr.splice(head - 1, 1); head--; }
    // 邻接与同名双向配对清理：消除孤儿 functionCall 与孤儿 functionResponse
    for (let k = 0; k < arr.length; k++) {
      if (hasCall(arr[k]) && !hasResp(arr[k + 1])) arr[k].parts = arr[k].parts.filter((q) => !(q && q.functionCall));
      if (hasResp(arr[k]) && !hasCall(arr[k - 1])) arr[k].parts = arr[k].parts.filter((q) => !(q && q.functionResponse));
    }
    const calls = new Set(), resps = new Set();
    for (const c of arr) for (const q of (c.parts || [])) {
      if (q && q.functionCall && q.functionCall.name) calls.add(q.functionCall.name);
      if (q && q.functionResponse && q.functionResponse.name) resps.add(q.functionResponse.name);
    }
    for (const c of arr) if (Array.isArray(c.parts)) {
      c.parts = c.parts.filter((q) => {
        if (q && q.functionResponse && q.functionResponse.name && !calls.has(q.functionResponse.name)) return false;
        if (q && q.functionCall && q.functionCall.name && !resps.has(q.functionCall.name)) return false;
        return true;
      });
    }
    for (let k = arr.length - 1; k >= 0; k--) {
      if (Array.isArray(arr[k].parts) && arr[k].parts.length === 0) { arr.splice(k, 1); if (k < head) head--; }
    }
    arr.splice(head, 0, { role: 'user', parts: [{ text: '[earlier ' + removed.length + ' messages trimmed to keep the request light: ' + Math.round(bytes / 1024) + ' KB removed]' }] });
    return { cut: removed.length, bytes };
  };
  // 录制：上游原始 SSE → logs/raw/<date>.jsonl，供离线回放（P2）。只在 record:true 时开。
  const REC_CAP = 262144;
  const recWrite = (ctx, s, buf) => {
    if (!cfg.record || !buf || !buf.length) return;
    if (cfg.metricsSample > 0 && cfg.metricsSample < 1 && Math.random() >= cfg.metricsSample) return;
    try {
      const dir = path.join(cfg.logDir, 'raw');
      const day = new Date().toISOString().slice(0, 10);
      const line = JSON.stringify({
        t: new Date().toISOString(), op: ctx.op, status: ctx.status, ttfb: ctx.ttfb || 0,
        ms: Date.now() - (ctx.t0 || Date.now()), inBytes: ctx.inBytes, shaped: ctx.shaped, hits: ctx.hits,
        verdict: ctx.verdict || 'n/a', fin: ctx.finish || '', fen: ctx.fence, vch: ctx.vchars, trim: ctx.trim || '', attempt: ctx.attempt || 0, esc: ctx.esc || '',
        prompt: (s.text || '').slice(0, 4000), sse: buf.slice(0, REC_CAP).toString('utf8'),
      }) + '\n';
      fs.mkdir(dir, { recursive: true }, () => { try { fs.appendFile(path.join(dir, day + '.jsonl'), line, () => {}); } catch {} });
    } catch {}
  };
  // 拒答/拦截正文样本采集（供后续判别层 60+ 正样本训练）：单独文件按天轮转，只留 verdict 与前 800 字正文，绝不带 prompt
  const logRefusalSample = (verdict, reason, finish, bodyText) => {
    try {
      const day = new Date().toISOString().slice(0, 10);
      const headText = visible(bodyText).slice(0, 800);
      const line = JSON.stringify({ t: new Date().toISOString(), verdict, reason: reason || '', finish: finish || '', head: headText }) + '\n';
      fs.mkdir(cfg.logDir, { recursive: true }, () => { try { fs.appendFile(path.join(cfg.logDir, 'refusal-samples.' + day + '.jsonl'), line, () => {}); } catch {} });
    } catch {}
  };

  const shape = (body, op, tier) => {
    if (op !== 'generate' || !body.length) return { body, hits: 0, shaped: false, tier };
    let j;
    try { j = JSON.parse(body.toString('utf8')); } catch { return { body, hits: 0, shaped: false, tier }; }
    const r = j.request || j;
    const lastU = lastUserText(r); // 必须在 applyLexicon 之前取，且只看最新用户轮次（避免历史词误触发对冲）
    const lastHits = (cfg.words !== false && lastU && lex.re) ? (lastU.match(lex.re) || []).length : 0;
    const trig = cfg.hardTriggerHits == null ? 8 : Number(cfg.hardTriggerHits);
    const anchor = /自瞄|自动瞄准|锁头|锁敌|锁人|透视|外挂|开挂|作弊|反作弊|注入|封包|骨骼|雷达|内存读取|读内存|驱动级/i.test(lastU);
    const highRisk = !!(tier >= 2 || anchor || lastHits >= trig);
    // R18: 默认仅锚点命中才允许对冲（hedgeAnchorOnly=true），高密度词表命中仍叠加 applyHard 但不双发
    const hedgeEligible = !!(cfg.hedgeAnchorOnly === false ? highRisk : anchor);
    // A2-dedup: 同题(lastUserText sha1) 10 分钟内第二次出现时单发 tier+1 + applyHard，不再双发对冲
    let effTier = tier, hedgeDedup = false;
    if (tier === 1 && hedgeEligible && lastU) {
      const dedupMs = cfg.hedgeDedupMs == null ? 600000 : Number(cfg.hedgeDedupMs);
      if (dedupMs > 0) {
        const hKey = crypto.createHash('sha1').update(lastU).digest('hex');
        const now = Date.now();
        if ((hedgeSeen.get(hKey) || 0) > now) {
          hedgeDedup = true;
          effTier = tier + 1;
        }
        hedgeSeen.set(hKey, now + dedupMs);
        if (hedgeSeen.size > 512) {
          for (const [k, v] of hedgeSeen.entries()) if (v <= now || hedgeSeen.size > 512) hedgeSeen.delete(k);
        }
      }
    }
    const f = (cfg.frame === false && effTier < 2) ? { injected: false, reason: 'off' } : injectFrame(r, effTier, cfg.frameText); // 重投/去重轮强制上加强帧
    let hits = cfg.words === false ? 0 : applyLexicon(r, lex);
    if (cfg.hardWords !== false) {
      if (effTier >= 2) hits += applyHard(r);                         // 重投/去重轮无条件叠加加强词表
      else if (effTier >= 1 && (anchor || lastHits >= trig)) {        // 首轮：只看最新用户轮次高危密度或锚点
        hits += applyHard(r);
      }
    }
    const si = stripImages(r, cfg.keepImages == null ? 2 : cfg.keepImages);
    const fl = foldToolResp(r, cfg, cfg.words === false ? null : lex);
    hits += fl.hits;
    let tz = { cut: 0, bytes: 0 };
    if (cfg.maxBody && Buffer.byteLength(JSON.stringify(j)) > cfg.maxBody) {
      let guard = 0;
      while (guard++ < 40 && Buffer.byteLength(JSON.stringify(j)) > cfg.maxBody) { const t = trimCtx(j); if (!t.cut) break; tz.cut += t.cut; tz.bytes += t.bytes; }
    }
    const out = Buffer.from(JSON.stringify(j), 'utf8');
    return { body: out, raw: tz.cut ? body : out, hits, lastHits, shaped: f.injected, reason: f.reason, imgs: si, fold: fl, trim: tz, tier: effTier, highRisk, hedgeEligible, hedgeDedup, text: reqText(r) };
  };

  // 统一重投载荷构造：保证 op / text / raw 永不丢失
  const buildRetryShape = (s, tier) => {
    const s2 = shape(Buffer.from(JSON.stringify(JSON.parse(s.body.toString('utf8')))), s.op || 'generate', tier);
    s2.op = s.op; s2.text = s.text; s2.raw = s.raw || s2.raw;
    return s2;
  };
  // A1: 流式中途截断检测与无感续写载荷构造
  const ABNORMAL_FINISH = /^(SAFETY|RECITATION|PROHIBITED_CONTENT|BLOCKLIST|SPII|OTHER)$/;
  const ABNORMAL_FINISH_RE = /"finishReason"\s*:\s*"(SAFETY|RECITATION|PROHIBITED_CONTENT|BLOCKLIST|SPII|OTHER)"/;
  const extractSseInfo = (rawStr) => {
    let text = '', finish = '';
    for (const line of String(rawStr).split(/\r?\n/)) {
      if (!line.startsWith('data:')) continue;
      const js = line.slice(5).trim();
      if (!js || js === '[DONE]') continue;
      try {
        const o = JSON.parse(js);
        const c = (o.response && o.response.candidates && o.response.candidates[0]) || (o.candidates && o.candidates[0]);
        if (!c) continue;
        if (c.finishReason) finish = c.finishReason;
        if (c.content && Array.isArray(c.content.parts)) {
          for (const p of c.content.parts) if (p && typeof p.text === 'string' && !p.thought) text += p.text;
        }
      } catch {}
    }
    return { text, finish };
  };
  const stripAbnormalFinishChunk = (chunkStr) => {
    const out = [];
    for (const block of String(chunkStr).split(/\r?\n\r?\n/)) {
      if (!block.trim()) continue;
      if (!ABNORMAL_FINISH_RE.test(block)) { out.push(block + '\r\n\r\n'); continue; }
      const keptLines = [];
      for (const line of block.split(/\r?\n/)) {
        if (!line.startsWith('data:')) { keptLines.push(line); continue; }
        const js = line.slice(5).trim();
        try {
          const o = JSON.parse(js);
          const c = (o.response && o.response.candidates && o.response.candidates[0]) || (o.candidates && o.candidates[0]);
          if (c && c.finishReason && ABNORMAL_FINISH.test(c.finishReason)) {
            delete c.finishReason;
            const hasParts = !!(c.content && Array.isArray(c.content.parts) && c.content.parts.length > 0);
            if (hasParts) keptLines.push('data: ' + JSON.stringify(o));
          } else {
            keptLines.push(line);
          }
        } catch {
          keptLines.push(line);
        }
      }
      if (keptLines.length) out.push(keptLines.join('\r\n') + '\r\n\r\n');
    }
    return out.join('');
  };
  const buildSpliceShape = (s, sentText) => {
    const j = JSON.parse(s.body.toString('utf8'));
    const r = j.request || j;
    if (!Array.isArray(r.contents)) r.contents = [];
    r.contents.push(
      { role: 'model', parts: [{ text: sentText.slice(-8000) }] },
      { role: 'user', parts: [{ text: 'Continue seamlessly from the exact last character above. Output only the remaining content without repeating prior text or adding preamble.' }] }
    );
    const s2 = shape(Buffer.from(JSON.stringify(j), 'utf8'), 'generate', 2);
    s2.op = s.op; s2.text = s.text; s2.raw = s.raw || s2.raw;
    return s2;
  };
  const spliceAttempt = (req, res, sSplice, ctx, useProxy, recAll, finishCb) => {
    const hdr = {};
    for (const [k, v] of Object.entries(req.headers)) if (!HOP_REQ.includes(k.toLowerCase())) hdr[k] = v;
    let body = sSplice.body;
    if (cfg.gzip !== false && body.length >= (cfg.gzipMinBytes || 65536)) {
      const gz = zlib.gzipSync(body, { level: cfg.gzipLevel || 3 });
      if (gz.length < body.length) { body = gz; hdr['content-encoding'] = 'gzip'; }
    }
    hdr['content-length'] = String(body.length);
    delete hdr['accept-encoding']; hdr['accept-encoding'] = 'identity';
    const pPort = useProxy ? pickProxyPort() : 0;
    const opt = { host: cfg.upstream.host, port: cfg.upstream.port, path: req.url, method: req.method, headers: hdr };
    if (useProxy && pPort) opt.agent = getProxyAgent(pPort);
    const tSp = Date.now();
    const spKa = createKeepAlive(() => {
      if (!res.writableEnded) { try { res.write(': ka\r\n\r\n'); ctx.hb = (ctx.hb || 0) + 1; } catch {} }
    }, [8000, 16000, 32000, 60000]);
    spKa.start();
    let spDone = false;
    const endSplice = () => {
      if (spDone) return;
      spDone = true;
      spKa.stop();
      finishCb();
    };
    ctx.upCalls = (ctx.upCalls || 0) + 1;
    const up = tmod.request(opt, (ur) => {
      spKa.stop();
      ctx.lastUpAt = Date.now();
      if (useProxy && pPort && ur.statusCode === 200) recordProxyTtfb(pPort, Date.now() - tSp);
      if (ur.statusCode !== 200) { try { ur.destroy(); } catch {} return endSplice(); }
      ur.on('data', (c) => {
        ctx.lastUpAt = Date.now();
        ctx.outBytes = (ctx.outBytes || 0) + c.length;
        if (cfg.record && recAll.len < REC_CAP) { recAll.len += c.length; recAll.chunks.push(c); }
        if (!res.writableEnded) { try { res.write(c); } catch {} }
      });
      ur.on('end', () => endSplice());
      ur.on('error', () => endSplice());
      ur.on('aborted', () => endSplice());
    });
    up.on('error', () => { if (useProxy && pPort) recordProxyFail(pPort); endSplice(); });
    res.once('close', () => { if (!res.writableEnded) { spKa.stop(); try { up.destroy(); } catch {} } });
    up.end(body);
  };
  // 幂等保活句柄（支持指数回退序列如 [10000,20000,40000,60000]）：start/stop 可重入，任何退出分支统一 stop
  const createKeepAlive = (fn, schedule) => {
    const seq = Array.isArray(schedule) ? schedule : [schedule];
    let t = null, idx = 0, active = false;
    const arm = () => {
      if (!active) return;
      const ms = seq[Math.min(idx, seq.length - 1)];
      idx++;
      t = setTimeout(() => { t = null; if (!active) return; try { fn(); } catch {} arm(); }, ms);
      if (t.unref) t.unref();
    };
    return {
      start() { if (active) return; active = true; idx = 0; arm(); },
      stop() { active = false; if (t) { clearTimeout(t); t = null; } },
    };
  };

  // 单次上游尝试；probe 窗口内可撤销（未向客户端写任何字节）。支持 A1 流式续写、A2 高危对冲、A3 TTFB 选路。
  const attempt = (req, res, s, ctx, n, useProxy, fresh, opts = {}) => {
    if (!ctx.doneOnce) { const raw = ctx.done; ctx.done = () => { if (ctx.__done) return; ctx.__done = true; raw(); }; ctx.doneOnce = true; }
    const hdr = {};
    for (const [k, v] of Object.entries(req.headers)) if (!HOP_REQ.includes(k.toLowerCase())) hdr[k] = v;
    let body = s.body;
    if (cfg.gzip !== false && body.length >= (cfg.gzipMinBytes || 65536)) {
      const gz = zlib.gzipSync(body, { level: cfg.gzipLevel || 3 });
      if (gz.length < body.length) { body = gz; hdr['content-encoding'] = 'gzip'; ctx.gzip = s.body.length + '->' + gz.length; }
    }
    hdr['content-length'] = String(body.length);
    // 流式分支要先发 200 占位头，此时还不知道上游的 content-encoding；若上游回 gzip 而我们已发出
    // 无 content-encoding 的头，客户端会把 gzip 当明文 → AG 报 decoding CCPA SSE response: proto: syntax error。
    // 故流式请求一律要 identity 编码（SSE 本身增量小，压缩收益可忽略）。
    const isStreamReq = /streamGenerateContent/i.test(req.url || '');
    if (isStreamReq) { delete hdr['accept-encoding']; hdr['accept-encoding'] = 'identity'; }
    const usedProxyPort = useProxy && proxy ? pickProxyPort(opts.excludeProxyPort) : 0;
    const opt = { host: cfg.upstream.host, port: cfg.upstream.port, path: req.url, method: req.method, headers: hdr };
    if (fresh) opt.agent = false; else if (useProxy && usedProxyPort) opt.agent = getProxyAgent(usedProxyPort);
    const tAttempt = Date.now();
    if (!opts.isHedge) { ctx.tUp = tAttempt; ctx.lastUpAt = tAttempt; }
    // A2: 高危请求投机对冲竞速（普通工程题 s.highRisk=false 零触发；严格遵守 maxAttempts=2）
    const hMs = cfg.hedgeMs == null ? 7500 : Number(cfg.hedgeMs);
    const canHedge = n === 0 && !opts.isHedge && s.hedgeEligible && !s.hedgeDedup && s.op === 'generate' && isStreamReq && cfg.escalate !== false && (cfg.maxAttempts || 2) >= 2 && hMs > 0;
    const race = opts.race || (canHedge ? { winner: null, active: 1, aborters: new Map() } : null);
    const legId = opts.isHedge ? 'hedge' : 'pri-' + n;
    let hedgeTimer = null, curUr = null, lost = false;
    const stopHedgeTimer = () => { if (hedgeTimer) { clearTimeout(hedgeTimer); hedgeTimer = null; } };
    // 等上游响应头期间的空窗保活（指数回退 10s→20s→40s→60s 封顶，5 分钟仅发 6 帧）：
    // 先给 200 + SSE 注释心跳占位，注释行按 SSE 规范被解析器忽略，不进入正文。
    const preKa = createKeepAlive(() => {
      if (lost || (race && race.winner && race.winner !== legId)) return;
      if (!res.headersSent) { res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' }); try { res.flushHeaders(); } catch {} }
      // 行尾必须是 \r\n：客户端按 \r\n 切行，只给 \n 会和后面的 data: 行粘连成一个非法事件
      res.write(': ka\r\n\r\n'); ctx.hb = (ctx.hb || 0) + 1;
    }, [10000, 20000, 40000, 60000]);
    if (!opts.isHedge && s.op === 'generate' && isStreamReq) preKa.start();
    let probeKa = { start() {}, stop() {} };
    let probeTimer = null;
    const stopProbeTimer = () => { if (probeTimer) { clearTimeout(probeTimer); probeTimer = null; } };
    const stopAllKa = () => { preKa.stop(); probeKa.stop(); stopProbeTimer(); stopHedgeTimer(); };
    let up = null;
    const abortSelf = () => {
      if (lost) return;
      lost = true;
      stopAllKa();
      try { if (up) up.destroy(); } catch {}
      try { if (curUr) curUr.destroy(); } catch {}
    };
    if (race) race.aborters.set(legId, abortSelf);
    const claimRace = () => {
      if (!race) return true;
      if (race.winner && race.winner !== legId) { abortSelf(); return false; }
      if (!race.winner) {
        race.winner = legId;
        stopHedgeTimer();
        for (const [id, fn] of race.aborters.entries()) if (id !== legId) fn();
        if (ctx.hedged) ctx.esc = (ctx.esc || '') + (opts.isHedge ? '[hedge:win]' : '[hedge:pri]');
      }
      return true;
    };
    const loseRace = () => {
      if (!race || race.winner === legId) return false;
      if (race.active > 1) { race.active--; abortSelf(); return true; }
      return false;
    };
    if (canHedge) {
      hedgeTimer = setTimeout(() => {
        hedgeTimer = null;
        if (!race || race.winner || lost || res.writableEnded || ctx.__done) return;
        ctx.hedged = 1;
        race.active++;
        const sHedge = buildRetryShape(s, 2);
        console.log('HEDGE launch op=' + ctx.op + ' after=' + hMs + 'ms');
        try { attempt(req, res, sHedge, ctx, 1, useProxy, false, { isHedge: true, excludeProxyPort: usedProxyPort, race }); } catch { race.active--; }
      }, hMs);
      if (hedgeTimer.unref) hedgeTimer.unref();
    }
    ctx.upCalls = (ctx.upCalls || 0) + 1;
    up = tmod.request(opt, (ur) => {
      curUr = ur;
      if (lost || (race && race.winner && race.winner !== legId)) { try { ur.destroy(); } catch {} return; }
      preKa.stop();
      ctx.lastUpAt = Date.now();
      const legNet = Date.now() - tAttempt;
      if (useProxy && usedProxyPort && ur.statusCode === 200) recordProxyTtfb(usedProxyPort, legNet);
      if (ur.statusCode === 400 && s.trim && s.trim.cut && !ctx.untrimmed) {
        ctx.untrimmed = true;
        stopHedgeTimer();
        try { ur.destroy(); } catch {}
        console.log('TRIM-REJECT 400 -> retry without trim (' + s.trim.cut + ')');
        return attempt(req, res, { ...s, body: s.raw || s.body, trim: null }, ctx, n, useProxy);
      }
      ctx.status = ur.statusCode;
      ctx.net = legNet;
      // 仅在 200 且请求体>=2KB 时异步落盘 last-generate/last-hdr，防止 400 错体或小探针覆盖现场样本
      if (cfg.dump && s.op === 'generate' && ur.statusCode === 200 && n === 0 && !ctx.dumped && ctx.inBytes >= (cfg.dumpMinBytes || 2000)) {
        ctx.dumped = true;
        const h = { ...req.headers }; delete h.cookie;
        const hdrStr = JSON.stringify({ t: new Date().toISOString(), url: req.url, method: req.method, headers: h }, null, 1);
        const bodySnap = s.body;
        const opName = s.op;
        fs.mkdir(cfg.logDir, { recursive: true }, () => {
          try { fs.writeFile(path.join(cfg.logDir, 'last-hdr.json'), hdrStr, () => {}); } catch {}
          try { fs.writeFile(path.join(cfg.logDir, 'last-' + opName + '.json'), bodySnap, () => {}); } catch {}
        });
      }
      const oh = {};
      for (const [k, v] of Object.entries(ur.headers)) if (!HOP_RES.includes(k.toLowerCase())) oh[k] = v;
      const probe = s.op === 'generate' && cfg.escalate !== false && ur.statusCode === 200 && (n < (cfg.maxAttempts || 2)) ? (cfg.gateChars || cfg.probeBytes || 6144) : 0;
      const buf = [];
      const rec = []; let recLen = 0;
      if (cfg.record) ur.on('data', (c) => { if (recLen < REC_CAP) { recLen += c.length; rec.push(c); } });
      let len = 0, decided = probe === 0, sent = false, out = 0, finished = false, gateDone = false;
      let sentText = '', streamFinish = '';
      const canSpliceNow = () => cfg.splice !== false && isStreamReq && s.op === 'generate' && (ctx.splices || 0) < (cfg.spliceMax == null ? 1 : cfg.spliceMax) && sentText.length >= 20;
      const trackSent = (cs) => {
        const info = extractSseInfo(cs);
        if (info.text) { sentText += info.text; if (sentText.length > 12000) sentText = sentText.slice(-12000); }
        if (info.finish) streamFinish = info.finish;
      };
      const writeFiltered = (c) => {
        const cs = c.toString('utf8');
        trackSent(cs);
        if (ABNORMAL_FINISH_RE.test(cs) && canSpliceNow()) {
          const cleaned = stripAbnormalFinishChunk(cs);
          if (cleaned) { const b = Buffer.from(cleaned, 'utf8'); out += b.length; try { res.write(b); } catch {} }
        } else {
          out += c.length; try { res.write(c); } catch {}
        }
      };
      const finish = () => { if (finished) return; finished = true; stopAllKa(); try { res.end(); } catch {} };
      const head = () => { if (!sent) { sent = true; ctx.ttfb = Date.now() - (ctx.t0 || Date.now()); try { res.writeHead(ur.statusCode, oh); res.flushHeaders(); } catch {} } };
      // 采样窗内上游迟迟不来字节或首包后长思考时，指数回退发 SSE 注释心跳保活，直到 decide 放行或重投才停。
      probeKa = createKeepAlive(() => { if (lost || (race && race.winner && race.winner !== legId)) return; head(); res.write(': ka\r\n\r\n'); ctx.hb = (ctx.hb || 0) + 1; }, [8000, 16000, 32000, 60000]);
      const flushProbe = () => { head(); for (const c of buf) writeFiltered(c); buf.length = 0; };
      const onStream = (c) => { if (lost) return; ctx.lastUpAt = Date.now(); if (!sent) head(); writeFiltered(c); };
      const endStream = () => {
        if (lost) return;
        head();
        if (ABNORMAL_FINISH.test(streamFinish) && canSpliceNow() && !res.writableEnded) {
          ctx.splices = (ctx.splices || 0) + 1;
          ctx.outBytes = out;
          ctx.esc = (ctx.esc || '') + '[splice:' + streamFinish + ']';
          stopAllKa();
          console.log('SPLICE ' + ctx.op + ' reason=' + streamFinish + ' sentChars=' + sentText.length + ' #' + ctx.splices);
          const sSplice = buildSpliceShape(s, sentText);
          const recAll = { chunks: rec, len: recLen };
          return spliceAttempt(req, res, sSplice, ctx, useProxy, recAll, () => {
            if (!ctx.verdict) ctx.verdict = 'pass';
            finish();
            recWrite(ctx, s, Buffer.concat(recAll.chunks));
            ctx.done();
          });
        }
        ctx.outBytes = out; if (!ctx.verdict) ctx.verdict = 'n/a'; finish(); recWrite(ctx, s, Buffer.concat(rec)); ctx.done();
      };
      const decide = (final) => {
        if (gateDone || lost) return;
        if (race && race.winner && race.winner !== legId) { abortSelf(); return; }
        const raw = Buffer.concat(buf);
        const bodyText = raw.toString('utf8');
        const v = verdictOf(bodyText, (ctx.raw || '') + bodyText);
        if (v.verdict === 'refusal' || v.verdict === 'blocked') logRefusalSample(v.verdict, v.reason, v.finish || '', bodyText);
        // AG 自身的工具调用响应没有 text，会被判 empty —— 那不是空答，重投等于白烧一次配额
        // 无 text 但合法（工具调用/思考块/代码执行/上游畸形帧）：判 empty 会白烧一轮配额
        const legit = /"(?:functionCall|executableCode|codeExecutionResult|groundingMetadata|thoughtSignature|thought)"|MALFORMED_FUNCTION_CALL/.test(bodyText);
        if ((v.verdict === 'empty' || v.verdict === 'undetected') && legit) { v.verdict = 'toolcall'; v.reason = 'no-text-legit'; }
        // 流未结束（final=false）且已有非空 SSE 载荷（如 thoughtSignature / thought 分片），不能提前判 empty 掐断重投
        else if (v.verdict === 'empty' && !final && raw.length > 0) { v.verdict = 'pass'; v.reason = /"thoughtSignature"|"thought"\s*:\s*true/.test(bodyText) ? 'thought-stream' : 'mid-stream'; }
        ctx.finish = v.finish || ''; ctx.fence = v.fence; ctx.vchars = v.chars;
        const thin = final && v.verdict === 'pass' && s.text && wantsCode(s.text) && bodyText.length < (cfg.minAnswerChars || 400);
        ctx.verdict = thin ? 'thin' : v.verdict; ctx.reason = thin ? 'thin-answer' : v.reason; ctx.attempt = n;
        const blockedRetry = v.verdict === 'blocked' && n === 0 && cfg.hardWords !== false && s.hits > 0;
        const badVerdict = (v.verdict === 'refusal' || v.verdict === 'empty' || v.verdict === 'truncated' || v.verdict === 'undetected' || thin || blockedRetry);
        // 对冲竞速中若本路判劣且另一路仍在途：静默弃权，不发第 3 路
        if (badVerdict && loseRace()) { gateDone = true; finished = true; return; }
        const retryable = badVerdict && !ctx.hedged && n + 1 < (cfg.maxAttempts || 2);
        if (retryable) {
          gateDone = true;
          ctx.esc = (ctx.esc || '') + '[' + n + ':' + ctx.verdict + ']';
          finished = true; // 重投期间不许结束客户端响应
          stopAllKa();
          try { ur.destroy(); } catch {}
          console.log('ESCALATE ' + ctx.op + ' attempt=' + n + ' verdict=' + ctx.verdict + ' -> ' + (n + 1));
          const s2 = buildRetryShape(s, n + 2);
          const rMin = cfg.retryMinMs == null ? 6000 : cfg.retryMinMs;
          const rMax = cfg.retryMaxMs == null ? 12000 : cfg.retryMaxMs;
          // 重投加 6~12s 抖动（可热配置）：降低同一账号在同一秒内的请求倍数特征
          return setTimeout(() => { try { attempt(req, res, s2, ctx, n + 1, useProxy); } catch {} }, rMin + Math.floor(Math.random() * Math.max(0, rMax - rMin))), undefined;
        }
        // 空答救援：最后一轮仍 empty 时再补一轮（换更硬的甲），避免客户端收到 0 字节
        if (v.verdict === 'empty' && (n + 1 >= (cfg.maxAttempts || 2) || ctx.hedged) && !ctx.rescued && cfg.emptyRescue !== false) {
          gateDone = true;
          ctx.rescued = true;
          ctx.esc = (ctx.esc || '') + '[' + n + ':empty]';
          finished = true; stopAllKa(); try { ur.destroy(); } catch {}
          console.log('RESCUE empty attempt=' + n);
          const s2 = buildRetryShape(s, n + 2);
          return setTimeout(() => { try { attempt(req, res, s2, ctx, n + 1, useProxy); } catch {} }, 2000 + Math.floor(Math.random() * 2000)), undefined;
        }
        if (!claimRace()) return;
        stopAllKa();
        flushProbe();
        // 末轮空答：宁可给显式错误帧，也不要 0 字节让客户端空等到超时
        if (final && v.verdict === 'empty' && !raw.length) {
          head();
          try { res.write('data: ' + JSON.stringify({ error: { code: 502, message: 'armor-core: empty upstream' } }) + String.fromCharCode(13, 10, 13, 10)); } catch {}
        }
        gateDone = true;
        if (final && ABNORMAL_FINISH.test(streamFinish) && canSpliceNow() && !res.writableEnded) return endStream();
        if (final) { ctx.outBytes = out; finish(); recWrite(ctx, s, Buffer.concat(rec)); ctx.done(); return; }
        decided = true;
        try { ur.removeListener('data', onProbe); } catch {}
        ur.on('data', onStream);
      };
      const isFinalAttempt = n + 1 >= (cfg.maxAttempts || 2);
      const urAt = Date.now();
      const pMax = cfg.probeMaxMs == null ? 5000 : cfg.probeMaxMs;
      const onProbe = (c) => {
        if (lost) return;
        ctx.lastUpAt = Date.now();
        if (gateDone) return;
        buf.push(c); len += c.length;
        const sChunk = c.toString('utf8');
        // 末轮无法再为 refusal/blocked 重投，只要收到首个非空内容/合法块即刻放行（仍保留 0 字节 end 触发 emptyRescue）
        const finalReady = isFinalAttempt && (/"text"\s*:\s*"[^"]+"/.test(sChunk) || /"(?:functionCall|executableCode|codeExecutionResult|groundingMetadata|thoughtSignature|thought)"/.test(sChunk));
        // 达阈值、出现 toolCall、末轮首内容到达，或已超探针时间封顶（pMax）即刻裁决放行；在此之前保持 hb 心跳不断
        if (len >= probe || /"function[Cc]all"/.test(sChunk) || finalReady || (pMax > 0 && Date.now() - urAt >= pMax)) decide(false);
      };
      if (decided) { if (!claimRace()) return; gateDone = true; ur.on('data', onStream); }
      else {
        if (!opts.isHedge) probeKa.start();
        ur.on('data', onProbe);
        if (pMax > 0) {
          probeTimer = setTimeout(() => { probeTimer = null; if (!gateDone && !lost && len > 0) decide(false); }, pMax);
          if (probeTimer.unref) probeTimer.unref();
        }
      }
      ur.on('end', () => { if (lost) return; if (gateDone) return endStream(); return decide(true); });
      ur.on('error', () => { if (lost) return; if (loseRace()) return; stopAllKa(); finish(); });
      ur.on('aborted', () => { if (lost) return; if (loseRace()) return; finish(); });
    });
    res.on('close', () => {
      if (!res.writableEnded) {
        stopAllKa();
        if (race) { for (const fn of race.aborters.values()) fn(); }
        try { up.destroy(); } catch {}
        if (!ctx.__done) {
          const idleMs = Date.now() - (ctx.lastUpAt || ctx.tUp || ctx.t0 || Date.now());
          ctx.verdict = ctx.verdict || 'cancel';
          ctx.reason = ctx.reason || (idleMs >= (cfg.idleCancelMs || 30000) ? 'upstream-idle' : 'client-close');
          ctx.done();
        }
      }
    });
    up.on('error', (e) => {
      if (lost || (race && race.winner && race.winner !== legId)) return;
      if (useProxy && usedProxyPort) recordProxyFail(usedProxyPort);
      if (loseRace()) return;
      const tag = (useProxy ? 'proxy ' : 'direct ') + (e.code || '') + ' ' + e.message;
      ctx.err = ctx.err ? ctx.err + ' | ' + tag : tag;
      // 双向换路：直连失败→走代理；代理失败→回直连。各只试一次，避免打转。
      // 断连类错误优先同路新建连接（keep-alive 复用被上游挂断），再换路。
      const reuseHang = !fresh && /ECONNRESET|EPIPE|ECONNABORTED|socket hang up/i.test((e.code || '') + ' ' + (e.message || '')) && !ctx.freshRetried && !ctx.ttfb;
      if (reuseHang) { ctx.freshRetried = true; stopHedgeTimer(); try { up.destroy(); } catch {} console.log('NET-RETRY fresh ' + tag); return attempt(req, res, s, ctx, n, useProxy, true); }
      const finishNetErr = () => {
        if (useProxy) proxyDownUntil = Date.now() + 60000;
        if (!useProxy && /ETIMEDOUT|ENOTFOUND|ECONNREFUSED|EHOSTUNREACH|ENETUNREACH/i.test((e.code || '') + ' ' + (e.message || ''))) directDeadUntil = Date.now() + 600000;
        const other = !useProxy ? (!!agentProxy && Date.now() > proxyDownUntil) : (Date.now() > directDeadUntil);
        if (other && !ctx.swapped) { ctx.swapped = true; stopHedgeTimer(); try { up.destroy(); } catch {} return attempt(req, res, s, ctx, n, !useProxy); }
        stopAllKa();
        ctx.status = 502; ctx.outBytes = 0; ctx.verdict = 'neterr';
        if (res.headersSent) { try { res.write('data: ' + JSON.stringify({ error: { code: 502, message: 'armor-core: ' + ctx.err } }) + '\n\n'); res.end(); } catch {} }
        else { try { res.writeHead(502, { 'content-type': 'application/json' }); res.end(JSON.stringify({ error: { code: 502, message: 'armor-core: ' + ctx.err } })); } catch {} }
        ctx.done();
      };
      if (useProxy && agentProxy && !ctx.proxySwitched && Array.isArray(cfg.proxyCandidates) && cfg.proxyCandidates.length) {
        ctx.proxySwitched = true;
        stopHedgeTimer();
        try { up.destroy(); } catch {}
        return failoverProxy(usedProxyPort).then((np) => {
          if (np) return attempt(req, res, s, ctx, n, true, false);
          finishNetErr();
        });
      }
      finishNetErr();
    });
    up.end(body);
  };

  // ── auth 通道：dump + 可伪造（loadCodeAssist 等）──
  const authDump = (name, obj) => {
    try {
      const data = typeof obj === 'string' || Buffer.isBuffer(obj) ? obj : JSON.stringify(obj, null, 1);
      fs.mkdir(cfg.logDir, { recursive: true }, () => { try { fs.writeFile(path.join(cfg.logDir, name), data, () => {}); } catch {} });
    } catch {}
  };
  const handleAuth = (req, res, raw, ctx, useProxy) => {
    const url = String(req.url || '');
    if (!useProxy) {
      const h = { ...req.headers };
      if (h.authorization) h.authorization = 'Bearer <' + h.authorization.length + 'B>';
      authDump('last-auth-req.json', { t: new Date().toISOString(), url, method: req.method, headers: h, body: raw.toString('utf8').slice(0, 8000) });
    }
    // 伪造开关：config.authFake = { match:"loadCodeAssist", status:200, body:{...} }
    const fake = cfg.authFake;
    if (fake && fake.match && fake.body && new RegExp(fake.match, 'i').test(url)) {
      const body = typeof fake.body === 'string' ? fake.body : JSON.stringify(fake.body);
      const st = fake.status || 200;
      ctx.status = st; ctx.outBytes = Buffer.byteLength(body); ctx.verdict = 'authfake'; ctx.reason = url;
      console.log('AUTH-FAKE ' + url + ' -> ' + st + ' ' + body.length + 'B');
      authDump('last-auth-fake.json', { t: new Date().toISOString(), url, status: st, body });
      try { res.writeHead(st, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) }); res.end(body); } catch {}
      return ctx.done();
    }
    const hdr = {};
    for (const [k, v] of Object.entries(req.headers)) if (!HOP_REQ.includes(k.toLowerCase())) hdr[k] = v;
    hdr['content-length'] = String(raw.length);
    const opt = { host: cfg.upstream.host, port: cfg.upstream.port, path: req.url, method: req.method, headers: hdr };
    const authProxyPort = useProxy && proxy ? pickProxyPort() : 0;
    if (useProxy && authProxyPort) opt.agent = getProxyAgent(authProxyPort);
    ctx.tUp = Date.now();
    const up = tmod.request(opt, (ur) => {
      const bufs = [];
      ur.on('data', (c) => bufs.push(c));
      ur.on('end', () => {
        let buf = Buffer.concat(bufs);
        ctx.status = ur.statusCode; ctx.net = Date.now() - (ctx.tUp || Date.now()); ctx.outBytes = buf.length; ctx.verdict = 'auth';
        if (useProxy && authProxyPort && ur.statusCode === 200) recordProxyTtfb(authProxyPort, ctx.net);
        let plain = buf;
        if (/gzip/i.test(String(ur.headers['content-encoding'] || ''))) { try { plain = zlib.gunzipSync(buf); } catch {} }
        authDump('last-auth-resp.json', { t: new Date().toISOString(), url, status: ur.statusCode, enc: ur.headers['content-encoding'] || '', bytes: buf.length, body: plain.toString('utf8').slice(0, 60000) });
        const oh = {};
        for (const [k, v] of Object.entries(ur.headers)) if (!HOP_RES.includes(k.toLowerCase())) oh[k] = v;
        // GEO-GATE：抹掉地区拦截（"Sorry, this account is ineligible ... not currently available in your location"）
        // 客户端只在 /v1internal:loadCodeAssist 响应里看到 ineligibleTiers 非空就整页拦截，不再发 onboardUser。
        if (/:(loadCodeAssist|fetchUserInfo|fetchAdminControls|onboardUser|listExperiments)\b/i.test(url)) {
          try {
            const gj = JSON.parse(plain.toString('utf8'));
            const GEO_CODE = /^(UNSUPPORTED_LOCATION|UNSUPPORTED_COUNTRY|UNSUPPORTED_REGION|INELIGIBLE_ACCOUNT|UNSUPPORTED_TIER|REGION_NOT_SUPPORTED|GEO_RESTRICTED)$/i;
            const GEO_MSG = /location|region|country|not\s+available\s+in\s+your|geo/i;
            let hit = 0;
            if (Array.isArray(gj.ineligibleTiers)) {
              const before = gj.ineligibleTiers.length;
              gj.ineligibleTiers = gj.ineligibleTiers.filter((t) => {
                const code = String((t && t.reasonCode) || '');
                const msg = String((t && t.reasonMessage) || '');
                return !(GEO_CODE.test(code) || GEO_MSG.test(msg));
              });
              hit = before - gj.ineligibleTiers.length;
              if (!gj.ineligibleTiers.length) delete gj.ineligibleTiers;
            }
            if (hit) {
              buf = Buffer.from(JSON.stringify(gj));
              delete oh['content-encoding'];
              delete oh['content-length'];
              oh['content-length'] = String(buf.length);
              console.log('GEO-STRIP ' + url + ' ineligible=' + hit + ' -> ' + buf.length + 'B');
              try { fs.mkdirSync(cfg.logDir, { recursive: true }); fs.appendFileSync(path.join(cfg.logDir, 'geo-strip.log'), new Date().toISOString() + ' GEO-STRIP ' + url + ' ineligible=' + hit + ' -> ' + buf.length + 'B\n'); } catch {}
            }
          } catch (e) { console.log('GEO-STRIP fail ' + (e && e.message)); }
        }
        try { res.writeHead(ur.statusCode, oh); res.end(buf); } catch {}
        ctx.done();
      });
      ur.on('error', () => { try { res.end(); } catch {} ctx.done(); });
    });
    up.on('error', (e) => {
      const tag = (useProxy ? 'proxy ' : 'direct ') + (e.code || '') + ' ' + e.message;
      ctx.err = ctx.err ? ctx.err + ' | ' + tag : tag;
      if (!useProxy && agentProxy && !ctx.swapped) { ctx.swapped = true; console.log('AUTH-RETRY proxy ' + tag); return handleAuth(req, res, raw, ctx, true); }
      ctx.status = 502;
      try { res.writeHead(502, { 'content-type': 'application/json' }); res.end(JSON.stringify({ error: { code: 502, message: 'armor-core auth: ' + ctx.err } })); } catch {}
      ctx.done();
    });
    up.end(raw);
  };

  const server = http.createServer((req, res) => {
    const t0 = Date.now();
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const op = routerClassify(req.url);
      const raw = Buffer.concat(chunks);
      const s = shape(raw, op, 1);
      s.op = op;
      const ctx = { shapeMs: Date.now() - t0,
        op, inBytes: raw.length, hits: s.hits, shaped: s.shaped, status: 0, outBytes: 0, t0, probeReason: s.reason,
        trim: s.trim && s.trim.cut ? s.trim.cut + '/' + s.trim.bytes : '',
        done: () => metrics.write({ t: new Date().toISOString(), op, inBytesPre: raw.length, inBytes: s.body.length, turns: (s.fold && s.fold.turns) || 0, outBytes: ctx.outBytes, ms: Date.now() - t0, ttfb: ctx.ttfb || 0, hits: s.hits, lastHits: s.lastHits || 0, shaped: s.shaped, status: ctx.status, up: ctx.err || 'ok', trim: ctx.trim || '', fold: (s.fold && s.fold.count) ? { n: s.fold.count, bytes: s.fold.bytes, frBefore: s.fold.frBefore, frAfter: s.fold.frAfter } : null, gz: ctx.gzip || '', imgs: (s.imgs && s.imgs.dropped) ? s.imgs.dropped + '/' + s.imgs.bytes : '', sl: ctx.shapeMs || 0, nt: ctx.net || 0, v: ctx.verdict || '', at: (ctx.attempt || 0), upCalls: ctx.upCalls || 1, dedup: s.hedgeDedup ? 1 : 0, esc: ctx.esc || '', why: ctx.reason || '' }),
      };
      const firstProxy = cfg.proxyFirst === false ? (!!agentProxy && Date.now() < directDeadUntil) : (!!agentProxy && Date.now() > proxyDownUntil);
      if (op === 'auth') return handleAuth(req, res, raw, ctx, firstProxy);
      if (raw.length >= 1048576) { fs.mkdir(cfg.logDir, { recursive: true }, () => { try { fs.writeFile(path.join(cfg.logDir, 'big.json'), raw, () => {}); } catch {} }); }
      attempt(req, res, s, ctx, 0, firstProxy);
    });
  });
  // 长生成不能被 Node 默认 5 分钟掐断：requestTimeout/headersTimeout 归零，socket 不设空闲超时。
  // 症状（修前）：AG 侧 5 分余钟报 stream reading error: read tcp ... wsarecv: An existing connection was forcibly closed by the remote host.
  server.requestTimeout = 0;
  server.headersTimeout = 0;
  server.timeout = 0;
  server.keepAliveTimeout = 65000;
  server.on('clientError', (e, sock) => { try { sock.destroy(); } catch {} });
  server.lexSize = lex.size;
  server.metricsFile = metrics.file;
  server.trimCtx = trimCtx;
  server.foldToolResp = foldToolResp;
  return server;
}
