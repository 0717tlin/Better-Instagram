import { defaults, extension, normalizeSettings, readSettings, storageKey } from './settings';
import { blockedRoute, elapsedSeconds, isMessages, pageCSS } from './page-controls';

let settings = { ...defaults };
let loaded = false;
const timerKey = 'betterInstagramViewingSeconds';
let seconds = 0;
try { seconds = Math.max(0, Number(sessionStorage.getItem(timerKey)) || 0); } catch { /* storage may be unavailable */ }
if (!Number.isFinite(seconds)) seconds = 0;
let previous = performance.now();
let wasVisible = !document.hidden;
const style = document.createElement('style');
style.dataset.betterInstagram = 'controls';
const host = document.createElement('div');
host.id = 'better-instagram-break';
const shadow = host.attachShadow({ mode: 'closed' });
shadow.innerHTML = `<style>
  :host{all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;display:none!important}
  :host([data-open]){display:block!important}
  *{box-sizing:border-box}section{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#f7f6f0;color:#294435;padding:24px;font:15px/1.6 system-ui;overflow:auto}
  .card{max-width:360px;text-align:center;margin:auto}.mark{font:italic 36px Georgia;color:#68845f}.eyebrow{letter-spacing:2px;font-size:10px;margin-top:24px}h1{font:normal 36px/1.2 Georgia;margin:16px 0}p{color:#6c7b69;font-size:14px}a,button{display:block;width:100%;padding:13px 20px;border-radius:10px;font:600 14px system-ui;text-decoration:none;margin:10px 0;cursor:pointer}a{background:#355c45;color:white}a.secondary,button{background:transparent;color:#355c45;border:1px solid #cbd5c3}button{font-weight:400;font-size:12px}
</style><section role="dialog" aria-modal="true" aria-labelledby="bi-title"><div class="card"><div class="mark" aria-hidden="true">b.</div><div class="eyebrow">A LITTLE ROOM TO BREATHE</div><h1 id="bi-title" tabindex="-1"></h1><p id="bi-description"></p><a href="/direct/inbox/">Check your messages</a><a class="secondary" href="/">Back to your people</a><button type="button">Start another session</button></div></section>`;
const heading = shadow.querySelector<HTMLHeadingElement>('h1')!;
const description = shadow.querySelector<HTMLParagraphElement>('p')!;
const home = shadow.querySelector<HTMLAnchorElement>('.secondary')!;
const restart = shadow.querySelector<HTMLButtonElement>('button')!;
let currentReason = '';
let lastFocus: HTMLElement | null = null;
function persist() { try { sessionStorage.setItem(timerKey, String(seconds)); } catch { /* best effort */ } }
restart.addEventListener('click', () => { seconds = 0; previous = performance.now(); persist(); refresh(); });
shadow.addEventListener('keydown', event => {
  if (!(event instanceof KeyboardEvent)) return;
  if (event.key !== 'Tab') return;
  const items = [...shadow.querySelectorAll<HTMLElement>('a,button')].filter(el => !el.hidden);
  const index = items.indexOf(shadow.activeElement as HTMLElement);
  event.preventDefault();
  items[(index + (event.shiftKey ? -1 : 1) + items.length) % items.length].focus();
});

function refresh() {
  if (!loaded || !document.body) return;
  if (!style.isConnected) document.documentElement.append(style);
  const css = pageCSS(settings);
  if (style.textContent !== css) style.textContent = css;
  if (!host.isConnected) document.body.append(host);
  const route = blockedRoute(location.pathname, settings);
  const expired = settings.enabled && !isMessages(location.pathname) && seconds >= settings.sessionMinutes * 60;
  const reason = route || (expired ? 'break' : '');
  if (reason === currentReason) return;
  const wasOpen = Boolean(currentReason);
  currentReason = reason;
  if (!reason) {
    host.removeAttribute('data-open');
    if (lastFocus?.isConnected) lastFocus.focus();
    return;
  }
  if (!wasOpen) lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  heading.textContent = route ? `${route} can wait.` : 'You’re all caught up with your time.';
  description.textContent = route ? 'You chose a little less distraction. Your friends and messages are still here.' : `You’ve spent ${settings.sessionMinutes} minutes here. Put your phone down for a moment, or choose to begin again.`;
  restart.hidden = Boolean(route);
  home.hidden = !route;
  host.setAttribute('data-open', '');
  heading.focus();
  document.querySelectorAll('video').forEach(video => video.pause());
}

readSettings().then(value => { settings = value; loaded = true; refresh(); }).catch(() => {
  // Leave Instagram untouched if preferences cannot be read.
});
extension?.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[storageKey]) {
    settings = normalizeSettings(changes[storageKey].newValue); loaded = true; refresh();
  }
});
// Child changes cover React navigation and asynchronously mounted story trays.
let scheduled = false;
new MutationObserver(() => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => { scheduled = false; refresh(); });
}).observe(document, { childList: true, subtree: true });
document.addEventListener('play', event => {
  if (currentReason && event.target instanceof HTMLMediaElement) event.target.pause();
}, true);
function tick() {
  const now = performance.now();
  seconds += elapsedSeconds(previous, now, wasVisible && !document.hidden, loaded && settings.enabled && !currentReason, location.pathname);
  previous = now;
  wasVisible = !document.hidden;
  persist();
  refresh();
}
document.addEventListener('visibilitychange', tick);
window.addEventListener('pagehide', persist);
window.addEventListener('popstate', refresh);
setInterval(tick, 1000);
