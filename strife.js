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
.sx-card.deck { transform: rotate(0deg) translateY(40%) scale(.92); transition: none; }
.sx-card.gather { transform: rotate(0deg) translateY(0); transition: transform .4s cubic-bezier(.5, 0, .75, 0); }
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
      return `<button type="button" class="sx-card${still ? '' : ' deck'}" style="--r:${r}deg;--z:${k + 1}" aria-label="Turn over a card"><span class="in"><img class="back" src="${I}${c[1]}.png" alt="" draggable="false" /><img class="front" src="${I}${c[0]}.png" alt="${esc(c[2])}" draggable="false" /></span></button>`; }).join('');
    [...fan.children].forEach((b, k) => b.addEventListener('click', () => {
      const c = HAND[order[k]], up = !b.classList.contains('up');
      b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip');
      setTimeout(() => b.classList.toggle('up', up), still ? 0 : 250);
      b.setAttribute('aria-label', up ? c[2] : 'Turn over a card');
      const n = fan.querySelectorAll('.up').length + (up ? 1 : -1);
      say.textContent = up ? `${c[2]}: ${c[3]}` : n ? `${n} of 6 turned.` : 'Six cards, face down. Click one to turn it over.';
    }));
    // deal: each card leaves the deck in turn and swings out to its place in the fan
    if (!still) { void fan.offsetWidth; [...fan.children].forEach((b, k) => setTimeout(() => b.classList.remove('deck'), 120 + k * 110)); }
  };
  // the first deal waits until the hand is on screen
  let dealt = false;
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting && !dealt) { dealt = true; lay(); io.disconnect(); } }, { threshold: .35 }).observe(fan);
  el.querySelector('.sx-deal').addEventListener('click', () => {
    [...fan.children].forEach((b, k) => { b.classList.remove('up', 'flip'); setTimeout(() => b.classList.add('gather'), (fan.children.length - 1 - k) * 50); });
    setTimeout(() => { for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } lay(); say.textContent = 'Shuffled and dealt. Click one to turn it over.'; }, still ? 0 : 700);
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

/* 4. the crown: the four sovereigns on the diamond, which is also the map. Drag the crown onto one to meet their kingdom */
const crownCss = `
.sx-crown { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 40px; align-items: center; margin-top: 34px; }
.sx-cstage { position: relative; touch-action: none; user-select: none; }
.sx-cstage svg { width: 100%; height: auto; display: block; overflow: visible; }
.sx-q { fill: transparent; stroke: transparent; stroke-width: 6; cursor: pointer; transition: fill .45s, stroke .3s; }
.sx-q:hover, .sx-q.hot { stroke: #e0a64a; fill: rgba(255, 240, 200, .08); filter: drop-shadow(0 0 18px rgba(224, 166, 74, .7)); }
.sx-cstage:has(.sx-q:hover) .sx-q:not(:hover):not(.on), .sx-cstage:has(.sx-q.hot) .sx-q:not(.hot):not(.on) { fill: rgba(8, 7, 6, .5); }
.sx-tip { position: absolute; left: 0; top: 0; z-index: 3; pointer-events: none; padding: 8px 12px; border-radius: 10px; background: rgba(6, 10, 12, .92); box-shadow: inset 0 0 0 1px var(--tc, #e0a64a); white-space: nowrap; opacity: 0; transform: translate(-50%, -130%) scale(.92); transition: opacity .2s, transform .2s; }
.sx-tip.on { opacity: 1; transform: translate(-50%, -150%) scale(1); }
.sx-tip b { display: block; font-size: 15px; font-weight: 800; color: var(--tc, #e0a64a); }
.sx-tip span { font: 700 10px/1.4 "Silkscreen", monospace; color: var(--soft); letter-spacing: .05em; }
.sx-q.dim { fill: rgba(8, 7, 6, .62); }
.sx-q.on { stroke: #e0a64a; }
.sx-cstage svg.sx-crownpiece { position: absolute; width: 13%; left: 0; top: 0; cursor: grab; filter: drop-shadow(0 6px 10px rgba(0,0,0,.55)); transition: transform .5s cubic-bezier(.3, 1.6, .5, 1); z-index: 2; }
.sx-crownpiece.drag { cursor: grabbing; transition: none; }
.sx-crownpiece.home { animation: sxbob 2.4s ease-in-out infinite; }
@keyframes sxbob { 50% { translate: 0 -6px; } }
.sx-cinfo small { font: 700 12px/1 Silkscreen, monospace; color: var(--gold); letter-spacing: .02em; }
.sx-cinfo h3 { font-size: clamp(30px, 2.8vw, 46px); line-height: 1; margin: 10px 0 12px; font-weight: 900; font-stretch: 80%; letter-spacing: -.03em; }
.sx-cinfo p { color: var(--soft, #9aa); max-width: 40ch; }
.sx-cinfo .sx-em { width: 56px; height: 56px; margin-bottom: 14px; }
.sx-cinfo .sx-stats { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; }
.sx-cinfo .sx-stats span { padding: 6px 12px; border-radius: 999px; font-size: 13.5px; box-shadow: inset 0 0 0 1px rgba(224, 166, 74, .35); }
.sx-picks { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 18px; }
.sx-picks button { padding: 7px 12px; border-radius: 999px; font-size: 13.5px; font-weight: 600; box-shadow: inset 0 0 0 1px rgba(236, 228, 208, .2); }
.sx-picks button[aria-pressed="true"] { background: var(--gold); color: #120d08; box-shadow: none; }
@media (max-width: 860px) { .sx-crown { grid-template-columns: 1fr; gap: 22px; } }
`;
{ const st = document.createElement('style'); st.textContent = crownCss; document.head.appendChild(st); }

// the diamond's quadrants in the emblem's own pixels (1400 x 998): north, west, east, south
const CROWN = [
  { k: 0, n: 'The Elves', r: 'North', pts: '720,25 951,260 720,495 491,260', at: [1196.6, 120], col: '#bfe9ff',
    em: '<path d="M28 4v48M7 16l42 24M7 40l42-24" stroke="#bfe9ff" stroke-width="4" stroke-linecap="round"/>' },
  { k: 1, n: 'The Humans', r: 'West', pts: '491,260 720,495 491,730 262,495', at: [838.6, 345], col: '#c9333b',
    em: '<path d="M28 5l19 6v15c0 13-8 21-19 26C17 47 9 39 9 26V11z" fill="none" stroke="#c9333b" stroke-width="4"/><path d="M28 16v28M19 26h18" stroke="#c9333b" stroke-width="4"/>' },
  { k: 2, n: 'The Cyborgs', r: 'East', pts: '951,260 1182,495 951,730 720,495', at: [1554.6, 395], col: '#5ad8f5',
    em: '<path d="M28 4l21 12v24L28 52 7 40V16z" fill="none" stroke="#5ad8f5" stroke-width="4"/><path d="M28 16l10 6v12l-10 6-10-6V22z" fill="none" stroke="#5ad8f5" stroke-width="3"/><circle cx="28" cy="28" r="3" fill="#5ad8f5"/>' },
  { k: 3, n: 'The Dwarves', r: 'South', pts: '720,495 951,730 720,965 491,730', at: [1196.6, 545], col: '#d89a45',
    em: '<path d="M28 4l5 7 8-3 1 8 8 2-3 8 6 6-7 5 3 8-8 1-2 8-8-3-5 7-5-7-8 3-2-8-8-1 3-8-7-5 6-6-3-8 8-2 1-8 8 3z" fill="none" stroke="#d89a45" stroke-width="3"/><circle cx="28" cy="28" r="8" fill="none" stroke="#d89a45" stroke-width="3"/>' },
];
const LORE = KINGDOMS;   // name, region and line, the same as the board
function crown(el) {
  el.innerHTML = `<div class="sx sx-crown">
    <div class="sx-cstage">
      <svg viewBox="0 0 1400 998" aria-hidden="true">
        <defs><clipPath id="sxDia"><polygon points="720,25 1182,495 720,965 262,495"/></clipPath></defs>
        <image href="${I}emblem.jpg" width="1400" height="998" clip-path="url(#sxDia)"/>
        <polygon points="720,25 1182,495 720,965 262,495" fill="none" stroke="#e0a64a" stroke-width="10"/>
        ${CROWN.map(q => `<polygon class="sx-q" data-k="${q.k}" points="${q.pts}"/>`).join('')}
      </svg>
      <svg class="sx-crownpiece home" id="sxCrown" viewBox="0 0 64 48" role="img" aria-label="The crown. Drag it onto a sovereign.">
        <path d="M4 40 L8 12 L20 26 L32 6 L44 26 L56 12 L60 40 Z" fill="#e0a64a" stroke="#7a4d12" stroke-width="2.5" stroke-linejoin="round"/>
        <rect x="4" y="38" width="56" height="8" rx="2" fill="#c98b2e" stroke="#7a4d12" stroke-width="2.5"/>
        <circle cx="32" cy="6" r="4" fill="#fff3c4"/><circle cx="8" cy="12" r="3" fill="#fff3c4"/><circle cx="56" cy="12" r="3" fill="#fff3c4"/>
        <circle cx="20" cy="42" r="2.5" fill="#c9333b"/><circle cx="32" cy="42" r="2.5" fill="#5ad8f5"/><circle cx="44" cy="42" r="2.5" fill="#46b04a"/>
      </svg>
      <div class="sx-tip" aria-hidden="true"><b></b><span></span></div>
    </div>
    <div class="sx-cinfo" id="sxInfo" aria-live="polite"></div>
  </div>`;
  const stage = el.querySelector('.sx-cstage'), svg = stage.querySelector('svg'), piece = el.querySelector('#sxCrown'), info = el.querySelector('#sxInfo');
  const qs = [...el.querySelectorAll('.sx-q')];
  let ruler = -1;
  const toPx = ([x, y]) => { const b = svg.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [b.left - s.left + x / 1400 * b.width, b.top - s.top + y / 998 * b.height]; };
  const place = (x, y) => { piece.style.transform = `translate(${x - piece.clientWidth / 2}px, ${y - piece.clientHeight / 2}px)`; };
  const home = () => { const s = stage.getBoundingClientRect(); place(s.width * .9, s.height * .12); piece.classList.add('home'); };
  const picks = () => `<div class="sx-picks" role="group" aria-label="Crown a sovereign">${CROWN.map(q => `<button type="button" data-k="${q.k}" aria-pressed="${q.k === ruler}">${esc(LORE[[3, 1, 0, 2][q.k]].n.replace('The ', ''))}</button>`).join('')}</div>`;
  function crownIt(k) {
    ruler = k; const q = CROWN[k], L = LORE.find(x => x.n === q.n);
    qs.forEach(p => { const on = +p.dataset.k === k; p.classList.toggle('on', on); p.classList.toggle('dim', !on); });
    piece.classList.remove('home'); const [x, y] = toPx(q.at); place(x, y);
    info.innerHTML = `<svg class="sx-em" viewBox="0 0 56 56" aria-hidden="true">${q.em}</svg><small>THE ${q.r.toUpperCase()} ${q.r === 'North' ? 'SEAT' : 'THRONE'}</small><h3>${esc(q.n)} hold the crown.</h3><p>${esc(L ? L.t : '')}</p>
      <div class="sx-stats"><span>${esc(L ? L.r : '')}</span><span>6 Gold</span><span>6 Population</span><span>6 Defence</span></div>${picks()}`;
  }
  function intro() {
    qs.forEach(p => p.classList.remove('on', 'dim')); ruler = -1; home();
    info.innerHTML = `<small>THE CROWN IS UNCLAIMED</small><h3>Who wears it?</h3><p>The diamond is the map: Elves to the north, Humans in the west, Cyborgs in the east, Dwarves in the south. Drag the crown onto a sovereign, or pick one below.</p>${picks()}`;
  }
  info.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) crownIt(+b.dataset.k); });
  const tip = el.querySelector('.sx-tip');
  const showTip = k => { if (k < 0) { tip.classList.remove('on'); return; } const q = CROWN[k], L = LORE.find(x => x.n === q.n); const c = q.pts.split(' ').map(s => s.split(',').map(Number)); const [x, y] = toPx([c.reduce((a, v) => a + v[0], 0) / 4, Math.min(...c.map(v => v[1])) + 40]);
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.style.setProperty('--tc', q.col); tip.querySelector('b').textContent = q.n; tip.querySelector('span').textContent = (L ? L.r : q.r).toUpperCase() + (k === ruler ? ' · WEARS THE CROWN' : ''); tip.classList.add('on'); };
  qs.forEach(p => { p.addEventListener('click', () => crownIt(+p.dataset.k)); p.addEventListener('pointerenter', () => showTip(+p.dataset.k)); p.addEventListener('pointerleave', () => showTip(-1)); });
  // dragging: the crown follows the pointer and lands on whichever sovereign it is over
  const inside = (pts, x, y) => { const v = pts.split(' ').map(s => s.split(',').map(Number)); let c = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) { const [xi, yi] = v[i], [xj, yj] = v[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const toSvg = e => { const b = svg.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 1400, (e.clientY - b.top) / b.height * 998]; };
  let drag = false;
  piece.addEventListener('pointerdown', e => { drag = true; piece.setPointerCapture(e.pointerId); piece.classList.add('drag'); piece.classList.remove('home'); });
  piece.addEventListener('pointermove', e => {
    if (!drag) return; const s = stage.getBoundingClientRect(); place(e.clientX - s.left, e.clientY - s.top);
    const [x, y] = toSvg(e); qs.forEach(p => p.classList.toggle('hot', inside(p.getAttribute('points'), x, y)));
  });
  piece.addEventListener('pointerup', e => {
    if (!drag) return; drag = false; piece.classList.remove('drag'); qs.forEach(p => p.classList.remove('hot'));
    const [x, y] = toSvg(e), hit = CROWN.find(q => inside(q.pts, x, y));
    if (hit) crownIt(hit.k); else if (ruler >= 0) crownIt(ruler); else home();
  });
  new ResizeObserver(() => { if (ruler >= 0) crownIt(ruler); else home(); }).observe(stage);
  intro();
}
window.WIDGETS = Object.assign(window.WIDGETS || {}, { 'strife-crown': crown });


/* 5. the page itself wears the four kingdoms, in the portfolio's own type and ink:
   each kingdom's light glows from its side of the map, embers drift up from the crater,
   every part of the story is a chapter with its kingdom's mark, and lore lines sit between them */
const KC = { n: '#bfe9ff', w: '#e0484f', e: '#5ad8f5', s: '#e0a64a' };
const MARK = {
  n: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  w: '<path d="M12 2l8 3v6c0 6-3.5 9.5-8 11-4.5-1.5-8-5-8-11V5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v10M8 11h8" stroke="currentColor" stroke-width="2"/>',
  e: '<path d="M12 2l9 5v10l-9 5-9-5V7z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  s: '<circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M4.2 19.8L7 17M17 7l2.8-2.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};
const mark = k => `<svg viewBox="0 0 24 24" aria-hidden="true" style="color:${KC[k]}">${MARK[k]}</svg>`;
const ORDER = ['w', 'e', 's', 'n'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
// lines of lore between chapters, in the voice of the rulebook
const LINES = {
  0: ['The old king is dead. His crown sits on an empty throne in the crater, and four kingdoms march on it.', 'w'],
  2: ['The North waits behind ice. The East never sleeps. The South never stops forging. The West remembers when it ruled them all.', 'n'],
  4: ['Gold buys armies. Armies take land. Land feeds people. Lose any one of them and the other three follow.', 's'],
};
const dressCss = `
html.sx-page #abyss::after { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(40% 55% at 0% 55%, ${KC.w}22, transparent 70%), radial-gradient(40% 55% at 100% 45%, ${KC.e}1c, transparent 70%),
              radial-gradient(55% 35% at 50% 0%, ${KC.n}14, transparent 70%), radial-gradient(55% 35% at 50% 100%, ${KC.s}22, transparent 70%); }
.sx-embers { position: fixed; inset: 0; z-index: -1; pointer-events: none; width: 100%; height: 100%; }
html.sx-page .cs-beat .cs-tag { display: inline-flex; align-items: center; gap: 10px; color: var(--kc); }
html.sx-page .cs-beat .cs-tag svg { width: 18px; height: 18px; flex: none; }
html.sx-page .cs-beat .cs-tag .ch { font: 700 11px/1 "Silkscreen", monospace; letter-spacing: .06em; color: var(--soft); }
html.sx-page .cs-beat h2 { position: relative; }
html.sx-page .cs-beat:not(.cs-widget) .cs-fig, html.sx-page .cs-beat:not(.cs-widget) figure { position: relative; }
html.sx-page .cs-beat:not(.cs-widget) img { box-shadow: 0 0 0 1px color-mix(in srgb, var(--kc) 45%, transparent), 0 40px 80px -40px color-mix(in srgb, var(--kc) 60%, #000); }
.sx-rule { display: flex; align-items: center; gap: 14px; margin: 110px 0 -60px; color: var(--soft); }
.sx-rule::before, .sx-rule::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--line), transparent); }
.sx-rule svg { width: 16px; height: 16px; opacity: .8; }
.sx-lore { margin: 120px auto -40px; max-width: 900px; text-align: center; position: relative; }
.sx-lore p { font-size: clamp(26px, 2.8vw, 44px); line-height: 1.12; font-weight: 800; font-stretch: 85%; letter-spacing: -.025em; text-wrap: balance; margin: 18px 0 0; }
.sx-lore p em { font-style: normal; color: var(--kc); }
.sx-lore small { font: 700 11px/1 "Silkscreen", monospace; letter-spacing: .08em; color: var(--kc); display: inline-flex; gap: 10px; align-items: center; }
.sx-lore small svg { width: 16px; height: 16px; }
.sx-crown { padding: clamp(18px, 3vw, 36px); border-radius: 24px; background: radial-gradient(90% 90% at 30% 40%, color-mix(in srgb, var(--kc, #e0a64a) 16%, transparent), transparent 70%); transition: background .6s; box-shadow: inset 0 0 0 1px var(--line); }
/* the team: the whole court, with the finished box */
.sx-court { position: relative; margin-top: 34px; border-radius: 22px; overflow: hidden; box-shadow: 0 0 0 1px var(--line), 0 60px 120px -60px #000; }
.sx-court img { display: block; width: 100%; height: auto; }
.sx-court figcaption { position: absolute; left: 0; right: 0; bottom: 0; padding: 70px clamp(18px, 3vw, 34px) clamp(16px, 2.4vw, 28px); background: linear-gradient(transparent, rgba(4, 9, 12, .92)); display: flex; justify-content: space-between; align-items: end; gap: 20px; flex-wrap: wrap; }
.sx-court figcaption b { font-size: clamp(22px, 2.2vw, 34px); font-weight: 800; font-stretch: 85%; letter-spacing: -.02em; line-height: 1.05; max-width: 22ch; }
.sx-court .marks { display: flex; gap: 10px; }
.sx-court .marks svg { width: 22px; height: 22px; }
@media (max-width: 860px) { .sx-rule { margin: 70px 0 -40px; } .sx-lore { margin: 80px auto -20px; } }
`;
function court(el) {
  el.innerHTML = `<figure class="sx-court"><img src="${I}team.jpg" alt="The four of us at the table with the finished game: the box, the rulebook, the board and the token tray" loading="lazy" width="2000" height="1500">
    <figcaption><b>Four of us. Four kingdoms. One finished box.</b><span class="marks">${ORDER.map(mark).join('')}</span></figcaption></figure>`;
}
window.WIDGETS = Object.assign(window.WIDGETS || {}, { 'strife-court': court });


/* 6. the opening: the box's title on the left, the four sovereigns standing in their own light on the right.
   Point at one and the others fall into shadow while their name and kingdom come forward */
const HERO = [
  { n: 'The Dwarves', r: 'Southern forges', t: 'Steam, brass and a very large hammer.', c: KC.s, box: [4.3, 42.0, 31.6, 58.0], at: [19.3, 47] },
  { n: 'The Humans', r: 'Western crowns', t: 'The old crown, and she means to keep it.', c: KC.w, box: [36.0, 2.0, 33.3, 48.0], at: [52.6, 20] },
  { n: 'The Elves', r: 'Frozen North', t: 'Patient as ice. Sharp as it, too.', c: KC.n, box: [37.6, 47.0, 30.0, 53.0], at: [52.6, 62] },
  { n: 'The Cyborgs', r: 'Eastern cities', t: 'Circuits for streets, servers for towers.', c: KC.e, box: [70.9, 23.0, 26.6, 68.0], at: [85.9, 45] },
];
const heroCss = `
@keyframes sxFade { from { opacity: 0; } }
html.sx-page .cs-full.sx-hero { background: radial-gradient(70% 80% at 30% 50%, #201e1f, #121112); }
.sx-hero .bd, .sx-hero > img { display: none; }
.sx-hero .sx-hk { position: absolute; z-index: 1; right: max(0px, calc((100% - 1480px) / 2)); bottom: 0; width: min(58%, calc((100% - 64px) * 860 / 803)); max-height: calc(100% - 64px); aspect-ratio: 860 / 803; transform: translate(calc(var(--mx, 0) * -14px), calc(var(--my, 0) * -8px)); transition: transform .4s ease-out; }
.sx-hero .sx-hk img { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; margin: 0; display: block; filter: none; animation: sxFade 1s ease both; image-rendering: auto;
  -webkit-mask: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); mask: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); }
.sx-hero .sx-glow { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; opacity: 0; transition: opacity .5s; background: radial-gradient(22% 40% at var(--gx, 30%) var(--gy, 50%), var(--gc, #e0a64a), transparent 70%); }
.sx-hero .sx-shade { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .5s; background: radial-gradient(20% 40% at var(--gx, 30%) var(--gy, 50%), transparent 55%, rgba(8, 7, 6, .6) 100%); }
.sx-hero.pick .sx-glow { opacity: .35; } .sx-hero.pick .sx-shade { opacity: 1; }
.sx-hero .sx-who { position: absolute; border: 0; padding: 0; background: none; cursor: pointer; border-radius: 40%; }
.sx-hero .sx-who:focus-visible { outline: 2px solid var(--ink); outline-offset: -10px; }
.sx-hero .sx-name { margin-top: 22px; min-height: 78px; padding-left: 14px; border-left: 2px solid var(--gc, #e0a64a); opacity: 0; transform: translateX(-6px); transition: opacity .25s, transform .25s; }
.sx-hero.pick .sx-name { opacity: 1; transform: none; }
.sx-hero .sx-left .sx-hint { position: absolute; margin-top: 26px; }
.sx-hero.pick .sx-hint { opacity: 0; }
.sx-hero .sx-name b { display: block; font-size: 20px; font-weight: 900; font-stretch: 85%; letter-spacing: -.02em; color: var(--gc); }
.sx-hero .sx-name small { font: 700 10px/1.6 "Silkscreen", monospace; letter-spacing: .06em; color: var(--soft); }
.sx-hero .sx-name span { display: block; font-size: 14px; color: var(--ink); margin-top: 4px; }
.sx-hero .sx-left { position: absolute; z-index: 2; left: max(var(--gut, 32px), calc((100% - 1480px) / 2 + var(--gut, 32px))); top: 50%; transform: translateY(-42%); width: min(37%, 600px); }
.sx-hero .sx-title { width: 100%; aspect-ratio: 1120 / 290; background: url('${I}box-top-hd.jpg') 50% 1% / 104% auto no-repeat;
  -webkit-mask: radial-gradient(closest-side, #000 72%, transparent); mask: radial-gradient(closest-side, #000 72%, transparent); mix-blend-mode: lighten; }
.sx-hero .sx-left p { margin: 22px 0 0; font-size: clamp(22px, 2.1vw, 32px); line-height: 1.1; font-weight: 800; font-stretch: 85%; letter-spacing: -.02em; color: var(--ink); }
.sx-hero .sx-facts { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 18px; }
.sx-hero .sx-facts span { padding: 7px 13px; border-radius: 999px; font-size: 14px; box-shadow: inset 0 0 0 1px rgba(224, 166, 74, .4); color: var(--ink); }
.sx-hero .sx-facts b { color: #e0a64a; }
.sx-hero .sx-hint { margin-top: 26px; font: 700 11px/1 "Silkscreen", monospace; letter-spacing: .06em; color: var(--soft); display: flex; gap: 10px; align-items: center; }
.sx-hero .sx-hint svg { width: 14px; height: 14px; }
@media (max-aspect-ratio: 1/1) {
  html.sx-page .cs-full.sx-hero { height: auto; min-height: 0; padding-top: 84px; display: grid; }
  .sx-hero .sx-left { position: relative; left: auto; top: auto; transform: none; width: auto; margin: 0 var(--gut, 18px); }
  .sx-hero .sx-hk { position: relative; right: auto; top: auto; width: 100%; margin-top: 10px; transform: none; }
  .sx-hero .sx-hk img { -webkit-mask: linear-gradient(transparent, #000 10%); mask: linear-gradient(transparent, #000 10%); }
}
`;
function hero() {
  const sec = document.querySelector('.cs-full'); if (!sec || sec.classList.contains('sx-hero')) return;
  const st = document.createElement('style'); st.textContent = heroCss; document.head.appendChild(st);
  sec.classList.add('sx-hero');
  sec.insertAdjacentHTML('afterbegin', `
    <div class="sx-left">
      <h2 class="sx-title" role="img" aria-label="Strife of the Sovereigns"></h2>
      <p>Four kingdoms. One crown.</p>
      <div class="sx-facts"><span><b>2–4</b> players</span><span><b>12+</b> ages</span><span><b>4</b> kingdoms</span><span><b>73</b> cards</span></div>
      <div class="sx-hint">${ORDER.map(mark).join('')} POINT AT A SOVEREIGN</div>
    </div>
    <div class="sx-hk">
      <img src="${I}keyart-crop.jpg?v=2" alt="The four sovereigns: the Dwarf king, the Human queen, the Elf king and the Cyborg sovereign" fetchpriority="high">
      <div class="sx-glow"></div><div class="sx-shade"></div>
      ${HERO.map((h, i) => `<button type="button" class="sx-who" data-i="${i}" aria-label="${esc(h.n)}, ${esc(h.r)}" style="left:${h.box[0]}%;top:${h.box[1]}%;width:${h.box[2]}%;height:${h.box[3]}%"></button>`).join('')}
    </div>`);
  sec.querySelector('.sx-left').insertAdjacentHTML('beforeend', '<div class="sx-name" aria-live="polite"><b></b><small></small><span></span></div>');
  const hk = sec.querySelector('.sx-hk'), nm = sec.querySelector('.sx-name');
  const pick = i => {
    if (i < 0) { sec.classList.remove('pick'); return; }
    const h = HERO[i], cx = h.box[0] + h.box[2] / 2, cy = h.box[1] + h.box[3] / 2;
    hk.style.setProperty('--gx', cx + '%'); hk.style.setProperty('--gy', cy + '%'); sec.style.setProperty('--gc', h.c);
    nm.querySelector('b').textContent = h.n; nm.querySelector('small').textContent = h.r.toUpperCase(); nm.querySelector('span').textContent = h.t;
    sec.classList.add('pick');
  };
  sec.querySelectorAll('.sx-who').forEach(b => {
    b.addEventListener('pointerenter', () => pick(+b.dataset.i)); b.addEventListener('focus', () => pick(+b.dataset.i));
    b.addEventListener('pointerleave', () => pick(-1)); b.addEventListener('blur', () => pick(-1));
    b.addEventListener('click', () => pick(+b.dataset.i));
  });
  if (!still) sec.addEventListener('pointermove', e => { const r = sec.getBoundingClientRect(); sec.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); sec.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
}

function dress() {
  if (window.PROJECT_ID !== 'strife' && new URLSearchParams(location.search).get('p') !== 'strife') return;
  document.documentElement.classList.add('sx-page');
  const st = document.createElement('style'); st.textContent = dressCss; document.head.appendChild(st);
  const go = () => {
    hero();
    const beats = [...document.querySelectorAll('.cs-beat')];
    if (!beats.length) return false;
    beats.forEach((b, i) => {
      const k = ORDER[i % 4]; b.style.setProperty('--kc', KC[k]);
      const tag = b.querySelector('.cs-tag');
      if (tag && !tag.querySelector('svg')) tag.innerHTML = `${mark(k)}<span class="ch">CHAPTER ${ROMAN[i]}</span><span>${tag.innerHTML}</span>`;
      if (i > 0 && !LINES[i - 1]) b.insertAdjacentHTML('beforebegin', `<div class="sx-rule" aria-hidden="true">${ORDER.map(mark).join('')}</div>`);
      if (LINES[i]) {
        const [t, lk] = LINES[i];
        b.insertAdjacentHTML('afterend', `<aside class="sx-lore" style="--kc:${KC[lk]}"><small>${mark(lk)} FROM THE RULEBOOK</small><p>${esc(t)}</p></aside>`);
      }
    });
    // the crown's panel takes the colour of whoever wears it
    const cw = document.querySelector('.sx-crown');
    if (cw) new MutationObserver(() => { const on = cw.querySelector('.sx-q.on'); cw.style.setProperty('--kc', on ? KC[['n', 'w', 'e', 's'][+on.dataset.k]] : '#e0a64a'); }).observe(cw.querySelector('#sxInfo'), { childList: true });
    return true;
  };
  if (!go()) { const mo = new MutationObserver(() => { if (go()) mo.disconnect(); }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
  // embers rising from the crater, in the four kingdoms' colours
  if (still) return;
  const cv = document.createElement('canvas'); cv.className = 'sx-embers'; cv.setAttribute('aria-hidden', 'true'); const ab = document.getElementById('abyss'); ab ? ab.after(cv) : document.body.prepend(cv);
  const cx = cv.getContext('2d'), cols = Object.values(KC); let W, H, P = [];
  const size = () => { const d = Math.min(devicePixelRatio, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; };
  size(); addEventListener('resize', size);
  const spawn = (y) => ({ x: Math.random() * W, y: y ?? H + 10, r: (Math.random() * 1.6 + .6) * Math.min(devicePixelRatio, 2), v: Math.random() * .35 + .15, s: Math.random() * 6.28, c: cols[Math.random() * 4 | 0], a: Math.random() * .5 + .25 });
  for (let i = 0; i < 46; i++) P.push(spawn(Math.random() * H));
  const tick = () => {
    if (!document.hidden) {
      cx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.v * 2; p.s += .01; p.x += Math.sin(p.s) * .4;
        if (p.y < -10) Object.assign(p, spawn());
        cx.globalAlpha = p.a * Math.min(1, p.y / H * 1.6); cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 8;
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.28); cx.fill();
      }
    }
    requestAnimationFrame(tick);
  };
  tick();
}
dress();

})();
