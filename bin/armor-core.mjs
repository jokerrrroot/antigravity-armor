import http from 'node:http';
import tls from 'node:tls';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../src/server.mjs';

const here = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const argPort = process.argv.find((a) => a.startsWith('--port='));
const cfgPath = fs.existsSync(path.join(here, 'config.json')) ? path.join(here, 'config.json') : path.join(here, 'config.example.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
if (argPort) cfg.port = Number(argPort.split('=')[1]);
delete process.env.NODE_USE_ENV_PROXY;
cfg.cfgPath = cfgPath;
cfg.wordsFile = path.resolve(here, cfg.wordsFile || 'data/words.json');
cfg.logDir = path.resolve(here, cfg.logDir || 'logs');

const PROXY_PORTS = (cfg.proxyCandidates || [7897, 7890, 7891, 10809, 10808, 1080, 2080]);
const probePort = (p) => new Promise((res) => {
  const cr = http.request({ host: '127.0.0.1', port: p, method: 'CONNECT', path: cfg.upstream.host + ':' + cfg.upstream.port, timeout: 2500 });
  let done = false;
  const fin = (v) => { if (done) return; done = true; try { cr.destroy(); } catch {} res(v); };
  cr.on('timeout', () => fin(null));
  cr.on('error', () => fin(null));
  cr.on('connect', (r, socket) => {
    if (r.statusCode !== 200) return fin(null);
    const t = tls.connect({ socket, servername: cfg.upstream.host, ALPNProtocols: ['http/1.1'] });
    t.once('secureConnect', () => { try { t.destroy(); } catch {} fin(p); });
    t.once('error', () => fin(null));
  });
  cr.end();
});
const pickProxy = async () => {
  if (cfg.proxy && cfg.proxy.port) { cfg.proxyAutoPicked = 'config'; return; }
  if (cfg.proxyAuto === false) { cfg.proxyAutoPicked = 'off'; return; }
  for (const p of PROXY_PORTS) { const ok = await probePort(p); if (ok) { cfg.proxy = { host: '127.0.0.1', port: ok }; cfg.proxyAutoPicked = 'auto:' + ok; console.log('PROXY-AUTO 127.0.0.1:' + ok); return; } }
  delete cfg.proxy; cfg.proxyAutoPicked = 'none'; console.log('PROXY-AUTO none (direct only)');
};
await pickProxy();

const server = createServer(cfg);
server.listen(cfg.port || 50100, '127.0.0.1', () => {
  console.log('ARMOR-CORE LISTENING ' + (cfg.port || 50100) + ' words=' + server.lexSize + ' upstream=' + cfg.upstream.host);
});
const stop = () => { console.log('ARMOR-CORE stopping'); server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 1500); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
