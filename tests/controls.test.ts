import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { defaults, normalizeSettings } from '../src/settings';
import { blockedRoute, elapsedSeconds, isMessages, pageCSS } from '../src/page-controls';

test('route controls cover direct links without blocking profiles or messages', () => {
  for (const route of ['/reels/', '/reels/abc/', '/reel/abc/', '/explore/tags/art/']) assert.ok(blockedRoute(route, defaults));
  for (const route of ['/', '/direct/inbox/', '/reels_artist/', '/p/abc/', '/explorer/']) assert.equal(blockedRoute(route, defaults), null);
  assert.equal(blockedRoute('/reels/', { ...defaults, enabled: false }), null);
  assert.equal(blockedRoute('/reels/', { ...defaults, hideReels: false }), null);
  assert.ok(isMessages('/direct/inbox/'));
  assert.equal(isMessages('/direct_artist/'), false);
});
test('selectors target distractions and leave message and profile links alone', () => {
  const document = new JSDOM('<a href="/reels/">Reels</a><a href="/explore/">Explore</a><a href="/direct/inbox/">Messages</a><a href="/friend/">Friend</a><div aria-label="Stories"></div><a href="/p/123/liked_by/">20 likes</a>').window.document;
  const selectors = pageCSS(defaults).split(' {')[0];
  assert.equal(document.querySelectorAll(selectors).length, 4);
  assert.equal(pageCSS({ ...defaults, enabled: false }), '');
});
test('timer excludes hidden, disabled, messaging, and sleeping intervals', () => {
  assert.equal(elapsedSeconds(0, 1000, true, true, '/'), 1);
  assert.equal(elapsedSeconds(0, 1000, false, true, '/'), 0);
  assert.equal(elapsedSeconds(0, 1000, true, false, '/'), 0);
  assert.equal(elapsedSeconds(0, 1000, true, true, '/direct/inbox/'), 0);
  assert.equal(elapsedSeconds(0, 600000, true, true, '/'), 2);
});
test('invalid stored preferences cannot disable guardrails or create invalid timers', () => {
  assert.deepEqual(normalizeSettings(null), defaults);
  assert.deepEqual(normalizeSettings({ enabled: 'false', sessionMinutes: -1 }), defaults);
  assert.equal(normalizeSettings({ sessionMinutes: 15, hideReels: false }).hideReels, false);
  assert.equal(normalizeSettings({ sessionMinutes: Infinity }).sessionMinutes, 10);
});
