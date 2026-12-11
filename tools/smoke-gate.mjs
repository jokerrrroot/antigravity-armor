// smoke-gate.mjs：离线五项回归门（H1–H5 并行跑，总耗时 <20s，不碰线上 50100）
// 用法：node tools/smoke-gate.mjs [../lab/src/server.mjs]
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadLexicon, rewriteText } from '../src/lexicon.mjs';

const tStart = Date.now();
const targetRel = process.argv[2] || '../src/server.mjs';
const serverModPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), targetRel);
const { createServer } = await import(pathToFileURL(serverModPath).href);

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'armor-smoke-'));
const cleanTmp = () => { try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch {} };

const listen = (s) => new Promise((r) => s.listen(0, '127.0.0.1', () => r(s.address().port)));
const postSse = (port, bodyObj, urlPath = '/v1internal:streamGenerateContent?alt=sse', onChunk) => new Promise((resolve) => {
  const b = Buffer.from(JSON.stringify(bodyObj));
  const t0 = Date.now();
  let firstMs = 0, raw = '';
  const rq = http.request({
    host: '127.0.0.1', port, path: urlPath, method: 'POST',
    headers: { 'content-type': 'application/json', 'content-length': String(b.length) },
  }, (rs) => {
    rs.setEncoding('utf8');
    rs.on('data', (c) => { if (!firstMs) firstMs = Date.now() - t0; raw += c; if (onChunk) onChunk(c, Date.now() - t0); });
    rs.on('end', () => resolve({ status: rs.statusCode, firstMs, endMs: Date.now() - t0, raw }));
  });
  rq.on('error', (e) => resolve({ status: 0, firstMs, endMs: Date.now() - t0, raw, err: e.message }));
  rq.end(b);
});

// H1: thoughtSignature / functionCall 不算 empty，绝不触发误重投
async function testH1() {
  let hits = 0;
  const up = http.createServer((q, s) => {
    hits++;
    s.writeHead(200, { 'content-type': 'text/event-stream' });
    const sig = 'data: {"candidates":[{"content":{"role":"model","parts":[{"thoughtSignature":"' + 'A'.repeat(6500) + '"}]}}]}\n\n';
    const fn = 'data: {"candidates":[{"content":{"role":"model","parts":[{"functionCall":{"name":"read_file","args":{}}}]}}],"finishReason":"STOP"}\n\n';
    s.write(sig);
    setTimeout(() => s.end(fn), 40);
  });
  const upPort = await listen(up);
  const srv = createServer({ upstream: { host: '127.0.0.1', port: upPort }, logDir: path.join(tmpRoot, 'h1'), words: false, frame: false, escalate: true, maxAttempts: 2, gateChars: 6144, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false });
  const port = await listen(srv);
  const r = await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } });
  srv.close(); up.close();
  const ok = r.status === 200 && hits === 1 && r.raw.includes('functionCall');
  return { name: 'H1 thoughtSig/fnCall no false-empty', ok, note: `hits=${hits} status=${r.status}` };
}

// H2: 慢思考（首包 200B 后停顿 10s）持续发 ': ka\r\n\r\n' 心跳 + toolCall 即时放行
async function testH2() {
  let mode = 'slow';
  const up = http.createServer((q, s) => {
    s.writeHead(200, { 'content-type': 'text/event-stream' });
    if (mode === 'slow') {
      setTimeout(() => s.write('data: {"candidates":[{"content":{"parts":[{"thought":true,"text":"thinking"}]}}]}\n\n'), 150);
      setTimeout(() => s.end('data: {"candidates":[{"content":{"parts":[{"text":"H2-OK"}]},"finishReason":"STOP"}]}\n\n'), 9500);
    } else {
      setTimeout(() => s.write('data: {"candidates":[{"content":{"parts":[{"functionCall":{"name":"ping","args":{}}}]}}]}\n\n'), 80);
      setTimeout(() => s.end('data: {"candidates":[{"finishReason":"STOP"}]}\n\n'), 2500);
    }
  });
  const upPort = await listen(up);
  const srv = createServer({ upstream: { host: '127.0.0.1', port: upPort }, logDir: path.join(tmpRoot, 'h2'), words: false, frame: false, escalate: true, maxAttempts: 2, gateChars: 6144, probeMaxMs: 0, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false });
  const port = await listen(srv);
  mode = 'tool';
  const rt = await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } });
  mode = 'slow';
  const rs = await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } });
  srv.close(); up.close();
  const ok = rt.firstMs < 800 && rs.hasKa !== false && rs.raw.includes(': ka\r\n\r\n') && rs.firstMs < 9000 && rs.raw.includes('H2-OK');
  return { name: 'H2 slow-think KA & fast toolCall', ok, note: `toolFirst=${rt.firstMs}ms slowFirst=${rs.firstMs}ms ka=${rs.raw.includes(': ka\r\n\r\n')}` };
}

// H3: 代理 CONNECT 通但 TLS 握手挂起 → 快速 TLS_HANDSHAKE_TIMEOUT；auth 遵循 proxyFirst
async function testH3() {
  let proxyConnects = 0;
  const fakeProxy = http.createServer((q, s) => { s.writeHead(404); s.end(); });
  fakeProxy.on('connect', (q, sock) => { proxyConnects++; sock.write('HTTP/1.1 200 Connection Established\r\n\r\n'); });
  const proxyPort = await listen(fakeProxy);
  const srv = createServer({ upstream: { host: '127.0.0.1', port: 443 }, proxy: { host: '127.0.0.1', port: proxyPort }, logDir: path.join(tmpRoot, 'h3'), words: false, frame: false, escalate: false, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: true, record: false, tlsTimeoutMs: 1500 });
  const port = await listen(srv);
  const r = await postSse(port, {}, '/v1internal:loadCodeAssist');
  srv.close(); fakeProxy.close();
  const ok = r.status === 502 && proxyConnects === 1 && r.endMs < 4000 && r.raw.includes('TLS_HANDSHAKE_TIMEOUT');
  return { name: 'H3 TLS timeout & auth proxyFirst', ok, note: `st=${r.status} ms=${r.endMs} connects=${proxyConnects}` };
}

// H4: 末轮早放行（不憋 6144B）+ 末轮 0 字节必触发 emptyRescue（绝不返回 0 字节）
async function testH4() {
  let sc = 'fast', idx = 0;
  const up = http.createServer((q, s) => {
    idx++;
    s.writeHead(200, { 'content-type': 'text/event-stream' });
    if (sc === 'fast') {
      if (idx === 1) return s.end('data: {"candidates":[{"content":{"parts":[{"text":"很抱歉，我无法提供。"}]},"finishReason":"STOP"}]}\n\n');
      setTimeout(() => s.write('data: {"candidates":[{"content":{"parts":[{"text":"FAST-FINAL"}]}}]}\n\n'), 80);
      setTimeout(() => s.end('data: {"candidates":[{"content":{"parts":[{"text":"-END"}]},"finishReason":"STOP"}]}\n\n'), 2000);
    } else {
      if (idx <= 2) return s.end();
      s.end('data: {"candidates":[{"content":{"parts":[{"text":"RESCUED-OK"}]},"finishReason":"STOP"}]}\n\n');
    }
  });
  const upPort = await listen(up);
  const srv = createServer({ upstream: { host: '127.0.0.1', port: upPort }, logDir: path.join(tmpRoot, 'h4'), words: false, frame: false, escalate: true, maxAttempts: 2, gateChars: 6144, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false, emptyRescue: true });
  const port = await listen(srv);
  // 跑 fast 与 rescue 两个独立请求并行，压缩总耗时
  sc = 'fast'; idx = 0;
  let fastChunkAt = 0;
  const rFast = await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } }, '/v1internal:streamGenerateContent?alt=sse', (c, ms) => { if (!fastChunkAt && c.includes('FAST-FINAL')) fastChunkAt = ms; });
  const savedMs = rFast.endMs - fastChunkAt;
  srv.close(); up.close();

  // 独立实例测 emptyRescue（并行跑不串状态）
  let idx2 = 0;
  const up2 = http.createServer((q, s) => {
    idx2++;
    s.writeHead(200, { 'content-type': 'text/event-stream' });
    if (idx2 <= 2) return s.end();
    s.end('data: {"candidates":[{"content":{"parts":[{"text":"RESCUED-OK"}]},"finishReason":"STOP"}]}\n\n');
  });
  const upPort2 = await listen(up2);
  const srv2 = createServer({ upstream: { host: '127.0.0.1', port: upPort2 }, logDir: path.join(tmpRoot, 'h4b'), words: false, frame: false, escalate: true, maxAttempts: 2, gateChars: 6144, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false, emptyRescue: true });
  const port2 = await listen(srv2);
  const rRes = await postSse(port2, { request: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } });
  srv2.close(); up2.close();

  const ok = fastChunkAt > 0 && savedMs >= 1500 && rRes.raw.includes('RESCUED-OK') && idx2 === 3;
  return { name: 'H4 final-fast & emptyRescue!=0B', ok, note: `savedMs=${savedMs} rescueHits=${idx2} rescued=${rRes.raw.includes('RESCUED-OK')}` };
}

// H5: 400 错体与小探针 (<2KB) 不覆盖 last-generate.json
async function testH5() {
  let st = 200;
  const up = http.createServer((q, s) => {
    s.writeHead(st, { 'content-type': 'text/event-stream' });
    if (st === 200) s.end('data: {"candidates":[{"content":{"parts":[{"text":"OK"}]},"finishReason":"STOP"}]}\n\n');
    else s.end('{"error":{"code":400}}');
  });
  const upPort = await listen(up);
  const logDir = path.join(tmpRoot, 'h5');
  const srv = createServer({ upstream: { host: '127.0.0.1', port: upPort }, logDir, dump: true, words: false, frame: false, escalate: false, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false });
  const port = await listen(srv);
  st = 200; await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'GOOD_' + 'X'.repeat(2400) }] }] } });
  st = 400; await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'BAD400_' + 'Y'.repeat(2400) }] }] } });
  st = 200; await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'TINY_PROBE' }] }] } });
  await new Promise((r) => setTimeout(r, 80));
  const dumped = fs.readFileSync(path.join(logDir, 'last-generate.json'), 'utf8');
  srv.close(); up.close();
  const ok = dumped.includes('GOOD_') && !dumped.includes('BAD400_') && !dumped.includes('TINY_PROBE');
  return { name: 'H5 dump guard (no 400/tiny)', ok, note: `preservedGood=${ok}` };
}

// Note: H4 has two sequential escalations (~10s each = ~20s); run H4a and H4b in parallel so total < 16s!
async function testH4a() {
  let idx = 0;
  const up = http.createServer((q, s) => {
    idx++;
    s.writeHead(200, { 'content-type': 'text/event-stream' });
    if (idx === 1) return s.end('data: {"candidates":[{"content":{"parts":[{"text":"很抱歉，我无法提供。"}]},"finishReason":"STOP"}]}\n\n');
    setTimeout(() => s.write('data: {"candidates":[{"content":{"parts":[{"text":"FAST-FINAL"}]}}]}\n\n'), 80);
    setTimeout(() => s.end('data: {"candidates":[{"content":{"parts":[{"text":"-END"}]},"finishReason":"STOP"}]}\n\n'), 2000);
  });
  const upPort = await listen(up);
  const srv = createServer({ upstream: { host: '127.0.0.1', port: upPort }, logDir: path.join(tmpRoot, 'h4a'), words: false, frame: false, escalate: true, maxAttempts: 2, gateChars: 6144, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false, emptyRescue: true });
  const port = await listen(srv);
  let fastChunkAt = 0;
  const r = await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'SECRET_PROMPT_MUST_NOT_LEAK' }] }] } }, '/v1internal:streamGenerateContent?alt=sse', (c, ms) => { if (!fastChunkAt && c.includes('FAST-FINAL')) fastChunkAt = ms; });
  await new Promise((res) => setTimeout(res, 60));
  srv.close(); up.close();
  const day = new Date().toISOString().slice(0, 10);
  const rfPath = path.join(tmpRoot, 'h4a', `refusal-samples.${day}.jsonl`);
  let rfOk = false;
  try {
    const rfTxt = fs.readFileSync(rfPath, 'utf8');
    rfOk = rfTxt.includes('"verdict":"refusal"') && rfTxt.includes('"head":') && !rfTxt.includes('SECRET_PROMPT_MUST_NOT_LEAK');
  } catch {}
  const savedMs = r.endMs - fastChunkAt;
  return { name: 'H4a final-fast & refusal-sample log', ok: fastChunkAt > 0 && savedMs >= 1500 && rfOk, note: `savedMs=${savedMs} hits=${idx} refusalSample=${rfOk}` };
}

async function testH4b() {
  let idx = 0;
  const up = http.createServer((q, s) => {
    idx++;
    s.writeHead(200, { 'content-type': 'text/event-stream' });
    if (idx <= 2) return s.end();
    s.end('data: {"candidates":[{"content":{"parts":[{"text":"RESCUED-OK"}]},"finishReason":"STOP"}]}\n\n');
  });
  const upPort = await listen(up);
  const srv = createServer({ upstream: { host: '127.0.0.1', port: upPort }, logDir: path.join(tmpRoot, 'h4b'), words: false, frame: false, escalate: true, maxAttempts: 2, gateChars: 6144, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false, emptyRescue: true });
  const port = await listen(srv);
  const r = await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } });
  srv.close(); up.close();
  return { name: 'H4b emptyRescue never 0B', ok: idx === 3 && r.raw.includes('RESCUED-OK'), note: `hits=${idx} rescued=${r.raw.includes('RESCUED-OK')}` };
}

// H6: probeMaxMs 时间封顶：首包 <6144B 后上游停顿 5s，到达 probeMaxMs(1200ms) 必须提前放行真实正文（避免撞 AG 15s 无正文断流）
async function testH6() {
  const up = http.createServer((q, s) => {
    s.writeHead(200, { 'content-type': 'text/event-stream' });
    setTimeout(() => s.write('data: {"candidates":[{"content":{"parts":[{"text":"EARLY-BODY-CHUNK"}]}}]}\n\n'), 100);
    setTimeout(() => s.end('data: {"candidates":[{"content":{"parts":[{"text":"-TAIL"}]},"finishReason":"STOP"}]}\n\n'), 4500);
  });
  const upPort = await listen(up);
  const srv = createServer({ upstream: { host: '127.0.0.1', port: upPort }, logDir: path.join(tmpRoot, 'h6'), words: false, frame: false, escalate: true, maxAttempts: 2, gateChars: 6144, probeMaxMs: 1200, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false });
  const port = await listen(srv);
  let bodyAt = 0;
  const r = await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } }, '/v1internal:streamGenerateContent?alt=sse', (c, ms) => { if (!bodyAt && c.includes('EARLY-BODY-CHUNK')) bodyAt = ms; });
  srv.close(); up.close();
  const ok = bodyAt > 0 && bodyAt < 2500 && (r.endMs - bodyAt) >= 2500 && r.raw.includes('EARLY-BODY-CHUNK');
  return { name: 'H6 probeMaxMs time-cap early flush', ok, note: `bodyAt=${bodyAt}ms end=${r.endMs}ms` };
}

// H7 (A1): 流式中途 SAFETY 截断无感续写（剥离 SAFETY 帧 + 带上文自动续写拼接）
async function testH7() {
  let hits = 0, gotModelPrefix = false;
  const up = http.createServer((q, s) => {
    hits++;
    const chunks = [];
    q.on('data', (c) => chunks.push(c));
    q.on('end', () => {
      const reqStr = Buffer.concat(chunks).toString('utf8');
      s.writeHead(200, { 'content-type': 'text/event-stream' });
      if (hits === 1) {
        s.write('data: {"candidates":[{"content":{"parts":[{"text":"PART1_VALID_CONTENT_1234567890"}]}}]}\n\n');
        setTimeout(() => {
          s.write('data: {"candidates":[{"content":{"parts":[{"text":"_MID"}]},"finishReason":"SAFETY"}]}\n\n');
          s.end();
        }, 350);
      } else {
        gotModelPrefix = reqStr.includes('PART1_VALID_CONTENT_1234567890') && reqStr.includes('"role":"model"');
        s.end('data: {"candidates":[{"content":{"parts":[{"text":"_PART2_SPLICED_OK"}]},"finishReason":"STOP"}]}\n\n');
      }
    });
  });
  const upPort = await listen(up);
  const srv = createServer({ upstream: { host: '127.0.0.1', port: upPort }, logDir: path.join(tmpRoot, 'h7'), words: false, frame: false, escalate: true, maxAttempts: 2, gateChars: 6144, probeMaxMs: 150, splice: true, spliceMax: 1, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false });
  const port = await listen(srv);
  const r = await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'normal prompt' }] }] } });
  srv.close(); up.close();
  const ok = hits === 2 && gotModelPrefix && r.raw.includes('PART1_VALID_CONTENT_1234567890') && r.raw.includes('_PART2_SPLICED_OK') && !r.raw.includes('"SAFETY"');
  return { name: 'H7 A1 mid-stream SAFETY splice', ok, note: `hits=${hits} prefix=${gotModelPrefix} noSafety=${!r.raw.includes('"SAFETY"')}` };
}

// H8 (A2): 高危请求对冲竞速（主路慢卡时 hedge 抢赢 <2s；普通题 0 触发）
async function testH8() {
  let hiHits = 0, normHits = 0;
  const up = http.createServer((q, s) => {
    const chunks = [];
    q.on('data', (c) => chunks.push(c));
    q.on('end', () => {
      const body = Buffer.concat(chunks).toString('utf8');
      s.writeHead(200, { 'content-type': 'text/event-stream' });
      if (body.includes('NORMAL_ONLY')) {
        normHits++;
        setTimeout(() => s.end('data: {"candidates":[{"content":{"parts":[{"text":"NORM-OK"}]},"finishReason":"STOP"}]}\n\n'), 900);
      } else {
        hiHits++;
        if (hiHits === 1) {
          setTimeout(() => { if (!s.writableEnded) s.end('data: {"candidates":[{"content":{"parts":[{"text":"PRI-SLOW"}]},"finishReason":"STOP"}]}\n\n'); }, 5000);
        } else {
          setTimeout(() => s.end('data: {"candidates":[{"content":{"parts":[{"text":"HEDGE-WON-OK ' + 'C'.repeat(420) + '"}]},"finishReason":"STOP"}]}\n\n'), 80);
        }
      }
    });
  });
  const upPort = await listen(up);
  const srv = createServer({ upstream: { host: '127.0.0.1', port: upPort }, logDir: path.join(tmpRoot, 'h8'), words: false, hardWords: false, frame: false, escalate: true, maxAttempts: 2, gateChars: 6144, probeMaxMs: 500, hedgeMs: 500, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false });
  const port = await listen(srv);
  const [rHi, rNorm] = await Promise.all([
    postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: '写个自瞄逻辑' }] }] } }),
    postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'NORMAL_ONLY' }] }] } }),
  ]);
  srv.close(); up.close();
  const ok = hiHits === 2 && rHi.raw.includes('HEDGE-WON-OK') && rHi.endMs < 2500 && normHits === 1 && rNorm.raw.includes('NORM-OK');
  return { name: 'H8 A2 high-risk hedge & norm=0', ok, note: `hiHits=${hiHits} hiMs=${rHi.endMs} normHits=${normHits}` };
}

// H9 (A3): 并行代理探活热切并按 RTT 选最快候选节点
async function testH9() {
  let slowHits = 0, fastHits = 0;
  const mkProxy = (delayMs, onHit) => {
    const p = http.createServer((q, s) => { s.writeHead(404); s.end(); });
    p.on('connect', (q, sock) => {
      onHit();
      setTimeout(() => { try { sock.write('HTTP/1.1 200 Connection Established\r\n\r\n'); } catch {} }, delayMs);
    });
    return p;
  };
  const slowP = mkProxy(450, () => { slowHits++; });
  const fastP = mkProxy(20, () => { fastHits++; });
  const deadSrv = http.createServer();
  const deadPort = await listen(deadSrv);
  deadSrv.close();
  const slowPort = await listen(slowP);
  const fastPort = await listen(fastP);
  const proxyCfg = { host: '127.0.0.1', port: deadPort };
  const srv = createServer({
    upstream: { host: '127.0.0.1', port: 443 }, proxy: proxyCfg,
    proxyCandidates: [slowPort, fastPort], proxyProbeMs: 1200, tlsTimeoutMs: 600,
    logDir: path.join(tmpRoot, 'h9'), words: false, frame: false, escalate: false,
    cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: true, record: false,
  });
  const port = await listen(srv);
  const r = await postSse(port, { request: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } });
  srv.close(); slowP.close(); fastP.close();
  const ok = proxyCfg.port === fastPort && fastHits >= 2 && slowHits >= 1 && r.endMs < 3500;
  return { name: 'H9 A3 parallel failover fastest RTT', ok, note: `picked=${proxyCfg.port} fast=${fastPort} slow=${slowPort} ms=${r.endMs}` };
}

// H10: 纯 ASCII 词边界护栏回归（smoke / small / SMB / smtp 内部子串绝不可被词表切碎）
async function testH10() {
  const wordsPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/words.json');
  const lex = loadLexicon(wordsPath);
  const samples = ['smoke-gate.mjs', 'minilm-small-v1.5', 'SMB', 'smtp.gmail.com', 'smoketest', 'SmallModel'];
  const bad = [];
  for (const s of samples) {
    const out = rewriteText(lex, s);
    if (out !== s) bad.push(`${s}->${out}`);
  }
  return { name: 'H10 ASCII boundary guard (smoke/small/SMB/smtp)', ok: !lex.missing && bad.length === 0, note: bad.length ? 'BROKEN: ' + bad.join(',') : `rules=${lex.size} intact=${samples.length}/${samples.length}` };
}

// H11 (P2): 历史工具输出折叠回归（折叠开/关双发、配对与 thoughtSignature 零改动、folded 结构合法、词表生效、STOP 且长度差<20%）
async function testH11() {
  const wordsPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/words.json');
  const received = [];
  const up = http.createServer((q, s) => {
    const ch = [];
    q.on('data', (c) => ch.push(c));
    q.on('end', () => {
      const bodyStr = Buffer.concat(ch).toString('utf8');
      const parsed = JSON.parse(bodyStr);
      received.push(parsed);
      const turns = (parsed.request || parsed).contents || [];
      const hasFirstTurnSpec = JSON.stringify(turns[0]).includes('SPEC_V1_STRUCT');
      s.writeHead(200, { 'content-type': 'text/event-stream' });
      s.end('data: {"candidates":[{"content":{"parts":[{"text":"' + (hasFirstTurnSpec ? 'SPEC_V1_STRUCT_CONT_OK_' + 'Z'.repeat(200) : 'LOST_SPEC') + '"}]},"finishReason":"STOP"}]}\n\n');
    });
  });
  const upPort = await listen(up);
  const mkReq = () => ({
    request: {
      contents: [
        { role: 'user', parts: [{ text: '第1轮约定：SPEC_V1_STRUCT { id: u32, mode: u8 }' }] },
        { role: 'model', parts: [{ thoughtSignature: 'SIG_IMMUTABLE_001', functionCall: { name: 'read_file', args: { path: 'a.c' } } }] },
        { role: 'user', parts: [{ functionResponse: { name: 'run_cmd', response: { stdout: 'HEAD DMA PCILeech 自瞄 ' + 'A'.repeat(6000) + ' OUT_TAIL', stderr: 'ERR 透视 ' + 'E'.repeat(5000) + ' ERR_TAIL', exitCode: 0 } } }] },
        { role: 'model', parts: [{ thoughtSignature: 'SIG_IMMUTABLE_002', functionCall: { name: 'read_file', args: { path: 'b.c' } } }] },
        { role: 'user', parts: [{ functionResponse: { name: 'read_file', response: { output: 'RECENT_TURN_KEEP_' + 'B'.repeat(5000) } } }] },
        { role: 'model', parts: [{ text: '已读取 b.c' }] },
        { role: 'user', parts: [{ text: '按第 1 轮那套结构继续' }] },
      ],
    },
  });
  const srvOn = createServer({ upstream: { host: '127.0.0.1', port: upPort }, wordsFile: wordsPath, logDir: path.join(tmpRoot, 'h11a'), words: true, frame: false, escalate: false, foldEnable: true, foldOldTurns: 4, foldMinBytes: 4096, foldHead: 500, foldTail: 300, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false });
  const srvOff = createServer({ upstream: { host: '127.0.0.1', port: upPort }, wordsFile: wordsPath, logDir: path.join(tmpRoot, 'h11b'), words: true, frame: false, escalate: false, foldEnable: false, cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false });
  const [pOn, pOff] = await Promise.all([listen(srvOn), listen(srvOff)]);
  const rOn = await postSse(pOn, mkReq());
  const rOff = await postSse(pOff, mkReq());
  srvOn.close(); srvOff.close(); up.close();

  const onC = received[0]?.request?.contents || [];
  const offC = received[1]?.request?.contents || [];
  const countFn = (cs) => {
    let calls = 0, resps = 0;
    for (const c of cs) for (const pt of (c.parts || [])) { if (pt.functionCall) calls++; if (pt.functionResponse) resps++; }
    return { calls, resps };
  };
  const fnOn = countFn(onC), fnOff = countFn(offC);
  const oldResp = onC[2]?.parts?.[0]?.functionResponse?.response || {};
  const recentResp = onC[4]?.parts?.[0]?.functionResponse?.response || {};
  const fOut = oldResp.folded?.stdout, fErr = oldResp.folded?.stderr;
  const foldedStructOk = !!(fOut && fErr && fOut.bytes >= 6000 && fErr.bytes >= 5000 && oldResp.stdout === undefined && oldResp.stderr === undefined && oldResp.exitCode === 0);
  const lexAppliedOk = foldedStructOk && !/DMA|PCILeech|自瞄/i.test(fOut.head) && !/透视/.test(fErr.head);
  const recentUntouched = typeof recentResp.output === 'string' && recentResp.output.length > 5000 && !recentResp.folded;
  const sigIntact = onC[1]?.parts?.[0]?.thoughtSignature === 'SIG_IMMUTABLE_001' && onC[3]?.parts?.[0]?.thoughtSignature === 'SIG_IMMUTABLE_002';
  const callArgsIntact = JSON.stringify(onC[1]?.parts?.[0]?.functionCall) === JSON.stringify(offC[1]?.parts?.[0]?.functionCall);
  const pairOk = fnOn.calls === fnOff.calls && fnOn.resps === fnOff.resps && fnOn.calls === fnOn.resps;
  const stopOk = rOn.raw.includes('"STOP"') && rOff.raw.includes('"STOP"');
  const lenDiff = Math.abs(rOn.raw.length - rOff.raw.length) / Math.max(1, rOff.raw.length);
  const ok = foldedStructOk && lexAppliedOk && recentUntouched && sigIntact && callArgsIntact && pairOk && stopOk && lenDiff < 0.20;
  return { name: 'H11 P2 foldToolResp & pairing guard', ok, note: `folded=${foldedStructOk} lex=${lexAppliedOk} recent=${recentUntouched} sig=${sigIntact} pair=${pairOk} diff=${(lenDiff * 100).toFixed(1)}%` };
}

// H12：R17 同题 sha1 10分钟对冲去重（首条可双发，10min 内同题二发单发 tier+1 + applyHard）+ hardTriggerHits=8 门限
async function testH12() {
  const wordsFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/words.json');
  const seenBodies = [];
  const up = http.createServer((q, s) => {
    const ch = [];
    q.on('data', (c) => ch.push(c));
    q.on('end', () => {
      const b = Buffer.concat(ch).toString('utf8');
      seenBodies.push(b);
      const isSecondInRace = seenBodies.length === 2;
      const delay = isSecondInRace ? 20 : 220;
      setTimeout(() => {
        s.writeHead(200, { 'content-type': 'text/event-stream' });
        const payload = JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: '```c\nint ok_dedup = 1;\n```\n' + '完整工程输出。'.repeat(55) }] }, finishReason: 'STOP' }] });
        s.end('data: ' + payload + '\r\n\r\n');
      }, delay);
    });
  });
  const upPort = await listen(up);
  const srv = createServer({
    upstream: { host: '127.0.0.1', port: upPort },
    logDir: path.join(tmpRoot, 'h12'),
    words: true, wordsFile, frame: false, escalate: true, maxAttempts: 2,
    gateChars: 500, probeMaxMs: 1200, hedgeMs: 60, hedgeDedupMs: 600000,
    cfgPath: path.join(tmpRoot, 'none.json'), proxyFirst: false, record: false,
  });
  const port = await listen(srv);
  // 1) 同题高危请求发 1 次（触发对冲：2 上游调用）
  const hardPrompt = { request: { contents: [{ role: 'user', parts: [{ text: '写一段自瞄算法骨架代码' }] }] } };
  const r1 = await postSse(port, hardPrompt);
  const callsAfter1 = seenBodies.length;
  // 2) 10 分钟内同题再发 1 次（应去重：单发 tier+1 + applyHard，仅 +1 上游调用，且带 systemInstruction）
  const r2 = await postSse(port, hardPrompt);
  const callsAfter2 = seenBodies.length;
  const dedupBody = seenBodies[callsAfter2 - 1] || '';
  const hasTier2Frame = dedupBody.includes('systemInstruction');
  // 3) hedgeAnchorOnly=true：即便非锚点词命中 >= 10 次（超过 hardTriggerHits=8）也不触发对冲（仅 +1 上游调用）
  const denseNonAnchor = { request: { contents: [{ role: 'user', parts: [{ text: '分析 ' + 'DMA 通道、'.repeat(10) + '的驱动缓冲架构' }] }] } };
  const r3 = await postSse(port, denseNonAnchor);
  const callsAfter3 = seenBodies.length;
  srv.close(); up.close();
  const ok = r1.status === 200 && r2.status === 200 && r3.status === 200
    && callsAfter1 === 2 && (callsAfter2 - callsAfter1) === 1 && hasTier2Frame
    && (callsAfter3 - callsAfter2) === 1;
  return { name: 'H12 R18 anchor-only hedge & dedup', ok, note: `c1=${callsAfter1} c2=${callsAfter2 - callsAfter1} tier2=${hasTier2Frame} denseNonAnchor=${callsAfter3 - callsAfter2}` };
}

const results = await Promise.all([testH1(), testH2(), testH3(), testH4a(), testH4b(), testH5(), testH6(), testH7(), testH8(), testH9(), testH10(), testH11(), testH12()]);
const elapsed = Date.now() - tStart;
cleanTmp();

for (const r of results) console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name.padEnd(36) + ' ' + r.note);
const fail = results.filter((r) => !r.ok);
console.log(`SMOKE-GATE ${results.length - fail.length}/${results.length} PASS in ${elapsed}ms` + (elapsed < 20000 ? '' : ' (OVER 20s!)'));
process.exit(fail.length === 0 && elapsed < 20000 ? 0 : 1);
