// AI-Generated: Qoder Agent 2026-12-17
'use strict';

const fs = require('node:fs');
const vm = require('node:vm');

/**
 * Evaluate browser-style scripts in an isolated VM context.
 * Each call gets a fresh window/global object; network globals throw and no
 * DOM is provided, so loading test data never performs real requests or
 * leaks state between cases.
 */
function loadBrowserSource(sources, extraGlobals = {}) {
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    fetch: () => {
      throw new Error('network access is disabled in tests');
    },
    XMLHttpRequest: undefined,
    WebSocket: undefined,
    ...extraGlobals,
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  for (const source of sources) {
    const filename = typeof source === 'string' ? source : source.filename;
    const code = typeof source === 'string' ? fs.readFileSync(source, 'utf8') : source.code;
    new vm.Script(code, { filename }).runInContext(context);
  }
  return sandbox;
}

function loadBrowserScripts(files, extraGlobals = {}) {
  return loadBrowserSource(files, extraGlobals);
}

module.exports = { loadBrowserSource, loadBrowserScripts };
