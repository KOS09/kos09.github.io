/* YS Beauty Studio — дані для сайту. Міняйте тут, шаблон не чіпайте. */
window.CONFIG = {
  demoNote: "Демо-концепт сайту для YS Beauty Studio, підготовлений як пропозиція. Це не офіційний сайт студії.",
  name: "YS Beauty Studio",
  title: "YS Beauty Studio",
  slogan: "Краса в деталях. Манікюр, нарощування й педикюр у центрі Полтави — nails, aesthetic, care. Працюємо за попереднім записом.",
  city: "Полтава",
  address: "вул. Шведська, 2, 4 поверх, каб. 408",
  phone: "+380990503395",
  instagram: "https://instagram.com/ys.beauty.studio.poltava",
  telegram: "",
  viber: "+380990503395",
  mapLink: "",
  mapEmbed: "",
  logo: "img/logo.png",
  logoText: "YS Beauty Studio",
  logoFull: "img/logo.png",
  favicon: "img/favicon.png",
  heroImg: "",
  theme: {
    accent: "#141414", accentInk: "#ffffff", blush: "#f2ede6", line: "#e3dbd0", card: "#fcfaf6",
    ink: "#141414", soft: "#6b645c", fontDisplay: "Cormorant Garamond", fontDisplayWeight: 500, fontBody: "Montserrat",
    palette: ["#f2ede6","#e9d9d4","#f3b8c6","#e88fb0","#d9c7b8","#8c6b5d","#3a2a26","#141414","#faf6f0"]
  },
  facts: [["Центр","Полтави, вул. Шведська"],["Краса","в деталях"],["За записом","без черг і очікування"]],
  hours: {1:["09:00","20:00"],2:["09:00","20:00"],3:["09:00","20:00"],4:["09:00","20:00"],5:["09:00","20:00"],6:["10:00","18:00"],0:null},
  levelList: ["Топ-майстер","Майстер"],
  priceNote: "Ціни в гривнях. У студії працюють два майстри — ціна залежить від того, до кого записуєтесь.",
  prices: [
    {cat:"Манікюр", items:[
      ["Комплекс","манікюр + покриття",[700,650]],
      ["Манікюр без покриття","",[500,450]],
      ["Нарощування","",["від 950",null]],
      ["Чоловічий манікюр","",[550,null]],
      ["Зняття без подальшого покриття","",[100,100]],
      ["Ремонт 1 нігтя","",[70,70]]]},
    {cat:"Дизайн", items:[
      ["Френч","","+50"],
      ["Втирка / стрази","","+50"]]},
    {cat:"Педикюр", items:[
      ["Педикюр + покриття","",[null,800]],
      ["Педикюр без покриття","",[null,600]],
      ["Чистка пальчиків + покриття","",[null,650]],
      ["Чистка пальчиків","",[null,400]]]}
  ],
  calc: {
    levelToggle: true, levelDef: 1,
    groups: [
      {title:"Манікюр", type:"radio", def:0, items:[["Комплекс (манікюр + покриття)",[700,650]],["Манікюр без покриття",[500,450]],["Нарощування (від)",[950,950]],["Без манікюру",0]]},
      {title:"Дизайн", type:"checkbox", items:[["Френч",50],["Втирка / стрази",50]]},
      {title:"Педикюр", type:"radio", items:[["Без педикюру",0],["Педикюр + покриття",800],["Чистка пальчиків + покриття",650]]}
    ]
  },
  gallery: [
    {cat:"Дизайн", title:"Рожева кішка", img:"img/cat-eye.webp"},
    {cat:"Нарощування", title:"Молочні стилети", img:"img/milky-stiletto.webp"},
    {cat:"Дизайн", title:"Сухоцвіти на молочному", img:"img/dried-flowers.webp"},
    {cat:"Френч", title:"Класичний френч", img:"img/classic-french.webp"},
    {cat:"Дизайн", title:"Шоколадні блискітки", img:"img/brown-glitter.webp"},
    {cat:"Нарощування", title:"Рожевий, чорний і леопард", img:"img/pink-black-stiletto.webp"},
    {cat:"Однотон", title:"Чорний глянець", img:"img/black-gloss.webp"},
    {cat:"Однотон", title:"Ніжний рожевий", img:"img/bubblegum-pink.webp"},
    {cat:"Однотон", title:"Тихий люкс", img:"img/nude-square.webp"}
  ],
  teamTitle: "Майстри",
  teamNote: "",
  masters: [],
  steps: [],
  reviews: [],
  promoTitle: "Чому YS",
  promos: [
    ["Краса в деталях","Акуратна кутикула, рівне покриття й форма, що тримається до наступного візиту."],
    ["За попереднім записом","Ваш час — лише ваш: без черг і очікування в коридорі."],
    ["Центр міста","вул. Шведська, 2, 4 поверх, кабінет 408 — легко дістатися з будь-якого району."]
  ],
  booking: { telegramToken:"", telegramChatId:"", formsubmitEmail:"" },
  footerNote: "nails • aesthetic • care"
};
