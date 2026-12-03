/* YuliArt — дизайнерський шар поверх шаблону: hero-колаж, біжучий рядок, блок школи. */
{
const C = window.CONFIG, esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fl = document.createElement("link"); fl.rel = "stylesheet";
fl.href = "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&display=swap";
document.head.appendChild(fl);
document.body.classList.add("ya");

/* заголовок: Yuli + рукописне Art */
const h1 = document.querySelector(".hero h1");
h1.insertAdjacentHTML("beforebegin", `<p class="eyebrow">nail studio &amp; school · ${esc(C.city)}</p>`);
h1.innerHTML = `Yuli<span class="scr">Art</span>`;

/* колаж з трьох арок + обертовий бейдж */
const g = C.gallery || [];
const pick = [g[0], g[1], g[2]].filter(Boolean);
document.querySelector(".hero .fan").outerHTML = `<div class="collage" aria-hidden="true">
  ${pick.map((w, i) => `<figure class="arch a${i}"><img src="${esc(w.img)}" alt=""></figure>`).join("")}
  <div class="seal"><svg viewBox="0 0 200 200"><defs><path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
    <text><textPath href="#ring">nail studio · school · ${esc(C.city.toLowerCase())} · yuliart ·</textPath></text></svg>
    <img src="${esc(C.logoFull)}" alt=""></div>
</div>`;

/* біжучий рядок послуг */
const words = ["Манікюр","Педикюр","Укріплення полігелем","Японський манікюр","Френч","Брови","Ламінування","Школа манікюру"];
const line = words.map(w => `<span>${w}</span><i>✦</i>`).join("");
document.querySelector(".hero").insertAdjacentHTML("afterend", `<div class="marquee" aria-hidden="true"><div>${line}${line}</div></div>`);

/* підписи секцій рукописом */
[["#works h2","portfolio"],["#prices h2","price"],["#team h2","team"],["#book h2","booking"]].forEach(([sel, w]) => {
  const el = document.querySelector(sel); if (el) el.insertAdjacentHTML("beforebegin", `<span class="kicker">${w}</span>`);
});

/* блок школи */
const S = C.school;
if (S) {
  const after = document.getElementById("team") || document.getElementById("calc");
  after.insertAdjacentHTML("afterend", `<section class="band school" id="school"><div class="wrap sch">
    <div><span class="kicker light">academy</span><h2>${esc(S.title).replace("Art", '<span class="scr">Art</span>')}</h2>
    <p class="lead">${esc(S.text)}</p>
    <ul>${S.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    <div class="cta"><a class="btn light" href="${esc(S.url)}" target="_blank" rel="noopener">${esc(S.cta)}</a><a class="btn ghost light" href="tel:${esc(C.phone)}">Запитати про курс</a></div></div>
    <figure class="sch-pic"><img src="${esc((g[6] || g[0]).img)}" alt="" loading="lazy"><figcaption>Роботи наших майстрів</figcaption></figure>
  </div></section>`);
  const nav = document.querySelector(".nav nav"), team = nav && nav.querySelector('a[href="#team"]');
  if (team) team.insertAdjacentHTML("afterend", `<a href="#school">Школа</a>`);
}


/* роботи по колу: попереднє фото їде вліво й ховається за останнім */
if ((C.gallery || []).length) {
  const box = document.getElementById("gallery"), filters = document.getElementById("filters");
  box.insertAdjacentHTML("afterend", `<div class="ring" id="ring" tabindex="0" role="region" aria-roledescription="карусель" aria-label="Роботи майстрів">
    <div class="ring-stage" id="ringStage"></div>
    <div class="ring-ui"><button class="ring-btn" type="button" id="ringPrev" aria-label="Попередня робота">←</button>
    <div class="ring-cap"><b id="ringTitle"></b><span id="ringCount"></span></div>
    <button class="ring-btn" type="button" id="ringNext" aria-label="Наступна робота">→</button></div>
    <div class="ring-dots" id="ringDots"></div></div>`);
  box.style.display = "none";
  const stage = document.getElementById("ringStage");
  let list = [], cur = 0, timer = null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const build = () => {
    const c = (filters.querySelector('[aria-pressed="true"]') || {}).dataset?.c || "Усі";
    list = C.gallery.filter(g => c === "Усі" || g.cat === c); cur = 0;
    stage.innerHTML = list.map((g, i) => `<figure class="rcard" data-i="${i}"><img src="${esc(g.img)}" alt="${esc(g.title)}" draggable="false"></figure>`).join("");
    document.getElementById("ringDots").innerHTML = list.map((_, i) => `<button type="button" data-d="${i}" aria-label="Робота ${i + 1}"></button>`).join("");
    place();
  };
  const place = () => {
    const n = list.length, mob = innerWidth < 700;
    [...stage.children].forEach((el, i) => {
      let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n;   // зсув по колу
      const a = Math.abs(d), side = Math.sign(d);
      const x = side * (a === 0 ? 0 : (mob ? 52 : 66) + (a - 1) * (mob ? 22 : 40));
      const s = a === 0 ? 1 : Math.max(.55, .8 - (a - 1) * .1);
      const ry = -side * Math.min(a, 2) * 18;
      el.style.transform = `translateX(${x}%) scale(${s}) rotateY(${ry}deg)`;
      el.style.zIndex = 100 - a;
      el.style.opacity = a > 3 ? 0 : 1;
      el.style.filter = a ? `brightness(${1 - a * .1}) saturate(${1 - a * .15})` : "";
      el.classList.toggle("on", a === 0);
      el.setAttribute("aria-hidden", a ? "true" : "false");
    });
    const g = list[cur];
    document.getElementById("ringTitle").textContent = g ? g.title : "";
    document.getElementById("ringCount").textContent = n ? `${String(cur + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}` : "";
    [...document.getElementById("ringDots").children].forEach((b, i) => b.setAttribute("aria-current", i === cur));
  };
  const go = k => { if (!list.length) return; cur = (cur + k + list.length) % list.length; place(); };
  const stop = () => { clearInterval(timer); timer = null; };
  const play = () => { if (!reduce && !timer) timer = setInterval(() => go(1), 3800); };
  document.getElementById("ringNext").onclick = () => { stop(); go(1); };
  document.getElementById("ringPrev").onclick = () => { stop(); go(-1); };
  document.getElementById("ringDots").onclick = e => { const b = e.target.closest("[data-d]"); if (b) { stop(); cur = +b.dataset.d; place(); } };
  stage.addEventListener("click", e => {
    const f = e.target.closest(".rcard"); if (!f) return; stop();
    const i = +f.dataset.i;
    if (i !== cur) { cur = i; place(); return; }
    const g = list[i], lb = document.getElementById("lb");
    document.getElementById("lbBody").innerHTML = `<img class="pic" src="${esc(g.img)}" alt="${esc(g.title)}"><p>${esc(g.title)}</p>`;
    lb.classList.add("on"); document.getElementById("lbClose").focus();
  });
  const ring = document.getElementById("ring");
  ring.addEventListener("keydown", e => { if (e.key === "ArrowRight") { stop(); go(1); } if (e.key === "ArrowLeft") { stop(); go(-1); } });
  let sx = null;
  stage.addEventListener("pointerdown", e => { sx = e.clientX; });
  stage.addEventListener("pointerup", e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { stop(); go(dx < 0 ? 1 : -1); } });
  ring.addEventListener("mouseenter", stop); ring.addEventListener("mouseleave", play);
  filters.addEventListener("click", () => setTimeout(build));
  addEventListener("resize", place);
  build(); play();
}


/* заголовок по літерах */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let k = 0;
  const wrap = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) { const f = document.createDocumentFragment(); [...n.textContent].forEach(ch => { const s = document.createElement("span"); s.className = "ltr"; s.style.animationDelay = (k++ * 70) + "ms"; s.textContent = ch; f.appendChild(s); }); n.replaceWith(f); }
    else wrap(n);
  });
  wrap(h1);
}

/* вакансія */
const V = C.vacancy;
if (V) {
  const after = document.getElementById("school") || document.getElementById("team");
  after.insertAdjacentHTML("afterend", `<section class="band vac"><div class="wrap vac-in">
    <div><span class="kicker">join us</span><h2>${esc(V.title)}</h2><p class="lead">${esc(V.text)}</p></div>
    <div class="cta"><a class="btn" href="${esc(C.instagram)}" target="_blank" rel="noopener">${esc(V.cta)}</a><a class="btn ghost" href="tel:${esc(C.phone)}">Подзвонити</a></div></div></section>`);
}

/* картка майстра з роботами */
const MW = C.masterWorks || {};
document.body.insertAdjacentHTML("beforeend", `<div class="mm" id="mm" role="dialog" aria-modal="true" aria-label="Майстер"><div class="mm-box" id="mmBox"></div></div>`);
const mm = document.getElementById("mm"), mmBox = document.getElementById("mmBox");
const closeMm = () => mm.classList.remove("on");
mm.addEventListener("click", e => { if (e.target === mm || e.target.closest(".mm-x")) closeMm(); });
addEventListener("keydown", e => { if (e.key === "Escape") closeMm(); });
document.querySelectorAll("#masters .m").forEach((card, i) => {
  const m = C.masters[i]; if (!m) return;
  const key = MW[m.name], works = key ? (C.gallery || []).filter(g => g.title.includes(key)) : [];
  card.tabIndex = 0; card.classList.add("click");
  if (works.length) card.insertAdjacentHTML("beforeend", `<span class="m-more">Роботи →</span>`);
  const open = () => {
    mmBox.innerHTML = `<button class="mm-x" type="button" aria-label="Закрити">×</button>
      <div class="mm-top">${m.img ? `<img class="mm-ava" src="${esc(m.img)}" alt="">` : ""}<div><span class="kicker">${esc(m.level)}</span><h3>${esc(m.name)}</h3><p>${esc(m.about || "")}</p></div></div>
      ${works.length ? `<div class="mm-works">${works.map(w => `<img src="${esc(w.img)}" alt="${esc(w.title)}" loading="lazy">`).join("")}</div>` : `<p class="mm-empty">Роботи цієї майстрині — в Instagram студії.</p>`}
      <a class="btn" href="#book" id="mmBook">Записатись до ${esc(m.name.replace(/а$/, "и").replace(/ія$/, "ії").replace(/я$/, "і"))}</a>`;
    mm.classList.add("on");
    document.getElementById("mmBook").onclick = () => {
      closeMm(); const sel = document.getElementById("fMaster");
      if (sel) { const o = [...sel.options].find(o => o.text.startsWith(m.name)); if (o) sel.value = o.value; }
    };
    mmBox.querySelector(".mm-x").focus();
  };
  card.addEventListener("click", open);
  card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
});

/* липка кнопка запису на телефоні */
document.body.insertAdjacentHTML("beforeend", `<a class="sticky-book" href="#book">Записатись онлайн</a>`);
const sb = document.querySelector(".sticky-book"), hero = document.querySelector(".hero"), book = document.getElementById("book");
const vis = new Set();
if ("IntersectionObserver" in window) { const so = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); sb.classList.toggle("on", vis.size === 0); }); so.observe(hero); so.observe(book); }

/* інтер'єр студії — фоном у кількох секціях */
const bg = (sel, src, cls) => { const el = document.querySelector(sel); if (el && src) { el.style.setProperty("--bg-img", `url("${src}")`); el.classList.add("has-bg", cls); } };
const P = Object.fromEntries(((C.studio || {}).photos || []).map(([src], i) => [i, src]));
/* сцени-ілюстрації: предмети студії обіграють блоки */
const INK = "#2a1d20";
const wall = el => { if (el) { el.style.setProperty("--bg-img", `url("img/studio/wall.svg")`); el.classList.add("has-bg", "bg-wall"); } };
const vase = `<svg viewBox="-80 -130 160 250" aria-hidden="true">${[[-38,-70,26],[0,-95,28],[36,-68,25],[-18,-40,24],[22,-38,24],[-50,-30,20],[50,-28,20],[2,-58,22]].map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${["#eebcb8","#e3a19d","#f6d9d6"][i%3]}" stroke="${INK}" stroke-width="1.4"/>`).join("")}
  <path d="M-30,0 L30,0 L24,110 L-24,110 Z" fill="rgba(255,255,255,.75)" stroke="${INK}" stroke-width="2.5"/><line x1="-6" y1="0" x2="-10" y2="105" stroke="#7a9a72" stroke-width="3"/><line x1="8" y1="0" x2="10" y2="105" stroke="#7a9a72" stroke-width="3"/></svg>`;
const pampas = `<svg viewBox="-200 -130 400 140" aria-hidden="true">${Array.from({length:20},(_,i)=>{const a=(i/19)*160+10,r=a*Math.PI/180,L=90+((i*37)%60),ex=-Math.cos(r)*L,ey=-Math.sin(r)*L*.7;return `<path d="M0,0 Q${ex*.5},${ey-25} ${ex},${ey}" fill="none" stroke="${["#c9a27a","#e3a19d","#e8d3bf"][i%3]}" stroke-width="${9+i%4*2}" stroke-linecap="round" opacity=".9"/>`}).join("")}</svg>`;

/* запис: форма стоїть на рецепції */
const bookSec = document.getElementById("book");
if (bookSec) {
  wall(bookSec); bookSec.classList.add("bk-scene");
  const form = document.getElementById("form");
  const holder = document.createElement("div"); holder.className = "desk-wrap"; form.replaceWith(holder); holder.appendChild(form);
  holder.insertAdjacentHTML("beforeend", `<div class="desk" aria-hidden="true"><svg viewBox="0 0 600 150" preserveAspectRatio="none"><rect x="0" y="0" width="600" height="18" rx="3" fill="#f6d9d6" stroke="${INK}" stroke-width="2.5"/><rect x="14" y="18" width="572" height="130" fill="#eebcb8" stroke="${INK}" stroke-width="2.5"/>${Array.from({length:44},(_,i)=>`<line x1="${28+i*13}" y1="22" x2="${28+i*13}" y2="146" stroke="${INK}" stroke-width="1" opacity=".3"/>`).join("")}<rect x="14" y="140" width="572" height="8" fill="#fff6d6" opacity=".9"/></svg></div>
    <div class="desk-vase">${vase}</div><div class="desk-pampas">${pampas}</div>`);
}

/* вакансія: дзеркало-арка з підсвіткою */
const vac = document.querySelector(".vac");
if (vac) {
  wall(vac);
  vac.querySelector(".vac-in").insertAdjacentHTML("beforeend", `<div class="mirror" aria-hidden="true"><div class="mirror-in"><span>you</span></div><svg class="stool" viewBox="0 0 120 150"><ellipse cx="60" cy="22" rx="52" ry="18" fill="#e3a19d" stroke="${INK}" stroke-width="2.5"/><line x1="60" y1="40" x2="60" y2="138" stroke="${INK}" stroke-width="5"/><ellipse cx="60" cy="140" rx="36" ry="8" fill="${INK}"/></svg></div>`);
}

/* школа: лампа майстра світить на фото */
const sch = document.getElementById("school");
if (sch) {
  const pic = sch.querySelector(".sch-pic");
  if (pic) pic.insertAdjacentHTML("afterbegin", `<div class="lamp" aria-hidden="true"><svg viewBox="0 0 260 220"><path d="M250,0 L250,40 L150,95" fill="none" stroke="#f3e7e5" stroke-width="7" stroke-linecap="round"/><circle cx="250" cy="40" r="8" fill="#f3e7e5"/><circle cx="150" cy="95" r="8" fill="#f3e7e5"/><path d="M95,92 L165,68 L178,120 Z" fill="#f3e7e5" stroke="#f3e7e5" stroke-width="2" stroke-linejoin="round"/><ellipse cx="125" cy="108" rx="18" ry="9" fill="#fff6d6" transform="rotate(-20 125 108)"/></svg><i class="beam"></i></div>`);
}

/* прайс: лаки стоять на картці прайсу */
const pl = document.getElementById("priceList");
if (pl) {
  let sd = 5; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  let s = "", x = 8; const cols = [INK, "#e3a19d", "#fff", "#eebcb8", "#b9566a", "#f6d9d6", "#c9a27a"];
  for (let k = 0; k < 9; k++) { const h = 40 + r() * 26, c = cols[Math.floor(r() * cols.length)]; s += `<rect x="${x}" y="${90 - h}" width="20" height="${h}" rx="4" fill="${c}" stroke="${INK}" stroke-width="2"/><rect x="${x + 5}" y="${90 - h - 16}" width="10" height="16" rx="1.5" fill="${INK}"/>`; x += 27; }
  pl.insertAdjacentHTML("beforebegin", `<div class="price-bottles" aria-hidden="true"><svg viewBox="0 0 ${x} 92">${s}</svg></div>`);
  pl.parentElement.classList.add("price-wrap");
}
/* контакти: карта стоїть у шафі-вітрині як у рамці */
{
  const ct = document.getElementById("contacts"), map = document.getElementById("map");
  if (ct && map) {
    ct.classList.add("ct-scene");
    let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const cols = ["#2a1d20", "#e3a19d", "#fff", "#eebcb8", "#b9566a", "#f6d9d6"];
    const shelf = (w, h) => { let s = "", x = 14; while (x < w - 24) { const bh = 34 + rnd() * 30, c = cols[Math.floor(rnd() * cols.length)];
      s += `<rect x="${x}" y="${h - 12 - bh}" width="16" height="${bh}" rx="3" fill="${c}" stroke="#2a1d20" stroke-width="1.6"/><rect x="${x + 4}" y="${h - 24 - bh}" width="8" height="12" rx="1" fill="#2a1d20"/>`; x += 22 + rnd() * 10; }
      return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${s}<rect x="0" y="${h - 12}" width="${w}" height="12" fill="#eebcb8" stroke="#2a1d20" stroke-width="2"/></svg>`; };
    const plant = `<svg viewBox="-170 -200 340 300" aria-hidden="true">${Array.from({length: 8}, (_, i) => { const a = (-70 + i * 20 - 90) * Math.PI / 180, ex = Math.cos(a) * 150, ey = Math.sin(a) * 170;
      return `<path d="M0,0 Q${ex * .3},${ey * .6} ${ex},${ey}" fill="none" stroke="#5e7a5a" stroke-width="3"/>` + [.45, .7, .9].map(t => `<ellipse cx="${ex * t + 9}" cy="${ey * t}" rx="15" ry="6" fill="#86a27f" transform="rotate(${-70 + i * 20} ${ex * t + 9} ${ey * t})"/><ellipse cx="${ex * t - 9}" cy="${ey * t}" rx="15" ry="6" fill="#86a27f" transform="rotate(${70 - i * 20} ${ex * t - 9} ${ey * t})"/>`).join(""); }).join("")}
      <path d="M-42,0 L42,0 L32,95 L-32,95 Z" fill="#fff" stroke="#2a1d20" stroke-width="2.5"/></svg>`;
    const base = `<svg viewBox="0 0 600 130" preserveAspectRatio="none" aria-hidden="true"><rect x="2" y="2" width="596" height="110" fill="#eebcb8" stroke="#2a1d20" stroke-width="2.5"/>
      <line x1="300" y1="2" x2="300" y2="112" stroke="#2a1d20" stroke-width="2"/>${[0, 1].map(k => `<rect x="${280 + k * 30}" y="45" width="10" height="26" rx="2" fill="#2a1d20"/>`).join("")}
      <line x1="40" y1="112" x2="40" y2="128" stroke="#2a1d20" stroke-width="5"/><line x1="560" y1="112" x2="560" y2="128" stroke="#2a1d20" stroke-width="5"/></svg>`;
    const cab = document.createElement("div"); cab.className = "cab";
    map.replaceWith(cab);
    cab.innerHTML = `<div class="cab-shelf">${shelf(600, 90)}</div><div class="cab-shelf s2">${shelf(600, 90)}</div><div class="cab-frame"></div><div class="cab-base">${base}</div><div class="cab-plant">${plant}</div>`;
    cab.querySelector(".cab-frame").appendChild(map);
    const txt = ct.querySelector(".contacts > div");
    if (txt) txt.insertAdjacentHTML("afterbegin", `<div class="neon" aria-hidden="true"><b>YULI</b><i>Art</i><small>nail studio &amp; school</small></div>`);
    ct.style.setProperty("--bg-img", `url("img/studio/wall.svg")`); ct.classList.add("has-bg", "bg-wall");
  }
}

/* поява секцій при скролі */
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .12});
  document.querySelectorAll(".band .wrap").forEach(el => { el.classList.add("rise"); io.observe(el); });
}
}
