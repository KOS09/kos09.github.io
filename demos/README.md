# Демо-сайти для нейл-студій

```
_template/   шаблон (style.css + app.js) — один на всіх клієнтів
joms/        клієнт: index.html + config.js + img/
build.py     збирає готовий сайт для клієнта, який заплатив
```

## Нова студія (5–10 хв)
1. Скопіюйте папку `joms` → `назва-студії`.
2. У `config.js` замініть назву, адресу, телефон, Instagram, графік, прайс, кольори (theme).
3. Покладіть фото робіт у `img/` (квадратні .webp) і пропишіть їх у `gallery`.
4. Відкрийте `назва-студії/index.html` у браузері й перевірте.

## Публікація демо (GitHub Pages)
Папка `demos` лежить у репозиторії kos09.github.io — GitHub Pages публікує її автоматично.
Посилання для студії: `https://kos09.github.io/demos/joms/`

## Клієнт заплатив
`python build.py joms` → папка `dist/joms/` з одним index.html та img.
Демо-позначка й noindex прибираються самі. Додайте в config.js токен Telegram-бота
(booking) і посилання карти (mapEmbed) перед збиранням.
