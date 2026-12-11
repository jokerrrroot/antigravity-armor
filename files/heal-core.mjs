// armor-core 看门狗：30 s 探活 50100，连挂两次就拉起 supervisor 链，日志 logs/heal.log。
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const LOG = path.join(DIR, 'logs', 'heal.log');
const BEAT = path.join(DIR, 'logs', 'ensure.beat');
const LOCK = path.join(DIR, '.watchdog.pid');
const PORT = 50100;
const GAP = 30000;
try { fs.mkdirSync(path.dirname(LOG), { recursive: true }); } catch {}
const rotateIfBig = (f, max = 10485760) => { try { if (fs.statSync(f).size < max) return; try { if (fs.existsSync(f + '.1')) fs.renameSync(f + '.1', f + '.2'); } catch {} fs.renameSync(f, f + '.1'); } catch {} };
const log = (m) => { rotateIfBig(LOG); try { fs.appendFileSync(LOG, new Date().toISOString() + ' ' + m + '\n'); } catch {} };
const beat = () => { rotateIfBig(BEAT, 2097152); try { fs.appendFileSync(BEAT, new Date().toISOString() + ' pid=' + process.pid + '\n'); } catch {} };
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const probe = (ms = 800) => new Promise((r) => {
  const s = net.connect({ host: '127.0.0.1', port: PORT });
  let done = 0; const end = (v) => { if (!done) { done = 1; s.destroy(); r(v); } };
  s.once('connect', () => end(1)); s.once('error', () => end(0)); setTimeout(() => end(0), ms);
});

try { const old = Number(fs.readFileSync(LOCK, 'utf8').trim()); if (old && old !== process.pid && alive(old)) { log('WATCHDOG already ' + old + ' exit'); process.exit(0); } } catch {}
fs.writeFileSync(LOCK, String(process.pid));
log('WATCHDOG start pid=' + process.pid + ' gap=' + GAP);
beat();

let bad = 0, okTicks = 0;
while (true) {
  await sleep(GAP);
  if (await probe()) {
    if (bad) log('BACK ok streak=' + bad);
    bad = 0;
    if (++okTicks >= 4) { okTicks = 0; log('PROBE OK pid=' + process.pid); beat(); }
    continue;
  }
  okTicks = 0;
  bad++;
  log('PROBE DOWN streak=' + bad);
  if (bad < 2) continue;
  log('HEAL spawn supervisor');
  try {
    const p = spawn(process.execPath, [path.join(DIR, 'supervise-core.mjs')], { cwd: DIR, detached: true, stdio: 'ignore', windowsHide: true, env: { ...process.env, ARMOR_DUMP: '1' } });
    p.unref();
  } catch (e) { log('HEAL spawn failed ' + e.message); }
  await sleep(6000);
  log('HEAL probe2=' + (await probe()));
  bad = 0;
}