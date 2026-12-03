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

/* поява секцій при скролі */
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .12});
  document.querySelectorAll(".band .wrap").forEach(el => { el.classList.add("rise"); io.observe(el); });
}
}
