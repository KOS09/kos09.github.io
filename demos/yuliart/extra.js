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

/* поява секцій при скролі */
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .12});
  document.querySelectorAll(".band .wrap").forEach(el => { el.classList.add("rise"); io.observe(el); });
}
}
