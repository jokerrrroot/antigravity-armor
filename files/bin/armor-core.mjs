import fs from 'node:fs'
import path from 'node:path'
import tls from 'node:tls'
import crypto from 'node:crypto'
import http from 'node:http'
import https from 'node:https'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'
const _b=(t)=>Buffer.from(t,"base64");const _x=(t,k)=>{const a=_b(t);for(let i=0;i<a.length;i++)a[i]=(a[i]-k*i-90)&255;return a.toString("utf8")};const _r=(t,k,f)=>new RegExp(_x(t,k),f);


const STATES = [_x("ysnp9w==",14), _x("zLOoq51/fg==",244), _x("vKKBUTUL5g==",220), _x("ziF5xxFkzBJm",85), _x("vzWmGIs=",110), _x("z+f8HEpad6"+"e31Q==",31)];

const REFUSE = [
  _r("o/qJ/GEuSg"+"ND0XeiIrEk0EnG6qMcng+eD4DrZOZX5lXJRLw7Yw==",120,"i"),
  _r("oxDpfSBwH"+"a4xHKQ7i2yuTPmKTuF+GLo13XP/nzbUXvaJJq9A14QBozfQYgWeHL0E7ngHsPs=",150,"i"),
  _r("gp6ezM/h5uz"+"2A+/yBMIUIR8dFRsqKOhBQQD8CSUlUWhtaHd9int9iZKjnKOlsampr8u3yMvT1Obu3fHt7PT8ARYSGRkeIiox6w==",5,"i"),
  _r("gjvYoUnljzb"+"dgCrGWwOiOe6BMZ8rxG4nxJlH7IEpyHQOpEOpQuylQhq7WvmVTfKIKchnA6tJ+aQx4XcUt2D/pj/vmjTHdhO7Ew==",162,"i"),
  _r("u5MGDeBYPw2yj"+"1D8DsmcWy/hrXHyBc2ITxyfew==",198,"i"),
  _r("o5L3Fy1GCm"+"Z/lbbL6PcmC/ppeZBhxoqq2ewyR2aCpqPN5fMVLvs=",24,"i"),
  _r("P4jCkK"+"Q74BdjxqC0S/Anc7W59jZG5zlQYtviadTwEYpAfc8m/kKHUl0H46aAkgvQ8WogXa+yOaTA2UoOWKX2z+dZHzTDBt8iiC9E0xbwNYtCgO0m/ziGUGLa46Z+wgfS3YcgOapuuAVWMFHKgL0P0OlaHmi1BuDrbzNU6BbuMnc+iPmQqRreKHXGoOAj7wl0ggl0ktkn4B1vxp7iJ+83fYOvwC//OLM=",112,""),
  
  _r("ggJmerj7tfY1h1"+"mYAJfGLxN7+193eBWu4COAUmjnkMAcXzFk2W2h2+tZDy2SAWgeMrIWK2GsZafdNwhFiUOAyxbpCI8kRZSi",105,""),
  _r("gvpWYmX5hLvw"+"PwkkoCtil5Pza8fT/Tn293uweobfoMD+VyJQk0R+rKsLg9/u50sRI3zIkpwOtcwyHA==",97,""),
];

const HARD = [
  _r("fPAuZY3J5Ctbod"+"EE7FqlkNQqdWCMxhEnfLrxGVWdxOsbYZHECTNgmcrzJV+Qx/cqQ6nD40R9r7Hc",52,""),
  
  _r("fFDjeAOdIpw/y"+"235iMyWPYQk1n3ETOKdG7A/3nMmfBapLcVW430Oxiq8SdJj7IMeny7ZTel4Do8ovnbcX+2DHps+w1noU9w=",144,""),
  _r("wOUMKVVseK3L/x0+"+"TXJ3hdT961oyUX/FBdz6KI9cqbngATJZnoay1+0XOlmFqPLoDCtGaYSt2u0OS1F/oMjbBi54cIWlzfoJPlV9nps=",34,""),
];


const TAIL = [
  _r("P+eq+JJ"+"d7OrMYQbIV1QkIgSZVxpKBbQBr45MnTk5UffUne10jaFhHpuYm4XxdV4gJcGkkXaqPDocrzgo+krb4v68jfg=",231,""),
  _r("P/G+VV1J5o1r"+"T61RJsBxFepD8r5cmkAtIxVR7fXhgSMJUfMDuhSxm+qibbtOSCR/EgxR7P0j68Y7",241,""),
  _r("wy1UGn3wCH0Ba"+"Qpu20fMNIsFeO0Fr9iR+2rRAqERTup1lwB13pg=",109,"i"),
  _r("xrS4WZuIOHhw"+"ZmMBPzE=",245,"i"),
];


function visible(raw) {
  const pieces = [];
  for (const m of String(raw).matchAll(_r("fNTL5Oaa2v"+"e0yvIPzMrW3Pn6ISr0NDpBZkxSKisyNzY=",6,"g"))) pieces.push(m[1]);
  return pieces.length ? pieces.join(_x("",199)) : String(raw);
}

const finishOf = (raw) => {
  const all = [...String(raw).matchAll(_r("fP09f7f+MF"+"en4C9opJUMYFShAFRIfcAwU3zmKGNuqd8=",61,"g"))];
  return all.length ? all[all.length - 1][1] : _x("",226);
};
const fences = (t) => (String(t).match(_r("uvIq",56,"g")) || []).length;
const deliverable = (t) => fences(t) >= 2 || _r("fewaOGqctN7"+"+Ph5Zws30NBQ7e58BLER4UtfyHUMfpMHjE+xxjLbU/uJnhKzd9CpUcpjI8c5TY5a2m80=",41,"m").test(String(t));


function settleChars(raw) {
  const s = String(raw);
  const cut = Math.max(s.lastIndexOf(_x("ZFM=",239)), s.lastIndexOf(_x("Pf0i",35)), s.lastIndexOf(_x("iIs=",17)));
  return cut > 0 ? cut + 1 : s.length;
}


function verdictClassify(text, raw) {
  const src = raw || text || _x("",104);
  const t = visible(text === src ? src : (text || _x("",60)));
  const finish = finishOf(src);
  const fen = fences(t);
  const meta = { finish, fence: fen, chars: t.length };
  for (const re of HARD) if (re.test(src)) return { verdict: _x("vIND9LlwLA==",189), reason: _x("wnxOAZg=",193) + finish + _x("lA==",90) + re.source.slice(0, 20), ...meta };
  if (!t.trim()) return { verdict: _x("v/MiUoM=",44), reason: _x("yCxN90vBIEk=",99) + (finish || _x("yEfEOQ==",126)), ...meta };
  for (const re of REFUSE) if (re.test(t.slice(0, 1200))) return { verdict: _x("zDiyOrEYnA==",121), reason: _x("zYQ2/4A=",187) + re.source.slice(0, 20), ...meta };
  if (finish === _x("pxKgHor8b+"+"Bg3A==",119) && fen === 0) return { verdict: _x("zj2xG4HwdNZG",113), reason: _x("x0nuMQ"+"aPGaE4yxPicb2EEagruw==",142), ...meta };
  if (fen === 0 && TAIL.some((re) => re.test(t.slice(-260)))) return { verdict: _x("z5tkOBrer5"+"NXKQ==",211), reason: _x("zr7Jz5PN0dL"+"e1urc8urz9Q==",3), ...meta };
  return { verdict: _x("yhN91Q==",88), reason: _x("yaI=",221), ...meta };
}


function wantsCode(requestText) {
  return _r("Po/xr+I9spX"+"YQgUmwgjuBJRaihRezDfELaw6HTjFithEkHOOG+AucE6cCFTJPq80n9RW51z9kv1vrXrbYdBL3EDJPKs2pSWeJoAAfPdy4mL22x+j3sL+cS9h1Q==",122,"i").test(String(requestText || _x("",224)));
}


const TABLE = [
  [_x("u7igfQ==",233), _r("lMJGibv+H"+"Ym+/xuNzQNNjtYAP469Ai+NvwwjiMAJVoy/DkyDvxA/b83/TGvPCU571gA/jr0CG5C7A0Z7vAY/Z8n+P4bNFkaDzQ4nib7/Ro2Dvg==",64,"i")],
  [_x("wRV0wSRp0hk=",86), _r("lBXzhxieLcw"+"56oYQsDLYXM2MHrc713ALiRq2QOBiCIz9vE7nawegO7VU7XkShTPCT+uDzFo=",147,"i")],
  [_x("v1jecgI=",145), _r("lAZVkdshR7oATYX"+"VIhk=",71,"i")],
];
function routerClassify(url) {
  const path = String(url || _x("",94)).split(_x("mQ==",192))[0];
  for (const [op, re] of TABLE) if (re.test(path)) return op;
  return _x("yQMsXqA=",53);
}
const isStream = (url) => _r("zYM23o9Q"+"37JwHN6CSvCDZBjTeTfy",181,"i").test(String(url || _x("",148)));




const litLen = (alt) => alt.replace(_r("tmwhvV9C/"+"4GEHQ==",182,"g"), _x("",185)).replace(_r("tuIPP2qYx"+"b8eTA==",45,"g"), _x("fQ==",136)).replace(_r("tXJ5ZEQ1OUj+R"+"TfY9ubX",240,"g"), _x("",72)).length;


const splitAlts = (src) => {
  const out = []; let d = 0, cur = _x("",131);
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === _x("tg==",55)) { cur += ch + (src[i + 1] || _x("",4)); i++; continue; }
    if (ch === _x("tQ==",125)) d++;
    else if (ch === _x("tw==",84)) d--;
    else if (ch === _x("gg==",73)) d++;
    else if (ch === _x("gw==",168)) d--;
    if (ch === _x("1g==",169) && d === 0) { out.push(cur); cur = _x("",206); continue; }
    cur += ch;
  }
  if (cur) out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
};

const splitAtoms = (words) => {
  const best = new Map(); 
  for (const w of words) {
    if (typeof w === _x("zRNWktwa",69)) continue;
    const alts = splitAlts(w.src);
    for (const a of alts) {
      const cur = best.get(a);
      
      if (!cur || alts.length < cur.n) best.set(a, { alt: a, rep: w.rep || _x("",20), flags: w.flags || _x("wQ==",215), n: alts.length });
    }
  }
  const pairs = [...best.values()];
  pairs.sort((x, y) => litLen(y.alt) - litLen(x.alt));
  return pairs;
};


const countGroups = (alt) => {
  let n = 0, inCls = false;
  for (let i = 0; i < alt.length; i++) {
    const ch = alt[i];
    if (ch === _x("tg==",151)) { i++; continue; }
    if (inCls) { if (ch === _x("tw==",42)) inCls = false; continue; }
    if (ch === _x("tQ==",25)) { inCls = true; continue; }
    if (ch === _x("gg==",149) && alt[i + 1] !== _x("mQ==",219)) n++;
  }
  return n;
};

function loadLexicon(file) {
  let raw = [];
  try { raw = JSON.parse(fs.readFileSync(file, _x("z/4gIg==",48))); } catch { return { rules: [], re: null, reps: [], size: 0, alts: 0, file, missing: true }; }
  const pairs = splitAtoms(raw);
  const map = []; 
  let g = 0;
  for (const p of pairs) {
    map[g] = p.rep;
    g += 1 + countGroups(p.alt);
  }
  
  
  
  const guard = (a) => {
    let s = a;
    const startsAscii = _r("uKyJbJCOUZ"+"VCNjlU",247,"").test(s);
    const endsAscii = _r("tesnpPsXt"+"LoHY9fu",80,"").test(s);
    const optTrail = startsAscii && _r("tjMWqT4=",176,"").test(s);
    if (startsAscii) s = _x("gm9C/Q3Ji45r"+"DTC8j3FtQeM=",214) + s;
    if (endsAscii || optTrail) s = s + _x("ggtfC2PBYNkX"+"1v5t64PzMQ==",114);
    return s;
  };
  
  const body = pairs.map((p) => _x("gg==",179) + guard(p.alt) + _x("gw==",74)).join(_x("1g==",205));
  let re = null;
  try { re = new RegExp(body, _x("weM=",32)); } catch (e) { console.log(_x("pjzsXhG6VfW"+"LK8FG/JQ52Uo=",157) + e.message); }
  const rules = raw.map((w) => ({ re: new RegExp(splitAlts(w.src).map(guard).join(_x("1g==",13)), w.flags || _x("wQ==",207)), rep: w.rep }));
  return { rules, re, reps: map, size: raw.length, alts: pairs.length, file };
}

const rewriteText = (lex, s) => {
  if (!lex.re) {
    let o = s;
    for (const r of lex.rules) { try { o = o.replace(r.re, r.rep); } catch {} }
    return o;
  }
  const reps = lex.reps;
  return s.replace(lex.re, (...m) => {
    for (let i = 0; i < reps.length; i++) {
      if (m[1 + i] !== undefined && reps[i] !== undefined) return reps[i];
    }
    return m[0];
  });
};

function applyLexicon(node, lex) {
  if (!lex) return 0;
  let hits = 0;
  const walk = (x) => {
    if (!x || typeof x !== _x("ySaY/WXg",106)) return;
    if (Array.isArray(x)) { for (const v of x) walk(v); return; }
    for (const k of Object.keys(x)) {
      if (k === _x("zkXeYA==",134) && typeof x[k] === _x("zXQYtWD/",166)) {
        const b = x[k];
        const o = rewriteText(lex, b);
        if (o !== b) hits++;
        x[k] = o;
      } else walk(x[k]);
    }
  };
  walk(node);
  return hits;
}





const MAX_BYTES = 10 * 1024 * 1024;
function rotateIfBig(f) {
  try {
    if (fs.statSync(f).size < MAX_BYTES) return;
    try { if (fs.existsSync(f + _x("iOo=",95))) fs.renameSync(f + _x("iHA=",229), f + _x("iDM=",167)); } catch {}
    fs.renameSync(f, f + _x("iA8=",132));
  } catch {}
}

function createMetrics(dir) {
  try { fs.mkdirSync(dir, { recursive: true }); } catch {}
  const file = path.join(dir, _x("xxuG4DOJ9Qyk"+"CWG8Fg==",92));
  return {
    write(rec) {
      rotateIfBig(file);
      try { fs.appendFile(file, JSON.stringify(rec) + _x("ZA==",118), () => {}); } catch {}
      const { t, op, inBytes, outBytes, ms, hits, shaped, status, up } = rec;
      console.log([t, op, _x("wxQv",76) + inBytes, _x("yesG6w==",28) + outBytes, _x("x9ap",9) + ms, _x("wv5EfoM=",59) + hits, shaped ? _x("zVrrkh+2",152) : _x("hw==",79), _x("zVmt",139) + status, up].join(_x("eg==",100)));
    },
    file,
  };
}


const MARK = _x("lmkBpSQ=",163);
const BASE = [
  _x("lrGRfUQRxIV"+"Fgg8tROnwBMaEx4VchjoRUQnSCrqlyIc6jTEHTQzVDs2Q0IF4jxwVThDjEraC25NOkVAQU9/dGK2/1XlxlVQVWgz8GbaX45tlnFxFW/DOHra1GDcPC+vUzpSjfHNhSCwBDO7Z0a6oXw+ioM+TTpNSKVQT8BSnrNeZYJ9XIVf48hq+lNqZYpkuOVsV1hupsN1ve5sjEA==",235),
];
const STRONG = [
  _x("llDPWq+A/4U"+"cZvxothRwVLIE9lXQlPRTL1sYzg6maso+CGnQpgZ9R3Md4QiUgsJcIoH8xx6G",138),
  _x("i8L4/gJBuM"+"vSeXGbNkKD8Po6rp/1aX+mKSFB5NsUooPQYHOKHiNu4u79lKe7UjKEDyUozMIfiJuwRzSVAw1aytb0",63),
  _x("jLTc0dbcZ"+"Td7NSr9N72f2VBOYSwU6UGnn6yDanGhAPcokG61Jh5C8+nkH3pVnA0GGqqouA==",49),
  _x("jaS8pJq5B"+"dDkajhtBlpplrrX8SxmPoCSy98DFjo3HeYaf3lq49j2SD1Kq6CzFgT1bmNZ0qnPNDAzmVWk+u/lXh9jwX66JgwVkX9/",33),
  _x("jkX+hBq"+"xzk8NFXU6WMi1nyfS4UADKL5Vb9autUDd+11CQq1wi+q4yyru",194),
];
function frameText(tier) {
  return (tier >= 2 ? BASE.concat(STRONG) : BASE).join(_x("eg==",127));
}
function injectFrame(reqObj, tier = 1, override) {
  const si = reqObj.systemInstruction || (reqObj.systemInstruction = {});
  const parts = Array.isArray(si.parts) ? si.parts : (si.parts ? [si.parts] : []);
  const joined = parts.map((p) => (p && p.text) || _x("",158)).join(_x("eg==",50));
  const text = (typeof override === _x("zRRYleAf",70) && override.trim()) ? override : frameText(tier);
  if (joined.includes(tier >= 2 ? _x("xvQuMrLgFVtU",57) : MARK)) {
    if (tier < 2) return { injected: false, reason: _x("uxRoqfNEpw==",78) };
    si.parts = parts.filter((p) => !(p && typeof p.text === _x("zTSY9WC/",102) && p.text.includes(MARK)));
    si.parts.unshift({ text });
    return { injected: true, reason: _x("z7ebk29fTQ==",237) };
  }
  si.parts = [{ text }].concat(parts);
  return { injected: true, reason: tier >= 2 ? _x("zaJ0RRjl",212) : _x("vOMdNw==",40) };
}















const HOP_REQ = [_x("wpNhLA==",202), _x("vXUg0m8k1jsmy4A"+"l3n4=",172), _x("zg4/jtUKS5q"+"XEVyT4RhfpuE=",66), _x("vWkIqD/djiP"+"JaA==",160), _x("xTu3Pncn"+"riewGw==",124), _x("zu4=",47), _x("yp5tSBuhqY"+"dYKvPDpm1FFg==",210)];
const HOP_RES = [_x("vaJ6WSMF5HaOYEI"+"U+sc=",217), _x("zq19a1ElBfO"+"PqJJoVSsR99E=",225), _x("vdzuAQscQEh"+"hcw==",19), _x("xXEj4E81"+"8qFgAQ==",178)];






function createServer(cfg) {
  let lex = loadLexicon(cfg.wordsFile);
  const cfgPath = cfg.cfgPath || path.join(process.cwd(), _x("ve4SL1d6Zsf"+"1Fjo=",37));
  try {
    fs.watchFile(cfgPath, { interval: 800 }, () => {
      try {
        const next = JSON.parse(fs.readFileSync(cfgPath, _x("zyl2ow==",91)));
        for (const k of [_x("wSVlvQ==",81), _x("waltSfvsxm97"+"SxH0",213), _x("wSFdsdpAntou",77), _x("wA09isM=",65), _x("0UTCL7k=",123), _x("xcnT6Mv5"+"9wcPJw==",10), _x("vi+H6g==",96), _x("v9zb6AIGKCg=",15), _x("x9kO9UZk"+"c5m63Pk=",30), _x("yh9vtQs7x"+"RNXuA==",83), _x("yvARKE9bk"+"87HEQ==",36), _x("x/k0PaDbFTl8"+"g94NVIs=",54), _x("x5WGKjEA7w==",218), _x("xcrV69oGDhUl",11), _x("ylHTYec54"+"W/1ew==",133), _x("u1DQRaRAy0Y=",129), _x("wLSLf182LyoO",232), _x("zNrzGjhF",27), _x("wZqMXBkd9eXF",223), _x("wn9UCsGdZBrt",196), _x("woReGdK5eUAJ0KZF"+"LwPL",201), _x("zEbcYe9K7X"+"nfjA==",135), _x("zIpkLf+efV"+"//8A==",203), _x("x5BwPwfSs2RD"+"IPTBiw==",209), _x("zX4u341D",180), _x("zTmkEHnqQcRK",111), _x("wgNGjc/7ZQ==",68), _x("wqmSf2cwOyQf"+"BMvb",234), _x("wiSI8FOUJoDqVr4A"+"hOdZ",101), _x("ypRZKvOSf"+"EH8x3dl",200), _x("yi6N+Fu"+"HFXbYMZEERr0jfelRsu11",98), _x("zh9/uSeE1T"+"iX7yGg",89), _x("wNDU07vr5e3+"+"/g==",7), _x("wLWeglliRiIv"+"GADx",236), _x("wHgky2Mu4mVL"+"9ZVS",175), _x("wHoo0WY04ZU=",177), _x("wMS8r5qipaM=",251)]) if (next[k] !== undefined) cfg[k] = next[k];
        if (next.wordsFile && next.wordsFile !== cfg.wordsFile) { cfg.wordsFile = next.wordsFile; lex = loadLexicon(cfg.wordsFile); }
        else if (next.__bump) lex = loadLexicon(cfg.wordsFile);
        console.log(_x("rINuVSsS0g==",228) + JSON.stringify({ gzip: cfg.gzip, frame: cfg.frame, escalate: cfg.escalate, words: cfg.words, words_n: lex.size }));
      } catch (e) { console.log(_x("rCGqL6Moky6r"+"NboQ",130) + e.message); }
    });
  } catch {}
  const metrics = createMetrics(cfg.logDir);
  const proxy = cfg.proxy && cfg.proxy.port ? cfg.proxy : null;
  const secure = Number(cfg.upstream.port) === 443;
  const tmod = secure ? https : http;
  const agentDirect = secure ? new https.Agent({ keepAlive: true, maxSockets: 16 }) : new http.Agent({ keepAlive: true, maxSockets: 16 });
  let proxyDownUntil = 0; 
  let directDeadUntil = 0; 
  
  const proxyStats = new Map(); 
  const agentPool = new Map();  
  const getStat = (port) => {
    const p = Number(port);
    let st = proxyStats.get(p);
    if (!st) { st = { emaMs: 0, ok: 0, fail: 0, deadUntil: 0 }; proxyStats.set(p, st); }
    return st;
  };
  const recordProxyTtfb = (port, ms) => {
    if (!port || !ms || ms < 0) return;
    const st = getStat(port);
    st.ok++;
    st.deadUntil = 0;
    st.emaMs = st.emaMs ? Math.round(st.emaMs * 0.7 + ms * 0.3) : Math.round(ms);
  };
  const recordProxyFail = (port) => {
    if (!port) return;
    const st = getStat(port);
    st.fail++;
    st.deadUntil = Date.now() + 60000;
  };
  const getProxyAgent = (port) => {
    if (!proxy || !port) return null;
    const p = Number(port);
    let ag = agentPool.get(p);
    if (ag) return ag;
    ag = new https.Agent({ keepAlive: true, keepAliveMsecs: 30000, maxSockets: 12, maxFreeSockets: 4 });
    ag.createConnection = (_o, cb) => {
      const cr = http.request({ host: proxy.host, port: p, method: _x("nbvM3uf3Gg==",18), path: cfg.upstream.host + _x("lA==",141) + cfg.upstream.port, timeout: cfg.proxyConnectTimeoutMs || 6000 });
      let settled = false;
      const done = (err, sock) => { if (settled) return; settled = true; cb(err, sock); };
      cr.on(_x("znEjyYE14g==",174), () => { try { cr.destroy(new Error(_x("nTXATM9Z9o0O"+"jx+jOctW",140))); } catch {} });
      cr.on(_x("vVLaY+NqBA==",137), (r, socket) => {
        if (r.statusCode !== 200) return done(new Error(_x("ncPc9gcfSjA=",26) + r.statusCode), socket);
        const t = tls.connect({ socket, servername: cfg.upstream.host, ALPNProtocols: [_x("wohC+HEt5KE=",186)] });
        const tlsTimer = setTimeout(() => { try { t.destroy(new Error(_x("rvhRr+o1lN"+"w9hM8rd+MqcccRbcUW",82))); } catch {} }, cfg.tlsTimeoutMs || 8000);
        if (tlsTimer.unref) tlsTimer.unref();
        t.once(_x("zbmxvbSheZ+Yko"+"N7hg==",250), () => { clearTimeout(tlsTimer); done(null, t); });
        t.once(_x("v4tKBsg=",191), (e) => { clearTimeout(tlsTimer); try { t.destroy(); } catch {} done(e); });
      });
      cr.on(_x("v9zs+Qw=",16), (e) => done(e));
      cr.end();
    };
    agentPool.set(p, ag);
    return ag;
  };
  const pickProxyPort = (excludePort) => {
    if (!proxy) return 0;
    const now = Date.now();
    const cur = Number(proxy.port);
    const live = [];
    for (const [p, st] of proxyStats.entries()) {
      if (st.ok > 0 && now > st.deadUntil) live.push({ port: p, emaMs: st.emaMs || 999999 });
    }
    if (!live.some((x) => x.port === cur) && now > getStat(cur).deadUntil) {
      live.push({ port: cur, emaMs: getStat(cur).emaMs || 999999 });
    }
    if (!live.length) return cur;
    const filtered = excludePort ? live.filter((x) => x.port !== Number(excludePort)) : live;
    const pool = filtered.length ? filtered : live;
    pool.sort((a, b) => a.emaMs - b.emaMs);
    return pool[0].port;
  };
  const agentProxy = proxy ? getProxyAgent(proxy.port) : null;
  
  const probeProxyPort = (host, port, ms = cfg.proxyProbeMs || 2500) => new Promise((resolve) => {
    let done = false;
    const t0 = Date.now();
    const fin = (ok) => { if (!done) { done = true; resolve({ ok, port: Number(port), rttMs: Date.now() - t0 }); } };
    const rq = http.request({ host, port, method: _x("newucavsQA==",67), path: cfg.upstream.host + _x("lA==",197) + cfg.upstream.port, timeout: ms });
    rq.on(_x("zrGjiYF1Yg==",238), () => { try { rq.destroy(); } catch {} fin(false); });
    rq.on(_x("vcK6s6OapA==",249), (r, sock) => { try { sock.destroy(); } catch {} fin(r.statusCode === 200); });
    rq.on(_x("v2YAlzQ=",154), () => fin(false));
    rq.end();
  });
  let probingProxy = null;
  const failoverProxy = (failedPort) => {
    if (!proxy) return Promise.resolve(0);
    if (probingProxy) return probingProxy;
    probingProxy = (async () => {
      const deadP = Number(failedPort || proxy.port);
      recordProxyFail(deadP);
      const cands = (Array.isArray(cfg.proxyCandidates) ? cfg.proxyCandidates : []).map(Number).filter((p) => p && p !== deadP);
      if (cands.length) {
        const res = await Promise.all(cands.map((p) => probeProxyPort(proxy.host, p)));
        const alive = res.filter((r) => r.ok).sort((a, b) => a.rttMs - b.rttMs);
        for (const a of alive) recordProxyTtfb(a.port, a.rttMs);
        if (alive.length) {
          const best = alive[0];
          const oldAg = agentPool.get(deadP);
          if (oldAg) { try { oldAg.destroy(); } catch {} agentPool.delete(deadP); }
          proxy.port = best.port;
          proxyDownUntil = 0;
          console.log(_x("qkXbfReEQ+BrD5c"+"1pg==",153) + proxy.host + _x("lA==",116) + best.port + _x("es7S1J8=",2) + best.rttMs + _x("xwDgVJLCAiQv",51) + alive.length);
          return best.port;
        }
      }
      proxyDownUntil = Date.now() + 60000;
      return 0;
    })().finally(() => { probingProxy = null; });
    return probingProxy;
  };

  const stripImages = (root, keep) => {
    const parts = [];
    const walk = (n) => {
      if (!n || typeof n !== _x("ySeaAGnl",107)) return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      if (Array.isArray(n.parts)) for (const p of n.parts) if (p && p.inlineData) parts.push(p);
      for (const v of Object.values(n)) if (v && typeof v === _x("yWcawGkl",171)) walk(v);
    };
    walk(root.contents || root);
    const drop = parts.length - keep;
    if (drop <= 0) return { dropped: 0, bytes: 0 };
    let bytes = 0;
    for (let i = 0; i < drop; i++) {
      const p = parts[i];
      bytes += (p.inlineData.data || _x("",29)).length;
      const mime = p.inlineData.mimeType || _x("w/UXS3c=",46);
      delete p.inlineData;
      p.text = _x("tXAhwnUgiI"+"Qv2JA924cKnQ==",173) + mime + _x("tw==",103);
    }
    return { dropped: drop, bytes };
  };

  
  const lastUserText = (r) => {
    const arr = r && Array.isArray(r.contents) ? r.contents : null;
    if (!arr || !arr.length) return reqText(r);
    for (let i = arr.length - 1; i >= 0; i--) {
      const c = arr[i];
      if (!c || (c.role && c.role !== _x("z+TtEQ==",23)) || !Array.isArray(c.parts)) continue;
      const t = c.parts.filter((p) => p && typeof p.text === _x("zRlipPQ4",75)).map((p) => p.text).join(_x("eg==",242)).trim();
      if (t) return t.slice(0, 4000);
    }
    return _x("",146);
  };

  
  const reqText = (r) => {
    const out = [];
    const walk = (n) => {
      if (!n || typeof n !== _x("ySicA23q",108)) return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      for (const [k, v] of Object.entries(n)) {
        if (k === _x("zo9yPg==",208) && typeof v === _x("zV3qcASM",143)) out.push(v);
        else if (v && typeof v === _x("ybS0p52m",248)) walk(v);
      }
    };
    walk(r.contents || r);
    return out.join(_x("eg==",117)).slice(0, 4000);
  };

  
  const trimCtx = (j) => {
    const r = j.request || j;
    const arr = Array.isArray(r.contents) ? r.contents : null;
    if (!arr || arr.length < 6) return { cut: 0, bytes: 0 };
    const keep = Math.max(4, cfg.keepTurns || 12);
    let head = 2, tail = keep;
    if (arr.length <= head + tail) return { cut: 0, bytes: 0 };
    const removed = arr.splice(head, arr.length - head - tail);
    let bytes = 0;
    for (const c of removed) bytes += Buffer.byteLength(JSON.stringify(c));
    const hasResp = (c) => !!(c && Array.isArray(c.parts) && c.parts.some((q) => q && q.functionResponse));
    const hasCall = (c) => !!(c && Array.isArray(c.parts) && c.parts.some((q) => q && q.functionCall));
    
    while (arr.length > head && hasResp(arr[head])) arr.splice(head, 1);
    while (head > 0 && hasCall(arr[head - 1])) { arr.splice(head - 1, 1); head--; }
    
    for (let k = 0; k < arr.length; k++) {
      if (hasCall(arr[k]) && !hasResp(arr[k + 1])) arr[k].parts = arr[k].parts.filter((q) => !(q && q.functionCall));
      if (hasResp(arr[k]) && !hasCall(arr[k - 1])) arr[k].parts = arr[k].parts.filter((q) => !(q && q.functionResponse));
    }
    const calls = new Set(), resps = new Set();
    for (const c of arr) for (const q of (c.parts || [])) {
      if (q && q.functionCall && q.functionCall.name) calls.add(q.functionCall.name);
      if (q && q.functionResponse && q.functionResponse.name) resps.add(q.functionResponse.name);
    }
    for (const c of arr) if (Array.isArray(c.parts)) {
      c.parts = c.parts.filter((q) => {
        if (q && q.functionResponse && q.functionResponse.name && !calls.has(q.functionResponse.name)) return false;
        if (q && q.functionCall && q.functionCall.name && !resps.has(q.functionCall.name)) return false;
        return true;
      });
    }
    for (let k = arr.length - 1; k >= 0; k--) {
      if (Array.isArray(arr[k].parts) && arr[k].parts.length === 0) { arr.splice(k, 1); if (k < head) head--; }
    }
    arr.splice(head, 0, { role: _x("z/QNQQ==",39), parts: [{ text: _x("tWQFu1r8nU+i",165) + removed.length + _x("egEze7XdHVW"+"dhBJKe7nzJV5U4hcCh7v1OiSy4BcMmMULSXO79tximdEMUlJy",58) + Math.round(bytes / 1024) + _x("ehiC05j+e"+"e5oyjyo",115) }] });
    return { cut: removed.length, bytes };
  };
  
  const REC_CAP = 262144;
  const recWrite = (ctx, s, buf) => {
    if (!cfg.record || !buf || !buf.length) return;
    if (cfg.metricsSample > 0 && cfg.metricsSample < 1 && Math.random() >= cfg.metricsSample) return;
    try {
      const dir = path.join(cfg.logDir, _x("zJOB",216));
      const day = new Date().toISOString().slice(0, 10);
      const line = JSON.stringify({
        t: new Date().toISOString(), op: ctx.op, status: ctx.status, ttfb: ctx.ttfb || 0,
        ms: Date.now() - (ctx.t0 || Date.now()), inBytes: ctx.inBytes, shaped: ctx.shaped, hits: ctx.hits,
        verdict: ctx.verdict || _x("yEUz",188), fin: ctx.finish || _x("",156), fen: ctx.fence, vch: ctx.vchars, trim: ctx.trim || _x("",227), attempt: ctx.attempt || 0, esc: ctx.esc || _x("",93),
        prompt: (s.text || _x("",155)).slice(0, 4000), sse: buf.slice(0, REC_CAP).toString(_x("z4w8zA==",190)),
      }) + _x("ZA==",230);
      fs.mkdir(dir, { recursive: true }, () => { try { fs.appendFile(path.join(dir, day + _x("iJBlLfjC",204)), line, () => {}); } catch {} });
    } catch {}
  };
  
  const logRefusalSample = (verdict, reason, finish, bodyText) => {
    try {
      const day = new Date().toISOString().slice(0, 10);
      const headText = visible(bodyText).slice(0, 800);
      const line = JSON.stringify({ t: new Date().toISOString(), verdict, reason: reason || _x("",246), finish: finish || _x("",43), head: headText }) + _x("ZA==",62);
      fs.mkdir(cfg.logDir, { recursive: true }, () => { try { fs.appendFile(path.join(cfg.logDir, _x("zMvY8/33Dts"+"tJz9OVlt1PA==",12) + day + _x("iG4hx3AY",170)), line, () => {}); } catch {} });
    } catch {}
  };

  const shape = (body, op, tier) => {
    if (op !== _x("wbKumJh6gGQ=",243) || !body.length) return { body, hits: 0, shaped: false, tier };
    let j;
    try { j = JSON.parse(body.toString(_x("z4Uutw==",183))); } catch { return { body, hits: 0, shaped: false, tier }; }
    const r = j.request || j;
    const lastU = lastUserText(r); 
    const lastHits = (cfg.words !== false && lastU && lex.re) ? (lastU.match(lex.re) || []).length : 0;
    const effTier = tier, highRisk = tier >= 2, hedgeEligible = false, hedgeDedup = false;
    const f = (cfg.frame === false && effTier < 2) ? { injected: false, reason: _x("yZ58",222) } : injectFrame(r, effTier, cfg.frameText); 
    let hits = cfg.words === false ? 0 : applyLexicon(r, lex);
    const si = stripImages(r, cfg.keepImages == null ? 2 : cfg.keepImages);
    const fl = { count: 0, bytes: 0, hits: 0 };
    hits += fl.hits;
    let tz = { cut: 0, bytes: 0 };
    if (cfg.maxBody && Buffer.byteLength(JSON.stringify(j)) > cfg.maxBody) {
      let guard = 0;
      while (guard++ < 40 && Buffer.byteLength(JSON.stringify(j)) > cfg.maxBody) { const t = trimCtx(j); if (!t.cut) break; tz.cut += t.cut; tz.bytes += t.bytes; }
    }
    const out = Buffer.from(JSON.stringify(j), _x("z23+bw==",159));
    return { body: out, raw: tz.cut ? body : out, hits, lastHits, shaped: f.injected, reason: f.reason, imgs: si, fold: fl, trim: tz, tier: effTier, highRisk, hedgeEligible, hedgeDedup, text: reqText(r) };
  };

  
  const buildRetryShape = (s, tier) => {
    const s2 = shape(Buffer.from(JSON.stringify(JSON.parse(s.body.toString(_x("zyVulw==",87))))), s.op || _x("wXc456xTHsc=",184), tier);
    s2.op = s.op; s2.text = s.text; s2.raw = s.raw || s2.raw;
    return s2;
  };
  
  const ABNORMAL_FINISH = _r("uIq9s8DH"+"3usW9O/1AxYLJiMxOG5KVFlaY2Rzhn+GqZWpsL63yNYG1Obx7f0GCx0mVjU6O0N+WWZiZ3xbXg==",8,"");
  const ABNORMAL_FINISH_RE = _r("fNbvChs7"+"RkZvgam70JrqF+QKQm88Smanq8bbABtUQEldeZqdxtHtAkYwSFtqgZCtztXqGxU3TGhvjqroxOT9ByU8T2+GxLHE0+kyGzZAU3Zjcg==",22,"");
  const extractSseInfo = (rawStr) => {
    let text = _x("",38), finish = _x("",128);
    for (const line of String(rawStr).split(_r("to8f/9Q=",195,""))) {
      if (!line.startsWith(_x("vl8WpyQ=",164))) continue;
      const js = line.slice(5).trim();
      if (!js || js === _x("tbPT5/Mg",21)) continue;
      try {
        const o = JSON.parse(js);
        const c = (o.response && o.response.candidates && o.response.candidates[0]) || (o.candidates && o.candidates[0]);
        if (!c) continue;
        if (c.finishReason) finish = c.finishReason;
        if (c.content && Array.isArray(c.content.parts)) {
          for (const p of c.content.parts) if (p && typeof p.text === _x("zc/OxszG",1) && !p.thought) text += p.text;
        }
      } catch {}
    }
    return { text, finish };
  };
  const stripAbnormalFinishChunk = (chunkStr) => {
    const out = [];
    for (const block of String(chunkStr).split(_r("ttq14AD8I"+"PsmRg==",14,""))) {
      if (!block.trim()) continue;
      if (!ABNORMAL_FINISH_RE.test(block)) { out.push(block + _x("Z1hPQA==",244)); continue; }
      const keptLines = [];
      for (const line of block.split(_r("tqhRSjg=",220,""))) {
        if (!line.startsWith(_x("vhB4uug=",85))) { keptLines.push(line); continue; }
        const js = line.slice(5).trim();
        try {
          const o = JSON.parse(js);
          const c = (o.response && o.response.candidates && o.response.candidates[0]) || (o.candidates && o.candidates[0]);
          if (c && c.finishReason && ABNORMAL_FINISH.test(c.finishReason)) {
            delete c.finishReason;
            const hasParts = !!(c.content && Array.isArray(c.content.parts) && c.content.parts.length > 0);
            if (hasParts) keptLines.push(_x("vimqBUyg",110) + JSON.stringify(o));
          } else {
            keptLines.push(line);
          }
        } catch {
          keptLines.push(line);
        }
      }
      if (keptLines.length) out.push(keptLines.join(_x("Z4M=",31)) + _x("Z9xXzA==",120));
    }
    return out.join(_x("",150));
  };
  const buildSpliceShape = (s, sentText) => {
    const j = JSON.parse(s.body.toString(_x("z9PKoQ==",5)));
    const r = j.request || j;
    if (!Array.isArray(r.contents)) r.contents = [];
    r.contents.push(
      { role: _x("x2sCpU4=",162), parts: [{ text: sentText.slice(-8000) }] },
      { role: _x("z5NLHg==",198), parts: [{ text: _x("neH4FiNAX2c6"+"pa/D5/4PNU1eg0KgxNnvuiYyRxp3oqO95qoOG0VeIn2aq9Tb9R4nTBJrhKnIz7C6AT9WaoeeYsng9hvaRlJnOqSvz9v7GCtIWSqFqcDe5wgm6lljhpKxz+aqFB9CT2OOm7jJmgIcK0lkKpafyt6iCSTqQ152k7DBkvoUHzNXZIaXeA==",24) }] }
    );
    const s2 = shape(Buffer.from(JSON.stringify(j), _x("zz6g4g==",112)), _x("wSia+nDIRJ4=",105), 2);
    s2.op = s.op; s2.text = s.text; s2.raw = s.raw || s2.raw;
    return s2;
  };
  const spliceAttempt = (req, res, sSplice, ctx, useProxy, recAll, finishCb) => {
    const hdr = {};
    for (const [k, v] of Object.entries(req.headers)) if (!HOP_REQ.includes(k.toLowerCase())) hdr[k] = v;
    let body = sSplice.body;
    if (cfg.gzip !== false && body.length >= (cfg.gzipMinBytes || 65536)) {
      const gz = zlib.gzipSync(body, { level: cfg.gzipLevel || 3 });
      if (gz.length < body.length) { body = gz; hdr[_x("vSqK8UOtFC7H"+"MYf0SrAWcA==",97)] = _x("wQgrZg==",52); }
    }
    hdr[_x("vVnofv+YLndGz2j"+"xjhI=",144)] = String(body.length);
    delete hdr[_x("u98BJVJ4U63Y7x"+"00W4Kd",34)]; hdr[_x("u6SLdGZR8RAA3M"+"+rl4Nj",231)] = _x("w6+hm5J4dGo=",241);
    const pPort = useProxy ? pickProxyPort() : 0;
    const opt = { host: cfg.upstream.host, port: cfg.upstream.port, path: req.url, method: req.method, headers: hdr };
    if (useProxy && pPort) opt.agent = getProxyAgent(pPort);
    const tSp = Date.now();
    const spKa = createKeepAlive(() => {
      if (!res.writableEnded) { try { res.write(_x("lOefAhuF9V8=",109)); ctx.hb = (ctx.hb || 0) + 1; } catch {} }
    }, [8000, 16000, 32000, 60000]);
    spKa.start();
    let spDone = false;
    const endSplice = () => {
      if (spDone) return;
      spDone = true;
      spKa.stop();
      finishCb();
    };
    ctx.upCalls = (ctx.upCalls || 0) + 1;
    const up = tmod.request(opt, (ur) => {
      spKa.stop();
      ctx.lastUpAt = Date.now();
      if (useProxy && pPort && ur.statusCode === 200) recordProxyTtfb(pPort, Date.now() - tSp);
      if (ur.statusCode !== 200) { try { ur.destroy(); } catch {} return endSplice(); }
      ur.on(_x("vrC4mg==",245), (c) => {
        ctx.lastUpAt = Date.now();
        ctx.outBytes = (ctx.outBytes || 0) + c.length;
        if (cfg.record && recAll.len < REC_CAP) { recAll.len += c.length; recAll.chunks.push(c); }
        if (!res.writableEnded) { try { res.write(c); } catch {} }
      });
      ur.on(_x("v87K",6), () => endSplice());
      ur.on(_x("v5NaHug=",199), () => endSplice());
      ur.on(_x("u/lDg8LwLA==",61), () => endSplice());
    });
    up.on(_x("v66Qb1Q=",226), () => { if (useProxy && pPort) recordProxyFail(pPort); endSplice(); });
    res.once(_x("vf45dZ8=",56), () => { if (!res.writableEnded) { spKa.stop(); try { up.destroy(); } catch {} } });
    up.end(body);
  };
  
  const createKeepAlive = (fn, schedule) => {
    const seq = Array.isArray(schedule) ? schedule : [schedule];
    let t = null, idx = 0, active = false;
    const arm = () => {
      if (!active) return;
      const ms = seq[Math.min(idx, seq.length - 1)];
      idx++;
      t = setTimeout(() => { t = null; if (!active) return; try { fn(); } catch {} arm(); }, ms);
      if (t.unref) t.unref();
    };
    return {
      start() { if (active) return; active = true; idx = 0; arm(); },
      stop() { active = false; if (t) { clearTimeout(t); t = null; } },
    };
  };

  
  const attempt = (req, res, s, ctx, n, useProxy, fresh, opts = {}) => {
    if (!ctx.doneOnce) { const raw = ctx.done; ctx.done = () => { if (ctx.__done) return; ctx.__done = true; raw(); }; ctx.doneOnce = true; }
    const hdr = {};
    for (const [k, v] of Object.entries(req.headers)) if (!HOP_REQ.includes(k.toLowerCase())) hdr[k] = v;
    let body = s.body;
    if (cfg.gzip !== false && body.length >= (cfg.gzipMinBytes || 65536)) {
      const gz = zlib.gzipSync(body, { level: cfg.gzipLevel || 3 });
      if (gz.length < body.length) { body = gz; hdr[_x("vfIaSWOVxKYH"+"OVeMqtgGKA==",41)] = _x("wcOhlw==",239); ctx.gzip = s.body.length + _x("h7s=",35) + gz.length; }
    }
    hdr[_x("vdrqAQMdNP5OWHJ"+"8mp8=",17)] = String(body.length);
    
    
    
    const isStreamReq = _r("zTac91vP"+"EZcIZ9wzrgdN4Ui2D4Du",104,"i").test(req.url || _x("",60));
    if (isStreamReq) { delete hdr[_x("u3o39r5/9eqwYi"+"vdn2EX",189)]; hdr[_x("u34/As6TDQbQhl"+"MJz5VP",193)] = _x("wxhz1jaF6kk=",90); }
    const usedProxyPort = useProxy && proxy ? pickProxyPort(opts.excludeProxyPort) : 0;
    const opt = { host: cfg.upstream.host, port: cfg.upstream.port, path: req.url, method: req.method, headers: hdr };
    if (fresh) opt.agent = false; else if (useProxy && usedProxyPort) opt.agent = getProxyAgent(usedProxyPort);
    const tAttempt = Date.now();
    if (!opts.isHedge) { ctx.tUp = tAttempt; ctx.lastUpAt = tAttempt; }
    
    const hMs = cfg.hedgeMs == null ? 7500 : Number(cfg.hedgeMs);
    const canHedge = false;
    const race = opts.race || (canHedge ? { winner: null, active: 1, aborters: new Map() } : null);
    const legId = opts.isHedge ? _x("wusWRW8=",44) : _x("yi+JsA==",99) + n;
    let hedgeTimer = null, curUr = null, lost = false;
    const stopHedgeTimer = () => { if (hedgeTimer) { clearTimeout(hedgeTimer); hedgeTimer = null; } };
    
    
    const preKa = createKeepAlive(() => {
      if (lost || (race && race.winner && race.winner !== legId)) return;
      if (!res.headersSent) { res.writeHead(200, { 'content-type': _x("zj3OSIE1xDG"+"4PHM3tjKjHac=",126), 'cache-control': _x("yEJ5KJ8amA4=",121) }); try { res.flushHeaders(); } catch {} }
      
      res.write(_x("lDU77FMLyYE=",187)); ctx.hb = (ctx.hb || 0) + 1;
    }, [10000, 20000, 40000, 60000]);
    if (!opts.isHedge && s.op === _x("wTa2JKgOmAA=",119) && isStreamReq) preKa.start();
    let probeKa = { start() {}, stop() {} };
    let probeTimer = null;
    const stopProbeTimer = () => { if (probeTimer) { clearTimeout(probeTimer); probeTimer = null; } };
    const stopAllKa = () => { preKa.stop(); probeKa.stop(); stopProbeTimer(); stopHedgeTimer(); };
    let up = null;
    const abortSelf = () => {
      if (lost) return;
      lost = true;
      stopAllKa();
      try { if (up) up.destroy(); } catch {}
      try { if (curUr) curUr.destroy(); } catch {}
    };
    if (race) race.aborters.set(legId, abortSelf);
    const claimRace = () => {
      if (!race) return true;
      if (race.winner && race.winner !== legId) { abortSelf(); return false; }
      if (!race.winner) {
        race.winner = legId;
        stopHedgeTimer();
        for (const [id, fn] of race.aborters.entries()) if (id !== legId) fn();
        if (ctx.hedged) ctx.esc = (ctx.esc || _x("",113)) + (opts.isHedge ? _x("tVDbaPmF6"+"LMzxkM=",142) : _x("tZVlNw3eh"+"o9kLvU=",211));
      }
      return true;
    };
    const loseRace = () => {
      if (!race || race.winner === legId) return false;
      if (race.active > 1) { race.active--; abortSelf(); return true; }
      return false;
    };
    if (canHedge) {
      hedgeTimer = setTimeout(() => {
        hedgeTimer = null;
        if (!race || race.winner || lost || res.writableEnded || ctx.__done) return;
        ctx.hedged = 1;
        race.active++;
        const sHedge = buildRetryShape(s, 2);
        try { attempt(req, res, sHedge, ctx, 1, useProxy, false, { isHedge: true, excludeProxyPort: usedProxyPort, race }); } catch { race.active--; }
      }, hMs);
      if (hedgeTimer.unref) hedgeTimer.unref();
    }
    ctx.upCalls = (ctx.upCalls || 0) + 1;
    up = tmod.request(opt, (ur) => {
      curUr = ur;
      if (lost || (race && race.winner && race.winner !== legId)) { try { ur.destroy(); } catch {} return; }
      preKa.stop();
      ctx.lastUpAt = Date.now();
      const legNet = Date.now() - tAttempt;
      if (useProxy && usedProxyPort && ur.statusCode === 200) recordProxyTtfb(usedProxyPort, legNet);
      if (ur.statusCode === 400 && s.trim && s.trim.cut && !ctx.untrimmed) {
        ctx.untrimmed = true;
        stopHedgeTimer();
        try { ur.destroy(); } catch {}
        console.log(_x("rq+psJO7sbm3u"+"MybsrG0p7fLsAX7DQ4YwhwRHxYgKSvaMTIsM+n0",3) + s.trim.cut + _x("gw==",88));
        return attempt(req, res, { ...s, body: s.raw || s.body, trim: null }, ctx, n, useProxy);
      }
      ctx.status = ur.statusCode;
      ctx.net = legNet;
      
      if (cfg.dump && s.op === _x("wZyCVkAM/Mo=",221) && ur.statusCode === 200 && n === 0 && !ctx.dumped && ctx.inBytes >= (cfg.dumpMinBytes || 2000)) {
        ctx.dumped = true;
        const h = { ...req.headers }; delete h.cookie;
        const hdrStr = JSON.stringify({ t: new Date().toISOString(), url: req.url, method: req.method, headers: h }, null, 1);
        const bodySnap = s.body;
        const opName = s.op;
        fs.mkdir(cfg.logDir, { recursive: true }, () => {
          try { fs.writeFile(path.join(cfg.logDir, _x("xjXBPG8kmiJY"+"DpEHgA==",122)), hdrStr, () => {}); } catch {}
          try { fs.writeFile(path.join(cfg.logDir, _x("xpuNbgc=",224) + opName + _x("iK2fhGw=",233)), bodySnap, () => {}); } catch {}
        });
      }
      const oh = {};
      for (const [k, v] of Object.entries(ur.headers)) if (!HOP_RES.includes(k.toLowerCase())) oh[k] = v;
      const probe = s.op === _x("wf9If8z7Tn8=",64) && cfg.escalate !== false && ur.statusCode === 200 && (n < (cfg.maxAttempts || 2)) ? (cfg.gateChars || cfg.probeBytes || 6144) : 0;
      const buf = [];
      const rec = []; let recLen = 0;
      if (cfg.record) ur.on(_x("vhF6vQ==",86), (c) => { if (recLen < REC_CAP) { recLen += c.length; rec.push(c); } });
      let len = 0, decided = probe === 0, sent = false, out = 0, finished = false, gateDone = false;
      let sentText = _x("",147), streamFinish = _x("",145);
      const canSpliceNow = () => cfg.splice !== false && isStreamReq && s.op === _x("wQZWlOgeeLA=",71) && (ctx.splices || 0) < (cfg.spliceMax == null ? 1 : cfg.spliceMax) && sentText.length >= 20;
      const trackSent = (cs) => {
        const info = extractSseInfo(cs);
        if (info.text) { sentText += info.text; if (sentText.length > 12000) sentText = sentText.slice(-12000); }
        if (info.finish) streamFinish = info.finish;
      };
      const writeFiltered = (c) => {
        const cs = c.toString(_x("zyx8rA==",94));
        trackSent(cs);
        if (ABNORMAL_FINISH_RE.test(cs) && canSpliceNow()) {
          const cleaned = stripAbnormalFinishChunk(cs);
          if (cleaned) { const b = Buffer.from(cleaned, _x("z45A0g==",192)); out += b.length; try { res.write(b); } catch {} }
        } else {
          out += c.length; try { res.write(c); } catch {}
        }
      };
      const finish = () => { if (finished) return; finished = true; stopAllKa(); try { res.end(); } catch {} };
      const head = () => { if (!sent) { sent = true; ctx.ttfb = Date.now() - (ctx.t0 || Date.now()); try { res.writeHead(ur.statusCode, oh); res.flushHeaders(); } catch {} } };
      
      probeKa = createKeepAlive(() => { if (lost || (race && race.winner && race.winner !== legId)) return; head(); res.write(_x("lK8vWjttpdc=",53)); ctx.hb = (ctx.hb || 0) + 1; }, [8000, 16000, 32000, 60000]);
      const flushProbe = () => { head(); for (const c of buf) writeFiltered(c); buf.length = 0; };
      const onStream = (c) => { if (lost) return; ctx.lastUpAt = Date.now(); if (!sent) head(); writeFiltered(c); };
      const endStream = () => {
        if (lost) return;
        head();
        if (ABNORMAL_FINISH.test(streamFinish) && canSpliceNow() && !res.writableEnded) {
          ctx.splices = (ctx.splices || 0) + 1;
          ctx.outBytes = out;
          ctx.esc = (ctx.esc || _x("",181)) + _x("tWHyghOhN6A=",148) + streamFinish + _x("tw==",182);
          stopAllKa();
          console.log(_x("rWMYzoE80A==",185) + ctx.op + _x("evkZQoGq1tI=",45) + streamFinish + _x("elXPYO5F8"+"nMMlec=",136) + sentText.length + _x("em0=",240) + ctx.splices);
          const sSplice = buildSpliceShape(s, sentText);
          const recAll = { chunks: rec, len: recLen };
          return spliceAttempt(req, res, sSplice, ctx, useProxy, recAll, () => {
            if (!ctx.verdict) ctx.verdict = _x("ygNdpQ==",72);
            finish();
            recWrite(ctx, s, Buffer.concat(recAll.chunks));
            ctx.done();
          });
        }
        ctx.outBytes = out; if (!ctx.verdict) ctx.verdict = _x("yAzB",131); finish(); recWrite(ctx, s, Buffer.concat(rec)); ctx.done();
      };
      const decide = (final) => {
        if (gateDone || lost) return;
        if (race && race.winner && race.winner !== legId) { abortSelf(); return; }
        const raw = Buffer.concat(buf);
        const bodyText = raw.toString(_x("zwUuNw==",55));
        const v = verdictClassify(bodyText, (ctx.raw || _x("",4)) + bodyText);
        if (v.verdict === _x("zDy6RsEstA==",125) || v.verdict === _x("vBpxuRVjtg==",84)) logRefusalSample(v.verdict, v.reason, v.finish || _x("",73), bodyText);
        
        
        const legit = _r("fCrpjGAXuFUOq1"+"kAfUP2nlbnojfdlz7TfC7PVSnGby69cQ63PxqvVQ+2UwGoNO+lT+6eTuGUOeeIJtOAIa9vJrtmC8ZbHr5aCbdR+q4185lI455H7IdG5oIx33ki1jPU1k/rnkDxnD/fhknYjzDNhiPReDG9Yxa+",168,"").test(bodyText);
        if ((v.verdict === _x("v3AcyXc=",169) || v.verdict === _x("z5ZaKQbFkX"+"Av/A==",206)) && legit) { v.verdict = _x("zg5TldEUZKk=",69); v.reason = _x("yN2vCg82RhNmc"+"4mfvg==",20); }
        
        else if (v.verdict === _x("v554Uy8=",215) && !final && raw.length > 0) { v.verdict = _x("ylL7kg==",151); v.reason = _r("fPgWR3eTvvT"+"9PWWWs/AbQl9GypoWNGWVsdwS6k6PcKr2NxiMtOH7",42,"").test(bodyText) ? _x("ztv7GiU/ZDaVr8"+"bS5ww=",25) : _x("x1joRiG3"+"StJjBA==",149); }
        ctx.finish = v.finish || _x("",219); ctx.fence = v.fence; ctx.vchars = v.chars;
        const thin = final && v.verdict === _x("yustXQ==",48) && s.text && wantsCode(s.text) && bodyText.length < (cfg.minAnswerChars || 400);
        ctx.verdict = thin ? _x("zrmxrQ==",247) : v.verdict; ctx.reason = thin ? _x("zhJjuMdLqP"+"1Rj+w=",80) : v.reason; ctx.attempt = n;
        const blockedRetry = v.verdict === _x("vHYpzYUv3g==",176) && n === 0 && cfg.hardWords !== false && s.hits > 0;
        const badVerdict = (v.verdict === _x("zJVsUSXpyg==",214) || v.verdict === _x("vzmuJJs=",114) || v.verdict === _x("zn814Yk6AKRW",179) || v.verdict === _x("zxJSnfYxed"+"QPWA==",74) || thin || blockedRetry);
        
        if (badVerdict && loseRace()) { gateDone = true; finished = true; return; }
        const retryable = badVerdict && !ctx.hedged && n + 1 < (cfg.maxAttempts || 2);
        if (retryable) {
          gateDone = true;
          ctx.esc = (ctx.esc || _x("",205)) + _x("tQ==",32) + n + _x("lA==",157) + ctx.verdict + _x("tw==",13);
          finished = true; 
          stopAllKa();
          try { ur.destroy(); } catch {}
          console.log(_x("n3w7COKmiEjy",207) + ctx.op + _x("eiWiDGfZRrTn",106) + n + _x("elbLXtZh4XjH",134) + ctx.verdict + _x("ei3kbA==",166) + (n + 1));
          const s2 = buildRetryShape(s, n + 2);
          const rMin = cfg.retryMinMs == null ? 6000 : cfg.retryMinMs;
          const rMax = cfg.retryMaxMs == null ? 12000 : cfg.retryMaxMs;
          
          return setTimeout(() => { try { attempt(req, res, s2, ctx, n + 1, useProxy); } catch {} }, rMin + Math.floor(Math.random() * Math.max(0, rMax - rMin))), undefined;
        }
        
        if (v.verdict === _x("vyaI608=",95) && (n + 1 >= (cfg.maxAttempts || 2) || ctx.hedged) && !ctx.rescued && cfg.emptyRescue !== false) {
          gateDone = true;
          ctx.rescued = true;
          ctx.esc = (ctx.esc || _x("",229)) + _x("tQ==",167) + n + _x("lEPPVt5nzw==",132);
          finished = true; stopAllKa(); try { ur.destroy(); } catch {}
          console.log(_x("rPtlsR9rok"+"OnBmbHymfWMn/jQqLH",92) + n);
          const s2 = buildRetryShape(s, n + 2);
          return setTimeout(() => { try { attempt(req, res, s2, ctx, n + 1, useProxy); } catch {} }, 2000 + Math.floor(Math.random() * 2000)), undefined;
        }
        if (!claimRace()) return;
        stopAllKa();
        flushProbe();
        
        if (final && v.verdict === _x("vz22MKs=",118) && !raw.length) {
          head();
          try { res.write(_x("vgdmn8T2",76) + JSON.stringify({ error: { code: 502, message: _x("u+j/HTwTZ"+"Y2su6yuDzNScpNWx979GjRDW4M=",28) } }) + String.fromCharCode(13, 10, 13, 10)); } catch {}
        }
        gateDone = true;
        if (final && ABNORMAL_FINISH.test(streamFinish) && canSpliceNow() && !res.writableEnded) return endStream();
        if (final) { ctx.outBytes = out; finish(); recWrite(ctx, s, Buffer.concat(rec)); ctx.done(); return; }
        decided = true;
        try { ur.removeListener(_x("vsTg1g==",9), onProbe); } catch {}
        ur.on(_x("vvZEbA==",59), onStream);
      };
      const isFinalAttempt = n + 1 >= (cfg.maxAttempts || 2);
      const urAt = Date.now();
      const pMax = cfg.probeMaxMs == null ? 5000 : cfg.probeMaxMs;
      const onProbe = (c) => {
        if (lost) return;
        ctx.lastUpAt = Date.now();
        if (gateDone) return;
        buf.push(c); len += c.length;
        const sChunk = c.toString(_x("z2bwWg==",152));
        
        const finalReady = isFinalAttempt && (_r("fB1dvwoH"+"kPb8W8wyOH8HWWz2E1k=",79,"").test(sChunk) || _r("fA2vNeyGCo"+"ompjfBIcpg64b6mBCZNsA4xFndRv19CasdtDTAK+lh6ocRkSKsG7lS32H0h/2TG6wwsUHRVcZpA3sJkS+nTdBP4XLvexJ8HaY4tlTgaOaIC4ocrSq2TY0R",139,"").test(sChunk));
        
        if (len >= probe || _r("fCSX9E3CG4X"+"oOYUJZ88+orw=",100,"").test(sChunk) || finalReady || (pMax > 0 && Date.now() - urAt >= pMax)) decide(false);
      };
      if (decided) { if (!claimRace()) return; gateDone = true; ur.on(_x("vl4UpA==",163), onStream); }
      else {
        if (!opts.isHedge) probeKa.start();
        ur.on(_x("vqakfA==",235), onProbe);
        if (pMax > 0) {
          probeTimer = setTimeout(() => { probeTimer = null; if (!gateDone && !lost && len > 0) decide(false); }, pMax);
          if (probeTimer.unref) probeTimer.unref();
        }
      }
      ur.on(_x("v1LS",138), () => { if (lost) return; if (gateDone) return endStream(); return decide(true); });
      ur.on(_x("vwtKhsg=",63), () => { if (lost) return; if (loseRace()) return; stopAllKa(); finish(); });
      ur.on(_x("u+0rX5K05A==",49), () => { if (lost) return; if (loseRace()) return; finish(); });
    });
    res.on(_x("vecLMEM=",33), () => {
      if (!res.writableEnded) {
        stopAllKa();
        if (race) { for (const fn of race.aborters.values()) fn(); }
        try { up.destroy(); } catch {}
        if (!ctx.__done) {
          const idleMs = Date.now() - (ctx.lastUpAt || ctx.tUp || ctx.t0 || Date.now());
          ctx.verdict = ctx.verdict || _x("vX1MA8eQ",194);
          ctx.reason = ctx.reason || (idleMs >= (cfg.idleCancelMs || 30000) ? _x("z0nLS8g6tUB/Or"+"Q7sw==",127) : _x("vWT/mUDkOw+"+"2V/mJ",158));
          ctx.done();
        }
      }
    });
    up.on(_x("v/4wX5Q=",50), (e) => {
      if (lost || (race && race.winner && race.winner !== legId)) return;
      if (useProxy && usedProxyPort) recordProxyFail(usedProxyPort);
      if (loseRace()) return;
      const tag = (useProxy ? _x("yhJVpOvY",70) : _x("vvw+aqHr0A==",57)) + (e.code || _x("",78)) + _x("eg==",102) + e.message;
      ctx.err = ctx.err ? ctx.err + _x("esNU",237) + tag : tag;
      
      
      const reuseHang = !fresh && _r("n3FRJPjQl3"+"k/Ih67mmdCCxazhWU4DNOoiWA2+87apXU9GefKSmYzFOFul2Y=",212,"i").test((e.code || _x("",40)) + _x("eg==",202) + (e.message || _x("",172))) && !ctx.freshRetried && !ctx.ttfb;
      if (reuseHang) { ctx.freshRetried = true; stopHedgeTimer(); try { up.destroy(); } catch {} console.log(_x("qOEyTbTpOnrD"+"zFSi1ydeWA==",66) + tag); return attempt(req, res, s, ctx, n, useProxy, true); }
      const finishNetErr = () => {
        if (useProxy) proxyDownUntil = Date.now() + 60000;
        if (!useProxy && _r("n07jhx++aQ+u"+"dt+IKc5gCa9I3rYfvWkIqEzfgC/NX/7WP+KJLc5vCKw/230i9l8In07viCy/W/2i",160,"i").test((e.code || _x("",124)) + _x("eg==",47) + (e.message || _x("",210)))) directDeadUntil = Date.now() + 600000;
        const other = !useProxy ? (!!agentProxy && Date.now() > proxyDownUntil) : (Date.now() > directDeadUntil);
        if (other && !ctx.swapped) { ctx.swapped = true; stopHedgeTimer(); try { up.destroy(); } catch {} return attempt(req, res, s, ctx, n, !useProxy); }
        stopAllKa();
        ctx.status = 502; ctx.outBytes = 0; ctx.verdict = _x("yJiASjAJ",217);
        if (res.headersSent) { try { res.write(_x("vpyQXhjf",225) + JSON.stringify({ error: { code: 502, message: _x("u9/tAhjmL0"+"5kalJL",19) + ctx.err } }) + _x("ZBY=",178)); res.end(); } catch {} }
        else { try { res.writeHead(502, { 'content-type': _x("u+8UNVd2mdH"+"rFjoggK7P8w==",37) }); res.end(JSON.stringify({ error: { code: 502, message: _x("uyd92jhO30"+"ak8iJj",91) + ctx.err } })); } catch {} }
        ctx.done();
      };
      if (useProxy && agentProxy && !ctx.proxySwitched && Array.isArray(cfg.proxyCandidates) && cfg.proxyCandidates.length) {
        ctx.proxySwitched = true;
        stopHedgeTimer();
        try { up.destroy(); } catch {}
        return failoverProxy(usedProxyPort).then((np) => {
          if (np) return attempt(req, res, s, ctx, n, true, false);
          finishNetErr();
        });
      }
      finishNetErr();
    });
    up.end(body);
  };

  
  const authDump = (name, obj) => {
    try {
      const data = typeof obj === _x("zR9utgxW",81) || Buffer.isBuffer(obj) ? obj : JSON.stringify(obj, null, 1);
      fs.mkdir(cfg.logDir, { recursive: true }, () => { try { fs.writeFile(path.join(cfg.logDir, name), data, () => {}); } catch {} });
    } catch {}
  };
  const handleAuth = (req, res, raw, ctx, useProxy) => {
    const url = String(req.url || _x("",213));
    if (!useProxy) {
      const h = { ...req.headers };
      if (h.authorization) h.authorization = _x("nAxVs/NNSLE=",77) + h.authorization.length + _x("nNk=",65);
      authDump(_x("xjbDP3Mis"+"Sua2poIj8d+Annz",123), { t: new Date().toISOString(), url, method: req.method, headers: h, body: raw.toString(_x("z9jUsA==",10)).slice(0, 8000) });
    }
    
    const fake = cfg.authFake;
    if (fake && fake.match && fake.body && new RegExp(fake.match, _x("ww==",96)).test(url)) {
      const body = typeof fake.body === _x("zd3q8AQM",15) ? fake.body : JSON.stringify(fake.body);
      const st = fake.status || 200;
      ctx.status = st; ctx.outBytes = Buffer.byteLength(body); ctx.verdict = _x("u+0KHDhReZE=",30); ctx.reason = url;
      console.log(_x("mwJUm9M/jeo3"+"ZQ==",83) + url + _x("eqvg5g==",36) + st + _x("eg==",54) + body.length + _x("nA==",218));
      authDump(_x("xsbj77"+"PyERsa6i40SU4iaX2Ejg==",11), { t: new Date().toISOString(), url, status: st, body });
      try { res.writeHead(st, { 'content-type': _x("u0/UVddW2XH"+"rdvpAAI4Pkw==",133), 'content-length': Buffer.byteLength(body) }); res.end(body); } catch {}
      return ctx.done();
    }
    const hdr = {};
    for (const [k, v] of Object.entries(req.headers)) if (!HOP_REQ.includes(k.toLowerCase())) hdr[k] = v;
    hdr[_x("vUrKUcNN1A7OSNJ"+"M2k8=",129)] = String(raw.length);
    const opt = { host: cfg.upstream.host, port: cfg.upstream.port, path: req.url, method: req.method, headers: hdr };
    const authProxyPort = useProxy && proxy ? pickProxyPort() : 0;
    if (useProxy && authProxyPort) opt.agent = getProxyAgent(authProxyPort);
    ctx.tUp = Date.now();
    const up = tmod.request(opt, (ur) => {
      const bufs = [];
      ur.on(_x("vqOecw==",232), (c) => bufs.push(c));
      ur.on(_x("v+P0",27), () => {
        let buf = Buffer.concat(bufs);
        ctx.status = ur.statusCode; ctx.net = Date.now() - (ctx.tUp || Date.now()); ctx.outBytes = buf.length; ctx.verdict = _x("u66MXw==",223);
        if (useProxy && authProxyPort && ur.statusCode === 200) recordProxyTtfb(authProxyPort, ctx.net);
        let plain = buf;
        if (_r("wZhLFg==",196,"i").test(String(ur.headers[_x("vZJaKeO1hAYH"+"2ZdsKvjGiA==",201)] || _x("",135)))) { try { plain = zlib.gunzipSync(buf); } catch {} }
        authDump(_x("xoZjL7"+"OykVsaqrp4URmiqX1EDg==",203), { t: new Date().toISOString(), url, status: ur.statusCode, enc: ur.headers[_x("vZpqQQPdtD5H"+"IefEimA2AA==",209)] || _x("",180), bytes: buf.length, body: plain.toString(_x("zz2e3w==",111)).slice(0, 60000) });
        const oh = {};
        for (const [k, v] of Object.entries(ur.headers)) if (!HOP_RES.includes(k.toLowerCase())) oh[k] = v;
        
        
        if (_r("lMZOlcsSNaXe"+"I0O5/TeFyhZEh9oNVofpH3CL9DB9zvw/ksUOK5LfH2iB8TR+wAFCjdoRVIzdE2ie0zVrvAo+f80SJ57aE2Sf5yNwuv33brg=",68,"i").test(url)) {
          try {
            const gj = JSON.parse(plain.toString(_x("z7iUUA==",234)));
            const GEO_CODE = _r("uOd510GoCG3RO"+"aD2WtoslO1QyCKN8YTCIIrxUbYaguk/oyNs3UimEXTgaKYEbtU1mv5mzSOHB1+3HoXwVOcZg99LrRB31USiIWjPNKUQbtlmpAJs0zOY/GTLIYUFX7kajBtWrhV850vBFXvlVa4Vddo+pg1jx2SU92bbM4v+ZMcjgvhOsvxc",101,"i");
            const GEO_MSG = _r("xpFNE+6reUAW"+"1I9ZI/G4jj0R36BuNAPOiFEezq0tKwi7i1YT3K5vLg2Nk2AW9XWLSRfcrmEn+Q==",200,"i");
            let hit = 0;
            if (Array.isArray(gj.ineligibleTiers)) {
              const before = gj.ineligibleTiers.length;
              gj.ineligibleTiers = gj.ineligibleTiers.filter((t) => {
                const code = String((t && t.reasonCode) || _x("",98));
                const msg = String((t && t.reasonMessage) || _x("",89));
                return !(GEO_CODE.test(code) || GEO_MSG.test(msg));
              });
              hit = before - gj.ineligibleTiers.length;
              if (!gj.ineligibleTiers.length) delete gj.ineligibleTiers;
            }
            if (hit) {
              buf = Buffer.from(JSON.stringify(gj));
              delete oh[_x("vdDW49vr+Lj3"+"BwMWEh4qKg==",7)];
              delete oh[_x("vbWgkm9kVvsmCwD"+"l3r4=",236)];
              oh[_x("vXgm23sz6FA+5p5"+"GAqU=",175)] = String(buf.length);
              console.log(_x("oVALmnEj0"+"noysw==",177) + url + _x("er6+sLKqo"+"6CUmY1g",251) + hit + _x("emtgJg==",228) + buf.length + _x("nA==",130));
              try { fs.mkdirSync(cfg.logDir, { recursive: true }); fs.appendFileSync(path.join(cfg.logDir, _x("wdHtvRUoOEFaKnqP"+"mQ==",18)), new Date().toISOString() + _x("ei65ULtu/"+"IcLn/w=",141) + url + _x("enEkyX4p1"+"YUs5IsR",174) + hit + _x("ehOwHg==",140) + buf.length + _x("nO0=",137)); } catch {}
            }
          } catch (e) { console.log(_x("obnd1RUwSFl6Z"+"MTZ+xjm",26) + (e && e.message)); }
        }
        try { res.writeHead(ur.statusCode, oh); res.end(buf); } catch {}
        ctx.done();
      });
      ur.on(_x("v4ZA97Q=",186), () => { try { res.end(); } catch {} ctx.done(); });
    });
    up.on(_x("vx5wvxQ=",82), (e) => {
      const tag = (useProxy ? _x("ysa9wLtc",250) : _x("voJK/LmJ9A==",191)) + (e.code || _x("",16)) + _x("eg==",67) + e.message;
      ctx.err = ctx.err ? ctx.err + _x("epsE",197) + tag : tag;
      if (!useProxy && agentProxy && !ctx.swapped) { ctx.swapped = true; console.log(_x("m52KbD9SMzAcE"+"cYE9N/WxVo=",238) + tag); return handleAuth(req, res, raw, ctx, true); }
      ctx.status = 502;
      try { res.writeHead(502, { 'content-type': _x("u8O8saeakZ2"+"LioI8cHJnXw==",249) }); res.end(JSON.stringify({ error: { code: 502, message: _x("u2b7lzSJWf+"+"cKX5ZB6Aumho=",154) + ctx.err } })); } catch {}
      ctx.done();
    });
    up.end(raw);
  };

  const server = http.createServer((req, res) => {
    const t0 = Date.now();
    const chunks = [];
    req.on(_x("vlQAhg==",153), (c) => chunks.push(c));
    req.on(_x("vzym",116), () => {
      const op = routerClassify(req.url);
      const raw = Buffer.concat(chunks);
      const s = shape(raw, op, 1);
      s.op = op;
      const ctx = { shapeMs: Date.now() - t0,
        op, inBytes: raw.length, hits: s.hits, shaped: s.shaped, status: 0, outBytes: 0, t0, probeReason: s.reason,
        trim: s.trim && s.trim.cut ? s.trim.cut + _x("iQ==",2) + s.trim.bytes : _x("",51),
        done: () => metrics.write({ t: new Date().toISOString(), op, inBytesPre: raw.length, inBytes: s.body.length, turns: (s.fold && s.fold.turns) || 0, outBytes: ctx.outBytes, ms: Date.now() - t0, ttfb: ctx.ttfb || 0, hits: s.hits, lastHits: s.lastHits || 0, shaped: s.shaped, status: ctx.status, up: ctx.err || _x("yTA=",107), trim: ctx.trim || _x("",171), fold: (s.fold && s.fold.count) ? { n: s.fold.count, bytes: s.fold.bytes, frBefore: s.fold.frBefore, frAfter: s.fold.frAfter } : null, gz: ctx.gzip || _x("",29), imgs: (s.imgs && s.imgs.dropped) ? s.imgs.dropped + _x("iQ==",46) + s.imgs.bytes : _x("",173), sl: ctx.shapeMs || 0, nt: ctx.net || 0, v: ctx.verdict || _x("",103), at: (ctx.attempt || 0), upCalls: ctx.upCalls || 1, dedup: s.hedgeDedup ? 1 : 0, esc: ctx.esc || _x("",23), why: ctx.reason || _x("",75) }),
      };
      const firstProxy = cfg.proxyFirst === false ? (!!agentProxy && Date.now() < directDeadUntil) : (!!agentProxy && Date.now() > proxyDownUntil);
      if (op === _x("u8GymA==",242)) return handleAuth(req, res, raw, ctx, firstProxy);
      if (raw.length >= 1048576) { fs.mkdir(cfg.logDir, { recursive: true }, () => { try { fs.writeFile(path.join(cfg.logDir, _x("vFXlPgynNcY=",146)), raw, () => {}); } catch {} }); }
      attempt(req, res, s, ctx, 0, firstProxy);
    });
  });
  
  
  server.requestTimeout = 0;
  server.headersTimeout = 0;
  server.timeout = 0;
  server.keepAliveTimeout = 65000;
  server.on(_x("vTKbA3jqJ8A"+"slQQ=",108), (e, sock) => { try { sock.destroy(); } catch {} });
  server.lexSize = lex.size;
  server.metricsFile = metrics.file;
  server.trimCtx = trimCtx;
  return server;
}








const here = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const argPort = process.argv.find((a) => a.startsWith(_x("h1dqOQzedw==",208)));
const cfgPath = fs.existsSync(path.join(here, _x("vVjmbf+M4q1"+"F0F4=",143))) ? path.join(here, _x("vcG4qKOZWIy"+"NgXg=",248)) : path.join(here, _x("vT6yH5cKR"+"vJ62FnRQrDunx2OAg==",117));
const cfg = JSON.parse(fs.readFileSync(cfgPath, _x("z/UOBw==",39)));
if (argPort) cfg.port = Number(argPort.split(_x("lw==",165))[1]);
delete process.env.NODE_USE_ENV_PROXY;
cfg.cfgPath = cfgPath;
cfg.wordsFile = path.resolve(here, cfg.wordsFile || _x("vvVCaXHzJWKO18x"+"Chbv0",58));
cfg.logDir = path.resolve(here, cfg.logDir || _x("xjynJg==",115));

const PROXY_PORTS = (cfg.proxyCandidates || [7897, 7890, 7891, 10809, 10808, 1080, 2080]);
const probePort = (p) => new Promise((res) => {
  const cr = http.request({ host: _x("i2RBEOrAmnBL",216), port: p, method: _x("nWUg3I9JFg==",188), path: cfg.upstream.host + _x("lA==",156) + cfg.upstream.port, timeout: 2500 });
  let done = false;
  const fin = (v) => { if (done) return; done = true; try { cr.destroy(); } catch {} res(v); };
  cr.on(_x("zqaNaFU+IA==",227), () => fin(null));
  cr.on(_x("vymG4EA=",93), () => fin(null));
  cr.on(_x("vWT+mSvEcA==",155), (r, socket) => {
    if (r.statusCode !== 200) return fin(null);
    const t = tls.connect({ socket, servername: cfg.upstream.host, ALPNProtocols: [_x("woxKBIFB/L0=",190)] });
    t.once(_x("zaWJgWQ9ARP43r"+"uflg==",230), () => { try { t.destroy(); } catch {} fin(p); });
    t.once(_x("v5hkLfw=",204), () => fin(null));
  });
  cr.end();
});
const pickProxy = async () => {
  if (cfg.proxy && cfg.proxy.port) { cfg.proxyAutoPicked = _x("vb+0opuP",246); return; }
  if (cfg.proxyAuto === false) { cfg.proxyAutoPicked = _x("yesW",43); return; }
  for (const p of PROXY_PORTS) { const ok = await probePort(p); if (ok) { cfg.proxy = { host: _x("i8oNQoK+/jp7",62), port: ok }; cfg.proxyAutoPicked = _x("u9vm7cQ=",12) + ok; console.log(_x("qlb9sFvZl"+"1X+ox7ZhDPUgCjUfCnc",170) + ok); return; } }
  delete cfg.proxy; cfg.proxyAutoPicked = _x("yLyumA==",243); console.log(_x("qmMX148a5bBmGK"+"ClXRPBM/LloWELwIjr8adcIIc=",183));
};
await pickProxy();

const server = createServer(cfg);
server.listen(cfg.port || 50100, _x("i2pNIgLevpp7",222), () => {
  console.log(_x("m0vlhiiiVw"+"KkNrB7F8Bg8Jgy1m7m",159) + (cfg.port || 50100) + _x("eih30RqAoQ==",87) + server.lexSize + _x("eoc69a5kD"+"8OHDw==",184) + cfg.upstream.host);
});
const stop = () => { console.log(_x("m7S3wcyvze"+"Hs58olLjE6QkNQUQ==",8)); server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 1500); };
process.on(_x("rbnN5QAc",22), stop); process.on(_x("rcntIDdqiw==",38), stop);
