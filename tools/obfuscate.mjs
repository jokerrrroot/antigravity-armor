// obfuscate.mjs：AST 级替换字符串/正则/无插值模板为运行时解码表达式，并删注释。
// 用法：node tools/obfuscate.mjs <in.mjs> <out.mjs>
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ACORN_PATHS = ['acorn', 'E:/DSH/app/resources/app/dsh/node_modules/acorn'];
let acorn = null;
for (const p of ACORN_PATHS) { try { acorn = require(p); break; } catch {} }
if (!acorn) throw new Error('acorn not found');

// 仿射编码：b[i] = (b[i] + k*i + 90) & 255，再 base64；每条字面量一个独立 key 且拆两段
const ENC = (s, k) => { const b = Buffer.from(s, 'utf8'); for (let i = 0; i < b.length; i++) b[i] = (b[i] + k * i + 90) & 255; return b.toString('base64'); };
let _n = 0;
const keyOf = () => { _n = (_n * 37 + 13) % 251; return 1 + _n; };
const splitB64 = (s) => { if (s.length < 16) return '"' + s + '"'; const p = 6 + (s.length % 7) + (s.charCodeAt(0) % 5); return '"' + s.slice(0, p) + '"+"' + s.slice(p) + '"'; };
const lit = (v) => { const k = keyOf(); return '_x(' + splitB64(ENC(v, k)) + ',' + k + ')'; };

function walk(node, parent, cb) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const c of node) walk(c, parent, cb); return; }
  if (typeof node.type !== 'string') return;
  cb(node, parent);
  for (const k of Object.keys(node)) {
    if (k === 'type' || k === 'start' || k === 'end' || k === 'loc') continue;
    const v = node[k];
    if (v && typeof v === 'object') walk(v, node, cb);
  }
}

export function transform(src, { skipImports = false } = {}) {
  const comments = [];
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', onComment: comments });
  const edits = [];
  walk(ast, null, (node, parent) => {
    if (node.type === 'ImportDeclaration' || node.type === 'ExportAllDeclaration') {
      if (skipImports) edits.push({ s: node.start, e: node.end, t: '' });
      return;
    }
    if (node.type === 'ExportNamedDeclaration' && node.source && skipImports) { edits.push({ s: node.source.start, e: node.source.end, t: 'null' }); return; }
    if (node.type === 'Literal') {
      if (parent && (parent.type === 'ImportDeclaration' || (parent.type === 'ExportNamedDeclaration' && parent.source === node) || (parent.type === 'ExportAllDeclaration'))) return;
      if (parent && parent.type === 'Property' && parent.key === node && !parent.computed) return;
      if (node.regex) { const k = keyOf(); edits.push({ s: node.start, e: node.end, t: '_r(' + splitB64(ENC(node.regex.pattern, k)) + ',' + k + ',"' + node.regex.flags + '")' }); return; }
      if (typeof node.value === 'string') { edits.push({ s: node.start, e: node.end, t: lit(node.value) }); }
      return;
    }
    if (node.type === 'TemplateLiteral' && node.expressions.length === 0) {
      const raw = node.quasis.map((q) => q.value.cooked).join('');
      edits.push({ s: node.start, e: node.end, t: lit(raw) });
    }
  });
  edits.sort((a, b) => b.s - a.s);
  let out = src;
  for (const ed of edits) out = out.slice(0, ed.s) + ed.t + out.slice(ed.e);
  return out;
}

export function stripComments(src) {
  const comments = [];
  acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', onComment: comments });
  const eds = comments.map((c) => ({ s: c.start, e: c.end })).sort((a, b) => b.s - a.s);
  let out = src;
  for (const ed of eds) out = out.slice(0, ed.s) + out.slice(ed.e);
  return out.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n');
}

export const HELPERS = 'const _b=(t)=>Buffer.from(t,"base64");const _x=(t,k)=>{const a=_b(t);for(let i=0;i<a.length;i++)a[i]=(a[i]-k*i-90)&255;return a.toString("utf8")};const _r=(t,k,f)=>new RegExp(_x(t,k),f);';

if (process.argv[1] && /obfuscate\.mjs$/.test(process.argv[1])) {
  const [inp, outp] = process.argv.slice(2);
  const src = stripComments(fs.readFileSync(inp, 'utf8'));
  fs.writeFileSync(outp, HELPERS + '\n' + transform(src));
  console.log('OK ' + outp + ' ' + fs.statSync(outp).size + 'B');
}
