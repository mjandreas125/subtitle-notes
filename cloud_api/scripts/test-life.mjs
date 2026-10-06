// Offline tests for src/life.ts: no Tatoeba, no model, no quota.
//   node scripts/test-life.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CARD_LIFE_VERSION, LIFE_RUNNING_MS, LIFE_VERSION, languageCode, lifeAskableButSource, lifeCacheRaw, lifeDone,
  lifeEligible, lifeRetryAt, lifeRunning, pickLife, shownLife, sourceKnown, tatoebaCandidates, trustCached,
} from '../src/life.ts';

const candidates = [
  { id: 1, text: 'He has a criminal record.', translations: ['У него судимость.', 'У него рекорд.'] },
  { id: 2, text: 'She broke the world record.', translations: ['Она побила мировой рекорд.'] },
  { id: 3, text: 'Put on a record.', translations: ['Поставь пластинку.'] },
  { id: 4, text: 'Keep a record of it.', translations: ['Запиши это.'] },
];

test('pickLife keeps known letters only - a missing or long one is not "a"', () => {
  const life = pickLife(JSON.stringify({ items: [
    { n: 1, use: 'same' },                       // no letter: never vouched for
    { n: 2, use: 'other', t: 'ab', sense: 'x' }, // two letters
    { n: 3, use: 'other', t: 'a', sense: '«пластинка»' },
    { n: 4, use: 'same', t: 'a' },
  ] }), candidates);
  assert.deepEqual(life.same.map((s) => s.id), [4]);
  assert.deepEqual(life.other, [{ id: 3, text: 'Put on a record.', translation: 'Поставь пластинку.', sense: 'пластинка' }]);
  assert.equal(life.found, 4);
});

test('pickLife picks the vouched translation, ignores unknown numbers and repeats', () => {
  const life = pickLife('Sure: {"items":[{"n":1,"use":"same","t":"a"},{"n":1,"use":"same","t":"b"},{"n":9,"use":"same","t":"a"},{"n":1.5,"use":"same","t":"a"}]}', candidates);
  assert.deepEqual(life.same, [{ id: 1, text: 'He has a criminal record.', translation: 'У него судимость.' }]);
  assert.equal(pickLife('{"items":[{"n":1,"use":"same","t":"c"}]}', candidates).same.length, 0, 'no translation c');
});

test('pickLife caps three of the sense and two others, and needs a named other sense', () => {
  const many = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, text: `s${i}`, translations: ['t'] }));
  const items = many.map((_, i) => ({ n: i + 1, use: i < 5 ? 'same' : 'other', t: 'a', sense: i === 5 ? '' : 'other' }));
  const life = pickLife(JSON.stringify({ items }), many);
  assert.equal(life.same.length, 3);
  assert.deepEqual(life.other.map((s) => s.id), [7, 8]);
});

test('pickLife returns null for an answer that is not the JSON asked for', () => {
  assert.equal(pickLife('no idea', candidates), null);
  assert.equal(pickLife('{"items": nope}', candidates), null);
  assert.equal(pickLife('{"other":[]}', candidates), null);
});

const reply = (status, body) => async () => new Response(JSON.stringify(body), { status });

test('tatoebaCandidates tells a failure (null) from nothing found ([])', async () => {
  assert.equal(await tatoebaCandidates('record', 'en', 'ru', reply(500, {})), null);
  assert.equal(await tatoebaCandidates('record', 'en', 'ru', reply(200, { error: 'x' })), null);
  assert.equal(await tatoebaCandidates('record', 'en', 'ru', async () => { throw new Error('timeout'); }), null);
  assert.deepEqual(await tatoebaCandidates('record', 'en', 'ru', reply(200, { data: [] })), []);
  // Not askable at all: nothing, without a request.
  const never = async () => { throw new Error('asked'); };
  assert.deepEqual(await tatoebaCandidates('record', 'en', 'en', never), []);
  assert.deepEqual(await tatoebaCandidates('record', 'xx', 'ru', never), []);
  assert.deepEqual(await tatoebaCandidates('one two three four five six seven eight', 'en', 'ru', never), []);
});

test('tatoebaCandidates asks for the phrase, keeps translated, unique sentences of a natural length', async () => {
  let asked = '';
  const fetcher = async (url) => {
    asked = String(url);
    return new Response(JSON.stringify({ data: [
      { id: 1, text: 'Run!', translations: [[{ lang: 'rus', text: 'Беги!' }]] },
      { id: 2, text: 'He spilled the beans about the party last night.', translations: [
        [{ lang: 'rus', text: 'Косвенный.', is_direct: false }],
        [{ lang: 'rus', text: 'Он проболтался о вечеринке.', is_direct: true }, { lang: 'deu', text: 'x' }],
      ] },
      { id: 3, text: 'he spilled the beans about the party, last night', translations: [[{ lang: 'rus', text: 'Дубль.' }]] },
      { id: 4, text: 'No translation here at all, sadly.', translations: [[{ lang: 'deu', text: 'x' }]] },
      { id: 5, text: 'x'.repeat(141), translations: [[{ lang: 'rus', text: 'длинно' }]] },
    ] }));
  };
  const found = await tatoebaCandidates('spill the beans', 'en', 'ru', fetcher);
  const query = new URL(asked).searchParams;
  assert.equal(query.get('q'), '"spill the beans"');
  assert.equal(query.get('lang'), 'eng');
  assert.equal(query.get('trans:lang'), 'rus');
  assert.deepEqual(found.map((c) => c.id), [2, 1], 'natural length first, "Run!" last, duplicate/untranslated/long gone');
  assert.deepEqual(found[0].translations, ['Он проболтался о вечеринке.', 'Косвенный.'], 'direct translation first');
});

test('trustCached does not trust an empty sorting from before "found" existed', () => {
  assert.equal(trustCached({ same: [], other: [] }), null);
  assert.deepEqual(trustCached({ same: [], other: [], found: 0 }), { same: [], other: [], found: 0 });
  const old = { same: [{ id: 1, text: 'a', translation: 'b' }], other: [] };
  assert.equal(trustCached(old), old);
  assert.equal(trustCached(null), null);
  assert.equal(trustCached({ same: 'x', other: [] }), null);
});

test('the cache key is the one already in use, and keyed by the stems of the sense', () => {
  const input = (meaning, extra = {}) => ({ expression: ' Under the Weather ', meaning, line: 'any line', source: 'en', language: 'ru', ...extra });
  // The formula the deployed Worker used (index.ts, LIFE_VERSION 5).
  const words = (t) => t.match(/[\p{L}]+(?:[-'][\p{L}]+)?/gu) ?? [];
  const old = ['life', 5, 'ru', 'en', 'under the weather', words('нездоров'.toLowerCase()).map((w) => w.slice(0, 5)).join(' ')].join('\u0001');
  assert.equal(LIFE_VERSION, 5);
  assert.equal(lifeCacheRaw(input('нездоров')), old);
  assert.equal(lifeCacheRaw(input('Нездорова')), lifeCacheRaw(input('нездоров')));
  assert.equal(lifeCacheRaw(input('нездоров', { line: 'another line' })), lifeCacheRaw(input('нездоров')));
  assert.notEqual(lifeCacheRaw(input('судимость')), lifeCacheRaw(input('пластинка')));
  assert.notEqual(lifeCacheRaw(input('нездоров', { language: 'et' })), lifeCacheRaw(input('нездоров')));
});

test('lifeEligible: up to seven words, a meaning, two different known languages', () => {
  const ok = { expression: 'record', meaning: 'судимость', line: '', source: 'en', language: 'ru' };
  assert.equal(lifeEligible(ok), true);
  assert.equal(lifeEligible(null), false);
  assert.equal(lifeEligible({ ...ok, meaning: ' ' }), false);
  assert.equal(lifeEligible({ ...ok, source: 'auto' }), false);
  assert.equal(lifeEligible({ ...ok, source: '' }), false);
  assert.equal(lifeEligible({ ...ok, source: 'ru' }), false);
  assert.equal(lifeEligible({ ...ok, expression: 'a b c d e f g h' }), false);
  assert.equal(lifeEligible({ ...ok, expression: 'a b c d e f g' }), true);
});

test('a card is done once it has a sorting of the current version', () => {
  assert.equal(lifeDone(null), false);
  assert.equal(lifeDone({ life: null }), false);
  assert.equal(lifeDone({ life: { same: [], other: [] } }), true, 'cards sorted on 03.10 have no lv');
  assert.equal(lifeDone({ life: { same: [], other: [] }, lv: CARD_LIFE_VERSION }), true);
  assert.equal(lifeDone({ life: { same: [], other: [] }, lv: CARD_LIFE_VERSION - 1 }), false);
});

test('a sorting runs for a while, then waits longer after every try', () => {
  const at = Date.parse('2026-10-04T10:00:00Z');
  const state = (tries) => ({ life_try: new Date(at).toISOString(), life_tries: tries });
  assert.equal(lifeRetryAt({}), 0);
  assert.equal(lifeRunning(state(1), at + LIFE_RUNNING_MS - 1), true);
  assert.equal(lifeRunning(state(1), at + LIFE_RUNNING_MS), false);
  assert.equal(lifeRetryAt(state(1)), at + LIFE_RUNNING_MS);
  assert.equal(lifeRetryAt(state(2)), at + 10 * 60_000);
  assert.equal(lifeRetryAt(state(3)), at + 20 * 60_000);
  assert.equal(lifeRetryAt(state(30)), at + 6 * 3_600_000);
});

test('shownLife leaves the bookkeeping out', () => {
  assert.deepEqual(shownLife({ same: [], other: [], found: 3 }), { same: [], other: [] });
  assert.equal(shownLife(null), null);
});

test('languageCode takes a code the way a model writes it, and nothing else', () => {
  assert.equal(languageCode('en'), 'en');
  assert.equal(languageCode(' FR '), 'fr');
  assert.equal(languageCode('pt-BR'), 'pt');
  assert.equal(languageCode('en_US'), 'en');
  assert.equal(languageCode('english'), '');
  assert.equal(languageCode('eng'), '');
  assert.equal(languageCode(''), '');
  assert.equal(languageCode(null), '');
  assert.equal(languageCode(7), '');
});

test('a card saved with an unknown language waits for it instead of being written off', () => {
  const card = { expression: 'cold turkey', meaning: 'резко', line: 'He quit cold turkey.', source: 'auto', language: 'ru' };
  assert.equal(sourceKnown('auto'), false);
  assert.equal(sourceKnown(''), false);
  assert.equal(sourceKnown(undefined), false);
  assert.equal(sourceKnown('en'), true);
  assert.equal(lifeEligible(card), false, 'cannot be asked yet');
  assert.equal(lifeAskableButSource(card), true, 'but can once its language is known');
  assert.equal(lifeAskableButSource({ ...card, meaning: '' }), false);
  assert.equal(lifeAskableButSource({ ...card, expression: 'a b c d e f g h' }), false);
  assert.equal(lifeAskableButSource({ ...card, language: 'xx' }), false);
});