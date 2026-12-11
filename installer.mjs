#!/usr/bin/env node
// AntiGravity Armor v3.1.0 安装器 —— 单文件、零依赖、可重复执行（幂等）。
// 用法：install.bat [install|uninstall|start|stop|restart|status]
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { execSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAY = path.join(HERE, 'files');
const DEST = path.join(process.env.LOCALAPPDATA || path.join(process.env.USERPROFILE || '.', 'AppData', 'Local'), 'armor-core-host');
const STARTUP = path.join(process.env.APPDATA || '', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup');
const PORT = 50100;
const NODE = process.execPath;
const say = (m) => console.log(m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const defCfg = {
  port: PORT,
  wordsFile: path.join(DEST, 'data', 'words.json'),
  upstream: { host: 'daily-cloudcode-pa.googleapis.com', port: 443 },
  logDir: 'logs', dump: true,
  gzip: true, gzipMinBytes: 65536,
  frame: false, words: true, keepImages: 2,
  escalate: true, maxAttempts: 2, gateChars: 6144, minAnswerChars: 400,
  maxBody: 1200000, keepTurns: 12, proxyFirst: true, proxyAuto: true, proxyCandidates: [7897, 7890, 7891, 10809, 10808, 1080, 2080], record: false,
  hardWords: true, hardTriggerHits: 8, hedgeMs: 0, hedgeDedupMs: 600000, hedgeAnchorOnly: true,
  foldEnable: true, foldOldTurns: 4, foldMinBytes: 4096, foldHead: 500, foldTail: 300,
};

const probe = (ms = 800) => new Promise((r) => {
  const s = net.connect({ host: '127.0.0.1', port: PORT });
  let done = 0; const end = (v) => { if (!done) { done = 1; s.destroy(); r(v); } };
  s.once('connect', () => end(1)); s.once('error', () => end(0)); setTimeout(() => end(0), ms);
});
const portPid = () => {
  try {
    const out = execSync('netstat -ano | findstr ":' + PORT + '" | findstr LISTENING', { encoding: 'utf8' });
    const p = out.trim().split(/\r?\n/).pop().trim().split(/\s+/).pop();
    return Number(p) || 0;
  } catch { return 0; }
};
const portOwner = () => {
  const pid = portPid();
  if (!pid) return { pid: 0, cmd: '' };
  try {
    const ps = 'powershell -NoProfile -Command "(Get-CimInstance Win32_Process -Filter \'ProcessId=' + pid + '\').CommandLine"';
    const cmd = execSync(ps, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return { pid, cmd };
  } catch { return { pid, cmd: '' }; }
};
const ours = (owner) => /armor-core|armor_proxy|supervise-core/i.test(owner.cmd || '');
const writeVbs = (file, script) => {
  const body = 'Set s = CreateObject("WScript.Shell")\r\n' +
    's.Run """' + NODE + '"" ""' + path.join(DEST, script) + '""", 0, False\r\n';
  fs.writeFileSync(path.join(DEST, file), body);
};

function copyTree(from, to, stamp) {
  fs.mkdirSync(to, { recursive: true });
  let n = 0;
  for (const f of fs.readdirSync(from)) {
    const s = path.join(from, f), d = path.join(to, f);
    if (fs.existsSync(d)) { try { fs.copyFileSync(d, d + '.bak-' + stamp); } catch {} }
    fs.copyFileSync(s, d); n++;
  }
  return n;
}

// 通过 WMI Win32_Process.Create 启动后台进程：父进程为 WmiPrvSE.exe，彻底脱离调用方 shell 的 Windows Job Object，
// 避免 agent/ops_bash 会话退出关闭 Job 时连带干掉 supervisor 与 watchdog。
function launchOutsideJob(scriptName) {
  const scriptPath = path.join(DEST, scriptName);
  const cmdLine = '"' + NODE + '" "' + scriptPath + '"';
  const esc = (s) => s.replace(/'/g, "''");
  const ps = "$si = New-CimInstance -ClassName Win32_ProcessStartup -Namespace root/cimv2 -Property @{ ShowWindow = [uint16]0 } -ClientOnly; " +
    "$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = '" + esc(cmdLine) + "'; CurrentDirectory = '" + esc(DEST) + "'; ProcessStartupInformation = $si }; " +
    "if ($r.ReturnValue -ne 0) { throw ('WMI_CREATE_' + $r.ReturnValue) }; " +
    "Write-Output $r.ProcessId";
  try {
    const out = execSync('powershell -NoProfile -EncodedCommand ' + Buffer.from(ps, 'utf16le').toString('base64'), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    return Number(out) || 0;
  } catch (e) {
    say('WMI_LAUNCH_FALLBACK ' + scriptName + ': ' + (e && e.message ? e.message.split('\n')[0] : e));
    const p = spawn(NODE, [scriptPath], { cwd: DEST, detached: true, stdio: 'ignore', windowsHide: true });
    p.unref();
    return p.pid || 0;
  }
}

async function start() {
  if (await probe()) {
    const o = portOwner();
    if (ours(o)) { say('PORT already UP (ours) pid=' + o.pid); ensureWatchdog(); return true; }
    say('PORT ' + PORT + ' HELD BY OTHER pid=' + o.pid + ' - ' + (o.cmd || 'unknown'));
    say('  close that program, then run: control.bat restart');
    return false;
  }
  try {
    const spid = launchOutsideJob('supervise-core.mjs');
    say('SUPERVISOR launched outside-job pid=' + spid);
  } catch (e) { say('LAUNCH_FAIL ' + e.message); }
  for (let i = 0; i < 40; i++) { await sleep(300); if (await probe(400)) { say('PORT UP pid=' + portPid()); ensureWatchdog(); return true; } }
  say('PORT DOWN - see ' + path.join(DEST, 'logs-supervise.txt'));
  return false;
}

function stop() {
  for (const f of ['.supervisor.pid', '.watchdog.pid']) {
    try { const pid = Number(fs.readFileSync(path.join(DEST, f), 'utf8').trim()); if (pid) { execSync('taskkill /PID ' + pid + ' /F', { stdio: 'ignore' }); say('KILLED ' + f + ' ' + pid); } } catch {}
  }
  const pid = portPid();
  if (pid) { try { execSync('taskkill /PID ' + pid + ' /F', { stdio: 'ignore' }); say('KILLED port pid ' + pid); } catch {} }
}

// restart 会先 stop() 杀掉 .watchdog.pid，旧版只在这里补不回看门狗 → 之后任何一次整树被杀都没人收尸。
// start 成功即补拉看门狗；heal-core 自带 .watchdog.pid 幂等锁，重复拉会自己退出。
function ensureWatchdog() {
  try {
    const p = path.join(DEST, '.watchdog.pid');
    const pid = Number(fs.readFileSync(p, 'utf8').trim());
    if (pid) { try { process.kill(pid, 0); say('WATCHDOG alive pid=' + pid); return; } catch {} }
  } catch {}
  try { const wpid = launchOutsideJob('heal-core.mjs'); say('WATCHDOG started outside-job pid=' + wpid); } catch (e) { say('WATCHDOG spawn fail ' + e.message); }
}

async function install() {
  say('TARGET ' + DEST);
  if (!fs.existsSync(path.join(PAY, 'bin', 'armor-core.mjs'))) { say('PAYLOAD_MISSING ' + PAY); process.exit(2); }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const m = copyTree(path.join(PAY, 'bin'), path.join(DEST, 'bin'), stamp);
  say('COPIED bin=' + m);
  const dataSrc = fs.existsSync(path.join(PAY, 'data')) ? path.join(PAY, 'data') : path.join(HERE, 'data');
  if (fs.existsSync(dataSrc)) { const w = copyTree(dataSrc, path.join(DEST, 'data'), stamp); say('COPIED words=' + w); }
  for (const f of ['supervise-core.mjs', 'heal-core.mjs']) {
    fs.copyFileSync(path.join(PAY, f), path.join(DEST, f));
  }
  let old = {};
  try { old = JSON.parse(fs.readFileSync(path.join(DEST, 'config.json'), 'utf8')); } catch {}
  fs.writeFileSync(path.join(DEST, 'config.json'), JSON.stringify({ ...defCfg, ...old }, null, 2));
  say('CONFIG merged');
  writeVbs('start.vbs', 'supervise-core.mjs');
  writeVbs('heal.vbs', 'heal-core.mjs');
  try {
    fs.mkdirSync(STARTUP, { recursive: true });
    fs.copyFileSync(path.join(DEST, 'start.vbs'), path.join(STARTUP, 'armor-bridge.vbs'));
    fs.copyFileSync(path.join(DEST, 'heal.vbs'), path.join(STARTUP, 'armor-core-heal.vbs'));
    say('STARTUP registered (armor-bridge.vbs, armor-core-heal.vbs)');
  } catch (e) { say('STARTUP_FAIL ' + e.message); }
  if (await probe()) {
    const o = portOwner();
    if (!ours(o)) {
      say('FILES UPDATED, BUT PORT ' + PORT + ' IS HELD BY ANOTHER PROGRAM pid=' + o.pid);
      say('  target: ' + (o.cmd || 'unknown'));
      say('  close it, then run: control.bat restart');
    } else {
      say('ALREADY RUNNING pid=' + o.pid + ' - files updated, restart to apply');
      say('  run: control.bat restart');
    }
  } else {
    await start();
  }
  say('CHECK ' + (await probe() ? 'OK 50100 LISTENING' : 'FAIL'));
}

async function status() {
  const up = await probe();
  say('PORT ' + (up ? 'UP pid=' + portPid() : 'DOWN'));
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(path.join(DEST, 'config.json'), 'utf8')); } catch {}
  say('CFG frame=' + cfg.frame + ' escalate=' + cfg.escalate + ' maxAttempts=' + cfg.maxAttempts + ' gateChars=' + cfg.gateChars + ' maxBody=' + cfg.maxBody + ' keepTurns=' + cfg.keepTurns + ' record=' + cfg.record);
  try {
    const t = fs.readFileSync(path.join(DEST, 'logs', 'metrics.jsonl'), 'utf8').trim().split('\n').slice(-3);
    for (const l of t) { try { const o = JSON.parse(l); say('METRIC ' + o.t + ' ' + o.op + ' ' + o.status + ' v=' + (o.v || o.verdict || '') + ' ms=' + o.ms); } catch {} }
  } catch {}
  for (const f of ['armor-bridge.vbs', 'armor-core-heal.vbs']) say('STARTUP ' + f + ' ' + (fs.existsSync(path.join(STARTUP, f)) ? 'yes' : 'no'));
}

async function uninstall() {
  stop();
  for (const f of ['armor-bridge.vbs', 'armor-core-heal.vbs']) {
    try { fs.unlinkSync(path.join(STARTUP, f)); say('REMOVED startup ' + f); } catch {}
  }
  const keep = process.argv.includes('--purge') ? false : true;
  if (keep) say('KEPT ' + DEST + ' (logs/config) - add --purge to delete');
  else { try { fs.rmSync(DEST, { recursive: true, force: true }); say('DELETED ' + DEST); } catch (e) { say('DELETE_FAIL ' + e.message); } }
}

const cmd = (process.argv[2] || 'install').toLowerCase();
if (cmd === 'install') await install();
else if (cmd === 'start') await start();
else if (cmd === 'stop') stop();
else if (cmd === 'restart') { stop(); await sleep(1200); await start(); }
else if (cmd === 'status') await status();
else if (cmd === 'uninstall') await uninstall();
else say('USAGE: install.bat [install|uninstall|start|stop|restart|status]');
