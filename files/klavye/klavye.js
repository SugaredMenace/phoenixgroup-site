/* =========================================================
   PHOENIX GROUP — Tuş Profili editörü
   İki hazır profil (Vanilla / Modern FPS) + oyuncunun kendi profili.
   Arma'nın iki dosyasını tarayıcıda okur ve yazar:
     <ad>.Arma3Profile       : metin, vanilla tuşları  keyX[]={...};
     <ad>.vars.Arma3Profile  : ikili (rapified), CBA mod tuşları
   Sunucuya hiçbir şey gönderilmez; her şey tarayıcıda olur.
   ========================================================= */
(function () {
"use strict";
const BASE = new URL("./", document.currentScript ? document.currentScript.src : location.href).href;
const $ = (s, el = document) => el.querySelector(s);
const low = s => String(s).toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/i̇/g, "i");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- Tuş adları (DIK kodları) ---------- */
const DIK_US = {1:"Esc",2:"1",3:"2",4:"3",5:"4",6:"5",7:"6",8:"7",9:"8",10:"9",11:"0",12:"-",13:"=",14:"Backspace",15:"Tab",
 16:"Q",17:"W",18:"E",19:"R",20:"T",21:"Y",22:"U",23:"I",24:"O",25:"P",26:"[",27:"]",28:"Enter",29:"L Ctrl",30:"A",31:"S",32:"D",33:"F",34:"G",
 35:"H",36:"J",37:"K",38:"L",39:";",40:"'",41:"`",42:"L Shift",43:"\\",44:"Z",45:"X",46:"C",47:"V",48:"B",49:"N",50:"M",51:",",52:".",53:"/",
 54:"R Shift",55:"Num *",56:"L Alt",57:"Space",58:"Caps Lock",59:"F1",60:"F2",61:"F3",62:"F4",63:"F5",64:"F6",65:"F7",66:"F8",67:"F9",68:"F10",
 69:"Num Lock",70:"Scroll Lock",71:"Num 7",72:"Num 8",73:"Num 9",74:"Num -",75:"Num 4",76:"Num 5",77:"Num 6",78:"Num +",79:"Num 1",80:"Num 2",
 81:"Num 3",82:"Num 0",83:"Num .",86:"<",87:"F11",88:"F12",156:"Num Enter",157:"R Ctrl",181:"Num /",183:"Print Screen",184:"R Alt",197:"Pause",
 199:"Home",200:"↑",201:"Page Up",203:"←",205:"→",207:"End",208:"↓",209:"Page Down",210:"Insert",211:"Delete",219:"L Win",220:"R Win",221:"Menu"};
const DIK_TR = Object.assign({}, DIK_US, {12:"*",13:"-",26:"Ğ",27:"Ü",39:"Ş",40:"İ",41:"\"",43:",",51:"Ö",52:"Ç",53:"."});
let LAYOUT = "tr", LANG = "tr";
const NM = a => LANG === "tr" && a.t ? a.t : a.n;
const GN = a => LANG === "tr" && a.gt ? a.gt : a.g;
const dikName = d => (LAYOUT === "tr" ? DIK_TR : DIK_US)[d] || ("DIK " + d);
const MOUSE = ["Sol Tık", "Sağ Tık", "Orta Tık", "Mouse 4", "Mouse 5", "Mouse 6", "Mouse 7", "Mouse 8"];
const AXIS = ["Mouse ←", "Mouse →", "Mouse ↑", "Mouse ↓", "Tekerlek ↑", "Tekerlek ↓"];

const CODE2DIK = {Escape:1,Digit1:2,Digit2:3,Digit3:4,Digit4:5,Digit5:6,Digit6:7,Digit7:8,Digit8:9,Digit9:10,Digit0:11,Minus:12,Equal:13,
 Backspace:14,Tab:15,KeyQ:16,KeyW:17,KeyE:18,KeyR:19,KeyT:20,KeyY:21,KeyU:22,KeyI:23,KeyO:24,KeyP:25,BracketLeft:26,BracketRight:27,Enter:28,
 ControlLeft:29,KeyA:30,KeyS:31,KeyD:32,KeyF:33,KeyG:34,KeyH:35,KeyJ:36,KeyK:37,KeyL:38,Semicolon:39,Quote:40,Backquote:41,ShiftLeft:42,
 Backslash:43,KeyZ:44,KeyX:45,KeyC:46,KeyV:47,KeyB:48,KeyN:49,KeyM:50,Comma:51,Period:52,Slash:53,ShiftRight:54,NumpadMultiply:55,AltLeft:56,
 Space:57,CapsLock:58,F1:59,F2:60,F3:61,F4:62,F5:63,F6:64,F7:65,F8:66,F9:67,F10:68,NumLock:69,ScrollLock:70,Numpad7:71,Numpad8:72,Numpad9:73,
 NumpadSubtract:74,Numpad4:75,Numpad5:76,Numpad6:77,NumpadAdd:78,Numpad1:79,Numpad2:80,Numpad3:81,Numpad0:82,NumpadDecimal:83,IntlBackslash:86,
 F11:87,F12:88,NumpadEnter:156,ControlRight:157,NumpadDivide:181,PrintScreen:183,AltRight:184,Pause:197,Home:199,ArrowUp:200,PageUp:201,
 ArrowLeft:203,ArrowRight:205,End:207,ArrowDown:208,PageDown:209,Insert:210,Delete:211,MetaLeft:219,MetaRight:220,ContextMenu:221};
const MODDIK = { S: 0x2A, C: 0x1D, A: 0x38 };
const modOf = d => (d === 0x2A || d === 0x36) ? "S" : (d === 0x1D || d === 0x9D) ? "C" : (d === 0x38 || d === 0xB8) ? "A" : null;

/* ---------- Bağlama biçimleri ----------
   Ortak biçim: {k:dik} | {m:düğme} | {w:eksen} | {o:"metin"} ; mods:"S","C","A" birleşimi ; dbl:true (2x) ; click:true ; xmod: diğer tuşla kombinasyon */
function fromVanilla(v) {
  const u = v >>> 0, md = u >>> 24, low = u & 0xFFFFFF, dev = low >>> 16;
  const b = {};
  if (md) { const mm = modOf(md); if (mm) b.mods = mm; else b.xmod = md; }
  if (!md && low < 0x100) b.k = low;
  else if (!md && low < 0x200) { b.k = low - 0x100; b.dbl = true; }
  else if (md && dev === 0x13) b.k = low & 0xFF;
  else if (dev === 0x01 || dev === 0x11) { b.m = low & 0x7F; if (low & 0x80) b.click = true; }
  else if (dev === 0x10) b.w = low & 0xFF;
  else if (dev === 0x08) b.o = "TrackIR " + (low & 0xFF);
  else b.o = "Kod " + v;
  return b;
}
function toVanilla(b) {
  if (b.raw != null) return b.raw;
  const md = b.xmod || (b.mods ? MODDIK[b.mods[0]] : 0);
  let low;
  if (b.k != null) low = md ? (0x130000 | b.k) : (b.dbl ? 0x100 + b.k : b.k);
  else if (b.m != null) low = (md ? 0x110000 : 0x10000) | b.m | (b.click ? 0x80 : 0);
  else if (b.w != null) low = 0x100000 | b.w;
  return ((md << 24) | low) | 0;
}
function fromCba(e) {
  const [d, f] = e, b = {}, mods = (f[0] ? "S" : "") + (f[1] ? "C" : "") + (f[2] ? "A" : "");
  if (mods) b.mods = mods;
  if (d >= 0xF0 && d <= 0xF7) b.m = d - 0xF0; else if (d === 0xF8) b.w = 4; else if (d === 0xF9) b.w = 5; else b.k = d;
  return b;
}
function toCba(b) {
  const d = b.m != null ? 0xF0 + b.m : b.w === 4 ? 0xF8 : b.w === 5 ? 0xF9 : b.k;
  const m = b.mods || "";
  return [d, [m.includes("S"), m.includes("C"), m.includes("A")]];
}
const isV = id => id.startsWith("v:");
const norm = (id, list) => (list || []).map(x => isV(id) ? Object.assign(fromVanilla(x), { raw: x }) : fromCba(x));
const denorm = (id, bl) => bl.map(b => isV(id) ? toVanilla(b) : toCba(b));
function bName(b) {
  const p = [];
  if (b.xmod) p.push(dikName(b.xmod));
  if (b.mods) for (const c of b.mods) p.push({ S: "Shift", C: "Ctrl", A: "Alt" }[c]);
  let main = b.k != null ? dikName(b.k) : b.m != null ? MOUSE[b.m] + (b.click ? " (tık)" : "") : b.w != null ? AXIS[b.w] || ("Eksen " + b.w) : b.o;
  if (b.dbl) main = "2× " + main;
  p.push(main);
  return p.join(" + ");
}
const layerOf = b => b.xmod ? "x" : b.dbl ? "2" : (b.mods || "");
const slotOf = b => b.k != null ? "k" + b.k : b.m != null ? "m" + b.m : b.w != null ? "w" + b.w : "o";
const sameB = (a, b) => slotOf(a) === slotOf(b) && layerOf(a) === layerOf(b) && !!a.click === !!b.click;

/* ---------- Rapified (ikili config) okuyucu / yazıcı ----------
   Dizgiler "ikili dizgi" olarak tutulur (her karakter bir bayt) — böylece dosya bayt bayt aynı yazılabilir. */
const u2b = s => unescape(encodeURIComponent(s));
const b2u = s => { try { return decodeURIComponent(escape(s)); } catch (e) { return s; } };
function rapLoad(buf) {
  const b = new Uint8Array(buf), dv = new DataView(buf);
  if (b[0] !== 0 || b[1] !== 0x72 || b[2] !== 0x61 || b[3] !== 0x50) throw new Error("Bu bir vars.Arma3Profile dosyası değil.");
  const cint = i => { let v = 0, s = 0, x; do { x = b[i++]; v += (x & 0x7f) * Math.pow(2, s); s += 7; } while (x & 0x80); return [v, i]; };
  const str = i => { let j = i, o = ""; while (b[j]) o += String.fromCharCode(b[j++]); return [o, j + 1]; };
  const val = (i, t) => {
    if (t === 0) return str(i);
    if (t === 1) return [{ t: "f", v: dv.getFloat32(i, true) }, i + 4];
    if (t === 2) return [{ t: "i", v: dv.getInt32(i, true) }, i + 4];
    if (t === 6) return [{ t: "l", raw: b.slice(i, i + 8) }, i + 8];
    throw new Error("Bilinmeyen değer türü " + t);
  };
  const arr = i => { let n; [n, i] = cint(i); const a = []; for (let k = 0; k < n; k++) { const t = b[i++]; let v; if (t === 3) [v, i] = arr(i); else [v, i] = val(i, t); a.push(v); } return [a, i]; };
  const cls = off => {
    let i = off, parent, n; [parent, i] = str(i); [n, i] = cint(i);
    const en = [];
    for (let k = 0; k < n; k++) {
      const t = b[i++]; let name, v;
      if (t === 0) { [name, i] = str(i); const co = dv.getUint32(i, true); i += 4; en.push(["class", name, cls(co)]); }
      else if (t === 1) { const st = b[i++]; [name, i] = str(i); [v, i] = val(i, st); en.push(["value", name, v]); }
      else if (t === 2) { [name, i] = str(i); [v, i] = arr(i); en.push(["array", name, v]); }
      else if (t === 4) { [name, i] = str(i); en.push(["delete", name, null]); }
      else if (t === 5) { const fl = dv.getUint32(i, true); i += 4; [name, i] = str(i); [v, i] = arr(i); en.push(["arrayplus", name, [fl, v]]); }
      else throw new Error("Bilinmeyen giriş türü " + t);
    }
    return { parent, entries: en };
  };
  return cls(16);
}
function rapDump(root) {
  let out = new Uint8Array(1 << 20), len = 0;
  const grow = n => { if (len + n > out.length) { const o = new Uint8Array(Math.max(out.length * 2, len + n)); o.set(out); out = o; } };
  const byte = x => { grow(1); out[len++] = x; };
  const bytes = a => { grow(a.length); out.set(a, len); len += a.length; };
  const sz = s => { grow(s.length + 1); for (let i = 0; i < s.length; i++) out[len++] = s.charCodeAt(i) & 255; out[len++] = 0; };
  const u32 = (x, at) => { const p = at == null ? len : at; if (at == null) { grow(4); len += 4; } out[p] = x & 255; out[p + 1] = (x >>> 8) & 255; out[p + 2] = (x >>> 16) & 255; out[p + 3] = (x >>> 24) & 255; };
  const cint = v => { do { let x = v % 128; v = Math.floor(v / 128); byte(v ? x | 0x80 : x); } while (v); };
  const valT = v => typeof v === "string" ? 0 : v.t === "f" ? 1 : v.t === "i" ? 2 : 6;
  const valW = v => {
    if (typeof v === "string") return sz(v);
    if (v.t === "l") return bytes(v.raw);
    const tmp = new DataView(new ArrayBuffer(4)); v.t === "f" ? tmp.setFloat32(0, v.v, true) : tmp.setInt32(0, v.v, true);
    bytes(new Uint8Array(tmp.buffer));
  };
  const arrW = a => { cint(a.length); a.forEach(v => { if (Array.isArray(v)) { byte(3); arrW(v); } else { byte(valT(v)); valW(v); } }); };
  const cls = c => {
    const fix = [];
    sz(c.parent || ""); cint(c.entries.length);
    for (const [kind, name, v] of c.entries) {
      if (kind === "class") { byte(0); sz(name); fix.push([len, v]); u32(0); }
      else if (kind === "value") { byte(1); byte(valT(v)); sz(name); valW(v); }
      else if (kind === "array") { byte(2); sz(name); arrW(v); }
      else if (kind === "arrayplus") { byte(5); u32(v[0]); sz(name); arrW(v[1]); }
      else if (kind === "delete") { byte(4); sz(name); }
    }
    const tail = len; u32(0);
    for (const [pos, sub] of fix) { u32(len, pos); cls(sub); }
    u32(len, tail);
  };
  bytes([0, 0x72, 0x61, 0x50]); u32(0); u32(8); const enumAt = len; u32(0);
  cls(root);
  u32(len, enumAt); u32(0);
  return out.slice(0, len);
}
// profileNamespace değişkenleri <-> JS değerleri
const ent = (c, n) => c.entries.find(e => e[1] === n);
function gv(data) {
  if (ent(data, "nil")) return null;
  const t = (ent(data, "singleType") || [])[2];
  if (t === "ARRAY") {
    const v = ent(data, "value"); if (!v) return [];
    return v[2].entries.filter(e => e[0] === "class" && /^Item\d+$/.test(e[1])).map(e => gv(ent(e[2], "data")[2]));
  }
  const v = ent(data, "value"); if (!v) return null;
  if (t === "STRING") return b2u(v[2]);
  if (t === "SCALAR") return v[2].v;
  if (t === "BOOL") return !!v[2].v;
  return v[2];
}
function mkData(x) {
  const c = e => ({ parent: "", entries: e });
  if (x === null || x === undefined) return c([["value", "nil", { t: "i", v: 1 }], ["value", "singleType", "ANY"]]);
  if (Array.isArray(x)) {
    if (!x.length) return c([["value", "singleType", "ARRAY"]]);
    const items = [["value", "items", { t: "i", v: x.length }]].concat(x.map((it, i) => ["class", "Item" + i, c([["class", "data", mkData(it)]])]));
    return c([["value", "singleType", "ARRAY"], ["class", "value", c(items)]]);
  }
  if (typeof x === "boolean") return c([["value", "singleType", "BOOL"], ["value", "value", { t: "i", v: x ? 1 : 0 }]]);
  if (typeof x === "number") return c([["value", "singleType", "SCALAR"], ["value", "value", { t: "f", v: x }]]);
  return c([["value", "singleType", "STRING"], ["value", "value", u2b(String(x))]]);
}
const REG = "cba_keybinding_registry_v3";
const cbaClean = v => (Array.isArray(v) ? v : []).filter(e => Array.isArray(e) && e[0]);
function regFind(root) {
  const pv = ent(root, "ProfileVariables"); if (!pv) return null;
  const it = pv[2].entries.find(e => e[0] === "class" && (ent(e[2], "name") || [])[2] === REG);
  return { pv: pv[2], item: it ? it[2] : null };
}
function regRead(root) {
  const r = regFind(root); if (!r || !r.item) return {};
  const h = gv(ent(r.item, "data")[2]); const o = {};
  if (Array.isArray(h) && h[0] === "#CBA_HASH#") h[1].forEach((k, i) => { o[k] = h[2][i] || []; });
  return o;
}
function regWrite(root, binds) {
  const r = regFind(root); if (!r) throw new Error("vars dosyasında ProfileVariables bulunamadı.");
  const cur = regRead(root), keys = Object.keys(cur);
  // değişmeyen kayıtlar dosyadaki haliyle kalır (örn. CBA'nın boş tuş için yazdığı [0,[...]])
  Object.keys(binds).forEach(k => { if (!(k in cur)) keys.push(k); if (JSON.stringify(cbaClean(cur[k])) !== JSON.stringify(binds[k])) cur[k] = binds[k]; });
  const data = mkData(["#CBA_HASH#", keys, keys.map(k => cur[k]), null]);
  if (r.item) { ent(r.item, "data")[2] = data; return; }
  const n = r.pv.entries.filter(e => e[0] === "class").length;
  r.pv.entries.push(["class", "Item" + n, { parent: "", entries: [["value", "name", REG], ["class", "data", data], ["value", "readOnly", { t: "i", v: 0 }]] }]);
  const items = ent(r.pv, "items"); if (items) items[2] = { t: "i", v: items[2].v + 1 };
}
// Metin profil: keyX[]={...};
function profRead(text) {
  const o = {}; text.replace(/^\s*key(\w+)\[\]=\{([^}]*)\};/gm, (m, a, v) => { o["v:" + a] = v.split(",").map(s => s.trim()).filter(Boolean).map(Number); });
  return o;
}
function profWrite(text, binds) {
  const nl = text.includes("\r\n") ? "\r\n" : "\n", done = new Set();
  text = text.replace(/^(\s*)key(\w+)\[\]=\{[^}]*\};/gm, (m, ind, a) => { const k = "v:" + a; if (!(k in binds)) return m; done.add(k); return ind + "key" + a + "[]={" + binds[k].join(",") + "};"; });
  const add = Object.keys(binds).filter(k => !done.has(k)).map(k => "key" + k.slice(2) + "[]={" + binds[k].join(",") + "};");
  if (add.length) {
    const m = [...text.matchAll(/^\s*key\w+\[\]=\{[^}]*\};.*$/gm)].pop();
    if (m) { const at = m.index + m[0].length; text = text.slice(0, at) + nl + add.join(nl) + text.slice(at); }
    else text += nl + add.join(nl) + nl;
  }
  return text;
}

/* ---------- Klavye yerleşimi (birim = 1 tuş) ---------- */
function layout() {
  const K = [], row = (y, x, list) => { for (const it of list) { if (typeof it === "number") { x += it; continue; } const [d, w = 1, h = 1] = it; K.push({ d, x, y, w, h }); x += w; } };
  row(0, 0, [[1], 1, [59], [60], [61], [62], .5, [63], [64], [65], [66], .5, [67], [68], [87], [88]]);
  row(0, 15.25, [[183], [70], [197]]);
  row(1.25, 0, [[41], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13], [14, 2]]);
  row(2.25, 0, [[15, 1.5], [16], [17], [18], [19], [20], [21], [22], [23], [24], [25], [26], [27]]);
  K.push({ d: 28, x: 13.75, y: 2.25, w: 1.25, h: 2 });
  row(3.25, 0, [[58, 1.75], [30], [31], [32], [33], [34], [35], [36], [37], [38], [39], [40], [43]]);
  row(4.25, 0, [[42, 1.25], [86], [44], [45], [46], [47], [48], [49], [50], [51], [52], [53], [54, 2.75]]);
  row(5.25, 0, [[29, 1.25], [219, 1.25], [56, 1.25], [57, 6.25], [184, 1.25], [220, 1.25], [221, 1.25], [157, 1.25]]);
  row(1.25, 15.25, [[210], [199], [201]]); row(2.25, 15.25, [[211], [207], [209]]);
  row(4.25, 16.25, [[200]]); row(5.25, 15.25, [[203], [208], [205]]);
  row(1.25, 18.5, [[69], [181], [55], [74]]); row(2.25, 18.5, [[71], [72], [73], [78, 1, 2]]);
  row(3.25, 18.5, [[75], [76], [77]]); row(4.25, 18.5, [[79], [80], [81], [156, 1, 2]]); row(5.25, 18.5, [[82, 2], [83]]);
  return K;
}
const KEYS = layout();

/* ---------- Durum ---------- */
const FAM = { move: "Hareket", weap: "Silah", view: "Görünüm", common: "Genel", veh: "Araç", ace: "ACE", acre: "ACRE2", mod: "Diğer modlar" };
let D, A = {}, S;   // D: data.json, A: id->eylem, S: durum
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

function baseBinds(p) {
  if (p === "own") return S.own.binds;
  return D.presets[p];
}
function resetState(p) {
  S.preset = p;
  const src = baseBinds(p);
  S.binds = {};
  const tpl = p === "own" ? (store.get("phx-kb-preset") || "vanilla") : p;
  S.fixed = [];
  for (const a of D.actions) {
    const mine = src[a.id] || (p === "own" ? D.presets[tpl][a.id] : null) || [];
    let v = a.lock || mine;
    if (a.req && !v.filter(x => isV(a.id) ? x : x[0]).length) v = D.presets[tpl][a.id] || [];
    if (p === "own" && src[a.id] && JSON.stringify(v) !== JSON.stringify(src[a.id])) S.fixed.push(a);
    S.binds[a.id] = norm(a.id, v);
  }
  S.base = JSON.parse(JSON.stringify(S.binds));
}
const changed = id => JSON.stringify(denorm(id, S.binds[id])) !== JSON.stringify(denorm(id, S.base[id]));
function saveDraft() {
  const ch = {}; for (const a of D.actions) if (changed(a.id)) ch[a.id] = denorm(a.id, S.binds[a.id]);
  if (S.preset !== "own") store.set("phx-kb-" + S.preset, ch);
}
function loadDraft() {
  const ch = S.preset !== "own" && store.get("phx-kb-" + S.preset);
  if (ch) for (const id in ch) if (A[id] && !A[id].lock) S.binds[id] = norm(id, ch[id]);
}

/* ---------- Arayüz ---------- */
let root;
function init(el) {
  root = el;
  if (root.dataset.ready) return; root.dataset.ready = "1";
  root.innerHTML = '<p class="kb-loading">Tuş verileri yükleniyor…</p>';
  root.addEventListener("click", onClick);
  fetch(BASE + "data.json").then(r => r.json()).then(d => {
    D = d; D.actions.forEach(a => A[a.id] = a);
    S = { preset: "vanilla", layer: "", ctx: "inf", filter: "all", q: "", sel: null, own: null, open: {} };
    resetState(store.get("phx-kb-preset") || "vanilla"); loadDraft();
    LAYOUT = store.get("phx-kb-layout") || "tr"; LANG = store.get("phx-kb-lang") || "tr";
    render();
  }).catch(err => { console.error(err); root.innerHTML = "<p class=\"kb-loading\">Veriler yüklenemedi. Sayfayı yenilemeyi dene.</p>"; });
}

function render() {
  root.innerHTML = `
  <div class="kb-bar">
    <div class="kb-seg" role="group" aria-label="Başlangıç profili">
      <button data-preset="vanilla">Vanilla</button><button data-preset="fps">Modern FPS</button>
      ${S.own ? '<button data-preset="own">Kendi profilim</button>' : ""}
    </div>
    <button class="kb-up btn ghost">Kendi profilimi yükle</button>
    <div class="kb-seg kb-lay" role="group" aria-label="Klavye düzeni"><button data-lay="tr">TR-Q</button><button data-lay="us">US</button></div>
    <div class="kb-seg" role="group" aria-label="Eylem dili"><button data-lang="tr">TR</button><button data-lang="en">EN</button></div>
    <button class="btn kb-dl">Profili indir (.zip)</button>
  </div>
  <p class="kb-own-info">${S.own ? `Yüklenen profil: <b>${esc(S.own.name)}</b> — indirdiğin zip'te sadece tuşlar değişir; grafik, zorluk ve CBA ayarların aynen kalır.${S.own.missing ? ' <span class="kb-warn">' + S.own.missing + ' dosyası bulunamadı; onun yerine hazır profilinki kullanılacak.</span>' : ''}` :
    "İstersen önce kendi profil dosyalarını yükle: o zaman indirdiğin dosyada sadece tuşların değişir, diğer ayarların korunur."}</p>
  <div class="kb-stage">
    <div class="kb-tools">
      <div class="kb-seg" role="group" aria-label="Katman">${[["", "Tek tuş"], ["S", "Shift +"], ["C", "Ctrl +"], ["A", "Alt +"], ["2", "2× (çift)"]].map(([k, t]) => `<button data-layer="${k}">${t}</button>`).join("")}</div>
      <div class="kb-seg" role="group" aria-label="Bağlam">${[["inf", "Piyade"], ["veh", "Araç"], ["zeus", "Zeus"], ["all", "Hepsi"]].map(([k, t]) => `<button data-ctx="${k}">${t}</button>`).join("")}</div>
    </div>
    <div class="kb-board" aria-label="Klavye"></div>
    <div class="kb-mouse" aria-label="Fare"></div>
    <div class="kb-legend">${Object.entries(FAM).map(([k, t]) => `<span class="f-${k}">${t}</span>`).join("")}<span class="lg-lock">Zorunlu</span><span class="lg-imp">Önemli</span></div>
  </div>
  <details class="kb-conf"></details>
  <div class="kb-main">
    <aside class="kb-side"></aside>
    <section class="kb-list">
      <div class="kb-lhead">
        <input type="search" class="kb-q" placeholder="Eylem ara… (örn. kapı, telsiz, reload)" value="${esc(S.q)}">
        <div class="kb-seg" role="group" aria-label="Liste filtresi">${[["imp", "Önemli + zorunlu"], ["imp1", "Önemli"], ["chg", "Değiştirdiklerim"], ["all", "Tüm eylemler"]].map(([k, t]) => `<button data-filter="${k}">${t}</button>`).join("")}</div>
      </div>
      <div class="kb-groups" data-lenis-prevent></div>
    </section>
  </div>
  <div class="kb-cap" hidden></div>`;
  wire(); paint();
}

function wire() {
  $(".kb-q", root).addEventListener("input", e => { S.q = e.target.value; paintList(); paintKeys(); });
}
function onClick(e) {
  const t = e.target.closest("button,[data-key],[data-act]"); if (!t || !root.contains(t)) return;
  if (S.cap && t.closest(".kb-board,.kb-mouse") && t.dataset.key) { capSet(keyFromTile(t.dataset.key)); return; }
  if (t.dataset.preset) {
    if (t.dataset.preset === S.preset) return;
    if (D.actions.some(a => changed(a.id)) && S.preset === "own" && !confirm("Yaptığın değişiklikler sıfırlanacak. Devam?")) return;
    resetState(t.dataset.preset); loadDraft(); store.set("phx-kb-preset", S.preset === "own" ? "vanilla" : S.preset); paint(); return;
  }
  if (t.dataset.lang) { LANG = t.dataset.lang; store.set("phx-kb-lang", LANG); paint(); return; }
  if (t.dataset.lay) { LAYOUT = t.dataset.lay; store.set("phx-kb-layout", LAYOUT); paint(); return; }
  if (t.dataset.layer != null && t.closest(".kb-tools")) { S.layer = t.dataset.layer; paint(); return; }
  if (t.dataset.ctx) { S.ctx = t.dataset.ctx; paint(); return; }
  if (t.dataset.filter) { S.filter = t.dataset.filter; paintList(); paintSeg(); paintKeys(); return; }
  if (t.dataset.assign) { capOpen(t.dataset.assign, -1); return; }
  if (t.dataset.rec) { S.recTpl = t.dataset.rec; paintConf(); return; }
  if (t.dataset.fix != null && t.closest(".kb-conf")) {
    const list = S.fixList || [];
    if (t.dataset.fix === "all") { for (let k = 0; k < 6; k++) { conflicts(); const f = S.fixMain.slice(); if (!f.length) break; f.forEach(fn => fn()); } }
    else if (list[+t.dataset.fix]) list[+t.dataset.fix]();
    saveDraft(); paint(); return;
  }
  if (t.dataset.show) { const [sl, ly] = t.dataset.show.split("|"); S.sel = sl; S.layer = ly; S.ctx = "inf"; paintSeg(); paintKeys(); paintSide(); $(".kb-stage", root).scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  if (t.dataset.key) { S.sel = t.dataset.key; paintKeys(); paintSide(); return; }
  if (t.classList.contains("kb-dl")) { download(); return; }
  if (t.classList.contains("kb-up")) { ownOpen(); return; }
  const act = t.closest("[data-act]");
  if (act && t.dataset.op) {
    const id = act.dataset.act, op = t.dataset.op;
    if (A[id].lock) return;
    if (A[id].req && (op === "clear" || (op === "del" && S.binds[id].length <= 1))) return;
    if (op === "add") return capOpen(id, -1);
    if (op === "edit") return capOpen(id, +t.dataset.i);
    if (op === "del") S.binds[id].splice(+t.dataset.i, 1);
    if (op === "clear") S.binds[id] = [];
    if (op === "reset") S.binds[id] = JSON.parse(JSON.stringify(S.base[id]));
    saveDraft(); paint();
  }
}
const keyFromTile = k => k[0] === "k" ? { k: +k.slice(1) } : k[0] === "m" ? { m: +k.slice(1) } : { w: +k.slice(1) };

// Alttaki liste filtresi (Önemli / Değiştirdiklerim / arama) klavyeye de uygulanır
function passes(a) {
  const q = low(S.q.trim());
  if (q) return low(a.n + " " + (a.t || "") + " " + a.g + " " + (a.gt || "") + " " + a.id).includes(q) || S.binds[a.id].some(b => low(bName(b)) === q);
  if (S.filter === "imp") return !!a.l;
  if (S.filter === "imp1") return a.l === 1;
  if (S.filter === "chg") return changed(a.id);
  return true;
}
function visible(a) { return (S.ctx === "all" || a.x === S.ctx || !!S.q.trim() || S.filter !== "all") && passes(a); }
// Seçili katmanda bir tuşa bağlı eylemler
function onSlot(slot, layer, all) {
  const out = [];
  for (const a of D.actions) {
    if (!all && !visible(a)) continue;
    for (const b of S.binds[a.id]) if (slotOf(b) === slot && layerOf(b) === layer) { out.push(a); break; }
  }
  const W = { move: 5, weap: 5, ace: 4, acre: 4, view: 3, mod: 3, common: 2, veh: 1 };
  const rank = a => (a.l === 1 ? 20 : 0) + (W[a.f] || 0) - (a.g === "TSP Animate" ? 2 : 0);
  return out.sort((x, y) => rank(y) - rank(x));
}
function paintSeg() {
  root.querySelectorAll("[data-preset]").forEach(b => b.classList.toggle("on", b.dataset.preset === S.preset));
  root.querySelectorAll("[data-lang]").forEach(b => b.classList.toggle("on", b.dataset.lang === LANG));
  root.querySelectorAll("[data-lay]").forEach(b => b.classList.toggle("on", b.dataset.lay === LAYOUT));
  root.querySelectorAll(".kb-tools [data-layer]").forEach(b => b.classList.toggle("on", b.dataset.layer === S.layer));
  root.querySelectorAll("[data-ctx]").forEach(b => b.classList.toggle("on", b.dataset.ctx === S.ctx));
  root.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("on", b.dataset.filter === S.filter));
}
function paint() { paintSeg(); paintKeys(); paintSide(); paintList(); paintConf(); }

/* ---------- Çakışma kontrolü ---------- */
// Tek oyunculu ya da Arma'nın kendi içinde çözdüğü eylemler uyarı üretmez
const QUIET = /^v:(TimeInc|TimeDec|TeamSwitch|NetworkStats|Swim|Aim|ShowMap|HideMap|LockTarget|LockEmpty|RevealTarget|GunElev|Look|Zeroing|MoveUp|MoveDown|CloseContext|ActionInMap|ActionFreeLook)/;
const keyId = b => slotOf(b) + "|" + layerOf(b);
const isMod = a => !isV(a.id) || /Improved Melee|Enhanced Movement|Sniper Utils/.test(a.g);
const recTpl = () => S.preset === "own" ? (S.recTpl || store.get("phx-kb-preset") || "vanilla") : S.preset;
const rec = a => norm(a.id, a.lock || D.presets[recTpl()][a.id] || []);
const sig = (id, bl) => JSON.stringify(denorm(id, bl.map(b => { const c = Object.assign({}, b); delete c.raw; return c; })).map(String).sort());
function conflicts() {
  const out = { err: [], warn: [], empty: [], diff: [] };
  const fix = (f, main = true) => { S.fixList.push(f); if (main) S.fixMain.push(f); return S.fixList.length - 1; };
  S.fixList = []; S.fixMain = [];
  // IMS ile TacSalmon Dipçik aynı tuşta olmamalı
  const bs = A["c:tacsalmon buttstroke$salmon_buttstroke"];
  if (bs) {
    const bb = S.binds[bs.id];
    D.actions.filter(a => a.id.startsWith("v:WBK_IMS")).forEach(a => S.binds[a.id].forEach(y => {
      if (bb.some(b => sameB(b, y))) out.err.push({ t: `${NM(bs)} ile Improved Melee System — ${NM(a)} aynı tuşta: ${bName(y)}. Dipçik basınca IMS saldırısı da çalışır.`,
        show: keyId(y), fix: fix(() => { S.binds[a.id] = S.binds[a.id].filter(z => !sameB(z, y)); }), fl: `${NM(a)} tuşunu kaldır` });
    }));
  }
  D.actions.forEach(a => {
    if (a.lock || !(a.req || a.l === 1)) return;
    const r = rec(a), has = S.binds[a.id].length, rn = r.map(bName).join(", ");
    const apply = r.length ? fix(() => { S.binds[a.id] = JSON.parse(JSON.stringify(r)); }) : null;
    if (!has && a.req) out.err.push({ t: `${NM(a)} atanmamış. Bu tuş zorunlu.`, act: a.id, fix: apply, fl: r.length ? "Öneriyi uygula: " + rn : "" });
    else if (!has) out.empty.push({ a, fix: apply, rn });
    else if (r.length && sig(a.id, S.binds[a.id]) !== sig(a.id, r)) out.diff.push({ a, fix: apply, rn });
  });
  const map = new Map();
  for (const a of D.actions) {
    if (a.x !== "inf" || QUIET.test(a.id) || a.lock) continue;
    for (const b of S.binds[a.id]) { if (b.o || b.xmod) continue; const k = keyId(b); if (!map.has(k)) map.set(k, { b, acts: [] }); const e = map.get(k); if (!e.acts.includes(a)) e.acts.push(a); }
  }
  for (const [k, e] of map) {
    const watched = e.acts.filter(a => a.l || changed(a.id));
    if (!watched.length || e.acts.length < 2) continue;
    const pairs = watched.flatMap(w => e.acts.filter(o => o !== w && o.g !== w.g && (isMod(w) || isMod(o))).map(o => [w, o]));
    if (!pairs.length) continue;
    const acts = [...new Set(pairs.flat())], drop = acts.filter(a => !a.l && !a.req);
    out.warn.push({ k, b: e.b, acts, drop: drop.length && drop.length < acts.length ? fix(() => drop.forEach(a => { S.binds[a.id] = S.binds[a.id].filter(z => keyId(z) !== k); }), false) : null,
      dl: drop.map(NM).join(", ") });
  }
  return out;
}
function paintConf() {
  const el = $(".kb-conf", root); if (!el) return;
  const c = conflicts(), nw = c.warn.length + c.empty.length + c.diff.length, n = c.err.length + nw, wasOpen = el.open;
  const fixable = c.err.concat(c.empty, c.diff).filter(x => x.fix != null).length;
  const fx = S.preset === "own" && S.fixed.length ? `<div class="cf-fix"><b>Profilinde topluluk kurallarına göre düzeltilenler (${S.fixed.length}):</b> ${S.fixed.slice(0, 12).map(a => esc(NM(a))).join(", ")}${S.fixed.length > 12 ? " …" : ""}</div>` : "";
  const fb = (i, l) => i != null ? `<button class="kr-sm cf-fixb" data-fix="${i}">${esc(l || "Düzelt")}</button>` : "";
  el.className = "kb-conf" + (c.err.length ? " has-err" : n ? " has-warn" : " ok");
  el.innerHTML = `<summary><span>${c.err.length ? "⛔" : n ? "⚠" : "✓"} Çakışma kontrolü</span><span class="cf-cnt">${c.err.length ? c.err.length + " hata · " : ""}${nw ? nw + " uyarı" : c.err.length ? "" : "sorun yok"}</span></summary>
    <div class="cf-body">
    <div class="cf-top">${S.preset === "own" ? `<span>Öneriler şu düzene göre:</span><div class="kb-seg">${[["vanilla", "Vanilla"], ["fps", "Modern FPS"]].map(([k, t]) => `<button data-rec="${k}" class="${recTpl() === k ? "on" : ""}">${t}</button>`).join("")}</div>` : `<span>Öneriler: ${S.preset === "fps" ? "Modern FPS" : "Vanilla"} düzeni</span>`}
      ${fixable ? `<button class="btn cf-all" data-fix="all">Hepsini düzelt (${fixable})</button>` : ""}</div>
    ${fx}
    ${c.err.map(x => `<div class="cf-row cf-err"><span>${esc(x.t)}</span><span class="cf-b">${x.show ? `<button class="kr-sm" data-show="${x.show}">Göster</button>` : ""}${fb(x.fix, x.fl)}</span></div>`).join("")}
    ${c.empty.map(x => `<div class="cf-row cf-empty"><span>Atanmamış önemli tuş: <b>${esc(NM(x.a))}</b> <small>(${esc(GN(x.a))})</small></span><span class="cf-b">${fb(x.fix, "Öneriyi uygula: " + x.rn)}<button class="kr-sm" data-assign="${esc(x.a.id)}">Tuş ata</button></span></div>`).join("")}
    ${c.diff.map(x => `<div class="cf-row cf-diff"><span>Önerilenden farklı: <b>${esc(NM(x.a))}</b> <small>(${esc(GN(x.a))})</small> — şu an ${esc(S.binds[x.a.id].map(bName).join(", "))}</span><span class="cf-b">${fb(x.fix, "Öneri: " + x.rn)}</span></div>`).join("")}
    ${c.warn.map(x => `<div class="cf-row"><span><b>${esc(bName(x.b))}</b> — ${x.acts.map(a => esc(NM(a)) + ` <small>(${esc(GN(a))})</small>`).join(" ↔ ")}</span><span class="cf-b"><button class="kr-sm" data-show="${x.k}">Göster</button>${x.drop != null ? `<button class="kr-sm cf-fixb" data-fix="${x.drop}" title="${esc(x.dl)}">Diğerinden kaldır</button>` : ""}</span></div>`).join("")}
    ${n ? '<p class="cf-n">Uyarılar her zaman sorun değildir: bazı tuşlar farklı durumlarda çalışır (örn. sadece ipteyken). "Hepsini düzelt" hataları ve öneri farklarını düzeltir; diğer çakışmalara sen karar verirsin.</p>' : '<p class="cf-n">Önemli tuşlarında ve değiştirdiklerinde çakışma yok.</p>'}</div>`;
  el.open = wasOpen || !!c.err.length || !!S.confOpen;
  S.confOpen = false;
}
function tileHTML(slot, label, style) {
  const acts = onSlot(slot, S.layer), a0 = acts[0];
  const cls = ["kb-k"]; if (a0) cls.push("f-" + a0.f, "has"); if (acts.some(a => a.l === 1)) cls.push("imp");
  if (S.sel === slot) cls.push("sel"); if (acts.length > 1) cls.push("multi");
  const isMod = S.layer && slot === "k" + MODDIK[S.layer[0]];
  if (isMod) cls.push("held");
  return `<button class="${cls.join(" ")}" data-key="${slot}" style="${style}" title="${esc(label + (acts.length ? " — " + acts.map(NM).join(", ") : ""))}">
    <span class="kl">${esc(label)}</span>${a0 ? `<span class="ka">${esc(NM(a0))}</span>${acts.length > 1 ? `<span class="kn">+${acts.length - 1}</span>` : ""}` : ""}</button>`;
}
function paintKeys() {
  const U = 23.5;
  $(".kb-board", root).innerHTML = KEYS.map(k => tileHTML("k" + k.d, dikName(k.d),
    `left:${k.x / U * 100}%;top:${k.y / 6.25 * 100}%;width:calc(${k.w / U * 100}% - 4px);height:calc(${k.h / 6.25 * 100}% - 4px)`)).join("");
  const ms = [["m0", "Sol Tık"], ["m2", "Orta Tık"], ["m1", "Sağ Tık"], ["w4", "Tekerlek ↑"], ["w5", "Tekerlek ↓"], ["m3", "Mouse 4"], ["m4", "Mouse 5"]];
  $(".kb-mouse", root).innerHTML = '<span class="kb-mt">FARE</span>' + ms.map(([s, l]) => tileHTML(s, l, "")).join("");
}
function slotLabel(slot) { return slot[0] === "k" ? dikName(+slot.slice(1)) : slot[0] === "m" ? MOUSE[+slot.slice(1)] : AXIS[+slot.slice(1)]; }
function paintSide() {
  const side = $(".kb-side", root);
  if (!S.sel) { side.innerHTML = `<h3>Bir tuşa tıkla</h3><p>Klavyede bir tuşa tıklayınca o tuşa (seçili katmanda) bağlı eylemler burada listelenir. Üstten <b>Shift / Ctrl / Alt / 2×</b> katmanını seçerek kombinasyonları görebilirsin.</p>
    <p class="kb-hint">Renkli kenarlı tuşlar <b>önemli</b> eylem içerir. Kilitli eylemler topluluk kuralıdır ve değiştirilemez.</p>`; return; }
  const lay = { "": "", S: "Shift + ", C: "Ctrl + ", A: "Alt + ", "2": "2× " }[S.layer];
  const acts = onSlot(S.sel, S.layer, true);
  side.innerHTML = `<h3>${esc(lay + slotLabel(S.sel))}</h3>` + (acts.length ? acts.map(rowHTML).join("") : "<p>Bu tuşa bağlı eylem yok.</p>");
}
function rowHTML(a) {
  const bl = S.binds[a.id], lock = !!a.lock, ch = changed(a.id), last = a.req && bl.length <= 1;
  const pn = a.pn && a.pn[S.preset] ? a.pn[S.preset] : "";
  const note = [a.note, pn].filter(Boolean).join(" ");
  return `<div class="kb-row${lock ? " lock" : a.req ? " req" : a.l === 1 ? " imp" : ""}${ch ? " chg" : ""}" data-act="${esc(a.id)}">
    <div class="kr-h"><span class="kr-n">${esc(NM(a))}</span><span class="kr-g">${esc(GN(a))}</span>${lock || a.req ? '<span class="kr-b b-lock">ZORUNLU</span>' : a.l === 1 ? '<span class="kr-b b-imp">ÖNEMLİ</span>' : ""}${ch ? '<span class="kr-b b-chg">DEĞİŞTİ</span>' : ""}</div>
    <div class="kr-k">${bl.length ? bl.map((b, i) => `<span class="chip">${lock ? esc(bName(b)) : `<button data-op="edit" data-i="${i}" title="Değiştir">${esc(bName(b))}</button>${last ? "" : `<button data-op="del" data-i="${i}" class="x" aria-label="Kaldır">×</button>`}`}</span>`).join("") : `<span class="chip none">${lock ? "Atama yok (kural)" : "Atanmamış"}</span>`}
      ${lock ? "" : `<button data-op="add" class="kr-add" title="Tuş ekle">+ Tuş</button>${bl.length && !a.req ? '<button data-op="clear" class="kr-sm">Temizle</button>' : ""}${ch ? '<button data-op="reset" class="kr-sm">↺ Geri al</button>' : ""}`}</div>
    ${note ? `<p class="kr-note">${esc(note)}</p>` : ""}</div>`;
}
function paintList() {
  const q = low(S.q.trim());
  let list = D.actions.filter(passes);
  const groups = new Map();
  list.forEach(a => { if (!groups.has(a.g)) groups.set(a.g, []); groups.get(a.g).push(a); });
  const keys = [...groups.keys()].sort((x, y) => score(groups.get(y)) - score(groups.get(x)) || x.localeCompare(y, "tr"));
  $(".kb-groups", root).innerHTML = keys.length ? keys.map(g => {
    const items = groups.get(g), open = S.open[g] != null ? S.open[g] : (q || S.filter === "chg" || ((S.filter === "imp" || S.filter === "imp1") && items.length <= 12));
    return `<details class="kb-grp"${open ? " open" : ""} data-g="${esc(g)}"><summary><span>${esc(GN(items[0]))}</span><span class="cnt">${items.length}</span></summary>${open ? items.map(rowHTML).join("") : ""}</details>`;
  }).join("") : `<p class="kb-empty">${S.filter === "chg" ? "Henüz bir değişiklik yapmadın." : "Sonuç yok."}</p>`;
  root.querySelectorAll(".kb-grp").forEach(d => d.addEventListener("toggle", () => {
    const g = d.dataset.g; S.open[g] = d.open;
    if (d.open && !d.querySelector(".kb-row")) d.insertAdjacentHTML("beforeend", groups.get(g).map(rowHTML).join(""));
  }));
}
const score = items => items.some(a => a.l === 2) * 2 + items.some(a => a.l === 1) * 3 + (items[0].x === "inf") * 1;

/* ---------- Tuş yakalama ---------- */
function capOpen(id, idx) {
  const a = A[id], cur = idx >= 0 ? S.binds[id][idx] : null;
  S.cap = { id, idx, b: cur ? Object.assign({}, cur) : null, mods: cur && cur.mods || "", dbl: !!(cur && cur.dbl), click: !!(cur && cur.click) };
  delete (S.cap.b || {}).raw;
  const box = $(".kb-cap", root); box.hidden = false;
  capPaint();
  box.querySelector(".kc-pad").focus();
}
function capPaint() {
  const c = S.cap, a = A[c.id], box = $(".kb-cap", root), v = isV(c.id);
  const b = c.b ? Object.assign({}, c.b, { mods: c.mods || undefined, dbl: v && c.dbl && c.b.k != null || undefined, click: c.b.m != null && c.click || undefined }) : null;
  const clash = b ? D.actions.filter(x => x.id !== c.id && (x.x === a.x || x.x === "inf" || a.x === "inf") && S.binds[x.id].some(y => sameB(y, b))) : [];
  box.innerHTML = `<div class="kc-win" role="dialog" aria-label="Tuş ata">
    <p class="kc-t">${esc(NM(a))} <small>${esc(GN(a))}</small></p>
    <div class="kc-pad" tabindex="0">${b ? `<b>${esc(bName(b))}</b>` : "Bir tuşa bas, fareyle tıkla ya da yukarıdaki klavyeden seç…"}</div>
    <div class="kc-opts">
      ${["S", "C", "A"].map(m => `<label><input type="checkbox" data-m="${m}" ${c.mods.includes(m) ? "checked" : ""}> ${{ S: "Shift", C: "Ctrl", A: "Alt" }[m]}</label>`).join("")}
      ${v ? `<label><input type="checkbox" data-dbl ${c.dbl ? "checked" : ""}> 2× (çift dokunuş)</label><label><input type="checkbox" data-click ${c.click ? "checked" : ""}> Fare: kısa tık</label>` : ""}
    </div>
    ${v ? '<p class="kc-n">Arma\'nın kendi tuşlarında tek bir değiştirici (Shift, Ctrl ya da Alt) kullanılabilir.</p>' : ""}
    ${clash.length ? `<div class="kc-clash"><b>Bu tuş şunlarda da kullanılıyor:</b> ${clash.map(x => esc(NM(x)) + ' <small>(' + esc(GN(x)) + ")</small>").join(", ")}
       <label><input type="checkbox" data-steal> Onlardan kaldır</label></div>` : ""}
    <div class="kc-btns"><button class="btn ghost" data-cap="no">Vazgeç</button><button class="btn" data-cap="ok" ${b ? "" : "disabled"}>Kaydet</button></div></div>`;
  box.querySelector(".kc-pad").focus();
  S.cap.final = b; S.cap.clash = clash;
}
function capSet(b) { const c = S.cap; if (!c) return; c.b = b; capPaint(); }
function capClose() { S.cap = null; const box = $(".kb-cap", root); box.hidden = true; box.innerHTML = ""; }
document.addEventListener("keydown", e => {
  if (!S || !S.cap || !root || !root.isConnected) return;
  if (e.target.closest && e.target.closest(".kc-opts")) return;
  e.preventDefault(); e.stopPropagation();
  if (e.code === "Escape" && !e.shiftKey && !e.ctrlKey) return capClose();
  const d = CODE2DIK[e.code]; if (!d) return;
  const isMod = modOf(d);
  if (isMod) { S.cap.pendMod = d; return; }   // tek başına değiştirici: bırakınca tuş olarak al
  S.cap.pendMod = null;
  const mods = (e.shiftKey ? "S" : "") + (e.ctrlKey ? "C" : "") + (e.altKey ? "A" : "");
  S.cap.mods = isV(S.cap.id) ? mods.slice(0, 1) : mods;
  capSet({ k: d });
}, true);
document.addEventListener("keyup", e => {
  if (!S || !S.cap || !S.cap.pendMod) return;
  const d = CODE2DIK[e.code]; if (d === S.cap.pendMod) { S.cap.mods = ""; capSet({ k: d }); S.cap.pendMod = null; }
}, true);
document.addEventListener("mousedown", e => {
  if (!S || !S.cap || !e.target.closest || !e.target.closest(".kc-pad")) return;
  e.preventDefault(); capSet({ m: e.button === 1 ? 2 : e.button === 2 ? 1 : e.button });
}, true);
document.addEventListener("contextmenu", e => { if (S && S.cap && e.target.closest && e.target.closest(".kc-pad")) e.preventDefault(); }, true);
document.addEventListener("wheel", e => { if (S && S.cap && e.target.closest && e.target.closest(".kc-pad")) { e.preventDefault(); capSet({ w: e.deltaY < 0 ? 4 : 5 }); } }, { capture: true, passive: false });
document.addEventListener("change", e => {
  if (!S || !S.cap || !e.target.closest(".kb-cap")) return;
  const t = e.target, c = S.cap;
  if (t.dataset.m) { const v = isV(c.id); let m = c.mods.replace(t.dataset.m, ""); if (t.checked) m = v ? t.dataset.m : "SCA".split("").filter(x => (m + t.dataset.m).includes(x)).join(""); c.mods = m; capPaint(); }
  if (t.hasAttribute("data-dbl")) { c.dbl = t.checked; capPaint(); }
  if (t.hasAttribute("data-click")) { c.click = t.checked; capPaint(); }
});
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-cap]"); if (!t || !S || !S.cap) return;
  if (t.dataset.cap === "no") return capClose();
  const c = S.cap, b = c.final; if (!b) return;
  if ($(".kb-cap [data-steal]", root) && $(".kb-cap [data-steal]", root).checked)
    c.clash.forEach(x => { if (x.lock) return; const r = S.binds[x.id].filter(y => !sameB(y, b)); if (!x.req || r.length) S.binds[x.id] = r; });
  const bl = S.binds[c.id];
  if (c.idx >= 0) bl[c.idx] = b; else if (!bl.some(y => sameB(y, b))) bl.push(b);
  capClose(); saveDraft(); paint();
});

/* ---------- Kendi profilini yükleme ---------- */
function ownOpen() {
  const m = document.createElement("div"); m.className = "kb-modal";
  m.innerHTML = `<div class="kc-win km-win" role="dialog" aria-label="Kendi profilini yükle">
    <button class="km-x" aria-label="Kapat">×</button>
    <p class="kc-t">Kendi profilini yükle</p>
    <label class="km-drop"><input type="file" accept=".zip,.Arma3Profile" multiple hidden>
      <b>Profil .zip dosyasını buraya sürükle</b><span>ya da tıklayıp seç</span></label>
    <p class="km-err" hidden></p>
    <ol class="km-steps">
      <li><b>Arma 3'ü kapat.</b> Oyun açıkken profil dosyaları güncel olmayabilir.</li>
      <li><b>Belgeler\\Arma 3 - Other Profiles\\</b> klasörünü aç.</li>
      <li>Kendi profilinin klasörüne (profil adınla aynı isimde) <b>sağ tıkla</b> → <b>Gönder → Sıkıştırılmış (zip) klasör</b>. Windows 11'de: <b>ZIP dosyasına sıkıştır</b>.</li>
      <li>Oluşan .zip dosyasını buraya sürükle.</li>
    </ol>
    <div class="km-warn"><b>Dikkat:</b> Klasörün <u>kendisini</u> zip'le; içindekileri başka bir yere kopyalayıp taşıma, dosya adlarını değiştirme. Orijinal klasörün olduğu gibi yerinde kalsın — editör sadece zip'i okur, hiçbir şeyi sunucuya göndermez.
      <br>Profil klasörünü <b>Other Profiles</b>'da bulamıyorsan ana profilin <b>Belgeler\\Arma 3\\</b> içindedir: oradaki <b>.Arma3Profile</b> ve <b>.vars.Arma3Profile</b> dosyalarını birlikte seçip yükleyebilirsin.</div>
  </div>`;
  document.body.appendChild(m);
  const close = () => { m.remove(); document.removeEventListener("keydown", esc_); };
  const esc_ = e => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", esc_);
  m.addEventListener("click", e => { if (e.target === m || e.target.closest(".km-x")) close(); });
  const drop = m.querySelector(".km-drop"), err = m.querySelector(".km-err");
  const take = async files => {
    err.hidden = true; drop.classList.add("busy");
    try { await loadOwn(files); close(); }
    catch (x) { err.textContent = x.message; err.hidden = false; }
    drop.classList.remove("busy");
  };
  drop.querySelector("input").addEventListener("change", e => take([...e.target.files]));
  ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => take([...e.dataTransfer.files]));
}
// files: File listesi (.zip ya da iki profil dosyası)
async function loadOwn(files) {
  let list = files.map(f => ({ name: f.name, path: f.name, text: () => f.text(), buf: () => f.arrayBuffer() }));
  const zf = files.find(f => /\.zip$/i.test(f.name));
  if (zf) {
    await loadZip();
    const z = await JSZip.loadAsync(zf);
    list = Object.values(z.files).filter(e => !e.dir && !/(^|\/)Saved\//i.test(e.name)).map(e => ({ name: e.name.split("/").pop(), path: e.name, text: () => e.async("string"), buf: () => e.async("arraybuffer") }));
  }
  const isVars = n => /\.vars\.Arma3Profile$/i.test(n);
  const profs = list.filter(f => /\.Arma3Profile$/i.test(f.name) && !isVars(f.name));
  if (!profs.length && !list.some(f => isVars(f.name)))
    throw new Error(zf ? "Bu zip'te Arma profil dosyası yok. Profil klasörünün kendisini zip'lediğinden emin ol." : "Profil dosyası bulunamadı (.Arma3Profile / .vars.Arma3Profile).");
  const prof = profs[0], base = (prof ? prof.name : list.find(f => isVars(f.name)).name).replace(/(\.vars)?\.Arma3Profile$/i, "");
  const vars = list.find(f => isVars(f.name) && f.name.toLowerCase() === (base + ".vars.Arma3Profile").toLowerCase()) || list.find(f => isVars(f.name));
  const own = { fname: base, name: b2u(unescape(base)), binds: {} };
  try {
    if (prof) { own.prof = await prof.text(); Object.assign(own.binds, profRead(own.prof)); }
    if (vars) {
      own.vars = await vars.buf(); const reg = regRead(rapLoad(own.vars));
      for (const k in reg) own.binds["c:" + k] = cbaClean(reg[k]);
    }
  } catch (x) { throw new Error("Dosya okunamadı: " + x.message); }
  own.missing = !prof ? ".Arma3Profile" : !vars ? ".vars.Arma3Profile" : "";
  S.own = own; S.confOpen = true;
  render(); resetState("own"); paint();
}

/* ---------- İndirme ---------- */
let zipP = null;
function loadZip() {
  if (window.JSZip) return Promise.resolve();
  return zipP || (zipP = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); }));
}
function download() {
  const tpl = S.preset === "own" ? "vanilla" : S.preset, own = S.own;
  const box = $(".kb-cap", root); box.hidden = false;
  const def = own ? own.name + " PHX" : (store.get("phx-kb-name") || D.files[tpl].name);
  box.innerHTML = `<div class="kc-win" role="dialog" aria-label="Profil adı">
    <p class="kc-t">Profil ismi ne olsun?</p>
    ${own ? `<div class="kc-choice">
      <label><input type="radio" name="kc-mode" value="same" checked> <span><b>Kendi adı: ${esc(own.name)}</b><small>Mevcut profilinin üzerine yazarsın; oyunda aynı profil olarak açılır.</small></span></label>
      <label><input type="radio" name="kc-mode" value="new"> <span><b>Yeni bir isim koy</b><small>Ayarlarınla birlikte yeni bir profil olur; eski profilin olduğu gibi kalır.</small></span></label>
    </div>` : ""}
    <input class="kb-q kc-name" maxlength="32" value="${esc(def)}" aria-label="Profil adı" ${own ? "hidden" : ""}>
    <p class="kc-n kc-nhelp" ${own ? "hidden" : ""}>Oyunda Profil menüsünde bu isimle görünür. Harf, rakam, boşluk, - ve _ kullanabilirsin.</p>
    <div class="kc-btns"><button class="btn ghost" data-nm="no">Vazgeç</button><button class="btn" data-nm="ok">İndir</button></div></div>`;
  const inp = box.querySelector(".kc-name");
  const mode = () => own ? box.querySelector("[name=kc-mode]:checked").value : "new";
  box.querySelectorAll("[name=kc-mode]").forEach(r => r.onchange = () => {
    const nw = mode() === "new"; inp.hidden = !nw; box.querySelector(".kc-nhelp").hidden = !nw; if (nw) { inp.focus(); inp.select(); }
  });
  if (!own) { inp.focus(); inp.select(); }
  const close = () => { box.hidden = true; box.innerHTML = ""; };
  const go = () => {
    if (mode() === "same") { close(); return build(null); }
    const n = inp.value.replace(/[^\p{L}\p{N} _-]/gu, "").replace(/\s+/g, " ").trim();
    if (!n) { inp.focus(); return; }
    if (!own) store.set("phx-kb-name", n);
    close(); build(n);
  };
  box.querySelector("[data-nm=ok]").onclick = go;
  box.querySelector("[data-nm=no]").onclick = close;
  inp.onkeydown = e => { if (e.key === "Enter") go(); if (e.key === "Escape") close(); };
}
async function build(pname) {
  const btn = $(".kb-dl", root); btn.disabled = true; const old = btn.textContent; btn.textContent = "Hazırlanıyor…";
  try {
    await loadZip();
    const tpl = S.preset === "own" ? (store.get("phx-kb-preset") || "vanilla") : S.preset, f = D.files[tpl];
    const get = (p, bin) => fetch(BASE + f.dir + "/" + p).then(r => { if (!r.ok) throw new Error(p); return bin ? r.arrayBuffer() : r.text(); });
    const own = S.preset === "own" || S.own ? S.own : null;
    const name = pname || own.name, renamed = !!(own && pname);
    const ptext = own && own.prof ? own.prof : await get(f.name + ".Arma3Profile");
    const vbuf = own && own.vars ? own.vars : await get(f.name + ".vars.Arma3Profile", true);
    const vb = {}, cb = {};
    for (const a of D.actions) { const v = denorm(a.id, S.binds[a.id]); if (isV(a.id)) vb[a.id] = v; else cb[a.id.slice(2)] = v; }
    const outProf = profWrite(ptext, vb);
    const rr = rapLoad(vbuf); regWrite(rr, cb); const outVars = rapDump(rr);
    // kontrol: yazdığımızı geri okuyup karşılaştır
    const back = regRead(rapLoad(outVars.buffer)); for (const k in cb) if (JSON.stringify(cbaClean(back[k])) !== JSON.stringify(cb[k])) throw new Error("Doğrulama başarısız: " + k);
    const z = new JSZip(), fn = own && !pname ? own.fname : encodeURIComponent(name), dir = z.folder(fn);
    dir.file(fn + ".Arma3Profile", outProf);
    dir.file(fn + ".vars.Arma3Profile", outVars);
    if (!own) dir.file("Saved/steam/meta/cacheItems.map", await get("Saved/steam/meta/cacheItems.map", true));
    z.file("BENIOKU.txt", readme(name, fn, own ? (renamed ? "renamed" : "same") : "", tpl));
    const blob = await z.generateAsync({ type: "blob", compression: "DEFLATE" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "PHX_TusProfili_" + (own ? "Kendi" : tpl === "fps" ? "ModernFPS" : "Vanilla") + ".zip"; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  } catch (err) { alert("Profil hazırlanamadı: " + err.message); }
  btn.disabled = false; btn.textContent = old;
}
function readme(name, n, mode, tpl) {
  const nl = "\r\n", same = mode === "same";
  return [
    "PHOENIX GROUP — ARMA 3 TUŞ PROFİLİ", "",
    mode === "same" ? "Bu zip senin kendi profilinden üretildi. Sadece tuş atamaların değişti; grafik, zorluk, kimlik ve CBA ayarların aynen duruyor."
    : mode === "renamed" ? "Bu zip senin kendi profilinden, yeni bir isimle (" + name + ") üretildi. Ayarların aynen taşındı, sadece tuşlar değişti. Eski profilin olduğu gibi duruyor."
    : "Başlangıç düzeni: " + (tpl === "fps" ? "Modern FPS" : "Vanilla") + ". Bu yeni bir profil olarak gelir (grafik ve zorluk ayarları da bu profildekilerdir).", "",
    "KURULUM", "1) Arma 3'ü kapat.",
    same ? "2) Kendi profil klasörünü aç:  Belgeler\\Arma 3 - Other Profiles\\" + n + "\\   (ana profilinse: Belgeler\\Arma 3\\)"
         : "2) Şu klasörü aç:  Belgeler\\Arma 3 - Other Profiles\\",
    same ? "3) Bu zip'teki " + n + " klasörünün içindeki iki dosyayı (" + n + ".Arma3Profile ve " + n + ".vars.Arma3Profile) oraya kopyala ve 'üzerine yaz' de. Dosya adlarını değiştirme. Siteye yüklediğin zip senin yedeğin; sorun olursa onu geri açman yeterli."
         : "3) Bu zip'teki " + n + " klasörünü olduğu gibi oraya kopyala. Klasörün ve dosyaların adını değiştirme.",
    same ? "4) Oyunu aç. Tuşların hazır." : "4) Oyunu aç, ana menüde Profil > " + name + " seç.", "",
    "NOTLAR", "- Kilitli (zorunlu) tuşlar topluluk kuralıdır; editörde değiştirilemez.",
    same ? "- Bir şey ters giderse siteye yüklediğin zip'teki dosyaları geri koyman yeterli." : "- Bu yeni bir profil; eski profilin olduğu gibi duruyor.",
    "- Editör: Phoenix Group web sitesi > Atölye > Tuş Profili", ""].join(nl);
}

window.PHX_KB = { init, _t: { rapLoad, rapDump, regRead, regWrite, profRead, profWrite, fromVanilla, toVanilla, fromCba, toCba, bName } };
})();
