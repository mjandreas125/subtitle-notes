// Keep the two selection modes separate. A careful card must never show a
// dictionary answer before the contextual reading arrives.
//
//   node extension/check-translation-modes.mjs

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const capture = read('./capture.js');
const settings = read('./settings.js');
const options = read('./options.html');

function between(start, end) {
  const from = capture.indexOf(start);
  const to = capture.indexOf(end, from + start.length);
  assert(from >= 0 && to > from, `Cannot find ${start}`);
  return capture.slice(from, to);
}

const careful = between('async function showCard(', 'async function showQuickCard(');
const saving = between('async function saveNow(', 'function sentenceAround(');
const button = between("pick.addEventListener('click'", 'function showSelectionButton(');

assert(careful.includes("type: 'reading'"));
assert(!careful.includes("type: 'quick'"), 'Careful reading must not show a quick preview');
assert(!saving.includes("type: 'quick'"), 'Careful saving must not show a quick preview');
assert(button.includes("settings.buttonMode === 'quick'"));
assert(button.includes('showQuickCard(') && button.includes('showCard('));
assert(settings.includes("buttonMode: 'careful'"));
assert(options.includes('id="buttonMode"'));

console.log('Selection button defaults to one careful answer; fast mode stays separate.');
