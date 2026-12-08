// Checks for the "app coming soon" page words (_data/app_soon.yml). Run: node --test _tests/
// Jekyll skips folders starting with "_", so this file is never published.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const LANGS = ['en', 'de', 'fr', 'es'];

// The file is two levels deep (lang -> key: "value"), so a tiny reader is enough.
function readWords() {
  const out = {};
  let lang = null;
  for (const line of fs.readFileSync(path.join(root, '_data', 'app_soon.yml'), 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const top = line.match(/^(\w+):\s*$/);
    if (top) { lang = top[1]; out[lang] = {}; continue; }
    const kv = line.match(/^  (\w+): "(.*)"$/);
    assert.ok(kv && lang, 'unexpected line: ' + line);
    out[lang][kv[1]] = kv[2];
  }
  return out;
}

test('every language has the same keys, and only lang_note may be empty', () => {
  const w = readWords();
  assert.deepStrictEqual(Object.keys(w), LANGS);
  const keys = Object.keys(w.en).sort();
  for (const l of LANGS) {
    assert.deepStrictEqual(Object.keys(w[l]).sort(), keys, l);
    for (const k of keys) if (k !== 'lang_note') assert.ok(w[l][k].trim(), l + '.' + k + ' is empty');
  }
  for (const l of ['de', 'fr', 'es']) assert.ok(w[l].lang_note, l + ' says the preview is in English');
});

test('honest words: no credits, prices, launch dates, iPhone, or Biscuit', () => {
  const w = readWords();
  const bad = /credit|cr[ée]dito|guthaben|\$|€|\biphone\b|app store|\bios\b|biscuit|\b20\d\d\b|january|february|march|april|june|july|august|september|october|november|december/i;
  for (const l of LANGS) for (const [k, v] of Object.entries(w[l])) assert.ok(!bad.test(v), l + '.' + k + ': ' + v);
});

test('footer link: every ftr_brand ends with app_soon + "." (default.html swaps that ending for the /app/ link)', () => {
  for (const l of LANGS) {
    const y = fs.readFileSync(path.join(root, '_data', 'i18n', l + '.yml'), 'utf8');
    const get = (k) => { const m = y.match(new RegExp('^  ' + k + ': (.*)$', 'm')); return m && m[1].trim().replace(/^'(.*)'$/, '$1'); };
    const brand = get('ftr_brand'), soon = get('app_soon');
    assert.ok(brand && soon && brand.endsWith(soon + '.'), l + ': "' + brand + '" should end with "' + soon + '."');
  }
});

test('home page app announcement: in the hero before the slider, words in every language, button to /app/', () => {
  const w = readWords();
  for (const l of LANGS) for (const k of ['bn_new', 'bn_p', 'bn_btn', 'bn_alt', 'h1', 'preview']) assert.ok(w[l][k], l + '.' + k);
  const s = fs.readFileSync(path.join(root, '_layouts', 'page-home.html'), 'utf8');
  const hero = s.slice(s.indexOf('<section class="wrap hero">'), s.indexOf('</section>', s.indexOf('<section class="wrap hero">')));
  const i = hero.indexOf('<aside class="app-banner"');
  assert.ok(i > hero.indexOf('class="hero-text"') && i < hero.indexOf('class="slider"'), 'banner between hero words and slider');
  const aside = hero.slice(i, hero.indexOf('</aside>', i));
  assert.match(aside, /<a class="btn ab-btn" href="\{\{ lp \}\}\/app\/">\{\{ a\.bn_btn \}\}<\/a>/);
  assert.match(aside, /src="\/assets\/img\/app\/app-home\.webp" alt="\{\{ a\.bn_alt \}\}"/);
  assert.match(s, /assets\/css\/app-banner\.css/);
  assert.match(s, /assets\/js\/app-banner\.js/);
});

test('the four pages point at the app layout with the right language and URL', () => {
  for (const l of LANGS) {
    const f = l === 'en' ? 'app.html' : path.join(l, 'app.html');
    const s = fs.readFileSync(path.join(root, f), 'utf8');
    assert.match(s, /layout: "?page-app"?/);
    assert.match(s, new RegExp('permalink: "?' + (l === 'en' ? '/app/' : '/' + l + '/app/') + '"?'));
    if (l === 'en') assert.match(s, /i18n: true/); else assert.match(s, new RegExp('lang: "' + l + '"'));
  }
});
