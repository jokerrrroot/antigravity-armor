// 词表规范化：原子化 + 去重 + 最短分支优先排序，可选同步运行目录并触发热加载
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { splitAtoms } from '../src/lexicon.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '../data/words.json');
const HOST = process.env.ARMOR_HOST || path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'armor-core-host');
const CFGP = path.join(HOST, 'config.json');
const NUL = String.fromCharCode(0);
const litLen = (alt) => alt.replace(/\\[A-Za-z]/g, '').replace(/\[[^\]]*\]/g, '#').replace(/[(?:*+?^${}.\\]/g, '').length;

const words = JSON.parse(fs.readFileSync(PKG, 'utf8'));
const pairs = splitAtoms(words);
const groups = new Map();
for (const p of pairs) {
  const k = p.rep + NUL + p.flags;
  if (!groups.has(k)) groups.set(k, { rep: p.rep, flags: p.flags, alts: [] });
  groups.get(k).alts.push(p.alt);
}
const rules = [...groups.values()].map((g) => {
  g.alts.sort((a, b) => litLen(b) - litLen(a));
  const lens = g.alts.map(litLen);
  return { src: g.alts.join('|'), flags: g.flags, rep: g.rep, min: Math.min(...lens), max: Math.max(...lens) };
});
rules.sort((a, b) => b.min - a.min || b.max - a.max);
const out = rules.map(({ src, flags, rep }) => ({ src, flags, rep }));
fs.writeFileSync(PKG, JSON.stringify(out, null, 1));
let bump = 0;
if (fs.existsSync(CFGP)) {
  const cfg = JSON.parse(fs.readFileSync(CFGP, 'utf8'));
  if (cfg.wordsFile && fs.existsSync(path.dirname(cfg.wordsFile))) fs.writeFileSync(cfg.wordsFile, JSON.stringify(out, null, 1));
  cfg.__bump = bump = Date.now();
  fs.writeFileSync(CFGP, JSON.stringify(cfg, null, 2));
}
console.log('ATOMS=' + pairs.length + ' RULES=' + out.length + (bump ? ' bump=' + bump : ''));
