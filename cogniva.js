/* Cogniva's three modes, on the robot's own chest screen.
   A beat in cases.js with widget: 'cogniva-modes' gets this. Pick a mode, then answer the robot the way a resident would. */
(() => {
const css = `
.cg { --sky: #e8f3f8; --navy: #1e2b5c; --yes: #8ee08a; --no: #e7e9ef; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: clamp(24px, 4vw, 60px); align-items: center; margin-top: 34px;
  padding: clamp(18px, 3vw, 40px); border-radius: 26px; background: radial-gradient(80% 90% at 30% 50%, #55565a, #3b3c40 75%); box-shadow: 0 40px 90px -50px #000; }
.cg-bot { position: relative; justify-self: center; width: min(100%, 360px); animation: cgFloat 4s ease-in-out infinite; }
.cg-bot img { display: block; width: 100%; height: auto; filter: drop-shadow(0 30px 30px rgba(0, 0, 0, .35)); }
@keyframes cgFloat { 50% { transform: translateY(-8px); } }
/* the chest screen glows with whichever mode is on */
.cg-chest { position: absolute; left: 33.6%; top: 27.6%; width: 35%; height: 14.6%; border-radius: 4px; background: var(--sky); display: grid; place-items: center; box-shadow: 0 0 0 2px #fff, 0 0 22px var(--glow, #7fd4f5); transition: box-shadow .4s; overflow: hidden; }
.cg-chest svg { width: 34%; height: auto; color: var(--navy); }
.cg-eyes { position: absolute; left: 39.5%; top: 9.2%; width: 23%; height: 4.5%; display: flex; justify-content: space-between; pointer-events: none; }
.cg-eyes i { width: 22%; height: 100%; border-radius: 40%; background: #3fe0ff; box-shadow: 0 0 10px #3fe0ff; animation: cgBlink 5s infinite; }
@keyframes cgBlink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
.cg-side { display: grid; gap: 18px; }
.cg-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.cg-tabs button { font: inherit; font-size: 14.5px; font-weight: 700; padding: 9px 15px; border-radius: 999px; border: 0; cursor: pointer; color: #eef3f6; background: rgba(255, 255, 255, .1); transition: background .25s, color .25s; }
.cg-tabs button:hover { background: rgba(255, 255, 255, .18); }
.cg-tabs button[aria-selected="true"] { background: var(--sky); color: var(--navy); }
.cg-what { color: #d9dde2; font-size: 16px; margin: 0; max-width: 46ch; min-height: 3em; }
/* the screen, as designed in Figma: a pale sky tablet with a status bar, a white card, Quicksand type and big pill buttons */
.cg-screen { position: relative; border-radius: 18px; background: #e6f2f7; padding: 30px 14px 14px; box-shadow: 0 30px 60px -30px rgba(0, 0, 0, .6); font-family: Quicksand, "Segoe UI", system-ui, sans-serif; color: #2a3a45; }
.cg-screen::before { content: "07:00"; position: absolute; left: 14px; top: 8px; font: 600 12px/1 Poppins, system-ui, sans-serif; color: #2a3a45; }
.cg-screen::after { content: ""; position: absolute; right: 16px; top: 10px; width: 18px; height: 9px; border-radius: 2px; background: #2fbf5b; box-shadow: 0 0 0 1.5px #e6f2f7, 0 0 0 2.5px #2a3a45; }
.cg-card { background: #fff; border-radius: 14px; min-height: 300px; padding: clamp(18px, 2.4vw, 30px); display: grid; align-content: center; justify-items: center; text-align: center; gap: 10px; }
.cg-card .lbl { font: 500 14px/1 Poppins, system-ui, sans-serif; padding: 9px 26px; border-radius: 999px; background: #e8f3f8; box-shadow: 0 2px 3px rgba(0, 0, 0, .25); }
.cg-card .lbl.plain { background: none; box-shadow: none; }
.cg-card h4 { margin: 0; font-size: clamp(18px, 1.6vw, 23px); line-height: 1.25; font-weight: 600; max-width: 32ch; text-wrap: balance; }
.cg-card p { margin: 0; font-size: clamp(15px, 1.2vw, 17px); font-weight: 600; }
.cg-card .row { display: grid; gap: 10px; justify-items: center; margin-top: 10px; }
.cg-card button { font: 500 18px/1 Poppins, system-ui, sans-serif; min-width: 160px; height: 50px; padding: 0 26px; border-radius: 999px; border: 0; cursor: pointer; color: #111; box-shadow: 0 3px 3px rgba(0, 0, 0, .25); transition: transform .2s, filter .2s; }
.cg-card button:hover { transform: translateY(-2px); filter: brightness(1.04); }
.cg-card .yes { background: #66f5a2; font-size: 30px; font-weight: 600; min-width: 190px; height: 60px; }
.cg-card .no { background: #d9d9d9; }
.cg-card .pause { background: #f2a3a3; font-size: 26px; min-width: 240px; }
.cg-card .em { font-size: 40px; line-height: 1.1; }
.cg-card .note { font-size: 34px; color: #2f9a5e; line-height: 1; }
.cg-card .faces { display: flex; gap: 2px; padding: 0 60px; background: linear-gradient(90deg, transparent, #eef0f2, transparent); }
.cg-card .faces span { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font: 500 16px/1 Poppins, system-ui, sans-serif; color: #fff; }
.cg-card .disc { width: 44px; height: 44px; border-radius: 50%; background: #2a3a45; display: grid; place-items: center; }
.cg-eq { display: flex; gap: 5px; align-items: center; height: 34px; }
.cg-eq i { width: 6px; border-radius: 3px; background: #2a3a45; animation: cgEq .9s ease-in-out infinite; }
.cg-eq.mini { height: 18px; gap: 3px; } .cg-eq.mini i { width: 4px; background: #fff; }
.cg-eq.off i { animation-play-state: paused; }
.cg-bar { width: min(260px, 80%); height: 2px; background: #2f9a5e; position: relative; }
.cg-bar::after { content: ""; position: absolute; left: 45%; top: -3px; width: 8px; height: 8px; border-radius: 50%; background: #2f9a5e; }
@keyframes cgEq { 0%, 100% { height: 30%; } 50% { height: 100%; } }
.cg-card.in > * { animation: cgIn .45s cubic-bezier(.2, .9, .3, 1) both; }
.cg-card.in > *:nth-child(2) { animation-delay: .05s; } .cg-card.in > *:nth-child(3) { animation-delay: .1s; } .cg-card.in > *:nth-child(4) { animation-delay: .15s; }
@keyframes cgIn { from { opacity: 0; transform: translateY(10px); } }
.cg-reset { justify-self: start; font: 700 12px/1 "Silkscreen", monospace; background: none; border: 0; color: #c5ccd3; cursor: pointer; padding: 4px 0; text-decoration: underline; text-underline-offset: 4px; }
@media (max-width: 860px) { .cg { grid-template-columns: 1fr; } .cg-bot { width: min(62%, 260px); } }
@media (prefers-reduced-motion: reduce) { .cg-bot, .cg-eyes i, .cg-eq i { animation: none; } .cg-card.in > * { animation: none; } }
`;
const fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&family=Poppins:wght@500;600&display=swap'; document.head.appendChild(fl);
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

const ICON = {
  life: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
  bridge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="9" r="3"/><circle cx="17" cy="9" r="3"/><path d="M2 20c.6-3 2.6-5 5-5s4.4 2 5 5c.6-3 2.6-5 5-5s4.4 2 5 5"/></svg>',
  circle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="18.5" cy="14" r="1.6" fill="currentColor"/><circle cx="5.5" cy="14" r="1.6" fill="currentColor"/></svg>',
};
const eq = (on = true) => `<div class="cg-eq${on ? '' : ' off'}" aria-hidden="true">${[...Array(9)].map((_, i) => `<i style="animation-delay:${-(i * .13).toFixed(2)}s"></i>`).join('')}</div>`;
// every mode is a tiny script: a screen, and where each button leads
const MODES = {
  life: { n: 'Life Link', glow: '#66f5a2', what: 'One-on-one. It remembers what a resident loves, from their interests, memories and routines, and brings it back to them.',
    start: 'ask',
    s: {
      ask: { lbl: 'Good morning, Maria', h: 'You told me you used to dance at the Savoy', p: 'Would you like some 1950s Jazz?', b: [['yes', 'YES!', 'play'], ['no', 'Maybe Later', 'later']] },
      play: { h: 'Playing 1950s Jazz Now', p: 'Get your dancing feet on!', disc: 1, b: [['no', 'Start over', 'ask']] },
      later: { h: 'No problem at all', p: 'I\'ll be nearby if you change your mind', em: '😁', b: [['no', 'Start over', 'ask']] },
    } },
  bridge: { n: 'Bridge Mode', glow: '#7fd4f5', what: 'Matchmaking for friendship. It notices two residents share something, and offers to introduce them.',
    start: 'ask',
    s: {
      ask: { lbl: 'Connection Found', faces: ['J', 'G'], h: 'You and George both love dancing to 1950s Jazz', p: 'Would you like to share a dance with him?', b: [['yes', 'YES!', 'play'], ['no', 'Maybe Later', 'later']] },
      play: { h: 'Playing 1950s Jazz Now', p: 'Get your dancing feet on!', disc: 1, b: [['no', 'Start over', 'ask']] },
      later: { h: 'No problem at all', p: 'I\'ll be nearby if you change your mind', em: '😁', b: [['no', 'Start over', 'ask']] },
    } },
  circle: { n: 'Circle Connection', glow: '#f2c46b', what: 'Shared listening and group sessions the robot leads itself, for the residents who love the same things.',
    start: 'ask',
    s: {
      ask: { lbl: 'Connection Found', plain: 1, note: 1, h: 'Maria, you and Max both listen to Glenn Miller', p: 'Would you like to listen together?', b: [['yes', 'YES!', 'play'], ['no', 'Maybe Later', 'later']] },
      play: { note: 1, h: 'Now Playing', p: 'Glenn Miller – Moonlight Serenade', eq: 1, b: [['pause', 'Pause', 'paused']] },
      paused: { note: 1, h: 'Paused', p: 'Glenn Miller – Moonlight Serenade', eq: 0, b: [['yes', 'Play', 'play']] },
      later: { h: 'No problem. I\'ll check again later.', p: 'Have a great day!', em: '☺️', b: [['no', 'Start over', 'ask']] },
    } },
};
const FACE = ['#a33b3b', '#3fa86b'];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function modes(el) {
  el.innerHTML = `<div class="cg">
    <div class="cg-bot"><img src="images/covers/cogniva-robot.png" alt="The Cogniva robot" width="742" height="857"><div class="cg-chest" aria-hidden="true"></div></div>
    <div class="cg-side">
      <div class="cg-tabs" role="tablist" aria-label="Cogniva's modes">${Object.entries(MODES).map(([k, m]) => `<button type="button" role="tab" data-m="${k}">${m.n}</button>`).join('')}</div>
      <p class="cg-what"></p>
      <div class="cg-screen" role="region" aria-live="polite" aria-label="The robot's screen"></div>
    </div></div>`;
  const root = el.querySelector('.cg'), chest = el.querySelector('.cg-chest'), screen = el.querySelector('.cg-screen'), what = el.querySelector('.cg-what');
  let mode = 'life';
  const show = id => {
    const m = MODES[mode], s = m.s[id];
    screen.innerHTML = `<div class="cg-card">${s.lbl ? `<span class="lbl${s.plain ? ' plain' : ''}">${esc(s.lbl)}</span>` : ''}${s.faces ? `<div class="faces" aria-hidden="true">${s.faces.map((f, i) => `<span style="background:${FACE[i]}">${f}</span>`).join('')}</div>` : ''}${s.note ? '<span class="note" aria-hidden="true">♫</span>' : ''}
      <h4>${esc(s.h)}</h4>${s.p ? `<p>${esc(s.p)}</p>` : ''}${s.eq !== undefined ? eq(s.eq) + '<div class="cg-bar" aria-hidden="true"></div>' : ''}${s.disc ? `<span class="disc" aria-hidden="true">${eq(1).replace('cg-eq', 'cg-eq mini')}</span>` : ''}${s.em ? `<span class="em" aria-hidden="true">${s.em}</span>` : ''}
      <div class="row">${s.b.map(([c, t, to]) => `<button type="button" class="${c}" data-to="${to}">${esc(t)}</button>`).join('')}</div></div>`;
    screen.firstChild.classList.add('in');
  };
  const pick = k => {
    mode = k; const m = MODES[k];
    el.querySelectorAll('.cg-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.m === k));
    chest.innerHTML = ICON[k]; root.style.setProperty('--glow', m.glow); what.textContent = m.what; show(m.start);
  };
  el.querySelector('.cg-tabs').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) pick(b.dataset.m); });
  screen.addEventListener('click', e => { const b = e.target.closest('[data-to]'); if (b) show(b.dataset.to); });
  pick('life');
}
window.WIDGETS = Object.assign(window.WIDGETS || {}, { 'cogniva-modes': modes });
})();
