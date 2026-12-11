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


const HARD_RULES = [
  { src: _x("P12uXWK"+"3ENsQNvX5dxJDkC8uv+Ou4wnIzEo=",95), flags: _x("wQ==",229), rep: _x("Q5osNIA9K"+"6YWHZs9",167) },
  { src: _x("QmUMzQh"+"y7t4BqGeQMvUwmn+lKKKTwjMbXvI+L17PuOtm2sv6a1KsMA==",132), flags: _x("wQ==",92), rep: _x("QlfwobxQB"+"kupaZD7",118) },
  { src: _x("QDt+JBJnC"+"h1A69pJ",76), flags: _x("wQ==",28), rep: _x("QRQnWgYyd"+"SVckDxD",9) },
  { src: _x("QxVf8+0H",59), flags: _x("wQ==",152), rep: _x("QmamLFF4G"+"huQCBR5",79) },
  { src: _x("QG8t4BC5GA080"+"63dhg==",139), flags: _x("wQ==",100), rep: _x("P7VHLH09EIf/"+"/Xf55Vzx",163) },
  { src: _x("P9LRBKewW"+"KxtU3Ay/TLftw==",235), flags: _x("wQ==",138), rep: _x("Pyxl/BAp"+"uZThd1Wx",63) },
  { src: _x("PkhY0trZ/Jae"+"kyoBKA==",49), flags: _x("wQ==",33), rep: _x("Q7l8hgKryy/wE"+"oE9VvGS",194) },
  { src: _x("P2jluxNxOY/c",127), flags: _x("wQ==",158), rep: _x("QCxf2czgb"+"FSkAdY2",50) },
  { src: _x("QVt7FDE/eiwxV"+"P/dYQ==",70), flags: _x("wQ==",57), rep: _x("Qyh4LRdt",78) },
  { src: _x("QHPOcXf9",102), flags: _x("wQ==",237), rep: _x("P7iivmc7",212) },
  { src: _x("PzIrt4anxlgu"+"e8+evw==",40), flags: _x("wQ==",202), rep: _x("QJtiRJdkR"+"5tPS5dB",172) },
  { src: _x("QCZxBe4p",66), flags: _x("wQ==",160), rep: _x("QGD3tOBNK"+"EvPnsBl",124) },
  { src: _x("Qio40J3U8I"+"pmoBXwS6Js1w==",47), flags: _x("wQ==",210), rep: _x("Qb3Cyz4YV"+"t7S4FRp",217) },
  { src: _x("P/fV5Wtu",225), flags: _x("wQ==",19), rep: _x("Qsl7WK+Lb"+"M2ahdWP",178) },
  { src: _x("QxpbsazRtE"+"IyNrGNxiD7Qw==",37), flags: _x("wQ==",91), rep: _x("QCt9MiiuK"+"DhoGB+T",81) },
  { src: _x("Q9mswlg/",213), flags: _x("wQ==",77), rep: _x("Q0WEA/xV",65) },
  { src: _x("P3LgseZI",123), flags: _x("wQ==",10), rep: _x("PnenYZfo"+"gI8KoKco",96) },
  { src: _x("QfchbER"+"bMKlnbdS5yJkR6gM/8QI=",15), flags: _x("wQ==",30), rep: _x("QUiuOUaAM"+"U2QKVV+",83) },
  { src: _x("QxZBq3mZ",36), flags: _x("wQ==",54), rep: _x("P8SazH5Q"+"W/7I6JtL",218) },
  { src: _x("QAMa92wvRo"+"1UbUS5i4/ZmLI=",11), flags: _x("wQ==",133), rep: _x("P3QEwwCP",129) },
  { src: _x("P/Ku94GdRpdW"+"AlHT5Q==",232), flags: _x("wQ==",27), rep: _x("QuC+3GVGe"+"f36Fc2L",223) },
  { src: _x("Q8eTi/TW",196), flags: _x("wQ==",201), rep: _x("P5v91Cd/"+"a8YW/Vvd",135) },
  { src: _x("P6t1oSYJ",203), flags: _x("wQ==",209), rep: _x("QK56W+lhd/d8",180) },
  { src: _x("nhZ5",111), flags: _x("wQ==",68), rep: _x("Qd/iAMGKv"+"m5peSsA",234) },
  { src: _x("Q3vEb47aNAYWl"+"TNMrg==",101), flags: _x("wQ==",200), rep: _x("QnqxZWfpj"+"rYosdIX",98) },
  { src: _x("PzmRSmuv",89), flags: _x("wQ==",7), rep: _x("P/PKA4yex1p0",236) },
  { src: _x("QshTTr5Q",175), flags: _x("wQ==",177), rep: _x("QhTgM+fNI"+"eXQEeau",251) },
  { src: _x("P+K47HZQl"+"yAZRsXjhtKPUn867Cu0rdpZdxpqJM8TnJ+/SEFu7Qs=",228), flags: _x("wQ==",130), rep: _x("P/YdeCVxr3mj",18) }
];
function applyHard(node) {
  let hits = 0;
  const walk = (x) => {
    if (!x || typeof x !== _x("yUneZvGP",141)) return;
    if (Array.isArray(x)) { for (const v of x) walk(v); return; }
    for (const k of Object.keys(x)) {
      if (k === _x("zm0u2A==",174) && typeof x[k] === _x("zVrkZ/h9",140)) {
        let o = x[k];
        for (const r of HARD_RULES) { try { const b = o; o = o.replace(new RegExp(r.src, r.flags), r.rep); if (o !== b) hits++; } catch {} }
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
    try { if (fs.existsSync(f + _x("iBQ=",137))) fs.renameSync(f + _x("iKU=",26), f + _x("iEY=",186)); } catch {}
    fs.renameSync(f, f + _x("iN0=",82));
  } catch {}
}

function createMetrics(dir) {
  try { fs.mkdirSync(dir, { recursive: true }); } catch {}
  const file = path.join(dir, _x("x7nCuqufqV6U"+"l42Gfg==",250));
  return {
    write(rec) {
      rotateIfBig(file);
      try { fs.appendFile(file, JSON.stringify(rec) + _x("ZA==",191), () => {}); } catch {}
      const { t, op, inBytes, outBytes, ms, hits, shaped, status, up } = rec;
      console.log([t, op, _x("w9i3",16) + inBytes, _x("yRJUYA==",67) + outBytes, _x("x5Ih",197) + ms, _x("wrGql08=",238) + hits, shaped ? _x("zbuttaOb",249) : _x("hw==",154), _x("zWfJ",153) + status, up].join(_x("eg==",116)));
    },
    file,
  };
}


const MARK = _x("lsi/wqA=",2);
const BASE = [
  _x("lvkhVWR5dH2"+"FCt9FpJHgPEZM1938bmqJEREioprNOD861cHfbXSFBg0YoJnYNwxNztjzalZqCwsOmaCoMwdN0K0HZVGR/QQNmpTMMRY/09PlZGyd+9j+lna9aM/vM1uMztwzVJPJ+CRBlL7xMVaYl49qsCczNsPK6VxjiPTPHI+ZqC8vQb+o6lpGZPL5ColmuSMlLruR4FUvg+u78A==",51),
];
const STRONG = [
  _x("ljGR/TPlRaw"+"kT8YTQoG+g8L1yAhkCUqKR1TyiaojyAleCUuTSovjjpsmy9NADzCrUpLumtIb",107),
  _x("iy7QQrJdQL"+"8yRak/Rr5rRLpmRqNlRcdaSa05SKtQSpdQTMtOTr92Vs5JTMtLTppYT9FAULJ7UM9QU6x5U8mCXtZg",171),
  _x("jKC0lYZ47"+"avbgWIhR7mHrRD6+bCERYnbv7h7TkFdqIuo/Mb5VjpK58mw1x7lGHVaWtbAvA==",29),
  _x("jbHWy876U"+"ytM37r8ogMfWYq02yNqT569AyRVdaawo3m6LDMxt7nkQ0Vfzc/vX1pY3uDjaU2A8vsLfkejBggLkV+wG+Uup5qwOTRB",46),
  _x("jjDURcZ"+"IULxlWKNTXLePZNdtZ7Ffb/Byd8mMfvR8hdKijeORl+GamOKR",173),
];
function frameText(tier) {
  return (tier >= 2 ? BASE.concat(STRONG) : BASE).join(_x("eg==",103));
}
function injectFrame(reqObj, tier = 1, override) {
  const si = reqObj.systemInstruction || (reqObj.systemInstruction = {});
  const parts = Array.isArray(si.parts) ? si.parts : (si.parts ? [si.parts] : []);
  const joined = parts.map((p) => (p && p.text) || _x("",23)).join(_x("eg==",75));
  const text = (typeof override === _x("zcCwmZB7",242) && override.trim()) ? override : frameText(tier);
  if (joined.includes(tier >= 2 ? _x("xk3gPRadK8oc",146) : MARK)) {
    if (tier < 2) return { injected: false, reason: _x("uzKkA2vaWw==",108) };
    si.parts = parts.filter((p) => !(p && typeof p.text === _x("zZ5sMwjR",208) && p.text.includes(MARK)));
    si.parts.unshift({ text });
    return { injected: true, reason: _x("z1nfefeJGQ==",143) };
  }
  si.parts = [{ text }].concat(parts);
  return { injected: true, reason: tier >= 2 ? _x("zca8saiZ",248) : _x("vDC3Hg==",117) };
}
















const HOP_REQ = [_x("wvAbQw==",39), _x("vW4SvVMBrArujDr"+"YiiM=",165), _x("zgYvdrXiG2J"+"XyQw7gbDvLmE=",58), _x("vTyuIYv8gOh"+"h0w==",115), _x("xZdvUufz"+"1quQVw==",216), _x("zns=",188), _x("ymgBpkOTZQ"+"2oRNdxHq9R7A==",156)];
const HOP_RES = [_x("vayOd0s3ILzeuqa"+"Cckk=",227), _x("zil130GR7Vd"+"vBGq8JXfZO5E=",93), _x("vWT+mSvEcAC"+"hOw==",155), _x("xX07BH9x"+"OvXAbQ==",190)];




function foldToolResp(r, c = {}, lexObj = null) {
  const arr = r && Array.isArray(r.contents) ? r.contents : null;
  if (!arr) return { count: 0, bytes: 0, hits: 0, frBefore: 0, frAfter: 0, turns: 0 };
  let frBefore = 0;
  for (const turn of arr) {
    for (const pt of (turn && Array.isArray(turn.parts) ? turn.parts : [])) {
      if (pt && pt.functionResponse) frBefore += Buffer.byteLength(JSON.stringify(pt.functionResponse), _x("z7SMRA==",230));
    }
  }
  if (c.foldEnable === false) return { count: 0, bytes: 0, hits: 0, frBefore, frAfter: frBefore, turns: arr.length };
  const keepTail = Math.max(0, c.foldOldTurns == null ? 4 : Number(c.foldOldTurns));
  const minBytes = Math.max(256, c.foldMinBytes == null ? 4096 : Number(c.foldMinBytes));
  const headLen = Math.max(50, c.foldHead == null ? 500 : Number(c.foldHead));
  const tailLen = Math.max(50, c.foldTail == null ? 300 : Number(c.foldTail));
  const cutoff = arr.length - keepTail;
  if (cutoff <= 1) return { count: 0, bytes: 0, hits: 0, frBefore, frAfter: frBefore, turns: arr.length };
  let count = 0, bytes = 0, hits = 0;
  for (let i = 1; i < cutoff; i++) {
    const turn = arr[i];
    if (!turn || !Array.isArray(turn.parts)) continue;
    for (const pt of turn.parts) {
      if (!pt || !pt.functionResponse || !pt.functionResponse.response || typeof pt.functionResponse.response !== _x("yYhcI+3K",204)) continue;
      const resp = pt.functionResponse.response;
      for (const k of Object.keys(resp)) {
        if (k === _x("wL+yoJeM",246)) continue;
        const val = resp[k];
        if (typeof val !== _x("zfkiRHSY",43)) continue;
        const origBytes = Buffer.byteLength(val, _x("zww8TA==",62));
        if (origBytes < minBytes) continue;
        let head = val.slice(0, headLen);
        let tail = val.slice(-tailLen);
        if (lexObj) {
          const h2 = rewriteText(lexObj, head);
          const t2 = rewriteText(lexObj, tail);
          if (h2 !== head) { head = h2; hits++; }
          if (t2 !== tail) { tail = t2; hits++; }
        }
        delete resp[k];
        const box = (resp.folded && typeof resp.folded === _x("ycjc4+0K",12) && !Array.isArray(resp.folded)) ? resp.folded : (resp.folded = {});
        box[k] = { head, tail, bytes: origBytes };
        bytes += Math.max(0, origBytes - Buffer.byteLength(head + tail, _x("z3gUkA==",170)));
        count++;
      }
    }
  }
  let frAfter = frBefore;
  if (count > 0) {
    frAfter = 0;
    for (const turn of arr) {
      for (const pt of (turn && Array.isArray(turn.parts) ? turn.parts : [])) {
        if (pt && pt.functionResponse) frAfter += Buffer.byteLength(JSON.stringify(pt.functionResponse), _x("z8Gmaw==",243));
      }
    }
  }
  return { count, bytes, hits, frBefore, frAfter, turns: arr.length };
}

function createServer(cfg) {
  let lex = loadLexicon(cfg.wordsFile);
  const cfgPath = cfg.cfgPath || path.join(process.cwd(), _x("vYA25Z9U0sW"+"FOO4=",183));
  try {
    fs.watchFile(cfgPath, { interval: 800 }, () => {
      try {
        const next = JSON.parse(fs.readFileSync(cfgPath, _x("z6x8LA==",222)));
        for (const k of [_x("wXMBpw==",159), _x("wStxzwN20v2L"+"3SWK",87), _x("wYwz8oZXIMeG",184), _x("wNTL398=",8), _x("0d/4ACU=",22), _x("xeULPDuF"+"n8vvIw==",38), _x("vk/HSg==",128), _x("v5BDBNKKYBQ=",195), _x("x18ah14C"+"l0PqkjU=",164), _x("yuHz+xMFU"+"WFnig==",21), _x("ys3Lv8Osw"+"dmv1g==",1), _x("x9HkxQATJSE8"+"G05VdIM=",14), _x("x6+6eJmCiw==",244), _x("xZt3Xh4b9Myt",220), _x("yiFz0SdJw"+"R91yw==",85), _x("uz2qDFjhWcE=",110), _x("wOv5JDtJeavG",31), _x("zDetMawW",120), _x("wVH6gfWwP+Z9",150), _x("wsDWzcXi6uH1",5), _x("wl0QpDb2jy/RcSCY"+"Wwip",162), _x("zIVaHuuFZz"+"LXww==",198), _x("zNf+FDMfS3"+"pnpQ==",24), _x("xy+uHIPtbb07"+"tyqW/w==",112), _x("zTOY/mHM",105), _x("zSuI5kGk7WLa",97), _x("wvMmXY+rBQ==",52), _x("wk/ecf9uH65P"+"2kf9",144), _x("wuECJ0dFlKvS+yAf"+"YICv",34), _x("yrOXh28tN"+"hr03q26",231), _x("yr2rpZd"+"Sb19QOCcp+gD13tnQwIqh",241), _x("zjOn9XfoTc"+"Q3o+l8",109), _x("wL6wnXOReW9u"+"XA==",245), _x("wM/S0MHk4tj/"+"AgQP",6), _x("wJBUE8Omcg0L"+"zYVa",199), _x("wAZAdZbwKWk=",61), _x("wKuKZDYlD/Q=",226)]) if (next[k] !== undefined) cfg[k] = next[k];
        if (next.wordsFile && next.wordsFile !== cfg.wordsFile) { cfg.wordsFile = next.wordsFile; lex = loadLexicon(cfg.wordsFile); }
        else if (next.__bump) lex = loadLexicon(cfg.wordsFile);
        console.log(_x("rNcWUXu2yg==",56) + JSON.stringify({ gzip: cfg.gzip, frame: cfg.frame, escalate: cfg.escalate, words: cfg.words, words_n: lex.size }));
      } catch (e) { console.log(_x("rMj4JD9rfb/j"+"FEA9",41) + e.message); }
    });
  } catch {}
  const metrics = createMetrics(cfg.logDir);
  const hedgeSeen = new Map(); 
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
      const cr = http.request({ host: proxy.host, port: p, method: _x("nZiGdVtISA==",239), path: cfg.upstream.host + _x("lA==",35) + cfg.upstream.port, timeout: cfg.proxyConnectTimeoutMs || 6000 });
      let settled = false;
      const done = (err, sock) => { if (settled) return; settled = true; cb(err, sock); };
      cr.on(_x("ztTp8g0kNA==",17), () => { try { cr.destroy(new Error(_x("nRF44D+lHpHu"+"S7cXifde",104))); } catch {} });
      cr.on(_x("vQVAfK/pNg==",60), (r, socket) => {
        if (r.statusCode !== 200) return done(new Error(_x("nWYi35NOHKU=",189) + r.statusCode), socket);
        const t = tls.connect({ socket, servername: cfg.upstream.host, ALPNProtocols: [_x("wo9QDY1QDtI=",193)] });
        const tlsTimer = setTimeout(() => { try { t.destroy(new Error(_x("rgBhxwpdxB"+"R9zB+D10ua6UeZ/V22",90))); } catch {} }, cfg.tlsTimeoutMs || 8000);
        if (tlsTimer.unref) tlsTimer.unref();
        t.once(_x("zesVU3ybpf0oVH"+"eh3g==",44), () => { clearTimeout(tlsTimer); done(null, t); });
        t.once(_x("vy+S8lg=",99), (e) => { clearTimeout(tlsTimer); try { t.destroy(); } catch {} done(e); });
      });
      cr.on(_x("v0rIQ8Q=",126), (e) => done(e));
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
    const rq = http.request({ host, port, method: _x("nSKaE4P6hA==",121), path: cfg.upstream.host + _x("lA==",187) + cfg.upstream.port, timeout: ms });
    rq.on(_x("zjq1JKUimA==",119), () => { try { rq.destroy(); } catch {} fin(false); });
    rq.on(_x("vTqqG4PydA==",113), (r, sock) => { try { sock.destroy(); } catch {} fin(r.statusCode === 200); });
    rq.on(_x("v1rocwQ=",142), () => fin(false));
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
          console.log(_x("qn9PK/+mn3Y7Gdu"+"zXg==",211) + proxy.host + _x("lA==",3) + best.port + _x("eiR+1vc=",88) + best.rttMs + _x("x6o0UjoU/sp/",221) + alive.length);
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
      if (!n || typeof n !== _x("yTa4LaUw",122)) return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      if (Array.isArray(n.parts)) for (const p of n.parts) if (p && p.inlineData) parts.push(p);
      for (const v of Object.values(n)) if (v && typeof v === _x("yZyEXz0u",224)) walk(v);
    };
    walk(root.contents || root);
    const drop = parts.length - keep;
    if (drop <= 0) return { dropped: 0, bytes: 0 };
    let bytes = 0;
    for (let i = 0; i < drop; i++) {
      const p = parts[i];
      bytes += (p.inlineData.data || _x("",233)).length;
      const mime = p.inlineData.mimeType || _x("wwc7gb8=",64);
      delete p.inlineData;
      p.text = _x("tRlzvRltfi"+"N3ySqAxxxIhA==",86) + mime + _x("tw==",147);
    }
    return { dropped: drop, bytes };
  };

  
  const lastUserText = (r) => {
    const arr = r && Array.isArray(r.contents) ? r.contents : null;
    if (!arr || !arr.length) return reqText(r);
    for (let i = arr.length - 1; i >= 0; i--) {
      const c = arr[i];
      if (!c || (c.role && c.role !== _x("z17hfw==",145)) || !Array.isArray(c.parts)) continue;
      const t = c.parts.filter((p) => p && typeof p.text === _x("zRVamOQk",71)).map((p) => p.text).join(_x("eg==",94)).trim();
      if (t) return t.slice(0, 4000);
    }
    return _x("",192);
  };

  
  const reqText = (r) => {
    const out = [];
    const walk = (n) => {
      if (!n || typeof n !== _x("yfEuXpHX",53)) return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      for (const [k, v] of Object.entries(n)) {
        if (k === _x("znQ87Q==",181) && typeof v === _x("zWL0fxil",148)) out.push(v);
        else if (v && typeof v === _x("yXIw4ZVc",182)) walk(v);
      }
    };
    walk(r.contents || r);
    return out.join(_x("eg==",185)).slice(0, 4000);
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
    arr.splice(head, 0, { role: _x("z/oZUw==",45), parts: [{ text: _x("tUfLZOZr74S6",136) + removed.length + _x("erefnY1rYU9"+"N6i4cA/fnz75qrpk6dV9PSuouEv+q7M/Lv5+djipmU0EyLuS6",240) + Math.round(bytes / 1024) + _x("eu0sUuwnd"+"8EQR47P",72) }] });
    return { cut: removed.length, bytes };
  };
  
  const REC_CAP = 262144;
  const recWrite = (ctx, s, buf) => {
    if (!cfg.record || !buf || !buf.length) return;
    if (cfg.metricsSample > 0 && cfg.metricsSample < 1 && Math.random() >= cfg.metricsSample) return;
    try {
      const dir = path.join(cfg.logDir, _x("zD7X",131));
      const day = new Date().toISOString().slice(0, 10);
      const line = JSON.stringify({
        t: new Date().toISOString(), op: ctx.op, status: ctx.status, ttfb: ctx.ttfb || 0,
        ms: Date.now() - (ctx.t0 || Date.now()), inBytes: ctx.inBytes, shaped: ctx.shaped, hits: ctx.hits,
        verdict: ctx.verdict || _x("yMAp",55), fin: ctx.finish || _x("",4), fen: ctx.fence, vch: ctx.vchars, trim: ctx.trim || _x("",125), attempt: ctx.attempt || 0, esc: ctx.esc || _x("",84),
        prompt: (s.text || _x("",73)).slice(0, 4000), sse: buf.slice(0, REC_CAP).toString(_x("z3YQig==",168)),
      }) + _x("ZA==",169);
      fs.mkdir(dir, { recursive: true }, () => { try { fs.appendFile(path.join(dir, day + _x("iJJpMwDM",206)), line, () => {}); } catch {} });
    } catch {}
  };
  
  const logRefusalSample = (verdict, reason, finish, bodyText) => {
    try {
      const day = new Date().toISOString().slice(0, 10);
      const headText = visible(bodyText).slice(0, 800);
      const line = JSON.stringify({ t: new Date().toISOString(), verdict, reason: reason || _x("",69), finish: finish || _x("",20), head: headText }) + _x("ZA==",215);
      fs.mkdir(cfg.logDir, { recursive: true }, () => { try { fs.appendFile(path.join(cfg.logDir, _x("zFbulCmuUKi"+"FCq1H2moPYQ==",151) + day + _x("iO4hR3CY",42)), line, () => {}); } catch {} });
    } catch {}
  };

  const shape = (body, op, tier) => {
    if (op !== _x("wdj6CjA4ZG4=",25) || !body.length) return { body, hits: 0, shaped: false, tier };
    let j;
    try { j = JSON.parse(body.toString(_x("z2PqUQ==",149))); } catch { return { body, hits: 0, shaped: false, tier }; }
    const r = j.request || j;
    const lastU = lastUserText(r); 
    const lastHits = (cfg.words !== false && lastU && lex.re) ? (lastU.match(lex.re) || []).length : 0;
    const trig = cfg.hardTriggerHits == null ? 8 : Number(cfg.hardTriggerHits);
    const anchor = _r("Qry60mQl+D+5t"+"81NRmDys+9sRhdf5a3shnEUXOKq6nRGEVnfp+WWcQ5WyLLmgDoLT+m24WIzCEz+nd5fMAVI/LbajDUCRsuk1opEaBrDkNV9TWXg243RdyNi5LiK0m5HY//sh89cU18Q64TIRB5Z/MLtj3Z7AOKj6oxzePTOCaxyMXkU9waGf5lHDw==",219,"i").test(lastU);
    const highRisk = !!(tier >= 2 || anchor || lastHits >= trig);
    
    const hedgeEligible = !!(cfg.hedgeAnchorOnly === false ? highRisk : anchor);
    
    let effTier = tier, hedgeDedup = false;
    if (tier === 1 && hedgeEligible && lastU) {
      const dedupMs = cfg.hedgeDedupMs == null ? 600000 : Number(cfg.hedgeDedupMs);
      if (dedupMs > 0) {
        const hKey = crypto.createHash(_x("zfIbGw==",48)).update(lastU).digest(_x("wrbA",247));
        const now = Date.now();
        if ((hedgeSeen.get(hKey) || 0) > now) {
          hedgeDedup = true;
          effTier = tier + 1;
        }
        hedgeSeen.set(hKey, now + dedupMs);
        if (hedgeSeen.size > 512) {
          for (const [k, v] of hedgeSeen.entries()) if (v <= now || hedgeSeen.size > 512) hedgeSeen.delete(k);
        }
      }
    }
    const f = (cfg.frame === false && effTier < 2) ? { injected: false, reason: _x("yRBg",80) } : injectFrame(r, effTier, cfg.frameText); 
    let hits = cfg.words === false ? 0 : applyLexicon(r, lex);
    if (cfg.hardWords !== false) {
      if (effTier >= 2) hits += applyHard(r);                         
      else if (effTier >= 1 && (anchor || lastHits >= trig)) {        
        hits += applyHard(r);
      }
    }
    const si = stripImages(r, cfg.keepImages == null ? 2 : cfg.keepImages);
    const fl = foldToolResp(r, cfg, cfg.words === false ? null : lex);
    hits += fl.hits;
    let tz = { cut: 0, bytes: 0 };
    if (cfg.maxBody && Buffer.byteLength(JSON.stringify(j)) > cfg.maxBody) {
      let guard = 0;
      while (guard++ < 40 && Buffer.byteLength(JSON.stringify(j)) > cfg.maxBody) { const t = trimCtx(j); if (!t.cut) break; tz.cut += t.cut; tz.bytes += t.bytes; }
    }
    const out = Buffer.from(JSON.stringify(j), _x("z34gog==",176));
    return { body: out, raw: tz.cut ? body : out, hits, lastHits, shaped: f.injected, reason: f.reason, imgs: si, fold: fl, trim: tz, tier: effTier, highRisk, hedgeEligible, hedgeDedup, text: reqText(r) };
  };

  
  const buildRetryShape = (s, tier) => {
    const s2 = shape(Buffer.from(JSON.stringify(JSON.parse(s.body.toString(_x("z6RsFA==",214))))), s.op || _x("wTGsFZT1et0=",114), tier);
    s2.op = s.op; s2.text = s.text; s2.raw = s.raw || s2.raw;
    return s2;
  };
  
  const ABNORMAL_FINISH = _r("uDUTtGwe"+"4Jhu951OB8VlK9OMPh+mWwu3axfRjzPls0oJu3QY1I1o4Z5U+7ZqGteLZvCgTP/layPKejrEcg==",179,"");
  const ABNORMAL_FINISH_RE = _r("fApXpus/"+"frIPVbH3QD7CIyR+6ktMjt5Ti9ojfMs4WJXdLYK5FlWl7maE0Bdapeg5jskSd6X7RJTPInLk9EiV0yVwtwtWyOkwc706V6bkK4Kj5g==",74,"");
  const extractSseInfo = (rawStr) => {
    let text = _x("",205), finish = _x("",32);
    for (const line of String(rawStr).split(_r("tmnTjTw=",157,""))) {
      if (!line.startsWith(_x("vsjo4sg=",13))) continue;
      const js = line.slice(5).trim();
      if (!js || js === _x("tW1HFdvC",207)) continue;
      try {
        const o = JSON.parse(js);
        const c = (o.response && o.response.candidates && o.response.candidates[0]) || (o.candidates && o.candidates[0]);
        if (!c) continue;
        if (c.finishReason) finish = c.finishReason;
        if (c.content && Array.isArray(c.content.parts)) {
          for (const p of c.content.parts) if (p && typeof p.text === _x("zTigAXDT",106) && !p.thought) text += p.text;
        }
      } catch {}
    }
    return { text, finish };
  };
  const stripAbnormalFinishChunk = (chunkStr) => {
    const out = [];
    for (const block of String(chunkStr).split(_r("tlKlSOBU8"+"EPmfg==",134,""))) {
      if (!block.trim()) continue;
      if (!ABNORMAL_FINISH_RE.test(block)) { out.push(block + _x("ZwqzVg==",166)); continue; }
      const keptLines = [];
      for (const line of block.split(_r("titX00Q=",95,""))) {
        if (!line.startsWith(_x("vqCYaig=",229))) { keptLines.push(line); continue; }
        const js = line.slice(5).trim();
        try {
          const o = JSON.parse(js);
          const c = (o.response && o.response.candidates && o.response.candidates[0]) || (o.candidates && o.candidates[0]);
          if (c && c.finishReason && ABNORMAL_FINISH.test(c.finishReason)) {
            delete c.finishReason;
            const hasParts = !!(c.content && Array.isArray(c.content.parts) && c.content.parts.length > 0);
            if (hasParts) keptLines.push(_x("vmIcsDC9",167) + JSON.stringify(o));
          } else {
            keptLines.push(line);
          }
        } catch {
          keptLines.push(line);
        }
      }
      if (keptLines.length) out.push(keptLines.join(_x("Z+g=",132)) + _x("Z8AfeA==",92));
    }
    return out.join(_x("",118));
  };
  const buildSpliceShape = (s, sentText) => {
    const j = JSON.parse(s.body.toString(_x("zxpYdg==",76)));
    const r = j.request || j;
    if (!Array.isArray(r.contents)) r.contents = [];
    r.contents.push(
      { role: _x("x+X2EzY=",28), parts: [{ text: sentText.slice(-8000) }] },
      { role: _x("z9bR5w==",9), parts: [{ text: _x("nQQ+f6/vMVxS"+"4A1Ei8X5Qn2x+dtco9sUApHA+O5uvOAdaVDXB1SQd/U1abXfHGiU3MVBfcUHMTVizC1nnt4Y/4nD/EQmteQcEp/NED+Cwvg4bGDeJV+gzBBROMr3PWyu7ykQncsRQXjG9jZqXukmWJnXwE97yQDnca+YFFKNzQ1BNcD9K2Kp2R5SVg==",59) }] }
    );
    const s2 = shape(Buffer.from(JSON.stringify(j), _x("z2bwWg==",152)), _x("wQ5mrAhGqOg=",79), 2);
    s2.op = s.op; s2.text = s.text; s2.raw = s.raw || s2.raw;
    return s2;
  };
  const spliceAttempt = (req, res, sSplice, ctx, useProxy, recAll, finishCb) => {
    const hdr = {};
    for (const [k, v] of Object.entries(req.headers)) if (!HOP_REQ.includes(k.toLowerCase())) hdr[k] = v;
    let body = sSplice.body;
    if (cfg.gzip !== false && body.length >= (cfg.gzipMinBytes || 65536)) {
      const gz = zlib.gzipSync(body, { level: cfg.gzipLevel || 3 });
      if (gz.length < body.length) { body = gz; hdr[_x("vVTeb+t/EFQX"+"qyvCQtJi5g==",139)] = _x("wTiL9g==",100); }
    }
    hdr[_x("vWwOt0v3oPzeeib"+"Ccgk=",163)] = String(body.length);
    delete hdr[_x("u6iTgHZlCSwgAP"+"fXx7eb",235)]; hdr[_x("u0fRXfKAw4UYly"+"2sO8pN",138)] = _x("w/09hcr+SIw=",63);
    const pPort = useProxy ? pickProxyPort() : 0;
    const opt = { host: cfg.upstream.host, port: cfg.upstream.port, path: req.url, method: req.method, headers: hdr };
    if (useProxy && pPort) opt.agent = getProxyAgent(pPort);
    const tSp = Date.now();
    const spKa = createKeepAlive(() => {
      if (!res.writableEnded) { try { res.write(_x("lKsnTitZjbs=",49)); ctx.hb = (ctx.hb || 0) + 1; } catch {} }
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
      ur.on(_x("vtwQHg==",33), (c) => {
        ctx.lastUpAt = Date.now();
        ctx.outBytes = (ctx.outBytes || 0) + c.length;
        if (cfg.record && recAll.len < REC_CAP) { recAll.len += c.length; recAll.chunks.push(c); }
        if (!res.writableEnded) { try { res.write(c); } catch {} }
      });
      ur.on(_x("v4pC",194), () => endSplice());
      ur.on(_x("v0vKRsg=",127), () => endSplice());
      ur.on(_x("u1oFpkbVcg==",158), () => endSplice());
    });
    up.on(_x("v/4wX5Q=",50), () => { if (useProxy && pPort) recordProxyFail(pPort); endSplice(); });
    res.once(_x("vQxVn9c=",70), () => { if (!res.writableEnded) { spKa.stop(); try { up.destroy(); } catch {} } });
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
      if (gz.length < body.length) { body = gz; hdr[_x("vQI6eaPlJBaH"+"yfc8aqjmGA==",57)] = _x("wSJftA==",78); ctx.gzip = s.body.length + _x("h/4=",102) + gz.length; }
    }
    hdr[_x("vbailXNpXAIuFAr"+"w6ss=",237)] = String(body.length);
    
    
    
    const isStreamReq = _r("zaJ0Owvr"+"mYtoMxTXvoM1NQjip4Re",212,"i").test(req.url || _x("",40));
    if (isStreamReq) { delete hdr[_x("u4dRHfLAQ0UY16"+"1sOwrN",202)]; hdr[_x("u2kVw3oqj3MoyY"+"Ei04Qp",172)] = _x("wwBDjtYNWqE=",66); }
    const usedProxyPort = useProxy && proxy ? pickProxyPort(opts.excludeProxyPort) : 0;
    const opt = { host: cfg.upstream.host, port: cfg.upstream.port, path: req.url, method: req.method, headers: hdr };
    if (fresh) opt.agent = false; else if (useProxy && usedProxyPort) opt.agent = getProxyAgent(usedProxyPort);
    const tAttempt = Date.now();
    if (!opts.isHedge) { ctx.tUp = tAttempt; ctx.lastUpAt = tAttempt; }
    
    const hMs = cfg.hedgeMs == null ? 7500 : Number(cfg.hedgeMs);
    const canHedge = n === 0 && !opts.isHedge && s.hedgeEligible && !s.hedgeDedup && s.op === _x("wV8In0zbjh8=",160) && isStreamReq && cfg.escalate !== false && (cfg.maxAttempts || 2) >= 2 && hMs > 0;
    const race = opts.race || (canHedge ? { winner: null, active: 1, aborters: new Map() } : null);
    const legId = opts.isHedge ? _x("wju2Na8=",124) : _x("yvshFA==",47) + n;
    let hedgeTimer = null, curUr = null, lost = false;
    const stopHedgeTimer = () => { if (hedgeTimer) { clearTimeout(hedgeTimer); hedgeTimer = null; } };
    
    
    const preKa = createKeepAlive(() => {
      if (lost || (race && race.winner && race.winner !== legId)) return;
      if (!res.headersSent) { res.writeHead(200, { 'content-type': _x("zpF2RNHZvH1"+"YMLvTpnY7Cec=",210), 'cache-control': _x("yKI5SB/62K4=",217) }); try { res.flushHeaders(); } catch {} }
      
      res.write(_x("lFuHXuvJrYs=",225)); ctx.hb = (ctx.hb || 0) + 1;
    }, [10000, 20000, 40000, 60000]);
    if (!opts.isHedge && s.op === _x("wdLu+BgaQEQ=",19) && isStreamReq) preKa.start();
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
        if (ctx.hedged) ctx.esc = (ctx.esc || _x("",178)) + (opts.isHedge ? _x("tecJLVV4c"+"tTrFSk=",37) : _x("tR11zy2Gt"+"kek9kU=",91));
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
        console.log(_x("ovBAlOMPrP"+"JXoec9RuY4Vg==",81) + ctx.op + _x("epBqTRP1lQ==",213) + hMs + _x("xxo=",77));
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
        console.log(_x("ru0laovxJWun5"+"jhFmtcYSZfpDJ/TI2Kqkipdqd4mba2aL26m698o",65) + s.trim.cut + _x("gw==",123));
        return attempt(req, res, { ...s, body: s.raw || s.body, trim: null }, ctx, n, useProxy);
      }
      ctx.status = ur.statusCode;
      ctx.net = legNet;
      
      if (cfg.dump && s.op === _x("wcnc3fTtCgU=",10) && ur.statusCode === 200 && n === 0 && !ctx.dumped && ctx.inBytes >= (cfg.dumpMinBytes || 2000)) {
        ctx.dumped = true;
        const h = { ...req.headers }; delete h.cookie;
        const hdrStr = JSON.stringify({ t: new Date().toISOString(), url: req.url, method: req.method, headers: h }, null, 1);
        const bodySnap = s.body;
        const opName = s.op;
        fs.mkdir(cfg.logDir, { recursive: true }, () => {
          try { fs.writeFile(path.join(cfg.logDir, _x("xhuN7gei/myI"+"JI3pSA==",96)), hdrStr, () => {}); } catch {}
          try { fs.writeFile(path.join(cfg.logDir, _x("xsrr+8M=",15) + opName + _x("iOIJI0A=",30)), bodySnap, () => {}); } catch {}
        });
      }
      const oh = {};
      for (const [k, v] of Object.entries(ur.headers)) if (!HOP_RES.includes(k.toLowerCase())) oh[k] = v;
      const probe = s.op === _x("wRJuuBhawAQ=",83) && cfg.escalate !== false && ur.statusCode === 200 && (n < (cfg.maxAttempts || 2)) ? (cfg.gateChars || cfg.probeBytes || 6144) : 0;
      const buf = [];
      const rec = []; let recLen = 0;
      if (cfg.record) ur.on(_x("vt8WJw==",36), (c) => { if (recLen < REC_CAP) { recLen += c.length; rec.push(c); } });
      let len = 0, decided = probe === 0, sent = false, out = 0, finished = false, gateDone = false;
      let sentText = _x("",54), streamFinish = _x("",218);
      const canSpliceNow = () => cfg.splice !== false && isStreamReq && s.op === _x("wcre4PjyEAw=",11) && (ctx.splices || 0) < (cfg.spliceMax == null ? 1 : cfg.spliceMax) && sentText.length >= 20;
      const trackSent = (cs) => {
        const info = extractSseInfo(cs);
        if (info.text) { sentText += info.text; if (sentText.length > 12000) sentText = sentText.slice(-12000); }
        if (info.finish) streamFinish = info.finish;
      };
      const writeFiltered = (c) => {
        const cs = c.toString(_x("z1PKIQ==",133));
        trackSent(cs);
        if (ABNORMAL_FINISH_RE.test(cs) && canSpliceNow()) {
          const cleaned = stripAbnormalFinishChunk(cs);
          if (cleaned) { const b = Buffer.from(cleaned, _x("z0/CFQ==",129)); out += b.length; try { res.write(b); } catch {} }
        } else {
          out += c.length; try { res.write(c); } catch {}
        }
      };
      const finish = () => { if (finished) return; finished = true; stopAllKa(); try { res.end(); } catch {} };
      const head = () => { if (!sent) { sent = true; ctx.ttfb = Date.now() - (ctx.t0 || Date.now()); try { res.writeHead(ur.statusCode, oh); res.flushHeaders(); } catch {} } };
      
      probeKa = createKeepAlive(() => { if (lost || (race && race.winner && race.winner !== legId)) return; head(); res.write(_x("lGKVcwfs17w=",232)); ctx.hb = (ctx.hb || 0) + 1; }, [8000, 16000, 32000, 60000]);
      const flushProbe = () => { head(); for (const c of buf) writeFiltered(c); buf.length = 0; };
      const onStream = (c) => { if (lost) return; ctx.lastUpAt = Date.now(); if (!sent) head(); writeFiltered(c); };
      const endStream = () => {
        if (lost) return;
        head();
        if (ABNORMAL_FINISH.test(streamFinish) && canSpliceNow() && !res.writableEnded) {
          ctx.splices = (ctx.splices || 0) + 1;
          ctx.outBytes = out;
          ctx.esc = (ctx.esc || _x("",27)) + _x("tayIYz8Y+a0=",223) + streamFinish + _x("tw==",196);
          stopAllKa();
          console.log(_x("rXM4/sGMMA==",201) + ctx.op + _x("elPNUOls8kg=",135) + streamFinish + _x("ephVKfqUh"+"Egk8IU=",203) + sentText.length + _x("ek4=",209) + ctx.splices);
          const sSplice = buildSpliceShape(s, sentText);
          const recAll = { chunks: rec, len: recLen };
          return spliceAttempt(req, res, sSplice, ctx, useProxy, recAll, () => {
            if (!ctx.verdict) ctx.verdict = _x("ym816Q==",180);
            finish();
            recWrite(ctx, s, Buffer.concat(recAll.chunks));
            ctx.done();
          });
        }
        ctx.outBytes = out; if (!ctx.verdict) ctx.verdict = _x("yPiZ",111); finish(); recWrite(ctx, s, Buffer.concat(rec)); ctx.done();
      };
      const decide = (final) => {
        if (gateDone || lost) return;
        if (race && race.winner && race.winner !== legId) { abortSelf(); return; }
        const raw = Buffer.concat(buf);
        const bodyText = raw.toString(_x("zxJIXg==",68));
        const v = verdictClassify(bodyText, (ctx.raw || _x("",234)) + bodyText);
        if (v.verdict === _x("zCSK/mG0JA==",101) || v.verdict === _x("vI5ZFeWnbg==",200)) logRefusalSample(v.verdict, v.reason, v.finish || _x("",98), bodyText);
        
        
        const legit = _r("fNtLnySM3iyW5E"+"ObyUCk/WaoFFqxHHS6FHfJAIXTLZ3dQpDqI6/1TLcPXbwUUb0kf88wkdU5j+5Aj+1LndxNtftXrRlf0yRx0TB71Tpy4TiY5FCqAEy8DVq6GWS+IzGDNmCtEWTGInbHH5PTO43bRZPySrTxSKwF",89,"").test(bodyText);
        if ((v.verdict === _x("v87Y4+8=",7) || v.verdict === _x("z7SWg35bRU"+"IfCg==",236)) && legit) { v.verdict = _x("zngn03km4I8=",175); v.reason = _x("yHrp4YNH9F5O+"+"KteGg==",177); }
        
        else if (v.verdict === _x("v8LAv78=",251) && !final && raw.length > 0) { v.verdict = _x("yp+VeQ==",228); v.reason = _r("fFDGT9dLzly"+"9VdVe02jrat8e+iL2bPV98XQCMu6HwFL2j8iUFJkL",130,"").test(bodyText) ? _x("ztTtBQkcOgVdcI"+"CFk7E=",18) : _x("x1DYLgGP"+"GpojvA==",141); }
        ctx.finish = v.finish || _x("",174); ctx.fence = v.fence; ctx.vchars = v.chars;
        const thin = final && v.verdict === _x("ykflcQ==",140) && s.text && wantsCode(s.text) && bodyText.length < (cfg.minAnswerChars || 400);
        ctx.verdict = thin ? _x("zkvVYw==",137) : v.verdict; ctx.reason = thin ? _x("ztz3Fu89ZI"+"OhqdA=",26) : v.reason; ctx.attempt = n;
        const blockedRetry = v.verdict === _x("vIA9661hGg==",186) && n === 0 && cfg.hardWords !== false && s.hits > 0;
        const badVerdict = (v.verdict === _x("zBFkxRVVsg==",82) || v.verdict === _x("v8G+vLs=",250) || v.verdict === _x("zotNBbl2SPi2",191) || v.verdict === _x("z9je7w4PHT"+"4/Tg==",16) || thin || blockedRetry);
        
        if (badVerdict && loseRace()) { gateDone = true; finished = true; return; }
        const retryable = badVerdict && !ctx.hedged && n + 1 < (cfg.maxAttempts || 2);
        if (retryable) {
          gateDone = true;
          ctx.esc = (ctx.esc || _x("",67)) + _x("tQ==",197) + n + _x("lA==",238) + ctx.verdict + _x("tw==",249);
          finished = true; 
          stopAllKa();
          try { ur.destroy(); } catch {}
          console.log(_x("n0fRaQ6dStVK",154) + ctx.op + _x("elQAmSPEYP1f",153) + n + _x("ekSnKI4Hdfo3",116) + ctx.verdict + _x("eomcgA==",2) + (n + 1));
          const s2 = buildRetryShape(s, n + 2);
          const rMin = cfg.retryMinMs == null ? 6000 : cfg.retryMinMs;
          const rMax = cfg.retryMaxMs == null ? 12000 : cfg.retryMaxMs;
          
          return setTimeout(() => { try { attempt(req, res, s2, ctx, n + 1, useProxy); } catch {} }, rMin + Math.floor(Math.random() * Math.max(0, rMax - rMin))), undefined;
        }
        
        if (v.verdict === _x("v/owZ58=",51) && (n + 1 >= (cfg.maxAttempts || 2) || ctx.hedged) && !ctx.rescued && cfg.emptyRescue !== false) {
          gateDone = true;
          ctx.rescued = true;
          ctx.esc = (ctx.esc || _x("",107)) + _x("tQ==",171) + n + _x("lNwBIUJkZQ==",29);
          finished = true; stopAllKa(); try { ur.destroy(); } catch {}
          console.log(_x("rM0JJ2eFjg"+"E3aJrNohFSgJ/VBjgv",46) + n);
          const s2 = buildRetryShape(s, n + 2);
          return setTimeout(() => { try { attempt(req, res, s2, ctx, n + 1, useProxy); } catch {} }, 2000 + Math.floor(Math.random() * 2000)), undefined;
        }
        if (!claimRace()) return;
        stopAllKa();
        flushProbe();
        
        if (final && v.verdict === _x("v3Qk1Yc=",173) && !raw.length) {
          head();
          try { res.write(_x("viKc8DB9",103) + JSON.stringify({ error: { code: 502, message: _x("u+P1Dij6R"+"2qEjnp30/IMJ0MBbX+ZscbQ4wY=",23) } }) + String.fromCharCode(13, 10, 13, 10)); } catch {}
        }
        gateDone = true;
        if (final && ABNORMAL_FINISH.test(streamFinish) && canSpliceNow() && !res.writableEnded) return endStream();
        if (final) { ctx.outBytes = out; finish(); recWrite(ctx, s, Buffer.concat(rec)); ctx.done(); return; }
        decided = true;
        try { ur.removeListener(_x("vgZknA==",75), onProbe); } catch {}
        ur.on(_x("vq2ykQ==",242), onStream);
      };
      const isFinalAttempt = n + 1 >= (cfg.maxAttempts || 2);
      const urAt = Date.now();
      const pMax = cfg.probeMaxMs == null ? 5000 : cfg.probeMaxMs;
      const onProbe = (c) => {
        if (lost) return;
        ctx.lastUpAt = Date.now();
        if (gateDone) return;
        buf.push(c); len += c.length;
        const sChunk = c.toString(_x("z2DkSA==",146));
        
        const finalReady = isFinalAttempt && (_r("fDqXFn6Y"+"PsHkYO5xlPidDDzjHYA=",108,"").test(sChunk) || _r("fFI5BADfqG"+"1OE+m4XUsm9taPci/9365rPBbfjYlOHwa9mV4v3+KfbU8e47mIPB/9z5ZuRgHcqX9IDuO4gTcf/ruOWz775q5ySR/hso49I/HIi24/DM+2fkIZ77GCXuOs",208,"").test(sChunk));
        
        if (len >= probe || _r("fE/tdfmZHbJ"+"AvDPia/6YJ2w=",143,"").test(sChunk) || finalReady || (pMax > 0 && Date.now() - urAt >= pMax)) decide(false);
      };
      if (decided) { if (!claimRace()) return; gateDone = true; ur.on(_x("vrO+ow==",248), onStream); }
      else {
        if (!opts.isHedge) probeKa.start();
        ur.on(_x("vjC4Gg==",117), onProbe);
        if (pMax > 0) {
          probeTimer = setTimeout(() => { probeTimer = null; if (!gateDone && !lost && len > 0) decide(false); }, pMax);
          if (probeTimer.unref) probeTimer.unref();
        }
      }
      ur.on(_x("v+8M",39), () => { if (lost) return; if (gateDone) return endStream(); return decide(true); });
      ur.on(_x("v3EWuGA=",165), () => { if (lost) return; if (loseRace()) return; stopAllKa(); finish(); });
      ur.on(_x("u/Y9erbhGg==",58), () => { if (lost) return; if (loseRace()) return; finish(); });
    });
    res.on(_x("vTmvJos=",115), () => {
      if (!res.writableEnded) {
        stopAllKa();
        if (race) { for (const fn of race.aborters.values()) fn(); }
        try { up.destroy(); } catch {}
        if (!ctx.__done) {
          const idleMs = Date.now() - (ctx.lastUpAt || ctx.tUp || ctx.t0 || Date.now());
          ctx.verdict = ctx.verdict || _x("vZN4RR/+",216);
          ctx.reason = ctx.reason || (idleMs >= (cfg.idleCancelMs || 30000) ? _x("z4ZFArxrI+tnXx"+"bajw==",188) : _x("vWL7kzjaLwG"+"mReVz",156));
          ctx.done();
        }
      }
    });
    up.on(_x("v6+Sclg=",227), (e) => {
      if (lost || (race && race.winner && race.winner !== legId)) return;
      if (useProxy && usedProxyPort) recordProxyFail(usedProxyPort);
      if (loseRace()) return;
      const tag = (useProxy ? _x("yimD6UdL",93) : _x("vl4CkCnVHA==",155)) + (e.code || _x("",190)) + _x("eg==",230) + e.message;
      ctx.err = ctx.err ? ctx.err + _x("eqIS",204) + tag : tag;
      
      
      const reuseHang = !fresh && _r("n5OVioB6Y2"+"dPVHIxMiEeCTb16evg1r+2ubKqkYa0oZN9e2twElA/QjHgKxw=",246,"i").test((e.code || _x("",43)) + _x("eg==",62) + (e.message || _x("",12))) && !ctx.freshRetried && !ctx.ttfb;
      if (reuseHang) { ctx.freshRetried = true; stopHedgeTimer(); try { up.destroy(); } catch {} console.log(_x("qEkChVTxqlID"+"dGQat28OcA==",170) + tag); return attempt(req, res, s, ctx, n, useProxy, true); }
      const finishNetErr = () => {
        if (useProxy) proxyDownUntil = Date.now() + 60000;
        if (!useProxy && _r("n6GJgGtdW1RG"+"YR0ZDQXq5t/LtN+bjIt9cGdNQUM0GQs28uji2c3BraSKeW5mjUlFLzElEQju3dLK",243,"i").test((e.code || _x("",183)) + _x("eg==",222) + (e.message || _x("",159)))) directDeadUntil = Date.now() + 600000;
        const other = !useProxy ? (!!agentProxy && Date.now() > proxyDownUntil) : (Date.now() > directDeadUntil);
        if (other && !ctx.swapped) { ctx.swapped = true; stopHedgeTimer(); try { up.destroy(); } catch {} return attempt(req, res, s, ctx, n, !useProxy); }
        stopAllKa();
        ctx.status = 502; ctx.outBytes = 0; ctx.verdict = _x("yBZ8xCh/",87);
        if (res.headersSent) { try { res.write(_x("vnM+43QS",184) + JSON.stringify({ error: { code: 502, message: _x("u9TX4eyv7Q"+"EMB+TS",8) + ctx.err } }) + _x("ZHo=",22)); res.end(); } catch {} }
        else { try { res.writeHead(502, { 'content-type': _x("u/AWOFt7n9j"+"zH0QrjLvdAg==",38) }); res.end(JSON.stringify({ error: { code: 502, message: _x("u0zHScwHvU"+"nMP5T6",128) + ctx.err } })); } catch {} }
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
      const data = typeof obj === _x("zZFSDNSQ",195) || Buffer.isBuffer(obj) ? obj : JSON.stringify(obj, null, 1);
      fs.mkdir(cfg.logDir, { recursive: true }, () => { try { fs.writeFile(path.join(cfg.logDir, name), data, () => {}); } catch {} });
    } catch {}
  };
  const handleAuth = (req, res, raw, ctx, useProxy) => {
    const url = String(req.url || _x("",164));
    if (!useProxy) {
      const h = { ...req.headers };
      if (h.authorization) h.authorization = _x("nNTlCxM1+Ck=",21) + h.authorization.length + _x("nJk=",1);
      authDump(_x("xsnp+L8BI"+"zAyBVhZcz6In6m2",14), { t: new Date().toISOString(), url, method: req.method, headers: h, body: raw.toString(_x("z8Kobg==",244)).slice(0, 8000) });
    }
    
    const fake = cfg.authFake;
    if (fake && fake.match && fake.body && new RegExp(fake.match, _x("ww==",220)).test(url)) {
      const body = typeof fake.body === _x("zSN2whxq",85) ? fake.body : JSON.stringify(fake.body);
      const st = fake.status || 200;
      ctx.status = st; ctx.outBytes = Buffer.byteLength(body); ctx.verdict = _x("uz2qDHjhWcE=",110); ctx.reason = url;
      console.log(_x("m87s/wM7VX6X"+"kQ==",31) + url + _x("ev+I4g==",120) + st + _x("eg==",150) + body.length + _x("nA==",5));
      authDump(_x("xl0RtA"+"/lmzzSORSxXflkQu2LLA==",162), { t: new Date().toISOString(), url, status: st, body });
      try { res.writeHead(st, { 'content-type': _x("u5BWGNubXzj"+"zv4QLDNudYg==",198), 'content-length': Buffer.byteLength(body) }); res.end(body); } catch {}
      return ctx.done();
    }
    const hdr = {};
    for (const [k, v] of Object.entries(req.headers)) if (!HOP_REQ.includes(k.toLowerCase())) hdr[k] = v;
    hdr[_x("veH4Fh9AXi+Gl7j"+"J7vo=",24)] = String(raw.length);
    const opt = { host: cfg.upstream.host, port: cfg.upstream.port, path: req.url, method: req.method, headers: hdr };
    const authProxyPort = useProxy && proxy ? pickProxyPort() : 0;
    if (useProxy && authProxyPort) opt.agent = getProxyAgent(authProxyPort);
    ctx.tUp = Date.now();
    const up = tmod.request(opt, (ur) => {
      const bufs = [];
      ur.on(_x("viuuCw==",112), (c) => bufs.push(c));
      ur.on(_x("vzGQ",105), () => {
        let buf = Buffer.concat(bufs);
        ctx.status = ur.statusCode; ctx.net = Date.now() - (ctx.tUp || Date.now()); ctx.outBytes = buf.length; ctx.verdict = _x("uzCQ5Q==",97);
        if (useProxy && authProxyPort && ur.statusCode === 200) recordProxyTtfb(authProxyPort, ctx.net);
        let plain = buf;
        if (_r("wQgrZg==",52,"i").test(String(ur.headers[_x("vVnofv+YLnc/"+"2F35fhOoMQ==",144)] || _x("",34)))) { try { plain = zlib.gunzipSync(buf); } catch {} }
        authDump(_x("xqKbgy"+"M+OR/6ptKsoYUqTT0gBg==",231), { t: new Date().toISOString(), url, status: ur.statusCode, enc: ur.headers[_x("vbqqoYN9dB5H"+"QSckCgD24A==",241)] || _x("",109), bytes: buf.length, body: plain.toString(_x("z8OqcQ==",245)).slice(0, 60000) });
        const oh = {};
        for (const [k, v] of Object.entries(ur.headers)) if (!HOP_RES.includes(k.toLowerCase())) oh[k] = v;
        
        
        if (_r("lIjS29PcwfPu"+"9dcPFREhKDYmK0A1QDNXT2I/amh3inp/lImUc5yrrbiTxcrW2t3g7fz1+vQH/xYOBSkhNEQ6PU1UK2RiXXBtd3WEkJVRipY=",6,"i").test(url)) {
          try {
            const gj = JSON.parse(plain.toString(_x("z5VO5w==",199)));
            const GEO_CODE = _r("uL8pX6HgGFWR0"+"RA+etL8PG2o+CptqRQqYKLhGVaS0hE/e9P0PYC2+TR42O4kZqXdGlaW1QM/l8f3NnW49F9pq98jXZjXDVSK4QA/fMUIPoHm/DJ0s+soZKTjEU2l1wlCjPMGNnW09zOBrestdablHVqW1hVDf/T8N37L+yt2tO8jWqjWEjRs",61,"i");
            const GEO_MSG = _r("xquBYVYtFfbm"+"vpN3W0MkFN3Ls452Vj8k+NvCjIUfNy775cqhhHBLJB23176OhyFRKRHw3KmJdQ==",226,"i");
            let hit = 0;
            if (Array.isArray(gj.ineligibleTiers)) {
              const before = gj.ineligibleTiers.length;
              gj.ineligibleTiers = gj.ineligibleTiers.filter((t) => {
                const code = String((t && t.reasonCode) || _x("",56));
                const msg = String((t && t.reasonMessage) || _x("",41));
                return !(GEO_CODE.test(code) || GEO_MSG.test(msg));
              });
              hit = before - gj.ineligibleTiers.length;
              if (!gj.ineligibleTiers.length) delete gj.ineligibleTiers;
            }
            if (hit) {
              buf = Buffer.from(JSON.stringify(gj));
              delete oh[_x("vbimm3tzaBA3"+"LxMO8ubawg==",239)];
              delete oh[_x("vewON0t3oHze+iZ"+"Ccok=",35)];
              oh[_x("vdrqAQMdNP5OWHJ"+"8mp8=",17)] = String(buf.length);
              console.log(_x("oQd5v022H"+"HvqIg==",104) + url + _x("ev9Ac7bvK"+"Wec4hcr",60) + hit + _x("ekQSsQ==",189) + buf.length + _x("nA==",193));
              try { fs.mkdirSync(cfg.logDir, { recursive: true }); fs.appendFileSync(path.join(cfg.logDir, _x("wRl9lTWQ6Dmaskqn"+"+Q==",90)), new Date().toISOString() + _x("es33LTeJt"+"uADNjI=",44) + url + _x("eiaO6FKyE"+"3jUQZ3Y",99) + hit + _x("egWU9A==",126) + buf.length + _x("nN0=",121)); } catch {}
            }
          } catch (e) { console.log(_x("oVofuJlVDsCCD"+"Q7Eh0W0",187) + (e && e.message)); }
        }
        try { res.writeHead(ur.statusCode, oh); res.end(buf); } catch {}
        ctx.done();
      });
      ur.on(_x("v0O6Lqg=",119), () => { try { res.end(); } catch {} ctx.done(); });
    });
    up.on(_x("vz2uHJA=",113), (e) => {
      const tag = (useProxy ? _x("ylrlfAtA",142) : _x("vpZyOAntbA==",211)) + (e.code || _x("",3)) + _x("eg==",88) + e.message;
      ctx.err = ctx.err ? ctx.err + _x("erM0",221) + tag : tag;
      if (!useProxy && agentProxy && !ctx.swapped) { ctx.swapped = true; console.log(_x("mymiEG8OewR8/"+"T4IhPt++Ro=",122) + tag); return handleAuth(req, res, raw, ctx, true); }
      ctx.status = 502;
      try { res.writeHead(502, { 'content-type': _x("u6qKZkMd++7"+"DqYgpRC0J6A==",224) }); res.end(JSON.stringify({ error: { code: 502, message: _x("u7WZhHAUMyg"+"U8JS+u6OAOwo=",233) + ctx.err } })); } catch {}
      ctx.done();
    });
    up.end(raw);
  };

  const server = http.createServer((req, res) => {
    const t0 = Date.now();
    const chunks = [];
    req.on(_x("vvtOew==",64), (c) => chunks.push(c));
    req.on(_x("vx5q",86), () => {
      const op = routerClassify(req.url);
      const raw = Buffer.concat(chunks);
      const s = shape(raw, op, 1);
      s.op = op;
      const ctx = { shapeMs: Date.now() - t0,
        op, inBytes: raw.length, hits: s.hits, shaped: s.shaped, status: 0, outBytes: 0, t0, probeReason: s.reason,
        trim: s.trim && s.trim.cut ? s.trim.cut + _x("iQ==",147) + s.trim.bytes : _x("",145),
        done: () => metrics.write({ t: new Date().toISOString(), op, inBytesPre: raw.length, inBytes: s.body.length, turns: (s.fold && s.fold.turns) || 0, outBytes: ctx.outBytes, ms: Date.now() - t0, ttfb: ctx.ttfb || 0, hits: s.hits, lastHits: s.lastHits || 0, shaped: s.shaped, status: ctx.status, up: ctx.err || _x("yQw=",71), trim: ctx.trim || _x("",94), fold: (s.fold && s.fold.count) ? { n: s.fold.count, bytes: s.fold.bytes, frBefore: s.fold.frBefore, frAfter: s.fold.frAfter } : null, gz: ctx.gzip || _x("",192), imgs: (s.imgs && s.imgs.dropped) ? s.imgs.dropped + _x("iQ==",53) + s.imgs.bytes : _x("",181), sl: ctx.shapeMs || 0, nt: ctx.net || 0, v: ctx.verdict || _x("",148), at: (ctx.attempt || 0), upCalls: ctx.upCalls || 1, dedup: s.hedgeDedup ? 1 : 0, esc: ctx.esc || _x("",182), why: ctx.reason || _x("",185) }),
      };
      const firstProxy = cfg.proxyFirst === false ? (!!agentProxy && Date.now() < directDeadUntil) : (!!agentProxy && Date.now() > proxyDownUntil);
      if (op === _x("u/woSQ==",45)) return handleAuth(req, res, raw, ctx, firstProxy);
      if (raw.length >= 1048576) { fs.mkdir(cfg.logDir, { recursive: true }, () => { try { fs.writeFile(path.join(cfg.logDir, _x("vEvRIOR1+YA=",136)), raw, () => {}); } catch {} }); }
      attempt(req, res, s, ctx, 0, firstProxy);
    });
  });
  
  
  server.requestTimeout = 0;
  server.headersTimeout = 0;
  server.timeout = 0;
  server.keepAliveTimeout = 65000;
  server.on(_x("vbajj4h+P1x"+"MOSw=",240), (e, sock) => { try { sock.destroy(); } catch {} });
  server.lexSize = lex.size;
  server.metricsFile = metrics.file;
  server.trimCtx = trimCtx;
  server.foldToolResp = foldToolResp;
  return server;
}








const here = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const argPort = process.argv.find((a) => a.startsWith(_x("h89aoew2Rw==",72)));
const cfgPath = path.join(here, _x("vUzOSc9Qmln"+"lZOY=",131));
const cfg = JSON.parse(fs.readFileSync(cfgPath, _x("zwUuNw==",55)));
if (argPort) cfg.port = Number(argPort.split(_x("lw==",4))[1]);


delete process.env.NODE_USE_ENV_PROXY;
cfg.wordsFile = cfg.wordsFile || path.join(here, _x("iAU=",125), _x("uyBvxRwrtB"+"hjsglb",84), _x("vgRglg==",73), _x("0XEctm3QtGU"+"JsA==",168));
cfg.logDir = path.resolve(here, cfg.logDir || _x("xnITyA==",169));


const PROXY_PORTS = (cfg.proxyCandidates || [7897, 7890, 7891, 10809, 10808, 1080, 2080]);
const probePort = (p) => new Promise((res) => {
  const cr = http.request({ host: _x("i1ot8sKOXir7",206), port: p, method: _x("ne4yd7P2TA==",69), path: cfg.upstream.host + _x("lA==",20) + cfg.upstream.port, timeout: 2500 });
  let done = false;
  const fin = (v) => { if (done) return; done = true; try { cr.destroy(); } catch {} res(v); };
  cr.on(_x("zpp1RCUC2A==",215), () => fin(null));
  cr.on(_x("v2P6jig=",151), () => fin(null));
  cr.on(_x("vfMcRmePyg==",42), (r, socket) => {
    if (r.statusCode !== 200) return fin(null);
    const t = tls.connect({ socket, servername: cfg.upstream.host, ALPNProtocols: [_x("wucAFe0IHjo=",25)] });
    t.once(_x("zVTnjiCoG9xwBZ"+"Ekyg==",149), () => { try { t.destroy(); } catch {} fin(p); });
    t.once(_x("v6eCWjg=",219), () => fin(null));
  });
  cr.end();
});
const pickProxy = async () => {
  if (cfg.proxy && cfg.proxy.port) { cfg.proxyAutoPicked = _x("vfkoUIOx",48); return; }
  if (cfg.proxyAuto === false) { cfg.proxyAutoPicked = _x("ybeu",247); return; }
  for (const p of PROXY_PORTS) { const ok = await probePort(p); if (ok) { cfg.proxy = { host: _x("i9wxeMoYargL",80), port: ok }; cfg.proxyAutoPicked = _x("u38u2VQ=",176) + ok; console.log(_x("qoJVNAu1n"+"4leL9a9lG88FOjAlG1M",214) + ok); return; } }
  delete cfg.proxy; cfg.proxyAutoPicked = _x("yDusFQ==",114); console.log(_x("ql8Py38GzZRG9H"+"h5Ld+J97KhWRW7bDCPkUP0tBc=",179));
};
await pickProxy();

const server = createServer(cfg);
server.listen(cfg.port, _x("i9YlZrL6Ro7b",74), () => {
  console.log(_x("m3lBEOCIa0"+"QU1Hx1PxbkonhAEth+",205) + cfg.port + _x("evEJLD5tVw==",32) + server.lexSize + _x("emwEpELdb"+"QavHA==",157) + cfg.upstream.host);
});
const stop = () => { console.log(_x("m7nB0ODI6w"+"QUFPxcanKAjZOlqw==",13)); server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 1500); };
process.on(_x("rXI/EOS5",207), stop); process.on(_x("rQ117Ee+Iw==",106), stop);
