// 验证 preKa 保活：上游 25s 才回响应头，客户端应在 ~10s 收到首个字节（SSE 注释），正文完整
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer as mk } from '../src/server.mjs';

const logPath = path.resolve('tka.log');
fs.writeFileSync(logPath, '');
const L = (s) => fs.appendFileSync(logPath, s + '\n');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'armor-ka-'));

const up = http.createServer((q, s) => {
  setTimeout(() => {
    s.writeHead(200, { 'content-type': 'text/event-stream' });
    s.write('data: {"candidates":[{"content":{"parts":[{"text":"BODY-OK"}]}}]}\n\n');
    s.end('data: {"candidates":[{"content":{"parts":[{"text":"BODY-OK"}]},"finishReason":"STOP"}]}\n\n');
  }, 25000);
});
await new Promise((r) => up.listen(0, '127.0.0.1', r));
const upPort = up.address().port;

const cfg = {
  upstream: { host: '127.0.0.1', port: upPort },
  logDir: tmpDir,
  words: false,
  frame: false,
  escalate: true,
  maxAttempts: 2,
  gateChars: 6144,
  cfgPath: path.join(tmpDir, 'cfg-none.json'),
  proxyFirst: false,
  record: false,
};
const srv = mk(cfg);
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const port = srv.address().port;
const body = Buffer.from(JSON.stringify({ request: { contents: [{ role: 'user', parts: [{ text: 'hi' }] }] } }));
const t0 = Date.now();
L('START');
const stallTimer = setTimeout(() => { L('STALL-40s'); }, 40000);
await new Promise((done) => {
  const rq = http.request({
    host: '127.0.0.1',
    port,
    path: '/v1internal:streamGenerateContent?alt=sse',
    method: 'POST',
    headers: { 'content-type': 'application/json', 'content-length': String(body.length) },
  }, (rs) => {
    let first = 0, raw = '';
    rs.setEncoding('utf8');
    rs.on('data', (c) => {
      if (!first) { first = Date.now() - t0; L('FIRST_BYTE_MS ' + first); }
      raw += c;
    });
    rs.on('end', () => {
      L('HAS_KA ' + raw.includes(': ka'));
      L('HAS_BODY ' + raw.includes('BODY-OK'));
      L('END_MS ' + (Date.now() - t0));
      done(raw);
    });
  });
  rq.on('error', (e) => { L('CLIENT_ERR ' + e.message); done(''); });
  rq.end(body);
});
clearTimeout(stallTimer);
L('DONE');
srv.close();
up.close();
try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
setTimeout(() => process.exit(0), 100);
