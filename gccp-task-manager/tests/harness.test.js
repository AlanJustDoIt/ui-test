// AI-Generated: Qoder Agent 2026-12-17
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadBrowserSource } = require('./helpers/sandbox');

test('test harness uses the built-in node:test runner', () => {
  assert.equal(typeof test, 'function');
  assert.ok(Number(process.versions.node.split('.')[0]) >= 20);
});

test('sandbox isolates state between loads and exposes window globals', () => {
  const source = 'window.COUNT = (window.COUNT || 0) + 1; window.SELF = window === globalThis;';
  const first = loadBrowserSource([{ filename: 'a.js', code: source }]);
  const second = loadBrowserSource([{ filename: 'a.js', code: source }]);
  assert.equal(first.COUNT, 1);
  assert.equal(second.COUNT, 1);
  assert.notEqual(first, second);
  assert.equal(first.SELF, true);
});

test('sandbox blocks network globals while loading scripts', () => {
  const window = loadBrowserSource([
    {
      filename: 'probe.js',
      code: 'window.PROBE = { fetch: typeof fetch, xhr: typeof XMLHttpRequest, ws: typeof WebSocket };',
    },
  ]);
  assert.equal(window.PROBE.fetch, 'function');
  assert.equal(window.PROBE.xhr, 'undefined');
  assert.equal(window.PROBE.ws, 'undefined');
  assert.throws(() => window.fetch('http://example.invalid'), /network access is disabled/);
});
