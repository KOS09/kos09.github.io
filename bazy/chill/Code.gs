/**
 * БАЗА ВІДПОЧИНКУ — бронювання в Google Таблицю (Google Apps Script, веб-застосунок).
 *
 * НАЛАШТУВАННЯ (один раз, ~10 хвилин):
 *  1) Створіть Google Таблицю (напр. «Chill — бронювання»).
 *  2) Розширення → Apps Script. Видаліть усе, вставте цей файл. Заповніть HOUSES нижче. Збережіть.
 *  3) Зверху оберіть функцію setup → «Виконати» → дозвольте доступ.
 *     З'явиться аркуш «Бронювання» з заголовками й випадаючими списками.
 *  4) Telegram (необов'язково, але дуже зручно):
 *     @BotFather → /newbot → отримаєте токен. Напишіть своєму боту будь-що.
 *     Apps Script → ⚙ Налаштування проєкту → Властивості скрипта:
 *       TG_TOKEN = токен бота
 *       TG_CHAT  = id чату (запустіть функцію findChatId — id з'явиться в журналі виконання)
 *     Перевірка: запустіть testTelegram.
 *  5) Розгорнути → Нове розгортання → ⚙ «Веб-застосунок»:
 *       Виконувати від імені: Я      Доступ: Усі
 *     Скопіюйте URL, що закінчується на /exec, і вставте в CONFIG.backendUrl на сайті.
 *  КІЛЬКА ЧАТІВ: у TG_CHAT впишіть id через кому, напр. 123456789, -1001234567890 — заявка прийде в усі,
 *     а натискання кнопки оновить повідомлення скрізь.
 *  ГРУПА: додайте бота в групу й напишіть там /id@назва_бота — бот відповість id групи (працює, коли кнопки ввімкнені).
 *     Вставте його в TG_CHAT (з мінусом) — і заявки підуть у групу.
 *  5б) Кнопки «Підтвердити / Скасувати» в Telegram (після кроку 5):
 *     запустіть функцію setupTelegramButtons — вона підключить бота до скрипта.
 *     Після цього findChatId більше не працює (це нормально); щоб змінити чат, спершу запустіть
 *     removeTelegramButtons, потім findChatId, потім знову setupTelegramButtons.
 *  6) Після ЗМІНИ цього коду: Розгорнути → Керувати розгортаннями → ✏ → Версія: нова → Розгорнути.
 *     (URL лишається той самий.)
 *
 * ЯК ЦЕ ПРАЦЮЄ ДЛЯ ВЛАСНИКА:
 *  • Заявка з сайту з'являється рядком зі статусом «нова» + приходить у Telegram.
 *  • Дати заявки одразу зникають з календаря на сайті (щоб ніхто не забронював ті самі ночі).
 *  • Дати на сайті займаються ЛИШЕ після підтвердження.
 *  • Отримали аванс — натисніть «✅ Підтвердити» під заявкою в Telegram (або оберіть «підтверджено» в таблиці).
 *    Відмовились — «❌ Скасувати» (дати знову вільні). Для підтверджених броней є кнопка «Скасувати бронь».
 *  • Бронь з Instagram чи телефону: додайте рядок вручну — Будинок, Заїзд, Виїзд, Статус «підтверджено».
 *    Закрити дати на ремонт — так само, в «Ім'я» напишіть «Закрито».
 *  • Дати пишіть у форматі РРРР-ММ-ДД (2026-12-31). Виїзд — день, коли гість їде.
 *  • Сайт отримує тільки зайняті ночі по будинках — без імен і телефонів.
 */

/* ---------- НАЛАШТУВАННЯ БАЗИ (має збігатися з CONFIG.houses на сайті) ---------- */

const HOUSES = [
  // name — точно як на сайті; guests — максимум гостей
  { name: 'Номер 1', guests: 4, priceWeek: 2000, priceWeekend: 2000 },
  { name: 'Номер 2', guests: 2, priceWeek: 2000, priceWeekend: 2000 },
  { name: 'Номер 3', guests: 4, priceWeek: 2000, priceWeekend: 2000 },
  { name: 'Номер 4', guests: 4, priceWeek: 2000, priceWeekend: 2000 },
  { name: 'Номер 5', guests: 2, priceWeek: 2000, priceWeekend: 2000 },
  { name: 'Номер 6', guests: 4, priceWeek: 2000, priceWeekend: 2000 },
  { name: 'Номер 7', guests: 4, priceWeek: 2000, priceWeekend: 2000 },
  { name: 'Номер 8', guests: 4, priceWeek: 2000, priceWeekend: 2000 },
  // Цілі будиночки: бронь будиночка блокує його номери, і навпаки
  { name: 'Будиночок 1', guests: 10, priceWeek: 6000, priceWeekend: 6000, rooms: ['Номер 1', 'Номер 2', 'Номер 3'] },
  { name: 'Будиночок 2', guests: 10, priceWeek: 6000, priceWeekend: 6000, rooms: ['Номер 4', 'Номер 5', 'Номер 6'] },
  // Альтанки (бронюються на день)
  { name: 'Велика літня альтанка', guests: 80, priceWeek: 6000, priceWeekend: 6000, price80: 10000 },   // до 30 гостей 6000, більше — 10000
  { name: 'Альтанка з опаленням', guests: 20, priceWeek: 3500, priceWeekend: 3500 },
  { name: 'Літня альтанка на 15 осіб', guests: 15, priceWeek: 2000, priceWeekend: 2000 },
  { name: 'Літня альтанка біля води', guests: 15, priceWeek: 2000, priceWeekend: 2000 },
  { name: 'Літня альтанка на 12 осіб', guests: 12, priceWeek: 1800, priceWeekend: 1800 },
  { name: 'Затишна альтанка на 6 осіб', guests: 6, priceWeek: 800, priceWeekend: 800 },
];
const WEEKEND_DAYS = [5, 6, 0];   // однакова ціна щодня
const EXTRA_GUEST_PRICE = 0;      // без доплат за гостей
const MIN_WEEKEND_NIGHTS = 0;     // можна бронювати й одну ніч
const BASE_NAME = 'Chill';
const MAX_NIGHTS = 30;
const DAYS_AHEAD = 365;
const NOTIFY_EMAIL = '';          // пошта для копії заявок; порожньо = без листів

/* ---------- далі без потреби не чіпати ---------- */

const SHEET_NAME = 'Бронювання';
const TZ = 'Europe/Kiev';
const STATUSES = ['нова', 'підтверджено', 'скасовано', 'завершено'];
const FREE_STATUSES = ['скасовано'];
const BLOCK_STATUSES = ['підтверджено', 'завершено'];   // дати на сайті займаються лише після підтвердження (передоплати)
const HEADERS = ['Створено', 'Статус', 'Будинок', 'Заїзд', 'Виїзд', 'Ночей', 'Гостей', "Ім'я", 'Телефон', 'Побажання', 'Сума, грн', 'Джерело', 'ID', 'Telegram'];
const COL = { CREATED: 0, STATUS: 1, HOUSE: 2, IN: 3, OUT: 4, NIGHTS: 5, GUESTS: 6, NAME: 7, PHONE: 8, MSG: 9, SUM: 10, SOURCE: 11, ID: 12, TG: 13 };

function setup() {
  const sh = sheet_();
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#e8efe3');
  sh.setFrozenRows(1);
  const rows = Math.max(sh.getMaxRows() - 1, 1);
  sh.getRange(2, 1, rows, HEADERS.length).setNumberFormat('@'); // текст: дати й «+380…» не перетворюються
  sh.getRange(2, COL.STATUS + 1, rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  sh.getRange(2, COL.HOUSE + 1, rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(HOUSES.map(h => h.name), true).build());
  const rules = [
    ['нова', '#fff4cc'], ['підтверджено', '#d9ead3'], ['скасовано', '#eeeeee'], ['завершено', '#dde7f0'],
  ].map(([t, c]) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(t).setBackground(c)
    .setRanges([sh.getRange(2, COL.STATUS + 1, rows, 1)]).build());
  sh.setConditionalFormatRules(rules);
  sh.autoResizeColumns(1, HEADERS.length);
}

/* ---------- API ---------- */

// GET ?action=busy → { ok, busy: { "Назва будинку": ["2026-12-19", ...] } }  (зайняті НОЧІ)
function doGet(e) {
  try {
    return json_({ ok: true, busy: busyByHouse_() });
  } catch (err) {
    return json_({ ok: false, error: 'server' });
  }
}

// POST (Content-Type: text/plain) тіло JSON: { house, checkin, checkout, guests, name, phone, message, website }
function doPost(e) {
  if (e && e.parameter && e.parameter.tg) return handleTelegram_(e);   // натискання кнопок у Telegram
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ ok: true });                       // honeypot: бот заповнив приховане поле

    const name = String(d.name || '').trim().slice(0, 80);
    const phone = String(d.phone || '').replace(/[^\d+]/g, '');
    const digits = phone.replace(/\D/g, '');
    if (name.length < 2) return json_({ ok: false, error: 'name' });
    if (!/^380\d{9}$/.test(digits)) return json_({ ok: false, error: 'phone' });

    const checkin = String(d.checkin || ''), checkout = String(d.checkout || '');
    if (!isDate_(checkin) || !isDate_(checkout) || checkout <= checkin) return json_({ ok: false, error: 'dates' });
    const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
    if (checkin < today || checkin > addDays_(today, DAYS_AHEAD)) return json_({ ok: false, error: 'dates' });
    const nights = nightsOf_(checkin, checkout);
    if (nights.length > MAX_NIGHTS) return json_({ ok: false, error: 'dates' });

    const guests = Math.max(1, Math.min(100, parseInt(d.guests, 10) || 1));
    const house = d.house ? HOUSES.find(h => h.name === d.house) : null;
    if (d.house && !house) return json_({ ok: false, error: 'house' });
    if (house && guests > house.guests) return json_({ ok: false, error: 'guests' });

    if (MIN_WEEKEND_NIGHTS && nights.length < MIN_WEEKEND_NIGHTS && nights.some(n => WEEKEND_DAYS.indexOf(dow_(n)) !== -1))
      return json_({ ok: false, error: 'minnights', min: MIN_WEEKEND_NIGHTS });

    lock.waitLock(15000);
    let sum = '';
    if (house) {
      const taken = busyByHouse_()[house.name] || [];
      if (nights.some(n => taken.indexOf(n) !== -1)) return json_({ ok: false, error: 'busy' });
      sum = nights.reduce((s, n) => s + (WEEKEND_DAYS.indexOf(dow_(n)) !== -1 ? house.priceWeekend : house.priceWeek), 0);
      if (house.price80 && guests > 30) sum = house.price80 * nights.length;
      if (EXTRA_GUEST_PRICE && house.baseGuests) sum += Math.max(0, guests - house.baseGuests) * EXTRA_GUEST_PRICE * nights.length;
    }
    const row = [];
    row[COL.CREATED] = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
    row[COL.STATUS] = 'нова';
    row[COL.HOUSE] = house ? house.name : '';
    row[COL.IN] = checkin;
    row[COL.OUT] = checkout;
    row[COL.NIGHTS] = String(nights.length);
    row[COL.GUESTS] = String(guests);
    row[COL.NAME] = name;
    row[COL.PHONE] = '+' + digits;
    row[COL.MSG] = String(d.message || '').trim().slice(0, 500);
    row[COL.SUM] = sum === '' ? '' : String(sum);
    row[COL.SOURCE] = 'сайт';
    row[COL.ID] = Utilities.getUuid().slice(0, 8);
    const sh = sheet_();
    sh.appendRow(row);
    const rowNum = sh.getLastRow();
    SpreadsheetApp.flush();
    lock.releaseLock();

    const sent = notify_(row);
    if (sent.length) sh.getRange(rowNum, COL.TG + 1).setValue(JSON.stringify(sent));
    return json_({ ok: true, sum: sum });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/* ---------- логіка ---------- */

function busyByHouse_() {
  const sh = sheet_();
  const last = sh.getLastRow();
  const out = {};
  HOUSES.forEach(h => out[h.name] = []);
  if (last < 2) return out;
  const values = sh.getRange(2, 1, last - 1, HEADERS.length).getDisplayValues();
  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  values.forEach(r => {
    const status = String(r[COL.STATUS]).trim().toLowerCase();
    const h = String(r[COL.HOUSE]).trim();
    const a = normDate_(r[COL.IN]), b = normDate_(r[COL.OUT]);
    if (!out[h] || BLOCK_STATUSES.indexOf(status) === -1 || !a || !b || b <= a || b < today) return;
    nightsOf_(a, b).forEach(n => { if (n >= today && out[h].indexOf(n) === -1) out[h].push(n); });
  });
  const raw = {}; Object.keys(out).forEach(k => raw[k] = out[k].slice());
  HOUSES.filter(h => h.rooms).forEach(w => {
    w.rooms.forEach(r => (raw[r] || []).forEach(n => { if (out[w.name].indexOf(n) === -1) out[w.name].push(n); }));
    w.rooms.forEach(r => { if (out[r]) raw[w.name].forEach(n => { if (out[r].indexOf(n) === -1) out[r].push(n); }); });
  });
  Object.keys(out).forEach(k => out[k].sort());
  return out;
}

function notify_(row, buttons) {
  const text = [
    `🌲 Нова заявка — ${BASE_NAME}`,
    `🏠 ${row[COL.HOUSE] || 'будинок не обрано'}`,
    `📅 ${row[COL.IN]} → ${row[COL.OUT]} (${row[COL.NIGHTS]} ноч.)`,
    `👥 Гостей: ${row[COL.GUESTS]}`,
    `🙋 ${row[COL.NAME]}`,
    `📞 ${row[COL.PHONE]}`,
    row[COL.MSG] ? `💬 ${row[COL.MSG]}` : '',
    row[COL.SUM] ? `💰 ${Number(row[COL.SUM]).toLocaleString('uk-UA')} грн` : '',
    '',
    `Таблиця: ${SpreadsheetApp.getActive().getUrl()}`,
  ].filter(Boolean).join('\n');
  const sent = [];
  const token = PropertiesService.getScriptProperties().getProperty('TG_TOKEN');
  if (token) chats_().forEach(chat => {
    try {
      const res = tg_('sendMessage', Object.assign({ chat_id: chat, text: text, disable_web_page_preview: true },
        buttons === false || !row[COL.ID] ? {} : { reply_markup: keyboard_(row[COL.ID], 'нова') }));
      if (res.ok && res.result) sent.push([chat, res.result.message_id]);
      else console.error(chat + ': ' + res.description);
    } catch (e) { console.error(e); }
  });
  if (NOTIFY_EMAIL) {
    try { MailApp.sendEmail(NOTIFY_EMAIL, `Нова заявка — ${BASE_NAME}`, text); } catch (e) { console.error(e); }
  }
  return sent;
}

// TG_CHAT може містити кілька чатів через кому: 123456789, -1001234567890
function chats_() {
  return String(PropertiesService.getScriptProperties().getProperty('TG_CHAT') || '').split(',').map(x => x.trim()).filter(Boolean);
}

/* ---------- Telegram: допоміжні функції (запускати вручну) ---------- */

/* ---------- кнопки в Telegram ---------- */

function keyboard_(id, status) {
  if (status === 'нова') return { inline_keyboard: [[
    { text: '✅ Підтвердити', callback_data: 'ok:' + id }, { text: '❌ Скасувати', callback_data: 'no:' + id }]] };
  if (status === 'підтверджено') return { inline_keyboard: [[{ text: '❌ Скасувати бронь', callback_data: 'no:' + id }]] };
  return { inline_keyboard: [] };
}

function tg_(method, payload) {
  const token = PropertiesService.getScriptProperties().getProperty('TG_TOKEN');
  return JSON.parse(UrlFetchApp.fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true, payload: JSON.stringify(payload),
  }).getContentText());
}

// Telegram надсилає сюди натискання кнопок. Нічого не повертаємо: так Google відповідає 200 і Telegram не повторює запит.
function handleTelegram_(e) {
  const p = PropertiesService.getScriptProperties();
  if (e.parameter.tg !== p.getProperty('TG_SECRET')) return;
  let upd; try { upd = JSON.parse(e.postData.contents); } catch (err) { return; }
  // команда /id — бот відповідає id цього чату (щоб підключити групу без findChatId)
  const msg = upd.message;
  if (msg && msg.text && /^\/(id|start)(@\w+)?\b/i.test(msg.text)) {
    tg_('sendMessage', { chat_id: msg.chat.id, text: `ID цього чату: ${msg.chat.id}\nВставте його у Властивості скрипта як TG_CHAT.` });
    return;
  }
  const cb = upd.callback_query;
  if (!cb || !cb.message) return;
  if (chats_().indexOf(String(cb.message.chat.id)) === -1) { tg_('answerCallbackQuery', { callback_query_id: cb.id }); return; }
  const [action, id] = String(cb.data || '').split(':');
  const status = action === 'ok' ? 'підтверджено' : action === 'no' ? 'скасовано' : '';
  if (!status || !id) { tg_('answerCallbackQuery', { callback_query_id: cb.id }); return; }

  const lock = LockService.getScriptLock();
  let found = false, conflict = false, targets = [];
  try {
    lock.waitLock(15000);
    const sh = sheet_(), last = sh.getLastRow();
    if (last >= 2) {
      const ids = sh.getRange(2, COL.ID + 1, last - 1, 1).getDisplayValues();
      for (let i = 0; i < ids.length; i++) if (ids[i][0] === id) {
        if (status === 'підтверджено') {
          const r = sh.getRange(i + 2, 1, 1, HEADERS.length).getDisplayValues()[0];
          const taken = busyByHouse_()[String(r[COL.HOUSE]).trim()] || [];
          const a = normDate_(r[COL.IN]), b = normDate_(r[COL.OUT]);
          if (a && b && nightsOf_(a, b).some(n => taken.indexOf(n) !== -1)) { conflict = true; found = true; break; }
        }
        sh.getRange(i + 2, COL.STATUS + 1).setValue(status);
        try { targets = JSON.parse(sh.getRange(i + 2, COL.TG + 1).getDisplayValue() || '[]'); } catch (err) {}
        found = true; break;
      }
    }
    SpreadsheetApp.flush();
  } finally { try { lock.releaseLock(); } catch (err) {} }

  if (!found) { tg_('answerCallbackQuery', { callback_query_id: cb.id, text: 'Заявку не знайдено в таблиці', show_alert: true }); return; }
  if (conflict) { tg_('answerCallbackQuery', { callback_query_id: cb.id, text: 'Ці дати вже підтверджені для іншої броні. Перевірте таблицю.', show_alert: true }); return; }
  const who = cb.from.first_name || cb.from.username || '';
  const mark = status === 'підтверджено' ? '✅ ПІДТВЕРДЖЕНО' : '❌ СКАСОВАНО — дати знову вільні на сайті';
  const time = Utilities.formatDate(new Date(), TZ, 'dd.MM HH:mm');
  const base = String(cb.message.text || '').split('\n\n—')[0];
  // оновлюємо це повідомлення в усіх чатах (особистий + група)
  if (!targets.some(t => String(t[0]) === String(cb.message.chat.id) && t[1] === cb.message.message_id)) targets.push([cb.message.chat.id, cb.message.message_id]);
  targets.forEach(([chat, mid]) => tg_('editMessageText', { chat_id: chat, message_id: mid, disable_web_page_preview: true,
    text: `${base}\n\n— ${mark} (${who}, ${time})`, reply_markup: keyboard_(id, status) }));
  tg_('answerCallbackQuery', { callback_query_id: cb.id, text: status === 'підтверджено' ? 'Підтверджено ✅' : 'Скасовано ❌' });
}

// Запустіть один раз після розгортання веб-застосунку (крок 5б).
function setupTelegramButtons() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('TG_TOKEN')) throw new Error('Спершу додайте TG_TOKEN');
  const url = p.getProperty('WEB_URL') || ScriptApp.getService().getUrl();
  if (!url || !/\/exec$/.test(url)) throw new Error('Не знайдено URL /exec. Додайте властивість WEB_URL = URL веб-застосунку (закінчується на /exec)');
  let secret = p.getProperty('TG_SECRET');
  if (!secret) { secret = Utilities.getUuid().replace(/-/g, ''); p.setProperty('TG_SECRET', secret); }
  const res = tg_('setWebhook', { url: `${url}?tg=${secret}`, allowed_updates: ['callback_query', 'message'], drop_pending_updates: true });
  console.log(res.ok ? 'Готово: кнопки під заявками працюють.' : 'Помилка: ' + JSON.stringify(res));
  setup();   // додає стовпчик ID, якщо таблицю створено старою версією
}

function removeTelegramButtons() {
  console.log(JSON.stringify(tg_('deleteWebhook', {})));
}

function findChatId() {
  const token = PropertiesService.getScriptProperties().getProperty('TG_TOKEN');
  if (!token) throw new Error('Спершу додайте TG_TOKEN у Властивості скрипта');
  const res = JSON.parse(UrlFetchApp.fetch(`https://api.telegram.org/bot${token}/getUpdates`, { muteHttpExceptions: true }).getContentText());
  if (!res.ok) { console.log('Telegram відповів помилкою: ' + res.description + (res.error_code === 409 ? '\nКнопки ще ввімкнені — напишіть у чаті /id, бот сам відповість id.' : '')); return; }
  const chats = {};
  (res.result || []).forEach(u => { const m = u.message || u.channel_post; if (m) chats[m.chat.id] = m.chat.title || m.chat.first_name || m.chat.username; });
  if (!Object.keys(chats).length) console.log('Повідомлень не знайдено. Напишіть боту будь-що і запустіть ще раз.');
  Object.keys(chats).forEach(id => console.log(`TG_CHAT = ${id}   (${chats[id]})`));
}

function testTelegram() {
  notify_(['', 'нова', HOUSES[0].name, '2026-12-31', '2027-01-02', '2', '2', 'Тест', '+380000000000', 'Перевірка сповіщень', '', 'тест'], false);
  console.log('Надіслано. Якщо повідомлення не прийшло — перевірте TG_TOKEN і TG_CHAT.');
}

/* ---------- утиліти ---------- */

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function isDate_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T12:00:00Z')); }
function normDate_(v) {
  const s = String(v).trim();
  if (isDate_(s)) return s;
  const m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);           // 31.12.2026 теж приймаємо
  return m ? `${m[3]}-${('0' + m[2]).slice(-2)}-${('0' + m[1]).slice(-2)}` : '';
}
function addDays_(s, n) { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function dow_(s) { return new Date(s + 'T12:00:00Z').getUTCDay(); }
function nightsOf_(a, b) { const out = []; for (let d = a; d < b; d = addDays_(d, 1)) out.push(d); return out; }
