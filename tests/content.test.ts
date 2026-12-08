import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { JSDOM } from 'jsdom';
import { defaults, storageKey } from '../src/settings';

const bundle = buildSync({ entryPoints: ['src/content.ts'], bundle: true, write: false, format: 'iife' }).outputFiles[0].text;

test('content script reacts to navigation and preference changes without removing Instagram content', async () => {
  const dom = new JSDOM('<!doctype html><body><a href="/direct/inbox/">Messages</a></body>', {
    url: 'https://www.instagram.com/', runScripts: 'outside-only', pretendToBeVisual: true,
  });
  const { window } = dom;
  let change: (changes: unknown, area: string) => void = () => {};
  Object.assign(window, { browser: { storage: {
    local: { get: async () => ({ [storageKey]: defaults }) },
    onChanged: { addListener: (listener: typeof change) => { change = listener; } },
  } } });
  try {
    window.eval(bundle);
    await new Promise(resolve => setTimeout(resolve, 10));
    const overlay = window.document.getElementById('better-instagram-break')!;
    assert.ok(overlay);
    assert.equal(overlay.hasAttribute('data-open'), false);
    window.history.pushState({}, '', '/reels/');
    window.dispatchEvent(new window.PopStateEvent('popstate'));
    assert.equal(overlay.hasAttribute('data-open'), true);
    change({ [storageKey]: { newValue: { ...defaults, enabled: false } } }, 'local');
    assert.equal(overlay.hasAttribute('data-open'), false);
    assert.equal(window.document.querySelector('style')!.textContent, '');
    assert.equal(window.document.querySelector('a')!.textContent, 'Messages');
    window.history.pushState({}, '', '/direct/inbox/');
    change({ [storageKey]: { newValue: defaults } }, 'local');
    assert.equal(overlay.hasAttribute('data-open'), false);
  } finally { window.close(); }
});
