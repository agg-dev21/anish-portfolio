/* The shop radio: my playlist on shuffle, on a little wooden radio that slides up from the corner.
   Spotify keeps the audio to itself, so it plays through Spotify's own player, which sits in the radio's slot.
   Nothing loads (not the playlist, not Spotify) until the radio is switched on. It remembers the track between pages. */
(() => {
const KEY = 'gradio';
let L = null, ctl = null, loading = null, playing = false, order = [], at = 0, ended = false, wantPlay = false, box = null;
const save = on => { try { sessionStorage.setItem(KEY, JSON.stringify({ on, order, at })); } catch (_) {} };
const saved = (() => { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (_) { return null; } })();
const btn = () => document.querySelector('.gradio');
const cur = () => L[order[at]];
const shuffle = () => { order = L.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; } at = 0; };
const loadList = () => new Promise((res, rej) => {
  if (typeof PLAYLIST !== 'undefined') return res(PLAYLIST);
  const s = document.createElement('script'); s.src = 'playlist.js'; s.onload = () => (typeof PLAYLIST !== 'undefined' ? res(PLAYLIST) : rej()); s.onerror = rej; document.head.appendChild(s);
});
const css = `
.grd { position: fixed; left: 16px; bottom: 16px; z-index: 60; width: 340px; max-width: calc(100vw - 32px); padding: 14px 14px 12px; border-radius: 16px; background: linear-gradient(#7a4e2c, #573519); box-shadow: inset 0 2px 0 rgba(255,220,170,.25), inset 0 0 0 2px #3a2210, 0 24px 50px -16px rgba(0,0,0,.8); color: #f4efe4; transform: translateY(calc(100% + 30px)); transition: transform .45s cubic-bezier(.3,1.3,.5,1); font-family: inherit; }
.grd.up { transform: none; }
.grd .top { display: grid; grid-template-columns: 64px 1fr; gap: 12px; align-items: stretch; }
.grd .grille { border-radius: 10px; background: #2a1a0c radial-gradient(circle, #8a6a44 1.3px, transparent 1.8px) 0 0 / 7px 7px; box-shadow: inset 0 0 0 2px #3a2210; position: relative; overflow: hidden; }
.grd .grille img { position: absolute; inset: 8px; width: calc(100% - 16px); height: calc(100% - 16px); object-fit: cover; border-radius: 50%; opacity: .9; animation: grdSpin 6s linear infinite; animation-play-state: paused; box-shadow: 0 0 0 3px #1b1611; }
.grd.playing .grille img { animation-play-state: running; }
@keyframes grdSpin { to { transform: rotate(1turn); } }
.grd .dial { position: relative; padding: 10px 12px 9px; border-radius: 8px; background: linear-gradient(#f6ead0, #e6d3a8); color: #1b1611; box-shadow: inset 0 2px 6px rgba(0,0,0,.35); overflow: hidden; min-width: 0; }
.grd .ticks { position: absolute; left: 10px; right: 10px; top: 5px; height: 6px; background: repeating-linear-gradient(90deg, rgba(27,22,17,.45) 0 1px, transparent 1px 8px); }
.grd .needle { position: absolute; top: 2px; bottom: 2px; width: 2px; background: #d63b2a; left: 10%; transition: left .6s cubic-bezier(.3,1.3,.5,1); }
.grd .t { margin: 8px 0 1px; font-weight: 800; font-size: 15px; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.grd .a { margin: 0; font-size: 12.5px; opacity: .75; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.grd .n { position: absolute; right: 10px; bottom: 7px; font: 700 10px/1 "Space Mono", monospace; opacity: .6; }
.grd .keys { display: flex; align-items: center; gap: 8px; margin-top: 11px; }
.grd .keys button { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(circle at 35% 30%, #e9dcc0, #a8946e); color: #1b1611; box-shadow: 0 3px 0 #2a1a0c, inset 0 -2px 0 rgba(0,0,0,.2); }
.grd .keys button:active { transform: translateY(2px); box-shadow: 0 1px 0 #2a1a0c; }
.grd .keys svg { width: 15px; height: 15px; fill: currentColor; }
.grd .keys .play .i-pause, .grd.playing .keys .play .i-play { display: none; } .grd.playing .keys .play .i-pause { display: block; }
.grd .keys .state { margin-left: auto; font: 700 11px/1 "Space Mono", monospace; letter-spacing: .08em; text-transform: uppercase; color: #f2d25a; }
.grd .keys .x { width: 32px; height: 32px; background: rgba(0,0,0,.25); color: #f4efe4; box-shadow: none; }
.grd .slot { margin-top: 11px; border-radius: 10px; overflow: hidden; background: #1b1611; min-height: 80px; }
.grd .slot small { display: block; padding: 6px 10px 0; font: 700 10px/1 "Space Mono", monospace; letter-spacing: .08em; text-transform: uppercase; color: rgba(244,239,228,.55); }
.grd .slot iframe { display: block; border: 0; }
.grd .wait { padding: 10px; font-size: 13px; color: rgba(244,239,228,.7); }
.gradio[aria-pressed="true"] { background: var(--tape, #f2d25a) !important; color: #1b1611 !important; }
@media (max-width: 760px) { .grd { left: 10px; right: 10px; width: auto; max-width: none; bottom: calc(84px + env(safe-area-inset-bottom)); } }
@media (prefers-reduced-motion: reduce) { .grd { transition: none; } .grd .grille img { animation: none; } }`;
function build() {
  if (box) return;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  box = document.createElement('section'); box.className = 'grd'; box.setAttribute('aria-label', 'The shop radio');
  box.innerHTML = `<div class="top"><div class="grille" aria-hidden="true"><img alt=""></div>
      <div class="dial"><span class="ticks"></span><span class="needle"></span><p class="t" aria-live="polite">Tuning in…</p><p class="a">My playlist, on shuffle</p><span class="n"></span></div></div>
    <div class="keys">
      <button type="button" class="play" aria-label="Play"><svg class="i-play" viewBox="0 0 16 16"><path d="M4 2v12l10-6z"/></svg><svg class="i-pause" viewBox="0 0 16 16"><path d="M4 2h3v12H4zM9 2h3v12H9z"/></svg></button>
      <button type="button" class="next" aria-label="Next song"><svg viewBox="0 0 16 16"><path d="M2 2v12l8-6zM11 2h3v12h-3z"/></svg></button>
      <button type="button" class="roll" aria-label="Shuffle again"><svg viewBox="0 0 16 16"><path d="M11 2l3 3-3 3V6H9.5L5.6 11H2V9.5h2.9l3.9-5H11zm0 6l3 3-3 3v-2H8.8L7.6 10.5l1-1.2.9 1.2H11zM2 4.5h3.6l1.5 1.9-1 1.2-1.2-1.6H2z"/></svg></button>
      <span class="state">off</span>
      <button type="button" class="x" aria-label="Switch the radio off"><svg viewBox="0 0 16 16"><path d="M4 3l4 4 4-4 1 1-4 4 4 4-1 1-4-4-4 4-1-1 4-4-4-4z"/></svg></button>
    </div>
    <div class="slot"><small>Playing through Spotify</small><div id="grdEmbed"><p class="wait">Warming up the valves…</p></div></div>`;
  document.body.appendChild(box);
  box.querySelector('.play').onclick = () => { if (ctl) ctl.togglePlay(); else wantPlay = true; };
  box.querySelector('.next').onclick = () => step(1);
  box.querySelector('.roll').onclick = () => { const was = order[at]; shuffle(); if (order[0] === was && order.length > 1) [order[0], order[1]] = [order[1], order[0]]; at = -1; step(1); };
  box.querySelector('.x').onclick = () => off();
}
function paint() {
  const s = cur(); if (!s || !box) return;
  box.querySelector('.grille img').src = s.c || ''; box.querySelector('.t').textContent = s.t; box.querySelector('.a').textContent = s.a;
  box.querySelector('.n').textContent = String(at + 1).padStart(2, '0') + ' / ' + String(L.length).padStart(2, '0');
  box.querySelector('.needle').style.left = (8 + 84 * at / Math.max(1, L.length - 1)) + '%';
  save(true);
}
function setPlaying(p) {
  playing = p; box.classList.toggle('playing', p);
  box.querySelector('.play').setAttribute('aria-label', p ? 'Pause' : 'Play'); box.querySelector('.state').textContent = p ? 'on air' : 'paused';
}
function spotify() {
  if (loading) return loading;
  loading = new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('timeout')), 10000);
    window.onSpotifyIframeApiReady = api => {
      const host = document.getElementById('grdEmbed'); host.innerHTML = '<div id="grdFrame"></div>';
      api.createController(document.getElementById('grdFrame'), { uri: 'spotify:track:' + cur().id, width: '100%', height: 80 }, c => {
        ctl = c;
        c.addListener('ready', () => { clearTimeout(t); if (wantPlay) c.play(); res(c); });
        c.addListener('playback_update', e => {
          const d = e.data; if (!d) return; if (!d.isPaused) wantPlay = false; setPlaying(!d.isPaused);
          if (d.duration && !ended && d.position > 0 && d.position >= d.duration - 700) { ended = true; setTimeout(() => step(1), 400); }
        });
      });
    };
    const sc = document.createElement('script'); sc.src = 'https://open.spotify.com/embed/iframe-api/v1'; sc.async = true;
    sc.onerror = () => { clearTimeout(t); rej(new Error('blocked')); }; document.head.appendChild(sc);
  });
  loading.catch(() => { loading = null; const w = document.querySelector('#grdEmbed .wait'); if (w) w.textContent = 'Spotify didn’t load. Check your connection or ad blocker, then try again.'; });
  return loading;
}
function step(d) {
  at = (at + d + order.length) % order.length; ended = false; paint();
  if (ctl) { wantPlay = true; ctl.loadUri('spotify:track:' + cur().id); setTimeout(() => { if (wantPlay) ctl.play(); }, 900); }
}
// on: from a click it starts playing; arriving on a new page with the radio on, it waits for a tap (browsers won't autoplay)
async function on(fromClick) {
  build(); requestAnimationFrame(() => box.classList.add('up'));
  const b = btn(); if (b) b.setAttribute('aria-pressed', 'true');
  try { L = await loadList(); } catch (_) { box.querySelector('.t').textContent = 'The playlist didn’t load'; return; }
  if (!order.length) { if (saved && saved.order && saved.order.length === L.length) { order = saved.order; at = saved.at || 0; } else shuffle(); }
  paint(); if (fromClick) wantPlay = true; else box.querySelector('.state').textContent = 'tap play';
  spotify();
}
function off() {
  if (ctl) { try { ctl.pause(); } catch (_) {} }
  if (box) box.classList.remove('up'); const b = btn(); if (b) b.setAttribute('aria-pressed', 'false');
  save(false);
}
window.gRadio = { toggle: () => (box && box.classList.contains('up') ? off() : on(true)) };
if (saved && saved.on) on(false);
})();
