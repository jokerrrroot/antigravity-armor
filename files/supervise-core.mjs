import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const LOG = path.join(DIR, 'logs-supervise.txt');
const LOCK = path.join(DIR, '.supervisor.pid');
const PORT = 50100;
const rotateIfBig = (f, max = 10485760) => { try { if (fs.statSync(f).size < max) return; try { if (fs.existsSync(f + '.1')) fs.renameSync(f + '.1', f + '.2'); } catch {} fs.renameSync(f, f + '.1'); } catch {} };
const log = (m) => { rotateIfBig(LOG); try { fs.appendFileSync(LOG, new Date().toISOString() + ' ' + m + '\n'); } catch {} };
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const probe = (ms = 700) => new Promise((r) => { const s = net.connect({ host: '127.0.0.1', port: PORT }); let d = 0; const e = (v) => { if (!d) { d = 1; s.destroy(); r(v); } }; s.once('connect', () => e(1)); s.once('error', () => e(0)); setTimeout(() => e(0), ms); });

try { const old = Number(fs.readFileSync(LOCK, 'utf8').trim()); if (old && old !== process.pid && alive(old)) { log('SUPERVISOR already ' + old + ' - exit'); process.exit(0); } } catch {}
fs.writeFileSync(LOCK, String(process.pid));
if (await probe()) { log('PORT BUSY - exit'); process.exit(0); }

const portOwnerPid = () => {
  try {
    const out = execSync('netstat -ano | findstr ":' + PORT + '" | findstr LISTENING', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const p = out.trim().split(/\r?\n/).pop().trim().split(/\s+/).pop();
    return Number(p) || 0;
  } catch { return 0; }
};
let child = null, stops = 0, backoff = 2000;
function start() {
  const holder = portOwnerPid();
  if (holder && (!child || holder !== child.pid)) {
    backoff = 30000;
    log('PORT BUSY pid=' + holder + ' backoff=' + backoff);
    setTimeout(start, backoff);
    return;
  }
  child = spawn(process.execPath, [path.join(DIR, 'bin', 'armor-core.mjs')], { cwd: DIR, stdio: 'ignore', windowsHide: true, env: { ...process.env, ARMOR_DUMP: '1' } });
  log('CHILD pid=' + child.pid + ' backoff=' + backoff);
  child.on('exit', (code, sig) => {
    const prevPid = child ? child.pid : 0;
    child = null;
    if (stops > 0) { log('SUPERVISOR stop'); try { fs.unlinkSync(LOCK); } catch {} process.exit(0); }
    const busyPid = portOwnerPid();
    if (busyPid && busyPid !== prevPid) {
      backoff = 30000;
      log('PORT BUSY pid=' + busyPid + ' backoff=' + backoff);
    } else {
      backoff = Math.min(backoff * 2, 30000);
      log('CHILD exit code=' + code + ' sig=' + sig + ' restart in ' + backoff);
    }
    setTimeout(start, backoff);
  });
}
start();
const stop = () => { stops++; log('STOP requested'); if (child) { try { child.kill(); } catch {} } setTimeout(() => { try { fs.unlinkSync(LOCK); } catch {} process.exit(0); }, 1500); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
setInterval(() => { backoff = 2000; }, 60000);
