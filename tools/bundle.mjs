// bundle.mjs：AST 级合并 src/* + 入口为单文件（去本地 import、hoist node:*、改导出名为内部名、混淆字面量）。
// 用法：node tools/bundle.mjs <out.mjs>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { transform, HELPERS } from './obfuscate.mjs';

const require = createRequire(import.meta.url);
let acorn = null;
for (const p of ['acorn', 'E:/DSH/app/resources/app/dsh/node_modules/acorn']) { try { acorn = require(p); break; } catch {} }

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORDER = ['verdict', 'router', 'lexicon', 'metrics', 'policy', 'server'];
const nodeImports = new Set();
const RENAME = { verdict: [[/\bclassify\b/g, 'verdictClassify']], router: [[/\bclassify\b/g, 'routerClassify']], server: [[/\bverdictOf\b/g, 'verdictClassify']] };

function prep(code, name) {
  for (const [re, to] of RENAME[name] || []) code = code.replace(re, to);
  const edits = [];
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module' });
  for (const node of ast.body) {
    if (node.type === 'ImportDeclaration') {
      if (String(node.source.value).startsWith('node:')) {
        const spec = code.slice(node.start, node.end).replace(/;\s*$/, '');
        nodeImports.add(spec);
      }
      edits.push({ s: node.start, e: node.end, t: '' });
    } else if (node.type === 'ExportNamedDeclaration' && node.declaration) {
      edits.push({ s: node.start, e: node.declaration.start, t: '' });
    } else if (node.type === 'ExportNamedDeclaration' && !node.declaration) {
      edits.push({ s: node.start, e: node.end, t: '' });
    } else if (node.type === 'ExportAllDeclaration') {
      edits.push({ s: node.start, e: node.end, t: '' });
    }
  }
  edits.sort((a, b) => b.s - a.s);
  let out = code;
  for (const ed of edits) out = out.slice(0, ed.s) + ed.t + out.slice(ed.e);
  return out;
}

const bodies = [];
for (const name of ORDER) {
  const code = prep(fs.readFileSync(path.join(SRC, 'src', name + '.mjs'), 'utf8'), name);
  bodies.push(transform(code));
}
const entry = prep(fs.readFileSync(path.join(SRC, 'bin', 'armor-core.mjs'), 'utf8'), 'entry');
bodies.push(transform(entry));

const helpers = HELPERS;
const out = [...nodeImports].join('\n') + '\n' + helpers + '\n' + bodies.join('\n');
fs.writeFileSync(process.argv[2], out);
console.log('BUNDLE ' + process.argv[2] + ' ' + out.length + 'B');
