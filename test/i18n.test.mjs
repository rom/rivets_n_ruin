// Every text the game shows must have a Swedish translation.
import './_setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import sv from '../src/lang/sv.js';
import { pickLang, setLang } from '../src/i18n.js';
import { HELP, SHOP_LAYOUT, HELP_LAYOUT, HUD_X } from '../src/hud.js';
import { DEFS } from '../src/settings.js';
import { MODS, ITEMS } from '../src/shop.js';
import { BINDABLE } from '../src/input.js';
import { say } from '../src/messages.js';

const ROOT = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, ROOT), 'utf8');

const used = new Map(); // text -> file where it is used
const bad = [];
const files = readdirSync(new URL('src/', ROOT)).filter((f) => f.endsWith('.js') && f !== 'i18n.js');
for (const f of files) {
  const src = read('src/' + f);
  for (const m of src.matchAll(/\b(?:t|tr|N_)\(\s*'((?:[^'\\\n]|\\.)*)'/g)) used.set(m[1].replace(/\\(.)/g, '$1'), f);
  for (const m of src.matchAll(/\b(?:t|tr|N_)\(\s*["`].*/g)) bad.push(`${f}: ${m[0]}`);
}
// Attackers and guns are named by their ids on the overview.
for (const m of read('src/config.js').matchAll(/^const ALL_\w+ = \[([^\]]*)\]/gm)) {
  for (const id of m[1].matchAll(/'(\w+)'/g)) used.set(id[1].toUpperCase(), 'config.js');
}

// index.html, by the same rules as readPage() in i18n.js.
let html = read('index.html').replace(/^[^]*<body[^>]*>/, '').replace(/<!--[^]*?-->|<(script|noscript)\b[^]*?<\/\1>/g, '');
html = html.replace(/<(\w+)[^>]*translate="no"[^>]*>[^]*?<\/\1>/g, '');
const addHtml = (s, entities = true) => {
  if (entities) s = s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&');
  s = s.replace(/\s+/g, ' ').trim();
  if (/\p{L}{2}/u.test(s)) used.set(s, 'index.html');
};
for (const m of html.matchAll(/\s(?:aria-label|title|placeholder|alt)="([^"]*)"/g)) addHtml(m[1]);
html = html.replace(/<(\w+)[^>]*\sdata-i18n\b[^>]*>([^]*?)<\/\1>/g, (_, tag, inner) => (addHtml(inner, false), ''));
for (const s of html.split(/<[^>]*>/)) addHtml(s);

test('t() and N_() get plain single-quoted strings', () => assert.deepEqual(bad, []));

test('every text has a Swedish translation', () => {
  assert.ok(used.size > 50, 'found the texts');
  assert.deepEqual([...used].filter(([k]) => !sv[k]).map(([k, f]) => `${f}: ${k}`), []);
});

test('no translation is left over', () => {
  assert.deepEqual(Object.keys(sv).filter((k) => !used.has(k)), []);
});

test('translations keep placeholders and tags', () => {
  const marks = (s) => (s.match(/\{\w+\}|<[^>]+>/g) || []).sort();
  for (const [k, v] of Object.entries(sv)) assert.deepEqual(marks(v), marks(k), k);
});

test('language: saved choice, then browser, then English', () => {
  assert.equal(pickLang('en', ['sv-SE']), 'en');
  assert.equal(pickLang('', ['sv-SE', 'en']), 'sv');
  assert.equal(pickLang('', ['de-DE', 'sv']), 'sv');
  assert.equal(pickLang(undefined, ['fr']), 'en');
});

// --- does the Swedish fit
//
// The canvas is 640 px wide and a character is 6, so the same limits that
// screens.test.mjs holds the English to hold here.

const fits = (text, chars) => assert.ok((sv[text] ?? text).length <= chars, `"${sv[text]}" is over ${chars} characters`);

test('Swedish fits the help pages, the settings, the shop and the HUD', () => {
  for (const p of HELP) {
    fits(p.title, 24); fits(p.sub, 52);
    for (const r of p.rows) {
      if (r.head) { fits(r.head, 90); continue; }
      fits(r.k, Math.floor((HELP_LAYOUT.valX - HELP_LAYOUT.keyX - 6) / 6));
      fits(r.v, Math.floor((640 - 40 - HELP_LAYOUT.valX) / 6));
    }
  }
  for (const d of DEFS) { fits(d.label, 29); fits(d.help, 102); }
  for (const m of Object.values(MODS)) { fits(m.name, 20); for (const x of m.tiers) fits(x.blurb, 98); }
  for (const i of ITEMS) { fits(i.name, Math.floor(SHOP_LAYOUT.detailDX / 6) - 1); fits(i.blurb, 98); }
  for (const [, label] of BINDABLE) fits(label, 27);
  const X = HUD_X;
  for (const [label, w] of [['SHIPS', X.vel - X.ships], ['VEL', X.guns - X.vel], ['GUNS', X.armory - X.guns],
    ['ARMORY', X.score - X.armory], ['SCORE', X.prog - X.score]]) fits(label, Math.floor(w / 6));
  fits('SHIELD', 6);
  for (const s of ['BMB', 'GRN', 'MNE', 'MSL']) fits(s, 3);
  assert.ok(sv['WRECK OPEN'].length + sv['{n}S   ENTER TO GO'].length + 1 <= 29);
  assert.ok(sv['ATTRACT MODE'].length + sv['ANY KEY TO PLAY'].length < 31);
  for (const [k, v] of Object.entries(sv)) if (!/[<{&]/.test(k)) assert.ok(v.length <= 104, v);
});

test('what the backend says is translated by its English text', () => {
  assert.equal(say('name already taken'), 'name already taken');
  globalThis.document ??= {};
  const doc = globalThis.document;
  globalThis.document = { documentElement: {}, body: { matches: () => true } };
  setLang('sv');
  try {
    assert.equal(say('name already taken'), sv['name already taken']);
    assert.equal(say('score 900 exceeds the maximum 12 attainable in 3.5s'), 'poängen 900 är över 12, det mesta som går att få på 3.5 s');
    assert.equal(say('DEAD WEIGHT — PLUMBUM'), 'DÖDVIKT — PLUMBUM');
    assert.equal(say('something new'), 'something new');
    assert.equal(say(null), '');
  } finally {
    setLang('en');
    globalThis.document = doc;
  }
});

test('every error the backend can answer is known here', () => {
  const known = [...used.keys()];
  const seen = new Set();
  for (const f of ['runs', 'scores', 'coopscores', 'coop', 'players', 'token', 'middleware', 'build']) {
    for (const m of read(`internal/api/${f}.go`).matchAll(/(?:writeErr\(w, [\w.()]+,\s*|errors\.New\(|Errorf\(\s*)"([^"]+)"/g)) seen.add(m[1]);
  }
  for (const m of read('internal/validate/score.go').matchAll(/Errorf\(\s*"([^"]+)"/g)) seen.add(m[1]);
  // Mods are uploaded with the operator tool, not from the game.
  const shape = (s) => s.replace(/%\.?\d*[a-z]|\{\w+\}/g, '#').replace(/: $/, ': #');
  const have = new Set(known.map(shape));
  assert.ok(seen.size > 30);
  assert.deepEqual([...seen].filter((s) => !s.startsWith('mod name') && !have.has(shape(s))), []);
});
