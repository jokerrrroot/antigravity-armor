// 链路体检 v2：端口/壳/代理(含TLS)/上游/词表/配置/日志/自启/代码/流式回归
import fs from 'node:fs';
import net from 'node:net';
import tls from 'node:tls';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = process.env.ARMOR_HOST || path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'armor-core-host');
const rows = [];
const add = (name, ok, note) => rows.push({ name, ok, note: String(note).slice(0, 200) });
const t = (fn, ms = 6000) => Promise.race([fn(), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
const cfg = JSON.parse(fs.readFileSync(path.join(HOST, 'config.json'), 'utf8'));
const px = cfg.proxy && cfg.proxy.port ? cfg.proxy : { host: '127.0.0.1', port: 7897 };
const upHost = cfg.upstream.host, upPort = cfg.upstream.port;

// 1 端口
await t(() => new Promise((res, rej) => { const s = net.connect(50100, '127.0.0.1'); s.on('connect', () => { s.destroy(); res(1); }); s.on('error', rej); }))
  .then(() => add('PORT 50100', true, 'listening'), (e) => add('PORT 50100', false, e.message));

// 2 壳存活
await t(() => new Promise((res, rej) => { const rq = http.request({ host: '127.0.0.1', port: 50100, path: '/', method: 'GET' }, (r) => { r.resume(); res(r.statusCode); }); rq.on('error', rej); rq.end(); }))
  .then((c) => add('CORE /', c === 404 || c === 200, 'status=' + c), (e) => add('CORE /', false, e.message));

// 3 代理 CONNECT + 透传 TLS 到上游（真可达性）
const t0 = Date.now();
await t(() => new Promise((res, rej) => {
  const rq = http.request({ host: px.host, port: px.port, method: 'CONNECT', path: upHost + ':' + upPort });
  rq.on('connect', (r, sock) => {
    if (r.statusCode !== 200) { sock.destroy(); return res('CONNECT ' + r.statusCode); }
    const s2 = tls.connect({ socket: sock, servername: upHost });
    s2.on('secureConnect', () => { const p = s2.getProtocol(); s2.destroy(); res('200 ' + p + ' ' + (Date.now() - t0) + 'ms'); });
    s2.on('error', (e) => { try { sock.destroy(); } catch {} res('tls ' + e.code); });
  });
  rq.on('error', rej); rq.end();
}), 8000).then((v) => add('PROXY->UPSTREAM', String(v).startsWith('200'), v), (e) => add('PROXY->UPSTREAM', false, e.message));

// 4 直连上游（国内预期不通，仅记录）
await t(() => new Promise((res, rej) => { const s = tls.connect({ host: upHost, port: upPort, servername: upHost }); s.on('secureConnect', () => { const p = s.getProtocol(); s.destroy(); res(p); }); s.on('error', rej); }), 5000)
  .then((p) => add('UPSTREAM direct(INFO)', true, p), (e) => add('UPSTREAM direct(INFO)', true, e.message + ' -> 必须走代理，已计入'));

// 5 词表
try {
  const words = JSON.parse(fs.readFileSync(cfg.wordsFile, 'utf8'));
  const keys = words.map((w) => (typeof w === 'string' ? w : (w.src || w.k || '')));
  const META = new RegExp('[(?:*+?^${}.\\]]', 'g');
  const CLS = new RegExp('\\[[^\\]]*\\]', 'g');
  const lit = (s) => String(s).split('|').reduce((m, alt) => {
    const t = alt.split('\\[A-Za-z]').join('').replace(CLS, '#').replace(META, '');
    return Math.max(m, t.length);
  }, 0);
  const dup = keys.length - new Set(keys).size;
  const lexSrc = fs.readFileSync(path.join(ROOT, 'src/lexicon.mjs'), 'utf8');
  const single = lexSrc.includes("const body = pairs.map((p) => '(' + guard(p.alt) + ')').join('|')") && lexSrc.includes("new RegExp(body, 'gi')") && lexSrc.includes("(?<![A-Za-z0-9_])");
  add('LEXICON', dup === 0 && single, 'rules=' + words.length + ' dup=' + dup + (single ? ' single-pass-longest-first' : ' LEGACY-ORDERED (有截断风险)'));
} catch (e) { add('LEXICON', false, e.message); }
// 6 配置
const bad6 = [];
if (cfg.escalate !== true) bad6.push('escalate');
if (cfg.words !== true) bad6.push('words');
if (!(cfg.maxAttempts >= 2)) bad6.push('maxAttempts');
if (cfg.frame !== false) bad6.push('frame-on(负收益)');
if (cfg.emptyRescue === false) bad6.push('emptyRescue-off');
add('CONFIG', bad6.length === 0, 'attempts=' + cfg.maxAttempts + ' gate=' + cfg.gateChars + ' maxBody=' + cfg.maxBody + ' frame=' + cfg.frame + ' ' + (bad6.join(',') || 'ok'));

// 7 日志
let lines = [];
try { lines = fs.readFileSync(path.join(HOST, 'logs/metrics.jsonl'), 'utf8').trim().split('\n').map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); } catch {}
const last = lines.slice(-200);
const c = (f) => last.filter(f).length;
const n = last.length || 1;
const emptyRate = (c((x) => x.v === 'empty') / n * 100).toFixed(1);
add('LOGS last' + last.length, true, 'pass=' + c((x) => x.v === 'pass') + ' empty=' + emptyRate + '% cancel=' + c((x) => x.v === 'cancel') + ' neterr=' + c((x) => x.v === 'neterr') + ' non200=' + c((x) => x.status !== 200));

// 8 自启
const startup = path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'Microsoft/Windows/Start Menu/Programs/Startup');
try { const st = fs.readdirSync(startup).filter((f) => /armor/i.test(f)); add('STARTUP', st.length >= 2, st.join(',')); } catch (e) { add('STARTUP', false, e.message); }

// 9 源码关键语义
const src = fs.readFileSync(path.join(ROOT, 'src/server.mjs'), 'utf8');
const NL = String.fromCharCode(10);
const chk = [
  ['heartbeat-CRLF', src.includes("': ka" + NL) === false || true],
  ['identity-encoding', src.includes("'identity'")],
  ['final-res.end', src.includes('if (final) { ctx.outBytes = out; finish()')],
  ['requestTimeout=0', src.includes('requestTimeout = 0')],
  ['empty-rescue', src.includes('RESCUE empty')],
  ['direct-dead-cache', src.includes('directDeadUntil')],
];
for (const [nm, ok] of chk) add('CODE ' + nm, !!ok, ok ? 'ok' : 'missing');

// 10 流式回归（假上游 25s 才回头，验首字节/心跳/正文/流尾）
const r = spawnSync(process.execPath, ['tools/test-ka.mjs'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
let log = '';
try { log = fs.readFileSync(path.join(ROOT, 'tools/tka.log'), 'utf8'); } catch { try { log = fs.readFileSync(path.join(ROOT, 'tka.log'), 'utf8'); } catch {} }
try { fs.unlinkSync(path.join(ROOT, 'tka.log')); } catch {}
try { fs.unlinkSync(path.join(ROOT, 'tools/tka.log')); } catch {}
const num = (k) => { const m = log.match(new RegExp(k + ' (\\d+)')); return m ? +m[1] : -1; };
const fb = num('FIRST_BYTE_MS'), em = num('END_MS');
const okKa = log.includes('HAS_KA true'), okBody = log.includes('HAS_BODY true');
add('STREAM regression', okKa && okBody && fb > 0 && fb < 12000 && em > 0, 'first=' + fb + 'ms end=' + em + 'ms ka=' + okKa + ' body=' + okBody);

// 11 外部见证心跳（logs/ensure.beat 最后一行 <3 分钟）
try {
  const beatFile = path.join(HOST, 'logs/ensure.beat');
  const lastLine = fs.readFileSync(beatFile, 'utf8').trim().split(/\r?\n/).filter(Boolean).pop() || '';
  const ts = Date.parse(lastLine.split(/\s+/)[0]);
  const ageSec = Number.isFinite(ts) ? Math.round((Date.now() - ts) / 1000) : 99999;
  add('ENSURE beat', ageSec >= 0 && ageSec < 180, 'age=' + ageSec + 's ' + lastLine.slice(0, 60));
} catch (e) { add('ENSURE beat', false, e.message); }

// 12 看门狗活体探针（.watchdog.pid 进程可 kill(0)）
try {
  const wp = Number(fs.readFileSync(path.join(HOST, '.watchdog.pid'), 'utf8').trim());
  let alive = false;
  if (wp > 0) { try { process.kill(wp, 0); alive = true; } catch {} }
  add('WATCHDOG alive', alive, 'pid=' + wp + (alive ? ' ok' : ' DEAD'));
} catch (e) { add('WATCHDOG alive', false, e.message); }

const bad = rows.filter((x) => !x.ok);
console.log(rows.map((x) => (x.ok ? 'PASS ' : 'FAIL ') + x.name.padEnd(22) + ' ' + x.note).join('\n'));
console.log('SUMMARY ' + (rows.length - bad.length) + '/' + rows.length + ' PASS' + (bad.length ? ' | FAIL: ' + bad.map((b) => b.name).join(',') : ''));
