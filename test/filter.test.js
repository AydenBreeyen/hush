const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('node:stream');
const { makeFilter, filterStream } = require('../src/filter');

const f = makeFilter(['de', 'het', 'een', 'the', 'a']);

test('removes whole words, case-insensitive', () => {
  assert.strictEqual(f('De kat zit op het dak'), 'kat zit op dak');
  assert.strictEqual(f('The cat sat on a mat'), 'cat sat on mat');
});

test('keeps words that only contain a filtered word', () => {
  assert.strictEqual(f('deur theater ander alpha'), 'deur theater ander alpha');
  assert.strictEqual(f('re-de-sign'), 're-de-sign');
});

test('streams across chunk boundaries', async () => {
  const out = [];
  await new Promise((resolve) => {
    Readable.from([Buffer.from('naar d'), Buffer.from('e winkel\nhet einde')])
      .pipe(filterStream(f))
      .on('data', (d) => out.push(d.toString()))
      .on('end', resolve);
  });
  assert.strictEqual(out.join(''), 'naar winkel\neinde');
});
