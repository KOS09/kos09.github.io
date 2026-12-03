/* Шаблон нейл-студії — уся логіка й розмітка.
   Дані беруться з window.CONFIG (файл config.js у папці клієнта).
   Порожній масив (masters, reviews, promos, steps, gallery) = секція не показується. */
{
const C = window.CONFIG;
const T = Object.assign({accent:"#8e1b3a", accentInk:"#fff", blush:"#f6e3e0", line:"#ecd7d3", card:"#fffafa",
  ink:"#241417", soft:"#6d5a5d", fontDisplay:"Cormorant Garamond", fontDisplayWeight:600, fontBody:"Manrope",
  palette:["#f3ddd5","#e9c2ba","#d99a92","#c4626a","#8e1b3a","#5e1026","#b3122e","#e8b7b5","#f7ece6"]}, C.theme || {});
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = n => n == null || n === "" ? "—" : typeof n === "number" ? n.toLocaleString("uk-UA") + " грн" : esc(n) + " грн";
const fmtPhone = p => p.replace(/^\+?380(\d{2})(\d{3})(\d{2})(\d{2})$/, "+380 $1 $2 $3 $4");
const has = a => Array.isArray(a) && a.length > 0;
const L = Object.assign({master:"Майстер", top:"Топ-майстер"}, C.levels || {});

/* ---- тема й шрифти ---- */
const R = document.documentElement.style;
[["--acc",T.accent],["--acc-ink",T.accentInk],["--blush",T.blush],["--line",T.line],["--card",T.card],["--ink",T.ink],["--soft",T.soft],
 ["--fd",`"${T.fontDisplay}",Georgia,serif`],["--fb",`"${T.fontBody}",system-ui,sans-serif`],["--fdw",T.fontDisplayWeight]].forEach(([k,v]) => R.setProperty(k, v));
const fl = document.createElement("link"); fl.rel = "stylesheet";
fl.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(T.fontDisplay)}:wght@300;400;500;600;700&family=${encodeURIComponent(T.fontBody)}:wght@400;500;700&display=swap`;
document.head.appendChild(fl);

if (C.favicon) { const fi = document.createElement("link"); fi.rel = "icon"; fi.href = C.favicon; document.head.appendChild(fi); }

/* ---- розмітка ---- */
const sec = (on, html) => on ? html : "";
const nav = [["#works","Роботи",has(C.gallery)],["#prices","Прайс",has(C.prices)],["#calc","Калькулятор",!!C.calc],["#courses",(C.courses && C.courses.nav) || "Курси",!!C.courses],["#team",C.teamTitle || "Майстри",has(C.masters)],["#contacts","Контакти",true]];
document.body.insertAdjacentHTML("afterbegin", `
${sec(C.demoNote, `<p class="demo">${esc(C.demoNote)}</p>`)}
<header>${sec(true, `<div class="topbar"><div class="wrap"><span id="todayHours"></span><a href="tel:${esc(C.phone)}">${esc(fmtPhone(C.phone))}</a>${C.instagram ? `<a href="${esc(C.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ""}</div></div>`)}<div class="nav">
  <a class="logo" href="#top">${C.logo ? `<img src="${esc(C.logo)}" alt="${esc(C.name)}">${C.logoText ? esc(C.logoText) : ""}` : `<svg width="16" height="22" viewBox="0 0 32 40" aria-hidden="true"><path d="M4 38C4 14 10 2 16 2s12 12 12 36z" fill="var(--acc)"/></svg>${esc(C.name)}`}</a>
  <nav aria-label="Розділи">${nav.filter(n => n[2]).map(n => `<a href="${n[0]}">${n[1]}</a>`).join("")}</nav>
  <a class="btn sm" href="${C.bookingUrl ? esc(C.bookingUrl) + '" target="_blank" rel="noopener' : "#book"}">Записатись</a>
</div></header>
<main id="top">
<section class="hero"><div>
  <div class="status"><i class="dot" id="dot"></i><span id="status"></span></div>
  <h1>${esc(C.title)}${C.titleAccent ? `<em>${esc(C.titleAccent)}</em>` : ""}</h1>
  <p class="sub">${esc(C.slogan)}</p>
  <div class="cta"><a class="btn" href="${C.bookingUrl ? esc(C.bookingUrl) + '" target="_blank" rel="noopener' : "#book"}">Записатись онлайн</a>${sec(has(C.gallery), `<a class="btn ghost" href="#works">Подивитись роботи</a>`)}</div>
  ${sec(has(C.facts), `<div class="facts">${(C.facts||[]).map(f => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join("")}</div>`)}
</div><div class="fan" aria-hidden="true">${C.logoFull ? `<div class="badge"><img src="${esc(C.logoFull)}" alt=""></div>` : ""}${C.heroImg ? `<img src="${esc(C.heroImg)}" alt="">` : `<svg id="fan" viewBox="0 0 500 400"></svg>`}</div></section>
${sec(has(C.prices), `<section class="band" id="services"><div class="wrap"><h2>${esc(C.servicesTitle || "Послуги")}</h2><div class="svc" id="svc"></div></div></section>`)}
${sec(has(C.gallery), `<section class="band blush" id="works"><div class="wrap">
  <h2>Наші роботи</h2><p class="lead">Оберіть стиль, який подобається, і покажіть майстрині на записі.</p>
  <div class="chips" id="filters" role="group" aria-label="Фільтр робіт"></div><div class="grid" id="gallery"></div></div></section>`)}
${sec(has(C.prices), `<section class="band" id="prices"><div class="wrap">
  <h2>Прайс</h2><p class="lead">${esc(C.priceNote || "")}</p>
  <div class="tabs" id="tabs" role="tablist" aria-label="Категорії послуг"></div><ul class="price" id="priceList"></ul></div></section>`)}
${sec(!!C.calc, `<section class="band blush" id="calc"><div class="wrap">
  <h2>Скільки коштуватиме мій манікюр?</h2><p class="lead">Зберіть процедуру — і одразу побачите орієнтовну ціну без переписки в директі.</p>
  <div class="calc"><div class="opts" id="opts"></div>
  <aside class="total" aria-live="polite"><span>Орієнтовно</span><b id="sum">0 грн</b><ul id="sumList"></ul>
  <button class="btn" type="button" id="calcBook">Записатись на це</button><p class="fine">Точну ціну майстриня назве після огляду нігтів.</p></aside></div></div></section>`)}
${sec(has(C.masters), `<section class="band" id="team"><div class="wrap"><h2>${esc(C.teamTitle || "Майстри")}</h2>${C.teamNote ? `<p class="lead">${esc(C.teamNote)}</p>` : ""}<div class="team" id="masters"></div></div></section>`)}
${sec(has(C.steps), `<section class="band blush"><div class="wrap"><h2>Стерильно — без компромісів</h2><p class="lead">Ось що відбувається з інструментом між клієнтками.</p><div class="steps" id="steps"></div></div></section>`)}
${sec(has(C.reviews), `<section class="band" id="reviews"><div class="wrap"><h2>Відгуки</h2><div class="rev" id="rev" tabindex="0" aria-label="Відгуки"></div>
  <div class="arrows"><button class="btn ghost sm" type="button" id="prev" aria-label="Попередній">←</button><button class="btn ghost sm" type="button" id="next" aria-label="Наступний">→</button></div></div></section>`)}
${sec(!!C.courses, `<section class="band" id="courses"><div class="wrap courses"><div><h2>${esc(C.courses?.title || "Курси")}</h2><p class="lead">${esc(C.courses?.text || "")}</p>${C.courses?.url ? `<a class="btn" href="${esc(C.courses.url)}" target="_blank" rel="noopener">${esc(C.courses.cta || "Дізнатись деталі")}</a>` : ""}</div><ol class="clist">${(C.courses?.items || []).map(i => `<li><h3>${esc(i[0])}</h3>${i[1] ? `<p>${esc(i[1])}</p>` : ""}</li>`).join("")}</ol></div></section>`)}
${sec(has(C.promos), `<section class="band blush"><div class="wrap"><h2>${esc(C.promoTitle || "Акції та сертифікати")}</h2><div class="promo" id="promos"></div></div></section>`)}
<section class="band" id="book"><div class="wrap book"><div>
  <h2>Запис онлайн</h2><p class="lead">Залиште заявку — ми передзвонимо в робочий час і підтвердимо день та годину.</p>${C.bookingUrl ? `<p style="margin-bottom:16px"><a class="btn" href="${esc(C.bookingUrl)}" target="_blank" rel="noopener">Обрати майстра й час онлайн</a></p>` : ""}<p class="fine" id="bookAlt"></p></div>
  <form id="form" novalidate>
    <div class="row2"><label class="f">Ім'я<input id="fName" autocomplete="name" required><span class="err" id="eName"></span></label>
    <label class="f">Телефон<input id="fPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380 __ ___ __ __" required><span class="err" id="ePhone"></span></label></div>
    <label class="f">Послуга<select id="fService"></select></label>
    <div class="row2"><label class="f">Майстер<select id="fMaster"></select></label><label class="f">Бажаний день<input id="fDate" type="date"></label></div>
    <label class="f">Коментар<textarea id="fNote" placeholder="Наприклад: хочу френч, як на фото в галереї"></textarea></label>
    <button class="btn" type="submit" id="send">Надіслати заявку</button>
    <p class="fine">Натискаючи кнопку, ви погоджуєтесь на обробку імені й телефону лише для запису.</p>
    <div class="ok" id="ok"><h3 id="okH">Дякуємо!</h3><p id="okP">Заявку прийнято. Ми зателефонуємо, щоб підтвердити час.</p></div>
  </form></div></section>
<section class="band blush" id="contacts"><div class="wrap contacts"><div>
  <h2>Контакти</h2><p>${esc(C.city)}, ${esc(C.address)}</p><p><a href="tel:${esc(C.phone)}">${esc(fmtPhone(C.phone))}</a></p>
  <ul class="hours" id="hours"></ul><div class="cta" id="socials"></div></div><div class="map" id="map"></div></div></section>
</main>
<footer><div class="wrap"><span>© ${new Date().getFullYear()} ${esc(C.name)}, ${esc(C.city)}</span><span>${esc(C.footerNote || "")}</span></div></footer>
<div class="float" id="float"></div>
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Робота"><button class="btn sm" type="button" id="lbClose">Закрити</button><div id="lbBody"></div></div>`);
const $ = id => document.getElementById(id);

/* ---- віяло типс ---- */
const tipPath = (w, h) => `M${-w/2},0 C${-w/2},${-h*.62} ${-w*.22},${-h} 0,${-h} C${w*.22},${-h} ${w/2},${-h*.62} ${w/2},0 Z`;
if ($("fan")) {
  const P = T.palette, step = 128 / Math.max(P.length - 1, 1);
  $("fan").innerHTML = `<defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <ellipse cx="250" cy="372" rx="190" ry="14" fill="#000" opacity=".08"/>` +
  P.map((c, i) => `<g transform="translate(250 360)"><g class="tip-in" style="animation-delay:${i*60}ms;transform:rotate(${-64 + i*step}deg)">
  <rect x="-6" y="-60" width="12" height="70" rx="6" fill="#d8d0cc"/>
  <path d="${tipPath(66,250)}" transform="translate(0 -60)" fill="${esc(c)}" stroke="rgba(0,0,0,.08)"/>
  <path d="${tipPath(66,250)}" transform="translate(0 -60)" fill="url(#gl)"/></g></g>`).join("") +
  `<circle cx="250" cy="360" r="18" fill="var(--acc)"/><circle cx="250" cy="360" r="6" fill="var(--acc-ink)"/>`;
}

/* ---- галерея ---- */
const pic = (g, cls = "pic") => g.img ? `<img class="${cls}" src="${esc(g.img)}" alt="${esc(g.title)}" loading="lazy">`
  : `<svg class="${cls}" viewBox="0 0 400 400" role="img" aria-label="${esc(g.title)}"><rect width="400" height="400" fill="var(--blush)"/>${[-130,-65,0,65,125].map((x,i)=>`<g transform="translate(${200+x} ${300-[30,70,82,70,20][i]}) rotate(${[-18,-8,0,8,20][i]})"><rect x="-27" y="-6" width="54" height="160" rx="27" fill="#efcfc2"/><path d="${tipPath(44,110)}" fill="${esc(g.base||"#e8b7b5")}"/></g>`).join("")}</svg>`;
if (has(C.gallery)) {
  const cats = ["Усі", ...new Set(C.gallery.map(g => g.cat))];
  let cur = "Усі";
  const render = () => {
    $("filters").innerHTML = cats.map(c => `<button class="chip" type="button" data-c="${esc(c)}" aria-pressed="${c === cur}">${esc(c)}</button>`).join("");
    $("gallery").innerHTML = C.gallery.map((g, i) => (cur === "Усі" || g.cat === cur) ? `<figure class="work" data-i="${i}" tabindex="0">${pic(g)}<figcaption>${esc(g.title)}</figcaption></figure>` : "").join("");
  };
  $("filters").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (b) { cur = b.dataset.c; render(); } });
  const open = el => { const g = C.gallery[+el.dataset.i]; $("lbBody").innerHTML = pic(g) + `<p>${esc(g.title)} · ${esc(g.cat)}</p>`; $("lb").classList.add("on"); $("lbClose").focus(); };
  $("gallery").addEventListener("click", e => { const f = e.target.closest(".work"); if (f) open(f); });
  $("gallery").addEventListener("keydown", e => { const f = e.target.closest(".work"); if (f && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(f); } });
  render();
}
const closeLb = () => $("lb").classList.remove("on");
$("lbClose").addEventListener("click", closeLb);
$("lb").addEventListener("click", e => { if (e.target === $("lb")) closeLb(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLb(); });

/* ---- рівні майстрів: CONFIG.levelList (напр. ["Молодший","Майстер","Топ","Преміум"]) або 2 рівні з levels ---- */
const LV = has(C.levelList) ? C.levelList : [L.master, L.top];
// ціна для рівня i: [назва, ціна] / [назва, ціна, ціна топ] / [назва, [ціни по рівнях]]
const priceAt = (a, b, i) => Array.isArray(a) ? (a[i] ?? a[a.length - 1]) : (i > 0 && b != null ? b : a);

/* ---- прайс: [назва, опис, ціна, ціна топ] або [назва, опис, [ціни по рівнях]] ---- */
if (has(C.prices)) {
  let cur = 0;
  const render = () => {
    const cat = C.prices[cur], vals = it => Array.isArray(it[2]) ? it[2] : (it[3] != null ? [it[2], it[3]] : null);
    const multi = cat.items.some(vals), n = multi ? Math.max(...cat.items.map(it => (vals(it) || []).length)) : 1;
    $("tabs").innerHTML = C.prices.map((p, i) => `<button class="chip" role="tab" type="button" data-t="${i}" aria-selected="${i === cur}" aria-pressed="${i === cur}">${esc(p.cat)}</button>`).join("");
    const ul = $("priceList"); ul.className = "price" + (multi ? "" : " one"); ul.style.setProperty("--n", n);
    ul.innerHTML = (multi ? `<li class="head"><span></span><div class="costs">${LV.slice(0, n).map(l => `<span class="cost">${esc(l)}</span>`).join("")}</div><span></span></li>` : "") +
      cat.items.map(it => { const v = vals(it);
        const costs = v ? v.map((x, i) => `<span class="cost" data-l="${esc(LV[i] || "")}">${money(x)}</span>`).join("") : `<span class="cost${multi ? " span2" : ""}">${money(it[2])}</span>`;
        return `<li><div>${esc(it[0])}${it[1] ? `<small>${esc(it[1])}</small>` : ""}</div><div class="costs">${costs}</div><button class="btn ghost sm" type="button" data-book="${esc(it[0])}">Записатись</button></li>`; }).join("");
  };
  $("tabs").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) { cur = +b.dataset.t; render(); } });
  $("priceList").addEventListener("click", e => { const b = e.target.closest("[data-book]"); if (b) goBook(b.dataset.book); });
  render();
}

/* ---- калькулятор: групи [назва, ціна, ціна топ] або [назва, [ціни по рівнях]] + перемикач рівня ---- */
let calcText = "";
if (C.calc) {
  const G = C.calc.groups.slice();
  if (C.calc.topToggle || C.calc.levelToggle) G.push({title:"Рівень майстра", type:"radio", level:true, def:C.calc.levelDef || 0, items:LV.map(l => [l, 0])});
  $("opts").innerHTML = G.map((g, gi) => `<fieldset><legend>${esc(g.title)}</legend><div class="seg">${g.items.map((it, i) =>
    `<label><input type="${g.type}" name="g${gi}" value="${i}" ${g.type === "radio" && i === (g.def || 0) ? "checked" : ""}><span data-g="${gi}" data-i="${i}"></span></label>`).join("")}</div></fieldset>`).join("");
  const calc = () => {
    const lg = G.findIndex(g => g.level), lvl = lg > -1 ? +(document.querySelector(`input[name=g${lg}]:checked`)?.value || 0) : 0;
    let sum = 0; const parts = [];
    document.querySelectorAll("#opts span[data-g]").forEach(sp => { const g = G[+sp.dataset.g], it = g.items[+sp.dataset.i], p = priceAt(it[1], it[2], lvl);
      sp.textContent = it[0] + (g.level ? "" : p ? ` · ${+sp.dataset.g === 0 ? "" : "+"}${p}` : ""); });
    G.forEach((g, gi) => { if (g.level) { if (lg > -1 && G.length) parts.push(LV[lvl]); return; }
      document.querySelectorAll(`input[name=g${gi}]:checked`).forEach(inp => { const it = g.items[+inp.value], p = priceAt(it[1], it[2], lvl); sum += p; if (p || gi === 0) parts.push(it[0]); }); });
    $("sum").textContent = money(sum);
    $("sumList").innerHTML = parts.map(p => `<li>${esc(p)}</li>`).join("");
    calcText = parts.join(", ") + ` (≈ ${money(sum)})`;
  };
  $("opts").addEventListener("change", calc); calc();
  $("calcBook").addEventListener("click", () => { $("fNote").value = "З калькулятора: " + calcText; goBook(); });
}

/* ---- майстри, кроки, відгуки, акції ---- */
if (has(C.masters)) $("masters").innerHTML = C.masters.map(m => `<div class="m">${m.img ? `<img class="photo" src="${esc(m.img)}" alt="${esc(m.name)}" loading="lazy">` : `<div class="ava" aria-hidden="true">${esc(m.name[0])}</div>`}<h3>${esc(m.name)}</h3><span class="tag">${esc(m.level)}</span><p>${esc(m.about || "")}</p></div>`).join("");
if (has(C.steps)) $("steps").innerHTML = C.steps.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("");
if (has(C.reviews)) {
  $("rev").innerHTML = C.reviews.map(([t, a]) => `<blockquote><p>«${esc(t)}»</p><cite>${esc(a)}</cite></blockquote>`).join("");
  const slide = d => { const r = $("rev"), w = r.firstElementChild?.offsetWidth || 300; r.scrollBy({left: d * (w + 16), behavior: "smooth"}); };
  $("prev").addEventListener("click", () => slide(-1)); $("next").addEventListener("click", () => slide(1));
  $("rev").addEventListener("keydown", e => { if (e.key === "ArrowLeft") slide(-1); if (e.key === "ArrowRight") slide(1); });
}
if (has(C.promos)) $("promos").innerHTML = C.promos.map(([h, p], i) => `<div><span class="pnum">${String(i + 1).padStart(2, "0")}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("");

/* ---- форма запису ---- */
const services = (C.prices || []).flatMap(p => p.items.map(i => i[0]));
$("fService").innerHTML = `<option>Підкажіть, будь ласка</option>` + services.map(s => `<option>${esc(s)}</option>`).join("");
$("fMaster").innerHTML = `<option>Будь-який вільний</option>` + (has(C.masters) ? C.masters.filter(m => m.book !== false).map(m => `<option>${esc(m.name)} — ${esc(m.level)}</option>`) : LV.map(l => `<option>${esc(l)}</option>`)).join("");
$("fDate").min = new Date().toISOString().slice(0, 10);
function goBook(service) { if (service && services.includes(service)) $("fService").value = service; $("book").scrollIntoView({behavior: "smooth"}); setTimeout(() => $("fName").focus({preventScroll: true}), 500); }
$("fPhone").addEventListener("focus", e => { if (!e.target.value) e.target.value = "+380 "; });
$("fPhone").addEventListener("input", e => {
  let d = e.target.value.replace(/\D/g, ""); if (!d.startsWith("380")) d = "380" + d.replace(/^0/, "");
  const r = d.slice(3, 12);
  e.target.value = "+380" + (r ? " " + r.slice(0, 2) : "") + (r.length > 2 ? " " + r.slice(2, 5) : "") + (r.length > 5 ? " " + r.slice(5, 7) : "") + (r.length > 7 ? " " + r.slice(7, 9) : "");
});
const B = C.booking || {}, live = !!((B.telegramToken && B.telegramChatId) || B.formsubmitEmail);
$("form").addEventListener("submit", async e => {
  e.preventDefault();
  const name = $("fName").value.trim(), phone = $("fPhone").value.replace(/\D/g, "");
  $("eName").textContent = name.length < 2 ? "Вкажіть ім'я" : "";
  $("ePhone").textContent = phone.length !== 12 ? "Номер у форматі +380 XX XXX XX XX" : "";
  if (name.length < 2 || phone.length !== 12) return;
  const text = `Нова заявка з сайту\nІм'я: ${name}\nТелефон: +${phone}\nПослуга: ${$("fService").value}\nМайстер: ${$("fMaster").value}\nДень: ${$("fDate").value || "не вказано"}\nКоментар: ${$("fNote").value || "—"}`;
  $("send").disabled = true; $("send").textContent = "Надсилаємо…";
  let ok = !live;
  try {
    if (B.telegramToken && B.telegramChatId) ok = (await fetch(`https://api.telegram.org/bot${B.telegramToken}/sendMessage`, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({chat_id:B.telegramChatId, text})})).ok;
    if (B.formsubmitEmail) ok = (await fetch(`https://formsubmit.co/ajax/${B.formsubmitEmail}`, {method:"POST", headers:{"Content-Type":"application/json", Accept:"application/json"}, body:JSON.stringify({_subject:"Запис з сайту", message:text})})).ok || ok;
  } catch (err) { ok = false; }
  if (!live) { $("okH").textContent = "Це демо-версія"; $("okP").textContent = `Заявка нікуди не надсилається. Записатись можна за телефоном ${fmtPhone(C.phone)}.`; }
  else if (!ok) { $("send").disabled = false; $("send").textContent = "Надіслати заявку"; $("ePhone").textContent = `Не вдалося надіслати. Зателефонуйте: ${fmtPhone(C.phone)}`; return; }
  [...$("form").children].forEach(c => { if (c.id !== "ok") c.style.display = "none"; });
  $("ok").style.display = "block";
});

/* ---- контакти, графік, статус ---- */
const days = ["Неділя","Понеділок","Вівторок","Середа","Четвер","П'ятниця","Субота"];
const now = new Date(), today = now.getDay(), hm = now.getHours() * 60 + now.getMinutes(), toMin = t => +t.slice(0, 2) * 60 + +t.slice(3);
$("hours").innerHTML = [1,2,3,4,5,6,0].map(d => `<li class="${d === today ? "today" : ""}"><span>${days[d]}</span><span>${C.hours[d] ? esc(C.hours[d].join("–")) : "вихідний"}</span></li>`).join("");
const h = C.hours[today], isOpen = h && hm >= toMin(h[0]) && hm < toMin(h[1]);
$("dot").classList.toggle("off", !isOpen);
$("status").textContent = isOpen ? `Відчинено до ${h[1]}` : "Зараз зачинено — залиште заявку онлайн";
const soc = [["Instagram", C.instagram], ["Telegram", C.telegram], ["Viber", C.viber]].filter(s => s[1]);
$("socials").innerHTML = soc.map(([n, u]) => `<a class="btn ghost sm" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join("");
$("bookAlt").textContent = `Або напишіть нам${soc.length ? ": " + soc.map(s => s[0]).join(", ") : ""} · ${fmtPhone(C.phone)}`;
$("map").classList.toggle("has", !!C.mapEmbed);
$("map").innerHTML = C.mapEmbed ? `<iframe src="${esc(C.mapEmbed)}" loading="lazy" title="Карта"></iframe>`
  : `<div><h3 style="margin-bottom:6px">${esc(C.address)}</h3><p style="margin-bottom:16px">${esc(C.city)}</p><a class="btn" href="${esc(C.mapLink || "https://maps.google.com/?q=" + encodeURIComponent(C.city + " " + C.address))}" target="_blank" rel="noopener">Відкрити в Google Maps</a></div>`;
const ico = {
  call: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  ig: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'
};
$("float").innerHTML = (C.instagram ? `<a href="${esc(C.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${ico.ig}</a>` : "") + `<a href="tel:${esc(C.phone)}" aria-label="Подзвонити">${ico.call}</a>`;

/* ---- картки послуг (з прайсу) ---- */
if (has(C.prices)) {
  const nums = v => (Array.isArray(v) ? v : [v]).flatMap(x => typeof x === "number" ? [x] : String(x ?? "").match(/\d+/g)?.map(Number) || []);
  $("svc").innerHTML = C.prices.map((p, i) => { const main = p.items.filter(it => Array.isArray(it[2]) || typeof it[2] === "number"), m = Math.min(...(main.length ? main : p.items).flatMap(it => nums(it[2])).filter(n => n >= 100));
    return `<button class="svc-card" type="button" data-i="${i}"><span class="pnum">${String(i + 1).padStart(2, "0")}</span><h3>${esc(p.cat)}</h3><span>${isFinite(m) ? `від ${m.toLocaleString("uk-UA")} грн` : `${p.items.length} послуг`}</span><span class="arr" aria-hidden="true">→</span></button>`; }).join("");
  $("svc").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (!b) return; document.querySelector(`#tabs [data-t="${b.dataset.i}"]`)?.click(); $("prices").scrollIntoView({behavior: "smooth"}); });
}
/* ---- номери секцій ---- */
document.querySelectorAll("main section.band h2").forEach((h, i) => h.insertAdjacentHTML("beforebegin", `<span class="sec-num">${String(i + 1).padStart(2, "0")}</span>`));
$("todayHours").textContent = h ? `Сьогодні ${h[0]}–${h[1]}` : "Сьогодні вихідний";

/* ---- SEO-розмітка ---- */
const ld = {"@context":"https://schema.org","@type":"NailSalon",name:C.name,telephone:C.phone,address:{"@type":"PostalAddress",streetAddress:C.address,addressLocality:C.city,addressCountry:"UA"},sameAs:soc.map(s => s[1])};
const s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
}
