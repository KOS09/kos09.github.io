/**
 * ФОТОСТУДІЯ — погодинне бронювання в Google Таблицю + Telegram (Google Apps Script, веб-застосунок).
 *
 * НАЛАШТУВАННЯ (один раз, ~10 хвилин):
 *  1) Створіть Google Таблицю (напр. «0408.studio — бронювання»).
 *  2) Розширення → Apps Script. Видаліть усе, вставте цей файл. Перевірте налаштування нижче. Збережіть.
 *  3) Оберіть функцію setup → «Виконати» → дозвольте доступ. З'явиться аркуш «Бронювання».
 *  4) Telegram: @BotFather → /newbot → токен. Напишіть своєму боту будь-що.
 *     Apps Script → ⚙ Налаштування проєкту → Властивості скрипта:
 *       TG_TOKEN = токен бота
 *       TG_CHAT  = id чату (запустіть findChatId — id з'явиться в журналі). Кілька чатів — через кому.
 *     Перевірка: запустіть testTelegram.
 *  5) Розгорнути → Нове розгортання → ⚙ «Веб-застосунок»: Виконувати від імені: Я, Доступ: Усі.
 *     URL, що закінчується на /exec, вставте в CONFIG.backendUrl на сайті.
 *  5б) Запустіть setupTelegramButtons — з'являться кнопки «Підтвердити / Скасувати» під заявками.
 *     (Після цього findChatId не працює; id групи можна дізнатись командою /id у групі.)
 *  5в) GOOGLE КАЛЕНДАР (за бажанням): запустіть setupCalendar → дозвольте доступ до календаря.
 *     Календар за замовчуванням — основний календар власника скрипта. Інший календар:
 *     Властивості скрипта → CAL_ID = id календаря (Налаштування календаря → «Ідентифікатор календаря»).
 *  6) Після ЗМІНИ коду: Розгорнути → Керувати розгортаннями → ✏ → Версія: нова → Розгорнути.
 *
 * ЯК ЦЕ ПРАЦЮЄ ДЛЯ АДМІНІСТРАТОРА:
 *  • Заявка з сайту з'являється рядком «нова» і приходить у Telegram. На сайті час ще ВІЛЬНИЙ.
 *  • «✅ Підтвердити» — час стає зайнятим на сайті. «❌ Скасувати» — заявка закрита, час вільний.
 *    (Можна й вручну: статус у таблиці «підтверджено» / «скасовано».)
 *  • Бронь з Instagram чи телефону: додайте рядок вручну — Дата (2026-12-31), Початок (14:00), Кінець (16:00),
 *    Статус «підтверджено». Закрити час/день — так само, в «Ім'я» напишіть «Закрито».
 *  • КАЛЕНДАР: підтверджена бронь сама з'являється подією в Google Календарі, скасована — зникає.
 *    Будь-яка ваша подія в цьому календарі (зйомка, вихідний, «Закрито») закриває цей час на сайті.
 *    Подія «на весь день» закриває весь день. Щоб подія НЕ закривала час — почніть її назву з «#».
 *  • Сайт отримує тільки зайняті проміжки часу — без імен і телефонів.
 */

/* ---------- НАЛАШТУВАННЯ СТУДІЇ (має збігатися з CONFIG на сайті) ---------- */

const STUDIO = '0408.studio';
const OPEN = 9, CLOSE = 20;                 // години роботи
const PRICES = [[30, 500], [60, 800], [90, 1200], [120, 1500], [150, 1800], [180, 2100]];  // [хвилин, грн]
const EXTRA_HALF_HOUR = 300;                // кожні наступні 30 хв після останнього пункту
const FREE_PEOPLE = 6, EXTRA_PERSON = 50;   // до 6 людей без доплати, далі +50 грн/люд.
const MAX_PEOPLE = 10;                     // максимум людей на зйомці
const MAX_MINUTES = 240;
const DAYS_AHEAD = 60;
const NOTIFY_EMAIL = '';
const PREPAY_PERCENT = 50;                // передоплата за замовчуванням, % (клієнт на сайті обирає 50 або 100)
const USE_CALENDAR = true;                // Google Календар: броні → події, події → зайнятий час на сайті

/* ---------- далі без потреби не чіпати ---------- */

const SHEET_NAME = 'Бронювання';
const TZ = 'Europe/Kiev';
const STEP = 30;
const STATUSES = ['нова', 'підтверджено', 'скасовано', 'завершено'];
const BUSY_STATUSES = ['підтверджено', 'завершено', ''];   // зайнятим на сайті вважається лише підтверджене (і рядки без статусу)
const HEADERS = ['Створено', 'Статус', 'Дата', 'Початок', 'Кінець', 'Тривалість', 'Людей', "Ім'я", 'Телефон', 'Сума, грн', 'Джерело', 'ID', 'Telegram', 'Коментар', 'Передоплата', 'Подія календаря'];
const COL = { CREATED: 0, STATUS: 1, DATE: 2, START: 3, END: 4, DUR: 5, PPL: 6, NAME: 7, PHONE: 8, SUM: 9, SOURCE: 10, ID: 11, TG: 12, NOTE: 13, PAY: 14, EVENT: 15 };

function setup() {
  const sh = sheet_();
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#f3e4e1');
  sh.setFrozenRows(1);
  const rows = Math.max(sh.getMaxRows() - 1, 1);
  sh.getRange(2, 1, rows, HEADERS.length).setNumberFormat('@');
  sh.getRange(2, COL.STATUS + 1, rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  const rules = [['нова', '#fff4cc'], ['підтверджено', '#d9ead3'], ['скасовано', '#eeeeee'], ['завершено', '#dde7f0']]
    .map(([t, c]) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(t).setBackground(c)
      .setRanges([sh.getRange(2, COL.STATUS + 1, rows, 1)]).build());
  sh.setConditionalFormatRules(rules);
  sh.autoResizeColumns(1, HEADERS.length);
}

/* ---------- API ---------- */

// GET → { ok, busy: { "2026-12-26": [[600, 720], ...] } }  (хвилини від півночі)
function doGet(e) {
  try { return json_({ ok: true, busy: busy_() }); }
  catch (err) { return json_({ ok: false, error: 'server' }); }
}

// POST (text/plain) JSON: { date:"2026-12-26", start:600, dur:120, ppl:3, pp:50|100, name, phone, note, website }
function doPost(e) {
  if (e && e.parameter && e.parameter.tg) return handleTelegram_(e);
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ ok: true });
    if (d.action === 'paid') return paid_(d);
    const name = String(d.name || '').trim().slice(0, 80);
    const digits = String(d.phone || '').replace(/\D/g, '').replace(/^0(\d{9})$/, '380$1');
    if (name.length < 2) return json_({ ok: false, error: 'name' });
    if (!/^380\d{9}$/.test(digits)) return json_({ ok: false, error: 'phone' });

    const date = String(d.date || ''), start = parseInt(d.start, 10), dur = parseInt(d.dur, 10);
    const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
    if (!isDate_(date) || date < today || date > addDays_(today, DAYS_AHEAD)) return json_({ ok: false, error: 'date' });
    if (!(start >= OPEN * 60) || start % STEP || !(dur >= 30) || dur % STEP || dur > MAX_MINUTES || start + dur > CLOSE * 60)
      return json_({ ok: false, error: 'time' });
    if (date === today) { const n = new Date(), now = +Utilities.formatDate(n, TZ, 'H') * 60 + +Utilities.formatDate(n, TZ, 'm'); if (start <= now) return json_({ ok: false, error: 'time' }); }
    const ppl = Math.max(1, Math.min(MAX_PEOPLE, parseInt(d.ppl, 10) || 1));

    lock.waitLock(15000);
    if ((busy_()[date] || []).some(([a, b]) => start < b && a < start + dur)) return json_({ ok: false, error: 'busy' });
    const sum = price_(dur) + Math.max(0, ppl - FREE_PEOPLE) * EXTRA_PERSON;
    const row = [];
    row[COL.CREATED] = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
    row[COL.STATUS] = 'нова';
    row[COL.DATE] = date;
    row[COL.START] = hm_(start);
    row[COL.END] = hm_(start + dur);
    row[COL.DUR] = durTxt_(dur);
    row[COL.PPL] = String(ppl);
    row[COL.NAME] = name;
    row[COL.PHONE] = '+' + digits;
    row[COL.SUM] = String(sum);
    row[COL.SOURCE] = 'сайт';
    row[COL.ID] = Utilities.getUuid().slice(0, 8);
    row[COL.TG] = '';
    row[COL.NOTE] = String(d.note || '').trim().slice(0, 600);
    const pct = [50, 100].indexOf(+d.pp) !== -1 ? +d.pp : PREPAY_PERCENT;
    row[COL.PAY] = pct ? `очікується ${Math.round(sum * pct / 100)} грн (${pct}%)` : '';
    const sh = sheet_();
    [COL.NOTE, COL.PAY].forEach(c => { if (sh.getRange(1, c + 1).getValue() !== HEADERS[c]) sh.getRange(1, c + 1).setValue(HEADERS[c]).setFontWeight('bold').setBackground('#f3e4e1'); });
    sh.appendRow(row);
    const rowNum = sh.getLastRow();
    SpreadsheetApp.flush();
    lock.releaseLock();

    const sent = notify_(row);
    if (sent.length) sh.getRange(rowNum, COL.TG + 1).setValue(JSON.stringify(sent));
    return json_({ ok: true, sum: sum, id: row[COL.ID], prepay: pct ? Math.round(sum * pct / 100) : 0 });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}


/* клієнт натиснув на сайті «Я оплатив(ла)» */
function paid_(d) {
  const id = String(d.id || '').slice(0, 20);
  if (!id) return json_({ ok: false, error: 'id' });
  const sh = sheet_(), last = sh.getLastRow();
  if (last < 2) return json_({ ok: false, error: 'id' });
  const vals = sh.getRange(2, 1, last - 1, HEADERS.length).getDisplayValues();
  const i = vals.findIndex(r => r[COL.ID] === id);
  if (i === -1) return json_({ ok: false, error: 'id' });
  const r = vals[i], when = Utilities.formatDate(new Date(), TZ, 'dd.MM HH:mm');
  if (/повідомив/.test(r[COL.PAY])) return json_({ ok: true });
  const amount = (String(r[COL.PAY]).match(/\d+/) || [''])[0];  // перша цифра — сума
  sh.getRange(i + 2, COL.PAY + 1).setValue(`клієнт повідомив про оплату ${when}` + (amount ? ` (${amount} грн)` : ''));
  let msgs = []; try { msgs = JSON.parse(r[COL.TG] || '[]'); } catch (e) {}
  const text = `💳 Клієнт повідомив про оплату — ${when}\n${r[COL.NAME]}, ${r[COL.DATE].split('-').reverse().join('.')} ${r[COL.START]}–${r[COL.END]}` + (amount ? `\nСума: ${amount} грн` : '') + `\nПеревірте надходження і натисніть «✅ Підтвердити».`;
  if (msgs.length) msgs.forEach(([chat, mid]) => { try { tg_('sendMessage', { chat_id: chat, text: text, reply_to_message_id: mid }); } catch (e) {} });
  else chats_().forEach(chat => { try { tg_('sendMessage', { chat_id: chat, text: text }); } catch (e) {} });
  return json_({ ok: true });
}

/* ---------- логіка ---------- */

function busy_() {
  const sh = sheet_(), last = sh.getLastRow(), out = {};
  if (last < 2) return out;
  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  sh.getRange(2, 1, last - 1, HEADERS.length).getDisplayValues().forEach(r => {
    const status = String(r[COL.STATUS]).trim().toLowerCase();
    const date = normDate_(r[COL.DATE]);
    if (!date || date < today || BUSY_STATUSES.indexOf(status) === -1) return;
    let a = toMin_(r[COL.START]), b = toMin_(r[COL.END]);
    if (a == null && b == null) { a = 0; b = 24 * 60; }          // без часу — закрито весь день
    if (a == null || b == null || b <= a) return;
    (out[date] = out[date] || []).push([a, b]);
  });
  calBusy_(today, out);
  Object.keys(out).forEach(k => out[k].sort((x, y) => x[0] - y[0]));
  return out;
}

function price_(m) {
  const f = PRICES.find(p => p[0] === m); if (f) return f[1];
  const last = PRICES[PRICES.length - 1];
  return last[1] + Math.ceil((m - last[0]) / 30) * EXTRA_HALF_HOUR;
}

function notify_(row, buttons) {
  const d = new Date(row[COL.DATE] + 'T12:00:00Z');
  const dn = ['нд', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][d.getUTCDay()];
  const text = [
    `📸 Нова бронь — ${STUDIO}`,
    `📅 ${row[COL.DATE].split('-').reverse().join('.')} (${dn})`,
    `🕒 ${row[COL.START]} – ${row[COL.END]} (${row[COL.DUR]})`,
    `👥 Людей: ${row[COL.PPL]}`,
    `🙋 ${row[COL.NAME]}`,
    `📞 ${row[COL.PHONE]}`,
    row[COL.SUM] ? `💰 ${Number(row[COL.SUM]).toLocaleString('uk-UA')} грн` : '',
    row[COL.NOTE] ? `💬 ${row[COL.NOTE]}` : '',
    row[COL.PAY] ? `💳 Передоплата: ${row[COL.PAY]}` : '',
    '',
    `Таблиця: ${SpreadsheetApp.getActive().getUrl()}`,
  ].filter(x => x !== undefined && x !== null).join('\n').replace(/\n{3,}/g, '\n\n');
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
  if (NOTIFY_EMAIL) { try { MailApp.sendEmail(NOTIFY_EMAIL, `Нова бронь — ${STUDIO}`, text); } catch (e) { console.error(e); } }
  return sent;
}

function chats_() {
  return String(PropertiesService.getScriptProperties().getProperty('TG_CHAT') || '').split(',').map(x => x.trim()).filter(Boolean);
}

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
  let found = false, targets = [];
  try {
    lock.waitLock(15000);
    const sh = sheet_(), last = sh.getLastRow();
    if (last >= 2) {
      const ids = sh.getRange(2, COL.ID + 1, last - 1, 1).getDisplayValues();
      for (let i = 0; i < ids.length; i++) if (ids[i][0] === id) {
        sh.getRange(i + 2, COL.STATUS + 1).setValue(status);
        try { syncRow_(sh, i + 2); } catch (err) { console.error(err); }
        try { targets = JSON.parse(sh.getRange(i + 2, COL.TG + 1).getDisplayValue() || '[]'); } catch (err) {}
        found = true; break;
      }
    }
    SpreadsheetApp.flush();
  } finally { try { lock.releaseLock(); } catch (err) {} }

  if (!found) { tg_('answerCallbackQuery', { callback_query_id: cb.id, text: 'Заявку не знайдено в таблиці', show_alert: true }); return; }
  const who = cb.from.first_name || cb.from.username || '';
  const mark = status === 'підтверджено' ? '✅ ПІДТВЕРДЖЕНО — час закрито на сайті' + (cal_() ? ', подію додано в календар' : '') : '❌ СКАСОВАНО';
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
  const r = []; r[COL.DATE] = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); r[COL.START] = '14:00'; r[COL.END] = '16:00';
  r[COL.DUR] = '2 год'; r[COL.PPL] = '3'; r[COL.NAME] = 'Тест'; r[COL.PHONE] = '+380000000000'; r[COL.SUM] = '1500';
  notify_(r, false);
  console.log('Надіслано. Якщо не прийшло — перевірте TG_TOKEN і TG_CHAT.');
}

/* ---------- Google Календар ---------- */

function cal_() {
  if (!USE_CALENDAR) return null;
  const id = PropertiesService.getScriptProperties().getProperty('CAL_ID');
  try { return id ? CalendarApp.getCalendarById(id) : CalendarApp.getDefaultCalendar(); } catch (e) { console.error(e); return null; }
}

// Усі події календаря на найближчі DAYS_AHEAD днів → зайняті проміжки
function calBusy_(today, out) {
  const cal = cal_(); if (!cal) return;
  const end = addDays_(today, DAYS_AHEAD + 1);
  const from = new Date(today + 'T00:00:00' + tzOffset_(today)), to = new Date(end + 'T00:00:00' + tzOffset_(end));
  const ctz = Session.getScriptTimeZone();   // дати подій «на весь день» Google віддає в часовому поясі скрипта
  cal.getEvents(from, to).forEach(ev => {
    if (/^\s*#/.test(ev.getTitle())) return;
    let s, e;
    if (ev.isAllDayEvent()) { s = ev.getAllDayStartDate(); e = ev.getAllDayEndDate(); }
    else { s = ev.getStartTime(); e = ev.getEndTime(); }
    const z = ev.isAllDayEvent() ? ctz : TZ;
    let day = Utilities.formatDate(s, z, 'yyyy-MM-dd');
    const lastDay = Utilities.formatDate(new Date(e.getTime() - 1000), z, 'yyyy-MM-dd');
    for (let n = 0; day <= lastDay && n < 400; n++, day = addDays_(day, 1)) {
      if (day < today) continue;
      let a = 0, b = 24 * 60;
      if (!ev.isAllDayEvent()) {
        if (day === Utilities.formatDate(s, TZ, 'yyyy-MM-dd')) a = +Utilities.formatDate(s, TZ, 'H') * 60 + +Utilities.formatDate(s, TZ, 'm');
        if (day === Utilities.formatDate(e, TZ, 'yyyy-MM-dd')) b = +Utilities.formatDate(e, TZ, 'H') * 60 + +Utilities.formatDate(e, TZ, 'm');
      }
      if (b > a) (out[day] = out[day] || []).push([a, b]);
    }
  });
}

// Рядок таблиці → подія: «підтверджено» — створити, «скасовано» — видалити
function syncRow_(sh, rowNum) {
  const cal = cal_(); if (!cal) return;
  if (sh.getRange(1, COL.EVENT + 1).getValue() !== HEADERS[COL.EVENT]) sh.getRange(1, COL.EVENT + 1).setValue(HEADERS[COL.EVENT]).setFontWeight('bold').setBackground('#f3e4e1');
  const r = sh.getRange(rowNum, 1, 1, HEADERS.length).getDisplayValues()[0];
  const status = String(r[COL.STATUS]).trim().toLowerCase(), evId = String(r[COL.EVENT] || '').trim();
  const evCell = sh.getRange(rowNum, COL.EVENT + 1);
  if (status === 'підтверджено' && !evId) {
    const date = normDate_(r[COL.DATE]), a = toMin_(r[COL.START]), b = toMin_(r[COL.END]);
    if (!date || a == null || b == null || b <= a) return;
    if (/^закрито/i.test(String(r[COL.NAME]).trim())) return;   // «Закрито» і так блокує через таблицю
    const at = m => new Date(`${date}T${('0' + Math.floor(m / 60)).slice(-2)}:${('0' + m % 60).slice(-2)}:00${tzOffset_(date)}`);
    const title = `📸 ${r[COL.NAME]}` + (r[COL.PPL] ? ` · ${r[COL.PPL]} люд.` : '');
    const desc = [`Телефон: ${r[COL.PHONE]}`, r[COL.SUM] ? `Сума: ${r[COL.SUM]} грн` : '', r[COL.PAY] ? `Передоплата: ${r[COL.PAY]}` : '',
      r[COL.NOTE] ? `Коментар: ${r[COL.NOTE]}` : '', `Джерело: ${r[COL.SOURCE] || 'вручну'}`, r[COL.ID] ? `ID заявки: ${r[COL.ID]}` : '']
      .filter(Boolean).join('\n');
    const ev = cal.createEvent(title, at(a), at(b), { description: desc });
    evCell.setValue(ev.getId());
  } else if (status === 'скасовано' && evId) {
    try { const ev = cal.getEventById(evId); if (ev) ev.deleteEvent(); } catch (e) { console.error(e); }
    evCell.setValue('');
  }
}

// Підтягує ручні зміни статусу в таблиці (запускається тригером кожні 10 хв)
function syncCalendar() {
  if (!cal_()) return;
  const sh = sheet_(), last = sh.getLastRow(); if (last < 2) return;
  const today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  sh.getRange(2, 1, last - 1, HEADERS.length).getDisplayValues().forEach((r, i) => {
    const st = String(r[COL.STATUS]).trim().toLowerCase(), date = normDate_(r[COL.DATE]);
    if (!date || date < today) return;
    if ((st === 'підтверджено' && !r[COL.EVENT]) || (st === 'скасовано' && r[COL.EVENT])) { try { syncRow_(sh, i + 2); } catch (e) { console.error(e); } }
  });
}

// Запустіть один раз (крок 5в): перевіряє доступ і ставить автосинхронізацію
function setupCalendar() {
  const cal = cal_(); if (!cal) throw new Error('Календар не знайдено. Перевірте USE_CALENDAR і CAL_ID');
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'syncCalendar').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('syncCalendar').timeBased().everyMinutes(10).create();
  syncCalendar();
  console.log(`Готово: календар «${cal.getName()}» підключено. Зайнятих днів на сайті: ${Object.keys(busy_()).length}`);
}

function tzOffset_(date) { const o = Utilities.formatDate(new Date(date + 'T12:00:00Z'), TZ, 'XXX'); return o === 'Z' ? '+00:00' : o; }

/* ---------- утиліти ---------- */

function sheet_() { const ss = SpreadsheetApp.getActive(); return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function isDate_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T12:00:00Z')); }
function normDate_(v) {
  const s = String(v).trim(); if (isDate_(s)) return s;
  const m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  return m ? `${m[3]}-${('0' + m[2]).slice(-2)}-${('0' + m[1]).slice(-2)}` : '';
}
function toMin_(v) { const m = String(v).trim().match(/^(\d{1,2})[:.](\d{2})/); return m ? +m[1] * 60 + +m[2] : null; }
function hm_(t) { return `${Math.floor(t / 60)}:${('0' + (t % 60)).slice(-2)}`; }
function durTxt_(m) { const h = Math.floor(m / 60), r = m % 60; return (h ? h + ' год' : '') + (h && r ? ' ' : '') + (r ? r + ' хв' : ''); }
function addDays_(s, n) { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
