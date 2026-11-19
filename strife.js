/* Interactive pieces for Strife of the Sovereigns.
   A beat in cases.js with widget: 'strife-board' | 'strife-hand' | 'strife-reign' gets one of these. */
(() => {
const css = `
.sx { --gold: #e0a64a; --parch: #f6f1e7; --ink2: #1d2a4a; position: relative; }
.sx-serif { font-family: "EB Garamond", "Cormorant Garamond", Garamond, Georgia, serif; }

/* 1. the board: four kingdoms fly in and lock into a diamond. Click one to conquer it */
.sx-board { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 40px; align-items: center; margin-top: 34px; }
.sx-stage { position: relative; aspect-ratio: 1; width: 100%; max-width: 640px; justify-self: center; display: grid; place-items: center; }
.sx-stage::before { content: ""; position: absolute; inset: 8%; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 120, 40, calc(var(--p, 0) * .35)), transparent 70%); filter: blur(30px); transition: background .4s; }
.sx-dia { position: relative; width: 68%; aspect-ratio: 1; transform: rotate(calc(var(--p, 0) * 45deg)) scale(calc(.85 + var(--p, 0) * .15)); }
.sx-k { position: absolute; width: 50%; height: 50%; border: 0; padding: 0; cursor: pointer; background-image: var(--img); background-size: 200% 200%; background-repeat: no-repeat;
  transform: translate(calc(var(--dx) * var(--gap) * 1%), calc(var(--dy) * var(--gap) * 1%)); transition: transform .9s cubic-bezier(.2, .9, .2, 1), filter .4s, box-shadow .4s;
  box-shadow: 0 0 0 1.5px rgba(224, 166, 74, .7), 0 20px 50px -20px rgba(0, 0, 0, .9); --gap: calc((1 - var(--p, 0)) * 34 + var(--out, 0)); }
.sx-k:nth-child(1) { left: 0; top: 0; background-position: 0 0; --dx: -1; --dy: -1; border-radius: 10px 0 0 0; }
.sx-k:nth-child(2) { right: 0; top: 0; background-position: 100% 0; --dx: 1; --dy: -1; border-radius: 0 10px 0 0; }
.sx-k:nth-child(3) { left: 0; bottom: 0; background-position: 0 100%; --dx: -1; --dy: 1; border-radius: 0 0 0 10px; }
.sx-k:nth-child(4) { right: 0; bottom: 0; background-position: 100% 100%; --dx: 1; --dy: 1; border-radius: 0 0 10px 0; }
.sx-k:hover, .sx-k:focus-visible { filter: brightness(1.18) saturate(1.1); outline: none; z-index: 2; }
.sx-k.out { --out: 30; filter: grayscale(.85) brightness(.6); z-index: 1; }
.sx-k.taker { box-shadow: 0 0 0 3px var(--gold), 0 0 50px rgba(224, 166, 74, .55); }
.sx-crater { position: absolute; left: 50%; top: 50%; width: 15%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; pointer-events: none; z-index: 3;
  background: radial-gradient(circle, #ffd27a, #ff6a1f 40%, rgba(255, 60, 0, 0) 70%); opacity: calc(var(--p, 0) * var(--p, 0)); animation: sxPulse 2.6s ease-in-out infinite; mix-blend-mode: screen; }
@keyframes sxPulse { 50% { transform: translate(-50%, -50%) scale(1.35); } }
.sx-info { display: grid; gap: 14px; align-content: center; min-height: 260px; }
.sx-info small { font: 700 11px/1 "Silkscreen", monospace; color: var(--gold); letter-spacing: .06em; }
.sx-info h3 { font-size: clamp(30px, 3vw, 46px); line-height: 1; font-weight: 900; font-stretch: 80%; letter-spacing: -.03em; margin: 0; }
.sx-info p { margin: 0; color: var(--soft); font-size: 17px; line-height: 1.5; max-width: 38ch; }
.sx-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.sx-chips button { font: inherit; font-size: 14px; padding: 7px 13px; border-radius: 999px; border: 1px solid rgba(224, 166, 74, .4); background: transparent; color: var(--ink); cursor: pointer; transition: background .25s, color .25s; }
.sx-chips button:hover, .sx-chips button[aria-pressed="true"] { background: var(--gold); color: #120c04; }
.sx-reset { justify-self: start; font: 700 12px/1 "Silkscreen", monospace; background: none; border: 0; color: var(--soft); cursor: pointer; padding: 6px 0; text-decoration: underline; text-underline-offset: 4px; }

/* 2. the hand: a fan of face-down cards. Hover lifts, click turns */
.sx-hand { margin-top: 30px; }
.sx-fan { position: relative; height: clamp(300px, 34vw, 470px); margin-bottom: clamp(40px, 5vw, 80px); }
.sx-card { --w: clamp(120px, 15vw, 210px); position: absolute; left: 50%; bottom: 0; width: var(--w); aspect-ratio: 472 / 672; margin-left: calc(var(--w) / -2); border: 0; padding: 0; background: none; cursor: pointer;
  transform-origin: 50% 160%; transform: rotate(var(--r)) translateY(var(--y, 0)); transition: transform .6s cubic-bezier(.2, .9, .25, 1.15); z-index: var(--z); }
.sx-card .in { position: absolute; inset: 0; }
.sx-card img { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 9%/6.5%; box-shadow: 0 24px 50px -18px rgba(0, 0, 0, .85); user-select: none; -webkit-user-drag: none; }
.sx-card .front { opacity: 0; }
.sx-card.up .back { opacity: 0; }
.sx-card.up .front { opacity: 1; }
.sx-card.flip .in { animation: sxFlip .5s cubic-bezier(.4, 0, .2, 1); }
@keyframes sxFlip { 50% { transform: scaleX(0) scaleY(1.04); } }
.sx-card:hover, .sx-card:focus-visible { --y: -34px; outline: none; }
.sx-card.up { --y: -70px; z-index: 50; }
.sx-card.dealt { transition-duration: .5s; }
.sx-bar { display: flex; flex-wrap: wrap; gap: 12px 22px; align-items: center; justify-content: center; margin-top: 28px; color: var(--soft); font-size: 15px; }
.sx-btn { font: inherit; font-weight: 700; font-size: 15px; height: 44px; padding: 0 20px; border-radius: 999px; border: 0; cursor: pointer; background: var(--gold); color: #140d03; transition: transform .25s, filter .25s; }
.sx-btn:hover { transform: translateY(-1px); filter: brightness(1.08); }
.sx-btn.ghost { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px rgba(236, 228, 208, .3); }
.sx-btn:disabled { opacity: .35; cursor: default; transform: none; }

/* 3. reign: one kingdom, eight turns, the real cards. Keep all three tokens off zero */
.sx-reign { margin-top: 30px; border-radius: 22px; padding: clamp(20px, 3vw, 40px); background: radial-gradient(120% 120% at 0% 0%, #1d1710, #0d0b08 60%); box-shadow: inset 0 0 0 1px rgba(224, 166, 74, .28), 0 40px 90px -40px rgba(0, 0, 0, .9); overflow: hidden; }
.sx-hud { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; flex-wrap: wrap; margin-bottom: 22px; }
.sx-hud b { font: 700 12px/1 "Silkscreen", monospace; color: var(--gold); letter-spacing: .06em; }
.sx-hud .crown { font-size: 15px; color: var(--soft); }
.sx-turns { display: flex; gap: 6px; }
.sx-turns i { width: 22px; height: 6px; border-radius: 3px; background: rgba(236, 228, 208, .14); transition: background .4s; }
.sx-turns i.done { background: var(--gold); }
.sx-tokens { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.sx-tok { position: relative; padding: 16px 16px 14px; border-radius: 14px; background: rgba(255, 255, 255, .03); box-shadow: inset 0 0 0 1px rgba(236, 228, 208, .1); transition: box-shadow .4s, background .4s; }
.sx-tok.crisis { background: rgba(220, 50, 40, .12); box-shadow: inset 0 0 0 1.5px #e0473a; animation: sxShake .5s; }
@keyframes sxShake { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.sx-tok .hd { display: flex; justify-content: space-between; align-items: baseline; }
.sx-tok .nm { font-size: 14px; color: var(--soft); }
.sx-tok .n { font-size: 40px; font-weight: 900; font-stretch: 80%; line-height: 1; }
.sx-tok .row { display: grid; grid-template-columns: repeat(12, 1fr); gap: 3px; margin-top: 12px; }
.sx-tok .row span { aspect-ratio: 1; opacity: .13; transition: opacity .35s, transform .35s; }
.sx-tok .row span.on { opacity: 1; }
.sx-tok.g .row span { border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffe680, #e2a90f 70%); }
.sx-tok.p .row span { background: #b9a58c; clip-path: polygon(50% 8%, 100% 92%, 0 92%); }
.sx-tok.d .row span { border-radius: 2px; background: linear-gradient(#c8ccd1, #8b9199); }
.sx-tok .flag { position: absolute; top: -10px; right: 12px; font: 700 10px/1 "Silkscreen", monospace; background: #e0473a; color: #fff; padding: 5px 7px; border-radius: 4px; display: none; }
.sx-tok.crisis .flag { display: block; }
.sx-delta { position: absolute; right: 16px; top: 40px; font-weight: 900; font-size: 22px; pointer-events: none; animation: sxFloat 1.3s ease-out forwards; }
.sx-delta.plus { color: #7fe08a; } .sx-delta.minus { color: #ff6b5e; }
@keyframes sxFloat { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-34px); } }
.sx-table { display: grid; grid-template-columns: minmax(0, 300px) minmax(0, 1fr); gap: clamp(20px, 3vw, 44px); align-items: center; margin-top: 26px; }
.sx-pc { position: relative; aspect-ratio: 5 / 7; border-radius: 16px; background: var(--parch); color: var(--ink2); padding: 9% 9% 8%; display: grid; grid-template-rows: auto auto 1fr auto auto; text-align: center; box-shadow: inset 0 0 0 5px var(--parch), inset 0 0 0 8px #d7a548, 0 30px 60px -24px rgba(0, 0, 0, .9); }
.sx-pc.enter { animation: sxDeal .7s cubic-bezier(.2, .9, .25, 1.2); }
@keyframes sxDeal { from { transform: translate(60px, -40px) rotate(14deg) scale(.8); opacity: 0; } }
.sx-pc .ty { font: 700 11px/1 system-ui, sans-serif; letter-spacing: .18em; color: #b6862a; }
.sx-pc .tt { font-size: clamp(22px, 2.2vw, 30px); font-weight: 700; line-height: 1.05; margin-top: 10px; }
.sx-pc .sym { display: grid; place-items: center; margin: 14px 0; border-radius: 6px; background: #ece5d8; box-shadow: inset 0 0 0 1.5px var(--ink2); font-size: clamp(54px, 6vw, 86px); font-weight: 700; line-height: 1; color: var(--ink2); }
.sx-pc .fl { font-style: italic; font-size: 15px; }
.sx-pc .fx { font-size: 15px; margin-top: 10px; padding-top: 10px; border-top: 1.5px solid #d7a548; }
.sx-side { display: grid; gap: 16px; align-content: start; }
.sx-side h4 { margin: 0; font-size: clamp(22px, 2vw, 30px); font-weight: 800; font-stretch: 85%; letter-spacing: -.02em; line-height: 1.1; }
.sx-side p { margin: 0; color: var(--soft); line-height: 1.5; }
.sx-opts { display: flex; flex-wrap: wrap; gap: 10px; }
.sx-log { list-style: none; margin: 4px 0 0; padding: 0; display: grid; gap: 6px; font-size: 14px; color: var(--soft); }
.sx-log li::before { content: "◆ "; color: var(--gold); font-size: 10px; }
.sx-end { text-align: center; padding: 30px 0 10px; }
.sx-end h4 { font-size: clamp(30px, 4vw, 56px); }

@media (max-width: 860px) {
  .sx-board, .sx-table { grid-template-columns: 1fr; }
  .sx-info { min-height: 0; }
  .sx-tokens { gap: 8px; } .sx-tok { padding: 12px 10px; } .sx-tok .hd { flex-direction: column-reverse; align-items: flex-start; gap: 4px; } .sx-tok .nm { font-size: 12px; } .sx-tok .n { font-size: 30px; } .sx-tok .row { grid-template-columns: repeat(6, 1fr); }
  .sx-table .sx-pc { max-width: 210px; } .sx-hud { margin-bottom: 14px; } .sx-opts .sx-btn { flex: 1 1 auto; }
  .sx-pc { max-width: 260px; justify-self: center; width: 100%; }
}
@media (prefers-reduced-motion: reduce) { .sx * { animation: none !important; transition-duration: .01s !important; } }
`;
const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const I = 'images/strife/';

/* ── 1. the board ── */
const KINGDOMS = [
  { n: 'The Cyborgs', r: 'Eastern cities', t: 'Cyberpunk neon and steel. Circuits for streets, servers for towers.' },
  { n: 'The Humans', r: 'Western crowns', t: 'Classic medieval. Stone castles, walled towns and patchwork farms.' },
  { n: 'The Dwarves', r: 'Southern forges', t: 'Steampunk. They stoke their forges with steam and brass.' },
  { n: 'The Elves', r: 'Frozen North', t: 'An Iceland of their own. They wait behind walls of ice.' },
];
function board(el) {
  el.innerHTML = `<div class="sx sx-board">
    <div class="sx-stage"><div class="sx-dia">${KINGDOMS.map((k, i) => `<button type="button" class="sx-k" style="--img:url('${I}board-square.jpg')" aria-label="${esc(k.n)}" data-i="${i}"></button>`).join('')}<div class="sx-crater"></div></div></div>
    <div class="sx-info" aria-live="polite">
      <small>FOUR KINGDOMS, ONE BOARD</small>
      <h3>Scroll to build the realm.</h3>
      <p>The board is four kingdom boards that lock into a diamond around a burning crater. Point at one to meet it. Click one to conquer it.</p>
    </div></div>`;
  const stage = el.querySelector('.sx-stage'), info = el.querySelector('.sx-info'), ks = [...el.querySelectorAll('.sx-k')];
  let p = still ? 1 : 0, built = still;
  const tick = () => {
    const r = stage.getBoundingClientRect(), vh = innerHeight;
    const t = Math.min(1, Math.max(0, (vh - r.top) / (vh * .55 + r.height * .5)));
    p = still ? 1 : 1 - Math.pow(1 - t, 3);
    stage.style.setProperty('--p', p.toFixed(3));
    if (p > .97 && !built) { built = true; idle(); }
  };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
  const fallen = new Set();
  const idle = () => {
    if (fallen.size) return;
    info.innerHTML = `<small>THE REALM IS WHOLE</small><h3>Four kingdoms. One crown.</h3><p>Every kingdom starts equal: 6 Gold, 6 Population, 6 Defence. Point at a kingdom to meet it, then click it to see what conquest looks like.</p>`;
  };
  const meet = i => {
    if (fallen.size) return;
    const k = KINGDOMS[i];
    info.innerHTML = `<small>${esc(k.r.toUpperCase())}</small><h3>${esc(k.n)}</h3><p>${esc(k.t)}</p>`;
  };
  ks.forEach((b, i) => {
    b.addEventListener('pointerenter', () => built && meet(i));
    b.addEventListener('focus', () => built && meet(i));
    b.addEventListener('pointerleave', () => built && idle());
    b.addEventListener('click', () => {
      if (!built) return;
      if (fallen.has(i)) { fallen.delete(i); b.classList.remove('out'); } else { fallen.add(i); b.classList.add('out'); }
      ks.forEach(x => x.classList.remove('taker'));
      if (!fallen.size) return idle();
      const alive = ks.map((_, j) => j).filter(j => !fallen.has(j));
      if (alive.length === 1) {
        ks[alive[0]].classList.add('taker');
        info.innerHTML = `<small>LAST RULER STANDING</small><h3>${esc(KINGDOMS[alive[0]].n)} win.</h3><p>Only one sovereign still wears a crown. That is the whole game: survive, or conquer.</p><button type="button" class="sx-reset">Rebuild the realm</button>`;
      } else {
        const k = KINGDOMS[i];
        info.innerHTML = fallen.has(i)
          ? `<small>A KINGDOM FALLS</small><h3>${esc(k.n)} have fallen.</h3><p>Their board detaches from the diamond and joins the conqueror's, tokens and all. A bigger empire earns more each turn, but it is easier to ambush, and it loses one kingdom at a time.</p><button type="button" class="sx-reset">Rebuild the realm</button>`
          : `<small>RECLAIMED</small><h3>${esc(k.n)} rise again.</h3><p>${fallen.size} kingdom${fallen.size > 1 ? 's' : ''} still off the board.</p><button type="button" class="sx-reset">Rebuild the realm</button>`;
      }
      info.querySelector('.sx-reset').addEventListener('click', () => { fallen.clear(); ks.forEach(x => x.classList.remove('out', 'taker')); idle(); });
    });
  });
}

/* ── 2. the hand ── */
const HAND = [
  ['card-ambush', 'card-back', 'Ambush', 'An action. The only way to take a kingdom.'],
  ['card-dragon', 'card-back-event', 'Dragon Attack', 'An event. It happens the moment you draw it.'],
  ['card-wedding', 'card-back-situation', 'A Royal Wedding', 'A situation. Two paths, and you pick one.'],
  ['card-shield', 'card-back', 'Shield', 'An action you can play on anyone\'s turn.'],
  ['card-treasure', 'card-back-event', 'Treasure', 'An event. Not all of them hurt.'],
  ['card-caravan', 'card-back-situation', 'The Trade Caravan', 'A situation. The only card that moves the merchant.'],
];
function hand(el) {
  el.innerHTML = `<div class="sx sx-hand"><div class="sx-fan"></div>
    <div class="sx-bar"><span class="sx-say" aria-live="polite">Six cards, face down. Click one to turn it over.</span><button type="button" class="sx-btn ghost sx-deal">Shuffle and deal again</button></div></div>`;
  const fan = el.querySelector('.sx-fan'), say = el.querySelector('.sx-say');
  let order = HAND.map((_, i) => i);
  const lay = () => {
    const n = order.length, spread = innerWidth < 700 ? 9 : 11;
    fan.innerHTML = order.map((ci, k) => { const c = HAND[ci]; const r = (k - (n - 1) / 2) * spread;
      return `<button type="button" class="sx-card" style="--r:${r}deg;--z:${k + 1}" aria-label="Turn over a card"><span class="in"><img class="back" src="${I}${c[1]}.png" alt="" draggable="false" /><img class="front" src="${I}${c[0]}.png" alt="${esc(c[2])}" draggable="false" /></span></button>`; }).join('');
    [...fan.children].forEach((b, k) => b.addEventListener('click', () => {
      const c = HAND[order[k]], up = !b.classList.contains('up');
      b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip');
      setTimeout(() => b.classList.toggle('up', up), still ? 0 : 250);
      b.setAttribute('aria-label', up ? c[2] : 'Turn over a card');
      const n = fan.querySelectorAll('.up').length + (up ? 1 : -1);
      say.textContent = up ? `${c[2]}: ${c[3]}` : n ? `${n} of 6 turned.` : 'Six cards, face down. Click one to turn it over.';
    }));
  };
  lay();
  el.querySelector('.sx-deal').addEventListener('click', () => {
    [...fan.children].forEach(b => { b.classList.remove('up'); b.style.setProperty('--r', '0deg'); b.style.setProperty('--y', '0px'); });
    setTimeout(() => { for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } lay(); say.textContent = 'Shuffled. Click one to turn it over.'; }, still ? 0 : 450);
  });
}

/* ── 3. reign: a solo turn loop with the real numbers from the rulebook ── */
const EVENTS = [
  ['Dragon Attack', 'Explorers led a dragon home.', '🐉', { p: -3, d: -2 }, 1],
  ['Flood', 'Floodwater ruins crops and rusts armour.', '🌊', { p: -1, d: -2 }, 2],
  ['Famine', 'Blight spreads through the harvest.', '🥀', { p: -3 }, 2],
  ['Unrest', 'Grumbling turns to shouting in the streets.', '📣', { p: -2 }, 2],
  ['Treasure', 'Your explorers return laden with riches.', '💰', { g: 3, d: 1 }, 2],
  ['Good Harvest', 'The fields overflow.', '🌾', { p: 2, g: 1 }, 2],
  ['Volunteers', 'Young men and women flock to your banners.', '🛡️', { d: 2 }, 2],
];
const SITS = [
  ["The People's Petition", 'Your citizens demand lower taxes.', '📜', [['Lower taxes', { p: 2, g: -2 }], ['Ignore them', { g: 2, p: -1 }]]],
  ['Bountiful Season', 'The harvest comes in early.', '🍎', [['Sell the surplus', { g: 3 }], ['Feed your people', { p: 3 }]]],
  ['The Wandering Smith', 'A master smith seeks work.', '⚒️', [['Hire him', { g: -2, d: 2 }], ['Let him open a workshop', { g: 2 }]]],
  ['A Royal Wedding', 'A noble house offers a match.', '💍', [['Hold a grand feast', { g: -2, p: 3 }], ['Keep it modest', { p: 1, g: 1 }]]],
  ['Militia Drills', 'Your captains want more recruits.', '⚔️', [['Train soldiers', { d: 2, p: -1 }], ['Send them to the farms', { p: 2, d: -1 }]]],
  ['Fortify the Border', 'Raiders have been seen near your lands.', '🏰', [['Build walls', { g: -3, d: 3 }], ['Ignore the rumours', { g: 1 }]]],
  ['Refugees at the Gate', 'Families flee a war in distant lands.', '🏕️', [['Take them in', { p: 3, g: -1 }], ['Put them to work in the mines', { g: 2 }]]],
];
const RIVALS = [
  ['Assassin', 'A rival sends a blade in the night.', '🗡️', { d: -2 }],
  ['Thief', 'A cutpurse slips into your treasury.', '🪙', { g: -2 }],
];
const NAMES = { g: 'Gold', p: 'Population', d: 'Defence' };
const fx = e => Object.entries(e).map(([k, v], i) => `${v > 0 ? (i ? 'gain' : 'Gain') : (i ? 'lose' : 'Lose')} ${Math.abs(v)} ${NAMES[k]}`).join(', ') + '.';
function reign(el) {
  el.innerHTML = `<div class="sx sx-reign sx-root"></div>`;
  const root = el.querySelector('.sx-root'), TURNS = 8;
  let S;
  const deck = () => {
    const d = [];
    EVENTS.forEach(e => { for (let i = 0; i < e[4]; i++) d.push({ k: 'EVENT', c: e }); });
    SITS.forEach(s => { for (let i = 0; i < 2; i++) d.push({ k: 'SITUATION', c: s }); });
    RIVALS.forEach(r => { for (let i = 0; i < 2; i++) d.push({ k: 'RIVAL ACTION', c: r }); });
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  };
  const start = () => { S = { g: 6, p: 6, d: 6, turn: 1, phase: 'income', crisis: {}, log: [], deck: deck(), card: null, over: null }; render(); };
  const tokHTML = k => `<div class="sx-tok ${k}${S.crisis[k] != null ? ' crisis' : ''}" data-k="${k}"><span class="flag">CRISIS</span><div class="hd"><span class="nm">${NAMES[k]}</span><span class="n">${S[k]}</span></div><div class="row">${Array.from({ length: 12 }, (_, i) => `<span class="${i < S[k] ? 'on' : ''}"></span>`).join('')}</div></div>`;
  const cardHTML = (c, k, enter) => `<div class="sx-pc sx-serif${enter ? ' enter' : ''}"><span class="ty">${k}</span><span class="tt">${esc(c[0])}</span><span class="sym sx-serif" aria-hidden="true">${esc(c[0].replace(/^(The|A) /, '')[0])}</span><span class="fl">${esc(c[1])}</span><span class="fx">${k === 'SITUATION' ? c[3].map(o => `${esc(o[0])}: ${fx(o[1]).toLowerCase()}`).join('<br>') : fx(c[3])}</span></div>`;
  const backHTML = () => `<div class="sx-pc" style="padding:0;background:url('${I}card-back.png') center/cover;box-shadow:0 30px 60px -24px rgba(0,0,0,.9)"></div>`;
  function render(enter) {
    const s = S;
    let side = '';
    if (s.over) {
      root.innerHTML = `${hud()}<div class="sx-tokens">${['g', 'p', 'd'].map(tokHTML).join('')}</div>
        <div class="sx-end sx-side"><small style="font:700 12px/1 Silkscreen,monospace;color:var(--gold)">${s.over === 'win' ? 'EIGHT TURNS SURVIVED' : 'YOUR KINGDOM COLLAPSED'}</small>
        <h4>${s.over === 'win' ? 'You still wear the crown.' : 'The crown falls.'}</h4>
        <p style="max-width:52ch;margin:0 auto">${s.over === 'win' ? 'Every turn you traded one token for another and hoped the deck was kind. That tension is the whole design.' : esc(s.why) + ' In the full game, a rival now rolls to claim your land.'}</p>
        <div class="sx-opts" style="justify-content:center;margin-top:8px"><button type="button" class="sx-btn sx-again">Rule again</button></div></div>`;
      root.querySelector('.sx-again').addEventListener('click', start);
      return;
    }
    if (s.phase === 'income') side = `<h4>Turn ${s.turn}. Collect your income.</h4><p>Pick one. Taxes fill the treasury, but your people won't thank you.</p>
      <div class="sx-opts"><button type="button" class="sx-btn" data-inc="g">+1 Gold</button><button type="button" class="sx-btn" data-inc="p">+1 Population</button><button type="button" class="sx-btn" data-inc="d">+1 Defence</button><button type="button" class="sx-btn ghost" data-inc="tax">Raise taxes: +2 Gold, −1 Population</button></div>`;
    else if (s.phase === 'choose') side = `<h4>${esc(s.card.c[0])}</h4><p>A situation. Choose your path.</p><div class="sx-opts">${s.card.c[3].map((o, i) => `<button type="button" class="sx-btn" data-opt="${i}">${esc(o[0])}</button>`).join('')}</div>`;
    else if (s.phase === 'next') side = `<h4>${esc(s.card.c[0])}</h4><p>${s.card.k === 'EVENT' ? 'An event. It hits the moment you draw it.' : s.card.k === 'RIVAL ACTION' ? 'A rival played a card against you.' : 'Done.'}</p><div class="sx-opts"><button type="button" class="sx-btn sx-end-turn">End turn</button></div>`;
    side += s.log.length ? `<ul class="sx-log">${s.log.slice(-3).reverse().map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : '';
    root.innerHTML = `${hud()}<div class="sx-tokens">${['g', 'p', 'd'].map(tokHTML).join('')}</div>
      <div class="sx-table">${s.card ? cardHTML(s.card.c, s.card.k, enter) : backHTML()}<div class="sx-side">${side}</div></div>`;
    root.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => income(b.dataset.inc)));
    root.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => { const o = S.card.c[3][+b.dataset.opt]; S.log.push(`${S.card.c[0]}: ${o[0].toLowerCase()}.`); apply(o[1]); S.phase = 'next'; render(); pops(o[1]); }));
    const et = root.querySelector('.sx-end-turn'); if (et) et.addEventListener('click', endTurn);
  }
  const hud = () => `<div class="sx-hud"><b>RULE ONE KINGDOM · TURN ${Math.min(S.turn, TURNS)} OF ${TURNS}</b><div class="sx-turns">${Array.from({ length: TURNS }, (_, i) => `<i class="${i < S.turn - 1 || S.over === 'win' ? 'done' : ''}"></i>`).join('')}</div></div>`;
  const clamp = v => Math.max(0, Math.min(12, v));
  function apply(e) { for (const k in e) S[k] = clamp(S[k] + e[k]); checkCrisis(); }
  function checkCrisis() {
    for (const k of ['g', 'p', 'd']) if (S[k] === 0 && S.crisis[k] == null) {
      if (Object.keys(S.crisis).length) { S.over = 'lose'; S.why = `Two crises at once: ${NAMES[Object.keys(S.crisis)[0]]} and ${NAMES[k]}. No ruler can bear that.`; return; }
      S.crisis[k] = S.turn; S.log.push(`Crisis: no ${NAMES[k]} left. Raise it to 3 by the end of next turn.`);
    }
  }
  function pops(e) {
    if (S.over) return;
    for (const k in e) { const t = root.querySelector(`.sx-tok[data-k="${k}"]`); if (!t) continue; const s = document.createElement('span'); s.className = 'sx-delta ' + (e[k] > 0 ? 'plus' : 'minus'); s.textContent = (e[k] > 0 ? '+' : '') + e[k]; t.appendChild(s); setTimeout(() => s.remove(), 1300); }
  }
  function income(k) {
    const e = k === 'tax' ? { g: 2, p: -1 } : { [k]: 1 };
    apply(e); if (S.over) return render();
    // draw a card
    if (!S.deck.length) S.deck = deck();
    S.card = S.deck.pop();
    if (S.card.k === 'SITUATION') { S.phase = 'choose'; render(true); pops(e); return; }
    S.log.push(`${S.card.c[0]}: ${fx(S.card.c[3]).toLowerCase()}`);
    const before = { g: S.g, p: S.p, d: S.d };
    apply(S.card.c[3]); S.phase = 'next'; render(true);
    const d = {}; for (const x in e) d[x] = (d[x] || 0) + e[x]; for (const x in S.card.c[3]) d[x] = (d[x] || 0) + S.card.c[3][x];
    pops(Object.fromEntries(Object.entries(d).filter(([, v]) => v)));
    void before;
  }
  function endTurn() {
    for (const k of Object.keys(S.crisis)) {
      if (S[k] >= 3) { delete S.crisis[k]; S.log.push(`${NAMES[k]} recovered. Crisis over.`); }
      else if (S.crisis[k] < S.turn) { S.over = 'lose'; S.why = `Your ${NAMES[k]} crisis lasted past your next turn.`; return render(); }
    }
    if (S.turn >= TURNS) { S.over = 'win'; return render(); }
    S.turn++; S.card = null; S.phase = 'income'; render();
  }
  start();
}

window.WIDGETS = Object.assign(window.WIDGETS || {}, { 'strife-board': board, 'strife-hand': hand, 'strife-reign': reign });
})();
