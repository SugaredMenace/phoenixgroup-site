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
  { t: "Eğitim Rehberi", h: "egitim/index.html", sub: [
    { t: "Saha Medikali", h: "egitim/saha-medikali.html" },
    { t: "Basit Operatör Kiti", h: "egitim/basit-operator-kiti.html" },
    { t: "CQB", h: "egitim/cqb.html" },
    { t: "Dalış Operasyonları", h: "egitim/dalis-operasyonlari.html" },
    { t: "Gece Operasyonları", h: "egitim/gece-operasyonlari.html" },
    { t: "Telsiz Eğitimi (ACRE2)", h: "egitim/telsiz-acre2.html" },
    { t: "Lojistik Kullanımı", h: "egitim/lojistik-kullanimi.html" },
    { t: "Sinyal ve Renkler", h: "egitim/sinyal-ve-renkler.html" },
    { t: "Phoenix Nest", h: "phoenix-nest/index.html" }
  ]},
  { t: "Campaign'ler", h: "campaign/index.html", sub: [
    { t: "Ana Campaign", h: "campaign/index.html", sub: [
      { t: "2035", h: "campaign/2035/index.html", sub: [
        { t: "Operation East Wind", h: "campaign/2035/east-wind/index.html" },
        { t: "Operation Frostbite", h: "campaign/2035/frostbite/index.html" }
      ]},
      { t: "1970-1990 Spetsnaz", h: "campaign/spetsnaz/index.html", sub: [
        { t: "Operation Entry", h: "campaign/spetsnaz/entry/index.html" },
        { t: "Operation Strike Hidden in Deep", h: "campaign/spetsnaz/strike-hidden-in-deep.html" }
      ]},
      { t: "1990-2007 USMC", h: "campaign/usmc/index.html", sub: [
        { t: "Operation Desert Storm", h: "campaign/usmc/desert-storm/index.html" },
        { t: "Operation Anaconda", h: "campaign/usmc/anaconda/index.html" },
        { t: "Operation Free Sahrani", h: "campaign/usmc/free-sahrani/index.html" }
      ]},
      { t: "WW2", h: "campaign/ww2.html" },
      { t: "PMC", h: "campaign/pmc/index.html", sub: [
        { t: "Operation Sombre", h: "campaign/pmc/sombre.html" },
        { t: "Operatörler (PMC)", h: "campaign/pmc/operatorler.html" }
      ]},
      { t: "Finnish Coastal Jaegers", h: "campaign/finnish-coastal-jaegers.html" }
    ]},
    { t: "Funop", h: "campaign/funop/index.html", sub: [
      { t: "Operation Shinies", h: "campaign/funop/shinies.html" },
      { t: "Operation Cocainum", h: "campaign/funop/cocainum.html" },
      { t: "Operation Unknown", h: "campaign/funop/unknown.html" },
      { t: "Sound of da' Police", h: "campaign/funop/sound-of-da-police.html" },
      { t: "Operation Freedom", h: "campaign/funop/freedom.html" }
    ]},
    { t: "Ortak Operasyonlar", h: "campaign/ortak-operasyonlar/index.html", sub: [
      { t: "Operation Free Neptune", h: "campaign/ortak-operasyonlar/free-neptune.html" },
      { t: "Operation Safe Passage", h: "campaign/ortak-operasyonlar/safe-passage.html" },
      { t: "Operation Viper Strike", h: "campaign/ortak-operasyonlar/viper-strike.html" },
      { t: "Operation Homeland", h: "campaign/ortak-operasyonlar/homeland.html" },
      { t: "Operation Ghost Beacon", h: "campaign/ortak-operasyonlar/ghost-beacon.html" }
    ]}
  ]},
  { t: "Operatörler", h: "operatorler/index.html", sub:
    ["Sugar","Hades","Skif","Belali","Maekan","Sanitater","Rommel","Marty","Nova","Oliver","Tubedis","Pompur","Snake","Dream"]
      .map(n => ({ t: n, h: "operatorler/" + n.toLowerCase() + ".html" }))
  },
  { t: "Medya", h: "medya/index.html" },
  { t: "Atölye", h: "atolye/klavye.html", sub: [
    { t: "Tuş Profili", h: "atolye/klavye.html" }
  ]}
];
window.PHX_NAV = NAV;

// Sitenin kök adresi: site.js "assets/" klasöründe durduğu için bir üst klasör.
// Tüm bağlantılar buna göre hesaplanır; hangi klasör derinliğinde olursa olsun doğru çalışır.
if (location.protocol !== "file:" && /\.html$/.test(location.pathname) && !/\/404\.html$/.test(location.pathname))
  history.replaceState(history.state, "", location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "") + location.search + location.hash);
const ROOT = new URL("../", (document.currentScript && document.currentScript.src) || location.href).href;
// Temiz adresler: "egitim/cqb.html" → "egitim/cqb", "egitim/index.html" → "egitim/" (GitHub Pages ikisini de sunar)
const clean = h => h.replace(/(^|\/)index\.html(?=$|[?#])/, "$1").replace(/\.html(?=$|[?#])/, "");
const R = h => new URL(location.protocol === "file:" ? h : (clean(h) || "./"), ROOT).href;
const pathOf = u => new URL(u, location.href).pathname.replace(/index\.html$/, "").replace(/\.html$/, "");
const isHere = h => pathOf(R(h)) === pathOf(location.href);
let here = "";
// Bilgisayardan dosya olarak açınca (file://) temiz adresler klasör listesi açar:
// sayfadaki bağlantılara index.html / .html geri eklenir. Canlı sitede hiçbir şey değişmez.
if (location.protocol === "file:") {
  const fixFile = () => document.querySelectorAll("a[href]").forEach(a => {
    const h = a.getAttribute("href");
    if (!h || /^([a-z]+:|#|\/\/)/i.test(h)) return;
    const m = h.match(/^([^?#]*)(.*)$/), p = m[1];
    if (!p) return;
    if (p.endsWith("/")) a.setAttribute("href", p + "index.html" + m[2]);
    else if (!/\.[a-z0-9]+$/i.test(p.split("/").pop())) a.setAttribute("href", p + ".html" + m[2]);
  });
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fixFile) : fixFile();
}

const cur = h => isHere(h) ? ' aria-current="page"' : "";
const inTree = n => isHere(n.h) || (n.sub || []).some(inTree);
const subItem = n => {
  if (!n.sub) return `<li><a href="${R(n.h)}"${cur(n.h)}>${n.t}</a></li>`;
  const open = inTree(n);
  return `<li class="kids${open ? " open" : ""}"><div class="row"><a href="${R(n.h)}"${cur(n.h)}>${n.t}</a>
    <button type="button" class="kid-toggle" aria-expanded="${open}" aria-label="${n.t} alt sayfaları"></button></div>
    <ul>${n.sub.map(subItem).join("")}</ul></li>`;
};
const item = n => {
  if (!n.sub) return `<li class="${isHere(n.h) ? "on" : ""}"><a href="${R(n.h)}"${cur(n.h)}>${n.t}</a></li>`;
  return `<li class="has-sub${inTree(n) ? " on" : ""}"><a href="${R(n.h)}"${cur(n.h)}>${n.t}</a><button type="button" class="caret" aria-expanded="false" aria-label="${n.t} menüsünü aç"></button>
    <ul class="sub">${n.sub.map(subItem).join("")}</ul></li>`;
};

function chrome() {
here = isHere("index.html") ? "index.html" : location.pathname;
const header = document.getElementById("site-header");
if (header) {
  header.className = "top";
  header.innerHTML = `<div class="wrap">
    <a class="brand" href="${R("index.html")}"><img src="${R("images/logo.webp")}" alt="" onerror="this.remove()">PHOENIX GROUP</a>
    <button class="burger" type="button" aria-label="Menüyü aç"><span></span></button>
    <ul class="menu">${NAV.map(item).join("")}<li class="srch"><button class="search-btn" type="button" aria-label="Sitede ara (Ctrl+K)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg><span>Ara</span><kbd>Ctrl K</kbd></button></li></ul></div>`;
  header.querySelector(".search-btn").addEventListener("click", () => { header.classList.remove("show"); searchOpen(); });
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
    <a class="home-btn" href="${R("index.html")}"><span aria-hidden="true">←</span> Ana sayfaya dön</a>
    <details class="disc">
      <summary>Bilgilendirme · <span lang="en">Disclaimer</span></summary>
      <div class="disc-panel"><div>${TR_TXT}</div><div lang="en">${EN_TXT}</div></div>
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
const VARSAYILAN_SES = 5; // ziyaretçi sesi kendisi değiştirmediyse oynatıcı bu seviyede (0–100) başlar
const KARISIK = true; // true: liste her oturumda yeniden karıştırılır, şarkılar tekrar etmeden rastgele çalar
// Giriş ekranının ve ana sayfa üst bölümünün arka plan videosu (sessiz döngü).
// Sitedeki bir dosya ("videos/arka-plan.mp4") ya da YouTube bağlantısı olabilir. Boş bırakılırsa fotoğraf kalır.
const ARKA_PLAN_VIDEO = "videos/arka-plan.mp4"; // sitenin köküne göre

const store = { get: (k, s) => { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
                set: (k, v, s) => { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} } };
const scSrc = u => /^https:\/\/(on\.|m\.|api\.)?soundcloud\.com\//.test(u)
  ? "https://w.soundcloud.com/player/?url=" + encodeURIComponent(u) +
    "&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false"
  : "";

let startMusic = () => {};
/* Ekolayzer hapı: küçükken zıplayan çubuklar + "Phoenix Radyo"; tıklayınca panel açılır.
   SoundCloud oynatıcısı görünmez şekilde arka planda çalar; sanatçı adı ve SoundCloud
   bağlantısı panelde her zaman görünür (SoundCloud'un atıf şartı). */
const ICON = {
  play: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5l9 5.5-9 5.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1" width="3.5" height="12" fill="currentColor"/><rect x="8.5" y="1" width="3.5" height="12" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M12 2L5 7l7 5z" fill="currentColor"/><rect x="2" y="2" width="2" height="10" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l7 5-7 5z" fill="currentColor"/><rect x="10" y="2" width="2" height="10" fill="currentColor"/></svg>',
  vol: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 010 5M12.8 3.5a6 6 0 010 9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
};
const BARS = n => `<span class="eqp-bars" aria-hidden="true">${"<i></i>".repeat(n)}</span>`;
const fmt = ms => { const s = Math.max(0, Math.floor((ms || 0) / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const escH = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

if (!document.getElementById("phx-player")) {
  const src = scSrc(SOUNDCLOUD);
  const box = document.createElement("aside");
  box.id = "phx-player";
  box.className = "eqp";
  box.setAttribute("aria-label", "Müzik çalar");
  box.innerHTML = `
    <div class="eqp-panel" id="eqp-panel" role="region" aria-label="Phoenix Radyo">
      ${src ? `
      <div class="eqp-head">
        <img class="eqp-art" src="${R("images/logo.webp")}" alt="">
        <div class="eqp-meta"><div class="eqp-title">Phoenix Radyo</div><div class="eqp-artist">Yükleniyor…</div></div>
      </div>
      <div class="eqp-prog"><span class="eqp-t0">0:00</span><div class="eqp-track" role="slider" tabindex="0" aria-label="Şarkıda ilerle" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="eqp-fill"></div></div><span class="eqp-t1">0:00</span></div>
      <div class="eqp-ctrl">
        <button type="button" class="eqp-btn" data-act="prev" aria-label="Önceki şarkı">${ICON.prev}</button>
        <button type="button" class="eqp-btn eqp-main" data-act="toggle" aria-label="Oynat">${ICON.play}</button>
        <button type="button" class="eqp-btn" data-act="next" aria-label="Sonraki şarkı">${ICON.next}</button>
      </div>
      <div class="eqp-vol">
        <button type="button" class="eqp-mute" data-act="mute" aria-label="Sesi kapat">${ICON.vol}</button>
        <input type="range" class="eqp-range" min="0" max="100" step="1" value="${VARSAYILAN_SES}" aria-label="Ses düzeyi">
        <span class="eqp-volv">${VARSAYILAN_SES}</span>
      </div>
      <ol class="eqp-list" aria-label="Çalma listesi"></ol>
      <iframe id="phx-sc" src="${src}" title="SoundCloud oynatıcı" tabindex="-1" aria-hidden="true" allow="autoplay; encrypted-media"></iframe>`
      : `<p class="eqp-empty">SoundCloud bağlantısı eklenmedi. <code>site.js</code> içindeki <code>SOUNDCLOUD</code> satırına bağlantını yapıştır.</p>`}
    </div>
    <button type="button" class="eqp-pill" aria-expanded="false" aria-controls="eqp-panel">${BARS(5)}<span>Phoenix Radyo</span></button>`;
  document.body.appendChild(box);
  const pill = box.querySelector(".eqp-pill");
  const setOpen = open => { box.classList.toggle("open", open); pill.setAttribute("aria-expanded", open); store.set("phx-player-open", open ? "1" : "0"); };
  setOpen(store.get("phx-player-open") === "1");
  pill.addEventListener("click", () => setOpen(!box.classList.contains("open")));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box.classList.contains("open") && box.contains(document.activeElement)) { setOpen(false); pill.focus(); } });

  if (src) {
    const $ = q => box.querySelector(q);
    let widget = null, ready = false, wantPlay = false, sounds = [], cur = -1, dur = 0, playing = false;
    // karışık sıra: oturum başına bir kez karıştırılır (Fisher–Yates), sekme açık kaldıkça korunur
    let order = null, pos = 0, begun = false;
    const shuffle = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const saveOrder = () => store.set("phx-order", JSON.stringify({ order, pos }), true);
    const ensureOrder = n => {
      if (order && order.length === n) return;
      try { const o = JSON.parse(store.get("phx-order", true)); if (o && o.order.length === n) { order = o.order; pos = o.pos; return; } } catch (e) {}
      order = KARISIK ? shuffle(n) : [...Array(n).keys()]; pos = 0;
    };
    const playAt = i => { widget.skip(order[i]); widget.play(); saveOrder(); };
    const start = () => {
      if (!ready) { wantPlay = true; return; }
      begun = true;
      widget.getSounds(list => {
        const n = (list || []).length;
        if (n < 2) { widget.play(); return; }
        ensureOrder(n); playAt(pos);
      });
    };
    const step = d => {
      if (!order) return d > 0 ? widget.next() : widget.prev();
      pos += d;
      if (pos >= order.length) { order = KARISIK ? shuffle(order.length) : order; pos = 0; } // liste bitince yeniden karıştır
      if (pos < 0) pos = order.length - 1;
      playAt(pos);
    };

    // --- arayüz ---
    const art = s => (s && (s.artwork_url || (s.user && s.user.avatar_url)) || R("images/logo.webp")).replace("-large.", "-t300x300.");
    const renderList = () => {
      $(".eqp-list").innerHTML = sounds.map((s, i) => `<li><button type="button" data-i="${i}" class="${i === cur ? "on" : ""}" ${i === cur ? 'aria-current="true"' : ""}>
        <span class="eqp-n">${i === cur ? BARS(3) : String(i + 1).padStart(2, "0")}</span>
        <span class="eqp-lt">${escH(s.title || "Parça " + (i + 1))}<small>${escH(s.user ? s.user.username : "")}</small></span></button></li>`).join("");
    };
    const renderHead = () => {
      const s = sounds[cur];
      if (!s) return;
      $(".eqp-art").src = art(s);
      $(".eqp-title").textContent = s.title || "Parça " + (cur + 1);
      $(".eqp-artist").innerHTML = `${escH(s.user ? s.user.username : "")}${s.permalink_url ? ` · <a href="${escH(s.permalink_url)}" target="_blank" rel="noopener">SoundCloud ↗</a>` : ""}`;
      dur = s.duration || dur;
      $(".eqp-t1").textContent = fmt(dur);
    };
    const setPlaying = on => {
      playing = on;
      box.classList.toggle("playing", on);
      const b = $(".eqp-main");
      b.innerHTML = on ? ICON.pause : ICON.play;
      b.setAttribute("aria-label", on ? "Duraklat" : "Oynat");
    };
    const refresh = () => widget.getCurrentSoundIndex(i => {
      cur = i;
      widget.getSounds(list => { if (list && list.length) sounds = list; renderHead(); renderList(); });
      widget.getDuration(d => { dur = d; $(".eqp-t1").textContent = fmt(d); });
    });
    const setVol = (v, save = true) => {
      v = Math.max(0, Math.min(100, Math.round(v)));
      $(".eqp-range").value = v;
      $(".eqp-range").style.setProperty("--v", v + "%");
      $(".eqp-volv").textContent = v;
      const m = $(".eqp-mute");
      m.innerHTML = v === 0 ? ICON.mute : ICON.vol;
      m.setAttribute("aria-label", v === 0 ? "Sesi aç" : "Sesi kapat");
      if (widget && ready) widget.setVolume(v);
      if (save) store.set("phx-vol", String(v));
    };
    let lastVol = +(store.get("phx-vol") || VARSAYILAN_SES) || VARSAYILAN_SES;
    setVol(+(store.get("phx-vol") ?? VARSAYILAN_SES), false);

    box.addEventListener("click", e => {
      const b = e.target.closest("[data-act], .eqp-list button");
      if (!b || !widget || !ready) { if (b) wantPlay = true; return; }
      if (b.dataset.i != null) { // listeden seçim
        const i = +b.dataset.i; begun = true; ensureOrder(sounds.length);
        pos = Math.max(0, order.indexOf(i)); playAt(pos); return;
      }
      const act = b.dataset.act;
      if (act === "toggle") { if (!begun) start(); else widget.toggle(); }
      else if (act === "next") { begun = true; ensureOrder(sounds.length || 1); step(1); }
      else if (act === "prev") { begun = true; ensureOrder(sounds.length || 1); step(-1); }
      else if (act === "mute") { const v = +$(".eqp-range").value; if (v > 0) { lastVol = v; setVol(0); } else setVol(lastVol || VARSAYILAN_SES); }
    });
    $(".eqp-range").addEventListener("input", e => setVol(+e.target.value));
    const seek = ratio => { if (widget && dur) widget.seekTo(Math.max(0, Math.min(1, ratio)) * dur); };
    const track = $(".eqp-track");
    track.addEventListener("click", e => { const r = track.getBoundingClientRect(); seek((e.clientX - r.left) / r.width); });
    track.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      widget.getPosition(p => widget.seekTo(Math.max(0, p + (e.key === "ArrowRight" ? 5000 : -5000))));
    });

    const api = document.createElement("script");
    api.src = "https://w.soundcloud.com/player/api.js";
    api.onload = () => {
      const E = window.SC.Widget.Events;
      widget = window.SC.Widget(document.getElementById("phx-sc"));
      widget.bind(E.READY, () => {
        ready = true;
        setVol(+$(".eqp-range").value, false);
        widget.getSounds(list => { sounds = list || []; cur = 0; renderList(); renderHead(); });
        if (wantPlay) start();
      });
      widget.bind(E.PLAY, () => { setPlaying(true); refresh(); if (!begun) start(); });
      widget.bind(E.PAUSE, () => setPlaying(false));
      widget.bind(E.PLAY_PROGRESS, d => {
        $(".eqp-fill").style.width = (d.relativePosition * 100).toFixed(2) + "%";
        track.setAttribute("aria-valuenow", Math.round(d.relativePosition * 100));
        $(".eqp-t0").textContent = fmt(d.currentPosition);
      });
      // gömülmeye izin vermeyen bir parçada sıradakine geç
      widget.bind(E.ERROR, () => step(1));
      // şarkı bitince karışık sıradaki sonrakine geç
      widget.bind(E.FINISH, () => { setPlaying(false); step(1); });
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
const LOCAL = /\.(mp4|webm)(\?.*)?$/i.test(ARKA_PLAN_VIDEO) ? (/^https?:/.test(ARKA_PLAN_VIDEO) ? ARKA_PLAN_VIDEO : R(ARKA_PLAN_VIDEO)) : "";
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

// Giriş ekranı: site dışarıdan her açılışta çıkar (adres çubuğu, yer işareti, başka site, kapatıp yeniden açma).
// Sitenin içinden açılan sayfalarda (yeni sekme dahil) ve aynı sekmede yenilemede çıkmaz.
const fromOwnSite = () => { try { return !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) { return false; } };
const enteredRecently = () => {
  if (store.get("phx-entered", true) === "1") return true;           // bu sekmede zaten girildi (yenileme dahil)
  if (fromOwnSite()) { store.set("phx-entered", "1", true); return true; } // site içinden açılan yeni sekme
  return false;
};
if (!document.getElementById("phx-gate") && GIRIS_EKRANI && !enteredRecently()) {
      const gate = document.createElement("div");
      gate.id = "phx-gate";
      gate.innerHTML = `<button type="button" aria-label="Siteye gir">
          <img src="${R("images/logo.webp")}" alt="" onerror="this.remove()">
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
  if (!root) return;
  root.querySelectorAll("[data-filter]").forEach(c => { const on = c === chip; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
  const show = { mvp: f === "all", cmd: f === "all" || f === "cmd", ops: ["all", "sgt", "cpl", "pfc"].includes(f), fng: f === "all" || f === "fng", res: f === "all" || f === "res" };
  root.querySelectorAll("[data-group]").forEach(g => { g.hidden = !show[g.dataset.group]; });
  root.querySelectorAll("[data-group='ops'] .id-card").forEach(c => { c.hidden = !(f === "all" || c.dataset.grp === f); });
});

/* =========================================================
   FOTOĞRAF BÜYÜTME — bağlantısı olmayan fotoğraflara tıklayınca tam ekran açar.
   Bağlantılı fotoğraflar (kartlar vb.), logo, menü, alt bilgi ve "no-zoom" işaretliler
   (operatör sayfalarındaki bayrak, rütbe nişanı ve kurs rozetleri) hariç.
   Ok tuşları: önceki/sonraki fotoğraf · Esc veya dışarı tıklama: kapat
   ========================================================= */
const ZOOM_SKIP = ".no-zoom, a, button, #site-header, .foot, #phx-player, #phx-gate, #phx-vid, #phx-lb, .hero, .op-map";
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
// Tam boy dosya; galeride küçük önizleme yerine data-full kullanılır
const lbFull = el => el.dataset.full || el.currentSrc || el.src;
let lbToken = 0;
const lbCache = new Map();
function lbPreload(i) {
  // komşu fotoğrafları arka planda önceden indirip çöz: ok tuşuyla geçiş anında olsun
  const el = lbList[(i + lbList.length) % lbList.length];
  if (!el) return null;
  const url = lbFull(el);
  if (!lbCache.has(url)) {
    const p = new Image(); p.decoding = "async"; p.src = url;
    lbCache.set(url, (p.decode ? p.decode() : new Promise((ok, no) => { p.onload = ok; p.onerror = no; })).then(() => url));
    if (lbCache.size > 24) lbCache.delete(lbCache.keys().next().value);
  }
  return lbCache.get(url);
}
function lbShow(i) {
  lbIdx = (i + lbList.length) % lbList.length;
  const src = lbList[lbIdx];
  const im = lb.querySelector(".lb-img");
  const tok = ++lbToken, full = lbFull(src);
  // önce sayfada zaten yüklü olan küçük hali hemen göster (önceki fotoğraf ekranda kalmasın), tam boy hazır olunca değiştir
  im.src = src.currentSrc || src.src;
  lb.classList.toggle("loading", im.src !== new URL(full, location.href).href);
  lbPreload(lbIdx).then(url => { if (tok === lbToken) { im.src = url; lb.classList.remove("loading"); } })
    .catch(() => { if (tok === lbToken) lb.classList.remove("loading"); });
  lbPreload(lbIdx + 1); lbPreload(lbIdx - 1);
  im.alt = src.alt || "";
  const cap = src.closest("figure") && src.closest("figure").querySelector("figcaption");
  lb.querySelector(".lb-cap").textContent = cap ? cap.textContent : (src.alt || "");
  lb.querySelector(".lb-count").textContent = lbList.length > 1 ? `${lbIdx + 1} / ${lbList.length}` : "";
  lb.classList.toggle("single", lbList.length < 2);
}
function lbOpen(img) {
  // aynı galeri bölümündeki fotoğraflar arasında gez (Medya: genel / ortak operasyon ayrı)
  lbList = [...(img.closest("[data-gallery]") || document).querySelectorAll("img.zoomable")].filter(x => x.offsetParent);
  if (!lb) {
    lb = document.createElement("div");
    lb.id = "phx-lb";
    lb.setAttribute("data-lenis-prevent", "");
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
  if (lenis) lenis.stop();
  // büyütülmüşken arka plan videosunu durdur (akıcılık için), kapanınca devam ettir
  const bv = document.querySelector("#phx-vid video");
  lb.dataset.resume = bv && !bv.paused ? "1" : "";
  if (bv && !bv.paused) bv.pause();
  requestAnimationFrame(() => lb.classList.add("in"));
  lb.querySelector(".lb-close").focus();
}
function lbClose() {
  if (!lb || !lb.isConnected) return;
  lbToken++;
  lb.classList.remove("in");
  if (lb.dataset.resume) { const bv = document.querySelector("#phx-vid video"); if (bv) bv.play().catch(() => {}); lb.dataset.resume = ""; }
  document.documentElement.classList.remove("lb-open");
  if (lenis) lenis.start();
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
   EĞİTİM SAYFALARI — okuma ilerleme çubuğu ve içindekiler vurgusu
   ========================================================= */
let docTick = false;
function docUpdate() {
  docTick = false;
  const bar = document.querySelector(".read-prog");
  if (!bar) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round(scrollY / max * 100))) : 100;
  bar.style.setProperty("--p", pct + "%");
  const p = document.querySelector(".toc-pct"); if (p) p.textContent = "%" + pct;
  const links = [...document.querySelectorAll(".toc a[href^='#']")];
  if (!links.length) return;
  let cur = links[0];
  for (const a of links) {
    const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (el && el.getBoundingClientRect().top < 130) cur = a; else if (el) break;
  }
  links.forEach(a => a.classList.toggle("on", a === cur));
}
function docInit() { docUpdate(); }
if (!window.__phxDoc) {
  window.__phxDoc = true;
  addEventListener("scroll", () => { if (!docTick) { docTick = true; requestAnimationFrame(docUpdate); } }, { passive: true });
  addEventListener("resize", () => docUpdate());
}
docInit();

/* =========================================================
   ARAMA — Ctrl+K (veya /) ile açılır; sitedeki tüm sayfalarda başlık ve metin arar.
   Dizin derleme sırasında assets/search.json olarak üretilir.
   ========================================================= */
let SIDX = null, sSel = 0, sHits = [];
const TRM = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u", "é": "e", "ä": "a" };
const norm = s => [...(s || "")].map(ch => { const l = ch.toLocaleLowerCase("tr"); return TRM[l] || (l.length === 1 ? l : ch); }).join("");
function hl(text, toks) {
  // eşleşen yerleri <mark> ile işaretler (karakter karakter normalize edildiği için konumlar aynı kalır)
  const n = norm(text), marks = new Array(text.length).fill(false);
  toks.forEach(t => { let i = n.indexOf(t); while (i >= 0) { for (let k = i; k < i + t.length; k++) marks[k] = true; i = n.indexOf(t, i + t.length); } });
  let out = "", on = false;
  [...text].forEach((ch, i) => { if (marks[i] !== on) { out += marks[i] ? "<mark>" : "</mark>"; on = marks[i]; } out += escH(ch); });
  return out + (on ? "</mark>" : "");
}
async function searchLoad() {
  if (SIDX) return SIDX;
  try { const r = await fetch(R("assets/search.json")); SIDX = (await r.json()).map(d => Object.assign(d, { nt: norm(d.t), nx: norm(d.x), nc: norm(d.c) })); }
  catch (e) { SIDX = []; }
  return SIDX;
}
function searchRun(q) {
  const box = document.querySelector("#phx-search .sr-list");
  if (!box) return;
  const toks = norm(q).split(/\s+/).filter(t => t.length >= 2);
  if (!toks.length) { sHits = []; box.innerHTML = '<div class="sr-empty">Operasyon, operatör ya da eğitim ara: ör. <b>orlov</b>, <b>cqb</b>, <b>tubedis</b></div>'; return; }
  sHits = (SIDX || []).map(d => {
    let sc = 0;
    for (const t of toks) {
      const inT = d.nt.includes(t), inC = d.nc.includes(t), inX = d.nx.includes(t);
      if (!inT && !inC && !inX) return null;
      sc += (inT ? 30 : 0) + (inC ? 6 : 0) + (inX ? Math.min(8, d.nx.split(t).length - 1) : 0);
    }
    return { d, sc };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, 10);
  sSel = 0;
  if (!sHits.length) { box.innerHTML = '<div class="sr-empty">Sonuç bulunamadı.</div>'; return; }
  box.innerHTML = sHits.map(({ d }, i) => {
    const at = Math.max(0, d.nx.indexOf(toks.find(t => d.nx.includes(t)) || "\u0000"));
    const from = Math.max(0, at - 50), snip = (from ? "…" : "") + d.x.slice(from, at + 120) + "…";
    const img = d.i ? `<img class="sr-thumb" src="${R(d.i)}" alt="" loading="lazy">` : '<span class="sr-thumb"></span>';
    return `<a class="sr-item${i ? "" : " on"}" href="${R(d.u)}">${img}<span class="sr-txt"><span class="sr-c">${escH(d.c ? d.c.replace(/^Campaign'ler \/ /, "") : d.g)}</span><span class="sr-t">${hl(d.t, toks)}</span><span class="sr-x">${hl(snip, toks)}</span></span></a>`;
  }).join("");
}
function searchMove(k) {
  const items = [...document.querySelectorAll("#phx-search .sr-item")];
  if (!items.length) return;
  sSel = (sSel + k + items.length) % items.length;
  items.forEach((a, i) => a.classList.toggle("on", i === sSel));
  items[sSel].scrollIntoView({ block: "nearest" });
}
async function searchOpen() {
  if (document.getElementById("phx-search")) return;
  const el = document.createElement("div");
  el.id = "phx-search";
  el.setAttribute("data-lenis-prevent", "");
  if (lenis) lenis.stop();
  el.innerHTML = `<div class="sr-box" role="dialog" aria-modal="true" aria-label="Sitede ara">
    <label class="sr-in"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
      <input type="search" placeholder="Sitede ara…" aria-label="Arama" autocomplete="off" spellcheck="false"><kbd>ESC</kbd></label>
    <div class="sr-list"></div>
    <div class="sr-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> gez</span><span><kbd>↵</kbd> aç</span><span>Operasyon · Operatör · Eğitim</span></div></div>`;
  document.body.appendChild(el);
  const inp = el.querySelector("input");
  el.addEventListener("click", e => { if (e.target === el) searchClose(); });
  inp.addEventListener("input", () => searchRun(inp.value));
  inp.focus();
  searchRun("");
  await searchLoad();
  searchRun(inp.value);
}
function searchClose() { const el = document.getElementById("phx-search"); if (el) { el.remove(); if (lenis) lenis.start(); } }
document.addEventListener("keydown", e => {
  const open = document.getElementById("phx-search");
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open ? searchClose() : searchOpen(); return; }
  if (!open) {
    const typing = /^(input|textarea|select)$/i.test(document.activeElement && document.activeElement.tagName || "");
    if (e.key === "/" && !typing) { e.preventDefault(); searchOpen(); }
    return;
  }
  if (e.key === "Escape") { e.preventDefault(); searchClose(); }
  else if (e.key === "ArrowDown") { e.preventDefault(); searchMove(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); searchMove(-1); }
  else if (e.key === "Enter") { const a = open.querySelectorAll(".sr-item")[sSel]; if (a) { e.preventDefault(); a.click(); } }
});
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#phx-search .sr-item")) setTimeout(searchClose, 0); });


/* =========================================================
   OPERASYON HARİTASI — Plan Ops (atlas.plan-ops.fr) harita karoları, Leaflet ile.
   Sayfada .op-map varsa Leaflet'i yükler; koordinatlar Plan Ops'un metre sistemiyle aynıdır.
   Faz işaretleri derleme sırasında over/opmaps.json'dan gelir.
   ========================================================= */
let leafletP = null;
window.__phxMaps = window.__phxMaps || [];
function loadLeaflet() {
  if (window.L && L.map) return Promise.resolve();
  if (leafletP) return leafletP;
  leafletP = new Promise((ok, fail) => {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
    js.onload = ok; js.onerror = fail;
    document.head.appendChild(js);
  });
  return leafletP;
}
function opMapsCleanup() { window.__phxMaps.forEach(m => { try { m.remove(); } catch (e) {} }); window.__phxMaps = []; }
/* Tuş profili editörü (Atölye) — sayfada .kb-app varsa editör betiğini yükler */
let kbP = null;
function kbInit() {
  const el = document.querySelector(".kb-app:not([data-ready])");
  if (!el) return;
  kbP = kbP || new Promise((ok, no) => { const s = document.createElement("script"); s.src = R("files/klavye/klavye.js"); s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  kbP.then(() => window.PHX_KB.init(el)).catch(() => { el.textContent = "Editör yüklenemedi."; });
}
async function opMapInit() {
  const secs = [...document.querySelectorAll(".op-map:not(.ready)")];
  if (!secs.length) return;
  try { await loadLeaflet(); } catch (e) { return; }
  secs.forEach(sec => {
    sec.classList.add("ready");
    const d = JSON.parse(sec.querySelector(".om-data").textContent), m = d.map, f = m.factor;
    const el = sec.querySelector(".om-map");
    const crs = L.extend({}, L.CRS.Simple, {
      projection: L.Projection.LonLat,
      transformation: new L.Transformation(f, 0, -f, m.tileSize),
      scale: z => Math.pow(2, z), zoom: s => Math.log(s) / Math.LN2,
      distance: (a, b) => Math.hypot(b.lng - a.lng, b.lat - a.lat), infinite: true
    });
    const pad = m.size * 0.02, edge = [[-pad, -pad], [m.size + pad, m.size + pad]];
    const map = L.map(el, { crs, minZoom: m.minZoom, maxZoom: m.maxZoom + 2, zoomSnap: 0.25, zoomDelta: 0.5, scrollWheelZoom: false, maxBounds: edge, maxBoundsViscosity: 1 });
    window.__phxMaps.push(map);
    const tiles = L.tileLayer(m.tiles, {
      tileSize: m.tileSize, maxNativeZoom: m.maxZoom, noWrap: true, bounds: [[0, 0], [m.size, m.size]],
      attribution: `${m.attribution} · <a href="${m.source}" target="_blank" rel="noopener">Plan Ops</a>`
    }).addTo(map);
    // karo yüklenemezse: önce yedek sunucu, sonra PNG
    tiles.on("tileerror", e => {
      const t = e.tile, n = +(t.dataset.retry || 0);
      if (n === 0) { t.dataset.retry = 1; t.src = t.src.replace("//atlas.plan-ops.fr", "//de.atlas.plan-ops.fr"); }
      else if (n === 1) { t.dataset.retry = 2; t.src = t.src.replace(/\.webp$/, ".png"); }
    });
    const v = d.view;
    // harita kutuyu tamamen doldursun: en uzak yakınlaştırma, haritanın kutudan küçük kalmayacağı seviye
    const fitW = () => Math.floor(Math.log2(el.clientWidth / ((m.size + 2 * pad) * f)) * 4) / 4;
    map.setMinZoom(Math.max(m.minZoom, fitW()));
    map.on("resize", () => map.setMinZoom(Math.max(m.minZoom, fitW())));
    if (v) map.fitBounds([[v.y, v.x], [v.y + v.h, v.x + v.w]]); else map.setView([m.size / 2, m.size / 2], 2);
    const zoomCls = () => el.classList.toggle("z-far", map.getZoom() < 2.5);
    map.on("zoomend", zoomCls); zoomCls();
    d.towns.forEach(([n, x, y]) => L.marker([y, x], { interactive: false, keyboard: false, icon: L.divIcon({ className: "om-town", html: `<span>${escH(n)}</span>`, iconSize: null }) }).addTo(map));
    const pins = {}, groups = {};
    d.markers.forEach(mk => {
      const link = sec.querySelector(`a.om-ph-link[data-ph="${mk.phase}"]`);
      const btn = sec.querySelector(`.om-ph-btn[data-ph="${mk.phase}"]`);
      const done = mk.s === "done";
      const grp = groups[mk.phase] || (groups[mk.phase] = L.featureGroup().addTo(map));
      const pin = L.marker([mk.y, mk.x], { title: done ? mk.id + " " + mk.name : "?", icon: L.divIcon({ className: "om-pin om-" + mk.s, html: `<span style="--c:${done && /^#[0-9a-f]{3,8}$/i.test(mk.color || "") ? mk.color : "#ff6b1a"}">${escH(done ? mk.id : "?")}</span>`, iconSize: null }) }).addTo(grp);
      pin.phase = mk.phase;
      const ph = btn ? btn.querySelector(".om-ph-t").textContent : "";
      pin.bindPopup(`<div class="om-pop"><div class="om-pop-k">${escH(ph)}${mk.kind ? " · " + escH(mk.kind) : ""}</div>${done && mk.group ? `<div class="om-pop-g">${escH(mk.group)}</div>` : ""}<div class="om-pop-t">${escH(done ? mk.name : "Konum gizli")}</div>${done && mk.note ? `<p class="om-pop-x">${escH(mk.note)}</p>` : ""}${link ? `<a href="${link.href}">Faz sayfasına git →</a>` : ""}</div>`);
      pins[mk.id] = pin;
    });
    // faz filtresi: listede faza tıklayınca haritada yalnızca o fazın işaretleri kalır; tekrar tıklayınca hepsi döner
    let active = null;
    const allBounds = () => { const b = L.latLngBounds([]); Object.values(groups).forEach(g => b.extend(g.getBounds())); return b; };
    const setPhase = (ph, fly = true) => {
      active = ph;
      Object.entries(groups).forEach(([k, g]) => { if (!ph || k === ph) { if (!map.hasLayer(g)) g.addTo(map); } else map.removeLayer(g); });
      sec.querySelectorAll(".om-ph-btn").forEach(b => { const on = b.dataset.ph === ph; b.setAttribute("aria-pressed", on); b.closest(".om-ph").classList.toggle("on", on); });
      map.closePopup();
      const b = ph ? (groups[ph] ? groups[ph].getBounds() : null) : allBounds();
      if (fly && b && b.isValid()) map.flyToBounds(b.pad(0.25), { maxZoom: 4.5, duration: .6 });
    };
    sec.querySelectorAll(".om-ph-btn").forEach(b => b.addEventListener("click", () => setPhase(active === b.dataset.ph ? null : b.dataset.ph)));
    sec.querySelectorAll(".om-go").forEach(b => b.addEventListener("click", () => {
      const p = pins[b.dataset.mk]; if (!p) return;
      if (active && active !== p.phase) setPhase(p.phase, false);
      map.flyTo(p.getLatLng(), Math.max(map.getZoom(), 4), { duration: .6 }); setTimeout(() => p.openPopup(), 650);
    }));
    // fare tekerleği sayfayı kaydırsın; haritaya tıklayınca yakınlaştırma açılır
    map.on("click focus", () => { map.scrollWheelZoom.enable(); el.classList.add("active"); });
    el.addEventListener("mouseleave", () => { map.scrollWheelZoom.disable(); el.classList.remove("active"); });
  });
}
opMapInit();
kbInit();

/* =========================================================
   YUMUŞAK KAYDIRMA — Lenis (fare tekerleğinde ataletli, animasyonlu kaydırma)
   Dokunmatik ekranlarda ve "hareketi azalt" ayarında tarayıcının kendi kaydırması kalır.
   Kendi içinde kayan alanlar (harita, arama, büyütme, menü) data-lenis-prevent ile hariç.
   ========================================================= */
let lenis = null;
function lenisInit() {
  if (lenis || matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(hover: none)").matches) return;
  const js = document.createElement("script");
  js.src = "https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js";
  js.onload = () => {
    if (!window.Lenis) return;
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.on("scroll", () => { if (!docTick) { docTick = true; requestAnimationFrame(docUpdate); } });
  };
  document.head.appendChild(js);
}
function scrollPrevent() {
  document.querySelectorAll(".om-map, .om-list, .toc, #phx-search, #phx-lb, .menu, .sub, #phx-player").forEach(el => el.setAttribute("data-lenis-prevent", ""));
}
// sayfa içi bağlantılar (#...) animasyonlu kaysın
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest('a[href*="#"]');
  if (!a || a.pathname !== location.pathname || !a.hash || a.hash === "#") return;
  const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
  if (!target) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(target, { offset: -68, duration: 1.4 });
  else target.scrollIntoView({ behavior: "smooth" });
  history.replaceState(null, "", a.hash);
});
lenisInit();
scrollPrevent();

/* Kaydırırken beliren bölümler: ekrana girince hafifçe yukarı kayarak görünür */
let rvObs = null;
function revealInit() {
  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("rv-on");
  if (!rvObs) rvObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("rv-in"); rvObs.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
  document.querySelectorAll("main .gs-sec, .band:not(.hero):not(:first-of-type) .wrap > *, .op-map, .phase-step, .brief, .dossier, .dos-courses, .media-sec").forEach(el => {
    if (el.classList.contains("rv")) return;
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * .92) return;          // ilk ekranda görünenler animasyonsuz
    el.classList.add("rv"); rvObs.observe(el);
  });
}
revealInit();


/* =========================================================
   S.S.S. — sorular yumuşak açılıp kapanır; yandaki görsel soruların açılmasıyla büyümez
   ========================================================= */
const faqReduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function faqAnim(d, from, to, done) {
  if (d._anim) d._anim.cancel();
  d.style.overflow = "hidden";
  d._anim = d.animate({ height: [from + "px", to + "px"] }, { duration: 340, easing: "cubic-bezier(.2,.7,.2,1)" });
  const end = () => { d._anim = null; d.style.overflow = ""; done && done(); };
  d._anim.onfinish = end;
  d._anim.oncancel = () => { d._anim = null; d.style.overflow = ""; };
}
document.addEventListener("click", e => {
  const sm = e.target.closest && e.target.closest(".faq summary");
  if (!sm || faqReduce()) return;
  e.preventDefault();
  const d = sm.parentElement, body = sm.nextElementSibling;
  const from = d.offsetHeight, closedH = sm.offsetHeight + (d.offsetHeight - d.clientHeight);
  if (!d.open || d.classList.contains("closing")) {
    d.classList.remove("closing");
    d.open = true;
    faqAnim(d, from, d.offsetHeight);
    if (body) body.animate({ opacity: [0, 1], transform: ["translateY(-6px)", "none"] }, { duration: 300, easing: "ease-out" });
  } else {
    d.classList.add("closing");
    faqAnim(d, from, closedH, () => { d.open = false; d.classList.remove("closing"); });
    if (body) body.animate({ opacity: [1, 0] }, { duration: 200, easing: "ease-in", fill: "forwards" }).onfinish = function () { this.cancel(); };
  }
});
function egitimInit() {
  const root = document.querySelector(".ep"); if (!root) return;
  const KEY = "phx-egitim-done";
  let done = [];
  try { done = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
  const steps = [...root.querySelectorAll(".ep-step")];
  const paint = () => {
    let cur = null;
    steps.forEach(li => {
      const on = done.includes(li.dataset.k);
      li.classList.toggle("is-done", on); li.classList.remove("is-cur");
      const b = li.querySelector(".ep-node");
      b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? "Tamamlanmadı olarak işaretle: " : "Tamamlandı olarak işaretle: ") + li.dataset.t);
      if (!on && !cur) cur = li;
    });
    const n = steps.filter(li => li.classList.contains("is-done")).length;
    root.querySelector(".ep-done").textContent = n;
    root.querySelector(".ep-bar span").style.width = (n / steps.length * 100) + "%";
    root.querySelector(".ep-rank").textContent = n === steps.length ? "Tüm eğitimler tamam. Sahaya hazırsın." : n >= 4 ? "Temel eğitim tamam. Taktik aşamasındasın." : "Temel aşamadasın.";
    const nx = root.querySelector(".ep-next");
    if (cur) { cur.classList.add("is-cur"); nx.querySelector(".ep-next-t").textContent = cur.dataset.t; nx.href = cur.querySelector(".ep-card").href; nx.firstElementChild.firstChild.textContent = "Sıradaki: "; }
    else { nx.querySelector(".ep-next-t").textContent = "Baştan göz at"; nx.firstElementChild.firstChild.textContent = ""; nx.href = steps[0].querySelector(".ep-card").href; }
  };
  steps.forEach(li => li.querySelector(".ep-node").addEventListener("click", () => {
    const k = li.dataset.k;
    done = done.includes(k) ? done.filter(x => x !== k) : done.concat(k);
    try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {}
    paint();
  }));
  paint();
}
egitimInit();
function faqInit() {
  // görselin yüksekliği: tüm sorular kapalıyken bölümün yüksekliği (sonradan açılan sorular onu uzatmaz)
  const s = document.getElementById("sss"), bg = s && s.querySelector(".faq-bg");
  if (!bg) return;
  if (matchMedia("(max-width: 860px)").matches) { bg.style.height = ""; return; }
  if (!s.querySelector("details[open]")) bg.style.height = s.offsetHeight + "px";
}
if (!window.__phxFaq) { window.__phxFaq = true; addEventListener("resize", () => faqInit()); }
faqInit();

/* =========================================================
   SAYFA GEÇİŞİ — site içi bağlantılarda sayfayı yeniden yüklemek yerine
   sadece içeriği değiştirir; böylece müzik kesilmez.
   Dosyayı çift tıklayıp açınca (file://) tarayıcı buna izin vermez,
   o zaman normal geçiş yapılır.
   ========================================================= */
if (location.protocol !== "file:" && window.fetch && window.DOMParser && history.pushState) {
  // site içi sayfa: .html, klasör (/) ya da uzantısız temiz adres; dosyalar (zip, png…) hariç
  const sameSite = a => a.origin === location.origin && (/(\.html|\/)$/i.test(a.pathname) || !/\.[a-z0-9]{2,5}$/i.test(a.pathname.split("/").pop()));
  async function go(url, push) {
    let html;
    try { const r = await fetch(url); if (!r.ok) throw 0; html = await r.text(); }
    catch (e) { location.href = url; return; }
    const doc = new DOMParser().parseFromString(html, "text/html");
    document.title = doc.title;
    const player = document.getElementById("phx-player");
    const keep = el => el === player || el.id === "phx-gate" || el.id === "phx-vid";
    [...document.body.children].forEach(el => { if (!keep(el)) el.remove(); });
    if (push) history.pushState({}, "", url); // önce adres: yeni içerikteki göreli yollar doğru klasöre göre çözülür
    [...doc.body.children].forEach(el => { if (el.tagName !== "SCRIPT") document.body.insertBefore(document.adoptNode(el), player); });
    lbClose();
    searchClose();
    opMapsCleanup();
    chrome();
    tickCountdown();
    markZoomable();
    docInit();
    opMapInit();
    kbInit();
    faqInit();
    egitimInit();
    document.documentElement.classList.remove("has-vid");
    placeVideo();
    const hash = new URL(url, location.href).hash;
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (lenis) { lenis.resize(); lenis.scrollTo(target || 0, { immediate: true, offset: target ? -68 : 0 }); }
    else target ? target.scrollIntoView() : window.scrollTo(0, 0);
    scrollPrevent();
    revealInit();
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
