import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { defaults, extension, readSettings, writeSettings, type Settings } from './settings';
import './popup.css';

const controls = [
  ['hideReels', 'Skip the Reels', 'Remove the shortcut and pause Reels pages.'],
  ['hideExplore', 'Stay out of Explore', 'Less discovery. More intention.'],
  ['hideStories', 'Quiet the stories', 'Hide recognized story trays.'],
  ['hideLikes', 'Let go of the numbers', 'Hide links to post like counts.'],
] as const;

function App() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { readSettings().then(value => { setSettings(value); setReady(true); })
    .catch(() => setStatus('Could not load preferences. Reopen to try again.')); }, []);
  async function update(patch: Partial<Settings>) {
    const next = { ...settings, ...patch };
    setSaving(true);
    try { await writeSettings(next); setSettings(next); setStatus('Preferences saved'); }
    catch { setStatus('Could not save. Please try again.'); }
    finally { setSaving(false); }
  }
  return <main>
    <header><span className="brand-mark" aria-hidden="true">b.</span><span>BETTER INSTAGRAM</span><span className="edition">EARLY ACCESS</span></header>
    <section className="intro"><p className="eyebrow">A LITTLE LESS, A LITTLE BETTER</p><h1>Keep the connection.<br /><em>Lose the noise.</em></h1><p>Your people, at your pace. Make a little room for the world outside your screen.</p></section>
    {!extension && <aside className="preview">Settings preview · Install the extension to change Instagram. Preview preferences stay in this browser.</aside>}
    <fieldset disabled={!ready || saving}>
      <label className="master row"><span><strong>A quieter Instagram</strong><small>{settings.enabled ? 'Your space to slow down' : 'Controls are paused'}</small></span><input type="checkbox" role="switch" checked={settings.enabled} onChange={e => void update({ enabled: e.target.checked })} /></label>
      <div className="section-label">MAKE SOME SPACE</div>
      {controls.map(([key, title, description]) => <label className="row" key={key}><span><strong>{title}</strong><small>{description}</small></span><input type="checkbox" role="switch" checked={settings[key]} onChange={e => void update({ [key]: e.target.checked })} /></label>)}
      <section className="session"><div className="section-label">AN ENDING, BY DESIGN</div><label htmlFor="minutes"><strong>Time for a breather</strong></label><p>Pause after this much time with Instagram visible. Messages stay available.</p><div className="select-wrap"><select id="minutes" value={settings.sessionMinutes} onChange={e => void update({ sessionMinutes: Number(e.target.value) })}>{[5, 10, 15, 20, 30, 60].map(n => <option key={n} value={n}>{n} minutes</option>)}</select><span>per browsing session</span></div></section>
    </fieldset>
    <p className="status" role="status">{status || 'Saved on this device. No account needed.'}</p>
    <footer><span className="dot" /> A gentler way to check in.<a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Open Instagram ↗</a></footer>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App />);
