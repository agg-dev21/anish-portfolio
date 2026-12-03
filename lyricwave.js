/* Lyric Wave's lyrics engine, from the Lyric Wave app (src/translit.js and src/lyrics.js), bundled for the browser.
   Same LRCLIB lookup, same-song checks and Hinglish romanisation as the app. Genius is left out: browsers can't read it. */
(() => {
const M = {};
const require = n => M[n.replace('./', '')];
const def = (name, fn) => { const module = { exports: {} }; fn(module, module.exports); M[name] = module.exports; };
def('translit', function (module, exports) {
'use strict';
// Devanagari to casual Roman ("Hinglish") transliteration, the way Hindi lyrics
// are usually written online: schwa deletion applied, common short words
// spelled the way people actually type them.

const CONS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'l', 'व': 'v',
  'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h'
};
// consonant + nukta (U+093C)
const NUKTA = { 'क': 'q', 'ख': 'kh', 'ग': 'g', 'ज': 'z', 'ड': 'r', 'ढ': 'rh', 'फ': 'f', 'य': 'y' };
// precomposed nukta letters U+0958..U+095F
const PRE = {
  'क़': 'q', 'ख़': 'kh', 'ग़': 'g', 'ज़': 'z',
  'ड़': 'r', 'ढ़': 'rh', 'फ़': 'f', 'य़': 'y'
};
const VOW = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ऍ': 'e'
};
const MATRA = {
  'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e'
};
const DIGITS = { '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9' };

// Whole-word overrides for very common words (how people usually type them)
const WORDS = {
  'का': 'ka', 'की': 'ki', 'के': 'ke', 'कि': 'ki', 'को': 'ko', 'से': 'se', 'में': 'mein', 'पर': 'par',
  'तू': 'tu', 'तो': 'toh', 'ये': 'yeh', 'यह': 'yeh', 'वो': 'woh', 'वह': 'woh', 'मैं': 'main', 'हूँ': 'hoon', 'हूं': 'hoon',
  'है': 'hai', 'हैं': 'hain', 'था': 'tha', 'थी': 'thi', 'थे': 'the', 'और': 'aur', 'भी': 'bhi', 'ही': 'hi',
  'नहीं': 'nahin', 'नही': 'nahi', 'ना': 'na', 'जो': 'jo', 'सब': 'sab', 'हम': 'hum', 'तुम': 'tum',
  'मेरा': 'mera', 'मेरी': 'meri', 'मेरे': 'mere', 'तेरा': 'tera', 'तेरी': 'teri', 'तेरे': 'tere',
  'क्यों': 'kyun', 'क्यूँ': 'kyun', 'क्यूं': 'kyun', 'दिल': 'dil', 'जब': 'jab', 'तब': 'tab', 'अब': 'ab',
  'कोई': 'koi', 'कुछ': 'kuch', 'बस': 'bas', 'फिर': 'phir', 'ऐसे': 'aise', 'जैसे': 'jaise'
};

const isCons = (c) => CONS[c] !== undefined || PRE[c] !== undefined;
const VIRAMA = '्';
const NUKTA_CH = '़';

function parseWord(w) {
  const ch = Array.from(w);
  const units = [];
  let i = 0;

  const readMarks = (u) => {
    while (i < ch.length) {
      const c = ch[i];
      if (c === 'ँ' || c === 'ं') { u.nasal = true; i++; }
      else if (c === 'ः') { u.visarga = true; i++; }
      else if (c === NUKTA_CH || c === '‍' || c === '‌') { i++; }
      else break;
    }
  };

  while (i < ch.length) {
    const c = ch[i];
    if (isCons(c)) {
      const u = { cons: [], vowel: null, inherent: false, nasal: false, visarga: false };
      for (;;) {
        const cc = ch[i];
        let s;
        if (PRE[cc] !== undefined) { s = PRE[cc]; i++; }
        else {
          s = CONS[cc]; i++;
          if (ch[i] === NUKTA_CH) { s = NUKTA[cc] || s; i++; }
        }
        u.cons.push(s);
        if (ch[i] === VIRAMA) {
          i++;
          if (i < ch.length && isCons(ch[i])) continue; // conjunct, keep reading
          u.vowel = ''; // trailing virama: no vowel
        }
        break;
      }
      if (u.cons.join('') === 'jn' && ch[i - 1] !== VIRAMA) u.cons = ['gy']; // ज्ञ
      if (u.vowel === null && MATRA[ch[i]] !== undefined) { u.vowel = MATRA[ch[i]]; i++; }
      if (u.vowel === null) { u.vowel = 'a'; u.inherent = true; }
      readMarks(u);
      units.push(u);
    } else if (VOW[c] !== undefined) {
      i++;
      const u = { cons: [], vowel: VOW[c], inherent: false, nasal: false, visarga: false };
      readMarks(u);
      units.push(u);
    } else {
      i++;
    }
  }
  return units;
}

function deleteSchwas(units) {
  const n = units.length;
  if (n < 2) return;
  const last = units[n - 1];
  if (last.inherent && !last.nasal && !last.visarga) { last.vowel = ''; last.inherent = false; }
  for (let i = n - 2; i >= 1; i--) {
    const u = units[i];
    if (!u.inherent || u.nasal || u.visarga || u.cons.length !== 1) continue;
    const prev = units[i - 1];
    const next = units[i + 1];
    if (prev.vowel === '' || prev.nasal) continue;      // would create a cluster
    if (next.vowel === '' || next.cons.length > 1) continue;
    u.vowel = ''; u.inherent = false;
  }
}

function emit(units) {
  let out = '';
  units.forEach((u, k) => {
    let v = u.vowel;
    // Word-final long vowels are normally typed short in Roman lyrics:
    // sapna, duniya, zindagi, kahaani -> kahani
    if (k === units.length - 1 && units.length > 1 && !u.nasal && u.cons.length) {
      if (v === 'aa') v = 'a';
      else if (v === 'ee') v = 'i';
    }
    out += u.cons.join('') + v;
    if (u.nasal) {
      const nx = units[k + 1];
      const first = nx && nx.cons.length ? nx.cons[0] : '';
      out += /^(p|ph|b|bh|m)$/.test(first) ? 'm' : 'n';
    }
    if (u.visarga) out += 'h';
  });
  return out;
}

function translitWord(w) {
  if (WORDS[w]) return WORDS[w];
  const units = parseWord(w);
  deleteSchwas(units);
  return emit(units);
}

const DEVA_RUN = /[ऀ-ॣॱ-ॿ]+/g;

function hasDevanagari(s) { return /[ऀ-ॿ]/.test(s || ''); }
function hasGurmukhi(s) { return /[\u0A00-\u0A7F]/.test(s || ''); }

// Gurmukhi and Devanagari sit in parallel Unicode blocks (U+0A00 vs U+0900), so most letters
// map across directly; then the Hindi romaniser does the rest. Punjabi-only marks handled here.
function gurmukhiToDevanagari(str) {
  let out = '';
  const chars = [...str];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i], cp = ch.codePointAt(0);
    if (cp < 0x0A00 || cp > 0x0A7F) { out += ch; continue; }
    if (cp === 0x0A70) { out += '\u0902'; continue; }            // tippi -> anusvara
    if (cp === 0x0A71) {                                          // addak: double the next consonant
      const nx = chars[i + 1];
      if (nx) { const d = String.fromCodePoint(nx.codePointAt(0) - 0x100); out += d + '\u094D'; }
      continue;
    }
    if (cp === 0x0A72 || cp === 0x0A73) continue;                 // vowel carriers (iri/ura) -> vowel sign follows
    if (cp === 0x0A74) { out += ' ek onkar '; continue; }
    if (cp === 0x0A75) { out += '\u094D\u092F'; continue; }       // yakash -> half ya
    out += String.fromCodePoint(cp - 0x100);
  }
  return out;
}
function hasArabicScript(s) { return /[؀-ۿ]/.test(s || ''); }

function transliterateLine(line) {
  if (hasGurmukhi(line)) line = gurmukhiToDevanagari(line);
  if (!hasDevanagari(line)) return line;
  let s = line.replace(/[।॥]/g, '').replace(/[०-९]/g, (d) => DIGITS[d]);
  s = s.replace(DEVA_RUN, (w) => translitWord(w));
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/ee(?=[aeiou])/g, 'iy'); // kuree-e -> kuriye, pee-e -> piye
  return s.charAt(0).toUpperCase() + s.slice(1);
}

module.exports = { transliterateLine, translitWord, hasDevanagari, hasGurmukhi, hasArabicScript };

});
def('genius', function (module) { module.exports = { findRomanization: async () => null }; });
def('lyrics', function (module, exports) {
'use strict';
// Lyrics lookup via LRCLIB (free, open, time-synced lyrics database).
// For Hindi songs it first looks for an already-romanized version online,
// and falls back to transliterating the Devanagari lyrics locally.

const { transliterateLine, hasDevanagari, hasGurmukhi, hasArabicScript } = require('./translit');
const genius = require('./genius');

const BASE = 'https://lrclib.net/api';
const UA = 'LyricWave/1.0 (personal desktop lyric viewer)';
const cache = new Map();

async function getJson(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const res = await fetch(url, { signal: ctl.signal });   // browsers set their own User-Agent
    getJson.answered = true;
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
  finally { clearTimeout(timer); }
}

// "Tum Hi Ho - From "Aashiqui 2"" -> "Tum Hi Ho"
function cleanTitle(name) {
  return String(name || '')
    .replace(/\s*[-–]\s*(from|remaster|remastered|live|version|radio|single|feat|with|unplugged|reprise|lofi|slowed|reverb).*$/i, '')
    .replace(/\s*[\(\[].*?[\)\]]\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseLrc(lrc) {
  const out = [];
  for (const raw of String(lrc || '').split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)];
    if (!stamps.length) continue;
    const text = raw.replace(/\[[^\]]*\]/g, '').trim();
    for (const m of stamps) {
      const t = (Number(m[1]) * 60 + Number(m[2].replace(':', '.'))) * 1000;
      out.push({ t: Math.round(t), text });
    }
  }
  out.sort((a, b) => a.t - b.t); // stable: keeps file order for equal stamps
  return stripTranslations(out);
}

// ---------- translations ----------
// Some LRCLIB entries add an English translation under each line, either with the same
// timestamp ("[00:12.17] (You make rounds...)") or as bracketed English lines. Drop them.
const EN = new Set("i you me my your the a an is are am was were be to of and in on it that this for with love heart can not dont don't cant can't will just like when what so we our they all know want feel never always only i'm you're".split(' '));
function looksEnglish(text) {
  const w = text.toLowerCase().replace(/[^a-z'\s]/g, ' ').split(/\s+/).filter(Boolean);
  if (w.length < 3) return false;
  return w.filter((x) => EN.has(x)).length / w.length >= 0.3;
}
const bracketed = (t) => /^\s*[(\[].*[)\]]\s*$/.test(t);
function translationShare(parsed) {
  const lines = parsed.filter((p) => p.text);
  if (!lines.length) return 0;
  let dup = 0;
  for (let i = 1; i < lines.length; i++) if (lines[i].t === lines[i - 1].t) dup++;
  return dup / lines.length;
}
// credit lines some sources put in as if they were lyrics ("作词 : ...", "Composer: ...")
const PROVIDED = /^\s*(lyrics\s+)?(provided|transcribed|synced|synchronized|subtitles|lrc|uploaded|edited)\s+by\b/i;
const CREDIT = /^\s*(作词|作曲|编曲|制作人|制作|混音|和声|作詞|編曲|lyrics?\s*by|lyricist|lyrics|composer|composed\s*by|music\s*by|music|written\s*by|writer|producer|produced\s*by|arranged\s*by|arranger|mixed\s*by|mastered\s*by|singer|vocals?)\s*[:：]/i;
const CJK = /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/;
function stripTranslations(parsed) {
  const cjkSong = parsed.filter((p) => p.text && CJK.test(p.text)).length > parsed.length * 0.5;
  parsed = parsed.filter((p) => !(p.text && (CREDIT.test(p.text) || PROVIDED.test(p.text) || (!cjkSong && CJK.test(p.text)))));
  const out = [];
  for (const p of parsed) {
    const prev = out[out.length - 1];
    if (prev && p.t === prev.t && p.text && prev.text) continue; // second line on the same stamp
    out.push(p);
  }
  // bracketed lines on their own timestamps are ad-libs ("(gang gang)"): keep them
  return out;
}

const scriptOf = (text) => (hasDevanagari(text) ? 'devanagari' : hasGurmukhi(text) ? 'gurmukhi' : hasArabicScript(text) ? 'arabic' : 'latin');
const romanisable = (sc) => sc === 'devanagari' || sc === 'gurmukhi';

// ---------- strict matching: never show another song's lyrics ----------
const normT = (x) => cleanTitle(x).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/&/g, ' and ').replace(/[^a-z0-9ऀ-ॿ]+/g, ' ').trim();
function titleMatches(a, b) {
  const x = normT(a), y = normT(b);
  if (!x || !y) return false;
  if (x === y) return true;
  // allow small extras like "pt 2" or a subtitle, but the shorter must be most of the longer
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  return l.startsWith(s) && s.length >= l.length * 0.6;
}
function artistMatches(name, artists) {
  const a = normT(name);
  if (!a) return false;
  return artists.some((x) => { const n = normT(x); return n && (a.includes(n) || n.includes(a)); });
}
function isSameSong(c, track) {
  if (!titleMatches(c.trackName, track.name)) return false;
  if (!artistMatches(c.artistName, track.artists)) return false;
  if (c.duration && Math.abs(c.duration * 1000 - track.durationMs) > 4000) return false;
  return true;
}

// ---------- new releases: assume no real lyrics yet unless the song is huge ----------
// LRCLIB is user-submitted; brand-new songs often get guessed lyrics before official ones exist.
const NEW_DAYS = 14, POPULAR_MIN = 65;
// Unsynced lyrics are only trusted for songs that have been out a while (guesses cluster on new releases).
function oldEnoughForPlain(track) {
  if (!track.releaseDate) return false;
  const d = Date.parse(track.releaseDate.length === 4 ? track.releaseDate + '-01-01' : track.releaseDate.length === 7 ? track.releaseDate + '-01' : track.releaseDate);
  return Number.isFinite(d) && Date.now() - d > 60 * 86400000;
}
function tooNewToTrust(track) {
  if (!track.releaseDate || track.releasePrecision !== 'day') return false;
  const days = (Date.now() - Date.parse(track.releaseDate + 'T00:00:00Z')) / 86400000;
  if (!(days >= 0 && days < NEW_DAYS)) return false;
  return !(typeof track.popularity === 'number' && track.popularity >= POPULAR_MIN);
}

function candidateScore(c, track) {
  let s = 0;
  const durDiff = Math.abs((c.duration || 0) * 1000 - track.durationMs);
  s -= durDiff / 1000;
  const a = (c.artistName || '').toLowerCase();
  if (track.artists.some((x) => a.includes(x.toLowerCase()) || x.toLowerCase().includes(a))) s += 4;
  if (cleanTitle(c.trackName).toLowerCase() === cleanTitle(track.name).toLowerCase()) s += 4;
  if (c.syncedLyrics) s += 3;
  // prefer versions without translation lines mixed in
  if (c.syncedLyrics) {
    const raw = [];
    for (const line of String(c.syncedLyrics).split(/\r?\n/)) {
      const m = line.match(/^\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/);
      if (m) raw.push({ t: m[1] + ':' + m[2], text: line.replace(/\[[^\]]*\]/g, '').trim() });
    }
    if (translationShare(raw) > 0.2) s -= 6;
  }
  return s;
}

async function findCandidates(track) {
  const title = cleanTitle(track.name);
  const artist = track.artists[0] || '';
  const list = [];
  const seen = new Set();
  const add = (arr) => {
    if (!Array.isArray(arr)) return;
    for (const c of arr) if (c && !seen.has(c.id)) { seen.add(c.id); list.push(c); }
  };

  const exact = await getJson(`${BASE}/get?${new URLSearchParams({
    track_name: track.name, artist_name: artist, album_name: track.album || '',
    duration: String(Math.round(track.durationMs / 1000))
  })}`);
  if (exact && exact.id) add([exact]);

  // Spotify often lists the composer first (e.g. Pritam) while the lyrics are filed under the
  // singer, so search by every credited artist, not just the first one.
  const artists = track.artists.slice(0, 3);
  const results = await Promise.all([
    ...artists.map((a) => getJson(`${BASE}/search?${new URLSearchParams({ track_name: title, artist_name: a })}`)),
    getJson(`${BASE}/search?${new URLSearchParams({ q: `${title} ${artist}` })}`)
  ]);
  results.forEach(add);
  const usable = () => list.filter((c) => !c.instrumental && c.syncedLyrics && isSameSong(c, track));
  // nothing usable yet (empty entries don't count): widen to a title-only search
  if (!usable().length) {
    // full name too: "Kabira" alone returns the original song and buries "Kabira (Encore)"
    const [a, b] = await Promise.all([
      getJson(`${BASE}/search?${new URLSearchParams({ q: track.name })}`),
      track.name !== title ? getJson(`${BASE}/search?${new URLSearchParams({ q: title })}`) : null
    ]);
    add(a); add(b);
  }

  // some entries are labelled "synced" but have no timestamps: treat those as plain text
  for (const c of list) {
    if (c.syncedLyrics && parseLrc(c.syncedLyrics).filter((p) => p.text).length < 4) {
      c.plainLyrics = c.plainLyrics || c.syncedLyrics;
      c.syncedLyrics = null;
    }
  }
  return list.filter((c) => !c.instrumental && (c.syncedLyrics || c.plainLyrics) && isSameSong(c, track));
}

// ---------- lyrics you paste in yourself ----------
// Cleans text copied from a lyrics site: section labels, "You might also like" suggestion
// blocks, contributor/embed lines.
function cleanPasted(text) {
  const out = [];
  let skipping = false;
  for (let line of String(text || '').split(/\r?\n/)) {
    line = line.trim();
    if (/^you might also like/i.test(line)) { skipping = true; continue; }
    if (/^\[[^\]]*\]$/.test(line)) { skipping = false; if (out.length && out[out.length - 1] !== '') out.push(''); continue; }
    if (skipping) continue;
    if (/^\d+\s*contributors?/i.test(line) || /^(embed|translations?|romanization|read more)$/i.test(line) || /lyrics$/i.test(line) && out.length === 0) continue;
    if (!line && (!out.length || out[out.length - 1] === '')) continue;
    out.push(line.replace(/\s*\[[^\]]*\]\s*/g, ' ').trim());
  }
  while (out.length && out[out.length - 1] === '') out.pop();
  return out;
}

// "pisha(aye counting)(aye aye)" -> "pisha (aye counting) (aye aye)"
const tidy = (s) => s.replace(/(\S)\(/g, '$1 (').replace(/\)(\S)/g, ') $1').replace(/\s{2,}/g, ' ').trim();

// Untimed lyrics get estimated timing so they can use the normal view (one line in focus,
// smooth scrolling). Lines are spread over the song: longer lines get more time, a blank line
// (a section break) leaves a pause. Marked approx, so the app lights whole lines (no word fill).
function estimateTiming(lines, durationMs) {
  const dur = durationMs || 200000;
  const start = Math.max(4000, dur * 0.06), end = dur * 0.95;
  const weights = lines.map((l) => (l.blank ? 2.2 : 0.9 + (l.orig || '').length * 0.055));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const out = [];
  let acc = 0;
  lines.forEach((l, i) => {
    const t = Math.round(start + (acc / total) * (end - start));
    acc += weights[i];
    if (l.blank) { if (out.length && !out[out.length - 1].interlude) out.push({ t, interlude: true }); return; }
    out.push({ ...l, t });
  });
  if (out.length && !out[0].interlude && out[0].t > 4000) out.unshift({ t: 0, interlude: true });
  return out;
}
function asApproxSynced(plainResult, durationMs) {
  return { ...plainResult, kind: 'synced', approx: true, lines: estimateTiming(plainResult.lines, durationMs) };
}

function customResult(text) {
  const kept = cleanPasted(text);
  if (kept.filter(Boolean).length < 4) return null;
  const script = scriptOf(kept.join(' '));
  const lines = kept.map((s) => (s ? { orig: tidy(s), roman: romanisable(script) ? tidy(transliterateLine(s)) : undefined } : { blank: true }));
  return { kind: 'plain', lines, script, romanSource: romanisable(script) ? 'auto' : 'none', source: 'Your lyrics', custom: true };
}

function finalizeLines(parsed) {
  // Turn empty-text stamps into interlude markers and add intro / long-gap markers.
  const lines = [];
  for (const p of parsed) {
    if (!p.text) {
      if (lines.length && !lines[lines.length - 1].interlude) lines.push({ t: p.t, interlude: true });
      continue;
    }
    lines.push({ t: p.t, orig: p.text });
  }
  if (lines.length && !lines[0].interlude && lines[0].t > 4000) lines.unshift({ t: 0, interlude: true });
  const withGaps = [];
  lines.forEach((l, i) => {
    withGaps.push(l);
    const next = lines[i + 1];
    if (next && !l.interlude && next.t - l.t > 12000) withGaps.push({ t: l.t + 7000, interlude: true });
  });
  return withGaps;
}

// Map Genius (unsynced) romanized lines onto synced line timing.
// Only accepted when the line counts are close enough to trust the mapping.
function alignRoman(lines, romanLines) {
  const idx = lines.map((l, i) => (l.interlude ? -1 : i)).filter((i) => i >= 0);
  const N = idx.length, G = romanLines.length;
  if (N < 4 || Math.abs(G - N) > Math.max(2, Math.round(N * 0.08))) return null;
  const out = lines.map((l) => ({ ...l }));
  idx.forEach((li, k) => {
    const j = N === 1 ? 0 : Math.round((k * (G - 1)) / (N - 1));
    out[li].roman = romanLines[j];
  });
  return out;
}

// A "Song Title - Artist" line at the very top is a header, not a lyric.
function dropHeader(lines, track) {
  const t = normT(track.name);
  for (let i = 0; i < Math.min(3, lines.length); i++) {
    const l = lines[i];
    if (l.interlude || !(l.orig || l.roman)) continue;
    const txt = [l.orig, l.roman].filter(Boolean).join(' ');
    const n = normT(txt);
    if (t && n.includes(t) && (/ - /.test(txt) || track.artists.some((a) => n.includes(normT(a))))) { lines.splice(i, 1); i--; }
  }
  return lines;
}

async function getLyrics(track, custom) {
  const key = track.id;
  if (custom) { const c = customResult(custom); if (c) return asApproxSynced(c, track.durationMs); }
  if (cache.has(key)) return cache.get(key);

  let result = { kind: 'none', lines: [], script: 'latin', romanSource: 'none' };
  try {
    const geniusP = genius.findRomanization(cleanTitle(track.name), track.artists[0] || '').catch(() => null);
    const cands = tooNewToTrust(track) ? [] : await findCandidates(track);
    const pool = cands.slice().sort((a, b) => candidateScore(b, track) - candidateScore(a, track));
    // Only synced lyrics are used. Unsynced-only entries are where the guesses live,
    // so those songs get the vinyl screen instead.
    const best = pool.find((c) => c.syncedLyrics);
    const plainBest = !best && oldEnoughForPlain(track) ? pool.find((c) => c.plainLyrics) : null;

    if (best) {
      const synced = !!best.syncedLyrics;
      const sample = (best.syncedLyrics || best.plainLyrics || '');
      const script = scriptOf(sample);
      let lines;
      let romanSource = 'none';

      if (synced) {
        lines = dropHeader(finalizeLines(parseLrc(best.syncedLyrics)), track);
        const g = await geniusP;
        const aligned = g ? alignRoman(lines, g.lines) : null;
        if (aligned) {
          // Best case: Genius Romanizations (Hinglish), aligned to the synced timing
          lines = aligned;
          romanSource = 'genius';
          result = { kind: 'synced', lines, script, romanSource };
        } else if (romanisable(script) || script === 'arabic') {
          // 1) Look for an already-romanized synced version online
          const romanCand = pool.find((c) => c.id !== best.id && c.syncedLyrics && scriptOf(c.syncedLyrics) === 'latin');
          let romanParsed = romanCand ? parseLrc(romanCand.syncedLyrics).filter((p) => p.text) : [];
          // an English translation is not a romanisation: skip entries that read as English
          if (romanParsed.filter((p) => looksEnglish(p.text)).length > romanParsed.length * 0.4) romanParsed = [];
          const origCount = lines.filter((l) => !l.interlude).length;
          const okRatio = romanParsed.length / Math.max(1, origCount);
          if (romanCand && okRatio > 0.7 && okRatio < 1.4) {
            const origOnly = lines.filter((l) => !l.interlude);
            const roman = finalizeLines(romanParsed);
            lines = roman.map((l) => {
              if (l.interlude) return l;
              let near = null, nd = 1800;
              for (const o of origOnly) { const d = Math.abs(o.t - l.t); if (d < nd) { nd = d; near = o; } }
              return { t: l.t, roman: l.orig, orig: near ? near.orig : null };
            });
            romanSource = 'online';
          } else if (romanisable(script)) {
            // 2) Transliterate locally (Hindi or Punjabi script)
            lines = lines.map((l) => (l.interlude ? l : { t: l.t, orig: l.orig, roman: transliterateLine(l.orig) }));
            romanSource = 'auto';
          }
        }
        lines = dropHeader(lines.map((l) => (l.interlude ? l : { ...l, orig: l.orig || l.roman })), track);
        if (romanSource !== 'genius') result = { kind: 'synced', lines, script, romanSource };
      } else {
        const plain = best.plainLyrics.split(/\r?\n/).map((s) => s.trim());
        const isDev = script === 'devanagari';
        lines = plain.map((s) => (s ? { orig: s, roman: isDev ? transliterateLine(s) : undefined } : { blank: true }));
        result = { kind: 'plain', lines, script, romanSource: isDev ? 'auto' : 'none' };
      }
      result.source = `LRCLIB: ${best.trackName} - ${best.artistName}`;
    } else if (plainBest) {
      // No timed version: show the words as a page that scrolls along with the song
      const raw = cleanPasted(plainBest.plainLyrics); // also drops [Verse 1: ...] headers
      const kept = stripTranslations(raw.map((text, i) => ({ t: i, text }))).map((p) => p.text);
      const script = scriptOf(kept.join(' '));
      const lines = dropHeader(kept.map((s) => (s ? { orig: s, roman: romanisable(script) ? transliterateLine(s) : undefined } : { blank: true })), track);
      if (lines.filter((l) => l.orig).length >= 4) {
        result = asApproxSynced({ kind: 'plain', lines: lines.map((l) => (l.orig ? { ...l, orig: tidy(l.orig), roman: l.roman && tidy(l.roman) } : l)), script, romanSource: romanisable(script) ? 'auto' : 'none', source: `LRCLIB (not synced): ${plainBest.trackName} - ${plainBest.artistName}` }, track.durationMs);
      }
    }
  } catch (e) {
    result = { kind: 'error', lines: [], script: 'latin', romanSource: 'none', message: String(e.message || e) };
  }

  // nothing answered at all (offline, blocked or rate-limited): say so, and try again next time
  if (result.kind === 'none' && !getJson.answered) result = { kind: 'error', lines: [], script: 'latin', romanSource: 'none', message: 'unreachable' };
  getJson.answered = false;
  if (result.kind !== 'error') cache.set(key, result);
  return result;
}

module.exports = { getLyrics, parseLrc, cleanTitle, cleanPasted, customResult, estimateTiming, asApproxSynced, titleMatches, artistMatches, isSameSong };

});
window.LyricWave = Object.assign({}, M.lyrics, { transliterateLine: M.translit.transliterateLine });
})();
