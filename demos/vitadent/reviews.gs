/**
 * VitaDent — автоматичні відгуки з Google Карт для сайту
 *
 * Як підключити (один раз, ~10 хв):
 *  1) console.cloud.google.com → створіть проєкт → «APIs & Services» → «Library» → увімкніть «Places API (New)».
 *     Google попросить прив'язати картку (billing). Для цього сайту запитів дуже мало — в межах безкоштовного ліміту.
 *  2) «APIs & Services» → «Credentials» → «Create credentials» → «API key». Скопіюйте ключ.
 *     (Рекомендовано: «Restrict key» → API restrictions → лише Places API (New).)
 *  3) script.google.com → «Новий проєкт» → вставте цей файл → збережіть.
 *  4) ⚙️ «Налаштування проєкту» → «Властивості скрипта» → додайте: PLACES_KEY = ваш ключ.
 *  5) Запустіть функцію test (вгорі «Виконати») → дозвольте доступ → у журналі має з'явитися рейтинг і відгуки.
 *  6) «Розгорнути» → «Нове розгортання» → тип «Веб-застосунок» → Виконувати як: Я, Доступ: Усі → «Розгорнути».
 *  7) Скопіюйте посилання …/exec і вставте на сайті в REVIEWS_URL.
 *
 * Відгуки кешуються на 12 годин — сайт швидкий, а нові відгуки з'являються самі.
 * Google віддає до 5 найрелевантніших відгуків + загальний рейтинг і кількість.
 */

const SEARCH_TEXT = 'Vita Dent, вул. Ринок 23, Чортків';
const MIN_STARS = 4;          // показувати лише відгуки з оцінкою від 4★
const CACHE_HOURS = 12;

function doGet() {
  return ContentService.createTextOutput(JSON.stringify(getReviews_())).setMimeType(ContentService.MimeType.JSON);
}

function test() { console.log(JSON.stringify(getReviews_(true), null, 2)); }

function getReviews_(force) {
  const cache = CacheService.getScriptCache();
  if (!force) { const c = cache.get('rev'); if (c) return JSON.parse(c); }
  try {
    const key = PropertiesService.getScriptProperties().getProperty('PLACES_KEY');
    if (!key) return { ok: false, error: 'no key' };
    const id = placeId_(key);
    const r = UrlFetchApp.fetch('https://places.googleapis.com/v1/places/' + id + '?languageCode=uk', {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' }, muteHttpExceptions: true });
    const d = JSON.parse(r.getContentText());
    if (d.error) return { ok: false, error: d.error.message };
    const out = {
      ok: true, rating: d.rating || null, count: d.userRatingCount || 0, url: d.googleMapsUri || '',
      reviews: (d.reviews || []).filter(v => (v.rating || 0) >= MIN_STARS && v.text && v.text.text).map(v => ({
        name: (v.authorAttribution && v.authorAttribution.displayName) || 'Пацієнт',
        photo: (v.authorAttribution && v.authorAttribution.photoUri) || '',
        stars: v.rating, text: v.text.text,
        date: v.publishTime ? Utilities.formatDate(new Date(v.publishTime), 'Europe/Kyiv', 'dd.MM.yyyy') : (v.relativePublishTimeDescription || '')
      }))
    };
    cache.put('rev', JSON.stringify(out), CACHE_HOURS * 3600);
    return out;
  } catch (e) { return { ok: false, error: String(e) }; }
}

function placeId_(key) {
  const props = PropertiesService.getScriptProperties();
  const saved = props.getProperty('PLACE_ID');
  if (saved) return saved;
  const r = UrlFetchApp.fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress' },
    payload: JSON.stringify({ textQuery: SEARCH_TEXT, languageCode: 'uk' }) });
  const d = JSON.parse(r.getContentText());
  if (!d.places || !d.places.length) throw new Error('Місце не знайдено: ' + r.getContentText());
  console.log('Знайдено: ' + d.places[0].displayName.text + ' — ' + d.places[0].formattedAddress);
  props.setProperty('PLACE_ID', d.places[0].id);
  return d.places[0].id;
}
