import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderIndex } from './render-index.js';

test('links every app and its code', () => {
  const page = renderIndex([{ name: 'some-app', title: 'Some app', summary: 'Does a thing.' }]);
  assert.match(page, /href="\.\/some-app\/"/);
  assert.match(page, /tree\/main\/apps\/some-app"/);
});

test('escapes text', () => {
  const page = renderIndex([{ name: 'a', title: 'A & B', summary: '<b>' }]);
  assert.match(page, /A &amp; B/);
  assert.match(page, /&lt;b&gt;/);
});
