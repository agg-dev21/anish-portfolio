/* Lyric Wave's page, in Lyric Wave's own brand: night, indigo and plum light, amber fill, Plus Jakarta Sans.
   And the app itself, working on the page: a beat with widget: 'lyric-wave' gets a live player that runs a real
   song's synced lyrics (pulled by the Lyric Wave engine from LRCLIB) on the song's own timing. No audio here. */
(() => {
const isLW = () => window.PROJECT_ID === 'lyricwave' || new URLSearchParams(location.search).get('p') === 'lyricwave';
const AMBER = '#ffcf6b', NIGHT = '#0d0b14', INDIGO = '#4a2bd6', PLUM = '#c2397a';
// sound: the official video on YouTube plays the full song for everyone. Its intro shifts the song, so the lyrics need
// YT_MAP: [video ms, album ms] pairs, tapped by ear through the song, since the video's cut runs at its own pace. Until it's set (open the page with ?calibrate=1), the
// sound button stays hidden and the demo runs silent on the song's own timing.
const YT_VIDEO = 'TSVHoHyErBQ', YT_MAP = [];   // checked by ear: the video's clock already matches the lyrics, no correction needed
const CAL = /[?&]calibrate=1/.test(location.search);
const SONG = { id: 'lw-demo-ryb', name: 'Rock Your Body', artists: ['Justin Timberlake'], album: 'Justified', durationMs: 267267, cover: 'images/lyricwave/ryb.jpg' };
// if LRCLIB can't be reached, the app's own invented demo lines stand in
const FALLBACK = { name: 'Demo track', artist: 'Lyric Wave', durationMs: 60000, lines: [
  { t: 0, interlude: true }, { t: 3000, orig: 'This is how a line looks while it is sung' }, { t: 8000, orig: 'Every word fills as the singer reaches it' },
  { t: 13000, orig: 'Lines that are coming stay soft and blurred' }, { t: 18000, orig: 'So your eye stays on the one in front of you' },
  { t: 23000, orig: 'Click any line and the song jumps there' }, { t: 28000, interlude: true }, { t: 32000, orig: 'On a real song the timing comes from LRCLIB' },
  { t: 37000, orig: 'Matched by title, artist and length' }, { t: 42000, orig: 'So it never shows another song’s words' } ] };

const css = `
@font-face { font-family: "Plus Jakarta Sans"; src: url(fonts/jakarta-latin.woff2) format("woff2"); font-weight: 200 800; font-display: swap; }
@property --f { syntax: "<number>"; inherits: false; initial-value: 0; }
html.lw-page { --bg: ${NIGHT}; --lamp: ${AMBER}; --raise: #16122a; --line: rgba(255, 255, 255, .12); }
html.lw-page body { background: ${NIGHT}; }
html.lw-page #abyss { background: radial-gradient(60vmax 60vmax at -10% -10%, rgba(74, 43, 214, .55), transparent 60%), radial-gradient(55vmax 55vmax at 110% 30%, rgba(194, 57, 122, .32), transparent 60%), radial-gradient(50vmax 50vmax at 20% 110%, rgba(74, 43, 214, .28), transparent 60%), ${NIGHT}; }
html.lw-page .cs-top h1, html.lw-page .cs-hook, html.lw-page .cs-beat h2, html.lw-page .cs-out, html.lw-page .cs-out *, html.lw-page .lwd { font-family: "Plus Jakarta Sans", "Archivo", sans-serif; font-stretch: 100%; }
html.lw-page .cs-top h1 { display: flex; align-items: center; gap: .22em; font-size: clamp(46px, 5.4vw, 92px); font-weight: 800; letter-spacing: -.045em; text-transform: lowercase; white-space: nowrap; }
html.lw-page .cs-top h1 .lw-ic { width: .9em; height: .9em; flex: none; border-radius: 22%; box-shadow: 0 18px 50px -14px rgba(74, 43, 214, .9); }
html.lw-page .cs-top h1 .lw-wm { --f: 0; padding-bottom: .12em; margin-bottom: -.12em; background: linear-gradient(90deg, ${AMBER} calc(var(--f) * 64%), #fff calc(var(--f) * 64%)); -webkit-background-clip: text; background-clip: text; color: transparent; transition: --f 1.6s cubic-bezier(.3, .7, .2, 1) .3s; }
html.lw-page .cs-top h1.lit .lw-wm { --f: 1; }
html.lw-page .cs-hook { font-weight: 800; letter-spacing: -.03em; }
html.lw-page .cs-tag { color: ${AMBER}; }
html.lw-page .btn.solid { background: ${AMBER}; color: ${NIGHT}; }
html.lw-page .cs-reel, html.lw-page .cs-beat img { border-radius: 20px; }
/* the lyrics fade out at the top and bottom edges, as in the app, so no line is ever sliced */
.lwd-lyrics { -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 24%, #000 78%, transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, #000 24%, #000 78%, transparent 100%); }
/* every desktop screenshot sits in an app window, lit from behind in the brand colours */
html.lw-page .lw-win { position: relative; display: block; border-radius: 16px; overflow: hidden; background: #15121f;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, .09), 0 30px 80px -34px rgba(74, 43, 214, .75), 0 50px 110px -50px rgba(194, 57, 122, .55); }
html.lw-page .lw-win .lw-bar { display: flex; align-items: center; gap: 7px; height: 30px; padding: 0 13px; background: #1c1828; box-shadow: inset 0 -1px 0 rgba(255, 255, 255, .06); }
html.lw-page .lw-win .lw-bar i { width: 10px; height: 10px; border-radius: 50%; background: #ff5f57; } html.lw-page .lw-win .lw-bar i:nth-child(2) { background: #febc2e; } html.lw-page .lw-win .lw-bar i:nth-child(3) { background: #28c840; }
html.lw-page .lw-win .lw-bar span { margin-left: 10px; font: 700 11px/1 "Plus Jakarta Sans", sans-serif; color: rgba(255, 255, 255, .45); }
html.lw-page .lw-win img { display: block; width: 100%; height: auto; border-radius: 0 !important; max-height: none !important; }
html.lw-page .cs-reel { background: transparent !important; overflow: visible; max-height: none; border-radius: 16px; }
html.lw-page .cs-fig:not(.phone) { background: transparent; overflow: visible; border-radius: 16px; }
/* the same rhythm all the way down */
html.lw-page .cs-beat { margin-top: 150px; }
html.lw-page .cs-tag { display: inline-flex; align-items: center; gap: 7px; padding: 6px 12px; border-radius: 999px; background: rgba(255, 207, 107, .1); box-shadow: inset 0 0 0 1px rgba(255, 207, 107, .32); }
html.lw-page .cs-cards > div, html.lw-page .cs-nums > div { background: linear-gradient(160deg, rgba(74, 43, 214, .2), rgba(194, 57, 122, .07)) !important; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .09) !important; }
/* the Hinglish comparison: two big shots, side by side */
html.lw-page .cs-pairs { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; margin-top: 40px; }
html.lw-page .cs-pairs figure { padding: 0; background: none; box-shadow: none; }
html.lw-page .cs-pairs figcaption { padding: 0 2px 14px; font: 700 12px/1 "Plus Jakarta Sans", sans-serif; letter-spacing: .14em; text-transform: uppercase; color: ${AMBER}; }
/* the sleep phones: spread across, centred */
html.lw-page .cs-phones { justify-content: center; gap: clamp(18px, 3vw, 40px); margin-top: 44px; overflow: visible; }
@media (max-width: 760px) { html.lw-page .cs-pairs { grid-template-columns: 1fr; } html.lw-page .cs-phones { justify-content: flex-start; overflow-x: auto; } }
/* claims fill word by word as they come into view, like a line being sung */
html.lw-page .cs-beat h2 .fw { --f: 0; padding-bottom: .1em; margin-bottom: -.1em; background: linear-gradient(90deg, ${AMBER} calc(var(--f) * 112% - 12%), currentColor calc(var(--f) * 112%)); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; transition: --f .38s linear; }
html.lw-page .cs-beat h2.sung .fw { --f: 1; }
html.lw-page .cs-beat h2.sung.done .fw { -webkit-text-fill-color: currentColor; background: none; color: #fff; transition: none; }

/* ── the player ── */
.lwd { position: relative; display: grid; grid-template-columns: minmax(220px, 300px) 1fr; gap: clamp(24px, 4vw, 64px); align-items: stretch; margin-top: 34px; padding: clamp(22px, 3.4vw, 48px); border-radius: 28px; overflow: hidden; background: ${NIGHT}; color: #fff; isolation: isolate; outline: none; box-shadow: 0 0 0 1px rgba(255, 255, 255, .08), 0 50px 100px -40px rgba(0, 0, 0, .9); }
.lwd:focus-visible { box-shadow: 0 0 0 2px ${AMBER}, 0 50px 100px -40px rgba(0, 0, 0, .9); }
.lwd-bg { position: absolute; inset: -20%; z-index: -1; background: var(--art) center / cover; filter: blur(60px) saturate(1.6) brightness(.5); opacity: .8; }
.lwd-bg::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(13, 11, 20, .35), rgba(13, 11, 20, .75)); }
.lwd-cover { width: 100%; aspect-ratio: 1; border-radius: 18px; object-fit: cover; box-shadow: 0 30px 60px -20px rgba(0, 0, 0, .8); background: #1b1530; }
.lwd-title { display: block; margin-top: 18px; font-size: 20px; font-weight: 800; letter-spacing: -.01em; }
.lwd-artist { display: block; margin-top: 2px; font-size: 15px; color: rgba(255, 255, 255, .62); }
.lwd-seek { position: relative; height: 18px; margin-top: 14px; cursor: pointer; touch-action: none; }
.lwd-seek::before, .lwd-seek i { content: ""; position: absolute; left: 0; top: 7px; height: 4px; border-radius: 2px; }
.lwd-seek::before { right: 0; background: rgba(255, 255, 255, .18); }
.lwd-seek i { width: 0; background: #fff; }
.lwd-times { display: flex; justify-content: space-between; font-size: 12px; color: rgba(255, 255, 255, .55); font-variant-numeric: tabular-nums; }
.lwd-ctl { display: flex; align-items: center; gap: 10px; margin-top: 12px; }
.lwd-ctl button { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; color: #fff; background: rgba(255, 255, 255, .1); transition: background .2s, transform .15s; }
.lwd-ctl button:hover { background: rgba(255, 255, 255, .2); } .lwd-ctl button:active { transform: scale(.94); }
.lwd-ctl .pp { width: 52px; height: 52px; background: #fff; color: ${NIGHT}; }
.lwd-ctl .pp:hover { background: ${AMBER}; }
.lwd-ctl svg { width: 18px; height: 18px; fill: currentColor; }
.lwd .i-pause, .lwd.playing .i-play { display: none; } .lwd.playing .i-pause { display: block; }
.lwd-note { margin: 16px 0 0; font-size: 13px; line-height: 1.45; color: rgba(255, 255, 255, .55); }
.lwd-src { display: inline-flex; align-items: center; gap: 6px; margin-top: 10px; font-size: 12px; color: rgba(255, 255, 255, .45); }
.lwd-meta { align-self: center; }
.lwd-lyrics { position: relative; contain: size; height: auto; min-height: clamp(420px, 56vh, 560px); padding: 0 16px; margin: 0 -16px; overflow: hidden; -webkit-mask: linear-gradient(transparent, #000 16%, #000 80%, transparent); mask: linear-gradient(transparent, #000 16%, #000 80%, transparent); }
.lwd-track { transition: transform .55s cubic-bezier(.2, .8, .2, 1); will-change: transform; }
.lwd-ln { --d: 4; margin: 0; padding: 10px 0; font-size: clamp(24px, 2.8vw, 40px); font-weight: 800; line-height: 1.18; letter-spacing: -.015em; cursor: pointer; transform-origin: 0 50%;
  opacity: calc(1 - var(--d) * .17); filter: blur(calc(var(--d) * .55px)); transform: scale(calc(1 - var(--d) * .03)); transition: opacity .4s, filter .4s, transform .4s; }
.lwd-ln.far { visibility: hidden; }
.lwd-ln:hover { opacity: .9; filter: none; }
.lwd-ln.on { opacity: 1; filter: none; transform: none; }
.lwd-ln .w { display: inline; }
.lwd-ln.on .w { --f: 0; color: transparent; -webkit-background-clip: text; background-clip: text; background-image: linear-gradient(90deg, ${AMBER} calc(var(--f) * 112% - 12%), #fff calc(var(--f) * 112%)); }
.lwd-ln.on { text-shadow: none; filter: drop-shadow(0 0 22px rgba(255, 190, 80, .25)); }
.lwd-ln.gap { display: flex; gap: 12px; padding: 20px 6px; }
.lwd-ln.gap i { width: 10px; height: 10px; border-radius: 50%; background: rgba(255, 255, 255, .55); }
.lwd-ln.gap.on i { animation: lwdB 2.2s ease-in-out infinite; } .lwd-ln.gap.on i:nth-child(2) { animation-delay: .25s; } .lwd-ln.gap.on i:nth-child(3) { animation-delay: .5s; }
@keyframes lwdB { 50% { transform: scale(1.5); background: ${AMBER}; } }
.lwd-status { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; font-size: 18px; font-weight: 700; color: rgba(255, 255, 255, .6); text-align: center; }
/* the Android screenshot, in a phone */
html.lw-page .lw-device { position: relative; display: inline-block; padding: 11px; border-radius: 50px; background: linear-gradient(150deg, #34303f, #121018 60%, #23202c); box-shadow: inset 0 0 0 1.5px #4a4558, inset 0 0 0 4px #0b0a0f, 0 50px 90px -34px rgba(0, 0, 0, .95), 0 0 0 1px rgba(255, 255, 255, .05); }
html.lw-page .lw-device img { display: block; border-radius: 40px !important; box-shadow: none !important; max-height: 74svh; }
html.lw-page .cs-phones .lw-device { padding: 8px; border-radius: 40px; }
html.lw-page .cs-phones .lw-device img { border-radius: 32px !important; height: min(58svh, 560px) !important; }
html.lw-page .cs-phones .lw-device::before { top: 18px; width: 10px; height: 10px; margin-left: -5px; }
html.lw-page .lw-device::before { content: ""; position: absolute; z-index: 2; left: 50%; top: 24px; width: 13px; height: 13px; margin-left: -6.5px; border-radius: 50%; background: #05050a; box-shadow: 0 0 0 2px #1e1b27, inset 0 0 0 3px #11101a; }
html.lw-page .lw-device::after { content: ""; position: absolute; right: -4px; top: 22%; width: 4px; height: 12%; border-radius: 0 3px 3px 0; background: linear-gradient(#3b3647, #1a1822); box-shadow: 0 calc(12vh + 22px) 0 #2a2633; }
html.lw-page .lw-device .lw-btnL { position: absolute; left: -4px; top: 30%; width: 4px; height: 7%; border-radius: 3px 0 0 3px; background: linear-gradient(#3b3647, #1a1822); }
.lwd-sound { display: inline-flex; align-items: center; gap: 9px; margin-top: 14px; height: 40px; padding: 0 16px 0 12px; border-radius: 999px; font: 700 14px/1 "Plus Jakarta Sans", sans-serif; color: #fff; background: rgba(255, 255, 255, .1); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .18); cursor: pointer; transition: background .2s; }
.lwd-sound:hover { background: rgba(255, 255, 255, .18); }
.lwd-sound svg { width: 18px; height: 18px; fill: ${AMBER}; }
.lwd-sound[hidden] { display: none; }
.lwd-spot { margin-top: 14px; border-radius: 12px; overflow: hidden; background: #000; }
.lwd-spot:has(> div.lwd-spot-in:empty) { display: none; }
.lwd-spot iframe { display: block; width: 100%; height: 200px; border: 0; }
.lwd-cal { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 12px; }
.lwd-cal[hidden] { display: none; }
.lwd.cal .lwd-cover, .lwd.cal .lwd-note, .lwd.cal .lwd-src { display: none; }
.lwd.cal .lwd-title { margin-top: 0; }
.lwd-cal button { height: 36px; padding: 0 14px; border-radius: 999px; font: 700 13px/1 "Plus Jakarta Sans", sans-serif; color: ${NIGHT}; background: ${AMBER}; }
.lwd-cal button.n { background: rgba(255, 255, 255, .14); color: #fff; }
.lwd-cal .cq { width: 100%; margin: 0; font: 700 15px/1.4 "Plus Jakarta Sans", sans-serif; color: #fff; }
.lwd-cal .cq b { color: ${AMBER}; }
.lwd-cal output { width: 100%; font: 600 12px/1.4 "Plus Jakarta Sans", sans-serif; color: rgba(255, 255, 255, .6); word-break: break-all; }
.lwd-snote { margin: 10px 0 0; font-size: 13px; line-height: 1.45; color: ${AMBER}; }
.lwd-snote:empty { display: none; }
/* the same player, as the Android app: a phone you can use */
.lwd-mode { display: inline-flex; gap: 4px; margin-top: 30px; padding: 4px; border-radius: 999px; background: rgba(255, 255, 255, .06); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .12); }
.lwd-mode button { height: 38px; padding: 0 18px; border-radius: 999px; font: 700 14px/1 "Plus Jakarta Sans", sans-serif; color: rgba(255, 255, 255, .7); }
.lwd-mode button[aria-pressed="true"] { background: ${AMBER}; color: ${NIGHT}; }
.lwd.phone { width: 380px; max-width: 100%; height: 800px; margin: 22px auto 0; padding: 58px 20px 22px; grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) auto; gap: 14px; border-radius: 54px;
  box-shadow: inset 0 0 0 1.5px #4a4558, inset 0 0 0 11px #121018, inset 0 0 0 12.5px #2b2836, 0 50px 90px -34px rgba(0, 0, 0, .95); }
.lwd.phone::before { content: ""; position: absolute; z-index: 3; left: 50%; top: 26px; width: 13px; height: 13px; margin-left: -6.5px; border-radius: 50%; background: #05050a; box-shadow: 0 0 0 2px #1e1b27; }
.lwd.phone .lwd-bg { inset: 12px; border-radius: 42px; overflow: hidden; }
.lwd.phone .lwd-lyrics { grid-row: 1; height: 100%; min-height: 0; }
.lwd.phone .lwd-ln { font-size: 25px; padding: 8px 0; }
.lwd.phone .lwd-meta { grid-row: 2; display: grid; grid-template-columns: 48px 1fr; column-gap: 12px; align-items: center; }
.lwd.phone .lwd-cover { grid-row: 1 / 3; width: 48px; border-radius: 10px; box-shadow: none; }
.lwd.phone .lwd-title { margin: 0; font-size: 15px; } .lwd.phone .lwd-artist { font-size: 13px; }
.lwd.phone .lwd-seek, .lwd.phone .lwd-times, .lwd.phone .lwd-ctl, .lwd.phone .lwd-sound, .lwd.phone .lwd-spot, .lwd.phone .lwd-snote, .lwd.phone .lwd-cal { grid-column: 1 / -1; }
.lwd.phone .lwd-seek { margin-top: 10px; }
.lwd.phone .lwd-ctl { justify-content: center; margin-top: 6px; }
.lwd.phone .lwd-note, .lwd.phone .lwd-src { display: none; }
.lwd.phone .lwd-spot iframe { height: 160px; }
@media (max-width: 760px) { .lwd-mode { display: none; } }
@media (max-width: 760px) {
  .lwd-sound, .lwd-spot, .lwd-snote { grid-column: 1 / -1; }
  .lwd { grid-template-columns: 1fr; grid-template-rows: auto auto; gap: 14px; padding: 18px; }
  .lwd-lyrics { order: -1; height: 340px; min-height: 0; }
  .lwd-meta { display: grid; grid-template-columns: 52px 1fr; column-gap: 12px; align-items: center; }
  .lwd-cover { grid-row: 1 / 3; width: 52px; border-radius: 10px; box-shadow: none; }
  .lwd-title { margin-top: 0; font-size: 16px; }
  .lwd-artist { font-size: 13px; }
  .lwd-seek, .lwd-times, .lwd-ctl, .lwd-note, .lwd-src { grid-column: 1 / -1; }
  .lwd-ctl { justify-content: center; margin-top: 6px; }
  .lwd-note { font-size: 12px; text-align: center; }
  .lwd-src { display: none; }
  .lwd-ln { font-size: 24px; }
}
@media (prefers-reduced-motion: reduce) { .lwd-track, .lwd-ln { transition: none; } }
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

const fmt = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const engine = () => window.LyricWave ? Promise.resolve() : new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'lyricwave.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });

function player(host) {
  host.innerHTML = `<div class="lwd-mode" role="group" aria-label="Which app"><button type="button" data-m="desk" aria-pressed="true">Desktop app</button><button type="button" data-m="phone" aria-pressed="false">Android app</button></div>
  <div class="lwd" tabindex="0" role="region" aria-label="Lyric Wave, running on this page">
    <div class="lwd-bg" aria-hidden="true"></div>
    <div class="lwd-meta">
      <img class="lwd-cover" alt="" />
      <b class="lwd-title"></b><span class="lwd-artist"></span>
      <div class="lwd-seek" role="slider" aria-label="Position in the song" tabindex="-1"><i></i></div>
      <div class="lwd-times"><span class="n">0:00</span><span class="r">0:00</span></div>
      <div class="lwd-ctl">
        <button type="button" class="bk" aria-label="Back 10 seconds"><svg viewBox="0 0 16 16"><path d="M8 3V1L4 4l4 3V5a4 4 0 1 1-4 4H2a6 6 0 1 0 6-6z"/></svg></button>
        <button type="button" class="pp" aria-label="Play"><svg class="i-play" viewBox="0 0 16 16"><path d="M4 2v12l10-6z"/></svg><svg class="i-pause" viewBox="0 0 16 16"><path d="M4 2h3v12H4zM9 2h3v12H9z"/></svg></button>
        <button type="button" class="fw" aria-label="Forward 10 seconds"><svg viewBox="0 0 16 16"><path d="M8 3V1l4 3-4 3V5a4 4 0 1 0 4 4h2a6 6 0 1 1-6-6z"/></svg></button>
      </div>
      <button type="button" class="lwd-sound"${YT_MAP === null && !CAL ? ' hidden' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>Play with sound</button>
      <div class="lwd-spot"><div class="lwd-spot-in"></div></div>
      <p class="lwd-snote" aria-live="polite"></p>
      <div class="lwd-cal" hidden><p class="cq"></p><button type="button" class="ctap">Now</button><button type="button" class="n cskip">Skip</button><button type="button" class="n cundo">Undo</button><button type="button" class="n ccopy">Copy for Claude</button><output></output></div>
      <p class="lwd-note">Without sound, the words run on the song’s real timing. Click any line to jump there.</p>
      <span class="lwd-src"></span>
    </div>
    <div class="lwd-lyrics" aria-hidden="true"><div class="lwd-track"></div><p class="lwd-status">Finding the lyrics…</p></div>
  </div>`;
  const $ = q => host.querySelector(q);
  const box = $('.lwd'), track = $('.lwd-track'), status = $('.lwd-status'), bar = $('.lwd-seek i'), tN = $('.lwd-times .n'), tR = $('.lwd-times .r'), pp = $('.pp');
  let lines = [], els = [], words = [], dur = SONG.durationMs, t = 0, playing = false, last = 0, raf = 0, act = -2, rate = .014, inView = false, auto = true;
  let yt = null, synced = false, map = YT_MAP ? YT_MAP.map(x => x.slice()) : [];   // YouTube, once it's playing
  // video time <-> lyrics time: straight lines between the tapped points, carried on past the ends
  const lerp = (x, pts, i, j) => { if (!pts.length) return x; if (pts.length === 1) return x - pts[0][i] + pts[0][j];
    let k = 0; while (k < pts.length - 2 && x > pts[k + 1][i]) k++;
    const p0 = pts[k], p1 = pts[k + 1], sl = (p1[j] - p0[j]) / ((p1[i] - p0[i]) || 1); return p0[j] + (x - p0[i]) * sl; };
  const v2a = v => lerp(v, map.slice().sort((a, b) => a[0] - b[0]), 0, 1);
  const a2v = a => lerp(a, map.slice().sort((x, y) => x[1] - y[1]), 1, 0);

  const setSong = (name, artist, cover, src) => {
    $('.lwd-title').textContent = name; $('.lwd-artist').textContent = artist;
    if (cover) { $('.lwd-cover').src = cover; $('.lwd-bg').style.setProperty('--art', `url('${cover}')`); }
    else $('.lwd-bg').style.background = `radial-gradient(circle at 20% 20%, ${INDIGO}, transparent 60%), radial-gradient(circle at 90% 80%, ${PLUM}, transparent 60%)`;
    $('.lwd-src').textContent = src;
  };
  function build() {
    track.innerHTML = ''; els = []; words = []; act = -2;
    lines.forEach(L => {
      const d = document.createElement('p'); d.className = 'lwd-ln' + (L.interlude ? ' gap' : ''); const ws = [];
      if (L.interlude) d.innerHTML = '<i></i><i></i><i></i>';
      else (L.orig || L.roman || '').split(/\s+/).filter(Boolean).forEach(w => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w + ' '; d.appendChild(s); ws.push({ el: s, n: w.length + 1, f: '' }); });
      d.addEventListener('click', () => { t = Math.max(0, L.t - 150); act = -2; toYT(); play(true); });
      track.appendChild(d); els.push(d); words.push(ws);
    });
    const r = []; lines.forEach((L, i) => { const n = lines[i + 1]; if (!L.interlude && n && n.t > L.t) r.push(((L.orig || '').length + 1) / (n.t - L.t)); });
    r.sort((a, b) => a - b); rate = r.length ? Math.max(.008, r[r.length >> 1]) : .014;
    status.textContent = ''; render(true);
  }
  function render(force) {
    bar.style.width = (Math.min(1, t / dur) * 100).toFixed(2) + '%';
    tN.textContent = fmt(t); tR.textContent = '-' + fmt(dur - t);
    if (!lines.length) return;
    let i = -1; for (let k = 0; k < lines.length; k++) { if (lines[k].t <= t + 100) i = k; else break; }
    if (i !== act || force) {
      act = i;
      els.forEach((el, k) => { const d = Math.abs(k - Math.max(0, i)); el.style.setProperty('--d', Math.min(4, d)); el.classList.toggle('far', d > 5); el.classList.toggle('on', k === i); });
      const el = els[Math.max(0, i)], H = track.parentElement.clientHeight;
      if (el) track.style.transform = `translateY(${(-el.offsetTop + H * .42 - el.offsetHeight / 2).toFixed(1)}px)`;
    }
    const L = lines[i], ws = words[i];
    if (L && ws && ws.length) {
      const nx = lines[i + 1], chars = ws.reduce((a, w) => a + w.n, 0);
      const end = Math.min(nx ? nx.t - 120 : L.t + 5000, L.t + Math.max(700, chars / rate), L.t + 9000);
      const p = Math.min(1, Math.max(0, (t - L.t) / Math.max(300, end - L.t)) * 1.06);
      let acc = 0; for (const w of ws) { const v = Math.min(1, Math.max(0, (p * chars - acc) / w.n)).toFixed(2); if (v !== w.f) { w.f = v; w.el.style.setProperty('--f', v); } acc += w.n; }
    }
  }
  function loop(now) {
    raf = 0; if (!playing) return;
    if (synced && yt && yt.getCurrentTime) t = Math.max(0, Math.min(dur, v2a(yt.getCurrentTime() * 1000))); else t += now - last;
    last = now;
    if (t >= dur) { t = dur; pause(); }
    render(); if (playing) raf = requestAnimationFrame(loop);
  }
  function play(user) { if (synced && yt && user) yt.playVideo(); if (user) auto = false; playing = true; box.classList.add('playing'); pp.setAttribute('aria-label', 'Pause'); last = performance.now(); if (t >= dur) t = 0; if (!raf) raf = requestAnimationFrame(loop); }
  function pause(user) { if (synced && yt && user) yt.pauseVideo(); if (user) auto = false; playing = false; box.classList.remove('playing'); pp.setAttribute('aria-label', 'Play'); render(); }
  const toYT = () => { if (synced && yt) yt.seekTo(Math.max(0, a2v(t)) / 1000, true); };
  const seek = d => { t = Math.max(0, Math.min(dur, t + d)); act = -2; toYT(); render(true); };
  host.querySelectorAll('.lwd-mode button').forEach(bt => bt.addEventListener('click', () => {
    const ph = bt.dataset.m === 'phone';
    host.querySelectorAll('.lwd-mode button').forEach(x => x.setAttribute('aria-pressed', String(x === bt)));
    box.classList.toggle('phone', ph); act = -2; requestAnimationFrame(() => render(true));
  }));
  pp.addEventListener('click', () => (playing ? pause(true) : play(true)));
  $('.bk').addEventListener('click', () => seek(-10000));
  $('.fw').addEventListener('click', () => seek(10000));
  const sk = $('.lwd-seek'); let drag = false;
  const at = e => { const r = sk.getBoundingClientRect(); t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur; act = -2; render(true); };
  sk.addEventListener('pointerdown', e => { drag = true; sk.setPointerCapture(e.pointerId); at(e); });
  sk.addEventListener('pointermove', e => { if (drag) at(e); });
  sk.addEventListener('pointerup', () => { if (drag) toYT(); drag = false; });
  box.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); playing ? pause(true) : play(true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); seek(-5000); } else if (e.key === 'ArrowRight') { e.preventDefault(); seek(5000); }
  });
  // it starts by itself when it comes into view, and rests when you scroll away
  new IntersectionObserver(es => es.forEach(en => { inView = en.isIntersecting; if (!lines.length) return; if (inView && auto && !playing) play(); else if (!inView && playing) { pause(); auto = true; } }), { threshold: .45 }).observe(box);
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) { pause(); auto = true; } });

  // sound: the official video, with the lyrics clock read straight from it
  const snote = $('.lwd-snote'), sbtn = $('.lwd-sound'), cal = $('.lwd-cal'), out = cal.querySelector('output'), cq = cal.querySelector('.cq');
  // calibration (only with ?calibrate=1): eight lines spread through the song; tap Now as each one starts
  let targets = [], ti = 0;
  const pickTargets = () => { const L = lines.filter(l => !l.interlude); targets = [0, .14, .28, .42, .56, .7, .84, .96].map(f => L[Math.min(L.length - 1, Math.round(f * (L.length - 1)))]); };
  const showCal = () => {
    cq.innerHTML = ti < targets.length ? `${ti + 1} of ${targets.length}. Tap Now when you hear: <b>\u201c${String(targets[ti].orig).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}\u201d</b>` : 'Done. Copy this and send it to Claude.';
    out.textContent = JSON.stringify(map.map(([v, a]) => [Math.round(v), a]));
  };
  sbtn.addEventListener('click', () => {
    sbtn.hidden = true; snote.textContent = 'Loading the song\u2026'; auto = false;
    if (CAL) { map = []; pickTargets(); ti = 0; t = 0; act = -2; cal.hidden = false; box.classList.add('cal'); showCal(); }
    const make = () => {
      yt = new YT.Player($('.lwd-spot-in'), { videoId: YT_VIDEO, width: '100%', height: 200, playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: e => { snote.textContent = ''; synced = true; e.target.seekTo(CAL ? 0 : Math.max(0, a2v(t)) / 1000, true); e.target.playVideo(); },
          onStateChange: e => { if (e.data === 1) { if (!playing) play(); } else if (e.data === 2 || e.data === 0) { if (playing) pause(); } }
        } });
    };
    if (window.YT && YT.Player) return make();
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (prev) prev(); make(); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
    sc.onerror = () => { snote.textContent = 'The song could not load here, so the words keep their own time.'; sbtn.hidden = false; };
    document.head.appendChild(sc);
  });
  cal.querySelector('.ctap').addEventListener('click', () => {
    if (!yt || ti >= targets.length) return;
    map.push([yt.getCurrentTime() * 1000, targets[ti].t]); ti++; act = -2; showCal();
  });
  cal.querySelector('.cskip').addEventListener('click', () => { if (ti < targets.length) { ti++; showCal(); } });
  cal.querySelector('.cundo').addEventListener('click', () => { if (map.length) { map.pop(); ti = Math.max(0, ti - 1); act = -2; showCal(); } });
  cal.querySelector('.ccopy').addEventListener('click', e => {
    const b = e.currentTarget, txt = out.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy for Claude'; }, 1800); }, () => { b.textContent = 'Select the numbers below'; });
  });

  setSong(SONG.name, SONG.artists.join(', '), SONG.cover, '');
  engine().then(() => window.LyricWave.getLyrics(SONG)).then(r => {
    if (!r || r.kind !== 'synced' || !r.lines.length) throw new Error('none');
    lines = r.lines; dur = SONG.durationMs; $('.lwd-src').textContent = 'Synced lyrics from LRCLIB, matched by the Lyric Wave engine';
    const first = lines.find(l => !l.interlude); t = first ? Math.max(0, first.t - 1500) : 0;
    build(); if (inView && auto) play();
  }).catch(() => {
    lines = FALLBACK.lines; dur = FALLBACK.durationMs; t = 1500;
    setSong(FALLBACK.name, FALLBACK.artist, '', 'LRCLIB could not be reached, so these are the app’s own demo lines');
    build(); if (inView && auto) play();
  });
}
(window.WIDGETS = window.WIDGETS || {})['lyric-wave'] = player;

/* ── the page wears the brand ── */
if (isLW()) {
  document.documentElement.classList.add('lw-page');
  const dress = () => {
    const h1 = document.querySelector('.cs-top h1'); if (!h1) return false;
    if (!h1.querySelector('.lw-wm')) {
      h1.innerHTML = `<img class="lw-ic" src="images/lyricwave/icon.svg" alt="" /><span class="lw-wm">${h1.textContent.trim()}</span>`;
      requestAnimationFrame(() => requestAnimationFrame(() => h1.classList.add('lit')));
    }
    document.querySelectorAll('.cs-reel img, .cs-fig:not(.phone) img, .cs-pairs img').forEach(im => { if (im.closest('.lw-win') || im.closest('.lwd')) return; const w = document.createElement('span'); w.className = 'lw-win'; w.innerHTML = '<span class="lw-bar" aria-hidden="true"><i></i><i></i><i></i><span>Lyric Wave</span></span>'; im.replaceWith(w); w.appendChild(im); });
    document.querySelectorAll('.cs-fig.phone img, .cs-phones img').forEach(im => { if (im.parentElement.classList.contains('lw-device')) return; const d = document.createElement('span'); d.className = 'lw-device'; d.innerHTML = '<i class="lw-btnL" aria-hidden="true"></i>'; im.replaceWith(d); d.appendChild(im); });
    const w = document.querySelector('[data-widget="lyric-wave"]'); if (w) { const sec = w.closest('section'); if (sec) sec.id = 'try'; }
    // claims are sung into view
    const heads = [...document.querySelectorAll('.cs-beat h2')].filter(h => !h.dataset.fw);
    heads.forEach(h => { h.dataset.fw = 1; h.innerHTML = h.textContent.split(/(\s+)/).map(x => /^\s+$/.test(x) ? x : `<span class="fw">${x}</span>`).join(''); });
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      const ws = [...en.target.querySelectorAll('.fw')];
      ws.forEach((s, k) => { s.style.transitionDelay = (k * .16) + 's'; });
      en.target.classList.add('sung');
      setTimeout(() => en.target.classList.add('done'), ws.length * 160 + 700);
    }), { threshold: .6 });
    heads.forEach(h => io.observe(h));
    return true;
  };
  if (!dress()) { const mo = new MutationObserver(() => { if (dress()) mo.disconnect(); }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
}
})();
