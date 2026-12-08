/* =========================================================
   PHOENIX GROUP — ortak menü ve alt bilgi
   Menüye sayfa eklemek/çıkarmak için sadece NAV listesini düzenle.
   Ana başlığa tıklamak o sayfaya gider; alt menü fareyle üzerine gelince açılır.
   Alt menüde "sub" içeren öğeler (örn. Campaign grupları) oka tıklayınca açılıp kapanır.
   ========================================================= */
{
const DISCORD = "https://discord.gg/E3cv2ky9TG";
const UNITS = "https://units.arma3.com/unit/phoenix-community";

const NAV = [
  { t: "Ana Sayfa", h: "index.html" },
  { t: "Eğitim Rehberi", h: "egitim-rehberi.html", sub: [
    { t: "Saha Medikali", h: "egitim-saha-medikali.html" },
    { t: "Basit Operatör Kiti", h: "egitim-basit-operator-kiti.html" },
    { t: "CQB", h: "egitim-cqb.html" },
    { t: "Dalış Operasyonları", h: "egitim-dalis-operasyonlari.html" },
    { t: "Gece Operasyonları", h: "egitim-gece-operasyonlari.html" },
    { t: "Telsiz Eğitimi (ACRE2)", h: "egitim-telsiz-acre2.html" },
    { t: "Lojistik Kullanımı", h: "egitim-lojistik-kullanimi.html" },
    { t: "Sinyal ve Renkler", h: "egitim-sinyal-ve-renkler.html" }
  ]},
  { t: "Campaign'ler", h: "campaignler.html", sub: [
    { t: "2035", h: "campaign-2035.html", sub: [
      { t: "Operation East Wind", h: "campaign-2035-east-wind.html" }
    ]},
    { t: "1970-1990 Spetsnaz", h: "campaign-spetsnaz.html", sub: [
      { t: "Operation Entry", h: "campaign-spetsnaz-entry.html" },
      { t: "Operation Strike Hidden in Deep", h: "campaign-spetsnaz-strike-hidden-in-deep.html" }
    ]},
    { t: "1990-2007 USMC", h: "campaign-usmc.html", sub: [
      { t: "Operation Desert Storm", h: "campaign-usmc-desert-storm.html" },
      { t: "Operation Anaconda", h: "campaign-usmc-anaconda.html" },
      { t: "Operation Free Sahrani", h: "campaign-usmc-free-sahrani.html" }
    ]},
    { t: "WW2", h: "campaign-ww2.html" },
    { t: "PMC", h: "campaign-pmc.html", sub: [
      { t: "Operation Sombre", h: "campaign-pmc-sombre.html" },
      { t: "Operatörler (PMC)", h: "campaign-pmc-operatorler.html" }
    ]},
    { t: "Finnish Coastal Jaegers", h: "campaign-finnish-coastal-jaegers.html" }
  ]},
  { t: "Araçlar ve Lojistik", h: "araclar-ve-lojistik.html", sub: [
    { t: "Kara Araçları", h: "araclar-kara-araclari.html" },
    { t: "İkmaller", h: "araclar-ikmaller.html" }
  ]},
  { t: "Phoenix Nest", h: "phoenix-nest.html" },
  { t: "Operatörler", h: "operatorler.html", sub:
    ["Sugar","Hades","Skif","Belali","Maekan","Sanitater","Rommel","Marty","Nova","Oliver","Tubedis","Snake","Dream"]
      .map(n => ({ t: n, h: "operator-" + n.toLowerCase() + ".html" }))
  }
];
window.PHX_NAV = NAV;

let here = "";
const isHere = h => h.toLowerCase() === here;

const cur = h => isHere(h) ? ' aria-current="page"' : "";
const inTree = n => isHere(n.h) || (n.sub || []).some(inTree);
const subItem = n => {
  if (!n.sub) return `<li><a href="${n.h}"${cur(n.h)}>${n.t}</a></li>`;
  const open = inTree(n);
  return `<li class="kids${open ? " open" : ""}"><div class="row"><a href="${n.h}"${cur(n.h)}>${n.t}</a>
    <button type="button" class="kid-toggle" aria-expanded="${open}" aria-label="${n.t} alt sayfaları"></button></div>
    <ul>${n.sub.map(subItem).join("")}</ul></li>`;
};
const item = n => {
  if (!n.sub) return `<li class="${isHere(n.h) ? "on" : ""}"><a href="${n.h}"${cur(n.h)}>${n.t}</a></li>`;
  return `<li class="has-sub${inTree(n) ? " on" : ""}"><a href="${n.h}"${cur(n.h)}>${n.t}</a><button type="button" class="caret" aria-expanded="false" aria-label="${n.t} menüsünü aç"></button>
    <ul class="sub">${n.sub.map(subItem).join("")}</ul></li>`;
};

function chrome() {
here = (decodeURIComponent(location.pathname).split("/").pop() || "index.html").toLowerCase();
const header = document.getElementById("site-header");
if (header) {
  header.className = "top";
  header.innerHTML = `<div class="wrap">
    <a class="brand" href="index.html"><img src="images/logo.png" alt="" onerror="this.remove()">PHOENIX GROUP</a>
    <button class="burger" type="button" aria-label="Menüyü aç"><span></span></button>
    <ul class="menu">${NAV.map(item).join("")}</ul></div>`;
  header.querySelector(".burger").addEventListener("click", () => header.classList.toggle("show"));
  // ok düğmesi: dokunmatik ekranlarda ve klavyede alt menüyü açıp kapatır (masaüstünde hover zaten açar)
  header.querySelectorAll(".menu > li > .caret").forEach(b => b.addEventListener("click", () => {
    const li = b.parentElement, open = !li.classList.contains("open");
    header.querySelectorAll(".menu > li.open").forEach(x => { x.classList.remove("open"); x.querySelector(".caret").setAttribute("aria-expanded", "false"); });
    if (open) { li.classList.add("open"); b.setAttribute("aria-expanded", "true"); }
  }));
  // Campaign grupları: oka tıklayınca alt operasyonlar açılır/kapanır
  header.querySelectorAll(".kid-toggle").forEach(b => b.addEventListener("click", e => {
    e.stopPropagation();
    const li = b.closest("li.kids"), open = li.classList.toggle("open");
    b.setAttribute("aria-expanded", open);
  }));
}

const footer = document.getElementById("site-footer");
const TR_TXT = `<h3>Bilgilendirme 🇹🇷</h3>
      <p>Site üzerinde bulunan artworklerin çoğu çeşitli Arma 3 Artwork sunucularından alınmış ve yapımcılarının rızası alınmış bir şekilde paylaşılmıştır ve kendi artwork'lerin altına alıntılandırılmışlardır. Discord hesabını silen yapımcıların artworklerine alıntılandırılma yapılmamıştır. Eğer ki bir hata yapıldığını ya da izinsiz kullanım durumu olduğunu düşünüyorsanız, lütfen Discord üzerinden bizimle iletişime geçin.</p>
      <p>Saygılarla,<br>Phoenix Group Yönetimi.</p>`;
const EN_TXT = `<h3>Disclaimer 🇬🇧</h3>
      <p>Most of the artworks that are used on the website have been taken from various Arma Artwork servers with the permission of their authors, and they have been credited below their artworks. Authors who have deleted their accounts are left uncredited. If you think there is a mistake or unauthorized use of art, please contact us on Discord.</p>
      <p>Regards,<br>Phoenix Group Administration.</p>`;
const LINKS = `<a href="${DISCORD}" target="_blank" rel="noopener">Discord</a> · <a href="${UNITS}" target="_blank" rel="noopener">Arma 3 Units</a>`;
if (footer && here !== "index.html") {
  // alt sayfalar: ince şerit — ana sayfaya dön, açılır bilgilendirme, bağlantılar
  footer.className = "foot foot-slim";
  footer.innerHTML = `<div class="wrap">
    <a class="home-btn" href="index.html"><span aria-hidden="true">←</span> Ana sayfaya dön</a>
    <details class="disc">
      <summary>Bilgilendirme · Disclaimer</summary>
      <div class="disc-panel"><div>${TR_TXT}</div><div>${EN_TXT}</div></div>
    </details>
    <span class="slim-links"><span class="slim-brand">PHOENIX GROUP</span> ${LINKS}</span>
  </div>`;
} else if (footer) {
  footer.className = "foot";
  footer.innerHTML = `<div class="wrap">
    <div><h3>Bilgilendirme 🇹🇷</h3>
      <p>Site üzerinde bulunan artworklerin çoğu çeşitli Arma 3 Artwork sunucularından alınmış ve yapımcılarının rızası alınmış bir şekilde paylaşılmıştır ve kendi artwork'lerin altına alıntılandırılmışlardır. Discord hesabını silen yapımcıların artworklerine alıntılandırılma yapılmamıştır. Eğer ki bir hata yapıldığını ya da izinsiz kullanım durumu olduğunu düşünüyorsanız, lütfen Discord üzerinden bizimle iletişime geçin.</p>
      <p>Saygılarla,<br>Phoenix Group Yönetimi.</p></div>
    <div><h3>Disclaimer 🇬🇧</h3>
      <p>Most of the artworks that are used on the website have been taken from various Arma Artwork servers with the permission of their authors, and they have been credited below their artworks. Authors who have deleted their accounts are left uncredited. If you think there is a mistake or unauthorized use of art, please contact us on Discord.</p>
      <p>Regards,<br>Phoenix Group Administration.</p></div>
    <div class="copy"><span>PHOENIX GROUP</span>
      <span><a href="${DISCORD}" target="_blank" rel="noopener">Discord</a> · <a href="${UNITS}" target="_blank" rel="noopener">Arma 3 Units</a></span></div>
  </div>`;
}
}
chrome();
// açık bilgilendirme panelini dışarı tıklayınca kapat
document.addEventListener("click", e => { document.querySelectorAll(".foot-slim .disc[open]").forEach(d => { if (!d.contains(e.target)) d.open = false; }); });
document.addEventListener("click", e => { const h = document.getElementById("site-header"); if (h && !h.contains(e.target)) h.querySelectorAll(".menu > li.open").forEach(x => x.classList.remove("open")); });

/* =========================================================
   SOUNDCLOUD OYNATICI — sol altta, sayfa değişince de çalmaya devam eder
   SOUNDCLOUD: listenin numaralı adresi. En sağlam yol bu; profil adresli bağlantılar
   (soundcloud.com/kullanici/sets/liste) bazen oynatıcıda "geçersiz bağlantı" hatası veriyor.
   Numarayı bulmak için: SoundCloud'da listede Paylaş → Embed (Yerleştir) → koddaki
   "api.soundcloud.com/playlists/NUMARA" kısmı. (Liste: RandomZ — soundcloud.com/a-atay-gen-678632974/sets/randomz)
   GIRIS_EKRANI: true ise ilk girişte "giriş" ekranı çıkar; ziyaretçi tıklayınca
   müzik başlar (tarayıcılar tıklama olmadan sesli otomatik çalmaya izin vermez).
   ========================================================= */
const SOUNDCLOUD = "https://api.soundcloud.com/playlists/2341424703";
const GIRIS_EKRANI = true;
const KARISIK = true; // true: liste her oturumda yeniden karıştırılır, şarkılar tekrar etmeden rastgele çalar
// Giriş ekranının ve ana sayfa üst bölümünün arka plan videosu (sessiz döngü).
// Sitedeki bir dosya ("videos/arka-plan.mp4") ya da YouTube bağlantısı olabilir. Boş bırakılırsa fotoğraf kalır.
const ARKA_PLAN_VIDEO = "videos/arka-plan.mp4";

const store = { get: (k, s) => { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
                set: (k, v, s) => { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} } };
const scSrc = u => /^https:\/\/(on\.|m\.|api\.)?soundcloud\.com\//.test(u)
  ? "https://w.soundcloud.com/player/?url=" + encodeURIComponent(u) +
    "&color=%23ff6b1a&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false"
  : "";

let startMusic = () => {};
if (!document.getElementById("phx-player")) {
  const src = scSrc(SOUNDCLOUD);
  const box = document.createElement("aside");
  box.id = "phx-player";
  box.setAttribute("aria-label", "Müzik çalar");
  const minPref = store.get("phx-player-min");
  if (minPref === "1" || (minPref === null && innerWidth < 700)) box.classList.add("min"); // telefonda varsayılan küçük
  box.innerHTML = `<div class="pl-bar">
      <span class="pl-title"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3v10.6a4 4 0 1 0 2 3.4V7h4V3h-6Z"/></svg>Phoenix Radyo</span>
      <button type="button" class="pl-toggle" aria-label="Küçült" title="Küçült"></button>
    </div>
    <div class="pl-body">${src
      ? `<iframe id="phx-sc" src="${src}" title="SoundCloud oynatıcı" width="100%" height="166" scrolling="no" frameborder="no" allow="autoplay; encrypted-media"></iframe>`
      : `<p class="pl-empty">SoundCloud bağlantısı eklenmedi. <code>site.js</code> içindeki <code>SOUNDCLOUD</code> satırına bağlantını yapıştır.</p>`}</div>`;
  document.body.appendChild(box);
  const t = box.querySelector(".pl-toggle");
  const sync = () => { const min = box.classList.contains("min"); t.setAttribute("aria-label", min ? "Aç" : "Küçült"); t.title = min ? "Aç" : "Küçült"; };
  sync();
  box.querySelector(".pl-bar").addEventListener("click", () => { box.classList.toggle("min"); store.set("phx-player-min", box.classList.contains("min") ? "1" : "0"); sync(); });

  if (src) {
    // SoundCloud Widget API: giriş ekranından çalmayı başlatmak ve karışık çalma için
    let widget = null, ready = false, wantPlay = false;
    // karışık sıra: oturum başına bir kez karıştırılır (Fisher–Yates), sekme açık kaldıkça korunur
    let order = null, pos = 0, begun = false;
    const shuffle = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const saveOrder = () => store.set("phx-order", JSON.stringify({ order, pos }), true);
    const playAt = i => { widget.skip(order[i]); widget.play(); saveOrder(); };
    const start = () => {
      if (!ready) { wantPlay = true; return; }
      if (!KARISIK) { widget.play(); return; }
      begun = true;
      widget.getSounds(list => {
        const n = (list || []).length;
        if (n < 2) { widget.play(); return; }
        try { const o = JSON.parse(store.get("phx-order", true)); if (o && o.order.length === n) { order = o.order; pos = o.pos; } } catch (e) {}
        if (!order) { order = shuffle(n); pos = 0; }
        playAt(pos);
      });
    };
    const nextShuffled = () => {
      if (!order) return widget.next();
      pos++;
      if (pos >= order.length) { order = shuffle(order.length); pos = 0; } // liste bitince yeniden karıştır
      playAt(pos);
    };
    const api = document.createElement("script");
    api.src = "https://w.soundcloud.com/player/api.js";
    api.onload = () => {
      widget = window.SC.Widget(document.getElementById("phx-sc"));
      widget.bind(window.SC.Widget.Events.READY, () => { ready = true; if (wantPlay) start(); });
      // gömülmeye izin vermeyen bir parçada sıradakine geç
      widget.bind(window.SC.Widget.Events.ERROR, () => nextShuffled());
      // şarkı bitince sıradakine değil, karışık sıradaki sonrakine geç
      widget.bind(window.SC.Widget.Events.FINISH, () => { if (KARISIK) nextShuffled(); });
      // giriş ekranı kapalıyken ziyaretçi oynat'a bastığında da karışık sırayı başlat
      widget.bind(window.SC.Widget.Events.PLAY, () => { if (KARISIK && !begun) start(); });
    };
    document.head.appendChild(api);
    startMusic = start;
  }
}

/* =========================================================
   ARKA PLAN VİDEOSU — tek bir video katmanı: giriş ekranında tam ekran,
   ana sayfada hero alanında, diğer sayfalarda duraklatılmış ve gizli.
   Aynı iframe hiç yeniden yüklenmez; sadece yeri değişir, video kesilmez.
   ========================================================= */
const ytId = u => (String(u).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/) || [])[1] || "";
const LOCAL = /\.(mp4|webm)(\?.*)?$/i.test(ARKA_PLAN_VIDEO) ? ARKA_PLAN_VIDEO : "";
const VID = LOCAL || ytId(ARKA_PLAN_VIDEO);
let vidLayer = document.getElementById("phx-vid");
const ytCmd = f => {
  const v = vidLayer && vidLayer.querySelector("video");
  if (v) { if (f === "playVideo") v.play().catch(() => {}); else v.pause(); return; }
  const fr = vidLayer && vidLayer.querySelector("iframe");
  if (fr) fr.contentWindow.postMessage(JSON.stringify({ event: "command", func: f, args: [] }), "*");
};
function placeVideo(mode) {
  if (!VID) return;
  const hero = document.querySelector(".hero");
  mode = mode || (document.getElementById("phx-gate") && !document.getElementById("phx-gate").classList.contains("out") ? "gate" : hero ? "hero" : "off");
  if (mode !== "off" && !vidLayer) {
    vidLayer = document.createElement("div");
    vidLayer.id = "phx-vid";
    vidLayer.setAttribute("aria-hidden", "true");
    if (LOCAL) {
      vidLayer.innerHTML = `<video src="${LOCAL}" autoplay muted loop playsinline preload="auto" disablepictureinpicture></video>`;
      document.body.prepend(vidLayer);
      const v = vidLayer.querySelector("video");
      v.muted = true;
      v.addEventListener("playing", () => vidLayer.classList.add("playing"));
      v.addEventListener("error", () => vidLayer.classList.remove("playing"));
      v.play().catch(() => {});
    } else {
    const q = new URLSearchParams({ autoplay: 1, mute: 1, loop: 1, playlist: VID, controls: 0, disablekb: 1, playsinline: 1, rel: 0, iv_load_policy: 3, fs: 0, enablejsapi: 1, origin: location.origin });
    vidLayer.innerHTML = `<iframe src="https://www.youtube.com/embed/${VID}?${q}" title="Arka plan videosu" tabindex="-1" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    document.body.prepend(vidLayer);
    // video gerçekten oynamaya başlayınca görünür olur; hata olursa fotoğraf kalır
    const fr = vidLayer.querySelector("iframe");
    fr.addEventListener("load", () => fr.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "phx-vid" }), "*"));
    addEventListener("message", e => {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin) || e.source !== fr.contentWindow) return;
      let d; try { d = JSON.parse(e.data); } catch (_) { return; }
      const st = d.event === "onStateChange" ? d.info : d.info && d.info.playerState;
      if (st === 1) vidLayer.classList.add("playing");
      if (d.event === "onError") vidLayer.classList.remove("playing");
    });
    }
  }
  if (!vidLayer) return;
  vidLayer.dataset.mode = mode;
  if (mode === "hero") {
    vidLayer.style.top = hero.getBoundingClientRect().top + scrollY + "px";
    vidLayer.style.height = hero.offsetHeight + "px";
    document.documentElement.classList.add("has-vid");
  }
  if (mode === "off") ytCmd("pauseVideo"); else ytCmd("playVideo");
}
addEventListener("resize", () => placeVideo());

if (!document.getElementById("phx-gate") && GIRIS_EKRANI && store.get("phx-entered", true) !== "1") {
      const gate = document.createElement("div");
      gate.id = "phx-gate";
      gate.innerHTML = `<button type="button" aria-label="Siteye gir">
          <img src="images/logo.png" alt="" onerror="this.remove()">
          <strong>PHOENIX GROUP</strong>
          <span>Girmek için tıkla</span></button>`;
      document.body.appendChild(gate);
      document.documentElement.classList.add("gated");
      gate.addEventListener("click", () => {
        startMusic();
        store.set("phx-entered", "1", true);
        gate.classList.add("out");
        document.documentElement.classList.remove("gated");
        placeVideo();
        setTimeout(() => gate.remove(), 600);
      }, { once: true });
}
placeVideo();

/* =========================================================
   SIRADAKİ OPERASYON SAYACI — her Pazar 19:00 (Türkiye saati, UTC+3)
   Operasyon günü/saati değişirse OP_GUN (0 = Pazar) ve OP_SAAT'i düzenle.
   ========================================================= */
const OP_GUN = 0, OP_SAAT = 19;
function tickCountdown() {
  const els = document.querySelectorAll("[data-countdown]");
  if (!els.length) return;
  const tr = new Date(Date.now() + 3 * 3600e3); // Türkiye saati
  const t = new Date(Date.UTC(tr.getUTCFullYear(), tr.getUTCMonth(), tr.getUTCDate(), OP_SAAT, 0, 0));
  let add = (OP_GUN - tr.getUTCDay() + 7) % 7;
  if (add === 0 && tr >= t) add = 7;
  t.setUTCDate(t.getUTCDate() + add);
  let s = Math.max(0, Math.floor((t - tr) / 1000));
  const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  els.forEach(el => el.querySelectorAll("[data-u]").forEach(b => { b.textContent = String(v[b.dataset.u]).padStart(2, "0"); }));
}
if (!window.__phxTick) { window.__phxTick = setInterval(tickCountdown, 1000); }
tickCountdown();

/* =========================================================
   OPERATÖRLER — rütbeye göre filtre
   ========================================================= */
document.addEventListener("click", e => {
  const chip = e.target.closest("[data-filter]");
  if (!chip) return;
  const root = chip.closest("[data-roster]"), f = chip.dataset.filter;
  root.querySelectorAll("[data-filter]").forEach(c => { const on = c === chip; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
  const show = { mvp: f === "all", cmd: f === "all" || f === "cmd", ops: ["all", "sgt", "cpl", "pfc"].includes(f), res: f === "all" || f === "res" };
  root.querySelectorAll("[data-group]").forEach(g => { g.hidden = !show[g.dataset.group]; });
  root.querySelectorAll("[data-group='ops'] .id-card").forEach(c => { c.hidden = !(f === "all" || c.dataset.grp === f); });
});

/* =========================================================
   FOTOĞRAF BÜYÜTME — bağlantısı olmayan fotoğraflara tıklayınca tam ekran açar.
   Bağlantılı fotoğraflar (kartlar vb.), logo, menü, alt bilgi ve "no-zoom" işaretliler
   (operatör sayfalarındaki bayrak, rütbe nişanı ve kurs rozetleri) hariç.
   Ok tuşları: önceki/sonraki fotoğraf · Esc veya dışarı tıklama: kapat
   ========================================================= */
const ZOOM_SKIP = ".no-zoom, a, button, #site-header, .foot, #phx-player, #phx-gate, #phx-vid, #phx-lb, .hero";
function markZoomable() {
  document.querySelectorAll("img").forEach(img => {
    if (img.classList.contains("zoomable") || img.closest(ZOOM_SKIP)) return;
    img.classList.add("zoomable");
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", (img.alt ? img.alt + " — " : "") + "fotoğrafı büyüt");
  });
}
let lb = null, lbList = [], lbIdx = 0, lbBack = null;
function lbShow(i) {
  lbIdx = (i + lbList.length) % lbList.length;
  const src = lbList[lbIdx];
  const im = lb.querySelector(".lb-img");
  im.src = src.currentSrc || src.src;
  im.alt = src.alt || "";
  const cap = src.closest("figure") && src.closest("figure").querySelector("figcaption");
  lb.querySelector(".lb-cap").textContent = cap ? cap.textContent : (src.alt || "");
  lb.querySelector(".lb-count").textContent = lbList.length > 1 ? `${lbIdx + 1} / ${lbList.length}` : "";
  lb.classList.toggle("single", lbList.length < 2);
}
function lbOpen(img) {
  lbList = [...document.querySelectorAll("img.zoomable")].filter(x => x.offsetParent);
  if (!lb) {
    lb = document.createElement("div");
    lb.id = "phx-lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Büyütülmüş fotoğraf");
    lb.innerHTML = `<figure><img class="lb-img" alt=""><figcaption><span class="lb-cap"></span><span class="lb-count"></span></figcaption></figure>
      <button type="button" class="lb-btn lb-close" aria-label="Kapat">✕</button>
      <button type="button" class="lb-btn lb-prev" aria-label="Önceki fotoğraf">‹</button>
      <button type="button" class="lb-btn lb-next" aria-label="Sonraki fotoğraf">›</button>`;
    lb.addEventListener("click", e => {
      if (e.target.closest(".lb-prev")) return lbShow(lbIdx - 1);
      if (e.target.closest(".lb-next")) return lbShow(lbIdx + 1);
      if (e.target.classList.contains("lb-img")) return lbShow(lbIdx + 1);
      lbClose();
    });
  }
  document.body.appendChild(lb);
  lbBack = img;
  lbShow(Math.max(0, lbList.indexOf(img)));
  document.documentElement.classList.add("lb-open");
  requestAnimationFrame(() => lb.classList.add("in"));
  lb.querySelector(".lb-close").focus();
}
function lbClose() {
  if (!lb || !lb.isConnected) return;
  lb.classList.remove("in");
  document.documentElement.classList.remove("lb-open");
  lb.remove();
  if (lbBack && lbBack.isConnected) lbBack.focus({ preventScroll: true });
}
document.addEventListener("click", e => {
  const img = e.target.closest("img.zoomable");
  if (img) { e.preventDefault(); lbOpen(img); }
});
document.addEventListener("keydown", e => {
  if (lb && lb.isConnected) {
    if (e.key === "Escape") lbClose();
    else if (e.key === "ArrowRight") lbShow(lbIdx + 1);
    else if (e.key === "ArrowLeft") lbShow(lbIdx - 1);
    return;
  }
  const img = e.target.closest && e.target.closest("img.zoomable");
  if (img && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); lbOpen(img); }
});
markZoomable();

/* =========================================================
   SAYFA GEÇİŞİ — site içi bağlantılarda sayfayı yeniden yüklemek yerine
   sadece içeriği değiştirir; böylece müzik kesilmez.
   Dosyayı çift tıklayıp açınca (file://) tarayıcı buna izin vermez,
   o zaman normal geçiş yapılır.
   ========================================================= */
if (location.protocol !== "file:" && window.fetch && window.DOMParser && history.pushState) {
  const sameSite = a => a.origin === location.origin && /(\.html|\/)$/i.test(a.pathname);
  async function go(url, push) {
    let html;
    try { const r = await fetch(url); if (!r.ok) throw 0; html = await r.text(); }
    catch (e) { location.href = url; return; }
    const doc = new DOMParser().parseFromString(html, "text/html");
    document.title = doc.title;
    const player = document.getElementById("phx-player");
    const keep = el => el === player || el.id === "phx-gate" || el.id === "phx-vid";
    [...document.body.children].forEach(el => { if (!keep(el)) el.remove(); });
    [...doc.body.children].forEach(el => { if (el.tagName !== "SCRIPT") document.body.insertBefore(document.adoptNode(el), player); });
    if (push) history.pushState({}, "", url);
    lbClose();
    chrome();
    tickCountdown();
    markZoomable();
    document.documentElement.classList.remove("has-vid");
    placeVideo();
    const hash = new URL(url, location.href).hash;
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    target ? target.scrollIntoView() : window.scrollTo(0, 0);
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== "_self") || a.hasAttribute("download") || !sameSite(a)) return;
    if (a.pathname === location.pathname && a.hash) return;
    e.preventDefault();
    go(a.href, true);
  });
  window.addEventListener("popstate", () => go(location.href, false));
}
}
