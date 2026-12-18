// AI-Generated: Qoder Agent 2026-12-17
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', 'prototype');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');

test('index.html wires scripts in dependency order and exposes required containers', () => {
  const html = read('index.html');
  const order = ['data.js', 'core.js', 'views.js', 'app.js'].map(name => html.indexOf(`<script src="${name}"></script>`));
  assert.ok(order.every(i => i >= 0), 'all script tags present');
  assert.deepEqual(order.slice().sort((a, b) => a - b), order, 'scripts load in dependency order');
  for (const id of ['view-dashboard', 'view-projects', 'view-project', 'view-my-tasks', 'view-team', 'drawer', 'taskModal', 'taskForm', 'searchModal', 'toastZone', 'scrim', 'myTaskCount']) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  }
});

test('app.js is a browser glue layer using Core and Views without network calls', () => {
  const app = read('app.js');
  assert.ok(app.includes('window.TaskHubCore'));
  assert.ok(app.includes('window.TaskHubViews'));
  assert.ok(app.includes("addEventListener('hashchange'"));
  assert.ok(app.includes("e.key === 'Escape'"));
  assert.ok(app.includes("addEventListener('drop'"));
  assert.ok(app.includes("localStorage"));
  assert.ok(!/\bfetch\s*\(/.test(app), 'no fetch calls');
  assert.ok(!/XMLHttpRequest/.test(app), 'no XHR calls');
});

test('style.css includes responsive, focus-visible and reduced-motion rules', () => {
  const css = read('style.css');
  assert.ok(css.includes('@media (max-width: 760px)'));
  assert.ok(css.includes(':focus-visible'));
  assert.ok(css.includes('prefers-reduced-motion'));
});
