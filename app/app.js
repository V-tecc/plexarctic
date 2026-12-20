'use strict';
/* Custom Plex player – browser version 0.3.
   Everything is drawn on a 1920x1080 stage and driven by the keyboard like a TV remote:
   arrows move, Enter selects, Esc/Backspace goes back, Space pauses in the player. */

const APP = 'PLEX arctic';
/* PLEX:arctic wordmark (Archivo Expanded Black + Orbitron), outlined so it needs no font. */
const LOGO = '<svg class="logo" viewBox="-4.6 30.6 549.5 86.1" role="img" aria-label="PLEX:arctic"><path fill="currentColor" d="M8.2 112.0V34.9H70.2Q77.8 34.9 83.6 38.3Q89.4 41.7 92.7 47.8Q95.9 53.9 95.9 61.9Q95.9 70.1 92.6 76.2Q89.3 82.4 83.5 85.7Q77.7 89.1 70.2 89.1H35.9V112.0ZM35.9 70.0H62.4Q66.7 70.0 68.8 67.9Q70.8 65.9 70.8 62.0Q70.8 59.3 69.9 57.6Q68.9 55.8 67.1 54.9Q65.2 54.0 62.4 54.0H35.9ZM102.9 112.0V34.9H130.5V90.8H180.5V112.0ZM188.7 112.0V34.9H271.0V54.0H216.4V64.0H263.5V82.2H216.4V92.8H271.9V112.0ZM275.8 112.0 312.5 72.2 279.2 34.9H314.9L330.0 53.1H330.9L347.0 34.9H379.7L346.1 71.1L382.8 112.0H347.2L328.8 90.2H327.8L308.7 112.0Z"/><path class="logo-colon" d="M396.5 112.0V107.0H401.4V112.0ZM396.5 94.8V89.8H401.4V94.8Z"/><path fill="currentColor" d="M421.7 112.0Q420.4 112.0 419.2 111.3Q418.1 110.6 417.5 109.5Q416.8 108.4 416.8 107.0V98.9H435.1V95.0Q435.1 94.6 434.8 94.3Q434.5 94.0 434.2 94.0H416.8V89.9H434.3Q435.6 89.9 436.8 90.6Q437.9 91.2 438.6 92.4Q439.2 93.5 439.2 94.9V112.0ZM421.9 107.8H435.1V102.7H420.9V106.9Q420.9 107.3 421.2 107.6Q421.5 107.8 421.9 107.8ZM443.4 112.0V94.9Q443.4 93.5 444.1 92.4Q444.8 91.3 445.9 90.6Q447.0 89.9 448.4 89.9H460.7V94.0H448.5Q448.1 94.0 447.8 94.3Q447.5 94.6 447.5 95.0V112.0ZM468.7 112.0Q467.4 112.0 466.3 111.3Q465.2 110.6 464.5 109.5Q463.8 108.4 463.8 107.0V94.9Q463.8 93.5 464.5 92.4Q465.2 91.3 466.3 90.6Q467.4 89.9 468.7 89.9H486.1V94.0H468.9Q468.5 94.0 468.2 94.3Q467.9 94.6 467.9 95.0V106.9Q467.9 107.3 468.2 107.6Q468.5 107.8 468.9 107.8H486.2V112.0ZM495.0 112.0Q493.6 112.0 492.5 111.3Q491.4 110.6 490.7 109.5Q490.1 108.4 490.1 107.0V83.0H494.2V89.9H503.2V94.0H494.2V106.9Q494.2 107.3 494.4 107.6Q494.7 107.8 495.1 107.8H503.2V112.0ZM507.0 112.0V89.9H511.2V112.0ZM507.0 86.8V82.7H511.2V86.8ZM520.7 112.0Q519.3 112.0 518.2 111.3Q517.1 110.6 516.4 109.5Q515.7 108.4 515.7 107.0V94.9Q515.7 93.5 516.4 92.4Q517.1 91.3 518.2 90.6Q519.3 89.9 520.7 89.9H538.1V94.0H520.8Q520.4 94.0 520.1 94.3Q519.9 94.6 519.9 95.0V106.9Q519.9 107.3 520.1 107.6Q520.4 107.8 520.8 107.8H538.2V112.0Z"/></svg>';
const VERSION = '0.85.3';

/* ---------- storage and settings ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('pp.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('pp.' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
  del(k) { try { localStorage.removeItem('pp.' + k); } catch (e) { /* ignore */ } }
};
let clientId = store.get('clientId', null);
if (!clientId) {
  clientId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
  store.set('clientId', clientId);
}
const S = {
  token: store.get('token', null),
  adminToken: store.get('adminToken', null),
  user: store.get('user', null),
  server: store.get('server', null),
  homeMode: 'spotlight',   /* the other home layouts are switched off for now */
  libView: store.get('libView', 'box'),
  epView: store.get('epView', 'cards'),
  lang: store.get('lang', 'en'),
  subLang: store.get('subLang', 'app'),
  quality: store.get('quality', 'orig'),
  subDraw: store.get('subDraw', false), /* draw text subtitles in the app instead of having the server burn them in */
  tmdb: store.get('tmdb', '') || ((window.PRESET && window.PRESET.tmdb) || ''),
  ytPage: store.get('ytPage', '') || ((window.PRESET && window.PRESET.ytPage) || ''),
  fanartKey: store.get('fanartKey', '') || ((window.PRESET && window.PRESET.fanart) || ''),
  clearart: store.get('clearart', 'on'),
  auddKey: store.get('auddKey', '') || ((window.PRESET && window.PRESET.audd) || ''),
  font: store.get('font', 'Questrial'),
  forceDirect: store.get('forceDirect', false),
  audioMode: store.get('audioMode', 'surround'),   /* 'surround' (the TV decodes Dolby) or 'stereo' (Plex mixes down) */
  speakers: store.get('speakers', store.get('audioMode', 'surround') === 'stereo' ? '2.0' : '5.1'), /* what the sound system has: '2.0', '5.1' or '7.1' */
  audioBoost: store.get('audioBoost', 100),         /* Plex's volume boost when converting: 100 none, 200, 300 */
  account: store.get('account', null),
  theme: store.get('theme', 'dark'),
  accent: store.get('accent', 'color'),
  showMissing: store.get('showMissing', false),
  calView: store.get('calView', 'week'),
  titleStyle: store.get('titleStyle', 'logo'),
  seasonStyle: store.get('seasonStyle', 'picker'),
  playerStyle: 'frame', /* the player's controls: 'frame' (compact, a floating panel; the default) or 'grid' (full width, like the guide); each profile's own */
  /* Plex's own trailers first (no adverts, they play in the app); YouTube when Plex has none. Moved over once. */
  trailerSrc: (store.get('trailerMig1', false) ? store.get('trailerSrc', 'plex') : (store.set('trailerMig1', true), store.set('trailerSrc', 'plex'), 'plex')),
  ytWhere: store.get('ytWhere', 'app'),   /* 'app' (inside PLEX:arctic) or 'yt' (the YouTube app, with your own account) */   /* 'logo' (title logos where there is one) or 'text' */
  calMode: store.get('calMode', 'tv'),          /* 'tv' (your shows) or 'movies' (cinema releases) */
  calHidden: store.get('calHidden', []),        /* shows left out of the calendar */
  calExtra: store.get('calExtra', []),          /* shows added by hand: { id (TVmaze), name, image, year } */
  movieRegion: store.get('movieRegion', 'SE')
};
/* Settings that belong to the person watching (Plex Home profile), not to the TV: which shows the calendar
   follows. Each profile keeps its own; the first profile to open this version keeps the list from before. */
function userKey(k) { return k + '.' + (S.user && S.user.id ? S.user.id : 'owner'); }
/* anything drawn outside the views that depends on the language */
function applyLangChange() { try { document.documentElement.lang = S.lang; } catch (e) { /* ignore */ } }
function loadUserPrefs() {
  const mine = (k, def) => {
    const v = store.get(userKey(k), null);
    if (v != null) return v;
    if (!store.get(k + '.split', false)) { store.set(k + '.split', true); const old = store.get(k, def); store.set(userKey(k), old); return old; }
    return def;
  };
  /* language and subtitle language are each profile's own; a profile that never chose gets this device's */
  const ownLang = store.get(userKey('lang'), null), ownSub = store.get(userKey('subLang'), null);
  if (ownLang) S.lang = ownLang; else S.lang = store.get('lang', 'en');
  if (ownSub) S.subLang = ownSub; else S.subLang = store.get('subLang', 'app');
  /* the colour theme is each profile's own too */
  /* a profile that never chose gets this device's default, never the previous profile's choice */
  S.accent = store.get(userKey('accent'), null) || store.get('accent', 'color');
  S.theme = store.get(userKey('theme'), null) || store.get('theme', 'dark');
  S.bg = store.get(userKey('bg'), null) || 'match';
  S.btn = store.get(userKey('btn'), null) === 'accent' ? 'accent' : 'standard';
  S.seasonAccent = store.get(userKey('seasonAccent'), false) === true;
  S.playerStyle = store.get(userKey('playerStyle'), null) || 'frame';
  /* the look is each profile's own; a profile that never chose starts from what this TV had */
  S.font = store.get(userKey('font'), null) || store.get('font', 'Questrial');
  S.titleStyle = store.get(userKey('titleStyle'), null) || store.get('titleStyle', 'logo');
  S.seasonStyle = store.get(userKey('seasonStyle'), null) || store.get('seasonStyle', 'picker');
  S.clearart = store.get(userKey('clearart'), null) || store.get('clearart', 'on');
  try { if (typeof applyFont === 'function' && document.body) applyFont(); } catch (e) { /* drawn later */ }
  try { applyTheme(); } catch (e) { /* drawn later */ }
  S.calHidden = mine('calHidden', []);
  S.calExtra = mine('calExtra', []);
  try { if (radar && radar.shows) radar.next = radarNext(); } catch (e) { /* not set up yet */ }
}
loadUserPrefs();
/* 'Questrial' is the theme's own font: Questrial for normal text, Roboto for anything bold. The rest are alternatives. */
const FONTS = ['Questrial', 'Manrope', 'Manrope Bold', 'Inter Tight', 'Barlow', 'Roboto', 'Roboto Condensed', 'IBM Plex Sans', 'Outfit'];
if (store.get('fontv', 0) < 2 || !FONTS.includes(S.font)) { S.font = 'Questrial'; store.set('font', 'Questrial'); store.set('fontv', 2); }
/* Fonts: Google Fonts by name, or your own file placed in the fonts folder as custom.woff2 / custom.ttf / custom.otf.
   "Manrope Bold" is Manrope with every weight lifted one step. */
async function applyFont() {
  let name = S.font;
  document.getElementById('stage').classList.toggle('bold', name === 'Manrope Bold');
  document.getElementById('stage').classList.toggle('qst', name === 'Questrial');
  if (name === 'Manrope Bold') name = 'Manrope';
  const fallback = "'Segoe UI', system-ui, sans-serif";
  if (name === 'custom') {
    for (const f of ['fonts/custom.woff2', 'fonts/custom.woff', 'fonts/custom.ttf', 'fonts/custom.otf']) {
      try {
        const face = new FontFace('CustomFont', 'url(' + f + ')');
        await face.load();
        document.fonts.add(face);
        document.getElementById('stage').style.setProperty('--font', "'CustomFont', " + fallback);
        return true;
      } catch (e) { /* try the next file type */ }
    }
    return false;
  }
  if (name !== 'Inter Tight' && name !== 'Manrope' && name !== 'Questrial' && name !== 'Roboto' && !document.querySelector('link[data-font="' + name + '"]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.dataset.font = name;
    l.href = 'https://fonts.googleapis.com/css2?family=' + name.replace(/ /g, '+') + ':wght@300;400;500;600;700;800&display=swap';
    document.head.appendChild(l);
  }
  /* Questrial has no Cyrillic/Greek, so those letters fall back to Manrope */
  document.getElementById('stage').style.setProperty('--font', "'" + name + "', " + (name === 'Questrial' ? "'Manrope', " : '') + fallback);
  return true;
}
if (S.token && !S.adminToken) { S.adminToken = S.token; store.set('adminToken', S.token); }

const QUALITIES = [
  { id: 'orig' },
  { id: 'q20', br: 20000, res: '1920x1080', label: '20 Mbps · 1080p' },
  { id: 'q12', br: 12000, res: '1920x1080', label: '12 Mbps · 1080p' },
  { id: 'q8', br: 8000, res: '1920x1080', label: '8 Mbps · 1080p' },
  { id: 'q4', br: 4000, res: '1280x720', label: '4 Mbps · 720p' },
  { id: 'q2', br: 2000, res: '1280x720', label: '2 Mbps · 720p' },
  { id: 'q1', br: 1500, res: '720x480', label: '1.5 Mbps · 480p' }
];
const SORTS = [
  { id: 'added', key: 'addedAt:desc', label: 'sortAdded' },
  { id: 'title', key: 'titleSort', label: 'sortTitle' },
  { id: 'released', key: 'originallyAvailableAt:desc', label: 'sortReleased' },
  { id: 'rating', key: 'audienceRating:desc', label: 'sortRating' },
  { id: 'watched', key: 'lastViewedAt:desc', label: 'sortWatched' }
];

/* ---------- text ---------- */
function t(key, vars) {
  let s = (TEXT[S.lang] && TEXT[S.lang][key]) || TEXT.en[key] || key;
  if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
  return s;
}
function lang() { return LANGS.find((l) => l.code === S.lang) || LANGS[0]; }
function qLabel(id) { const q = QUALITIES.find((x) => x.id === id) || QUALITIES[0]; return q.id === 'orig' ? t('original') : q.label; }

/* ---------- helpers ---------- */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function hhmm(d) { return d.toLocaleTimeString(lang().locale, { hour: '2-digit', minute: '2-digit', hour12: false }); }
function dateLong(d) { return d.toLocaleDateString(lang().locale, { weekday: 'long', day: 'numeric', month: 'long' }); }
function durText(ms) {
  if (!ms) return '';
  const m = Math.round(ms / 60000);
  const h = Math.floor(m / 60);
  return h ? h + ' h ' + (m % 60) + ' min' : m + ' min';
}
/* ---------- a film's series: the collection it belongs to (Back to the Future, Part II, Part III…) ---------- */
const seriesCache = { secs: {}, kids: {} };
async function filmSeries(m) {
  if (!m || m.type !== 'movie' || !(m.Collection || []).length || !m.librarySectionID) return null;
  const sid = m.librarySectionID;
  let c = seriesCache.secs[sid];
  if (!c || Date.now() - c.at > 600000) {
    c = seriesCache.secs[sid] = { at: Date.now(), list: ((await api('/library/sections/' + sid + '/collections', { 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 2000 })).Metadata || []) };
  }
  const names = m.Collection.map((x) => String(x.tag).toLowerCase());
  /* the film's smallest collection with at least two films is its series (a big "Marvel" one comes second) */
  const mine = c.list.filter((x) => names.includes(String(x.title).toLowerCase()) && Number(x.childCount || 2) >= 2 && Number(x.childCount || 2) <= 40)
    .sort((a, b) => Number(a.childCount || 99) - Number(b.childCount || 99));
  for (const col of mine.slice(0, 3)) {
    let k = seriesCache.kids[col.ratingKey];
    if (!k || Date.now() - k.at > 600000) {
      k = seriesCache.kids[col.ratingKey] = { at: Date.now(), items: ((await api('/library/collections/' + col.ratingKey + '/children', { 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 60 })).Metadata || []).filter((x) => x.type === 'movie') };
    }
    const when = (x) => x.originallyAvailableAt || (x.year ? x.year + '-06-30' : '9999');
    const items = k.items.slice().sort((a, b) => (when(a) < when(b) ? -1 : when(a) > when(b) ? 1 : 0));
    const i = items.findIndex((x) => String(x.ratingKey) === String(m.ratingKey));
    if (i >= 0 && items.length >= 2) return { title: col.title, key: col.ratingKey, items: items, index: i, next: items[i + 1] || null };
  }
  return null;
}
/* ---------- subtitle timing ---------- */
/* Plex's own Auto-sync (server side, Plex Pass + voice activity data): on unless the profile switched it off */
function autoSyncOn() { return store.get(userKey('subAutoSync'), true) !== false; }
const canAuto = (s) => !!s && (s.canAutoSync === true || s.canAutoSync === 1 || s.canAutoSync === '1');
/* a film's saved timing for one subtitle: o = moved by hand (s), segs = pieces found by "sync to another subtitle" */
function subSyncGet(rk, id) { const v = store.get('subsync.' + rk + '.' + id, null); return v && v.segs ? v : { o: (v && v.o) || 0, segs: [{ s: 0, k: 1, o: 0 }] }; }
function subSyncSet(rk, id, v) { if (!v || (!v.o && v.segs.length === 1 && v.segs[0].k === 1 && !v.segs[0].o)) store.del('subsync.' + rk + '.' + id); else store.set('subsync.' + rk + '.' + id, v); }
function subSyncMap(x, v) { let g = v.segs[0]; for (const q of v.segs) if (x >= q.s) g = q; return x * g.k + g.o + (v.o || 0); }
function syncText(sec) { const v = Math.round(sec * 10) / 10; return (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toFixed(1) + ' s'; }
/* Lines up one subtitle (src) to another that is in sync with the film (ref), from when their lines start and stop:
   first the best overall shift and speed (24/25 fps differences), then the places where the shift jumps
   (an ad break, a different cut), each piece with its own shift. */
function subAlign(src, ref) {
  if (src.length < 10 || !ref.length) return null;
  const R = [];
  ref.slice().sort((x, y) => x.a - y.a).forEach((c) => { const l = R[R.length - 1]; if (l && c.a <= l[1]) l[1] = Math.max(l[1], c.b); else R.push([c.a, c.b]); });
  /* how much the (moved) lines overlap the reference's lines, in seconds */
  const score = (list, k, o) => {
    let lo = 0, hi = R.length;
    const a0 = list[0].a * k + o;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (R[mid][1] <= a0) lo = mid + 1; else hi = mid; }
    let j = lo, tot = 0;
    for (const c of list) {
      const a = c.a * k + o, b = c.b * k + o;
      while (j < R.length && R[j][1] <= a) j++;
      for (let q = j; q < R.length && R[q][0] < b; q++) tot += Math.min(b, R[q][1]) - Math.max(a, R[q][0]);
    }
    return tot;
  };
  /* prior: a piece's shift is taken far from the overall one only when it clearly fits better there */
  const bestOff = (list, k, from, to, prior) => {
    const pen = (o) => (prior == null ? 1 : 1 - Math.min(0.15, Math.abs(o - prior) * 0.002));
    let b = { sc: -1, o: 0, raw: 0 };
    for (let o = from; o <= to; o += 0.5) { const raw = score(list, k, o), sc = raw * pen(o); if (sc > b.sc) b = { sc: sc, o: o, raw: raw }; }
    const c = b.o;
    for (let o = c - 0.6; o <= c + 0.6; o += 0.05) { const raw = score(list, k, o), sc = raw * pen(o); if (sc > b.sc) b = { sc: sc, o: o, raw: raw }; }
    return b;
  };
  /* 1) speed: a 24/25 fps difference stretches everything; only taken when it clearly fits better */
  const ks = [1, 25 / 23.976, 23.976 / 25, 24 / 23.976, 23.976 / 24, 25 / 24, 24 / 25];
  const g1 = bestOff(src, 1, -150, 150);
  let k = 1, g = g1;
  for (const kk of ks.slice(1)) { const b = bestOff(src, kk, -150, 150); if (b.sc > g.sc * 1.08 && b.sc > g1.sc * 1.08) { k = kk; g = b; } }
  /* 2) the shift piece by piece (60 lines at a time), so jumps (an ad break, another cut) show up */
  const C = 60, chunks = [];
  for (let i = 0; i < src.length; i += C) {
    const part = src.slice(i, Math.min(src.length, i + C));
    if (part.length < 20 && chunks.length) { chunks[chunks.length - 1].to = src.length; break; }
    chunks.push({ from: i, to: i + part.length, o: bestOff(part, k, g.o - 200, g.o + 200, g.o).o });
  }
  /* a single piece that disagrees with both neighbours (which agree) is a mistake */
  for (let i = 1; i < chunks.length - 1; i++) {
    const p = chunks[i - 1].o, n = chunks[i + 1].o;
    if (Math.abs(p - n) < 0.6 && Math.abs(chunks[i].o - p) > 0.6) chunks[i].o = (p + n) / 2;
  }
  const segs = [];
  chunks.forEach((c) => { const l = segs[segs.length - 1]; if (l && Math.abs(l.o - c.o) < 0.6) l.to = c.to; else segs.push({ from: c.from, to: c.to, o: c.o }); });
  segs.forEach((sg) => { const part = src.slice(sg.from, sg.to); sg.o = bestOff(part, k, sg.o - 1, sg.o + 1).o; });
  /* 3) where exactly each jump is: the line that splits the two shifts best */
  const starts = ref.map((c) => c.a).sort((x, y) => x - y);
  const near = (x) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (starts[mid] < x) lo = mid + 1; else hi = mid; } let d = Math.abs(starts[lo] - x); if (lo > 0) d = Math.min(d, Math.abs(starts[lo - 1] - x)); return d; };
  const hit = (c, o) => near(c.a * k + o) < 0.4;
  for (let n = 1; n < segs.length; n++) {
    const A = segs[n - 1], B = segs[n];
    const lo = Math.max(A.from + 1, B.from - C), hi = Math.min(B.to - 1, B.from + C);
    let best = B.from, bestN = -1;
    for (let cut = lo; cut <= hi; cut++) {
      let cnt = 0;
      for (let i = lo - 1; i < cut; i++) if (hit(src[i], A.o)) cnt++;
      for (let i = cut; i <= hi; i++) if (hit(src[i], B.o)) cnt++;
      if (cnt > bestN) { bestN = cnt; best = cut; }
    }
    A.to = best; B.from = best;
  }
  let matched = 0;
  segs.forEach((sg) => { for (let i = sg.from; i < sg.to; i++) if (hit(src[i], sg.o)) matched++; });
  return { segs: segs.map((sg, n) => ({ s: n ? src[sg.from].a - 0.01 : 0, k: k, o: Math.round(sg.o * 1000) / 1000 })), matched: matched, total: src.length, k: k, o: Math.round(segs[0].o * 10) / 10, shifts: segs.length - 1 };
}
/* the player's times: "33 min 59 s", and "1 h 12 min" past an hour */
function longTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
  return h ? h + ' h ' + m + ' min' : m + ' min ' + String(s).padStart(2, '0') + ' s';
}
function leftText(item) {
  if (!item.duration || !item.viewOffset) return '';
  return t('left', { t: durText(item.duration - item.viewOffset) });
}
function seasonsText(n) { return n ? (n === 1 ? t('seasonN1') : t('seasonsN', { n: n })) : ''; }
function tc(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h ? h + ':' + p(m) + ':' + p(s) : m + ':' + p(s);
}
function epCode(it) { return 'S' + (it.parentIndex != null ? it.parentIndex : '?') + ' E' + (it.index != null ? it.index : '?'); }
function resLabel(r) {
  if (!r) return '';
  r = String(r).toLowerCase();
  if (r === '4k') return '4K';
  if (r === 'sd') return 'SD';
  return r.toUpperCase().endsWith('P') ? r.toUpperCase() : r + 'P';
}
function sourceTags(file) {
  const f = String(file || '');
  const out = [];
  if (/remux/i.test(f)) out.push('REMUX');
  if (/blu-?ray|bdrip|brrip|bdremux/i.test(f)) out.push('BLURAY');
  else if (/web-?dl/i.test(f)) out.push('WEB-DL');
  else if (/web-?rip/i.test(f)) out.push('WEBRIP');
  else if (/hdtv/i.test(f)) out.push('HDTV');
  else if (/dvd/i.test(f)) out.push('DVD');
  return out;
}
function mediaTags(m) {
  const media = m && m.Media && m.Media[0];
  if (!media) return [];
  const out = [];
  const r = resLabel(media.videoResolution);
  if (r) out.push(r);
  if (media.videoProfile && /hdr|dv|dolby/i.test(media.videoProfile)) out.push('HDR');
  if (media.audioChannels >= 6) out.push(media.audioChannels >= 8 ? '7.1' : '5.1');
  const part = media.Part && media.Part[0];
  return out.concat(sourceTags(part && part.file));
}
function tagsHTML(list, strong) {
  return list.map((x) => '<span class="tag' + (strong && strong.includes(x) ? ' strong' : '') + '">' + esc(x) + '</span>').join('');
}

/* ---------- Plex requests ---------- */
function plexParams(extra) {
  const p = new URLSearchParams({
    'X-Plex-Product': APP,
    'X-Plex-Version': VERSION,
    'X-Plex-Client-Identifier': clientId,
    'X-Plex-Platform': 'Chrome',
    'X-Plex-Device': 'Browser',
    'X-Plex-Device-Name': 'Custom player',
    'X-Plex-Language': S.lang
  });
  Object.entries(extra || {}).forEach(([k, v]) => { if (v != null) p.set(k, v); });
  return p.toString();
}
async function fetchText(url, opts) {
  opts = opts || {};
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeout || 15000);
  try {
    const r = await fetch(url, { method: opts.method || 'GET', headers: { Accept: opts.accept || 'application/json' }, signal: ctrl.signal });
    const txt = await r.text();
    if (!r.ok) { const err = new Error('The server answered ' + r.status + '.'); err.status = r.status; throw err; }
    return txt;
  } finally {
    clearTimeout(timer);
  }
}
async function getJSON(url, opts) { const txt = await fetchText(url, opts); return txt ? JSON.parse(txt) : {}; }
function tvURL(path, extra, token) { return 'https://plex.tv' + path + '?' + plexParams(Object.assign({ 'X-Plex-Token': token || S.token }, extra)); }
function pmsURL(path, extra) {
  const sep = path.includes('?') ? '&' : '?';
  return S.server.uri + path + sep + plexParams(Object.assign({ 'X-Plex-Token': S.server.token }, extra));
}
async function api(path, extra) {
  const j = await getJSON(pmsURL(path, extra));
  return j.MediaContainer || {};
}
function imgURL(path, w, h) {
  if (!path) return '';
  if (/^(https?:|data:|file:|local\/)/.test(path)) return path;
  return S.server.uri + '/photo/:/transcode?' + new URLSearchParams({ width: w, height: h, minSize: 1, upscale: 1, url: path, 'X-Plex-Token': S.server.token });
}
/* Plex answers some account endpoints only in XML; read either form. */
function parseRecords(txt, tag) {
  txt = (txt || '').trim();
  if (txt.startsWith('{') || txt.startsWith('[')) {
    const j = JSON.parse(txt);
    if (Array.isArray(j)) return j;
    const mc = j.MediaContainer || j;
    return mc[tag] || mc[tag.toLowerCase() + 's'] || j.users || [];
  }
  const doc = new DOMParser().parseFromString(txt, 'application/xml');
  return Array.from(doc.getElementsByTagName(tag)).map((el) => {
    const o = {};
    Array.from(el.attributes).forEach((a) => { o[a.name] = a.value; });
    return o;
  });
}

/* Pictures that fail to load (missing on the server, network hiccup) are hidden, so the grey placeholder
   shows instead of the browser's broken-image icon and frame. */
document.addEventListener('error', (e) => {
  const el = e.target;
  if (el && el.tagName === 'IMG' && !el.classList.contains('broken')) {
    el.classList.add('broken');
    el.removeAttribute('alt');
    el.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  }
}, true);
/* ---------- stage scaling ---------- */
const stage = $('#stage');
/* Samsung TVs apply a default security policy that ignores style="…" written in the page's HTML (it only allows
   styles set from code). That made progress bars full width and let the fanart cover titles on the TV. So every
   style attribute that appears is re-applied from code, which the policy allows. */
(function () {
  const apply = (el) => { const v = el.getAttribute('style'); if (v && el.style.cssText !== v) el.style.cssText = v; };
  const scan = (root) => { if (root.nodeType !== 1) return; if (root.hasAttribute('style')) apply(root); root.querySelectorAll('[style]').forEach(apply); };
  try {
    new MutationObserver((list) => { list.forEach((m) => m.addedNodes.forEach(scan)); }).observe(document.body, { childList: true, subtree: true });
    scan(document.body);
  } catch (e) { /* very old engines: nothing to do */ }
})();
function viewSize() {
  /* the TV can report the window size late or in a different unit; take the most reliable one available */
  const vv = window.visualViewport;
  const w = (vv && vv.width) || document.documentElement.clientWidth || window.innerWidth;
  const h = (vv && vv.height) || document.documentElement.clientHeight || window.innerHeight;
  return { w: w, h: h };
}
function fit() {
  const v = viewSize();
  if (!v.w || !v.h) return;
  const s = Math.min(v.w / 1920, v.h / 1080);
  stage.style.transformOrigin = '50% 50%';
  stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  /* one real screen pixel, so hairlines never vanish when the stage is scaled down */
  stage.style.setProperty('--px', Math.max(1, 1 / s).toFixed(3) + 'px');
}
window.addEventListener('resize', fit);
if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
window.addEventListener('load', fit);
fit();
setTimeout(fit, 300);
setTimeout(fit, 1500);
/* ---------- toast ---------- */
let toastTimer = null;
function toast(msg, ms) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms || 4500);
}

/* ---------- clock ---------- */
function clockHTML(light, style) {
  return '<div class="clock' + (light ? ' light' : '') + '"' + (style ? ' style="' + style + '"' : '') + '><div class="t" data-clock="t"></div><div class="d" data-clock="d"></div></div>';
}
function tickClock() {
  const now = new Date();
  $$('[data-clock="t"]').forEach((el) => { el.textContent = hhmm(now); });
  $$('[data-clock="d"]').forEach((el) => { el.textContent = dateLong(now); });
}
setInterval(tickClock, 10000);

/* ---------- views, actions, focus and modals ---------- */
const viewEl = $('#view');
const acts = new Map();
let actSeq = 0;
function A(fn) { const id = 'a' + (++actSeq); acts.set(id, fn); return id; }

let current = null;
const stack = [];
let viewSeq = 0;
let cleanup = null;
let lastPlayback = null;   /* the last episode played: { key, show, next, done, at } */
let keyHandler = null;
let focused = null;
let modalReturn = null;
let modalArt = null;
const stillCache = new Map(), stillTried = new Set(); /* TMDB pictures for episodes not in the library */
const sub2Cache = new Map(); /* second-subtitle lines already fetched, kept for the session */
/* the last few second subtitles are also kept on the TV, since pulling one out of a video file is slow */
function sub2Store(key, txt) {
  try {
    const idx = JSON.parse(localStorage.getItem('pp.sub2idx') || '[]');
    if (txt == null) return localStorage.getItem('pp.sub2txt.' + key);
    const next = [key].concat(idx.filter((k) => k !== key));
    next.slice(8).forEach((k) => localStorage.removeItem('pp.sub2txt.' + k));
    localStorage.setItem('pp.sub2txt.' + key, txt);
    localStorage.setItem('pp.sub2idx', JSON.stringify(next.slice(0, 8)));
  } catch (e) { /* storage full or unavailable: fine, it is only a cache */ }
  return null;
} /* box art shown at the left of popups opened from an item's page or the player */

function render(html) {
  viewEl.innerHTML = html;
  if (typeof wtBadge === 'function') setTimeout(wtBadge, 0);
  document.documentElement.lang = S.lang;
  tickClock();
}
function go(fn, args) {
  if (current) { current.focusKey = focused && focused.dataset.key; stack.push(current); }
  current = { fn: fn, args: args || [] };
  run();
}
function replaceView(fn, args) { current = { fn: fn, args: args || [] }; stack.length = 0; run(); }
function back() {
  /* Home, scrolled down: Back goes up to the top first; only from the top does it ask about leaving */
  if (current && current.fn === viewHome && !modalOpen()) {
    {
      const sc = $('.homescroll', viewEl) || $('.scroll', viewEl);
      const atTop = (!sc || sc.scrollTop < 20) && (!focused || /^nav-/.test(focused.dataset.key || '') || focused.closest('nav, .tabsnav, .top'));
      if (!atTop) {
        const first = $('[data-key="nav-home"]', viewEl) || $('[data-key="sp-play"]', viewEl);
        if (sc) sc.scrollTop = 0;
        if (first) setFocus(first, true);
        if (sc) sc.scrollTop = 0;
        return;
      }
    }
  }
  if (!stack.length) { confirmExit(); return; }
  current = stack.pop();
  run();
}
/* Back on the home screen asks before leaving the app; "No" is selected */
/* Back on the home screen asks before leaving; with "Switch profile when leaving" on, the chosen profiles are
   offered right there (a PIN is still asked for where a profile has one) */
let homeUsersCache = null;
async function homeUsers() {
  if (homeUsersCache && Date.now() - homeUsersCache.at < 10 * 60000) return homeUsersCache.list;
  const list = parseRecords(await fetchText(tvURL('/api/home/users', {}, S.adminToken), { timeout: 5000 }), 'User');
  homeUsersCache = { at: Date.now(), list: list };
  return list;
}
const userProtected = (u) => u.protected === true || u.protected === '1' || u.protected === 1;
async function confirmExit() {
  if (modalOpen()) return;
  let offer = [];
  if (store.get('exitSwitch', false) && S.adminToken) {
    try {
      const pick = (store.get('exitSwitchUsers', []) || []).map(String);
      const cur = S.user ? String(S.user.id) : null;
      const all = await Promise.race([homeUsers(), new Promise((r) => setTimeout(() => r([]), 3000))]);
      const owner = all.find((u) => u.admin === true || u.admin === '1' || u.admin === 1);
      offer = all.filter((u) => String(u.id) !== (cur || String(owner && owner.id)) && (!pick.length || pick.includes(String(u.id))));
    } catch (e) { offer = []; }
  }
  if (modalOpen()) return;
  gradSheet(openModal(sheetHeader(t('exitTitle'), '') + '<div class="optlist">' +
    optionRow('ex-no', t('exitNo'), [], false, A(() => closeModal())) +
    offer.map((u) => optionRow('ex-u' + u.id, t('switchTo', { s: u.title || u.username || '?' }), userProtected(u) ? ['PIN'] : [], false,
      A(() => { closeModal(true); if (userProtected(u)) go(viewPin, [u]); else switchUser(u, ''); }))).join('') +
    optionRow('ex-yes', t('exitYes'), [], false, A(() => { closeModal(true); if (window.tvExit) window.tvExit(); else toast(t('exitPc'), 3000); })) +
    '</div>', 'ex-no'));
}
function rerun() {
  current.focusKey = focused && focused.dataset.key;
  /* settings keep their place: a change redraws them without jumping back to the top */
  if (current.fn === viewSettings) { const p = $('#setpane', viewEl); setTop = p ? p.scrollTop : 0; }
  run();
}
function run() {
  viewSeq++;
  if (typeof clearFilmTint === 'function') clearFilmTint();
  if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
  keyHandler = null;
  focused = null;
  modalReturn = null;
  modalArt = null;
  acts.clear();
  Promise.resolve(current.fn.apply(null, current.args)).catch((e) => showError(e));
}
function initFocus(preferKey, root) {
  root = root || viewEl;
  const key = preferKey || (current && current.focusKey);
  let el = key ? $('.f[data-key="' + CSS.escape(key) + '"]', root) : null;
  if (!el) el = $('.f[data-default]', root) || $('.f:not(.crumb)', root) || $('.f', root);
  if (el) setFocus(el, true);
}
/* Keep the selected item in view. Vertical scrolling is done here (instantly on the TV, where smooth
   scrolling stutters); items near the top of a page scroll it right back to the top, and leaving a page
   for the top bar does the same, so the page never stays half scrolled. */
/* bring something to the middle of its own scrolling box (never the page or stage around it: the TV's browser
   would scroll those too with scrollIntoView, and the whole screen ends up offset) */
function scrollToCenter(el) {
  const sc = el && el.closest('.scroll, .dscroll, .dllist, .mbody, .side');
  if (!sc) return;
  const r = el.getBoundingClientRect(), sr = sc.getBoundingClientRect();
  const k = sr.height / sc.clientHeight || 1;
  const mid = (r.top + r.height / 2 - sr.top) / k + sc.scrollTop;
  sc.scrollTop = Math.max(0, mid - sc.clientHeight / 2);
}
function scrollToFocus(el, instant) {
  /* the frame around everything never scrolls (the browser may have moved it when something got focus) */
  [document.documentElement, document.body, stage, viewEl].forEach((x) => { if (x && (x.scrollTop || x.scrollLeft)) { x.scrollTop = 0; x.scrollLeft = 0; } });
  const sc = el.closest('.scroll, .dscroll, .dllist, .mbody, .side');
  const smooth = !instant && !window.IS_TV;
  if (!sc) {
    $$('.scroll, .dscroll', viewEl).forEach((x) => { if (x.scrollTop && !x.closest('.modal')) x.scrollTop = 0; });
    return;
  }
  /* horizontal rows: let the browser bring the item in sideways, then restore the vertical position */
  const keep = sc.scrollTop;
  const row = el.closest('.hrow, .tabs.compact');
  if (row && row.classList.contains('controw')) {
    /* Continue watching moves a whole card at a time, so four full cards are always in view */
    const cards = Array.from(row.children), i = cards.indexOf(el);
    const step = el.offsetWidth + 28, per = Math.max(1, Math.round((row.clientWidth - 48 + 28) / step));
    let first = Math.round(row.scrollLeft / step);
    if (i < first) first = i; else if (i > first + per - 1) first = i - per + 1;
    row.scrollLeft = first * step;
  } else if (row) {
    const r = el.getBoundingClientRect(), rr = row.getBoundingClientRect();
    if (r.left < rr.left || r.right > rr.right) row.scrollLeft += (r.left < rr.left ? r.left - rr.left - 40 : r.right - rr.right + 40) / (rr.width / row.clientWidth || 1);
  }
  sc.scrollTop = keep;
  const r = el.getBoundingClientRect(), sr = sc.getBoundingClientRect();
  const k = sr.height / sc.clientHeight || 1; /* the stage is scaled: convert screen pixels to page pixels */
  const top = (r.top - sr.top) / k + sc.scrollTop;
  const bottom = (r.bottom - sr.top) / k + sc.scrollTop;
  let target = sc.scrollTop;
  const pad = 90;
  if (top < sc.scrollTop + pad) target = top - pad;
  else if (bottom > sc.scrollTop + sc.clientHeight - pad) target = bottom - sc.clientHeight + pad;
  if (top < sc.clientHeight * 0.55 || el.closest('.spottop')) target = 0; /* the banner at the top of Home always shows whole */
  target = Math.max(0, target);
  if (Math.abs(target - sc.scrollTop) < 2) return;
  if (smooth && sc.scrollTo) sc.scrollTo({ top: target, behavior: 'smooth' }); else sc.scrollTop = target;
}
function setFocus(el, instant) {
  if (!el) return;
  if (focused && focused !== el) focused.classList.remove('focus');
  focused = el;
  el.classList.add('focus');
  /* fields marked data-okfocus only open the keyboard when OK is pressed, so you can move past them */
  if (el.tagName === 'INPUT' && !el.hasAttribute('data-okfocus')) el.focus(); else if (document.activeElement && document.activeElement.tagName === 'INPUT') document.activeElement.blur();
  scrollToFocus(el, instant);
  if (el.dataset.onfocus && acts.has(el.dataset.onfocus)) acts.get(el.dataset.onfocus)(el);
  if (homeFocusHook) homeFocusHook(el);
}
function visible(el) {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && el.style.visibility !== 'hidden';
}
function movePick(dir, a, list) {
  const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let best = null, bestScore = Infinity;
  list.forEach((el) => {
    if (el === focused) return;
    const b = el.getBoundingClientRect();
    const bx = b.left + b.width / 2, by = b.top + b.height / 2;
    const dx = bx - ax, dy = by - ay;
    let primary, secondary;
    /* sideways distance counts from the nearest edges, so wide rows and narrow buttons above/below them line up */
    const gapX = Math.max(0, b.left - a.right, a.left - b.right);
    const gapY = Math.max(0, b.top - a.bottom, a.top - b.bottom);
    /* sideways moves only reach things that overlap horizontally if they're on the same line */
    if ((dir === 'r' || dir === 'l') && gapY > 0 && (dir === 'r' ? b.left < a.right - 2 : b.right > a.left + 2)) return;
    /* and up/down never goes to something beside it on the same line (e.g. a cast photo whose name runs to two lines) */
    if ((dir === 'd' || dir === 'u') && gapX > 0 && (dir === 'd' ? b.top < a.bottom - 2 : b.bottom > a.top + 2)) return;
    if (dir === 'r') { if (b.left < a.right - 2 && dx < 8) return; primary = Math.max(1, b.left - a.right + a.width / 2); secondary = gapY + Math.abs(dy) * 0.15; }
    if (dir === 'l') { if (b.right > a.left + 2 && dx > -8) return; primary = Math.max(1, a.left - b.right + a.width / 2); secondary = gapY + Math.abs(dy) * 0.15; }
    if (dir === 'd') { if (b.top < a.bottom - 2 && dy < 8) return; primary = Math.max(1, b.top - a.bottom + a.height / 2); secondary = gapX + Math.abs(dx) * 0.15; }
    if (dir === 'u') { if (b.bottom > a.top + 2 && dy > -8) return; primary = Math.max(1, a.top - b.bottom + a.height / 2); secondary = gapX + Math.abs(dx) * 0.15; }
    if (primary <= 0) return;
    /* left/right strongly prefer something on the same line over something diagonally below/above */
    const score = primary + secondary * 2.2 + ((dir === 'l' || dir === 'r') && gapY > 0 ? 600 : 0);
    if (score < bestScore) { bestScore = score; best = el; }
  });
  return best;
}
function move(dir) {
  const scope = $('.modal', viewEl) || viewEl;
  /* looking at every button and title on the page is slow on an older TV, so first only the group the selection
     is in (the keyboard, a grid of titles, a list); the whole page only when leaving it */
  const ok = focused && document.contains(focused) && scope.contains(focused) && visible(focused);
  const grp = ok ? focused.closest('.kgrid, .grid10, .grid3, .llist, .dllist, .optlist, .ssug') : null;
  let a = ok ? focused.getBoundingClientRect() : null;
  if (grp) {
    const hit = movePick(dir, a, $$('.f', grp).filter(visible));
    if (hit) { setFocus(hit); return true; }
    /* at the end of the titles built so far: build more and try again */
    const sc0 = grp.closest('.scroll') || grp;
    if ((dir === 'd' || dir === 'r') && sc0._more && sc0._more()) {
      const hit2 = movePick(dir, a, $$('.f', grp).filter(visible));
      if (hit2) { setFocus(hit2); return true; }
    }
  }
  const els = $$('.f', scope).filter(visible);
  if (!els.length) return false;
  if (!focused || !els.includes(focused)) { setFocus(els[0]); return true; }
  a = a || focused.getBoundingClientRect();
  const pick = (list) => movePick(dir, a, list);
  /* A block can say where leaving it in a direction should go (data-nav-l / -r / -u / -d = a list of
     data-keys): moves inside the block work as usual, and only leaving it uses the given target. */
  const box = focused.closest('[data-nav-' + dir + ']');
  if (box) {
    const inner = pick(els.filter((e) => box.contains(e)));
    if (inner) { setFocus(inner); return true; }
    const keys = box.getAttribute('data-nav-' + dir).split(',');
    for (const k of keys) {
      const el = els.find((e) => e.dataset.key === k.trim());
      if (el) { setFocus(el); return true; }
    }
  }
  /* inside a scrolling area, move within it first; only leave it (to the top bar) when nothing is left in it */
  const sc = focused.closest('.scroll, .dscroll');
  if (sc) {
    const inner = pick(els.filter((e) => sc.contains(e)));
    if (inner) { setFocus(inner); return true; }
  }
  const best = pick(els);
  if (best) { setFocus(best); return true; }
  return false;
}
function activate(el) {
  if (el && el.dataset.act && acts.has(el.dataset.act)) acts.get(el.dataset.act)(el);
}
function openModal(html, preferKey, full) {
  const had = modalOpen();
  closeModal(true);
  /* keep where to come back to when one popup replaces another (e.g. movie info → its trailer) */
  if (!had) modalReturn = (focused && document.contains(focused)) ? focused : (modalReturn && document.contains(modalReturn) ? modalReturn : focused);
  const el = document.createElement('aside');
  const art = !full && modalArt;
  el.className = 'side modal hide-scroll' + (full ? ' full' : '') + (art ? ' withart' : '');
  el.innerHTML = art ? '<div class="mart"><img src="' + esc(art) + '" alt=""></div><div class="mbody hide-scroll">' + html + '</div>' : html;
  viewEl.appendChild(el);
  initFocus(preferKey, el);
  return el;
}
function closeModal(silent) {
  const el = $('.modal', viewEl);
  if (!el) return false;
  el.remove();
  if (el._onclose) { try { el._onclose(); } catch (e) { /* ignore */ } }
  if (!silent && modalReturn && document.contains(modalReturn)) setFocus(modalReturn, true);
  if (!silent) modalReturn = null;
  return true;
}
function modalOpen() { return !!$('.modal', viewEl); }
function sheetHeader(title, note) {
  return '<div class="shead"><h2>' + esc(title) + '</h2>' + (note ? '<span class="count">' + esc(note) + '</span>' : '') + '</div>';
}
function subRow(s) {
  const tags = [];
  if (s.hearingImpaired || /sdh|hearing|\bcc\b/i.test(s.title || s.displayTitle || '')) tags.push('HI/CC');
  if (s.forced) tags.push('FORCED');
  if (s.codec) tags.push(String(s.codec).toUpperCase());
  return { id: s.id, name: s.language || s.displayTitle || '?', sub: s.title || '', tags: tags.concat(sourceTags(s.title || '')) };
}
/* Top-billed actors and the director with their photos, for the list and detailed library views.
   Library listings carry names only, so the full metadata is fetched once per title when it's selected. */
const creditCache = new Map();
function fetchCredits(it) {
  if (!creditCache.has(it.ratingKey)) {
    creditCache.set(it.ratingKey, api('/library/metadata/' + it.ratingKey).then((r) => {
      const m = (r.Metadata || [])[0] || it;
      return { roles: (m.Role || it.Role || []).slice(0, 3), dirs: (m.Director || it.Director || []).slice(0, 1) };
    }).catch(() => ({ roles: (it.Role || []).slice(0, 3), dirs: (it.Director || []).slice(0, 1) })));
  }
  return creditCache.get(it.ratingKey);
}
function creditsHTML(c) {
  if (!c || (!c.roles.length && !c.dirs.length)) return '';
  const face = (p, sub) => '<div class="cface">' + (p.thumb ? '<img src="' + esc(imgURL(p.thumb, 200, 200)) + '" alt="">' : '<span class="ini">' + esc(String(p.tag || '?').split(' ').map((w) => w[0]).join('').slice(0, 2)) + '</span>') +
    '<b>' + esc(p.tag) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
  return (c.roles.length ? '<div class="cgrp"><span class="label">' + esc(t('starring')) + '</span><div class="cfaces">' + c.roles.map((p) => face(p, p.role)).join('') + '</div></div>' : '') +
    (c.dirs.length ? '<div class="cgrp"><span class="label">' + esc(t('director')) + '</span><div class="cfaces">' + c.dirs.map((p) => face(p, '')).join('') + '</div></div>' : '');
}
function fillCredits(box, it) {
  if (!box) return;
  fetchCredits(it).then((c) => { if (document.contains(box) && box.dataset.rk === String(it.ratingKey)) box.innerHTML = creditsHTML(c); });
}
/* A few menus get the blue-to-teal highlight on the selected row. */
function gradSheet(el) { if (el) el.classList.add('gradsheet'); return el; }
function optionRow(key, label, tags, selected, action, sub) {
  return '<div class="subrow f" data-key="' + esc(key) + '" data-act="' + action + '">' +
    '<span class="chk">' + (selected ? ICON.check : '') + '</span>' +
    '<span class="lang">' + esc(label) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' +
    '<span class="tags">' + tagsHTML(tags || []) + '</span></div>';
}

document.addEventListener('keydown', (e) => {
  const k = e.key;
  const typing = document.activeElement && document.activeElement.tagName === 'INPUT';
  if (typing && !['ArrowUp', 'ArrowDown', 'Escape', 'Enter'].includes(k)) return;
  if (keyHandler && keyHandler(e) === true) { e.preventDefault(); return; }
  if (k === 'ArrowRight') move('r');
  else if (k === 'ArrowLeft') move('l');
  else if (k === 'ArrowDown') move('d');
  else if (k === 'ArrowUp') move('u');
  else if (k === 'Enter') enterDown(e);
  else if (k === 'Escape' || (k === 'Backspace' && !typing)) {
    /* a long sheet can ask Back to go up to its top first (like Home) */
    const mo = $('.modal', viewEl);
    if (mo && typeof mo._backTop === 'function' && mo._backTop()) { e.preventDefault(); return; }
    if (!closeModal()) back();
  }
  else return;
  e.preventDefault();
});
/* Holding OK on something that has extra options (data-ctx) opens its menu; a short press works as usual. */
let held = null;
function enterDown(e) {
  if (e.repeat) return;
  const el = focused;
  if (!el || !el.dataset.ctx || typeof e.keyCode !== 'number' || e.__tv) { activate(el); return; }
  if (held) clearTimeout(held.timer);
  held = { el: el, fired: false, timer: setTimeout(() => { if (held && held.el === el) { held.fired = true; openCtx(el); } }, 650) };
}
document.addEventListener('keyup', (e) => {
  if (e.key !== 'Enter' || !held) return;
  clearTimeout(held.timer);
  const h = held; held = null;
  if (!h.fired && focused === h.el) activate(h.el);
});
function openCtx(el) {
  const fn = el && el.dataset.ctx && acts.get(el.dataset.ctx);
  if (fn) fn(el);
}
viewEl.addEventListener('contextmenu', (e) => {
  const el = e.target.closest('.f[data-ctx]');
  if (!el) return;
  e.preventDefault();
  setFocus(el, true);
  openCtx(el);
});
viewEl.addEventListener('click', (e) => {
  const el = e.target.closest('.f');
  if (!el) return;
  setFocus(el, true);
  activate(el);
});
viewEl.addEventListener('mousemove', (e) => {
  const el = e.target.closest('.f');
  if (el && el !== focused) setFocus(el, true);
});

function showError(e) {
  console.error(e);
  const msg = (e && e.name === 'AbortError') ? t('slow') : (e && e.message) || String(e);
  toast(msg + ' ' + t('goBackHint'), 7000);
}

const ICON = {
  people: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"></circle><path d="M3.5 19c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5"></path><circle cx="17" cy="9" r="2.6"></circle><path d="M15.5 13.8c.5-.2 1-.3 1.5-.3 2.5 0 4.5 2 4.5 4.8"></path></svg>',
  grid: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="6" height="7"></rect><rect x="14" y="4" width="6" height="7"></rect><rect x="4" y="14" width="6" height="7"></rect><rect x="14" y="14" width="6" height="7"></rect></svg>',
  lines: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>',
  back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg>',
  next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>',
  down: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>',
  up: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"></path></svg>',
  play: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"></path></svg>',
  pause: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect></svg>',
  check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>',
  cc: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M7 13h3M13 13h4M7 16h6"></path></svg>',
  audio: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"></path></svg>',
  quality: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"></path><circle cx="16" cy="7" r="2"></circle><circle cx="10" cy="17" r="2"></circle></svg>',
  sort: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3"></path></svg>',
  gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"></path><circle cx="16" cy="7" r="2"></circle><circle cx="10" cy="17" r="2"></circle></svg>',
  globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"></path></svg>'
};

Object.assign(ICON, {
  search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg>',
  filter: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"></path></svg>',
  stack: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="12" rx="1"></rect><path d="M7 5h10M9 2h6"></path></svg>',
  x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>',
  star: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4L2.7 9.5l6.5-.7z"></path></svg>',
  download: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"></path></svg>',
  music: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="17" cy="16" r="3"></circle></svg>',
  image: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1"></rect><circle cx="9" cy="9.5" r="1.6"></circle><path d="M3.5 18l5.5-5.5 4 4 3-3 4.5 4.5"></path></svg>',
  film: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"></rect><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"></path></svg>',
  mic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5 11a7 7 0 0 0 14 0M12 18v3"></path></svg>',
  sliders: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M3 7h11M19 7h2M3 17h5M13 17h8"></path><path d="M14 4v6M8 14v6"></path></svg>'
});
/* Settings (icon) and the signed-in user, shown in the top bar of every main screen. */
function navTools() {
  const name = (S.user && S.user.title) || (S.account && S.account.title) || t('switchUser');
  return '<div class="tools">' +
    '<button type="button" class="btn small icon f" data-key="nav-settings" aria-label="' + esc(t('settings')) + '" data-act="' + A(() => go(viewSettings)) + '">' + ICON.sliders + '</button>' +
    '<button type="button" class="btn small f" data-key="nav-user" data-act="' + A(() => go(viewUsers)) + '">' + esc(name) + '</button></div>';
}
const THEMES = [['light', 'themeLight'], ['dark', 'themeDark'], ['auto', 'themeAuto']];
/* Sunrise and sunset for Malmö (NOAA approximation, good to a few minutes). Auto theme: dark between sunset and sunrise. */
function sunTimes(d) {
  const lat = 55.6, lon = 13.0, rad = Math.PI / 180;
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);
  const g = 2 * Math.PI / 365 * (day - 1);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const cosH = (Math.cos(90.833 * rad) - Math.sin(lat * rad) * Math.sin(decl)) / (Math.cos(lat * rad) * Math.cos(decl));
  const ha = Math.acos(Math.max(-1, Math.min(1, cosH))) / rad;
  const utcMid = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return { rise: new Date(utcMid + (720 - 4 * (lon + ha) - eqt) * 60000), set: new Date(utcMid + (720 - 4 * (lon - ha) - eqt) * 60000) };
}
function effectiveTheme() {
  if (S.theme !== 'auto') return S.theme;
  const now = new Date(), st = sunTimes(now);
  return now >= st.rise && now < st.set ? 'light' : 'dark';
}
setInterval(() => { if ((S.theme === 'auto' && stage.dataset.theme !== effectiveTheme()) || (S.seasonAccent && (stage.dataset.palette || (stage.dataset.accent === 'mono' ? 'mono' : 'color')) !== accentNow())) applyTheme(); }, 60000);
/* colour themes on the same base: black & white, Arctic (teal & purple), Ember, Aurora, Cinema, Sakura */
const ACCENTS = [['mono', 'accentMono'], ['color', 'accentColor'], ['ember', 'palEmber'], ['aurora', 'palAurora'], ['gold', 'palGold'], ['sakura', 'palSakura'], ['cobalt', 'palCobalt'],
  ['crimson', 'palCrimson'], ['amber', 'palAmber'], ['lagoon', 'palLagoon'], ['violet', 'palViolet'], ['copper', 'palCopper'], ['mint', 'palMint'], ['ice', 'palIce'], ['glacier', 'palGlacier'], ['honey', 'palHoney']];
/* backgrounds: "match" uses the accent's own base; the others replace it (dark and light versions) */
const BGS = [['match', 'bgMatch'], ['graphite', 'bgGraphite'], ['oled', 'bgOled'], ['midnight', 'bgMidnight'], ['forest', 'bgForest'], ['plum', 'bgPlum'], ['espresso', 'bgEspresso'], ['navy', 'bgNavy'], ['umber', 'bgUmber'], ['pine', 'bgPine'], ['grape', 'bgGrape'], ['wine', 'bgWine'], ['teal', 'bgTeal']];
const BG_SW = { graphite: ['#111113', '#1C1C1F', '#F4F4F1'], oled: ['#000000', '#121214', '#FFFFFF'], midnight: ['#0B1020', '#151C30', '#EEF2F8'], forest: ['#0B130F', '#142019', '#EFF4F0'], plum: ['#130D17', '#201726', '#F4EFF6'], espresso: ['#15100C', '#231B15', '#F6F1E9'], navy: ['#0C1830', '#152444', '#EAF0FA'], umber: ['#21150C', '#312013', '#F7EFE4'], pine: ['#0D2016', '#163021', '#E9F5EC'], grape: ['#1B1230', '#291B47', '#F1ECFA'], wine: ['#260D14', '#3A1520', '#FAECEE'], teal: ['#08222A', '#10333D', '#E6F4F6'] };
function bgSwatch(id) { return BG_SW[id] ? '<span class="bgsw" aria-hidden="true">' + BG_SW[id].map((c) => '<i style="background: ' + c + '"></i>').join('') + '</span>' : ''; }
/* ready-made looks: mode, background and accent in one press */
const PRESETS = [
  /* the six with tinted backgrounds and coloured buttons come first, together */
  ['polarbold', 'prePolarBold', 'dark', 'navy', 'glacier', 'accent'], ['emberbold', 'preEmberBold', 'dark', 'umber', 'honey', 'accent'], ['forestbold', 'preForestBold', 'dark', 'pine', 'mint', 'accent'],
  ['lagoonbold', 'preLagoonBold', 'dark', 'teal', 'lagoon', 'accent'], ['violetbold', 'preVioletBold', 'dark', 'grape', 'violet', 'accent'], ['crimsonbold', 'preCrimsonBold', 'dark', 'wine', 'crimson', 'accent'],
  ['arctic', 'preArctic', 'dark', 'match', 'color'], ['polar', 'prePolar', 'dark', 'match', 'ice'], ['glacierd', 'preIce', 'dark', 'match', 'glacier'],
  ['nordic', 'preNordic', 'dark', 'midnight', 'color'], ['ocean', 'preOcean', 'dark', 'midnight', 'lagoon'], ['deepsea', 'preDeepSea', 'dark', 'midnight', 'cobalt'],
  ['aurora', 'preAurora', 'dark', 'midnight', 'aurora'], ['forest', 'preForest', 'dark', 'forest', 'aurora'], ['minttea', 'preMintTea', 'dark', 'forest', 'mint'],
  ['honey', 'preAmber', 'dark', 'match', 'honey'], ['emberp', 'preEmber', 'dark', 'espresso', 'ember'], ['cinema', 'preCinema', 'dark', 'espresso', 'gold'],
  ['rosewood', 'preRosewood', 'dark', 'espresso', 'copper'], ['sunset', 'preSunset', 'dark', 'plum', 'copper'], ['royal', 'preRoyal', 'dark', 'plum', 'violet'],
  ['neon', 'preNeon', 'dark', 'oled', 'sakura'], ['crimsonn', 'preCrimson', 'dark', 'oled', 'crimson'], ['pitch', 'prePitch', 'dark', 'oled', 'mono'],
  ['graphite', 'preGraphite', 'dark', 'graphite', 'mono'], ['daylight', 'preDaylight', 'light', 'match', 'mono'], ['paper', 'prePaper', 'light', 'espresso', 'ember'],
  ['linen', 'preLinen', 'light', 'espresso', 'gold'], ['frost', 'preFrost', 'light', 'midnight', 'cobalt'], ['glacierl', 'preGlacier', 'light', 'midnight', 'glacier'],
  ['spring', 'preSpring', 'light', 'forest', 'mint'], ['lavender', 'preLavender', 'light', 'plum', 'violet']
];
/* the accent of the season, when "Seasonal accent" is on: Halloween, Christmas, New Year, Valentine's */
function seasonalAccent(d) {
  const m = d.getMonth() + 1, day = d.getDate();
  if ((m === 10 && day >= 15) || (m === 11 && day <= 1)) return 'ember';
  if (m === 12 && day <= 26) return 'crimson';
  if ((m === 12 && day >= 27) || (m === 1 && day <= 2)) return 'amber';
  if (m === 2 && day >= 7 && day <= 14) return 'sakura';
  return null;
}
function accentNow() { return (S.seasonAccent && seasonalAccent(new Date())) || S.accent; }
/* the colour squares shown next to each theme: background, surface, selection, highlight (dark theme) */
const ACCENT_SW = {
  mono: ['#111113', '#1C1C1F', '#F1F1EC', '#8A8A90'], color: ['#111113', '#1C1C1F', '#29F5DC', '#C084FC'],
  ember: ['#14110F', '#211C18', '#FFB547', '#FF7A45'], aurora: ['#0E1311', '#17201B', '#6BF2A0', '#E879F9'],
  gold: ['#0A0A0A', '#161514', '#E8C468', '#D9CBA6'], sakura: ['#121014', '#1E1A21', '#FF7EB6', '#A78BFA'],
  cobalt: ['#0E1218', '#18202B', '#4DA3FF', '#FF9F43'],
  crimson: ['#140F11', '#221A1D', '#FF5A76', '#FFB4A2'], amber: ['#13110C', '#201C14', '#FFC53D', '#FFE08A'], lagoon: ['#0C1314', '#152022', '#2EE6C5', '#5AD1FF'],
  ice: ['#0A1220', '#121C2E', '#7FE3FF', '#A9C8FF'], glacier: ['#0A1220', '#121C2E', '#7FE3FF', '#D4F3FF'], honey: ['#15110E', '#211A15', '#FFB454', '#FFD9A0'],
  violet: ['#100F17', '#1B1926', '#A78BFA', '#60A5FA'], copper: ['#14100F', '#231B19', '#FF9466', '#F9A8D4'], mint: ['#0E1412', '#18211E', '#8AF0C8', '#9CC7FF']
};
function accentSwatch(id) { return '<span class="acsw" aria-hidden="true">' + (ACCENT_SW[id] || []).map((c) => '<i style="background: ' + c + '"></i>').join('') + '</span>'; }
/* light / dark / auto is each profile's own, like the accent */
function setTheme(x) { S.theme = x; if (!S.user) store.set('theme', x); try { store.set(userKey('theme'), x); } catch (e) { /* no profile yet */ } applyTheme(); }
/* When the server converts a film, Plex mixes 5.1/7.1 down to stereo, and dialogue ends up quiet.
   If this TV can decode Dolby (AC3 / E-AC3) itself, ask Plex to send that instead, like direct play does. */
function surroundExtra(vid) {
  if ((S.speakers || '5.1') === '2.0') return null;
  const ch = S.speakers === '7.1' ? 8 : 6;
  const can = (c) => { try { return !!((window.MediaSource && MediaSource.isTypeSupported('audio/mp4; codecs="' + c + '"')) || (vid && vid.canPlayType('audio/mp4; codecs="' + c + '"'))); } catch (e) { return false; } };
  const codecs = [];
  if (can('ec-3')) codecs.push('eac3');
  if (can('ac-3')) codecs.push('ac3');
  if (!codecs.length) return null;
  return ['add-transcode-target-audio-codec(type=videoProfile&context=streaming&protocol=hls&audioCodec=' + codecs.join(',') + ')']
    .concat(codecs.map((c) => 'add-limitation(scope=videoAudioCodec&scopeName=' + c + '&type=upperBound&name=audio.channels&value=' + ch + ')')).join('+');
}
function setAccent(x) { S.accent = x; if (!S.user) store.set('accent', x); try { store.set(userKey('accent'), x); } catch (e) { /* no profile yet */ } applyTheme(); }
function autoNote() { const st = sunTimes(new Date()); return t('themeAutoNote', { a: hhmm(st.set), b: hhmm(st.rise) }); }
function applyTheme() {
  const acc = accentNow();
  stage.dataset.theme = effectiveTheme();
  stage.dataset.accent = acc === 'mono' ? 'mono' : 'color';
  stage.dataset.palette = acc === 'mono' || acc === 'color' ? '' : acc;
  stage.dataset.bg = S.bg && S.bg !== 'match' ? S.bg : '';
  stage.dataset.btn = S.btn === 'accent' ? 'accent' : '';
}
function setBtn(x) { S.btn = x === 'accent' ? 'accent' : 'standard'; store.set(userKey('btn'), S.btn); applyTheme(); }
function setBg(x) { S.bg = x; store.set(userKey('bg'), x); applyTheme(); }
function presetOn(p) { return S.theme === p[2] && (S.bg || 'match') === p[3] && S.accent === p[4] && (S.btn || 'standard') === (p[5] || 'standard'); }
const HOME_LAYOUTS = [['classic', 'layClassic'], ['upnext', 'upNext'], ['backdrop', 'layBackdrop'], ['side', 'laySide'], ['tiles', 'layTiles'], ['wall', 'layWall'], ['minimal', 'layMinimal'], ['minimalrow', 'layMinimalRow']];
function homeLayout() { const x = store.get(userKey('homeLayout'), 'classic'); return HOME_LAYOUTS.some((l) => l[0] === x) ? x : 'classic'; }
function setHomeLayout(x) { store.set(userKey('homeLayout'), x); }
/* layouts with the artwork behind the whole page: keep that picture in step with the banner (or with a poster being looked at) */
function syncBackdrop(url) {
  const im = $('.homebd img', viewEl);
  if (!im) return;
  const scr = $('.screen', viewEl);
  if (!url && scr && scr.classList.contains('peeking')) return;
  const hero = $('#spothero > img', viewEl);
  const src = url || (hero && hero.getAttribute('src'));
  if (src && im.getAttribute('src') !== src) im.src = src;
}
let homeFocusHook = null;
/* The Look menu on Home: ready-made looks previewed live while you move, the Home layout, and a way on to Settings.
   OK keeps a look; Back (or moving off the looks) puts the old one back. */
function lookMenu() {
  const was = { theme: S.theme, bg: S.bg, accent: S.accent, season: S.seasonAccent, btn: S.btn };
  let kept = false;
  const show = (p) => { S.theme = p[2]; S.bg = p[3]; S.accent = p[4]; S.btn = p[5] || 'standard'; S.seasonAccent = false; applyTheme(); };
  const restore = () => { S.theme = was.theme; S.bg = was.bg; S.accent = was.accent; S.btn = was.btn; S.seasonAccent = was.season; applyTheme(); };
  const sw = (p) => { const b = BG_SW[p[3]] || ACCENT_SW[p[4]] || [], a = ACCENT_SW[p[4]] || []; const lt = p[2] === 'light', bg = lt ? ((BG_SW[p[3]] || [])[2] || '#F4F4F1') : b[0], sf = lt ? '#FFFFFF' : b[1], c1 = p[4] === 'mono' && lt ? '#18181A' : a[2], c2 = p[4] === 'mono' && lt ? '#5C5C60' : a[3];
    return '<span class="looksw" aria-hidden="true" style="background: ' + bg + '"><i style="background: ' + (p[2] === 'light' ? '#18181A' : '#F1F1EC') + '"></i><span><i style="background: ' + c1 + '"></i><i style="background: ' + c2 + '"></i><i style="background: ' + sf + '"></i></span></span>'; };
  const cur = PRESETS.find(presetOn);
  const lay = homeLayout();
  const el = openModal(sheetHeader(t('lookTitle'), S.user ? t('lookFor', { n: S.user.title }) : '') + '<div class="optlist">' +
    (cur ? '' : '<div class="subrow lookrow f" data-key="lk-now" data-onfocus="' + A(restore) + '" data-act="' + A(() => closeModal()) + '"><span class="chk">' + ICON.check + '</span><span class="lang">' + esc(t('lookCurrent')) + '</span></div>') +
    PRESETS.map((p) => '<div class="subrow lookrow f" data-key="lk-' + p[0] + '" data-onfocus="' + A(() => show(p)) + '" data-act="' + A(() => { kept = true; S.seasonAccent = false; store.set(userKey('seasonAccent'), false); applyPreset(p); closeModal(); }) + '">' +
      '<span class="chk">' + (cur === p ? ICON.check : '') + '</span>' + sw(p) + '<span class="lang">' + esc(t(p[1])) + '</span></div>').join('') + '</div>' +
    '<div class="lookfoot"><div class="looklay"><span class="label">' + esc(t('lookLayout')) + '</span><div class="seg wrap">' +
    HOME_LAYOUTS.map((l) => '<button type="button" class="f' + (lay === l[0] ? ' on' : '') + '" data-key="ly-' + l[0] + '" data-onfocus="' + A(restore) + '" data-act="' + A(() => { setHomeLayout(l[0]); closeModal(true); current.focusKey = 'nav-look'; rerun(); }) + '">' + esc(t(l[1])) + '</button>').join('') + '</div></div>' +
    '<div class="subrow f" data-key="lk-more" data-onfocus="' + A(restore) + '" data-act="' + A(() => { closeModal(true); setCat = 'look'; go(viewSettings); }) + '"><span class="chk">' + ICON.sliders + '</span><span class="lang">' + esc(t('lookMore')) + '</span><span class="tags">' + (ICON.chev || '') + '</span></div>' +
    '<p class="sheettext small">' + esc(t('lookHint') + (was.season && seasonalAccent(new Date()) ? ' ' + t('lookSeason') : '')) + '</p></div>', cur ? 'lk-' + cur[0] : 'lk-now');
  if (el) { el.classList.add('looksheet'); el._onclose = () => { if (!kept) restore(); }; }
}
function applyPreset(p) {
  S.theme = p[2]; store.set(userKey('theme'), p[2]);
  S.bg = p[3]; store.set(userKey('bg'), p[3]);
  S.accent = p[4]; store.set(userKey('accent'), p[4]);
  S.btn = p[5] || 'standard'; store.set(userKey('btn'), S.btn);
  applyTheme();
}
/* "Match the film": on a film's or show's page the background takes a faint tint from its poster */
let filmTintOn = false;
function clearFilmTint() {
  if (!filmTintOn) return;
  filmTintOn = false;
  ['--bg', '--surface', '--img', '--chip', '--line', '--line3', '--bg-rgb', '--surface-rgb', '--panel-rgb', 'background'].forEach((v) => stage.style.removeProperty(v));
}
function filmTint(url, seq) {
  if (store.get(userKey('filmTint'), true) === false || !url) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (seq !== viewSeq) return;
    let data;
    try {
      const c = document.createElement('canvas'); c.width = 24; c.height = 36;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, 24, 36);
      data = x.getImageData(0, 0, 24, 36).data;
    } catch (e) { return; } /* the picture can't be read (no permission from the server): leave the page as it is */
    /* the most colourful part of the poster decides the hue */
    let r = 0, g = 0, b = 0, wsum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const R = data[i], G = data[i + 1], B = data[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B);
      const w = (mx - mn) / 255 * (mx / 255) + 0.02;
      r += R * w; g += G * w; b += B * w; wsum += w;
    }
    r /= wsum; g /= wsum; b /= wsum;
    const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l0 = (mx + mn) / 2;
    let h = 0, s0 = mx === mn ? 0 : (l0 > 0.5 ? (mx - mn) / (2 - mx - mn) : (mx - mn) / (mx + mn));
    if (mx !== mn) {
      const R = r / 255, G = g / 255, B = b / 255, d = mx - mn;
      h = mx === R ? ((G - B) / d + (G < B ? 6 : 0)) : mx === G ? ((B - R) / d + 2) : ((R - G) / d + 4);
      h *= 60;
    }
    const hsl = (H, S2, L) => {
      const k = (n) => (n + H / 30) % 12, a = S2 * Math.min(L, 1 - L), f = (n) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
    };
    const dark = stage.dataset.theme === 'dark';
    const sat = Math.min(dark ? 0.34 : 0.3, s0 * 0.7);
    const L = dark ? { bg: 0.075, surface: 0.12, img: 0.16, chip: 0.14, line: 0.19, panel: 0.095 } : { bg: 0.95, surface: 0.995, img: 0.87, chip: 0.91, line: 0.86, panel: 0.97 };
    const col = {}; Object.keys(L).forEach((k) => { col[k] = hsl(h, sat, L[k]); });
    const css = (a) => 'rgb(' + a.join(',') + ')';
    filmTintOn = true;
    stage.style.setProperty('--bg', css(col.bg)); stage.style.setProperty('--surface', css(col.surface)); stage.style.setProperty('--img', css(col.img));
    stage.style.setProperty('--chip', css(col.chip)); stage.style.setProperty('--line', css(col.line)); stage.style.setProperty('--line3', css(col.chip));
    stage.style.setProperty('--bg-rgb', col.bg.join(',')); stage.style.setProperty('--surface-rgb', col.surface.join(',')); stage.style.setProperty('--panel-rgb', col.panel.join(','));
    if (!dark) stage.style.setProperty('background', 'linear-gradient(180deg, var(--bg) 0%, var(--chip) 100%)');
  };
  img.src = url;
}
function pickTheme() {
  const draw = (prefer) => openModal(sheetHeader(t('theme')) +
    '<div class="optlist">' + THEMES.map((x) => optionRow('th-' + x[0], t(x[1]), [], S.theme === x[0], A(() => { setTheme(x[0]); draw('th-' + x[0]); }), x[0] === 'auto' ? autoNote() : '')).join('') + '</div>' +
    '<span class="label">' + esc(t('accent')) + '</span><div class="optlist">' +
    ACCENTS.map((x) => optionRow('ac-' + x[0], t(x[1]), [], S.accent === x[0], A(() => { setAccent(x[0]); draw('ac-' + x[0]); }), x[0] === 'mono' ? '' : t(x[0] === 'color' ? 'accentColorNote' : x[1] + 'Note')).replace('<span class="tags">', '<span class="tags">' + accentSwatch(x[0]))).join('') + '</div>', prefer);
  draw('th-' + S.theme);
}

/* ---------- sign in ---------- */
async function viewLogin() {
  const seq = viewSeq;
  render('<div class="center"><div class="wordmark">' + LOGO + '</div>' +
    '<div class="lead">' + t('goTo', { link: '<b>plex.tv/link</b>' }) + '</div>' +
    '<div class="code" id="code"><span>·</span><span>·</span><span>·</span><span>·</span></div>' +
    '<div class="lead" id="lmsg" style="font-size: 20px">' + esc(t('gettingCode')) + '</div></div>');
  let pin;
  try {
    pin = await getJSON('https://plex.tv/api/v2/pins?' + plexParams({ strong: 'false' }), { method: 'POST' });
  } catch (e) {
    $('#lmsg').textContent = t('noPlexTv');
    throw e;
  }
  $('#code').innerHTML = String(pin.code || '').split('').map((c) => '<span>' + esc(c) + '</span>').join('');
  $('#lmsg').textContent = t('waiting');
  const started = Date.now();
  while (seq === viewSeq && Date.now() - started < 15 * 60000) {
    await new Promise((r) => setTimeout(r, 2000));
    if (seq !== viewSeq) return;
    try {
      const p = await getJSON('https://plex.tv/api/v2/pins/' + pin.id + '?' + plexParams({ code: pin.code }));
      if (p.authToken) {
        S.token = p.authToken; S.adminToken = p.authToken; S.user = null;
        store.set('token', S.token); store.set('adminToken', S.adminToken); store.del('user');
        loadAccount();
        replaceView(viewUsers, [true]);
        return;
      }
    } catch (e) { /* keep polling */ }
  }
  if (seq === viewSeq) $('#lmsg').textContent = t('codeExpired');
}

/* ---------- servers ---------- */
async function viewServers() {
  render('<div class="center"><div class="wordmark">' + LOGO + '</div><div class="lead" id="smsg">' + esc(t('findingServers')) + '</div></div>');
  const res = await getJSON(tvURL('/api/v2/resources', { includeHttps: 1, includeRelay: 1 }));
  const servers = (Array.isArray(res) ? res : []).filter((r) => String(r.provides || '').includes('server'));
  if (!servers.length) { $('#smsg').textContent = t('noServers'); return; }
  if (servers.length === 1) return connect(servers[0]);
  render('<div class="center"><div class="wordmark">' + LOGO + '</div><div class="lead">' + esc(t('chooseServer')) + '</div>' +
    '<div style="display: flex; gap: 16px; flex-wrap: wrap; justify-content: center">' +
    servers.map((s, i) => '<button type="button" class="btn f"' + (i === 0 ? ' data-default' : '') + ' data-act="' + A(() => connect(s)) + '">' + esc(s.name) + (s.owned ? '' : ' (' + esc(t('shared')) + ')') + '</button>').join('') +
    '</div></div>');
  initFocus();
}
async function connect(r) {
  render('<div class="center"><div class="wordmark">' + LOGO + '</div><div class="lead">' + t('connecting', { name: '<b>' + esc(r.name) + '</b>' }) + '</div></div>');
  const token = r.accessToken || S.token;
  const rank = (c) => (c.local && !c.relay ? 0 : (!c.relay ? 1 : 2));
  const tries = (r.connections || []).map((c) => getJSON(c.uri + '/identity?' + plexParams({ 'X-Plex-Token': token }), { timeout: 6000 }).then(() => c));
  const results = await Promise.allSettled(tries);
  const ok = results.filter((x) => x.status === 'fulfilled').map((x) => x.value).sort((a, b) => rank(a) - rank(b));
  if (!ok.length) { toast(t('cantReach', { name: r.name }), 9000); return; }
  S.server = { name: r.name, uri: ok[0].uri, token: token, id: r.clientIdentifier, relay: !!ok[0].relay, local: !!ok[0].local };
  store.set('server', S.server);
  libIndex = null;
  if (S.server.relay) toast(t('relay'), 7000);
  replaceView(viewHome);
}
async function loadAccount() {
  try {
    const u = await getJSON(tvURL('/api/v2/user', {}, S.adminToken || S.token));
    S.account = { title: u.title || u.username || u.friendlyName || '', thumb: u.thumb || '' };
    store.set('account', S.account);
  } catch (e) { /* name stays as before */ }
}
function signOut() {
  ['token', 'adminToken', 'server', 'user', 'account'].forEach((k) => store.del(k));
  S.token = null; S.adminToken = null; S.server = null; S.user = null; S.account = null;
  libIndex = null;
  replaceView(viewLogin);
}

/* ---------- users (Plex Home) ---------- */
async function viewUsers(first) {
  render('<div class="center"><div class="wordmark">' + LOGO + '</div><div class="lead">' + esc(t('loading')) + '</div></div>');
  let users;
  /* first start after signing in: always ask who is watching; with no Plex Home, go straight on */
  const leave = (msg) => { if (first) return replaceView(viewServers); toast(msg, 6000); back(); };
  try {
    users = parseRecords(await fetchText(tvURL('/api/home/users', {}, S.adminToken)), 'User');
  } catch (e) { leave(t('usersFailed')); return; }
  if (users.length < 2) { leave(t('noUsers')); return; }
  const isProt = (u) => u.protected === true || u.protected === '1' || u.protected === 1;
  const cur = S.user ? S.user.id : (users.find((u) => u.admin === '1' || u.admin === true) || {}).id;
  render('<div class="users"><div class="wordmark">' + LOGO + '</div><h1>' + esc(t('whosWatching')) + '</h1>' +
    '<div class="utiles">' + users.map((u) => {
      const name = u.title || u.username || '?';
      return '<button type="button" class="utile f" data-key="u-' + esc(u.id) + '"' + (String(u.id) === String(cur) ? ' data-default' : '') + ' data-act="' + A(() => (isProt(u) ? go(viewPin, [u]) : switchUser(u, ''))) + '">' +
        '<span class="pic">' + (u.thumb ? '<img src="' + esc(u.thumb) + '" alt="">' : '<b>' + esc(name[0]) + '</b>') +
        (isProt(u) ? '<i class="lock" aria-label="PIN">' + LOCK + '</i>' : '') + '</span><span class="nm">' + esc(name) + '</span></button>';
    }).join('') + '</div>' + clockHTML(false, 'position: absolute; top: 56px; right: 120px') + '</div>');
  initFocus();
}
const LOCK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="1"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>';
async function viewPin(u) {
  let pin = '';
  const name = u.title || u.username || '?';
  const draw = () => {
    $('#pinboxes').innerHTML = [0, 1, 2, 3].map((i) => '<span class="pbox' + (i === pin.length ? ' cur' : '') + '">' + (i < pin.length ? '<i></i>' : '') + '</span>').join('');
  };
  const press = async (d) => {
    if (pin.length >= 4) return;
    pin += d;
    draw();
    if (pin.length === 4) {
      const ok = await switchUser(u, pin);
      if (!ok) { pin = ''; draw(); }
    }
  };
  const del = () => { pin = pin.slice(0, -1); draw(); };
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'del'];
  render('<div class="users"><div class="wordmark">' + LOGO + '</div>' +
    '<div class="pinwrap"><div class="pinuser"><span class="pic big">' + (u.thumb ? '<img src="' + esc(u.thumb) + '" alt="">' : '<b>' + esc(name[0]) + '</b>') + '</span><span class="nm">' + esc(name) + '</span></div>' +
    '<div class="pinright"><h1>' + esc(t('enterPin')) + '</h1><div class="pinboxes" id="pinboxes"></div>' +
    '<div class="keypad">' + keys.map((k) => '<button type="button" class="key f" data-key="k' + k + '"' + (k === '1' ? ' data-default' : '') + ' data-act="' + A(() => (k === 'back' ? back() : k === 'del' ? del() : press(k))) + '">' + (k === 'back' ? esc(t('back')) : k === 'del' ? esc(t('del')) : k) + '</button>').join('') + '</div></div></div>' +
    clockHTML(false, 'position: absolute; top: 56px; right: 120px') + '</div>');
  draw();
  initFocus();
  keyHandler = (e) => {
    if (/^[0-9]$/.test(e.key)) { press(e.key); return true; }
    if (e.key === 'Backspace' && pin.length) { del(); return true; }
    return false;
  };
}
async function switchUser(u, pin) {
  try {
    const txt = await fetchText(tvURL('/api/home/users/' + encodeURIComponent(u.id) + '/switch', pin ? { pin: pin } : {}, S.adminToken), { method: 'POST' });
    let tok = null;
    if (txt.trim().startsWith('{')) { const j = JSON.parse(txt); tok = j.authToken || j.authenticationToken || (j.user && (j.user.authToken || j.user.authenticationToken)); }
    else { const rec = parseRecords(txt, 'user')[0] || parseRecords(txt, 'User')[0] || {}; tok = rec.authenticationToken || rec.authToken; }
    if (!tok) throw new Error('no token');
    S.token = tok;
    S.user = { id: u.id, title: u.title || u.username, thumb: u.thumb || '', admin: u.admin === true || u.admin === '1' || u.admin === 1 };
    store.set('token', tok); store.set('user', S.user); loadUserPrefs();
    S.server = null; store.del('server'); libIndex = null;
    replaceView(viewServers);
    return true;
  } catch (e) {
    if (e.status === 401 || e.status === 403 || pin) toast(t('wrongPin'), 4000);
    else toast(t('usersFailed'), 5000);
    return false;
  }
}

/* ---------- settings ---------- */
let setCat = 'profile', setTop = 0; /* the settings group shown, and where its list was scrolled to */
function viewSettings() {
  const seq = viewSeq;
  const segLang = (cur, set, withApp) => '<div class="seg">' +
    (withApp ? '<button type="button" class="f' + (cur === 'app' ? ' on' : '') + '" data-key="sl-app" data-act="' + A(() => set('app')) + '">' + esc(t('sameAsApp')) + '</button>' : '') +
    LANGS.map((l) => '<button type="button" class="f' + (cur === l.code ? ' on' : '') + '" data-key="' + (withApp ? 'sl-' : 'l-') + l.code + '" data-act="' + A(() => set(l.code)) + '">' + esc(l.name) + '</button>').join('') + '</div>';
  const row = (label, control, note) => '<div class="srow"><span class="slabel">' + esc(label) + (note ? '<small>' + esc(note) + '</small>' : '') + '</span><div class="sctl">' + control + '</div></div>';
  const SECTIONS = [
    { id: 'profile', label: 'setProfile', html: () =>
    row(t('language'), segLang(S.lang, (c) => { S.lang = c; store.set(userKey('lang'), c); if (!S.user) store.set('lang', c); applyLangChange(); rerun(); }, false)) +
    row(t('account'), '<span class="sval">' + esc((S.user && S.user.title) || (S.account && S.account.title) || '') + '</span><button type="button" class="btn f" data-key="sw" data-act="' + A(() => go(viewUsers)) + '">' + esc(t('switchUser')) + '</button><button type="button" class="btn f" data-key="out" data-act="' + A(signOut) + '">' + esc(t('signOut')) + '</button>') +
    '<div id="exitsw"></div>' },
    { id: 'subs', label: 'setSubs', html: () =>
    row(t('subLang'), segLang(S.subLang, (c) => { S.subLang = c; store.set(userKey('subLang'), c); if (!S.user) store.set('subLang', c); rerun(); }, true)) +
    (typeof osSettingsHTML === 'function' ? row(t('osTitle'), osSettingsHTML()) : '') },
    { id: 'look', label: 'setLook', html: () =>
    row(t('lookPresets'), '<div class="seg wrap">' + PRESETS.map((p) => '<button type="button" class="f' + (presetOn(p) ? ' on' : '') + '" data-key="pre-' + p[0] + '" data-act="' + A(() => { applyPreset(p); rerun(); }) + '">' + accentSwatch(p[4]) + esc(t(p[1])) + '</button>').join('') + '</div>', t('lookPresetsNote')) +
    row(t('lookLayout'), '<div class="seg wrap">' + HOME_LAYOUTS.map((l) => '<button type="button" class="f' + (homeLayout() === l[0] ? ' on' : '') + '" data-key="hl-' + l[0] + '" data-act="' + A(() => { setHomeLayout(l[0]); rerun(); }) + '">' + esc(t(l[1])) + '</button>').join('') + '</div>') +
    row(t('theme'), '<div class="seg">' + THEMES.map((x) => '<button type="button" class="f' + (S.theme === x[0] ? ' on' : '') + '" data-key="th-' + x[0] + '" data-act="' + A(() => { setTheme(x[0]); rerun(); }) + '">' + esc(t(x[1])) + '</button>').join('') + '</div>' + (S.theme === 'auto' ? '<span class="sval">' + esc(autoNote()) + '</span>' : '')) +
    row(t('bgRow'), '<div class="seg wrap">' + BGS.map((x) => '<button type="button" class="f' + ((S.bg || 'match') === x[0] ? ' on' : '') + '" data-key="bg-' + x[0] + '" data-act="' + A(() => { setBg(x[0]); rerun(); }) + '">' + bgSwatch(x[0]) + esc(t(x[1])) + '</button>').join('') + '</div>', t('bgRowNote')) +
    row(t('btnRow'), '<div class="seg">' + [['standard', 'btnStandard'], ['accent', 'btnAccent']].map((x) => '<button type="button" class="f' + ((S.btn || 'standard') === x[0] ? ' on' : '') + '" data-key="btn-' + x[0] + '" data-act="' + A(() => { setBtn(x[0]); rerun(); }) + '">' + esc(t(x[1])) + '</button>').join('') + '</div>', t('btnRowNote')) +
    row(t('accent'), '<div class="seg wrap">' + ACCENTS.map((x) => '<button type="button" class="f' + (S.accent === x[0] ? ' on' : '') + '" data-key="ac-' + x[0] + '" data-act="' + A(() => { setAccent(x[0]); rerun(); }) + '">' + accentSwatch(x[0]) + esc(t(x[1])) + '</button>').join('') + '</div>') +
    row(t('filmTintRow'), '<div class="seg">' + [[true, t('swOn')], [false, t('off')]].map((x) => '<button type="button" class="f' + ((store.get(userKey('filmTint'), true) !== false) === x[0] ? ' on' : '') + '" data-key="ft-' + x[0] + '" data-act="' + A(() => { store.set(userKey('filmTint'), x[0]); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>', t('filmTintNote')) +
    row(t('seasonAccentRow'), '<div class="seg">' + [[true, t('swOn')], [false, t('off')]].map((x) => '<button type="button" class="f' + (!!S.seasonAccent === x[0] ? ' on' : '') + '" data-key="sa-' + x[0] + '" data-act="' + A(() => { S.seasonAccent = x[0]; store.set(userKey('seasonAccent'), x[0]); applyTheme(); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>' +
      (S.seasonAccent && seasonalAccent(new Date()) ? '<span class="sval">' + esc(t('seasonAccentNow', { a: t((ACCENTS.find((a) => a[0] === seasonalAccent(new Date())) || [0, ''])[1]) })) + '</span>' : ''), t('seasonAccentNote')) +
    row(t('font'), '<div class="seg wrap">' + FONTS.map((f) => '<button type="button" class="f' + (S.font === f ? ' on' : '') + '" data-key="font-' + esc(f) + '" data-act="' + A(async () => {
      const prev = S.font;
      S.font = f;
      const ok = await applyFont();
      if (!ok) { S.font = prev; applyFont(); toast(t('fontCustomMissing'), 8000); return; }
      store.set(userKey('font'), f); rerun();
    }) + '"' + (f === 'custom' ? '' : ' style="font-family: \'' + esc(f.replace(' Bold', '')) + '\', sans-serif' + (f.endsWith('Bold') ? '; font-weight: 800' : '') + '"') + '>' + esc(f === 'Questrial' ? t('fontTheme') : f) + '</button>').join('') + '</div>') +
    row(t('titleStyle'), '<div class="seg">' + [['logo', t('titleLogo')], ['text', t('titleText')]].map((x) => '<button type="button" class="f' + (S.titleStyle === x[0] ? ' on' : '') + '" data-key="ts-' + x[0] + '" data-act="' + A(() => { S.titleStyle = x[0]; store.set(userKey('titleStyle'), x[0]); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>') +
    row(t('seasonStyle'), '<div class="seg">' + [['numbers', t('ssNumbers')], ['picker', t('ssPicker')], ['posters', t('ssPosters')]].map((x) => '<button type="button" class="f' + (S.seasonStyle === x[0] ? ' on' : '') + '" data-key="ss-' + x[0] + '" data-act="' + A(() => { S.seasonStyle = x[0]; store.set(userKey('seasonStyle'), x[0]); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>') +
    (typeof seasonSettingsHTML === 'function' ? row(t('seasonTitle'), seasonSettingsHTML()) : '') +
    row(t('saver'), '<div class="seg">' + [0, 5, 10, 20, 30].map((n) => '<button type="button" class="f' + (saverMinutes() === n ? ' on' : '') + '" data-key="sv-' + n + '" data-act="' + A(() => { store.set(userKey('saverMin'), n); rerun(); }) + '">' + esc(n ? t('saverMin', { n: n }) : t('off')) + '</button>').join('') + '</div>') },
    { id: 'home', label: 'setHome', html: () =>
    row(t('wlSetting'), '<div class="seg">' + [[true, t('wlShow')], [false, t('wlHide')]].map((x) => '<button type="button" class="f' + ((store.get(userKey('wlHome'), true) !== false) === x[0] ? ' on' : '') + '" data-key="wlh-' + x[0] + '" data-act="' + A(() => { store.set(userKey('wlHome'), x[0]); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>') +
    row(t('tasteSettings'), '<button type="button" class="btn f" data-key="tastereset" data-act="' + A(() => { tasteReset(); rerun(); }) + '">' + esc(t('tasteResetBtn', { n: tasteCount() })) + '</button>', t('tasteSettingsNote')) },
    { id: 'play', label: 'setPlay', html: () =>
    row(t('playerStyle'), '<div class="seg">' + [['frame', t('psFrame')], ['grid', t('psGrid')]].map((x) => '<button type="button" class="f' + (S.playerStyle === x[0] ? ' on' : '') + '" data-key="ps-' + x[0] + '" data-act="' + A(() => { S.playerStyle = x[0]; store.set(userKey('playerStyle'), x[0]); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>') +
    row(t('defQuality'), '<button type="button" class="btn f" data-key="q" data-act="' + A(() => pickQuality(S.quality, (id) => { S.quality = id; store.set('quality', id); closeModal(true); rerun(); })) + '">' + ICON.quality + esc(qLabel(S.quality)) + '</button>' +
      '<button type="button" class="chip f' + (S.forceDirect ? ' on' : '') + '" data-key="fd" data-act="' + A(() => { S.forceDirect = !S.forceDirect; store.set('forceDirect', S.forceDirect); rerun(); }) + '">' + (S.forceDirect ? ICON.check : '') + esc(t('forceDirect')) + '</button>') +
    row(t('speakers'), '<div class="seg">' + [['2.0', t('spkStereo')], ['5.1', '5.1'], ['7.1', '7.1']].map((x) => '<button type="button" class="f' + (S.speakers === x[0] ? ' on' : '') + '" data-key="spk-' + x[0] + '" data-act="' + A(() => {
      S.speakers = x[0]; store.set('speakers', x[0]);
      S.audioMode = x[0] === '2.0' ? 'stereo' : 'surround'; store.set('audioMode', S.audioMode);
      rerun();
    }) + '">' + esc(x[1]) + '</button>').join('') + '</div><span class="sval">' + esc(t('speakersNote')) + '</span>', t('speakersSub')) +
    row(t('audioBoostRow'), '<div class="seg">' + [[100, t('boostOff')], [200, t('boostMore')], [300, t('boostMax')]].map((x) => '<button type="button" class="f' + (S.audioBoost === x[0] ? ' on' : '') + '" data-key="ab-' + x[0] + '" data-act="' + A(() => { S.audioBoost = x[0]; store.set('audioBoost', x[0]); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>' +
      '<span class="sval">' + esc(t('audioConvNote')) + '</span>') +
    row(t('trailerSrc'), '<div class="seg">' + [['youtube', t('trailerYt')], ['plex', t('trailerPlex')]].map((x) => '<button type="button" class="f' + (S.trailerSrc === x[0] ? ' on' : '') + '" data-key="tr-' + x[0] + '" data-act="' + A(() => { S.trailerSrc = x[0]; store.set('trailerSrc', x[0]); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>') +
    row(t('ytWhere'), '<div class="seg">' + [['app', t('ytWhereApp')], ['yt', t('ytWhereYt')]].map((x) => '<button type="button" class="f' + (S.ytWhere === x[0] ? ' on' : '') + '" data-key="ytw-' + x[0] + '" data-act="' + A(() => { S.ytWhere = x[0]; store.set('ytWhere', x[0]); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div><span class="sval">' + esc(t('ytWhereNote')) + '</span>') +
    row(t('ytPage'), '<input class="input f" id="ytpage" data-key="ytpage" data-okfocus data-act="' + A((el) => el.focus()) + '" type="text" spellcheck="false" autocomplete="off" placeholder="https://…github.io/…/yt.html" value="' + esc(S.ytPage) + '">' +
      '<button type="button" class="btn f" data-key="ytsave" data-act="' + A(() => { S.ytPage = $('#ytpage').value.trim(); store.set('ytPage', S.ytPage); toast(t('save') + ' ✓', 2000); }) + '">' + esc(t('save')) + '</button>') +
    row(t('wt'), '<button type="button" class="btn f" data-key="wtjoin" data-act="' + A(() => wtPanel()) + '">' + ICON.people + esc(t('wtJoinCode')) + '</button>') },
    { id: 'art', label: 'setArt', html: () =>
    (typeof tpdbSettingsHTML === 'function' ? row(t('tpdbTitle'), tpdbSettingsHTML()) : '') +
    row(t('tmdbKey'), '<input class="input f" id="tmdb" data-key="tmdb" data-okfocus data-act="' + A((el) => el.focus()) + '" type="text" spellcheck="false" autocomplete="off" placeholder="' + esc(t('notSet')) + '" value="' + esc(S.tmdb) + '">' +
      '<button type="button" class="btn f" data-key="tmdbsave" data-act="' + A(() => { S.tmdb = $('#tmdb').value.trim(); store.set('tmdb', S.tmdb); trendingCache = null; toast(t('save') + ' ✓', 2000); }) + '">' + esc(t('save')) + '</button>') +
    row(t('fanartKeyLabel'), '<input class="input f" id="fanartkey" data-key="fanartkey" data-okfocus data-act="' + A((el) => el.focus()) + '" type="text" spellcheck="false" autocomplete="off" placeholder="' + esc(t('notSet')) + '" value="' + esc(S.fanartKey) + '">' +
      '<button type="button" class="btn f" data-key="fanartsave" data-act="' + A(() => { S.fanartKey = $('#fanartkey').value.trim(); store.set('fanartKey', S.fanartKey); store.del('fanartCache'); toast(t('save') + ' ✓', 2000); rerun(); }) + '">' + esc(t('save')) + '</button>') +
    row(t('clearartSetting'), '<div class="seg">' + [['on', t('clearartOn')], ['off', t('off')]].map((x) => '<button type="button" class="f' + (S.clearart === x[0] ? ' on' : '') + '" data-key="ca-' + x[0] + '" data-act="' + A(() => { S.clearart = x[0]; store.set(userKey('clearart'), x[0]); rerun(); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>' +
      (S.fanartKey ? '' : '<span class="sval">' + esc(t('clearartNeedsKey')) + '</span>')) +
    row(t('auddKeyLabel'), '<input class="input f" id="auddkey" data-key="auddkey" data-okfocus data-act="' + A((el) => el.focus()) + '" type="text" spellcheck="false" autocomplete="off" placeholder="' + esc(t('notSet')) + '" value="' + esc(S.auddKey) + '">' +
      '<button type="button" class="btn f" data-key="auddsave" data-act="' + A(() => { S.auddKey = $('#auddkey').value.trim(); store.set('auddKey', S.auddKey); toast(t('save') + ' ✓', 2000); }) + '">' + esc(t('save')) + '</button>' +
      '<button type="button" class="btn f" data-key="songhist" data-act="' + A(songHistorySheet) + '">' + ICON.music + esc(t('songHistory')) + '</button>') },
    { id: 'server', label: 'setServer', html: () =>
    row(t('server'), '<span class="sval">' + esc(S.server ? S.server.name : '') + '</span><button type="button" class="btn f" data-key="srv" data-act="' + A(() => { S.server = null; store.del('server'); libIndex = null; replaceView(viewServers); }) + '">' + esc(t('changeServer')) + '</button>') +
    '<div id="adminrow"></div>' +
    (typeof lbSettingsHTML === 'function' ? row(t('lbTitle'), lbSettingsHTML()) : '') +
      '<div class="count setver">' + esc(t('version', { v: VERSION })) + '</div>' },
  ];
  if (!SECTIONS.some((x) => x.id === setCat)) setCat = 'profile';
  const navHTML = SECTIONS.map((x) => '<button type="button" class="setnavbtn f' + (x.id === setCat ? ' on' : '') + '" data-key="sc-' + x.id + '" data-onfocus="' + A(() => showSec(x.id)) + '" data-act="' + A(() => { const f = $('.setpane .f', viewEl); if (f) setFocus(f); }) + '">' + esc(t(x.label)) + ICON.next + '</button>').join('');
  render('<div class="screen"><div class="top"><div style="display: flex; flex-direction: column; gap: 4px"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(back) + '">' + ICON.back + esc(t('home')) + '</button><h1>' + esc(t('settings')) + '</h1></div>' + clockHTML() + '</div>' +
    '<div class="setwrap"><nav class="setnav">' + navHTML + '</nav><div class="setpane scroll hide-scroll" id="setpane"></div></div></div>');
  /* one group at a time: moving along the list on the left shows its settings on the right */
  function showSec(id) {
    const pane = $('#setpane', viewEl);
    if (!pane || (pane.dataset.sec === id && pane.innerHTML)) return;
    setCat = id;
    const sec = SECTIONS.find((x) => x.id === id);
    pane.dataset.sec = id;
    pane.innerHTML = '<h2 class="setsech">' + esc(t(sec.label)) + '</h2><div class="settings">' + sec.html() + '</div>';
    pane.scrollTop = 0;
    $$('.setnavbtn', viewEl).forEach((b) => b.classList.toggle('on', b.dataset.key === 'sc-' + id));
    if (id === 'profile') fillExit();
    if (id === 'server') fillAdmin();
  }
  showSec(setCat);
  const keepTop = setTop; setTop = 0;
  /* back on the setting that was changed, at the same scroll; rows filled in a moment later (admin tools) catch up in refocus() */
  let wantKey = current.focusKey && !$('[data-key="' + current.focusKey + '"]', viewEl) ? current.focusKey : null;
  initFocus(current.focusKey && !wantKey ? current.focusKey : 'sc-' + setCat);
  /* Left from the settings goes back to the group they belong to (not whichever group is nearest on screen) */
  keyHandler = (e) => {
    if (e.key !== 'ArrowLeft' || modalOpen() || !focused || !focused.closest('.setpane')) return false;
    const a = focused.getBoundingClientRect();
    const more = $$('.setpane .f', viewEl).some((el) => { if (el === focused || !visible(el)) return false; const r = el.getBoundingClientRect(); return r.right <= a.left + 2 && r.bottom > a.top + 4 && r.top < a.bottom - 4; });
    if (more) return false;
    const nb = $('[data-key="sc-' + setCat + '"]', viewEl);
    if (nb) setFocus(nb);
    return true;
  };
  const keepScroll = () => { const p = $('#setpane', viewEl); if (p && keepTop) p.scrollTop = keepTop; };
  keepScroll();
  function refocus() {
    if (!wantKey || seq !== viewSeq) return;
    const el = $('[data-key="' + wantKey + '"]', viewEl);
    if (!el) return;
    wantKey = null; keepScroll(); setFocus(el, true); keepScroll();
  }
  /* Switch profile when leaving: on/off, and which profiles (none ticked = all) */
  function fillExit() { if (S.adminToken) homeUsers().then((all) => {
    const box = $('#exitsw');
    if (!box || seq !== viewSeq || all.length < 2) return;
    const drawSw = (focusKey) => {
      const on = store.get('exitSwitch', false);
      const pick = (store.get('exitSwitchUsers', []) || []).map(String);
      const el = $('#exitsw'); if (!el) return;
      el.innerHTML = row(t('exitSwitch'), '<div class="seg">' + [[false, t('off')], [true, t('swOn')]].map((x) => '<button type="button" class="f' + (on === x[0] ? ' on' : '') + '" data-key="xs-' + x[0] + '" data-act="' + A(() => { store.set('exitSwitch', x[0]); drawSw('xs-' + x[0]); }) + '">' + esc(x[1]) + '</button>').join('') + '</div>' +
        (on ? '<span class="sval">' + esc(t('exitSwitchWho')) + '</span>' + all.map((u) => '<button type="button" class="chip f' + (pick.includes(String(u.id)) ? ' on' : '') + '" data-key="xu-' + esc(u.id) + '" data-act="' + A(() => {
          const cur = (store.get('exitSwitchUsers', []) || []).map(String); const id = String(u.id);
          store.set('exitSwitchUsers', cur.includes(id) ? cur.filter((x) => x !== id) : cur.concat([id]));
          drawSw('xu-' + u.id);
        }) + '">' + (pick.includes(String(u.id)) ? ICON.check : '') + esc(u.title || u.username || '?') + (userProtected(u) ? ' 🔒' : '') + '</button>').join('') : ''));
      if (focusKey) { const f = $('[data-key="' + focusKey + '"]'); if (f) setFocus(f); }
    };
    drawSw();
    refocus();
  }).catch(() => {}); }
  /* server managers: scan libraries for new files, collections, backups */
  function fillAdmin() { isAdmin().then(async (admin) => {
    const box = $('#adminrow');
    if (!admin || !box || seq !== viewSeq) return;
    let secs = [];
    try { secs = ((await api('/library/sections')).Directory || []); } catch (e) { return; }
    if (seq !== viewSeq || !secs.length) return;
    box.outerHTML = row(t('scanLibraries'), '<span class="sval">' + esc(t('adminOnly')) + '</span>' +
      secs.map((sec) => '<button type="button" class="btn f" data-key="scan-' + esc(sec.key) + '" data-act="' + A(() => scanLibrary(sec)) + '">' + ICON.search + esc(sec.title) + '</button>').join('') +
      (secs.length > 1 ? '<button type="button" class="btn f" data-key="scan-all" data-act="' + A(() => secs.forEach(scanLibrary)) + '">' + esc(t('scanAll')) + '</button>' : '')) +
      (typeof collRunAll === 'function' ? row(t('collTitle'), '<span class="sval" id="collstat">' + esc(collStatusText()) + '</span>' +
        '<button type="button" class="btn f" data-key="collnow" data-act="' + A(() => collRunAll(false)) + '">' + ICON.stack + esc(t('collBuild')) + '</button>' +
        '<button type="button" class="chip f' + (store.get('collAuto', false) ? ' on' : '') + '" data-key="collauto" data-act="' + A(() => { store.set('collAuto', !store.get('collAuto', false)); rerun(); }) + '">' + (store.get('collAuto', false) ? ICON.check : '') + esc(t('collWeekly')) + '</button>') : '') +
      /* artwork backup: for the main account and the profiles given the admin tools */
      (typeof asSettingsHTML === 'function' ? row(t('asTitle'), asSettingsHTML()) : '') +
      (typeof ghSettingsHTML === 'function' ? row(t('ghTitle'), ghSettingsHTML()) : '') +
      '<div id="adminusers"></div>';
    refocus();
    /* the main account (signed in as itself) chooses which Home profiles get the admin tools on this TV */
    if (!S.adminToken) return;
    const isHomeAdmin = (u) => u.admin === true || u.admin === '1' || u.admin === 1;
    let all = [];
    try { all = parseRecords(await fetchText(tvURL('/api/home/users', {}, S.adminToken), { timeout: 8000 }), 'User'); } catch (e) { return; }
    const owner = all.find(isHomeAdmin);
    if (S.user && (!owner || String(S.user.id) !== String(owner.id))) return;
    const users = all.filter((u) => !isHomeAdmin(u));
    const ub = $('#adminusers');
    if (!ub || seq !== viewSeq || !users.length) return;
    const drawUsers = (focusKey) => {
      const on = (store.get('adminUsers', []) || []).map(String);
      const box2 = $('#adminusers');
      if (!box2) return;
      box2.innerHTML = row(t('adminUsers'), '<span class="sval">' + esc(t('adminUsersNote')) + '</span>' + users.map((u) => '<button type="button" class="chip f' + (on.includes(String(u.id)) ? ' on' : '') + '" data-key="au-' + esc(u.id) + '" data-act="' + A(() => {
        const cur = (store.get('adminUsers', []) || []).map(String);
        const id = String(u.id);
        store.set('adminUsers', cur.includes(id) ? cur.filter((x) => x !== id) : cur.concat([id]));
        drawUsers('au-' + u.id);
      }) + '">' + (on.includes(String(u.id)) ? ICON.check : '') + esc(u.title || u.username || '?') + '</button>').join(''));
      if (focusKey) setFocus($('[data-key="' + focusKey + '"]'));
    };
    drawUsers();
    refocus();
  }); }
}
function pickQuality(cur, onPick, note, extra) {
  openModal(sheetHeader(t('quality'), note || '') +
    '<div class="optlist">' + QUALITIES.map((q) => optionRow('q-' + q.id, q.id === 'orig' ? t('original') : t('convertTo', { q: q.label }), [], q.id === cur, A(() => onPick(q.id)), q.id === 'orig' ? t('originalNote') : '')).join('') + '</div>' + (extra || ''),
  'q-' + cur);
}
function pickLanguage() {
  openModal(sheetHeader(t('language')) + '<div class="optlist">' +
    LANGS.map((l) => optionRow('l-' + l.code, l.name, [l.code.toUpperCase()], l.code === S.lang, A(() => { S.lang = l.code; store.set(userKey('lang'), l.code); if (!S.user) store.set('lang', l.code); applyLangChange(); closeModal(true); rerun(); }))).join('') + '</div>', 'l-' + S.lang);
}

/* ---------- shared item rendering ---------- */
function itemTitle(it) {
  if (it.type === 'episode') return it.grandparentTitle || it.title;
  if (it.type === 'season') return it.parentTitle || it.title;
  return it.title;
}
function itemSub(it, mode) {
  if (it.type === 'episode') return epCode(it) + (mode === 'deck' && leftText(it) ? ' · ' + leftText(it) : (it.title ? ' · ' + it.title : ''));
  if (it.type === 'season') return it.title;
  if (it.type === 'show') return [it.year, seasonsText(it.childCount)].filter(Boolean).join(' · ');
  if (mode === 'deck') return leftText(it) || t('upNext');
  return [it.year, durText(it.duration)].filter(Boolean).join(' · ');
}
/* A YouTube trailer found on TMDB: on the TV through your trailer page (or the YouTube app), on a computer in the page. */
async function tmdbTrailer(isShow, tmdbId, title) {
  if (!S.tmdb || !tmdbId) { toast(S.tmdb ? t('noTrailer') : t('trailerNeedsKey'), 6000); return; }
  try {
    /* TMDB lists only English videos unless asked: also ask for trailers in your subtitle language (local
       distributors' trailers usually have the subtitles burned in) and prefer those */
    const cc = prefLangOrder()[0];
    const j = await tmdbGet('/' + (isShow ? 'tv' : 'movie') + '/' + tmdbId + '/videos', { include_video_language: cc + ',en,null' });
    const vids = (j.results || []).filter((v) => v.site === 'YouTube');
    const mine = vids.filter((x) => x.iso_639_1 === cc);
    const pick = (l) => l.find((x) => x.type === 'Trailer' && x.official) || l.find((x) => x.type === 'Trailer');
    const v = (cc !== 'en' && pick(mine)) || pick(vids.filter((x) => x.iso_639_1 !== cc)) || pick(vids) || vids[0];
    if (!v) { toast(t('noTrailer'), 5000); return; }
    if (window.IS_TV && S.ytPage && S.ytWhere !== 'yt') { trailerInApp(v.key, title); return; }
    if (window.IS_TV) { openYouTube(v.key); return; }
    openModal('<iframe class="yt" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube.com/embed/' + encodeURIComponent(v.key) + '?autoplay=1&rel=0&modestbranding=1" title="' + esc(t('trailer')) + '" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>' +
      '<button type="button" class="btn f ytclose" data-default data-act="' + A(() => closeModal()) + '">' + ICON.back + esc(t('back')) + '</button>', null, true);
  } catch (e) { toast(t('noTrailer'), 5000); }
}
/* With your own trailer page set up (Settings), YouTube trailers play inside the app: the page has a real
   web address, which YouTube needs, and the app steers it with play/pause and skip commands. */
function trailerInApp(id, title) {
  const cc = prefLangOrder()[0];
  const src = S.ytPage + (S.ytPage.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(id) + '&cc=' + encodeURIComponent(cc) + '&hl=' + encodeURIComponent(S.lang) + '&_v=' + encodeURIComponent(VERSION);
  const el = openModal('<iframe class="yt ytpage" tabindex="-1" src="' + esc(src) + '" title="' + esc(t('trailer')) + '" allow="autoplay; encrypted-media; fullscreen"></iframe>' +
    '<div class="ytbar"><span class="yttitle">' + esc(title || '') + '</span><span class="ytpos" id="ytpos"></span><span class="ythint">' + esc(t('ytHint')) + ' · ' + esc(t('ytHintYt')) + '</span></div>', 'ytback', true);
  el.classList.add('trailerpage');
  const frame = $('iframe', el);
  const cmd = (c) => { try { frame.contentWindow.postMessage(c, '*'); } catch (e) { /* ignore */ } };
  let hideT = null;
  const wakeBar = () => { el.classList.remove('idle'); clearTimeout(hideT); hideT = setTimeout(() => el.classList.add('idle'), 4000); };
  wakeBar();
  let failed = false;
  const onMsg = (e) => {
    const d = e.data || {};
    if (d.yt === 'time') { const p = $('#ytpos'); if (p && d.d) p.textContent = tc(d.t) + ' / ' + tc(d.d); }
    if (d.yt === 'state' && d.s === 0) closeModal();
    if (d.yt === 'cc') {
      const ln0 = (LANGS.find((l) => l.code === cc) || { name: cc }).name; const ln = S.lang === 'sv' || S.lang === 'cs' ? ln0.toLowerCase() : ln0;
      const msg = d.mode === 'looking' ? t('ytCcLooking', { l: ln }) : d.mode === 'own' ? t('ytCcOwn', { l: ln }) : d.mode === 'translated' ? t('ytCcTranslated', { l: ln }) : t('ytCcNone', { l: ln });
      let c = $('.ytcc', el); if (!c) { const bar = $('.ythint', el); if (bar) { bar.insertAdjacentHTML('beforebegin', '<span class="ytcc"></span>'); c = $('.ytcc', el); } } if (c) { c.textContent = msg; c.className = 'ytcc ' + d.mode; } if (d.mode !== 'looking') wakeBar();
    }
    if (d.yt === 'error' && !failed) { failed = true; closeModal(); toast(t('ytPageFailed'), 6000); openYouTube(id); }
  };
  window.addEventListener('message', onMsg);
  const prevKeys = keyHandler;
  keyHandler = (e) => {
    if (!document.contains(el)) return prevKeys ? prevKeys(e) : false;
    wakeBar();
    if (e.key === 'Enter' || e.key === ' ') { cmd({ cmd: 'toggle' }); return true; }
    if (e.key === 'ArrowLeft') { cmd({ cmd: 'seek', by: -10 }); return true; }
    if (e.key === 'ArrowRight') { cmd({ cmd: 'seek', by: 10 }); return true; }
    /* an advert you can't skip here: Down hands the trailer to the YouTube app (your account, no ads with Premium) */
    if (e.key === 'ArrowDown') { closeModal(); openYouTube(id); return true; }
    return false;
  };
  el._onclose = () => { clearTimeout(hideT); window.removeEventListener('message', onMsg); keyHandler = prevKeys; };
}
/* Trailers on the TV open in the YouTube app: YouTube refuses to play inside an installed app
   ("video player configuration error"), because such apps don't send the web address YouTube now requires.
   First the same route a phone uses to cast to the TV (DIAL), then a direct launch of the YouTube app. */
/* How long a YouTube video is, asked of the trailer page quietly before the YouTube app opens (0 = unknown) */
function ytDuration(id) {
  return new Promise((resolve) => {
    if (!S.ytPage) { resolve(0); return; }
    const f = document.createElement('iframe');
    f.className = 'ytprobe';
    f.setAttribute('allow', 'autoplay; encrypted-media');
    f.src = S.ytPage + (S.ytPage.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(id) + '&probe=1&_v=' + encodeURIComponent(VERSION);
    let done = false;
    const end = (d) => { if (done) return; done = true; window.removeEventListener('message', on); clearTimeout(to); f.remove(); resolve(d || 0); };
    const on = (e) => { const d = e.data || {}; if (e.source === f.contentWindow && d.yt === 'dur') end(d.d); if (e.source === f.contentWindow && d.yt === 'error') end(0); };
    window.addEventListener('message', on);
    const to = setTimeout(() => end(0), 7000);
    document.body.appendChild(f);
  });
}
/* After a trailer in the YouTube app, PLEX:arctic comes back to the front by itself, where you left it */
let ytBackT = null;
function ytComeBack(sec) {
  clearTimeout(ytBackT);
  if (!sec || !window.IS_TV) return;
  /* a few seconds for the YouTube app to start; very short "videos" are probably an advert's length */
  const ms = (Math.max(sec, 60) + 10) * 1000;
  ytBackT = setTimeout(() => {
    if (!document.hidden) return;
    try { tizen.application.launch(tizen.application.getCurrentApplication().appInfo.id, () => {}, () => {}); } catch (e) { /* not a TV */ }
  }, ms);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { clearTimeout(ytBackT); ytBackT = null; return; }
  /* the app can now keep running in the background (for coming back from YouTube): a film doesn't play on unseen */
  const v = document.getElementById('vid');
  if (v && !v.paused) { try { v.pause(); } catch (e) { /* ignore */ } }
});
async function openYouTube(id) {
  toast(t('trailerYouTube'), 4000);
  const dur = await ytDuration(id);
  ytComeBack(dur);
  try { fetch('http://127.0.0.1:8080/ws/apps/YouTube', { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: 'v=' + id }).catch(() => {}); } catch (e) { /* ignore */ }
  await sleep(3000);
  if (document.hidden) return;
  const YT = '111299001912';
  const plain = () => { try { tizen.application.launch(YT, () => toast(t('trailerSearch'), 8000), () => toast(t('noTrailer'), 5000)); } catch (e) { toast(t('noTrailer'), 5000); } };
  try {
    const ctl = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/view', 'https://www.youtube.com/watch?v=' + id, null, null,
      [new tizen.ApplicationControlData('PAYLOAD', [JSON.stringify({ values: 'v=' + id })])]);
    tizen.application.launchAppControl(ctl, YT, () => {}, plain);
  } catch (e) { plain(); }
}
/* "Trailer" from a menu: the same choice as on the details page (Plex's own trailer or the one from TMDB) */
async function trailerFor(it) {
  const key = it.type === 'season' ? (it.parentRatingKey || it.ratingKey) : it.ratingKey;
  try {
    const [mres, xres] = await Promise.all([api('/library/metadata/' + key, { includeGuids: 1 }), api('/library/metadata/' + key + '/extras').catch(() => ({}))]);
    const m = (mres.Metadata || [])[0];
    if (!m) { toast(t('noTrailer'), 5000); return; }
    const local = (xres.Metadata || []).find((x) => x.subtype === 'trailer' || String(x.extraType) === '1') || null;
    const tmdbId = tmdbIdOf(m) || 0;
    if (local && !(S.trailerSrc === 'youtube' && S.tmdb && tmdbId)) return go(viewPlayer, [local.ratingKey, { fromStart: true }]);
    return tmdbTrailer(m.type === 'show', tmdbId, m.title);
  } catch (e) { toast(t('noTrailer'), 5000); }
}
/* Options for a movie or episode, opened by holding OK on it. */
async function itemMenuByKey(key) {
  try { const m = ((await api('/library/metadata/' + key)).Metadata || [])[0]; if (m) itemMenu(m); } catch (e) { /* ignore */ }
}
/* Shows (and seasons): play on where you are, start from the first episode, open, mark everything watched or unwatched. */
function showMenu(it) {
  const showKey = it.type === 'season' ? (it.parentRatingKey || it.ratingKey) : it.ratingKey;
  const title = it.type === 'season' ? (it.parentTitle || it.title) : it.title;
  const left = it.leafCount ? it.leafCount - (it.viewedLeafCount || 0) : 0;
  const allSeen = it.leafCount && !left;
  const eps = async () => ((await api('/library/metadata/' + showKey + '/allLeaves')).Metadata || []).slice().sort((a, b) => (a.parentIndex - b.parentIndex) || (a.index - b.index));
  const rows = [];
  rows.push(optionRow('cx-next', it.viewedLeafCount ? t('playNextEp') : t('startWatching'), [], false, A(async () => {
    closeModal(true);
    try { const all = await eps(); const n = all.find((e) => e.viewOffset) || all.find((e) => !e.viewCount) || all[0]; if (n) go(viewPlayer, [n.ratingKey]); } catch (e) { toast(t('noFile'), 4000); }
  }), left && it.viewedLeafCount ? t('nLeft', { n: left }) : ''));
  rows.push(optionRow('cx-first', t('fromFirstEp'), [], false, A(async () => {
    closeModal(true);
    try { const all = await eps(); const f = all.find((e) => e.parentIndex >= 1) || all[0]; if (f) go(viewPlayer, [f.ratingKey, { fromStart: true }]); } catch (e) { toast(t('noFile'), 4000); }
  }), 'S1 E1'));
  rows.push(optionRow('cx-wt', t('wt'), [], false, A(() => { closeModal(true); wtStart(it); }), t('wtMenuNote')));
  rows.push(optionRow('cx-open', t('ctxShow'), [], false, A(() => { closeModal(true); go(viewDetails, [showKey]); })));
  rows.push(optionRow('cx-trailer', t('trailer'), [], false, A(() => { closeModal(true); trailerFor({ type: 'show', ratingKey: showKey }); })));
  if (typeof wlRow === 'function' && it.type === 'show' && wlRow(it)) rows.push(wlRow(it));
  if (typeof tasteRows === 'function' && it.type === 'show') tasteRows(it).forEach((r) => rows.push(r));
  if (typeof artAllowedNow === 'function' && artAllowedNow()) rows.push(optionRow('cx-art', t('artChange'), [], false, A(() => { closeModal(true); artEditor({ ratingKey: showKey }); }), t('artMenuNote')));
  rows.push(optionRow('cx-seen', allSeen ? t('markUnwatched') : t('markWatched'), [], false, A(async () => {
    closeModal(true);
    try { await fetch(pmsURL(allSeen ? '/:/unscrobble' : '/:/scrobble', { key: showKey, identifier: 'com.plexapp.plugins.library' })); } catch (e) { /* ignore */ }
    toast(allSeen ? t('ctxResetDone') : t('markedWatched'), 3000);
    rerun();
  }), allSeen ? '' : t('markShowNote')));
  const prevArt = modalArt;
  modalArt = imgURL(posterOf(it), 440, 660) || prevArt;
  gradSheet(openModal(sheetHeader(title, it.leafCount ? t('nEpisodesLeft', { n: left, m: it.leafCount }) : '') + '<div class="optlist">' + rows.join('') + '</div>', 'cx-next'));
  modalArt = prevArt;
}
function itemMenu(it) {
  if (it && it.virtual) return typeof woMenu === 'function' ? woMenu(it) : undefined;
  if (it && (it.type === 'show' || it.type === 'season')) return showMenu(it);
  if (!it || !it.ratingKey || (it.type !== 'movie' && it.type !== 'episode')) return;
  const ep = it.type === 'episode';
  const rows = [];
  if (it.viewOffset) rows.push(optionRow('cx-resume', t('resume'), [], false, A(() => { closeModal(true); go(viewPlayer, [it.ratingKey]); }), leftText(it)));
  rows.push(optionRow('cx-start', it.viewOffset ? t('fromStart') : t('play'), [], false, A(() => { closeModal(true); go(viewPlayer, [it.ratingKey, { fromStart: true }]); })));
  rows.push(optionRow('cx-wt', t('wt'), [], false, A(() => { closeModal(true); wtStart(it); }), t('wtMenuNote')));
  rows.push(optionRow('cx-open', ep ? t('ctxEpisode') : t('ctxDetails'), [], false, A(() => { closeModal(true); go(viewDetails, [it.ratingKey]); })));
  if (!ep) rows.push(optionRow('cx-trailer', t('trailer'), [], false, A(() => { closeModal(true); trailerFor(it); })));
  if (typeof wlRow === 'function' && wlRow(it)) rows.push(wlRow(it));
  if (typeof tasteRows === 'function') tasteRows(it).forEach((r) => rows.push(r));
  if (ep && it.grandparentRatingKey) rows.push(optionRow('cx-show', t('ctxShow'), [], false, A(() => { closeModal(true); go(viewDetails, [it.grandparentRatingKey]); }), it.grandparentTitle));
  rows.push(optionRow('cx-subs', t('subtitles'), [], false, A(async () => {
    const m = ((await api('/library/metadata/' + it.ratingKey)).Metadata || [])[0];
    const part = m && m.Media && m.Media[0] && m.Media[0].Part && m.Media[0].Part[0];
    if (!part) { toast(t('noFile'), 5000); return; }
    openSubPicker({ ratingKey: it.ratingKey, part: part, subs: (part.Stream || []).filter((x) => x.streamType === 3), guided: false, onChosen: () => { closeModal(); toast(t('ctxSubsSaved'), 3500); } });
  })));
  if (!it.viewCount || it.viewOffset) rows.push(optionRow('cx-watched', t('markWatched'), [], false, A(async () => {
    closeModal(true);
    try { await fetch(pmsURL('/:/scrobble', { key: it.ratingKey, identifier: 'com.plexapp.plugins.library' })); } catch (e) { /* ignore */ }
    toast(t('markedWatched'), 3000);
    rerun();
  })));
  if (it.viewCount || it.viewOffset) rows.push(optionRow('cx-reset', t('ctxReset'), [], false, A(async () => {
    closeModal(true);
    const id = 'com.plexapp.plugins.library';
    try { await fetch(pmsURL('/:/unscrobble', { key: it.ratingKey, identifier: id })); } catch (e) { /* ignore */ }
    try { await fetch(pmsURL('/actions/removeFromContinueWatching', { ratingKey: it.ratingKey }), { method: 'PUT' }); } catch (e) { /* older servers */ }
    toast(t('ctxResetDone'), 3500);
    rerun();
  }), t('ctxResetSub')));
  if (ep || it.viewOffset) rows.push(optionRow('cx-deck', t('deckRemove'), [], false, A(() => { closeModal(true); deckRemove(it); }), t('deckRemoveSub')));
  if (typeof artAllowedNow === 'function' && artAllowedNow()) rows.push(optionRow('cx-art', t('artChange'), [], false, A(() => { closeModal(true); artEditor(it); }), t('artMenuNote')));
  const prevArt = modalArt;
  modalArt = imgURL(posterOf(it), 440, 660) || prevArt;
  gradSheet(openModal(sheetHeader(ep ? (it.grandparentTitle || itemTitle(it)) : itemTitle(it), ep ? epCode(it) + (it.title ? ' · ' + it.title : '') : (it.year || '') + '') +
    '<div class="optlist">' + rows.join('') + '</div>', it.viewOffset ? 'cx-resume' : 'cx-start'));
  modalArt = prevArt;
}
/* "Remove from Continue watching": the server is told (newer Plex servers honour it), and the app also hides it
   itself for this profile until you watch it again */
function deckHidden() { return store.get(userKey('deckHidden'), {}) || {}; }
function deckFilter(list) {
  const h = deckHidden();
  return list.filter((it) => { const v = h[it.ratingKey]; return v == null || (it.lastViewedAt || 0) > v; });
}
async function deckRemove(it) {
  const h = deckHidden();
  h[it.ratingKey] = it.lastViewedAt || Math.floor(Date.now() / 1000);
  const ks = Object.keys(h); if (ks.length > 200) ks.sort((a, b) => h[a] - h[b]).slice(0, ks.length - 200).forEach((k) => delete h[k]);
  store.set(userKey('deckHidden'), h);
  try { await fetch(pmsURL('/actions/removeFromContinueWatching', { ratingKey: it.ratingKey }), { method: 'PUT' }); } catch (e) { /* older servers: the app's own hiding still works */ }
  toast(t('deckRemoved'), 3500);
  rerun();
}
function openItem(it) {
  if (it.type === 'episode') return go(viewDetails, [it.ratingKey]);
  if (it.type === 'season') return go(viewDetails, [it.parentRatingKey || it.ratingKey]);
  return go(viewDetails, [it.ratingKey]);
}
function progress(it) {
  const dur = it.duration || (it.Media && it.Media[0] && it.Media[0].duration) || 0;
  if (!dur || !it.viewOffset) return 0;
  /* started items always show a little, and never look finished */
  return Math.max(2, Math.min(98, Math.round(it.viewOffset / dur * 1000) / 10));
}
function posterOf(it) {
  if (it.type === 'episode') return it.grandparentThumb || it.parentThumb || it.thumb;
  if (it.type === 'season') return it.thumb || it.parentThumb;
  return it.thumb;
}
function cardHTML(it, key, action, opts) {
  opts = opts || {};
  const poster = opts.poster || imgURL(posterOf(it), 300, 450);
  const pct = progress(it);
  const isShowish = it.type === 'show' || it.type === 'season';
  /* shows: watched only when every episode is; otherwise the corner shows how many are left */
  const watched = isShowish ? (it.leafCount && it.viewedLeafCount >= it.leafCount) : (it.viewCount && !it.viewOffset);
  const unwatchedN = isShowish && it.leafCount ? it.leafCount - (it.viewedLeafCount || 0) : 0;
  const ctx = opts.ctx ? ' data-ctx="' + opts.ctx + '"' : it && it.ratingKey && ['movie', 'episode', 'show', 'season'].includes(it.type) ? ' data-ctx="' + A(() => itemMenu(it)) + '"' : '';
  return '<div class="card f" data-key="' + esc(key) + '" data-act="' + action + '"' + ctx + '>' +
    '<div class="cimg">' +
    (poster ? '<img class="img" loading="lazy" src="' + esc(poster) + '" alt="">' : '<div class="img"></div>') +
    (watched ? '<span class="watched" aria-label="' + esc(t('watched')) + '">' + ICON.check + '</span>' : unwatchedN > 0 ? '<span class="watched leftn" aria-label="' + esc(t('nLeft', { n: unwatchedN })) + '">' + unwatchedN + '</span>' : '') +
    (opts.badge ? '<span class="badge">' + esc(opts.badge) + '</span>' : '') +
    '</div>' +
    (opts.bar && pct ? '<div class="bar"><i style="width: ' + pct + '%"></i></div>' : '') +
    '<div class="t">' + esc(opts.title || itemTitle(it)) + '</div>' +
    '<div class="s">' + esc(opts.sub != null ? opts.sub : itemSub(it, opts.mode)) + '</div>' +
    (opts.tags && opts.tags.length ? '<div class="tags ctags">' + tagsHTML(opts.tags) + '</div>' : '') + '</div>';
}
function lineHTML(it, key, action, opts) {
  opts = opts || {};
  const thumb = imgURL(it.type === 'episode' ? (it.thumb || it.grandparentArt) : (it.art || it.thumb), 128, 72);
  const pct = progress(it);
  const title = it.type === 'episode' ? itemTitle(it) + ' · ' + epCode(it) : itemTitle(it);
  const meta = opts.mode === 'deck' ? (leftText(it) || t('upNext')) : (it.type === 'episode' ? (it.title || '') : (it.year || ''));
  return '<div class="line f" data-key="' + esc(key) + '" data-act="' + action + '">' +
    (thumb ? '<img class="thumb" loading="lazy" src="' + esc(thumb) + '" alt="">' : '<div class="thumb"></div>') +
    '<div class="main"><div class="row"><span class="title">' + esc(title) + '</span><span class="meta">' + esc(meta) + '</span></div>' +
    (opts.mode === 'deck' ? '<div class="bar"><i style="width: ' + pct + '%"></i></div>' : '') +
    '</div></div>';
}

/* ---------- library index (used to mark trending titles you own) ---------- */
let libIndex = null;
/* each library's titles, kept a little while so going back and forth doesn't read them all again */
const libCache = new Map();
async function loadLibIndex(sections) {
  if (libIndex) return libIndex;
  const idx = new Map();
  await Promise.all(sections.filter((s) => s.type === 'movie' || s.type === 'show').map(async (s) => {
    try {
      const res = await api('/library/sections/' + s.key + '/all', { includeGuids: 1, 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 20000 });
      (res.Metadata || []).forEach((it) => {
        (it.Guid || []).forEach((g) => {
          const m = /^tmdb:\/\/(\d+)/.exec(g.id || '');
          if (m) idx.set((s.type === 'movie' ? 'movie:' : 'tv:') + m[1], it);
        });
      });
    } catch (e) { /* skip this section */ }
  }));
  libIndex = idx;
  return idx;
}
let trendingCache = null;
async function loadTrending() {
  if (!S.tmdb) return null;
  if (trendingCache && trendingCache.lang === S.lang) return trendingCache.items;
  const tl = { en: 'en-US', sv: 'sv-SE', cs: 'cs-CZ', uk: 'uk-UA', el: 'el-GR' }[S.lang] || 'en-US';
  const isBearer = S.tmdb.length > 60;
  const url = 'https://api.themoviedb.org/3/trending/all/week?language=' + tl + (isBearer ? '' : '&api_key=' + encodeURIComponent(S.tmdb));
  const r = await fetch(url, { headers: isBearer ? { Authorization: 'Bearer ' + S.tmdb, Accept: 'application/json' } : { Accept: 'application/json' } });
  if (!r.ok) throw new Error('tmdb ' + r.status);
  const j = await r.json();
  const items = (j.results || []).filter((x) => x.media_type === 'movie' || x.media_type === 'tv').slice(0, 20);
  trendingCache = { lang: S.lang, items: items };
  return items;
}

/* ---------- home ---------- */
async function viewHome() {
  const seq = viewSeq;
  render('<div class="screen"><div class="top"><h1>' + esc(t('home')) + '</h1>' + clockHTML() + '</div><div class="empty">' + esc(t('loading')) + '</div></div>');
  const secs = (await api('/library/sections')).Directory || [];
  const movieSec = secs.find((s) => s.type === 'movie');
  const showSec = secs.find((s) => s.type === 'show');
  const recent = (sec) => sec ? api('/library/sections/' + sec.key + '/recentlyAdded', { 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 12 }).catch(() => ({})) : Promise.resolve({});
  const total = (sec) => sec ? api('/library/sections/' + sec.key + '/all', { 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 0 }).then((r) => r.totalSize || r.size || 0).catch(() => 0) : Promise.resolve(0);
  const hubs = (sec) => sec ? api('/hubs/sections/' + sec.key, { count: 10 }).then((r) => r.Hub || []).catch(() => []) : Promise.resolve([]);
  const deckReq = api('/library/onDeck').catch(() => api('/hubs/continueWatching/items').catch(() => ({})));
  const [deck, raM, raS, nM, nS, hM, hS] = await Promise.all([deckReq, recent(movieSec), recent(showSec), total(movieSec), total(showSec), hubs(movieSec), hubs(showSec)]);
  if (seq !== viewSeq) return;
  const deckItems = deckFilter(deck.Metadata || []);
  const skip = /recentlyadded|ondeck|continuewatching|inprogress/i;
  const hubRows = [];
  const pick = (list) => list.filter((h) => !skip.test(h.hubIdentifier || h.key || '') && (h.Metadata || []).length >= 4);
  const a = pick(hM), b = pick(hS);
  for (let i = 0; i < Math.max(a.length, b.length) && hubRows.length < 8; i++) {
    if (a[i]) hubRows.push(a[i]);
    if (b[i] && hubRows.length < 8) hubRows.push(b[i]);
  }
  const data = {
    secs: secs, movieSec: movieSec, showSec: showSec, nM: nM, nS: nS,
    deckM: deckItems.filter((i) => i.type === 'movie').slice(0, 5),
    deckS: deckItems.filter((i) => i.type === 'episode').slice(0, 5),
    raM: (raM.Metadata || []).slice(0, 5),
    raS: (raS.Metadata || []).slice(0, 5),
    artM: (raM.Metadata || []).map((i) => i.art).find(Boolean),
    artS: (raS.Metadata || []).map((i) => i.grandparentArt || i.art || i.parentArt).find(Boolean),
    hubs: hubRows,
    deckAll: deckItems, raMAll: raM.Metadata || [], raSAll: raS.Metadata || [], spot: null, seq: seq,
    trending: null, trendingState: S.tmdb ? 'loading' : 'nokey'
  };
  /* coming back to Home: remember what was selected, so it can be selected again once the lower rows exist */
  data.wantFocus = current.focusKey || null;
  drawHome(data);
  data.autoKey = focused && focused.dataset.key;
  if (showSec) {
    const off = onRadar(() => { if (seq === viewSeq) { updateSoon(); updateWeek(); } });
    cleanup = () => { off(); clearInterval(spot.timer); };
    loadRadar(secs);
  } else cleanup = () => clearInterval(spot.timer);
  if (S.tmdb) {
    try {
      const [items, idx] = await Promise.all([loadTrending(), loadLibIndex(secs)]);
      if (seq !== viewSeq) return;
      data.trending = items.map((x) => ({ x: x, own: idx.get(x.media_type + ':' + x.id) || null }));
      data.trendingState = 'ok';
    } catch (e) {
      data.trendingState = 'failed';
    }
    if (seq !== viewSeq) return;
    current.focusKey = focused && focused.dataset.key;
    const sc = $('.scroll', viewEl);
    const top = sc ? sc.scrollTop : 0;
    drawHome(data);
    const sc2 = $('.scroll', viewEl);
    if (sc2) sc2.scrollTop = top;
  }
}
function drawHome(d) {
  const mode = S.homeMode;
  const head = (sec, art, label, n) => sec
    ? '<button type="button" class="head-tile f" data-key="head-' + sec.key + '" data-act="' + A(() => go(viewLibrary, [sec])) + '">' +
      (art ? '<img src="' + esc(imgURL(art, 1100, 620)) + '" alt="">' : '') +
      '<div class="fade"></div><div class="in"><b>' + esc(label) + '</b><span>' + esc(n ? t('browseN', { n: n }) : t('browse')) + ICON.next + '</span></div></button>'
    : '<div class="head-tile"><div class="fade"></div><div class="in"><b>' + esc(label) + '</b><span>' + esc(t('noLibrary')) + '</span></div></div>';
  const col = (items, rowKey, kind) => {
    if (!items.length) return '<div class="rowcol"><div class="empty">' + esc(t('nothing')) + '</div></div>';
    const list = mode === 'fanart' ? items.slice(0, 4) : items;
    const cells = list.map((it, i) => {
      const act = A(() => openItem(it));
      const key = rowKey + '-' + i;
      if (mode === 'fanart') return fanCardHTML(it, key, act, kind);
      return mode === 'covers' ? cardHTML(it, key, act, { bar: kind === 'deck', mode: kind }) : lineHTML(it, key, act, { mode: kind });
    }).join('');
    return '<div class="rowcol' + (mode === 'covers' ? ' covers' : mode === 'fanart' ? ' fan' : '') + '">' + cells + '</div>';
  };
  let extra = '';
  if (d.trendingState === 'nokey') {
    extra += '<section class="hub"><h2>' + esc(t('trending')) + '</h2><button type="button" class="btn f" data-key="tr-hint" data-act="' + A(() => go(viewSettings)) + '">' + ICON.gear + esc(t('trendingHint')) + '</button></section>';
  } else if (d.trendingState === 'failed') {
    extra += '<section class="hub"><h2>' + esc(t('trending')) + '</h2><div class="empty">' + esc(t('trendingFailed')) + '</div></section>';
  } else if (d.trendingState === 'ok' && d.trending && d.trending.length) {
    extra += '<section class="hub"><div class="hubhead"><h2>' + esc(t('trending')) + '</h2><span>' + esc(t('trendingSub')) + '</span></div><div class="grid10">' + d.trending.slice(0, 8).map((tr, i) => {
      const x = tr.x;
      const title = x.title || x.name || '';
      const year = (x.release_date || x.first_air_date || '').slice(0, 4);
      const act = A(() => (tr.own ? openItem(tr.own) : showTrending(x)));
      return cardHTML(tr.own || {}, 'tr-' + i, act, { poster: tr.own && tr.own.thumb ? imgURL(tr.own.thumb, 300, 450) : x.poster_path ? 'https://image.tmdb.org/t/p/w342' + x.poster_path : '', title: title, sub: [year, x.media_type === 'tv' ? t('shows') : t('movies')].filter(Boolean).join(' · '), badge: tr.own ? t('inLibrary') : '' });
    }).join('') + '</div></section>';
  } else if (d.trendingState === 'loading') {
    extra += '<section class="hub"><h2>' + esc(t('trending')) + '</h2><div class="empty">' + esc(t('loading')) + '</div></section>';
  }
  extra += d.hubs.map((h, hi) => '<section class="hub"><h2>' + esc(h.title) + '</h2><div class="grid10">' +
    (h.Metadata || []).slice(0, 8).map((it, i) => cardHTML(it, 'h' + hi + '-' + i, A(() => openItem(it)))).join('') + '</div></section>').join('');

  const topHTML = homeTop(d);
  if (mode === 'spotlight') { drawSpotlight(d, topHTML, extra); startSpot(d, d.seq); fillHero(d); return; }
  render('<div class="screen">' + topHTML +
    '<div class="scroll hide-scroll"><div class="homegrid">' + soonHTML() +
    head(d.movieSec, d.artM, t('allMovies'), d.nM) + head(d.showSec, d.artS, t('allShows'), d.nS) +
    '<div class="rowlabel"><b>' + esc(t('continue')) + '</b><span>' + esc(t('continueSub')) + '</span></div>' +
    col(d.deckM, 'cm', 'deck') + col(d.deckS, 'cs', 'deck') +
    '<div class="rowlabel"><b>' + esc(t('recent')) + '</b><span>' + esc(t('recentSub')) + '</span></div>' +
    col(d.raM, 'rm', 'recent') + col(d.raS, 'rs', 'recent') +
    '</div>' + extra + '</div></div>');
  initFocus(current.focusKey || 'cs-0');
}
const LOOK_ICON = '<svg class="lookicon" width="30" height="30" viewBox="0 0 34 34" aria-hidden="true"><polygon class="l1" points="5,5 21,5 5,21"/><polygon class="l2" points="21,5 29,5 29,13 13,29 5,29 5,21"/><polygon class="l3" points="29,13 29,29 13,29"/></svg>';
/* Home top bar: logo, the main places, settings, who is watching, clock. Layout, theme and language live in Settings. */
function homeTop(d) {
  const name = (S.user && S.user.title) || (S.account && S.account.title) || t('switchUser');
  const nav = (key, label, act, on) => '<button type="button" class="navbtn f' + (on ? ' on' : '') + '" data-key="' + key + '" data-act="' + A(act) + '">' + label + '</button>';
  return '<div class="top hometop"><div class="wordmark hlogo">' + LOGO + '</div>' +
    '<nav class="mainnav">' +
    nav('nav-home', esc(t('home')), () => {}, true) +
    (d.movieSec ? nav('nav-movies', esc(t('movies')), () => go(viewLibrary, [d.movieSec])) : '') +
    (d.showSec ? nav('nav-shows', esc(t('shows')), () => go(viewLibrary, [d.showSec])) : '') +
    (d.showSec ? nav('nav-cal', esc(t('calendarNav')), () => go(viewCalendar)) : '') +
    ((d.movieSec || d.showSec) ? '<button type="button" class="navbtn icon f" data-key="nav-search" aria-label="' + esc(t('search')) + '" data-act="' + A(() => go(viewLibrary, [{ key: 'all', type: 'all', title: t('searchAllTitle') }, null, { search: true }])) + '">' + ICON.search + '<span class="nlbl">' + esc(t('search')) + '</span></button>' : '') +
    '</nav>' +
    '<div class="hright">' +
    '<button type="button" class="wtbadge" hidden data-act="' + A(() => wtPanel()) + '"></button>' +
    '<button type="button" class="navbtn icon f" data-key="nav-settings" aria-label="' + esc(t('settings')) + '" data-act="' + A(() => go(viewSettings)) + '">' + ICON.sliders + '<span class="nlbl">' + esc(t('settings')) + '</span></button>' +
    '<button type="button" class="navbtn icon f" data-key="nav-look" aria-label="' + esc(t('lookTitle')) + '" data-act="' + A(() => lookMenu()) + '">' + LOOK_ICON + '<span class="nlbl">' + esc(t('lookTitle')) + '</span></button>' +
    '<button type="button" class="userbtn f" data-key="nav-user" data-act="' + A(() => go(viewUsers)) + '"><span class="av">' + esc(String(name).charAt(0).toUpperCase()) + '</span>' + esc(name) + '</button>' +
    clockHTML(false, 'margin-left: 16px') + '</div></div>';
}
function setHomeMode(mode, d) {
  S.homeMode = mode; store.set('homeMode', mode);
  current.focusKey = 'mode-' + mode;
  drawHome(d);
}
function showTrending(x) {
  const title = x.title || x.name || '';
  const year = (x.release_date || x.first_air_date || '').slice(0, 4);
  openModal(sheetHeader(title, year) +
    (x.backdrop_path ? '<img class="sheetimg" src="https://image.tmdb.org/t/p/w780' + esc(x.backdrop_path) + '" alt="">' : '') +
    '<p class="sheettext">' + esc(x.overview || '') + '</p>' +
    '<div class="tags"><span class="tag">' + esc(t('notInLibrary').toUpperCase()) + '</span></div>' +
    '<button type="button" class="btn f" data-default data-act="' + A(() => closeModal()) + '">' + esc(t('back')) + '</button>');
}

/* ---------- home: Spotlight mode ---------- */
/* A big rotating banner, this week's episodes, Continue watching, the libraries, then rows that use the clock
   and your watch state: movies that end before midnight, seasons that are nearly done, a random pick,
   suggestions based on the last movie you watched, and library numbers. */
const spot = { at: 0, movies: null, idx: 0, pickFilters: { short: true, rated: false }, pick: null, timer: null };
async function loadMovieList(sec) {
  const mk = sec.key + '|' + (S.user ? S.user.id : 'owner');
  if (spot.movies && spot.movies.key === mk && Date.now() - spot.at < 10 * 60000) return spot.movies.items;
  const r = await api('/library/sections/' + sec.key + '/all', { type: 1, 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 20000 });
  spot.movies = { key: mk, items: r.Metadata || [] };
  spot.at = Date.now();
  return spot.movies.items;
}
/* The time the row aims for: midnight, or two hours from the next full hour when it is already late. */
function fitsTarget() {
  /* evenings: midnight while there is room for a film; otherwise (late night, daytime) the full hour
     about three hours from now */
  const now = new Date();
  const mid = new Date(now); mid.setHours(24, 0, 0, 0);
  /* midnight once it's four hours away or less (from 20:00), as long as a film still fits; earlier, about three hours ahead */
  if (mid - now <= 4 * 3600000 && mid - now >= 100 * 60000) return mid;
  const t = new Date(now); t.setMinutes(0, 0, 0); t.setHours(t.getHours() + 3);
  return t;
}
function endsAtText(ms) { return t('ends', { t: hhmm(new Date(Date.now() + ms)) }); }
function randomOf(list) { return list.length ? list[Math.floor(Math.random() * list.length)] : null; }
function rateOf(m) { return Number(m.audienceRating || m.rating || 0); }

async function loadSpotExtras(d) {
  const out = { fits: [], pickPool: [], finish: [], because: null, stats: null, heroes: [] };
  const deckEps = d.deckAll.filter((i) => i.type === 'episode');
  const tasks = [];
  if (d.movieSec) {
    tasks.push(loadMovieList(d.movieSec).then((movies) => {
      const unwatched = movies.filter((m) => !m.viewCount && m.duration);
      const left = fitsTarget() - Date.now();
      out.fitsTarget = fitsTarget();
      /* what this profile likes (its own watch history plus More/Less like this) decides the order */
      const h = out.taste = tasteHistory(movies);
      out.moviesAll = movies;
      out.fitsPool = unwatched.filter((m) => m.duration <= left);
      out.fits = tasteSort(out.fitsPool, h).slice(0, 8);
      out.pickPool = unwatched.filter((m) => tasteOK(m, h));
      /* favourite actors from the full cast of what this profile has watched (Plex's own watch history), then a row
         with the first favourite who has films here you haven't seen (asked of the server, so the whole cast counts) */
      const k4 = movies.filter((m) => m.Media && m.Media.some((x) => String(x.videoResolution).toLowerCase() === '4k')).length;
      const month = Date.now() / 1000 - 30 * 86400;
      out.stats = {
        movies: movies.length,
        unwatchedH: Math.round(unwatched.reduce((s, m) => s + (m.duration || 0), 0) / 3600000),
        added: movies.filter((m) => (m.addedAt || 0) >= month).length,
        k4: movies.length ? Math.round(k4 / movies.length * 100) : 0
      };
      out.lastWatched = movies.filter((m) => m.lastViewedAt).sort((a, b) => b.lastViewedAt - a.lastViewedAt)[0] || null;
    }).catch(() => {}));
  }
  /* a random collection to binge */
  if (d.movieSec) { out.bingeSec = d.movieSec; tasks.push(bingeLoad(d.movieSec, out).catch(() => {})); }
  /* the profile's Plex Watchlist */
  tasks.push(wlLoad().then((l) => { out.watchlist = l; }).catch(() => { out.watchlist = []; }));
  if (d.showSec) {
    tasks.push(api('/library/sections/' + d.showSec.key + '/all', { type: 4, 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 0 })
      .then((r) => { out.episodes = r.totalSize || r.size || 0; }).catch(() => {}));
    tasks.push(api('/library/sections/' + d.showSec.key + '/all', { type: 2, 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 5000 })
      .then((r) => { out.showsAll = r.Metadata || []; }).catch(() => {}));
  }
  /* seasons in progress with three or fewer episodes left */
  const seasonKeys = Array.from(new Set(deckEps.map((e) => e.parentRatingKey).filter(Boolean))).slice(0, 12);
  tasks.push(Promise.all(seasonKeys.map((k) => api('/library/metadata/' + k).then((r) => (r.Metadata || [])[0]).catch(() => null))).then((seasons) => {
    out.finish = seasons.filter((s) => s && s.leafCount && s.viewedLeafCount > 0 && s.leafCount - s.viewedLeafCount <= 3 && s.leafCount > s.viewedLeafCount)
      .map((s) => ({ season: s, ep: deckEps.find((e) => e.parentRatingKey === s.ratingKey) })).slice(0, 4);
  }));
  await Promise.all(tasks);
  /* favourite actors from the full cast of what this profile has watched, movies and shows (Plex's own watch history),
     then a row with the first favourite who has films here you haven't seen (asked of the server, so the whole cast counts) */
  if (out.taste && d.movieSec) {
    const h = out.taste;
    try {
      const favs = await tasteFavActors(out.moviesAll || [], h, out.showsAll || []);
      /* a different one of your top ten each time Home opens */
      const pool = abPool(favs);
      out.actorPool = pool;
      for (const f of pool) {
        let list = [];
        list = await abActorFilms(d.movieSec, f, out.moviesAll);
        list = abOrder(list, h);
        if (list.length >= 2) { out.actor = { name: f.name, n: f.n, who: f, items: list.slice(0, 60) }; out.actorPos = pool.indexOf(f); break; }
      }
      out.fits = tasteSort(out.fits, h);
    } catch (e) { /* no actor row */ }
  }
  if (vsMode !== 'all') { try { await vsPrep(vsMode); } catch (e) { /* library dates instead */ } }
  try { out.viewStats = tasteStats(out.moviesAll || [], out.showsAll || [], out.taste, vsMode); } catch (e) { out.viewStats = null; }
  /* full casts of everything watched are read in the background; the statistics are redrawn when that's done */
  if (out.taste) tasteCastScan(out.moviesAll || [], out.showsAll || [], (n, m) => { const el = $('#vsprog'); if (el) el.textContent = t('vsReading', { n: n, m: m }); }, async () => {
    try {
      await tasteFavActors(out.moviesAll || [], out.taste, out.showsAll || []);
      out.viewStats = tasteStats(out.moviesAll || [], out.showsAll || [], out.taste, vsMode);
      const box = $('.vtiles', viewEl);
      if (!box || d.seq !== viewSeq) return;
      const k = focused && box.contains(focused) ? focused.dataset.key : null;
      box.closest('section').outerHTML = tasteStatsHTML(out.viewStats, d.movieSec, d.showSec);
      if (k) { const el = $('[data-key="' + k + '"]', viewEl); if (el) setFocus(el, true); }
    } catch (e) { /* keep what's shown */ }
  });
  if (S.tmdb && out.lastWatched) {
    try {
      const id = tmdbIdOf(out.lastWatched) || 0;
      let lw = out.lastWatched;
      if (!id) {
        const full = ((await api('/library/metadata/' + lw.ratingKey, { includeGuids: 1 })).Metadata || [])[0];
        if (full) lw = full;
      }
      const tid = tmdbIdOf(lw);
      if (tid) {
        /* only films you have: recommendations (two pages) and similar films, matched against your library */
        const none = { results: [] };
        const [r1, r2, sim, idx] = await Promise.all([
          tmdbGet('/movie/' + tid + '/recommendations', { language: tmdbLang() }).catch(() => none),
          tmdbGet('/movie/' + tid + '/recommendations', { language: tmdbLang(), page: 2 }).catch(() => none),
          tmdbGet('/movie/' + tid + '/similar', { language: tmdbLang() }).catch(() => none),
          loadLibIndex(d.secs)]);
        const seen = new Set([tid]);
        const items = (r1.results || []).concat(r2.results || [], sim.results || [])
          .filter((x) => !seen.has(x.id) && seen.add(x.id))
          .map((x) => ({ x: x, own: idx.get('movie:' + x.id) || null }))
          .filter((b) => b.own);
        /* films you haven't seen yet first */
        items.sort((a, b) => (a.own.viewCount ? 1 : 0) - (b.own.viewCount ? 1 : 0));
        const no = tasteGet().no;
        for (let i = items.length - 1; i >= 0; i--) if (no[items[i].own.ratingKey]) items.splice(i, 1);
        if (items.length >= 3) out.because = { title: out.lastWatched.title, items: items.slice(0, 8) };
      }
    } catch (e) { /* leave the row out */ }
  }
  /* banner: a new episode of a show you watch, what you were watching, a new movie, a random unwatched pick, up next */
  const watchingShows = new Set(deckEps.map((e) => e.grandparentRatingKey));
  const newEp = d.raSAll.find((e) => e.type === 'episode' && !e.viewCount && watchingShows.has(e.grandparentRatingKey));
  const heroes = [];
  const add = (it, kind, label) => { if (it && !heroes.some((h) => h.it.ratingKey === it.ratingKey)) heroes.push({ it: it, kind: kind, label: label || '' }); };
  /* just back from an episode: the one you stopped in, or the next one if you finished it, comes first */
  if (lastPlayback && Date.now() - lastPlayback.at < 3 * 3600000) {
    const lp = lastPlayback; lastPlayback = null;
    const want = lp.done ? lp.next : lp.key;
    if (want) {
      try {
        const it = ((await api('/library/metadata/' + want)).Metadata || [])[0];
        if (it) { add(it, it.viewOffset ? 'continue' : 'upNext'); spot.idx = 0; }
      } catch (e) { /* the usual order */ }
    }
  }
  add(newEp, 'newEpisode');
  add(d.deckAll.find((i) => i.viewOffset), 'continue');
  add((d.raMAll || []).find((m) => !m.viewCount && tasteOK(m, out.taste)), 'recentlyAddedOne');
  add(tastePick(out.fits.length ? out.fits : out.pickPool.filter((m) => rateOf(m) >= 7), out.taste), 'fromLibrary');
  add(d.deckAll.find((i) => !i.viewOffset), 'upNext');
  /* a few more: something else you were in the middle of, your Watchlist, a favourite actor, because you watched,
     your favourite genre, and a new episode or show */
  add(d.deckAll.filter((i) => i.viewOffset)[1], 'continue');
  try {
    const own = new Map();
    (out.moviesAll || []).concat(out.showsAll || []).forEach((m) => { const id = typeof wlId === 'function' ? wlId(m) : ''; if (id) own.set(id, m); });
    const wl = (out.watchlist || []).map((w) => own.get(wlId(w))).filter((m) => m && !m.viewCount && !(m.viewedLeafCount >= m.leafCount && m.leafCount));
    add(wl[0], 'heroWatchlist');
  } catch (e) { /* no watchlist */ }
  if (out.actor && out.actor.items[0]) add(out.actor.items[0], 'heroActor', t('heroWithActor', { s: out.actor.name }));
  if (out.because) { const b = out.because.items.find((y) => y.own && !y.own.viewCount); if (b) add(b.own, 'becauseWatched', t('becauseWatched', { t: out.because.title })); }
  try {
    const g = out.viewStats && out.viewStats.genres[0];
    if (g) add(tastePick(out.pickPool.filter((m) => (m.Genre || []).some((y) => y.tag === g.name) && rateOf(m) >= 7), out.taste), 'heroGenre', t('heroGenre', { s: g.name }));
  } catch (e) { /* none */ }
  add((d.raSAll || []).find((e) => !e.viewCount && !watchingShows.has(e.grandparentRatingKey)), 'heroNewShow');
  out.heroes = heroes.slice(0, 10);
  return out;
}

function spotHeroHTML(d) {
  const x = d.spot;
  const heroes = x ? x.heroes : [];
  if (!heroes.length) return '<section class="spothero"><div class="spotin"><span class="eyebrow">' + esc(t('spotlight')) + '</span><h2>' + esc(x ? t('nothing') : t('loading')) + '</h2></div></section>';
  const h = heroes[spot.idx % heroes.length];
  const it = h.full || h.it;
  const ep = it.type === 'episode';
  const art = ep ? (it.grandparentArt || it.art || it.thumb) : (it.art || it.thumb);
  const rest = it.duration ? it.duration - (it.viewOffset || 0) : 0;
  const meta = [ep ? epCode(it) + (it.title ? ' · ' + it.title : '') : it.year, ep ? '' : (it.Genre || []).slice(0, 1).map((g) => g.tag)[0],
    it.viewOffset ? leftText(it) : durText(it.duration), rest ? endsAtText(rest) : ''].filter(Boolean);
  const tags = mediaTags(it);
  const play = A(() => go(viewPlayer, [it.ratingKey]));
  const part = it.Media && it.Media[0] && it.Media[0].Part && it.Media[0].Part[0];
  const subs = part ? (part.Stream || []).filter((s) => s.streamType === 3) : null;
  return '<section class="spothero" id="spothero">' +
    (art ? '<img src="' + esc(imgURL(art, 1600, 900)) + '" alt="">' : '') + '<div class="fade"></div>' +
    '<div class="spotin"><span class="eyebrow">' + esc(h.label || t(h.kind)) + '</span>' +
    '<h2 data-logo="' + esc(ep ? it.grandparentRatingKey : it.ratingKey) + '">' + esc(ep ? it.grandparentTitle : it.title) + '</h2>' +
    (ep ? '<div class="smeta"><span>' + esc(meta.shift()) + '</span></div>' : '') +
    '<div class="smeta">' + meta.map((m) => '<span>' + esc(m) + '</span>').join('<span aria-hidden="true">·</span>') + '</div>' +
    (tags.length ? '<div class="tags">' + tagsHTML(tags) + '</div>' : '') +
    (it.summary ? '<p>' + esc(it.summary) + '</p>' : '') +
    '<div class="actions">' +
    '<button type="button" class="btn primary f" data-default data-key="sp-play" data-act="' + play + '" data-ctx="' + A(() => itemMenu(it)) + '">' + ICON.play + esc(it.viewOffset ? t('resume') : t('play')) + (ep ? ' ' + esc(epCode(it)) : '') + '</button>' +
    '<button type="button" class="btn ghostbtn f" data-key="sp-info" data-act="' + A(() => go(viewDetails, [it.ratingKey])) + '">' + esc(t('details')) + '</button>' +
    (['fromLibrary', 'recentlyAddedOne', 'heroActor', 'becauseWatched', 'heroGenre'].indexOf(h.kind) >= 0 && typeof tasteMark === 'function' ? (() => {
      /* 👍 more like this (press again to take it back), 👎 not for me (also takes it out of the spotlight) */
      const liked = !!tasteGet().yes[String(it.ratingKey)];
      return '<button type="button" class="btn ghostbtn icon f' + (liked ? ' on' : '') + '" data-key="sp-yes" aria-label="' + esc(t('tasteMore')) + '" data-act="' + A(async (el) => { const now = await tasteMark(it, 1, { quiet: true }); el.classList.toggle('on', now > 0); }) + '">' + ICON.thumbUp + '</button>' +
        '<button type="button" class="btn ghostbtn icon f" data-key="sp-no" aria-label="' + esc(t('tasteNotForMe')) + '" data-act="' + A(() => {
          /* out of the spotlight: the next one takes its place, the rest of the page stays as it is */
          x.heroes.splice(spot.idx % heroes.length, 1); tasteMark(it, -1, { quiet: true });
          const hero = $('#spothero', viewEl);
          if (hero) { hero.outerHTML = spotHeroHTML(d); syncBackdrop(); const b = $('[data-key="sp-no"]', viewEl) || $('[data-key="sp-play"]', viewEl); if (b) setFocus(b, true); }
        }) + '">' + ICON.thumbDown + '</button>';
    })() : '') +
    (heroes.length > 1 ? '<button type="button" class="btn ghostbtn icon f" data-key="sp-next" aria-label="' + esc(t('nextSpot')) + '" data-act="' + A(() => { spot.idx++; current.focusKey = 'sp-next'; drawHome(d); }) + '">' + ICON.next + '</button>' : '') +
    '</div></div>' +
    (heroes.length > 1 ? '<div class="pager">' + heroes.map((_, i) => '<i class="' + (i === spot.idx % heroes.length ? 'on' : '') + '"></i>').join('') + '<span>' + ((spot.idx % heroes.length) + 1) + ' / ' + heroes.length + '</span></div>' : '') +
    '</section>';
}
function weekHTML() {
  const from = new Date(); from.setHours(0, 0, 0, 0);
  const to = from.getTime() + 7 * 86400000;
  const list = [];
  radar.shows.filter(calVisible).forEach((s) => s.eps.forEach((e) => { const tt = Date.parse(e.airstamp); if (tt >= from.getTime() && tt < to) list.push({ s: s, e: e, t: tt }); }));
  list.sort((a, b) => a.t - b.t);
  const rows = list.slice(0, 6).map((x, i) => {
    const d = new Date(x.t);
    const today = dayKey(d) === dayKey(new Date());
    const day = today ? t('today') : d.toLocaleDateString(lang().locale, { weekday: 'short' });
    const tag = x.e.owned ? '<span class="tag strong">' + esc(t('inLibrary').toUpperCase()) + '</span>'
      : x.e.number === 1 ? '<span class="tag">' + esc(t('premiere')) + '</span>'
      : '<span class="tag">' + esc(x.e.airstamp.length > 10 ? hhmm(d) : t('upcoming').toUpperCase()) + '</span>';
    return '<div class="wkrow f" data-key="wk-' + i + '" data-act="' + A(() => (x.s.plex.manual ? manualEpInfo(x.s, x.e) : go(viewDetails, [x.e.ownedKey || x.s.plex.ratingKey]))) + '">' +
      '<span class="wd' + (today ? ' today' : '') + '">' + esc(day) + '</span>' +
      '<span class="ws"><b>' + esc(x.s.plex.title) + '</b><small>' + esc('S' + x.e.season + ' E' + x.e.number + (x.e.name ? ' · ' + x.e.name : '')) + '</small></span>' + tag + '</div>';
  }).join('');
  const note = radar.state === 'loading' ? t('radarProgress', { n: radar.done, m: radar.total }) : '';
  return '<section class="week" id="week"><div class="wkhead"><h2>' + esc(t('thisWeek')) + '</h2><span>' + esc(t('onYourShows')) + '</span></div>' +
    '<div class="wklist">' + (rows || '<div class="empty">' + esc(note || t('weekEmpty')) + '</div>') + '</div>' +
    (rows && note ? '<span class="wknote">' + esc(note) + '</span>' : '') +
    '<button type="button" class="btn small f" data-key="wk-cal" data-act="' + A(() => go(viewCalendar)) + '">' + esc(t('releaseCalendar')) + ICON.next + '</button></section>';
}
function updateWeek() {
  const el = $('#week');
  if (!el) return;
  const k = focused && el.contains(focused) ? focused.dataset.key : null;
  el.outerHTML = weekHTML();
  if (k) initFocus(k, $('#week'));
}
function drawSpotlight(d, topHTML, extra) {
  const x = d.spot;
  const lay = homeLayout();
  const upnext = lay === 'upnext' && d.deckAll.length > 0;
  const fullArt = lay === 'backdrop' || lay === 'minimal' || lay === 'minimalrow';
  const nTiles = lay === 'tiles' ? Math.min(3, d.deckAll.length) : 0;
  const sub = (it) => [it.type === 'episode' ? epCode(it) : t('movieOne'), it.viewOffset ? leftText(it) : t('upNext')].join(' · ');
  /* "Tiles": the first three to continue as tiles beside the banner */
  const tileHTML = d.deckAll.slice(0, nTiles).map((it, i) => {
    const ep = it.type === 'episode';
    const src = imgURL(ep ? (it.grandparentArt || it.thumb) : (it.art || it.thumb), 800, 450);
    const pct = progress(it);
    return '<div class="btile f bt' + nTiles + '-' + i + '" data-key="bt-' + i + '" data-act="' + A(() => openItem(it)) + '" data-ctx="' + A(() => itemMenu(it)) + '">' + (src ? '<img loading="lazy" src="' + esc(src) + '" alt="">' : '') +
      '<div class="fade"></div><div class="in"><span class="t">' + esc(itemTitle(it)) + '</span><span class="s">' + esc(sub(it)) + '</span>' + (pct ? '<div class="bar"><i style="width: ' + pct + '%"></i></div>' : '') + '</div></div>';
  }).join('');
  /* "Minimal with a poster row": posters only; looking at one shows its artwork and title behind */
  /* Minimal with posters: looking at a poster (or a calendar entry) shows its artwork, title, description and its own
     Play / Details buttons in place of the banner's, so those are always on screen */
  const peekInfo = (o) => {
    const scr = $('.screen', viewEl), box = $('.peekinfo', viewEl), act = $('.peekact', viewEl);
    if (!scr || !box) return;
    box.innerHTML = '<span class="eyebrow">' + esc(o.eyebrow) + '</span><h2>' + esc(o.title || '') + '</h2><div class="smeta"><span>' + esc(o.meta || '') + '</span></div>';
    if (act) act.innerHTML = (o.desc ? '<p>' + esc(o.desc) + '</p>' : '') + '<div class="actions">' +
      (o.play ? '<button type="button" class="btn primary f" data-key="pk-play" data-act="' + A(o.play) + '">' + ICON.play + esc(o.playLabel || t('play')) + '</button>' : '') +
      (o.more ? '<button type="button" class="btn ghostbtn f" data-key="pk-more" data-act="' + A(o.more) + '">' + esc(t('details')) + '</button>' : '') +
      (o.cal ? '<button type="button" class="btn ghostbtn f" data-key="pk-cal" data-act="' + A(() => go(viewCalendar)) + '">' + esc(t('fullCalendar')) + ICON.next + '</button>' : '') + '</div>';
    scr.classList.add('peeking');
    if (o.art) syncBackdrop(/^https?:/.test(o.art) ? o.art : imgURL(o.art, 1600, 900));
  };
  const posterOf = (it) => (it.type === 'episode' ? (it.grandparentThumb || it.parentThumb || it.thumb) : it.type === 'season' ? (it.parentThumb || it.thumb) : it.thumb);
  const plexCard = (g, eyebrow) => (it, i) => {
    const ep = it.type === 'episode', se = it.type === 'season', th = posterOf(it);
    const playable = it.type === 'movie' || ep;
    const o = { eyebrow: eyebrow, title: ep ? it.grandparentTitle : se ? it.parentTitle : it.title, art: ep ? (it.grandparentArt || it.art) : it.art, desc: it.summary || '',
      meta: [ep ? epCode(it) + (it.title ? ' · ' + it.title : '') : se ? it.title : it.year, it.viewOffset ? leftText(it) : (it.duration ? durText(it.duration) : '')].filter(Boolean).join(' · '),
      play: playable ? () => go(viewPlayer, [it.ratingKey]) : null, playLabel: it.viewOffset ? t('resume') : t('play'), more: () => openItem(it) };
    return '<div class="card f" data-key="mp-' + g + '-' + i + '" data-onfocus="' + A(() => peekInfo(o)) + '" data-act="' + A(() => openItem(it)) + '" data-ctx="' + A(() => itemMenu(it)) + '">' + (th ? '<img class="img" loading="lazy" src="' + esc(imgURL(th, 300, 450)) + '" alt="">' : '<div class="img"></div>') + '</div>';
  };
  const mixNew = () => { const out = []; for (let i = 0; i < 12 && out.length < 20; i++) { if (d.raMAll[i]) out.push(d.raMAll[i]); if (d.raSAll[i]) out.push(d.raSAll[i]); } return out; };
  /* the rows each word in the bar brings, as a short list beside the posters */
  const shelvesOf = (tab) => {
    const deck = d.deckAll.slice(0, 20), x = d.spot || {};
    const movies = x.moviesAll || [], shows = x.showsAll || [];
    let forYou = [], wl = [];
    try { forYou = tasteSort((x.pickPool || []).slice(), x.taste).slice(0, 20); } catch (e) { forYou = (x.pickPool || []).slice(0, 20); }
    try { const own = new Map(); movies.concat(shows).forEach((m) => { const id = wlId(m); if (id) own.set(id, m); }); wl = (x.watchlist || []).map((w) => own.get(wlId(w))).filter(Boolean).slice(0, 20); } catch (e) { wl = []; }
    const finish = (x.finish || []).map((f) => f.ep || f.season).filter(Boolean);
    const rated = (m) => Number(m.audienceRating || m.rating || 0);
    const top = movies.filter((m) => rated(m) > 0).sort((a, b) => rated(b) - rated(a)).slice(0, 20);
    const fresh = shows.filter((sh) => !sh.viewedLeafCount).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0)).slice(0, 20);
    const actor = x.actor && x.actor.items ? [['ac', t('shActor', { n: x.actor.name }), x.actor.items.slice(0, 20)]] : [];
    const all = tab === 'movies' ? [['nm', t('newMovies'), d.raMAll.slice(0, 20)], ['cm', t('continue'), deck.filter((it) => it.type === 'movie')], ['fy', t('shForYou'), forYou], ['ft', t('shTonight'), (x.fits || []).slice(0, 20)], ['tr', t('shTop'), top], ['wl', t('shWatchlist'), wl.filter((m) => m.type === 'movie')]]
      : tab === 'shows' ? [['ns', t('newEpisodes'), d.raSAll.slice(0, 20)], ['cs', t('continue'), deck.filter((it) => it.type !== 'movie')], ['af', t('shFinish'), finish], ['nt', t('shNotStarted'), fresh], ['wl', t('shWatchlist'), wl.filter((m) => m.type !== 'movie')]]
      : [['c', t('continue'), deck], ['n', t('whatsNew'), mixNew()], ['fy', t('shForYou'), forYou], ['wl', t('shWatchlist'), wl], ['af', t('shFinish'), finish]].concat(actor);
    /* five at most, so the list stays no taller than the posters */
    return all.filter((r) => r[2] && r[2].length).slice(0, 5).map((r) => ({ id: r[0], title: r[1], items: r[2] }));
  };
  /* Calendar: seven days across from today, the date as each column's headline */
  let calOff = 0;
  const calHTML = () => {
    const base = new Date(); base.setHours(0, 0, 0, 0);
    const start = base.getTime() + calOff * 86400000;
    const byDay = [[], [], [], [], [], [], []];
    radar.shows.filter(calVisible).forEach((sh) => sh.eps.forEach((e) => { const tt = Date.parse(e.airstamp); const k = Math.floor((tt - start) / 86400000); if (tt >= start && k >= 0 && k < 7) byDay[k].push({ s: sh, e: e, t: tt }); }));
    const cols = byDay.map((list, c) => {
      list.sort((a, b) => a.t - b.t);
      const day = new Date(start + c * 86400000), today = calOff === 0 && c === 0;
      const cards = list.slice(0, 2).map((x, j) => {
        const th = x.s.plex.thumb, when = x.e.airstamp.length > 10 ? hhmm(new Date(x.t)) : '';
        const code = 'S' + x.e.season + ' E' + x.e.number;
        const open = () => (x.s.plex.manual ? manualEpInfo(x.s, x.e) : go(viewDetails, [x.e.ownedKey || x.s.plex.ratingKey]));
        const o = { eyebrow: [t('comingSoon'), today ? t('today') : day.toLocaleDateString(lang().locale, { weekday: 'long', day: 'numeric', month: 'long' }), when].filter(Boolean).join(' · '), title: x.s.plex.title, art: x.s.plex.art,
          meta: [code, x.e.name, x.e.owned ? t('inLibrary') : ''].filter(Boolean).join(' · '), desc: x.e.summary || '',
          play: x.e.owned && x.e.ownedKey ? () => go(viewPlayer, [x.e.ownedKey]) : null, more: open, cal: true };
        return '<div class="mscard mscell f" data-col="' + c + '" data-key="cal-' + (calOff + c) + '-' + j + '" data-onfocus="' + A(() => peekInfo(o)) + '" data-act="' + A(open) + '">' +
          '<span class="cp">' + (th ? '<img loading="lazy" src="' + esc(/^https?:/.test(th) ? th : imgURL(th, 120, 180)) + '" alt="">' : '') + '</span>' +
          '<span class="ct"><b>' + esc(x.s.plex.title) + '</b><small>' + esc(code + (when ? ' · ' + when : '')) + '</small>' + (x.e.owned ? '<em>' + esc(t('inLibrary').toUpperCase()) + '</em>' : '') + '</span></div>';
      }).join('');
      return '<div class="mscol' + (today ? ' today' : '') + '"><div class="msday"><b>' + day.getDate() + '</b><span>' + esc(today ? t('today') : day.toLocaleDateString(lang().locale, { weekday: 'short' })) + '</span></div>' +
        (cards || '<div class="msnone mscell f" data-col="' + c + '" data-key="cal-' + (calOff + c) + '-0" data-onfocus="' + A(() => peekInfo({ eyebrow: t('comingSoon'), title: today ? t('today') : day.toLocaleDateString(lang().locale, { weekday: 'long', day: 'numeric', month: 'long' }), meta: t('nothing'), cal: true })) + '"></div>') + (list.length > 2 ? '<span class="msmore">+' + (list.length - 2) + '</span>' : '') + '</div>';
    }).join('');
    const a = new Date(start), b = new Date(start + 6 * 86400000);
    const range = a.toLocaleDateString(lang().locale, { day: 'numeric', month: 'long' }) + ' – ' + b.toLocaleDateString(lang().locale, { day: 'numeric', month: 'long' });
    return '<div class="mswrap"><div class="mshead"><h2>' + esc(t('comingSoon')) + '</h2><span>' + esc(range) + '</span></div><div class="msstrip">' + cols + '</div></div>';
  };
  const TABS = { 'nav-home': 'home', 'nav-movies': 'movies', 'nav-shows': 'shows', 'nav-cal': 'cal' };
  let homeTab = lay === 'minimalrow' ? (current.homeTab || 'home') : 'home';
  let shelfIdx = lay === 'minimalrow' ? (current.homeShelf || 0) : 0;
  let shelves = [];
  const widgetsHTML = () => {
    if (homeTab === 'cal') return calHTML();
    shelves = shelvesOf(homeTab);
    if (!shelves.length) return '<div class="mgroup"><h2>' + esc(t('continue')) + '</h2><div class="empty">' + esc(t('nothing')) + '</div></div>';
    if (shelfIdx >= shelves.length) shelfIdx = 0;
    const sh = shelves[shelfIdx];
    return '<div class="shelves">' + shelves.map((x, i) => '<div class="shelfl f' + (i === shelfIdx ? ' on' : '') + '" data-key="sh-' + i + '" data-onfocus="' + A(() => pickShelf(i)) + '" data-act="' + A(() => { const c = $('#mwidgets .mposters .card', viewEl); if (c) setFocus(c, true); }) + '"><i></i><span>' + esc(x.title) + '</span><em>' + x.items.length + '</em></div>').join('') + '</div>' +
      '<div class="shelfbody"><div class="hrow mposters hide-scroll">' + sh.items.map(plexCard(sh.id, sh.title)).join('') + '</div></div>';
  };
  /* on the list itself: the posters follow the row you are on */
  const pickShelf = (i) => {
    if (i === shelfIdx || !shelves[i]) return;
    shelfIdx = i; current.homeShelf = i;
    const body = $('#mwidgets .shelfbody', viewEl), sh = shelves[i];
    if (body) body.innerHTML = '<div class="hrow mposters hide-scroll">' + sh.items.map(plexCard(sh.id, sh.title)).join('') + '</div>';
    Array.from(document.querySelectorAll('#mwidgets .shelfl')).forEach((x, k) => x.classList.toggle('on', k === i));
  };
  /* show the first thing in the row on screen (the newest, or the next in the calendar) as if it were looked at */
  const peekFirst = () => {
    const c = $('#mwidgets .mposters .card', viewEl) || $('#mwidgets .mscard', viewEl) || $('#mwidgets .mscell', viewEl);
    if (c && c.dataset.onfocus && acts.has(c.dataset.onfocus)) acts.get(c.dataset.onfocus)(c);
  };
  const drawWidgets = () => { const box = $('#mwidgets', viewEl); if (box) { box.classList.toggle('cal', homeTab === 'cal'); box.innerHTML = widgetsHTML(); } };
  /* the word whose rows are showing is the bright one */
  const markTab = () => Object.keys(TABS).forEach((k) => { const b = $('.hometop [data-key="' + k + '"]', viewEl); if (b) b.classList.toggle('on', TABS[k] === homeTab); });
  const posterRow = lay === 'minimalrow' ? '<div class="mrow' + (homeTab === 'cal' ? ' cal' : '') + '" id="mwidgets">' + widgetsHTML() + '</div>' : '';
  homeFocusHook = lay === 'minimalrow' ? (el) => {
    const scr = $('.screen.lay-minimalrow', viewEl);
    if (!scr) { homeFocusHook = null; return; }
    if (scr.classList.contains('peeking') && !el.closest('#mwidgets') && !el.closest('.peekact') && !el.closest('.modal')) { scr.classList.remove('peeking'); syncBackdrop(); }
    /* moving along the bar: each word brings its own rows */
    const tab = TABS[el.dataset.key];
    if (tab && tab !== homeTab) { homeTab = tab; current.homeTab = tab; shelfIdx = 0; current.homeShelf = 0; calOff = 0; drawWidgets(); markTab(); }
    if (tab || el.classList.contains('shelfl')) peekFirst();
  } : null;
  if (lay === 'minimalrow') keyHandler = (e) => {
    if (modalOpen() || !focused) return false;
    /* along the buttons, Left and Right move between the buttons only and stop at either end */
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && focused.closest('.peekact')) {
      const row = Array.from(document.querySelectorAll('.peekact .f')), to = row[row.indexOf(focused) + (e.key === 'ArrowRight' ? 1 : -1)];
      if (to) setFocus(to, true);
      return true;
    }
    /* the list of rows takes the left side, so the buttons above and the bar below are told where the rows are */
    const firstCard = () => $('#mwidgets .mposters .card, #mwidgets .mscell', viewEl);
    if (e.key === 'ArrowUp' && focused.closest('.hometop') && firstCard()) { setFocus(firstCard(), true); return true; }
    if (e.key === 'ArrowDown' && (focused.closest('#spothero') || focused.closest('.peekact'))) { const to = $('#mwidgets .shelfl.on', viewEl) || firstCard(); if (to) { setFocus(to, true); return true; } }
    if (e.key === 'ArrowUp' && focused.closest('#mwidgets') && (focused.classList.contains('mscell') ? !Array.from(document.querySelectorAll('#mwidgets .mscell[data-col="' + focused.dataset.col + '"]')).indexOf(focused) : shelfIdx === 0)) {
      const b = $('.peekact .f', viewEl) || $('[data-key="sp-play"]', viewEl); if (b) { setFocus(b, true); return true; }
    }
    /* leaving the rows downwards lands on the bar word they belong to, so the rows don't change under you */
    const toTab = () => { const k = Object.keys(TABS).find((x) => TABS[x] === homeTab); const b = k && $('.hometop [data-key="' + k + '"]', viewEl); if (b) { setFocus(b, true); return true; } return false; };
    if (e.key === 'ArrowDown' && focused.classList.contains('mscell')) {
      const col = Array.from(document.querySelectorAll('#mwidgets .mscell[data-col="' + focused.dataset.col + '"]'));
      if (col.indexOf(focused) === col.length - 1) return toTab();
    }
    /* Left from the first poster goes to the list of rows; on the list, Right goes back and Down past the end goes to the bar */
    if (e.key === 'ArrowLeft' && focused.closest('.mposters') && !focused.previousElementSibling) { const sl = $('#mwidgets .shelfl.on', viewEl); if (sl) { setFocus(sl, true); return true; } }
    if (focused.classList.contains('shelfl')) {
      if (e.key === 'ArrowRight') { const c = $('#mwidgets .mposters .card', viewEl); if (c) { setFocus(c, true); return true; } }
      if (e.key === 'ArrowDown' && shelfIdx >= shelves.length - 1) return toTab();
      if (e.key === 'ArrowLeft') return true;
    }
    /* in the posters, Down goes to the bar and Up to the buttons; the list of rows is reached with Left */
    if (focused.closest('.mposters') && e.key === 'ArrowDown') return toTab();
    if (focused.closest('.mposters') && e.key === 'ArrowUp') { const b = $('.peekact .f', viewEl) || $('[data-key="sp-play"]', viewEl); if (b) { setFocus(b, true); return true; } return false; }
    /* in the calendar, moving past the last or first day brings the next or previous week */
    if (focused.classList.contains('mscell') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const col = Number(focused.dataset.col), fwd = e.key === 'ArrowRight';
      const beyond = Array.from(document.querySelectorAll('#mwidgets .mscell')).some((c) => (fwd ? Number(c.dataset.col) > col : Number(c.dataset.col) < col));
      if (beyond || (!fwd && calOff === 0) || (fwd && calOff >= 28)) return false;
      calOff += fwd ? 7 : -7; drawWidgets();
      const cards = Array.from(document.querySelectorAll('#mwidgets .mscell'));
      const to = fwd ? cards[0] : cards[cards.length - 1];
      if (to) setFocus(to, true); else { const nb = $('[data-key="nav-cal"]', viewEl); if (nb) setFocus(nb, true); }
      return true;
    }
    return false;
  };
  /* "Poster wall": what was added lately, films and shows mixed, as one row of posters */
  const wallItems = [];
  if (lay === 'wall') for (let i = 0; i < 12 && wallItems.length < 20; i++) { if (d.raMAll[i]) wallItems.push(d.raMAll[i]); if (d.raSAll[i]) wallItems.push(d.raSAll[i]); }
  const wallRow = wallItems.length ? '<section class="hub"><div class="hubhead"><h2>' + esc(t('layRecent')) + '</h2></div><div class="hrow wallrow hide-scroll">' + wallItems.map((it, i) => {
    const show = it.type === 'season' || it.type === 'episode';
    const th = it.type === 'episode' ? (it.grandparentThumb || it.thumb) : it.type === 'season' ? (it.parentThumb || it.thumb) : it.thumb;
    const title = it.type === 'episode' ? it.grandparentTitle : it.type === 'season' ? it.parentTitle : it.title;
    return '<div class="card f" data-key="ra-' + i + '" data-act="' + A(() => openItem(it)) + '" data-ctx="' + A(() => itemMenu(it)) + '">' + (th ? '<img class="img" loading="lazy" src="' + esc(imgURL(th, 300, 450)) + '" alt="">' : '<div class="img"></div>') +
      '<span class="t">' + esc(title || '') + '</span><span class="s">' + esc(show ? (it.type === 'season' ? it.title : epCode(it)) : (it.year || '')) + '</span></div>';
  }).join('') + '</div></section>' : '';
  const hour = new Date().getHours();
  const hello = lay === 'side' ? '<div class="sidehello">' + esc(t(hour < 5 ? 'greetEvening' : hour < 12 ? 'greetMorning' : hour < 18 ? 'greetDay' : 'greetEvening', { n: (S.user && S.user.title) || (S.account && S.account.title) || '' }).replace(/,\s*$/, '')) + '</div>' : '';
  /* "Up next" layout: the first three to continue sit beside the banner; the row below carries on from the fourth */
  const nextHTML = upnext ? '<aside class="upnextp"><h2>' + esc(t('upNext')) + '</h2>' + d.deckAll.slice(0, 3).map((it, i) => {
    const ep = it.type === 'episode';
    const src = imgURL(ep ? (it.thumb || it.grandparentArt) : (it.art || it.thumb), 480, 270);
    const pct = progress(it);
    return '<div class="unrow f" data-key="un-' + i + '" data-act="' + A(() => openItem(it)) + '" data-ctx="' + A(() => itemMenu(it)) + '">' +
      '<div class="imgwrap">' + (src ? '<img class="img" loading="lazy" src="' + esc(src) + '" alt="">' : '<div class="img"></div>') + '</div>' +
      '<div class="tx"><span class="t">' + esc(itemTitle(it)) + '</span><span class="s">' + esc([ep ? epCode(it) : t('movieOne'), it.viewOffset ? leftText(it) : t('upNext')].join(' · ')) + '</span>' +
      (pct ? '<div class="bar"><i style="width: ' + pct + '%"></i></div>' : '') + '</div></div>';
  }).join('') + '</aside>' : '';
  const contItems = (lay === 'minimal' || lay === 'minimalrow' ? [] : d.deckAll.slice(upnext ? 3 : nTiles, 20)).map((it, i) => {
    const ep = it.type === 'episode';
    const src = imgURL(ep ? (it.thumb || it.grandparentArt) : (it.art || it.thumb), 640, 360);
    const pct = progress(it);
    const rest = (it.duration || 0) - (it.viewOffset || 0);
    return '<div class="card wide spc f" data-key="spc-' + i + '" data-act="' + A(() => openItem(it)) + '" data-ctx="' + A(() => itemMenu(it)) + '">' +
      '<div class="imgwrap">' + (src ? '<img class="img" loading="lazy" src="' + esc(src) + '" alt="">' : '<div class="img"></div>') + (pct ? '<div class="bar"><i style="width: ' + pct + '%"></i></div>' : '') + '</div>' +
      '<div class="wrow"><span class="t">' + esc(itemTitle(it)) + '</span><span class="fs">' + esc(rest > 0 ? hhmm(new Date(Date.now() + rest)) : '') + '</span></div>' +
      '<span class="s">' + esc([ep ? epCode(it) : t('movieOne'), it.viewOffset ? leftText(it) : t('upNext')].join(' · ')) + '</span></div>';
  }).join('');
  const head = (sec, art, label, n) => sec ? '<button type="button" class="head-tile f" data-key="head-' + sec.key + '" data-act="' + A(() => go(viewLibrary, [sec])) + '" data-ctx="' + A(() => libraryMenu(sec, label)) + '">' +
    (art ? '<img src="' + esc(imgURL(art, 1100, 620)) + '" alt="">' : '') + '<div class="fade"></div><div class="in"><b>' + esc(label) + '</b><span>' + esc(n ? t('browseN', { n: n }) : t('browse')) + ICON.next + '</span></div></button>' : '';
  let rows = '';
  /* near the top, right under Continue watching */
  const topRows = (x && store.get(userKey('wlHome'), true) !== false ? watchlistHTML(x) : '') + (x && x.actor ? actorBannerHTML(x, d) : '');
  if (x && x.fits.length) rows += fitsTimelineHTML(x);
  const pickBlock = () => {
    if (!x || !x.pickPool.length) return '';
    const f = spot.pickFilters;
    const pool = x.pickPool.filter((m) => (!f.short || m.duration <= 2 * 3600000) && (!f.rated || rateOf(m) >= 7));
    if (!spot.pick || !pool.includes(spot.pick)) spot.pick = tastePick(pool, x.taste);
    const m = spot.pick;
    const chip = (key, on, label, fn, icon) => '<button type="button" class="chip f' + (on ? ' on' : '') + '" data-key="' + key + '" data-act="' + A(fn) + '">' + (on ? ICON.check : '') + (icon || '') + esc(label) + '</button>';
    /* redraw in place: keep the page where it is so the new pick stays in view */
    const redraw = (k) => {
      const keep = $$('.scroll, .homescroll', viewEl).map((x) => x.scrollTop);
      current.focusKey = k; drawHome(d);
      const now = $$('.scroll, .homescroll', viewEl);
      keep.forEach((v, i) => { if (now[i]) now[i].scrollTop = v; });
      const el = $('[data-key="' + k + '"]', viewEl);
      if (el) setFocus(el, true);
      requestAnimationFrame(() => { const n2 = $$('.scroll, .homescroll', viewEl); keep.forEach((v, i) => { if (n2[i]) n2[i].scrollTop = v; }); });
    };
    return '<section class="pick" data-nav-l="fin-0">' + (m && m.art ? '<img src="' + esc(imgURL(m.art, 1100, 620)) + '" alt="">' : '') + '<div class="fade"></div><div class="pin">' +
      '<span class="eyebrow">' + esc(t('pickForMe')) + '</span>' +
      (m ? '<h3>' + esc(m.title) + '</h3><span class="pmeta">' + esc([m.year, (m.Genre || []).slice(0, 1).map((g) => g.tag)[0], durText(m.duration), endsAtText(m.duration)].filter(Boolean).join(' · ')) + '</span>' : '<h3>' + esc(t('noMatches')) + '</h3>') +
      '<div class="chips">' + chip('pk-short', f.short, t('under2h'), () => { f.short = !f.short; spot.pick = null; redraw('pk-short'); }) +
      chip('pk-rated', f.rated, t('rated7'), () => { f.rated = !f.rated; spot.pick = null; redraw('pk-rated'); }, '<span class="chipstar">' + ICON.star + '</span>') + '</div>' +
      '<div class="actions">' + (m ? '<button type="button" class="btn primary f" data-key="pk-play" data-act="' + A(() => go(viewPlayer, [m.ratingKey])) + '" data-ctx="' + A(() => itemMenu(m)) + '">' + ICON.play + esc(t('play')) + '</button>' +
        '<button type="button" class="btn f" data-key="pk-wt" data-act="' + A(() => wtStart(m)) + '">' + ICON.people + esc(t('wtShort')) + '</button>' +
        '<button type="button" class="btn f" data-key="pk-info" data-act="' + A(() => openItem(m)) + '">' + esc(t('moreInfo')) + '</button>' : '') +
      '<button type="button" class="btn f" data-key="pk-again" data-act="' + A(() => { spot.pick = tastePick(pool, x.taste, m) || m; redraw('pk-again'); }) + '">' + esc(t('anotherOne')) + '</button>' +
      /* 👍 more like this (stays lit, press again to take it back), 👎 not for me: the next pick takes its place */
      (m ? '<button type="button" class="btn icon f' + (tasteGet().yes[String(m.ratingKey)] ? ' on' : '') + '" data-key="pk-yes" aria-label="' + esc(t('tasteMore')) + '" data-act="' + A(async (el) => { const now = await tasteMark(m, 1, { quiet: true }); el.classList.toggle('on', now > 0); }) + '">' + ICON.thumbUp + '</button>' +
        '<button type="button" class="btn icon f" data-key="pk-no" aria-label="' + esc(t('tasteNotForMe')) + '" data-act="' + A(async () => { const was = m; spot.pick = tastePick(pool, x.taste, was) || null; x.pickPool = x.pickPool.filter((p) => p !== was); await tasteMark(was, -1, { quiet: true }); redraw('pk-no'); }) + '">' + ICON.thumbDown + '</button>' : '') + '</div></div></section>';
  };
  const finishBlock = () => {
    if (!x || !x.finish.length) return '';
    return '<section class="finish" data-nav-r="pk-play"><div class="hubhead"><h2>' + esc(t('finishSeason')) + '</h2><span>' + esc(t('finishSub')) + '</span></div>' +
      x.finish.map((f, i) => {
        const s = f.season, left = s.leafCount - s.viewedLeafCount;
        const segs = Array.from({ length: Math.min(s.leafCount, 24) }, (_, j) => '<i class="' + (j < s.viewedLeafCount ? 'on' : '') + '"></i>').join('');
        const epDur = f.ep && f.ep.duration ? f.ep.duration : 0;
        return '<div class="finrow f" data-key="fin-' + i + '" data-act="' + A(() => (f.ep ? go(viewDetails, [f.ep.ratingKey]) : go(viewDetails, [s.parentRatingKey]))) + '">' +
          '<img class="th" loading="lazy" src="' + esc(imgURL((f.ep && (f.ep.thumb || f.ep.grandparentArt)) || s.art || s.thumb, 240, 135)) + '" alt="">' +
          '<span class="fm"><span><b>' + esc(s.parentTitle || '') + '</b><small>' + esc(s.title || '') + '</small></span><span class="segs">' + segs + '</span></span>' +
          '<span class="fl">' + esc(t('nLeft', { n: left }) + (epDur ? ' · ' + durText(left * epDur) : '')) + '</span></div>';
      }).join('') + '</section>';
  };
  const fin = finishBlock(), pk = pickBlock();
  if (fin || pk) rows += '<div class="spot2' + (fin && pk ? '' : ' one') + '">' + fin + pk + '</div>';
  if (x && x.because && x.because.items.length) {
    rows += '<section class="hub"><div class="hubhead"><h2>' + esc(t('becauseWatched', { t: x.because.title })) + '</h2><span>' + esc(t('fromLibrary')) + '</span></div><div class="grid8">' +
      x.because.items.map((b, i) => {
        const y = (b.x.release_date || '').slice(0, 4);
        return '<div class="card f' + (b.own ? '' : ' notown') + '" data-key="bw-' + i + '" data-act="' + A(() => (b.own ? openItem(b.own) : showTrending(Object.assign({ media_type: 'movie' }, b.x)))) + '"' + (b.own ? ' data-ctx="' + A(() => itemMenu(b.own)) + '"' : '') + '><div class="imgwrap">' +
          /* films you have show your own poster from Plex; TMDB's only for the ones you don't */
          (b.own && b.own.thumb ? '<img class="img" loading="lazy" src="' + esc(imgURL(b.own.thumb, 300, 450)) + '" alt="">'
            : b.x.poster_path ? '<img class="img" loading="lazy" src="https://image.tmdb.org/t/p/w342' + esc(b.x.poster_path) + '" alt="">' : '<div class="img"></div>') +
          (b.own ? '<span class="ownmark">' + ICON.play + '</span>' : '') + '</div>' +
          '<span class="t">' + esc((b.own && b.own.title) || b.x.title || '') + '</span><span class="s">' + esc([(b.own && b.own.year) || y, b.own ? '' : t('notInLibrary')].filter(Boolean).join(' · ')) + '</span></div>';
      }).join('') + '</div></section>';
  }
  if (x && x.viewStats) rows += moodTilesHTML(x);
  if (x && x.binge) rows += bingeHTML(x);
  if (x && x.stats) {
    const st = x.stats;
    const songRowHTML = typeof songsHomeHTML === 'function' ? songsHomeHTML() : '';
    const nf = (n) => Number(n).toLocaleString(lang().locale);
    const cells = [[nf(st.movies), t('statMovies')], [nf(d.nS), t('statShows', { n: nf(x.episodes || 0) })], [nf(st.unwatchedH) + ' h', t('statUnwatched')], [nf(st.added), t('statAdded')], [st.k4 + ' %', t('stat4k')]];
    rows += '<section class="hub"><h2>' + esc(t('yourLibrary')) + '</h2><div class="stats">' + cells.map((c) => '<div><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></div>').join('') + '</div></section>';
    if (x.viewStats) rows += tasteStatsHTML(x.viewStats, d.movieSec, d.showSec);
    rows += songRowHTML;
  } else if (!x) {
    rows += '<section class="hub"><div class="empty">' + esc(t('loading')) + '</div></section>';
  }
  const bare = lay === 'minimal' || lay === 'minimalrow';
  const tile = (key, label, note, act) => '<button type="button" class="head-tile f" data-key="' + key + '" data-act="' + A(act) + '"><div class="in"><b>' + esc(label) + '</b><span>' + esc(note) + ICON.next + '</span></div></button>';
  const libTiles = head(d.movieSec, d.artM, t('allMovies'), d.nM) + head(d.showSec, d.artS, t('allShows'), d.nS);
  const topBlock = lay === 'tiles'
    ? '<div class="bento n' + nTiles + '"><div class="spottop">' + spotHeroHTML(d) + '</div>' + tileHTML + '<div class="bentolibs">' + libTiles +
      (d.showSec ? tile('bt-cal', t('calendarNav'), t('browse'), () => go(viewCalendar)) : '') +
      ((d.movieSec || d.showSec) ? tile('bt-search', t('search'), t('browse'), () => go(viewLibrary, [{ key: 'all', type: 'all', title: t('searchAllTitle') }, null, { search: true }])) : '') + '</div></div>'
    : hello + '<div class="spottop' + (upnext ? ' withnext' : '') + '">' + spotHeroHTML(d) + nextHTML + (lay === 'minimalrow' ? '<div class="peekinfo"></div><div class="peekact"></div>' : '') + '</div>';
  render('<div class="screen lay-' + lay + '">' + (fullArt ? '<div class="homebd"><img alt=""><div class="bdfade"></div></div>' : '') + topHTML +
    '<div class="scroll hide-scroll homescroll">' + topBlock +
    (bare ? posterRow :
    (contItems ? '<section class="hub"><div class="hubhead"><h2>' + esc(t('continue')) + '</h2></div><div class="hrow controw hide-scroll">' + contItems + '</div></section>' : '') +
    wallRow +
    topRows +
    '<div id="nowplaying"></div>' +
    '<div class="hub">' + weekHTML() + '</div>' +
    (lay === 'tiles' ? '' : '<div class="spotlibs">' + libTiles + '</div>') +
    '<div id="topweek"></div>' +
    rows + extra) + '</div></div>');
  syncBackdrop();
  if (lay === 'minimalrow') markTab();
  initFocus(current.focusKey || (x ? 'sp-play' : 'nav-home'));
  fillHomeStats();
}

/* ---------- server owner extras and shared statistics ---------- */
/* Is the signed-in user allowed to manage this server? Checked once per server and user. */
let adminCheck = { key: '', yes: false, at: 0 };
async function isAdmin() {
  const key = (S.server && S.server.id) + '|' + (S.user ? S.user.id : 'owner');
  if (adminCheck.key === key && Date.now() - adminCheck.at < 3600000) return adminCheck.yes;
  let yes = false;
  try { await fetchText(pmsURL('/status/sessions'), { timeout: 8000 }); yes = true; } catch (e) { yes = false; }
  /* A Plex Home admin (like a second profile for the owner) isn't a server admin with its own token. When this TV
     was linked with the owner's account and the current home user is an admin of the Home, admin tools use the
     owner's token instead. Home users without admin rights never get them. */
  if (!yes && S.adminToken && S.user) {
    let homeAdmin = S.user.admin;
    if (homeAdmin == null) {
      try {
        const users = parseRecords(await fetchText(tvURL('/api/home/users', {}, S.adminToken), { timeout: 8000 }), 'User');
        const me = users.find((u) => String(u.id) === String(S.user.id));
        homeAdmin = !!(me && (me.admin === true || me.admin === '1' || me.admin === 1));
        S.user.admin = homeAdmin; store.set('user', S.user);
      } catch (e) { homeAdmin = false; }
    }
    /* or the main account allowed this home user on this TV (Settings → Admin tools for) */
    if (!homeAdmin) homeAdmin = (store.get('adminUsers', []) || []).map(String).includes(String(S.user.id));
    if (homeAdmin) { try { await fetchText(ownerURL('/status/sessions'), { timeout: 8000 }); yes = true; } catch (e) { yes = false; } }
  }
  adminCheck = { key: key, yes: yes, at: Date.now() };
  return yes;
}
/* Requests made with the server owner's token (kept on this TV from when it was linked), so everyone in the
   household can see the shared "most watched" list. Only works on servers the owner owns. */
function ownerURL(path, extra) {
  return S.server.uri + path + (path.includes('?') ? '&' : '?') + plexParams(Object.assign({ 'X-Plex-Token': S.adminToken || S.server.token }, extra));
}
let statsCache = { at: 0, top: null, now: null, nowAt: 0 };
/* Most watched: this week, month, year or ever, from the server's play history (the owner's server only) */
const TOP_PERIODS = [['week', 7], ['month', 30], ['year', 365], ['all', 0]];
function topPeriod() { const v = store.get(userKey('topPeriod'), 'week'); return TOP_PERIODS.some((x) => x[0] === v) ? v : 'week'; }
async function loadTopWeek(period) {
  period = period || 'week';
  statsCache.tops = statsCache.tops || {};
  const c = statsCache.tops[period];
  if (c && Date.now() - c.at < 15 * 60000) return c.top;
  const days = (TOP_PERIODS.find((x) => x[0] === period) || TOP_PERIODS[0])[1];
  const since = days ? Math.floor(Date.now() / 1000) - days * 86400 : 0;
  const accts = await getJSON(ownerURL('/accounts')).catch(() => ({}));
  const names = {};
  (((accts.MediaContainer || {}).Account) || []).forEach((a) => { names[a.id] = a.name; });
  /* the history comes newest first, a page at a time; a long period reads further back (up to 20 000 plays) */
  let rows = [];
  const size = days && days <= 30 ? 1000 : 2500;
  for (let start = 0; start < 20000; start += size) {
    const q = { sort: 'viewedAt:desc', 'X-Plex-Container-Start': start, 'X-Plex-Container-Size': size };
    if (since) q['viewedAt>'] = since;
    const page = (((await getJSON(ownerURL('/status/sessions/history/all', q))).MediaContainer || {}).Metadata) || [];
    rows = rows.concat(page);
    if (page.length < size || (since && page.length && page[page.length - 1].viewedAt < since)) break;
  }
  const groups = new Map();
  rows.forEach((h) => {
    if (since && h.viewedAt && h.viewedAt < since) return;
    const ep = h.type === 'episode';
    const key = ep ? (h.grandparentRatingKey || h.grandparentKey || h.grandparentTitle) : (h.ratingKey || h.title);
    if (!key) return;
    if (!groups.has(key)) groups.set(key, { key: String(key).replace(/^\/library\/metadata\//, ''), title: ep ? h.grandparentTitle : h.title, type: ep ? 'show' : 'movie', thumb: ep ? (h.grandparentThumb || h.thumb) : h.thumb, plays: 0, users: new Set(), views: [] });
    const g = groups.get(key);
    const who = names[h.accountID] || String(h.accountID || '?');
    g.plays++;
    g.users.add(who);
    g.views.push({ who: who, at: h.viewedAt || 0, ep: ep ? [h.parentIndex != null && h.index != null ? epCode(h) : '', h.title || ''].filter(Boolean).join(' · ') : '' });
  });
  const top = Array.from(groups.values()).sort((a, b) => b.plays - a.plays || b.users.size - a.users.size).slice(0, 8);
  statsCache.tops[period] = { at: Date.now(), top: top };
  return top;
}
/* who watched it and when (server managers) */
function topViewsSheet(g) {
  const byUser = new Map();
  g.views.forEach((v) => byUser.set(v.who, (byUser.get(v.who) || 0) + 1));
  const when = (sec) => { const d = new Date(sec * 1000); return d.toLocaleDateString(lang().locale, { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }) + ' ' + hhmm(d); };
  const el = openModal(sheetHeader(g.title, (g.plays === 1 ? t('onePlay') : t('nPlays', { n: g.plays })) + ' · ' + (g.users.size === 1 ? t('oneUser') : t('nUsers', { n: g.users.size }))) +
    '<div class="optlist">' + optionRow('tv-open', t(g.type === 'show' ? 'ctxShow' : 'ctxDetails'), [], false, A(() => { closeModal(true); go(viewDetails, [g.key]); })) + '</div>' +
    '<span class="label">' + esc(t('topWho')) + '</span><div class="topwho">' + Array.from(byUser.entries()).sort((a, b) => b[1] - a[1]).map((x) => '<span class="tag">' + esc(x[0]) + ' · ' + x[1] + '</span>').join('') + '</div>' +
    '<span class="label">' + esc(t('topWhen')) + '</span><div class="toplog">' +
    g.views.slice(0, 60).map((v) => '<div class="toprow"><b>' + esc(v.who) + '</b><span>' + esc(v.ep) + '</span><span class="tw">' + esc(when(v.at)) + '</span></div>').join('') +
    (g.views.length > 60 ? '<div class="toprow more">' + esc(t('topMore', { n: g.views.length - 60 })) + '</div>' : '') + '</div>', 'tv-open');
  return el;
}
/* Watching now (server managers): drawn again whenever someone starts, stops, pauses or switches;
   focus stays on the same stream if it's still there. */
let npTimer = null;
let npSig = '';
function npRender(list, seq) {
  const box = $('#nowplaying');
  if (!box || seq !== viewSeq) return;
  const sig = list.map((it) => [it.sessionKey, it.ratingKey, it.Player && it.Player.state, Math.round((it.viewOffset || 0) / Math.max(1, it.duration || 1) * 50),
    (it.TranscodeSession && it.TranscodeSession.videoDecision) || ''].join(':')).join('|');
  if (sig === npSig && box.innerHTML) return;
  npSig = sig;
  const had = focused && box.contains(focused) ? focused : null;
  const hadSession = had ? had.dataset.session : null;
  const hadIdx = had ? Number(String(had.dataset.key).replace('np-', '')) : -1;
  if (!list.length) {
    box.innerHTML = '';
    if (had) { const up = $('[data-key="vs-strip"]', viewEl) || $('[data-key="nav-home"]', viewEl); if (up) setFocus(up, true); }
    return;
  }
  box.innerHTML = '<section class="hub nowplaying"><div class="hubhead"><h2>' + esc(t('watchingNow')) + '</h2><span>' + esc(t('watchingNowSub')) + '</span></div><div class="grid8">' +
    list.slice(0, 8).map((it, i) => {
      const ep = it.type === 'episode';
      const art = imgURL(ep ? (it.grandparentThumb || it.parentThumb || it.thumb) : it.thumb, 300, 450);
      const pct = it.duration ? Math.min(100, Math.round((it.viewOffset || 0) / it.duration * 100)) : 0;
      const who = [(it.User && it.User.title) || '', (it.Player && (it.Player.title || it.Player.product)) || ''].filter(Boolean).join(' · ');
      const state = it.Player && it.Player.state === 'paused' ? t('pausedTag') : '';
      const si = typeof streamInfo === 'function' ? streamInfo(it) : null;
      return '<div class="card npcard f" data-key="np-' + i + '" data-session="' + esc(String(it.sessionKey || '')) + '" data-act="' + A(() => (typeof streamInfoSheet === 'function' ? streamInfoSheet(it) : openItem(it))) + '" data-ctx="' + A(() => openItem(it)) + '">' +
          '<div class="imgwrap">' + (art ? '<img class="img" loading="lazy" src="' + esc(art) + '" alt="">' : '<div class="img"></div>') + (pct ? '<div class="bar"><i style="width: ' + pct + '%"></i></div>' : '') +
          (state ? '<span class="endbadge">' + esc(state) + '</span>' : '') + '</div>' +
          '<div class="wrow"><span class="t">' + esc(itemTitle(it)) + '</span></div>' +
          '<span class="s">' + esc(who + (ep ? ' · ' + epCode(it) : '')) + '</span>' +
          (si ? '<span class="s npinfo' + (si.transcoding ? ' tc' : '') + '">' + esc(si.short) + '</span>' : '') + '</div>';
      }).join('') + '</div></section>';
  /* back on the same stream, or the one now in its place */
  if (had) {
    const same = hadSession ? $('[data-session="' + hadSession + '"]', box) : null;
    const items = Array.from(box.querySelectorAll('.npcard'));
    const to = same || items[Math.min(Math.max(0, hadIdx), items.length - 1)];
    if (to) setFocus(to, true);
  }
}
async function fillHomeStats() {
  const seq = viewSeq;
  /* Watching now: only for someone who manages the server */
  isAdmin().then(async (admin) => {
    if (!admin || seq !== viewSeq) return;
    if (typeof collMaybeAuto === 'function') collMaybeAuto();
    let list = statsCache.now;
    if (!list || Date.now() - statsCache.nowAt > 20000) {
      try { list = (((await getJSON(ownerURL('/status/sessions'))).MediaContainer || {}).Metadata || []); } catch (e) { list = []; }
      statsCache.now = list; statsCache.nowAt = Date.now();
    }
    npRender(list, seq);
    /* keep it live: look again every 10 s while Home is open */
    clearInterval(npTimer);
    npTimer = setInterval(async () => {
      if (seq !== viewSeq) { clearInterval(npTimer); return; }
      if (document.hidden || modalOpen()) return;
      let l;
      try { l = (((await getJSON(ownerURL('/status/sessions'), { timeout: 8000 })).MediaContainer || {}).Metadata || []); } catch (e) { return; }
      statsCache.now = l; statsCache.nowAt = Date.now();
      if (seq === viewSeq) npRender(l, seq);
    }, 10000);
  });
  /* Most watched: for everyone, if the server is the owner's; this week, month, year or ever */
  if (!S.adminToken) return;
  const admin = await isAdmin().catch(() => false);
  const drawTop = async (period, focusKey) => {
    let top;
    try { top = await loadTopWeek(period); } catch (e) { return; } /* not the owner's server, or no history: leave it out */
    const box = $('#topweek');
    if (!box || seq !== viewSeq) return;
    if (!top.length && period === 'week' && !box.innerHTML) return;
    const seg = '<div class="seg topseg">' + TOP_PERIODS.map((x) => '<button type="button" class="f' + (x[0] === period ? ' on' : '') + '" data-key="twp-' + x[0] + '" data-act="' + A(() => {
      store.set(userKey('topPeriod'), x[0]); drawTop(x[0], 'twp-' + x[0]);
    }) + '">' + esc(t('topP_' + x[0])) + '</button>').join('') + '</div>';
    box.innerHTML = '<section class="hub"><div class="hubhead"><h2>' + esc(t('topTitle')) + '</h2><span>' + esc(t('topWeekSub')) + '</span>' + seg + '</div>' +
      (top.length ? '<div class="grid8">' + top.map((g, i) => {
        const th = imgURL(g.thumb, 300, 450);
        return '<div class="card f" data-key="tw-' + i + '" data-act="' + A(() => (admin ? topViewsSheet(g) : go(viewDetails, [g.key]))) + '" data-ctx="' + A(() => itemMenuByKey(g.key)) + '"><div class="cimg">' +
          (th ? '<img class="img" loading="lazy" src="' + esc(th) + '" alt="">' : '<div class="img"></div>') + '<span class="badge">#' + (i + 1) + '</span></div>' +
          '<div class="t">' + esc(g.title) + '</div><div class="s">' + esc((g.plays === 1 ? t('onePlay') : t('nPlays', { n: g.plays })) + ' · ' + (g.users.size === 1 ? t('oneUser') : t('nUsers', { n: g.users.size }))) + '</div></div>';
      }).join('') + '</div>' : '<p class="sheettext">' + esc(t('topNone')) + '</p>') + '</section>';
    if (focusKey) { const f = $('[data-key="' + focusKey + '"]', box); if (f) setFocus(f, true); }
  };
  drawTop(topPeriod());
}
/* Holding OK on "All Movies" / "All TV Shows": open it, or (server managers) scan it for new files. */
async function libraryMenu(sec, label) {
  const admin = await isAdmin();
  const rows = [optionRow('lm-open', t('openLibrary'), [], false, A(() => { closeModal(true); go(viewLibrary, [sec]); }))];
  if (admin) rows.push(optionRow('lm-scan', t('scanLibraries'), [], false, A(() => { closeModal(); scanLibrary(sec); }), t('scanNote')));
  gradSheet(openModal(sheetHeader(label || sec.title, admin ? t('adminOnly') : '') + '<div class="optlist">' + rows.join('') + '</div>' +
    (admin ? '' : '<p class="sheettext">' + esc(t('scanNeedsAdmin')) + '</p>'), admin ? 'lm-scan' : 'lm-open'));
}
/* Settings: scanning libraries for new files (server managers only) */
async function scanLibrary(sec) {
  try {
    await fetch(ownerURL('/library/sections/' + sec.key + '/refresh'), { method: 'GET' });
    toast(t('scanStarted', { s: sec.title }), 4000);
  } catch (e) { toast(t('scanFailed'), 5000); }
}
/* The banner moves on every 15 seconds while nothing in it is selected. */
function spotTick(d, seq) {
  clearInterval(spot.timer);
  spot.timer = setInterval(() => {
    if (seq !== viewSeq || S.homeMode !== 'spotlight') { clearInterval(spot.timer); return; }
    const hero = $('#spothero');
    if (!hero || modalOpen() || (focused && hero.contains(focused)) || !d.spot || d.spot.heroes.length < 2) return;
    spot.idx++;
    /* swap only the banner, and keep whatever is selected exactly where it is on screen */
    const anchor = focused && document.contains(focused) ? focused : null;
    const y0 = anchor ? anchor.getBoundingClientRect().top : 0;
    const sc = $('.homescroll', viewEl) || $('.scroll', viewEl);
    hero.outerHTML = spotHeroHTML(d); syncBackdrop();
    if (anchor && sc && document.contains(anchor)) sc.scrollTop += anchor.getBoundingClientRect().top - y0;
    fillHero(d);
  }, 15000);
}
/* The banner item from the list endpoints has no stream details; fetch them so the subtitle button can show. */
async function fillHero(d) {
  const x = d.spot;
  if (!x || !x.heroes.length) return;
  const h = x.heroes[spot.idx % x.heroes.length];
  if (h.full) return;
  try {
    const full = ((await api('/library/metadata/' + h.it.ratingKey)).Metadata || [])[0];
    if (!full) return;
    h.full = full;
    const el = $('#spothero');
    if (!el || S.homeMode !== 'spotlight') return;
    const k = focused && el.contains(focused) ? focused.dataset.key : null;
    el.outerHTML = spotHeroHTML(d); syncBackdrop();
    if (k) initFocus(k, $('#spothero'));
  } catch (e) { /* keep the banner without subtitles */ }
}
function startSpot(d, seq) {
  const ready = () => {
    if (seq !== viewSeq || S.homeMode !== 'spotlight') return;
    const sc = $('.scroll', viewEl);
    const top = sc ? sc.scrollTop : 0;
    let want = d.wantFocus && focused && focused.dataset.key === d.autoKey ? d.wantFocus : null;
    /* the card that was there is gone (removed from a row): the one before it */
    if (want && /-\d+$/.test(want) && !$('[data-key="' + want + '"]', viewEl)) {
      const base = want.replace(/\d+$/, ''); let n = +want.match(/(\d+)$/)[1];
      d.wantFix = base; d.wantN = n;
    }
    d.wantFocus = null;
    current.focusKey = want || (focused && focused.dataset.key);
    if ((current.focusKey === 'spc-0' || current.focusKey === 'nav-home') && focused && focused.dataset.key === d.autoKey && !want) current.focusKey = 'sp-play'; /* nothing moved yet: start on the banner */
    drawHome(d);
    const sc2 = $('.scroll', viewEl);
    if (want && !$('[data-key="' + want + '"]', viewEl) && d.wantFix) {
      for (let n = d.wantN; n >= 0; n--) if ($('[data-key="' + d.wantFix + n + '"]', viewEl)) { want = d.wantFix + n; break; }
    }
    if (want && $('[data-key="' + want + '"]', viewEl)) {
      const el = $('[data-key="' + want + '"]', viewEl); setFocus(el, true); scrollToCenter(el);
      if (typeof vsAfterHome === 'function' && d.spot) vsAfterHome(d.spot.viewStats);
      return;
    }
    if (typeof vsReopen !== 'undefined') vsReopen = null;
    if (sc2) sc2.scrollTop = top;
  };
  if (!d.spotLoading) {
    if (window.__deepLink && typeof tvDeepLinkGo === 'function') setTimeout(tvDeepLinkGo, 0);
    d.spotLoading = loadSpotExtras(d).then((x) => { d.spot = x; ready(); if (typeof tvPreviewUpdate === 'function') tvPreviewUpdate(d); }).catch(() => { d.spot = { fits: [], pickPool: [], finish: [], heroes: [] }; ready(); });
  }
  spotTick(d, seq);
}

/* ---------- home fanart cards ---------- */
/* Movies use their fanart; TV episodes use the episode's own still, with the premise underneath. */
function fanCardHTML(it, key, action, kind) {
  const ep = it.type === 'episode';
  const src = imgURL(ep ? (it.thumb || it.grandparentArt) : (it.art || it.thumb), 640, 360);
  const pct = progress(it);
  const title = ep ? itemTitle(it) + ' · ' + epCode(it) : itemTitle(it);
  const side = kind === 'deck' ? (leftText(it) || t('upNext')) : (ep ? '' : [it.year, durText(it.duration)].filter(Boolean).join(' · '));
  return '<div class="card wide fcard f" data-key="' + esc(key) + '" data-act="' + action + '">' +
    (src ? '<img class="img" loading="lazy" src="' + esc(src) + '" alt="">' : '<div class="img"></div>') +
    (kind === 'deck' && pct ? '<div class="bar"><i style="width: ' + pct + '%"></i></div>' : '') +
    '<div class="wrow"><span class="t">' + esc(title) + '</span><span class="fs">' + esc(side) + '</span></div>' +
    (ep && it.title ? '<span class="eptitle">' + esc(it.title) + '</span>' : '') +
    '<p class="prem">' + esc(it.summary || '') + '</p></div>';
}

/* ---------- release radar (TVmaze) ---------- */
/* Every show in your Plex TV libraries is matched to TVmaze by its TVDB or IMDb id (recently watched first).
   Results are cached in the browser: running shows for 12 hours, ended shows for 30 days, so only the
   first visit is slow. The calendar fills in as shows are checked. Episodes you have are marked. */
let radar = { state: 'idle', shows: [], next: null, done: 0, total: 0, at: 0 };
let radarPromise = null;
const radarSubs = new Set();
function onRadar(fn) { radarSubs.add(fn); return () => radarSubs.delete(fn); }
function notifyRadar() { radarSubs.forEach((fn) => { try { fn(); } catch (e) { /* ignore */ } }); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function stripTags(html) { const d = document.createElement('div'); d.innerHTML = html || ''; return (d.textContent || '').trim(); }
function dayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function airLabel(stamp) {
  const d = new Date(stamp);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = new Date(d); day.setHours(0, 0, 0, 0);
  const diff = Math.round((day - today) / 86400000);
  if (diff === 0) return t('today');
  if (diff > 0 && diff < 7) return d.toLocaleDateString(lang().locale, { weekday: 'long' });
  return dayKey(d);
}
/* Shows can be left out of the calendar (Shows button in the calendar); the key is the Plex show, or the TVmaze id for shows added by hand. */
function calKey(s) { return s.plex.manual ? 'tvm:' + s.tvm.id : String(s.plex.ratingKey); }
function calVisible(s) { return !S.calHidden.includes(calKey(s)); }
function radarNext() {
  const now = Date.now();
  let next = null;
  radar.shows.filter(calVisible).forEach((s) => s.eps.forEach((e) => {
    const tt = Date.parse(e.airstamp);
    if (tt > now && (!next || tt < next.t)) next = { t: tt, show: s, ep: e };
  }));
  return next;
}
/* All TVmaze calls go through one queue: TVmaze allows about 20 calls per 10 seconds per address,
   so calls are spaced 520 ms apart and a "too many requests" answer is retried after a pause. */
let tvmLast = 0;
let tvmChain = Promise.resolve();
function tvmGet(url) {
  const run = async () => {
    for (let attempt = 0; attempt < 4; attempt++) {
      const wait = tvmLast + 520 - Date.now();
      if (wait > 0) await sleep(wait);
      tvmLast = Date.now();
      const r = await fetch(url);
      if (r.status === 429) { await sleep(2500 * (attempt + 1)); continue; }
      return r;
    }
    return { ok: false, status: 429, json: async () => ({}) };
  };
  const p = tvmChain.then(run, run);
  tvmChain = p.catch(() => {});
  return p;
}
/* Which TVmaze show a Plex show is: by TVDB id, then IMDb id (new and old Plex agents),
   then by title (checked against the year). Misses are retried after a week. */
function tvmIdsOf(c) {
  const g = (c.Guid || []).map((x) => x.id || '').concat([c.guid || '']);
  let tvdb = '', imdb = '';
  g.forEach((x) => {
    const a = /(?:^tvdb|thetvdb):\/\/(\d+)/.exec(x); if (a && !tvdb) tvdb = a[1];
    const b = /imdb:\/\/(tt\d+)/.exec(x); if (b && !imdb) imdb = b[1];
  });
  return { tvdb: tvdb, imdb: imdb };
}
function tvmMapGet() {
  let map = store.get('tvmMap2', null);
  if (!map) {
    map = {};
    const old = store.get('tvmMap', {});
    Object.keys(old).forEach((k) => { if (old[k] > 0) map[k] = old[k]; });
    store.del('tvmMap');
    try { Object.keys(localStorage).filter((k) => k.startsWith('pp.tvmEps.')).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
    store.set('tvmMap2', map);
  }
  return map;
}
async function tvmIdFor(c, map) {
  map = map || tvmMapGet();
  const key = c.guid || c.ratingKey;
  const hit = map[key];
  if (typeof hit === 'number' && hit > 0) return hit;
  if (hit && hit.miss && Date.now() - hit.miss < 7 * 86400000) return -1;
  const ids = tvmIdsOf(c);
  let id = null;
  const tryURL = async (url) => {
    const r = await tvmGet(url);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('tvmaze ' + r.status);
    return await r.json();
  };
  if (ids.tvdb) { const j = await tryURL('https://api.tvmaze.com/lookup/shows?thetvdb=' + ids.tvdb); if (j && j.id) id = j.id; }
  if (!id && ids.imdb) { const j = await tryURL('https://api.tvmaze.com/lookup/shows?imdb=' + ids.imdb); if (j && j.id) id = j.id; }
  if (!id && c.title) {
    const q = String(c.title).replace(/\s*\(\d{4}\)\s*$/, '');
    const j = await tryURL('https://api.tvmaze.com/singlesearch/shows?q=' + encodeURIComponent(q));
    const y = j && j.premiered ? +j.premiered.slice(0, 4) : 0;
    if (j && j.id && (!c.year || !y || Math.abs(y - c.year) <= 1)) id = j.id;
  }
  map[key] = id || { miss: Date.now() };
  store.set('tvmMap2', map);
  return id || -1;
}
/* Per show we keep its status, the date of its last aired episode and the episodes from the last year on.
   Running shows are checked again after 12 hours, ended shows after 30 days. */
async function tvmShowCached(id) {
  const now = Date.now();
  let cached = store.get('tvm2.' + id, null);
  const maxAge = cached && cached.status === 'Ended' ? 30 * 86400000 : 12 * 3600000;
  if (cached && now - cached.at < maxAge) return cached;
  const r = await tvmGet('https://api.tvmaze.com/shows/' + id + '?embed=episodes');
  if (!r.ok) return cached;
  const sh = await r.json();
  const all = ((sh._embedded && sh._embedded.episodes) || []).filter((e) => e.airdate);
  const from = now - 365 * 86400000;
  const aired = all.filter((e) => Date.parse(e.airstamp || e.airdate) <= now);
  cached = {
    at: now, status: sh.status,
    last: aired.length ? aired[aired.length - 1].airdate : null,
    eps: all.filter((e) => Date.parse(e.airstamp || e.airdate) >= from).map((e) => ({
      season: e.season, number: e.number, name: e.name || '', airdate: e.airdate,
      airstamp: e.airstamp || e.airdate, summary: stripTags(e.summary).slice(0, 300)
    }))
  };
  store.set('tvm2.' + id, cached);
  return cached;
}
/* Every show in your Plex TV libraries, watched or not (recently watched first so they show up first).
   Three shows are worked on at a time; the calendar fills in as they are checked. */
async function loadRadar(secs) {
  if (radar.state === 'ok' && Date.now() - radar.at < 30 * 60000) return radar;
  if (radarPromise) return radarPromise;
  radarPromise = (async () => {
    radar = { state: 'loading', shows: [], next: null, done: 0, total: 0, at: Date.now(), ended: 0, quiet: 0, unmatched: 0 };
    notifyRadar();
    secs = secs || ((await api('/library/sections')).Directory || []);
    let cands = [];
    for (const s of secs.filter((x) => x.type === 'show')) {
      const r = await api('/library/sections/' + s.key + '/all', { includeGuids: 1, 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 10000 }).catch(() => ({}));
      cands = cands.concat(r.Metadata || []);
    }
    cands.sort((a, b) => (b.lastViewedAt || 0) - (a.lastViewedAt || 0) || (b.addedAt || 0) - (a.addedAt || 0));
    radar.total = cands.length;
    notifyRadar();
    const map = tvmMapGet();
    let lastNotify = 0;
    const one = async (c) => {
      try {
        const id = await tvmIdFor(c, map);
        if (id === -1) { radar.unmatched++; return; }
        const cached = await tvmShowCached(id);
        if (!cached) { radar.unmatched++; return; }
        if (!cached.eps.length) { if (cached.status === 'Ended') radar.ended++; else radar.quiet++; return; }
        const owned = new Map();
        try {
          const leaves = await api('/library/metadata/' + c.ratingKey + '/allLeaves');
          (leaves.Metadata || []).forEach((e) => owned.set(e.parentIndex + 'x' + e.index, e.ratingKey));
        } catch (e) { /* treat as nothing owned */ }
        const eps = cached.eps.map((e) => Object.assign({}, e, { owned: owned.has(e.season + 'x' + e.number), ownedKey: owned.get(e.season + 'x' + e.number) || null }));
        radar.shows.push({ plex: c, tvm: { id: id, status: cached.status, last: cached.last }, eps: eps });
      } catch (e) { radar.unmatched++; }
    };
    const queue = cands.slice();
    const worker = async () => {
      while (queue.length) {
        await one(queue.shift());
        radar.done++;
        if (Date.now() - lastNotify > 1200) { lastNotify = Date.now(); radar.next = radarNext(); notifyRadar(); }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    /* shows added by hand (not in your library) */
    const have = new Set(radar.shows.map((x) => x.tvm.id));
    for (const x of S.calExtra) {
      if (have.has(x.id)) continue;
      try {
        const cached = await tvmShowCached(x.id);
        if (cached && cached.eps.length) radar.shows.push({ plex: { title: x.name, thumb: x.image, art: x.image, ratingKey: null, manual: true }, tvm: { id: x.id, status: cached.status, last: cached.last }, eps: cached.eps.map((e) => Object.assign({}, e, { owned: false, ownedKey: null })) });
      } catch (e) { /* skip */ }
    }
    radar.next = radarNext();
    radar.state = 'ok';
    radar.at = Date.now();
    notifyRadar();
    return radar;
  })().catch(() => { radar.state = radar.shows.length ? 'ok' : 'failed'; notifyRadar(); return radar; })
    .finally(() => { radarPromise = null; });
  return radarPromise;
}
/* An episode of a show you added by hand (it isn't in Plex, so there's no page to open): a short info sheet. */
function manualEpInfo(show, ep) {
  const prev = modalArt; modalArt = show.plex.thumb || null;
  openModal(sheetHeader(show.plex.title, 'S' + ep.season + ' E' + ep.number) +
    '<div class="tags"><span class="tag">' + esc(airLabel(ep.airstamp).toUpperCase()) + '</span><span class="tag">' + esc(t('notInLibrary').toUpperCase()) + '</span></div>' +
    (ep.name ? '<h3 style="margin: 0; font-size: 30px">' + esc(ep.name) + '</h3>' : '') +
    (ep.summary ? '<p class="sheettext">' + esc(ep.summary) + '</p>' : '') +
    '<button type="button" class="btn f" data-default data-act="' + A(() => closeModal()) + '">' + ICON.back + esc(t('back')) + '</button>');
  modalArt = prev;
}
/* After a calendar menu really closes (not when it swaps to the next menu), the calendar behind it is refreshed. */
function calMenuDone(el, onChange) { if (el) el._onclose = () => setTimeout(() => { if (!modalOpen()) onChange(); }, 0); return el; }
/* Which shows appear in the calendar, plus adding and removing shows by hand. */
function calShowsMenu(onChange, prefer) {
  const all = radar.shows.slice().sort((a, b) => String(a.plex.title).localeCompare(String(b.plex.title)));
  const lib = all.filter((x) => !x.plex.manual), mine = all.filter((x) => x.plex.manual);
  const toggle = (x) => A(() => {
    const k = calKey(x);
    S.calHidden = S.calHidden.includes(k) ? S.calHidden.filter((y) => y !== k) : S.calHidden.concat([k]);
    store.set(userKey('calHidden'), S.calHidden); radar.next = radarNext(); onChange(); calShowsMenu(onChange, 'cs-' + k);
  });
  const row = (x) => optionRow('cs-' + calKey(x), x.plex.title, x.tvm.status === 'Ended' ? [t('ended')] : [], calVisible(x), toggle(x));
  calMenuDone(gradSheet(openModal(sheetHeader(t('calShows'), t('calShowsNote', { n: all.filter(calVisible).length, m: all.length })) +
    '<div class="optlist"><div class="subrow dlrow-sub f" data-key="cs-add" data-act="' + A(() => calAddShow(onChange)) + '"><span class="chk">' + ICON.search + '</span><span class="lang">' + esc(t('calAdd')) + '<small>' + esc(t('calAddNote')) + '</small></span></div>' +
    optionRow('cs-all', t('calShowAll'), [], false, A(() => { S.calHidden = []; store.set(userKey('calHidden'), []); radar.next = radarNext(); onChange(); calShowsMenu(onChange, 'cs-all'); })) +
    optionRow('cs-none', t('calHideAll'), [], false, A(() => { S.calHidden = all.map(calKey); store.set(userKey('calHidden'), S.calHidden); radar.next = radarNext(); onChange(); calShowsMenu(onChange, 'cs-none'); })) + '</div>' +
    (mine.length ? '<span class="label">' + esc(t('calAdded')) + '</span><div class="optlist">' + mine.map(row).join('') +
      optionRow('cs-remove', t('calRemove'), [], false, A(() => calRemoveShow(onChange))) + '</div>' : '') +
    (lib.length ? '<span class="label">' + esc(t('calFromLibrary')) + '</span><div class="optlist">' + lib.map(row).join('') + '</div>' : '') +
    (radar.state === 'loading' ? '<p class="sheettext">' + esc(t('radarProgress', { n: radar.done, m: radar.total })) + '</p>' : ''), prefer || 'cs-add')), onChange);
}
function calRemoveShow(onChange) {
  calMenuDone(gradSheet(openModal(sheetHeader(t('calRemove'), '') + '<div class="optlist">' + S.calExtra.map((x, i) => optionRow('cr-' + i, x.name, x.year ? [String(x.year)] : [], false, A(() => {
    S.calExtra = S.calExtra.filter((y) => y.id !== x.id); store.set(userKey('calExtra'), S.calExtra);
    radar.shows = radar.shows.filter((s) => !(s.plex.manual && s.tvm.id === x.id)); radar.next = radarNext();
    onChange(); toast(t('calRemoved', { s: x.name }), 3000); calShowsMenu(onChange);
  }))).join('') + '</div>' +
    '<button type="button" class="btn f" data-key="crback" data-act="' + A(() => calShowsMenu(onChange)) + '">' + ICON.back + esc(t('back')) + '</button>', 'cr-0')), onChange);
}
/* Search TVmaze for a show to follow (typed on the TV keyboard, or said with the remote's voice button). */
function calAddShow(onChange) {
  const draw = (q, results, msg) => {
    calMenuDone(openModal(sheetHeader(t('calAdd'), '') +
      '<div class="sline"><span class="sicon">' + ICON.search + '</span><input class="input f" id="calq" data-key="calq" type="text" spellcheck="false" autocomplete="off" placeholder="' + esc(t('calAddPlaceholder')) + '" value="' + esc(q || '') + '"></div>' +
      (msg ? '<p class="sheettext">' + esc(msg) + '</p>' : '') +
      (results && results.length ? '<div class="optlist">' + results.map((r, i) => {
        const sh = r.show || {};
        const already = S.calExtra.some((x) => x.id === sh.id) || radar.shows.some((x) => x.tvm.id === sh.id);
        const sub = [sh.premiered ? sh.premiered.slice(0, 4) : '', (sh.network && sh.network.name) || (sh.webChannel && sh.webChannel.name) || '', sh.status || ''].filter(Boolean).join(' · ');
        return optionRow('ca-' + i, sh.name || '?', already ? [t('calFollowing')] : [], already, A(() => {
          if (already) { toast(t('calAlready'), 3000); return; }
          const img = sh.image ? (sh.image.medium || sh.image.original) : '';
          S.calExtra = S.calExtra.concat([{ id: sh.id, name: sh.name, image: img, year: sh.premiered ? +sh.premiered.slice(0, 4) : 0 }]);
          store.set(userKey('calExtra'), S.calExtra);
          toast(t('calAddedToast', { s: sh.name }), 4000);
          closeModal(true);
          tvmShowCached(sh.id).then((cached) => {
            if (cached && cached.eps.length) radar.shows.push({ plex: { title: sh.name, thumb: img, art: (sh.image && sh.image.original) || img, ratingKey: null, manual: true }, tvm: { id: sh.id, status: cached.status, last: cached.last }, eps: cached.eps.map((e) => Object.assign({}, e, { owned: false, ownedKey: null })) });
            else toast(t('calNoEps', { s: sh.name }), 6000);
            radar.next = radarNext(); onChange();
          }).catch(() => toast(t('onlineFailed'), 5000));
        }), sub);
      }).join('') + '</div>' : '') +
      '<button type="button" class="btn f" data-key="caback" data-act="' + A(() => calShowsMenu(onChange)) + '">' + ICON.back + esc(t('back')) + '</button>', results && results.length ? 'ca-0' : 'calq'), onChange);
    const inp = $('#calq');
    if (!inp) return;
    let tmr = null;
    const search = async () => {
      clearTimeout(tmr);
      const qq = inp.value.trim();
      if (qq.length < 2) return;
      try {
        const r = await tvmGet('https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(qq));
        const j = r.ok ? await r.json() : [];
        if (document.contains(inp)) { inp.blur(); draw(qq, j.slice(0, 10), j.length ? '' : t('noMatches')); }
      } catch (e) { draw(qq, [], t('onlineFailed')); }
    };
    /* typing pauses or the TV keyboard's Done start the search; so does OK on the box */
    inp.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(search, 1500); });
    inp.dataset.act = A(search);
    inp.addEventListener('keydown', (e) => { if (e.keyCode === 65376 || e.keyCode === 65385) { e.preventDefault(); e.stopPropagation(); search(); } });
  };
  draw('', null, '');
}
function soonHTML() {
  const st = radar ? radar.state : 'loading';
  const act = A(() => go(viewCalendar));
  let body;
  if (radar.next) {
    const n = radar.next;
    const art = n.show.plex.art || n.show.plex.thumb;
    if (art) body = '<img class="soonart" src="' + esc(imgURL(art, 600, 340)) + '" alt=""><span class="soonfade"></span>';
    else body = '';
    body += '<span class="label">' + esc(t('comingSoon')) + '</span>' +
      '<b class="sn">' + esc(n.show.plex.title) + '</b>' +
      '<span class="se">S' + n.ep.season + ' E' + n.ep.number + ' · ' + esc(airLabel(n.ep.airstamp)) + '</span>';
  } else if (st === 'loading' || st === 'idle') body = '<span class="label">' + esc(t('comingSoon')) + '</span><span class="sn muted">' + esc(t('loading')) + '</span>';
  else body = '<span class="label">' + esc(t('comingSoon')) + '</span><span class="sn muted">' + esc(t('nothingScheduled')) + '</span>';
  return '<button type="button" class="soon f" id="soon" data-key="soon" data-act="' + act + '">' + body +
    '<span class="cal-link">' + esc(t('releaseCalendar')) + ICON.next + '</span></button>';
}
function updateSoon() {
  const el = $('#soon');
  if (!el) return;
  const wasFocused = focused === el;
  el.outerHTML = soonHTML();
  if (wasFocused) setFocus($('#soon'), true);
}

/* ---------- cinema releases (TMDB) ---------- */
const REGIONS = [['SE', 'Sverige'], ['DK', 'Danmark'], ['NO', 'Norge'], ['FI', 'Suomi'], ['GB', 'United Kingdom'], ['US', 'United States'], ['DE', 'Deutschland'], ['CZ', 'Česko'], ['UA', 'Україна'], ['GR', 'Ελλάδα']];
/* Films opening in cinemas in one country, from two weeks ago to five months ahead. TMDB's discover list gives
   the films; each film's own release dates give the date in that country. Kept for 12 hours. */
const movieCache = new Map();
async function movieReleases(region) {
  const hit = movieCache.get(region) || store.get('movcal.' + region, null);
  if (hit && Date.now() - hit.at < 12 * 3600000) { movieCache.set(region, hit); return hit.list; }
  if (!S.tmdb) throw new Error('no key');
  const from = new Date(Date.now() - 14 * 86400000), to = new Date(Date.now() + 150 * 86400000);
  const iso = (d) => d.toISOString().slice(0, 10);
  const lng = S.lang + '-' + region;
  let found = [];
  for (let page = 1; page <= 4; page++) {
    const j = await tmdbGet('/discover/movie', { region: region, with_release_type: '2|3', 'release_date.gte': iso(from), 'release_date.lte': iso(to), sort_by: 'popularity.desc', language: lng, page: page, include_adult: 'false' });
    found = found.concat(j.results || []);
    if (!j.total_pages || page >= j.total_pages) break;
  }
  const seen = new Set();
  found = found.filter((m) => !seen.has(m.id) && seen.add(m.id)).slice(0, 70);
  const owned = await libraryTmdbMap();
  const genreNames = await tmdbGenres(lng);
  const out = [];
  const queue = found.slice();
  const worker = async () => {
    while (queue.length) {
      const m = queue.shift();
      let date = null;
      try {
        const rd = await tmdbGet('/movie/' + m.id + '/release_dates');
        const mine = ((rd.results || []).find((r) => r.iso_3166_1 === region) || {}).release_dates || [];
        const pick = mine.filter((r) => r.type === 3).concat(mine.filter((r) => r.type === 2));
        if (pick.length) date = pick.map((r) => r.release_date.slice(0, 10)).sort()[0];
      } catch (e) { /* use the main date */ }
      date = date || m.release_date;
      if (!date || date < iso(from) || date > iso(to)) continue;
      out.push({
        id: m.id, title: m.title, date: date, year: (m.release_date || '').slice(0, 4),
        overview: m.overview || '', poster: m.poster_path ? 'https://image.tmdb.org/t/p/w342' + m.poster_path : '',
        backdrop: m.backdrop_path ? 'https://image.tmdb.org/t/p/w780' + m.backdrop_path : '',
        genres: (m.genre_ids || []).slice(0, 2).map((g) => genreNames[g]).filter(Boolean).join(', '),
        ownedKey: owned.get(m.id) || null
      });
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const rec = { at: Date.now(), list: out };
  movieCache.set(region, rec);
  try { store.set('movcal.' + region, rec); } catch (e) { /* storage full: fine */ }
  return out;
}
let tmdbLibMap = null;
async function libraryTmdbMap() {
  if (tmdbLibMap) return tmdbLibMap;
  const map = new Map();
  try {
    const secs = ((await api('/library/sections')).Directory || []).filter((x) => x.type === 'movie');
    for (const s of secs) {
      const r = await api('/library/sections/' + s.key + '/all', { includeGuids: 1, 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 20000 });
      (r.Metadata || []).forEach((m) => { const id = tmdbIdOf(m); if (id) map.set(id, m.ratingKey); });
    }
  } catch (e) { /* nothing marked as owned */ }
  tmdbLibMap = map;
  return map;
}
const genreCache = {};
async function tmdbGenres(lng) {
  if (genreCache[lng]) return genreCache[lng];
  const out = {};
  try { ((await tmdbGet('/genre/movie/list', { language: lng })).genres || []).forEach((g) => { out[g.id] = g.name; }); } catch (e) { /* no genre names */ }
  genreCache[lng] = out;
  return out;
}
/* A film that isn't in your library: what it's about, when it opens, and its trailer. */
function movieInfo(mv) {
  const prev = modalArt; modalArt = mv.poster || null;
  const d = new Date(mv.date + 'T12:00:00');
  openModal(sheetHeader(mv.title, mv.genres || '') +
    '<div class="tags"><span class="tag strong">' + esc((Date.now() < d.getTime() ? t('inCinemasFrom') : t('inCinemas')).toUpperCase() + ' · ' + d.toLocaleDateString(lang().locale, { day: 'numeric', month: 'long' })) + '</span></div>' +
    (mv.overview ? '<p class="sheettext">' + esc(mv.overview) + '</p>' : '') +
    '<div class="optlist">' + optionRow('mi-trailer', t('trailer'), [], false, A(() => { closeModal(true); tmdbTrailer(false, mv.id, mv.title); })) + '</div>' +
    '<button type="button" class="btn f" data-key="miback" data-act="' + A(() => closeModal()) + '">' + ICON.back + esc(t('back')) + '</button>', 'mi-trailer');
  modalArt = prev;
}

/* ---------- release calendar ---------- */
async function viewCalendar() {
  const seq = viewSeq;
  render('<div class="screen"><div class="top"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(back) + '">' + ICON.back + esc(t('home')) + '</button><h1>' + esc(t('releaseCalendar')) + '</h1></div>' + clockHTML() + '</div><div class="empty">' + esc(t('radarLoading')) + '</div></div>');
  loadRadar();
  const r = radar;
  const now = new Date();
  const month = { y: now.getFullYear(), m: now.getMonth() };
  let byDay = new Map();
  /* Movies mode: cinema releases from TMDB for your country (see movieReleases) */
  let movies = { state: 'idle', list: [] };
  const loadMovies = () => {
    if (movies.state === 'loading') return;
    movies = { state: 'loading', list: [] };
    movieReleases(S.movieRegion).then((list) => { movies = { state: 'ok', list: list }; }).catch((e) => { movies = { state: 'failed', list: [], err: e && e.message }; })
      .then(() => { if (seq === viewSeq && S.calMode === 'movies' && !modalOpen()) { rebuild(); draw(focused && focused.dataset.key); } });
  };
  const rebuild = () => {
    byDay = new Map();
    const add = (k, x) => { if (!byDay.has(k)) byDay.set(k, []); byDay.get(k).push(x); };
    if (S.calMode === 'movies') {
      movies.list.forEach((mv) => add(mv.date, { movie: mv, show: { plex: { title: mv.title, thumb: mv.poster, art: mv.backdrop || mv.poster, ratingKey: mv.ownedKey } }, ep: { airstamp: mv.date, owned: !!mv.ownedKey, ownedKey: mv.ownedKey, summary: mv.overview } }));
      return;
    }
    radar.shows.filter(calVisible).forEach((s) => s.eps.forEach((e) => add(dayKey(new Date(e.airstamp)), { show: s, ep: e })));
  };
  if (S.calMode === 'movies') loadMovies();
  rebuild();
  /* The calendar fills in while shows are being checked. */
  let pending = null;
  cleanup = onRadar(() => {
    if (seq !== viewSeq || pending || S.calMode === 'movies') return;
    pending = setTimeout(() => {
      pending = null;
      if (seq !== viewSeq || modalOpen()) return;
      rebuild();
      const inPanel = focused && focused.classList.contains('calitem');
      draw(inPanel ? (lastDay && lastDay.dataset.key) : (focused && focused.dataset.key));
    }, 800);
  });
  const todayKey = dayKey(now);
  /* Enter on a day jumps into the episode list on the right; Left or Esc jumps back to the day. */
  let lastDay = null;
  keyHandler = (e) => {
    if (focused && focused.classList.contains('calitem') && ['ArrowLeft', 'Escape', 'Backspace'].includes(e.key)) {
      if (lastDay && document.contains(lastDay)) { setFocus(lastDay); return true; }
    }
    return false;
  };
  const wd = [];
  for (let i = 0; i < 7; i++) wd.push(new Date(2024, 0, 1 + i).toLocaleDateString(lang().locale, { weekday: 'short' }));
  const panel = (k) => {
    const dp = $('#calpanel');
    if (!dp) return;
    const [y, mo, d] = k.split('-').map(Number);
    const date = new Date(y, mo - 1, d);
    const list = byDay.get(k) || [];
    dp.innerHTML = '<span class="label">' + esc(date.toLocaleDateString(lang().locale, { weekday: 'long' })) + '</span><h2>' + esc(date.toLocaleDateString(lang().locale, { day: 'numeric', month: 'long', year: 'numeric' })) + '</h2>' +
      (list.length ? '<span class="count">' + esc(t('calPanelHint')) + '</span>' + list.map((x, i) => {
        const future = Date.parse(x.ep.airstamp) > Date.now();
        const opens = new Date(Date.parse(x.ep.airstamp)).toLocaleDateString(lang().locale, { day: 'numeric', month: 'short' });
        const tag = x.ep.owned ? t('inLibrary') : x.movie ? (future ? t('inCinemasFrom') + ' ' + opens : t('inCinemas')) : future ? t('upcoming') : t('notYetInLibrary');
        const th = imgURL(x.show.plex.thumb, 120, 180);
        /* An episode you have opens the episode; otherwise Enter goes to the show (or an info sheet). */
        const act = A(() => openX(x));
        return '<div class="calitem f" data-key="ci-' + i + '" data-act="' + act + '">' + (th ? '<img src="' + esc(th) + '" alt="">' : '<div class="ph"></div>') +
          '<div class="ci"><b>' + esc(x.show.plex.title) + '</b><span>' + esc(epLine(x)) + '</span>' +
          '<span class="tags"><span class="tag' + (x.ep.owned ? ' strong' : '') + '">' + esc(tag.toUpperCase()) + '</span></span>' +
          (x.ep.summary ? '<p>' + esc(x.ep.summary) + '</p>' : '') +
          '<span class="go">' + esc(x.movie ? (x.ep.ownedKey ? t('goToMovie') : t('moreInfo')) : x.ep.ownedKey ? t('goToEpisode') : t('goToShow')) + ICON.next + '</span></div></div>';
      }).join('') : '<div class="empty" style="padding-left: 0">' + esc(S.calMode === 'movies' ? t('moviesEmpty') : t('calendarEmpty')) + '</div>');
  };
  const drawMonth = (focusKey) => {
    const first = new Date(month.y, month.m, 1);
    const start = new Date(first);
    start.setDate(1 - ((first.getDay() + 6) % 7));
    const last = new Date(month.y, month.m + 1, 0);
    const cells = Math.ceil((((first.getDay() + 6) % 7) + last.getDate()) / 7) * 7;
    let grid = '';
    for (let i = 0; i < cells; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const k = dayKey(d);
      const list = byDay.get(k) || [];
      const out = d.getMonth() !== month.m;
      grid += '<div class="calday f' + (out ? ' out' : '') + (k === todayKey ? ' today' : '') + '" data-key="d-' + k + '" data-onfocus="' + A((el) => { lastDay = el; panel(k); }) + '" data-act="' + A(() => { const first = $('#calpanel .calitem'); if (first) setFocus(first); }) + '">' +
        '<span class="num">' + d.getDate() + '</span>' +
        list.slice(0, 2).map((x) => '<span class="calev"><i class="' + (x.ep.owned ? 'own' : '') + '"></i><span>' + esc(x.show.plex.title) + '</span></span>').join('') +
        (list.length > 2 ? '<span class="more">+' + (list.length - 2) + '</span>' : '') + '</div>';
    }
    const monthName = first.toLocaleDateString(lang().locale, { month: 'long', year: 'numeric' });
    render('<div class="screen cal">' + calTop('<div class="monthnav">' +
      '<button type="button" class="btn small icon f" data-key="prev" aria-label="' + esc(t('prevMonth')) + '" data-act="' + A(() => { month.m--; if (month.m < 0) { month.m = 11; month.y--; } draw('prev'); }) + '">' + ICON.back + '</button>' +
      '<span class="mname">' + esc(monthName) + '</span>' +
      '<button type="button" class="btn small icon f" data-key="next" aria-label="' + esc(t('nextMonth')) + '" data-act="' + A(() => { month.m++; if (month.m > 11) { month.m = 0; month.y++; } draw('next'); }) + '">' + ICON.next + '</button></div>') +
      '<div class="callegend"><span><i class="own"></i>' + esc(t('inLibrary')) + '</span><span><i></i>' + esc(S.calMode === 'movies' ? t('inCinemas') : t('notYetInLibrary')) + '</span><span class="count">' + esc(statusLine()) + '</span></div>' +
      '<div class="calwrap"><div class="calgrid">' + wd.map((w) => '<span class="wd">' + esc(w) + '</span>').join('') + grid + '</div>' +
      '<aside class="calpanel" id="calpanel"></aside></div></div>');
    const inMonth = month.y === now.getFullYear() && month.m === now.getMonth();
    initFocus(focusKey || (inMonth ? 'd-' + todayKey : 'd-' + dayKey(first)));
    if (focused && !focused.classList.contains('calday')) panel(inMonth ? todayKey : dayKey(first));
  };

  /* Header shared by the three views: title, view switch (Week / Month / List), the view's own navigation, clock. */
  function calTop(nav) {
    const views = [['week', t('calWeek')], ['month', t('calMonth')], ['list', t('calList')]];
    const modes = [['tv', t('calModeTv')], ['movies', t('calModeMovies')]];
    const reg = REGIONS.find((r) => r[0] === S.movieRegion) || [S.movieRegion, S.movieRegion];
    return '<div class="top caltop"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(back) + '">' + ICON.back + esc(t('home')) + '</button><h1>' + esc(t('releaseCalendar')) + '</h1></div>' +
      '<div class="seg">' + modes.map((v) => '<button type="button" class="f' + (S.calMode === v[0] ? ' on' : '') + '" data-key="cm-' + v[0] + '" data-act="' + A(() => { S.calMode = v[0]; store.set('calMode', v[0]); if (v[0] === 'movies' && movies.state !== 'ok') loadMovies(); rebuild(); draw('cm-' + v[0]); }) + '">' + esc(v[1]) + '</button>').join('') + '</div>' +
      (S.calMode === 'movies'
        ? '<button type="button" class="tbtn f" data-key="calregion" data-act="' + A(pickRegion) + '">' + ICON.filter + esc(reg[1]) + '</button>'
        : '<button type="button" class="tbtn f" data-key="calshows" data-act="' + A(() => calShowsMenu(() => { if (seq !== viewSeq) return; rebuild(); if (!modalOpen()) draw('calshows'); }, null)) + '">' + ICON.filter + esc(t('calShows')) + (S.calHidden.length ? '<span class="count-badge">' + S.calHidden.length + '</span>' : '') + '</button>') +
      '<div class="seg">' + views.map((v) => '<button type="button" class="f' + (S.calView === v[0] ? ' on' : '') + '" data-key="cv-' + v[0] + '" data-act="' + A(() => { S.calView = v[0]; store.set('calView', v[0]); draw('cv-' + v[0]); }) + '">' + esc(v[1]) + '</button>').join('') + '</div>' +
      (nav || '') + '<div style="margin-left: auto"></div>' + clockHTML(false, 'margin-left: 28px') + '</div>';
  }
  const epTag = (x, d) => {
    if (x.ep.owned) return '<span class="tag strong">' + esc(t('inLibrary').toUpperCase()) + '</span>';
    if (x.movie) return '<span class="tag">' + esc(t('cinemaTag')) + '</span>';
    if (x.ep.number === 1) return '<span class="tag">' + esc(t('premiere')) + '</span>';
    return '<span class="tag">' + esc(String(x.ep.airstamp).length > 10 ? hhmm(d) : t('upcoming').toUpperCase()) + '</span>';
  };
  const openX = (x) => {
    if (x.movie) return x.movie.ownedKey ? go(viewDetails, [x.movie.ownedKey]) : movieInfo(x.movie);
    if (x.show.plex.manual) return manualEpInfo(x.show, x.ep);
    return go(viewDetails, [x.ep.ownedKey || x.show.plex.ratingKey]);
  };
  const epLine = (x) => (x.movie ? [x.movie.year, x.movie.genres].filter(Boolean).join(' · ') : 'S' + x.ep.season + ' E' + x.ep.number + (x.ep.name ? ' · ' + x.ep.name : ''));
  const statusLine = () => {
    if (S.calMode === 'movies') {
      const reg = REGIONS.find((r) => r[0] === S.movieRegion);
      return movies.state === 'loading' || movies.state === 'idle' ? t('moviesLoading') : movies.state === 'failed' ? (S.tmdb ? t('moviesFailed') : t('trailerNeedsKey')) : t('moviesDone', { n: movies.list.length, c: reg ? reg[1] : S.movieRegion });
    }
    return radar.state === 'loading' ? t('radarProgress', { n: radar.done, m: radar.total }) : t('radarDone', { n: radar.shows.filter(calVisible).length }) + (radar.ended || radar.quiet || radar.unmatched ? ' · ' + t('radarSkipped', { e: radar.ended + radar.quiet, u: radar.unmatched }) : '');
  };
  const pickRegion = () => gradSheet(openModal(sheetHeader(t('movieCountry'), t('movieCountryNote')) + '<div class="optlist">' +
    REGIONS.map((r) => optionRow('rg-' + r[0], r[1], [r[0]], S.movieRegion === r[0], A(() => { closeModal(true); S.movieRegion = r[0]; store.set('movieRegion', r[0]); movies = { state: 'idle', list: [] }; loadMovies(); rebuild(); draw('calregion'); }))).join('') + '</div>', 'rg-' + S.movieRegion));
  /* Week: seven columns from today (or the next seven days), each episode as a picture card. */
  let weekOff = 0;
  const drawWeek = (focusKey) => {
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() + weekOff * 7);
    const days = [];
    for (let i = 0; i < 7; i++) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
    const label = days[0].toLocaleDateString(lang().locale, { day: 'numeric', month: 'short' }) + ' – ' + days[6].toLocaleDateString(lang().locale, { day: 'numeric', month: 'short' });
    const nav = '<div class="monthnav">' +
      '<button type="button" class="btn small icon f" data-key="wprev" aria-label="' + esc(t('prevWeek')) + '" data-act="' + A(() => { weekOff--; draw('wprev'); }) + '">' + ICON.back + '</button>' +
      '<span class="mname">' + esc(label) + '</span>' +
      '<button type="button" class="btn small icon f" data-key="wnext" aria-label="' + esc(t('nextWeek')) + '" data-act="' + A(() => { weekOff++; draw('wnext'); }) + '">' + ICON.next + '</button></div>';
    let firstKey = null;
    const cols = days.map((d, ci) => {
      const k = dayKey(d);
      const list = (byDay.get(k) || []).slice().sort((p, q) => Date.parse(p.ep.airstamp) - Date.parse(q.ep.airstamp));
      const today = k === todayKey;
      const head = today ? t('today') : d.toLocaleDateString(lang().locale, { weekday: 'short' });
      return '<div class="wcol"><div class="whead"><b class="' + (today ? 'today' : '') + '">' + esc(head) + '</b><span>' + esc(d.toLocaleDateString(lang().locale, { day: 'numeric', month: 'short' })) + '</span></div>' +
        (list.length ? list.map((x, i) => {
          const key = 'wk-' + ci + '-' + i;
          if (!firstKey) firstKey = key;
          const art = imgURL(x.show.plex.art || x.show.plex.thumb, 480, 270);
          return '<div class="wcard f" data-key="' + key + '" data-act="' + A(() => openX(x)) + '"><div class="wimg">' + (art ? '<img loading="lazy" src="' + esc(art) + '" alt="">' : '') + epTag(x, new Date(x.ep.airstamp)) + '</div>' +
            '<b>' + esc(x.show.plex.title) + '</b><span>' + esc(epLine(x)) + '</span></div>';
        }).join('') : '<span class="wnone">–</span>') + '</div>';
    }).join('');
    render('<div class="screen cal">' + calTop(nav) + '<div class="calstatus">' + esc(statusLine()) + '</div><div class="scroll hide-scroll"><div class="weekgrid">' + cols + '</div></div></div>');
    initFocus(focusKey || firstKey || 'cv-week');
  };
  /* List: everything coming up in the next two months, grouped by day; the selected episode is shown big on the right. */
  const drawList = (focusKey) => {
    const from = new Date(); from.setHours(0, 0, 0, 0);
    const to = from.getTime() + (S.calMode === 'movies' ? 150 : 62) * 86400000;
    const all = [];
    byDay.forEach((list, k) => list.forEach((x) => { const tt = Date.parse(x.ep.airstamp); if (tt >= from.getTime() && tt < to) all.push(x); }));
    all.sort((p, q) => Date.parse(p.ep.airstamp) - Date.parse(q.ep.airstamp));
    let lastK = '', html = '', firstKey = null;
    all.forEach((x, i) => {
      const d = new Date(x.ep.airstamp);
      const k = dayKey(d);
      if (k !== lastK) { lastK = k; html += '<span class="lhead' + (k === todayKey ? ' today' : '') + '">' + esc((k === todayKey ? t('today') + ' · ' : '') + d.toLocaleDateString(lang().locale, { weekday: 'long', day: 'numeric', month: 'long' })) + '</span>'; }
      const key = 'ag-' + i;
      if (!firstKey) firstKey = key;
      const th = imgURL(x.show.plex.art || x.show.plex.thumb, 400, 225);
      html += '<div class="agrow f" data-key="' + key + '" data-act="' + A(() => openX(x)) + '" data-onfocus="' + A(() => agPanel(x)) + '">' + (th ? '<img loading="lazy" src="' + esc(th) + '" alt="">' : '<span class="ph"></span>') +
        '<span class="agt"><b>' + esc(x.show.plex.title) + '</b><span>' + esc(epLine(x)) + '</span></span>' + epTag(x, d) + '</div>';
    });
    render('<div class="screen cal">' + calTop('') + '<div class="calstatus">' + esc(statusLine()) + '</div><div class="agwrap"><div class="aglist scroll hide-scroll">' + (html || '<div class="empty">' + esc(t('nothingScheduled')) + '</div>') + '</div><article class="dp" id="agp"></article></div></div>');
    if (all.length) agPanel(all[0]);
    initFocus(focusKey || firstKey || 'cv-list');
  };
  function agPanel(x) {
    const dp = $('#agp');
    if (!dp) return;
    const art = imgURL(x.show.plex.art, 1200, 675);
    const d = new Date(x.ep.airstamp);
    const when = (dayKey(d) === todayKey ? t('today') : d.toLocaleDateString(lang().locale, { weekday: 'long', day: 'numeric', month: 'long' })) + (String(x.ep.airstamp).length > 10 ? ' · ' + hhmm(d) : '');
    dp.innerHTML = '<div class="dpart">' + (art ? '<img src="' + esc(art) + '" alt="">' : '') + '</div>' +
      '<div class="dpin"><span class="eyebrow agwhen">' + esc(when + (x.ep.owned ? ' · ' + t('inLibrary') : x.movie ? ' · ' + t('inCinemas') : '')) + '</span><h2>' + esc(x.show.plex.title) + '</h2>' +
      '<div class="dmeta small"><span>' + esc(epLine(x)) + '</span></div>' + (x.ep.summary ? '<p>' + esc(x.ep.summary) + '</p>' : '') + '</div>';
  }
  const draw = (focusKey) => (S.calView === 'month' ? drawMonth(focusKey) : S.calView === 'list' ? drawList(focusKey) : drawWeek(focusKey));
  draw();
}

/* ---------- library (Movies, TV Shows and collections) ---------- */
const SORT_FIELDS = {
  added: (x) => x.addedAt || 0,
  title: (x) => fold(x.titleSort || x.title || '').trim(),
  released: (x) => x.originallyAvailableAt || String(x.year || ''),
  rating: (x) => Number(x.audienceRating || x.rating || 0),
  watched: (x) => x.lastViewedAt || 0
};
function sortItems(items, s) {
  const f = SORT_FIELDS[s.id] || SORT_FIELDS.added;
  const out = items.slice().sort((a, b) => { const va = f(a), vb = f(b); return va < vb ? -1 : va > vb ? 1 : 0; });
  return s.dir === 'desc' ? out.reverse() : out;
}
function resOf(it) {
  const r = String((it.Media && it.Media[0] && it.Media[0].videoResolution) || '').toLowerCase();
  if (r === '4k') return '4k';
  if (r === '1080') return '1080';
  if (r === '720') return '720';
  return r ? 'sd' : '';
}
function watchState(it) {
  if (it.type === 'show' || it.type === 'season') {
    if (!it.viewedLeafCount) return 'unwatched';
    return it.viewedLeafCount >= it.leafCount ? 'watched' : 'progress';
  }
  if (it.viewOffset) return 'progress';
  return it.viewCount ? 'watched' : 'unwatched';
}
function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
function filterItems(items, fl, q) {
  const qq = fold(q).trim();
  return items.filter((it) => {
    if (fl.watch !== 'all' && watchState(it) !== fl.watch) return false;
    if (fl.res !== 'any' && resOf(it) !== fl.res) return false;
    if (fl.genres && fl.genres.length) {
      const tags = (it.Genre || []).map((g) => g.tag);
      if (fl.gAll ? !fl.genres.every((g) => tags.includes(g)) : !fl.genres.some((g) => tags.includes(g))) return false;
    }
    if (qq && !fold(it.title).includes(qq) && !fold(it.originalTitle).includes(qq)) return false;
    return true;
  });
}
const WATCH_OPTS = [['all', 'fAll'], ['unwatched', 'fUnwatched'], ['progress', 'fProgress'], ['watched', 'fWatched']];
const RES_OPTS = [['any', 'fAny'], ['4k', '4K'], ['1080', '1080P'], ['720', '720P'], ['sd', 'SD']];

/* Search from Home: every movie and TV show library together */
async function allLibraryItems() {
  const secs = ((await api('/library/sections')).Directory || []).filter((x) => x.type === 'movie' || x.type === 'show');
  const lists = await Promise.all(secs.map((x) => api('/library/sections/' + x.key + '/all', { sort: 'addedAt:desc', 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 10000 })
    .then((r) => r.Metadata || []).catch(() => [])));
  return [].concat.apply([], lists).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
}
async function viewLibrary(sec, coll, opts) {
  opts = opts || {};
  const seq = viewSeq;
  const title = coll ? coll.title : sec.title;
  const crumb = coll ? sec.title : t('home');
  const isShow = sec.type === 'show';
  /* coming back (from a film, a trailer…): the same filters, search and titles as when you left */
  const me = current;
  const kept = me && me.lib;
  const cacheKey = (coll ? 'c' + coll.ratingKey : sec.key) + '|' + (S.user ? S.user.id : 'owner');
  const fetchAll = async () => ((coll
    ? await api('/library/collections/' + coll.ratingKey + '/children', { 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 10000 })
    : sec.type === 'all' ? { Metadata: await allLibraryItems() }
    : await api('/library/sections/' + sec.key + '/all', { sort: 'addedAt:desc', 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 10000 })).Metadata || []);
  /* the list was read a moment ago (here, or by Home): show that at once and check for changes behind it */
  let cached = libCache.get(cacheKey);
  if (!cached && !coll && sec.type === 'movie' && spot.movies && spot.movies.key === sec.key + '|' + (S.user ? S.user.id : 'owner') && Date.now() - spot.at < 30 * 60000) cached = { items: spot.movies.items, at: spot.at };
  let items;
  if (cached && Date.now() - cached.at < 30 * 60000) items = cached.items.slice();
  else {
    render('<div class="screen"><div class="top"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(back) + '">' + ICON.back + esc(crumb) + '</button><h1>' + esc(title) + '</h1></div>' + clockHTML() + '</div><div class="empty">' + esc(t('loading')) + '</div></div>');
    items = await fetchAll();
    if (seq !== viewSeq) return;
    libCache.set(cacheKey, { items: items.slice(), at: Date.now() });
    cached = null;
  }
  /* shared universes (the Arrowverse) appear as a series of their own */
  if (isShow && !coll && typeof woLibraryItems === 'function') woLibraryItems(sec, items).forEach((x) => items.push(x));
  const sortKey = 'sort3.' + (coll ? 'c' + coll.ratingKey : sec.key);
  const st = {
    sort: store.get(sortKey, coll ? { id: 'released', dir: 'asc' } : { id: 'added', dir: 'desc' }),
    fl: kept ? kept.fl : { watch: 'all', res: 'any', genres: [], gAll: false },
    /* each library (Movies, TV Shows…) remembers its own view */
    view: store.get('libView.' + sec.key, S.libView),
    q: kept ? kept.q : '',
    searching: kept ? kept.searching : !!opts.search
  };
  if (me) me.lib = st;
  let genres = [];
  const countGenres = () => (() => {
    const counts = new Map();
    items.forEach((it) => (it.Genre || []).forEach((g) => counts.set(g.tag, (counts.get(g.tag) || 0) + 1)));
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  })();
  genres = countGenres();
  /* words in the titles, for the suggestions above the keyboard */
  let words = null;
  const wordList = () => {
    if (words) return words;
    const c = new Map();
    items.forEach((it) => fold(it.title).split(/[^\p{L}\p{N}']+/u).forEach((w) => { if (w.length >= 2) c.set(w, (c.get(w) || 0) + 1); }));
    words = Array.from(c.entries()).sort((a, b) => b[1] - a[1]);
    return words;
  };
  /* shown from what was read before: ask the server again and redraw only if something changed */
  if (cached || kept) setTimeout(async () => {
    try {
      const fresh = await fetchAll();
      libCache.set(cacheKey, { items: fresh.slice(), at: Date.now() });
      const sig = (l) => l.map((i) => i.ratingKey + ':' + (i.viewCount || 0) + ':' + (i.viewOffset || 0) + ':' + (i.updatedAt || 0)).join(',');
      if (seq !== viewSeq || sig(fresh) === sig(items.filter((x) => !x.virtual))) return;
      const virt = items.filter((x) => x.virtual);
      items.length = 0; fresh.forEach((x) => items.push(x)); virt.forEach((x) => items.push(x));
      genres = countGenres(); words = null;
      if (!modalOpen()) drawBody(focused && focused.dataset.key);
    } catch (e) { /* keep what's shown */ }
  }, 1500);
  const sortLabel = () => {
    const s = SORTS.find((x) => x.id === st.sort.id) || SORTS[0];
    return t(s.label) + (st.sort.dir === 'desc' ? ' ↓' : ' ↑');
  };
  const activeFilters = () => {
    const out = [];
    if (st.fl.watch !== 'all') out.push(['watch', t((WATCH_OPTS.find((w) => w[0] === st.fl.watch) || [])[1])]);
    if (st.fl.res !== 'any') out.push(['res', (RES_OPTS.find((r) => r[0] === st.fl.res) || [])[1]]);
    (st.fl.genres || []).forEach((g) => out.push(['genre:' + g, g]));
    return out;
  };
  const list = () => filterItems(sortItems(items, st.sort), st.fl, st.q);
  const open = (it) => (it.type === 'collection' ? go(viewLibrary, [sec, it]) : openItem(it));

  keyHandler = (e) => {
    if (modalOpen()) return false;
    const inBody = focused && !focused.closest('.libtop');
    const toTools = () => { const b = $('.ltools [data-key="sort"]') || $('.ltools .f'); if (b) setFocus(b, true); };
    /* Back from the titles goes up to the toolbar first; Back from the toolbar leaves */
    if (e.key === 'Escape' && focused && focused.id === 'q') { activate(focused); return true; }
    if ((e.key === 'Escape' || (e.key === 'Backspace' && !st.searching)) && inBody) { toTools(); return true; }
    /* Up from the top row of keys goes to the word suggestions (the nearest one), wherever they are above */
    if (e.key === 'ArrowUp' && focused && focused.classList.contains('kkey')) {
      const keys = $$('.kgrid .kkey', viewEl);
      const sugs = $$('#ssug .f', viewEl);
      if (sugs.length && keys.length && focused.offsetTop === keys[0].offsetTop) {
        const fx = focused.getBoundingClientRect().left + focused.offsetWidth / 2;
        let best = sugs[0], bd = Infinity;
        sugs.forEach((x) => { const r = x.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - fx); if (d < bd) { bd = d; best = x; } });
        setFocus(best);
        return true;
      }
    }
    /* on-screen keyboard: left/right stay on the same row of keys */
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && focused && focused.classList.contains('kkey')) {
      const row = $$('.kgrid .kkey', viewEl).filter((k) => k.offsetTop === focused.offsetTop);
      const i = row.indexOf(focused) + (e.key === 'ArrowRight' ? 1 : -1);
      if (row[i]) setFocus(row[i]);
      return true;
    }
    if (focused && focused.classList.contains('azwheel')) {
      if (e.key === 'ArrowUp') { azStep(-1); return true; }
      if (e.key === 'ArrowDown') { azStep(1); return true; }
      if (e.key === 'ArrowLeft') { activate(focused); return true; }
      if (e.key === 'ArrowRight') return true;
    }
    if (e.key === 'ArrowRight' && inBody && focused.closest('#lib') && $('.azwheel', viewEl)) {
      const was = focused;
      move('r');
      if (focused === was || focused.classList.contains('azwheel')) {
        const it = list().find((x) => 'i-' + x.ratingKey === was.dataset.key);
        if (it) azTurn(AZ.indexOf(azLetter(it)));
        setFocus($('.azwheel', viewEl));
      }
      return true;
    }
    /* Left past the first title in a row goes to the toolbar, not to the "‹ Home" button */
    if (e.key === 'ArrowLeft' && inBody && focused.closest('#lib')) {
      const was = focused;
      move('l');
      if (focused === was || !focused.closest('#lib')) toTools();
      return true;
    }
    if (!st.searching || (document.activeElement && document.activeElement.tagName === 'INPUT')) return false;
    if (e.key && e.key.length === 1 && /[\p{L}\p{N} ]/u.test(e.key)) { typeQ(st.q + e.key.toLowerCase()); return true; }
    if (e.key === 'Backspace' && st.q) { typeQ(st.q.slice(0, -1)); return true; }
    return false;
  };
  function drawAll(focusKey) {
    const v = st.view;
    const views = [['box', t('boxArt')], ['boxl', t('boxArtLarge')], ['list', t('list')], ['detailed', t('detailed')], ['fanart', t('fanart')]];
    const nf = activeFilters().length;
    const viewName = (views.find((o) => o[0] === v) || views[0])[1];
    render('<div class="screen">' +
      '<div class="top libtop"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-nav-r="search" data-act="' + A(back) + '">' + ICON.back + esc(crumb) + '</button><h1>' + esc(title) + '</h1></div>' +
      '<span class="count" id="libcount"></span>' +
      '<div class="ltools" data-nav-l="crumb">' +
      '<button type="button" class="tbtn icon f" data-key="search" aria-label="' + esc(t('search')) + '" data-act="' + A(toggleSearch) + '">' + ICON.search + '</button>' +
      '<button type="button" class="tbtn f" data-key="filter" data-act="' + A(openFilter) + '">' + ICON.filter + esc(t('filter')) + (nf ? '<span class="count-badge">' + nf + '</span>' : '') + '</button>' +
      '<button type="button" class="tbtn f" data-key="sort" data-act="' + A(openSort) + '">' + esc(sortLabel()) + '</button>' +
      '<button type="button" class="tbtn f" data-key="view" data-act="' + A(pickView) + '">' + (v === 'list' || v === 'detailed' ? ICON.lines : ICON.grid) + esc(viewName) + '</button>' +
      (!coll && sec.type !== 'all' ? '<button type="button" class="tbtn f" data-key="colls" data-act="' + A(() => go(viewCollections, [sec])) + '">' + ICON.stack + esc(t('collections')) + '</button>' : '') +
      '</div>' + clockHTML(false, 'margin-left: 24px') + '</div>' +
      '<div class="subbar">' +
      (st.searching ? searchPanelHTML() : '') +
      activeFilters().map((f) => '<button type="button" class="chip f" data-key="chip-' + esc(f[0]) + '" data-act="' + A(() => { if (f[0] === 'watch') st.fl.watch = 'all'; if (f[0] === 'res') st.fl.res = 'any'; if (f[0].indexOf('genre:') === 0) st.fl.genres = st.fl.genres.filter((g) => 'genre:' + g !== f[0]); drawAll('filter'); }) + '">' + esc(f[1]) + ICON.x + '</button>').join('') +
      (activeFilters().length > 1 ? '<button type="button" class="chip f chipclear" data-key="chip-clear" data-act="' + A(() => { clearFilters(); drawAll('filter'); }) + '">' + esc(t('fClear')) + ICON.x + '</button>' : '') +
      '</div>' +
      '<div class="libbody" id="lib"></div></div>');
    function pickView() {
      gradSheet(openModal(sheetHeader(t('view'), '') + '<div class="optlist">' + views.map((o) => optionRow('pv-' + o[0], o[1], [], v === o[0], A(() => { st.view = o[0]; store.set('libView.' + sec.key, o[0]); closeModal(true); drawAll('view'); }))).join('') + '</div>', 'pv-' + v));
    }
    const q = $('#q');
    if (q) {
      let lastLen = q.value.length, doneT = null;
      /* The TV's own keyboard pops up while the real text box is focused. Voice results arrive as a whole
         phrase at once, so when several letters land in one go (or the keyboard's Done/Cancel is pressed)
         the box is closed again and the keyboard goes away by itself. */
      const finishInput = () => {
        clearTimeout(doneT);
        if (q.hidden) return;
        q.blur(); q.hidden = true; q.classList.remove('f', 'focus');
        const sh = $('#qshow'); if (sh) { sh.hidden = false; sh.textContent = st.q; }
        const first = $('#lib .f');
        setFocus(first || $('.kkey.mic') || $('.kkey'), true);
      };
      q.addEventListener('input', () => {
        const jump = q.value.length - lastLen;
        lastLen = q.value.length;
        st.q = q.value; const sh = $('#qshow'); if (sh) sh.textContent = q.value; sugRefresh(); drawBody();
        /* typing happens on the app's own keyboard, so anything arriving here is voice: close the TV's
           keyboard (and its listening) as soon as the words stop coming */
        clearTimeout(doneT);
        doneT = setTimeout(finishInput, jump > 1 ? 350 : 900);
      });
      q.addEventListener('keydown', (e) => {
        /* Samsung keyboard: 65376 = Done, 65385 = Cancel */
        if (e.keyCode === 65376 || e.keyCode === 65385) { e.preventDefault(); e.stopPropagation(); finishInput(); }
      });
      q.dataset.act = A(finishInput);
    }
    drawBody(focusKey);
  }
  /* Only the first screens of titles are built; more are added as you scroll down (a big library would
     otherwise take seconds on an older TV, and every move of the remote would have to look at all of them). */
  const CHUNK = { box: 60, boxl: 42, fanart: 24, list: 40, detailed: 40 };
  function drawBody(focusKey) {
    const v = st.view;
    const l = list();
    $('#libcount').textContent = (l.length === items.length ? '' : t('showingOf', { n: l.length, m: items.length }) + ' · ') + (sec.type === 'all' ? t('nTitles', { n: items.length }) : isShow ? t('nShows', { n: items.length }) : t('nMovies', { n: items.length }));
    const lib = $('#lib');
    st.more = null; st.upTo = null;
    if (!l.length) { lib.innerHTML = '<div class="empty">' + esc(items.length ? t('noMatches') : t('emptyLib')) + '</div>'; finishFocus(focusKey); return; }
    const key = (it) => 'i-' + it.ratingKey;
    let one, wrap, inner;
    if (v === 'list') {
      /* List: one big line per title; the selected one opens up with its poster and summary underneath. */
      one = (it) => '<div class="lrow f" data-key="' + key(it) + '" data-act="' + A(() => open(it)) + '" data-ctx="' + A(() => itemMenu(it)) + '" data-onfocus="' + A((el) => listOpen(el, it)) + '">' +
        '<div class="lmain"><span class="tt">' + esc(it.title) + '</span><span class="ly">' + esc(it.year || '') + '</span>' +
        '<span class="lg">' + esc((it.Genre && it.Genre[0] && it.Genre[0].tag) || '') + '</span>' +
        '<span class="ld">' + esc(isShow || it.type === 'show' ? seasonsText(it.childCount) : durText(it.duration)) + '</span>' +
        '<span class="rt">' + ((it.audienceRating || it.rating) ? ICON.star + esc(Number(it.audienceRating || it.rating).toFixed(1)) : '') + '</span>' +
        '<span class="tags">' + tagsHTML(mediaTags(it).slice(0, 3)) + '</span></div><div class="lx"></div></div>';
      wrap = (h) => '<div class="scroll hide-scroll"><div class="llist">' + h + '</div></div>'; inner = '.llist';
    } else if (v === 'detailed') {
      one = (it) => '<div class="dlrow big f" data-key="' + key(it) + '" data-act="' + A(() => open(it)) + '" data-ctx="' + A(() => itemMenu(it)) + '" data-onfocus="' + A(() => detailPanel(it)) + '">' +
          '<span class="dtx"><span class="dt">' + esc(it.title) + '</span><span class="dsub">' + esc([it.year, isShow || it.type === 'show' ? seasonsText(it.childCount) : durText(it.duration)].filter(Boolean).join(' · ')) + '</span></span>' +
          '<span class="tags">' + tagsHTML(mediaTags(it).slice(0, 2)) + '</span></div>';
      wrap = (h) => '<div class="dl"><div class="dllist scroll hide-scroll">' + h + '</div><article class="dp" id="dp"></article></div>'; inner = '.dllist';
    } else if (v === 'fanart') {
      one = (it) => {
        const art = imgURL(it.art || it.thumb, 720, 405);
        return '<div class="card wide f" data-key="' + key(it) + '" data-act="' + A(() => open(it)) + '" data-ctx="' + A(() => itemMenu(it)) + '">' +
          '<div class="fimg">' + (art ? '<img class="img" loading="lazy" src="' + esc(art) + '" alt="">' : '<div class="img"></div>') +
          (!it.virtual && (it.type === 'movie' || it.type === 'show') ? '<div class="flogo" data-logo-lazy="' + esc(it.ratingKey) + '"></div>' : '') + '</div>' +
          '<div class="wrow"><span class="t">' + esc(it.title) + '</span><span class="tags">' + tagsHTML(mediaTags(it).slice(0, 2)) + '</span></div>' +
          '<div class="s">' + esc(itemSub(it)) + '</div></div>';
      };
      wrap = (h) => '<div class="scroll hide-scroll"><div class="grid3">' + h + '</div></div>'; inner = '.grid3';
    } else {
      one = (it) => cardHTML(it, key(it), A(() => open(it)), { tags: mediaTags(it).slice(0, 2), sub: it.type === 'collection' ? (it.childCount || '') + '' : null });
      wrap = (h) => '<div class="scroll hide-scroll"><div class="grid10' + (v === 'boxl' ? ' large' : '') + '">' + h + '</div></div>'; inner = '.grid10';
    }
    const chunk = CHUNK[v] || 60;
    let shown = Math.min(l.length, chunk);
    /* coming back to a title further down: build down to it */
    const fk = focusKey || (current && current.focusKey);
    if (fk && /^i-/.test(fk)) { const i = l.findIndex((x) => key(x) === fk); if (i >= shown) shown = Math.min(l.length, i + 1 + chunk); }
    lib.innerHTML = wrap(l.slice(0, shown).map(one).join(''));
    const box = $(inner, lib), sc = $('.scroll', lib) || box;
    st.more = (n) => {
      if (shown >= l.length || !document.contains(box)) return false;
      const add = l.slice(shown, shown + (n || chunk));
      shown += add.length;
      box.insertAdjacentHTML('beforeend', add.map(one).join(''));
      return true;
    };
    st.upTo = (idx) => { if (idx >= shown) st.more(idx - shown + 1 + chunk); };
    sc._more = () => st.more(chunk);
    sc.addEventListener('scroll', () => { if (sc.scrollTop + sc.clientHeight > sc.scrollHeight - 1800) st.more(chunk); }, { passive: true });
    if (v === 'detailed') {
      /* Show the first title in the panel straight away so the view never opens empty. */
      detailPanel(l[0]);
      azRail(l);
      if (!focusKey && (!focused || !document.contains(focused))) { const first = $('.dlrow', lib); if (first) { setFocus(first, true); return; } }
    }
    azRail(l);
    finishFocus(focusKey);
  }
  /* sorted by title: an A–Z rail on the right. Moving over a letter scrolls the titles there; OK or Left jumps in. */
  const azLetter = (it) => { const c = fold(it.titleSort || it.title || '').trim().charAt(0); return /[a-z]/.test(c) ? c : '#'; };
  function azTarget(letter) {
    const l = list();
    const order = '#abcdefghijklmnopqrstuvwxyz';
    let it = l.find((x) => azLetter(x) === letter);
    if (!it) {
      /* nothing on that letter: the next one that has titles */
      const want = order.indexOf(letter);
      it = (st.sort.dir === 'desc' ? l.slice().reverse() : l).find((x) => order.indexOf(azLetter(x)) >= want) || l[l.length - 1];
    }
    if (it && st.upTo) st.upTo(l.indexOf(it));
    return it ? $('[data-key="i-' + it.ratingKey + '"]', viewEl) : null;
  }
  /* the A–Z wheel: one control; Up/Down turn it (it wraps around Z → # → A), the letter in the middle is the chosen one */
  const AZ = '#abcdefghijklmnopqrstuvwxyz'.split('');
  let azIdx = 0, azHave = new Set();
  function azRail(l) {
    const lib = $('#lib');
    if (!lib) return;
    const old = $('.azrail', lib); if (old) old.remove();
    const on = st.sort.id === 'title' && l.length > 24;
    lib.classList.toggle('hasaz', on);
    if (!on) return;
    azHave = new Set(l.map(azLetter));
    lib.insertAdjacentHTML('beforeend', '<div class="azrail"><button type="button" class="azwheel f" data-key="az" aria-label="A–Z" data-act="' + A(() => { const tg = azTarget(AZ[azIdx]); if (tg) setFocus(tg); }) + '">' +
      AZ.map((c, i) => '<span class="azl' + (azHave.has(c) ? '' : ' none') + '" data-i="' + i + '">' + (c === '#' ? '#' : c.toUpperCase()) + '</span>').join('') + '</button></div>');
    azTurn(azIdx, true);
  }
  function azTurn(idx, instant) {
    azIdx = (idx + AZ.length) % AZ.length;
    const wheel = $('.azwheel', viewEl);
    if (!wheel) return;
    const half = Math.floor(AZ.length / 2);
    $$('.azl', wheel).forEach((el) => {
      const i = +el.dataset.i;
      let off = i - azIdx;
      if (off > half) off -= AZ.length;
      if (off < -half) off += AZ.length;
      const prev = el.dataset.off == null ? off : +el.dataset.off;
      el.dataset.off = off;
      const d = Math.abs(off);
      /* a letter that wraps from one end to the other jumps instead of sliding across */
      el.classList.toggle('jump', !!instant || Math.abs(off - prev) > 1);
      el.className = el.className.replace(/ ?d\d+/g, '') + ' d' + Math.min(d, 8);
      const y = off === 0 ? 0 : Math.sign(off) * (48 + (d - 1) * 40);
      el.style.transform = 'translateY(' + y + 'px)';
    });
  }
  function azStep(dir) {
    azTurn(azIdx + dir);
    const tg = azTarget(AZ[azIdx]);
    if (tg) scrollToCenter(tg);
  }
  function finishFocus(focusKey) {
    if (focusKey) { initFocus(focusKey); return; }
    if (!focused || !document.contains(focused)) {
      const first = !current.focusKey && !st.searching && $('#lib .f');
      if (first) setFocus(first, true); else initFocus(st.searching && !current.focusKey ? 'k-a' : null);
    }
  }
  function listOpen(el, it) {
    $$('.lrow .lx', viewEl).forEach((x) => { if (x.parentNode !== el) x.innerHTML = ''; });
    const x = $('.lx', el);
    if (!x || x.innerHTML) return;
    const th = imgURL(it.thumb, 240, 360);
    x.innerHTML = (th ? '<img class="lp" src="' + esc(th) + '" alt="">' : '<div class="lp"></div>') +
      '<div class="lxt"><div class="ratings small">' + ratingsHTML(it) + '</div>' + (it.summary ? '<p>' + esc(it.summary) + '</p>' : '') + '</div>' +
      '<div class="lxc credits" data-rk="' + esc(it.ratingKey) + '"></div>';
    fillCredits($('.credits', x), it);
  }
  function detailPanel(it) {
    const dp = $('#dp');
    if (!dp) return;
    const art = imgURL(it.art, 1200, 675);
    const meta = [it.year, (it.Genre || []).slice(0, 2).map((g) => g.tag).join(', '), isShow || it.type === 'show' ? seasonsText(it.childCount) : durText(it.duration), it.contentRating].filter(Boolean);
    dp.innerHTML = '<div class="dpart">' + (art ? '<img src="' + esc(art) + '" alt="">' : '') + '</div>' +
      '<div class="dpin"><h2>' + esc(it.title) + '</h2><div class="dmeta small">' + meta.map((x) => '<span>' + esc(x) + '</span>').join('<span aria-hidden="true">·</span>') + '</div>' +
      '<div class="ratings small">' + ratingsHTML(it) + '<div class="tags">' + tagsHTML(mediaTags(it)) + '</div></div>' +
      (it.summary ? '<p>' + esc(it.summary) + '</p>' : '') + '<div class="dpc credits" data-rk="' + esc(it.ratingKey) + '"></div></div>';
    fillCredits($('.credits', dp), it);
  }
  /* Voice search: the browser's speech recognition here; on the TV this becomes the Samsung voice input. */
  function voice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast(t('voiceUnavailable'), 6000); return; }
    const rec = new SR();
    rec.lang = lang().locale;
    rec.interimResults = true;
    const q = $('#q');
    const mic = $('[data-key="mic"]', viewEl);
    if (mic) mic.classList.add('listening');
    if (q) q.placeholder = t('listening');
    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join('');
      typeQ(text);
    };
    rec.onerror = (e) => { toast(e.error === 'not-allowed' ? t('micBlocked') : t('voiceUnavailable'), 6000); };
    rec.onend = () => { if (mic && document.contains(mic)) mic.classList.remove('listening'); if (q && document.contains(q)) q.placeholder = t('searchIn', { s: title }); };
    try { rec.start(); } catch (e) { toast(t('voiceUnavailable'), 6000); }
  }
  function toggleSearch() {
    st.searching = !st.searching;
    if (!st.searching) st.q = '';
    drawAll(st.searching ? 'k-a' : 'search');
  }
  /* Search like the YouTube TV app: an on-screen keyboard types into the search line. The microphone key
     opens the TV's own text field, where the remote's voice button can be used to dictate. */
  function searchPanelHTML() {
    const keys = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('');
    const key = (k, label, cls, fn) => '<button type="button" class="kkey f' + (cls ? ' ' + cls : '') + '" data-key="k-' + k + '" data-act="' + A(fn) + '">' + label + '</button>';
    return '<div class="spanel"><div class="sline"><span class="sicon">' + ICON.search + '</span><span id="qshow" class="' + (st.q ? '' : 'ph') + '">' + esc(st.q || t('searchIn', { s: title })) + '</span>' +
      '<input class="input" id="q" type="text" spellcheck="false" autocomplete="off" value="' + esc(st.q) + '" hidden></div>' +
      '<div class="ssug" id="ssug">' + sugHTML() + '</div>' +
      '<div class="kgrid">' + keys.map((k) => key(k, k.toUpperCase(), '', () => typeQ(st.q + k))).join('') +
      key('space', esc(t('kSpace')), 'wide', () => typeQ(st.q + ' ')) +
      key('del', '⌫', 'wide', () => typeQ(st.q.slice(0, -1))) +
      key('clear', esc(t('kClear')), 'wide', () => typeQ('')) +
      key('mic', ICON.mic + '<span>' + esc(t('voiceSearch')) + '</span>', 'wide mic', voiceOrType) + '</div></div>';
  }
  /* words from the titles that start with what's typed so far ("mov" → movie, move…); OK puts the word in */
  function sugHTML() {
    const m = /(\S+)$/.exec(st.q || '');
    if (!m) return '';
    const p = fold(m[1]);
    const hits = wordList().filter((w) => w[0].length > p.length && w[0].indexOf(p) === 0).slice(0, 8);
    return hits.map((w, i) => '<button type="button" class="chip sugchip f" data-key="sg-' + i + '" data-act="' + A(() => {
      typeQ(st.q.slice(0, st.q.length - m[1].length) + w[0] + ' ');
      const first = $('#lib .f'); setFocus(first || $('[data-key="k-a"]', viewEl), true);
    }) + '"><span><b>' + esc(w[0].charAt(0).toUpperCase() + w[0].slice(1, p.length)) + '</b>' + esc(w[0].slice(p.length)) + '</span></button>').join('');
  }
  function sugRefresh() {
    const sg = $('#ssug');
    if (!sg) return;
    const had = focused && sg.contains(focused);
    sg.innerHTML = sugHTML();
    if (had) setFocus($('.f', sg) || $('[data-key="k-a"]', viewEl), true);
  }
  function typeQ(v) {
    st.q = v;
    sugRefresh();
    const sh = $('#qshow');
    if (sh) { sh.textContent = v || t('searchIn', { s: title }); sh.className = v ? '' : 'ph'; }
    const q = $('#q');
    if (q && q.value !== v) q.value = v;
    drawBody();
  }
  function voiceOrType() {
    if (!window.IS_TV && (window.SpeechRecognition || window.webkitSpeechRecognition)) return voice();
    const q = $('#q');
    if (!q) return;
    q.hidden = false;
    $('#qshow').hidden = true;
    q.classList.add('f');
    q.dataset.key = 'q';
    setFocus(q, true);
    /* nothing said within 12 seconds: close the TV's keyboard again */
    clearTimeout(st.voiceT);
    st.voiceT = setTimeout(() => { if (!q.hidden) activate(q); }, 12000);
  }
  function clearFilters() { st.fl.watch = 'all'; st.fl.res = 'any'; st.fl.genres = []; st.fl.gAll = false; }
  function openFilter() {
    const draw = (prefer) => openModal(sheetHeader(t('filter'), title) +
      '<span class="label">' + esc(t('fShow')) + '</span><div class="chips">' + WATCH_OPTS.map((w) => chipHTML('fw-' + w[0], t(w[1]), st.fl.watch === w[0], () => { st.fl.watch = w[0]; draw('fw-' + w[0]); })).join('') + '</div>' +
      '<span class="label">' + esc(t('quality')) + '</span><div class="chips">' + RES_OPTS.map((r) => chipHTML('fr-' + r[0], r[0] === 'any' ? t(r[1]) : r[1], st.fl.res === r[0], () => { st.fl.res = r[0]; draw('fr-' + r[0]); })).join('') + '</div>' +
      (genres.length ? '<span class="label">' + esc(t('genre')) + (st.fl.genres.length ? ' · ' + esc(t('fGenresN', { n: st.fl.genres.length })) : '') + '</span><div class="chips">' + chipHTML('fg-', t('fAny'), !st.fl.genres.length, () => { st.fl.genres = []; draw('fg-'); }) +
        genres.map((g, i) => chipHTML('fg-' + i, g, st.fl.genres.includes(g), () => { st.fl.genres = st.fl.genres.includes(g) ? st.fl.genres.filter((x) => x !== g) : st.fl.genres.concat([g]); draw('fg-' + i); })).join('') + '</div>' +
        /* several genres: films that have any one of them (the default), or all of them */
        '<div class="chips">' + chipHTML('fga-any', t('fGenresAny'), !st.fl.gAll, () => { st.fl.gAll = false; draw('fga-any'); }) + chipHTML('fga-all', t('fGenresAll'), !!st.fl.gAll, () => { st.fl.gAll = true; draw('fga-all'); }) + '</div>' : '') +
      '<div class="actions fbtns"><button type="button" class="btn primary f" data-key="fdone" data-act="' + A(() => { closeModal(true); drawAll('filter'); }) + '">' + esc(t('showResults', { n: list().length })) + '</button>' +
      (activeFilters().length ? '<button type="button" class="btn f" data-key="fclear" data-act="' + A(() => { clearFilters(); draw('fw-all'); }) + '">' + ICON.x + esc(t('fClear')) + '</button>' : '') + '</div>', prefer);
    draw('fw-' + st.fl.watch);
  }
  /* Sorting applies as soon as an option is chosen; the list updates behind the panel. */
  function openSort() {
    const apply = () => {
      store.set(sortKey, st.sort);
      drawBody();
      const b = $('[data-key="sort"]', viewEl);
      if (b) b.innerHTML = ICON.sort + esc(sortLabel());
    };
    const draw = (prefer) => gradSheet(openModal(sheetHeader(t('sort'), title) +
      '<div class="optlist">' + SORTS.map((s) => optionRow('so-' + s.id, t(s.label), [], s.id === st.sort.id, A(() => { st.sort = { id: s.id, dir: s.id === st.sort.id ? st.sort.dir : (s.id === 'title' ? 'asc' : 'desc') }; apply(); draw('so-' + s.id); }))).join('') + '</div>' +
      '<span class="label">' + esc(t('direction')) + '</span>' +
      '<button type="button" class="btn f" data-key="dir" data-act="' + A(() => { st.sort.dir = st.sort.dir === 'asc' ? 'desc' : 'asc'; apply(); draw('dir'); }) + '">' +
      esc(st.sort.dir === 'asc' ? t('ascending') + ' ↑' : t('descending') + ' ↓') + '</button>', prefer));
    draw('so-' + st.sort.id);
  }
  drawAll();
}
function chipHTML(key, label, on, fn) {
  return '<button type="button" class="chip f' + (on ? ' on' : '') + '" data-key="' + esc(key) + '" data-act="' + A(fn) + '">' + (on ? ICON.check : '') + esc(label) + '</button>';
}
async function viewCollections(sec) {
  render('<div class="screen"><div class="top"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(back) + '">' + ICON.back + esc(sec.title) + '</button><h1>' + esc(t('collections')) + '</h1></div>' + clockHTML() + '</div><div class="empty">' + esc(t('loading')) + '</div></div>');
  const res = await api('/library/sections/' + sec.key + '/collections', { 'X-Plex-Container-Start': 0, 'X-Plex-Container-Size': 2000 });
  const cols = res.Metadata || [];
  render('<div class="screen"><div class="top"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(back) + '">' + ICON.back + esc(sec.title) + '</button><h1>' + esc(t('collections')) + '</h1></div>' +
    '<span class="count">' + esc(t('nCollections', { n: cols.length })) + '</span>' + '<div style="margin-left: auto"></div>' + clockHTML(false, 'margin-left: 28px') + '</div>' +
    '<div class="scroll hide-scroll">' + (cols.length ? '<div class="grid10">' + cols.map((c) => cardHTML(c, 'c-' + c.ratingKey, A(() => go(viewLibrary, [sec, c])), { sub: t('nTitles', { n: c.childCount || 0 }), ctx: A(() => collMenu(c, sec)) })).join('') + '</div>' : '<div class="empty">' + esc(t('noCollections')) + '</div>') + '</div></div>');
  initFocus();
}

/* ---------- details ---------- */
/* Every rating source the server has for the title (IMDb, Rotten Tomatoes critics and audience, TMDB, TVDB),
   instead of the single one the library agent happens to pick. */
function ratingsHTML(m) {
  const out = [];
  const seen = new Set();
  const add = (label, val) => { if (val != null && val !== '' && !seen.has(label)) { seen.add(label); out.push([label, val]); } };
  const source = (img) => (/imdb/.test(img) ? 'IMDB' : /rottentomatoes/.test(img) ? 'RT' : /themoviedb|tmdb/.test(img) ? 'TMDB' : /tvdb/.test(img) ? 'TVDB' : '');
  const fmt = (val, src) => (src === 'RT' ? Math.round(Number(val) * 10) + '%' : Number(val).toFixed(1));
  (m.Rating || []).forEach((r) => {
    const src = source(r.image || '');
    const label = src === 'RT' || !src ? (r.type === 'critic' ? t('critics') : t('audienceL')) : src;
    add(label, fmt(r.value, src));
  });
  if (m.audienceRating != null) { const s = source(m.audienceRatingImage || ''); add(s && s !== 'RT' ? s : t('audienceL'), fmt(m.audienceRating, s)); }
  if (m.rating != null) { const s = source(m.ratingImage || ''); add(s && s !== 'RT' ? s : t('critics'), fmt(m.rating, s)); }
  return out.map((p) => '<div class="r"><span>' + esc(p[0]) + '</span><b>' + esc(p[1]) + '</b></div>').join('');
}
/* Full-screen cast and crew page, opened on top of the current screen. */
function castSheet(roles, title, ctx, beforeGo) {
  openModal('<div class="fullhead"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(() => closeModal()) + '">' + ICON.back + esc(title) + '</button><h1>' + esc(t('allCast')) + '</h1></div>' + clockHTML() + '</div>' +
    '<div class="castgrid">' + roles.map((p, i) =>
      '<div class="face f" data-key="cp-' + i + '" data-act="' + A(() => { closeModal(true); if (beforeGo) beforeGo(i); go(viewPerson, [p.tag, p.thumb, Object.assign({}, ctx || {}, { kind: p.k }), title]); }) + '">' +
      (p.thumb ? '<img class="img" loading="lazy" src="' + esc(imgURL(p.thumb, 400, 400)) + '" alt="">' : '<div class="img"></div>') +
      '<b>' + esc(p.tag) + '</b><span>' + esc(p.role || p.kind || '') + '</span></div>').join('') + '</div>', null, true);
  /* Back from the cast: the page's Play button, not the "All cast" button */
  const seq = viewSeq, el = $('.modal', viewEl);
  if (el) el._onclose = () => setTimeout(() => {
    if (seq !== viewSeq || modalOpen()) return;
    const p = $('#pp', viewEl) || $('[data-default]', viewEl);
    if (p) setFocus(p, true);
  }, 0);
  tickClock();
}
function crewOf(m) {
  return (m.Role || []).map((r) => ({ tag: r.tag, role: r.role, thumb: r.thumb }))
    .concat((m.Director || []).map((r) => ({ tag: r.tag, kind: t('director'), k: 'director', thumb: r.thumb })))
    .concat((m.Writer || []).map((r) => ({ tag: r.tag, kind: t('writer'), k: 'writer', thumb: r.thumb })))
    .concat((m.Producer || []).map((r) => ({ tag: r.tag, kind: t('producer'), k: 'producer', thumb: r.thumb })));
}
/* Which TMDB title a Plex item is, so the right person is found when names are shared. */
function personCtx(m) {
  if (m.type === 'episode') return { type: 'tv', id: 0, show: m.grandparentRatingKey };
  return { type: m.type === 'show' ? 'tv' : 'movie', id: tmdbIdOf(m) };
}
/* ---------- subtitles picker (details page and player) ---------- */
/* Your five languages are grouped at the top, each with its own "Download" row;
   everything else on the file is listed below them. Downloads use the Plex server's
   own subtitle search (OpenSubtitles). */
function prefLangOrder() {
  const first = S.subLang !== 'app' ? S.subLang : S.lang;
  return [first].concat(LANGS.map((l) => l.code).filter((c) => c !== first));
}
function streamLang(s) {
  const code = String(s.languageCode || s.languageTag || '').toLowerCase();
  const l = LANGS.find((x) => x.plex.includes(code) || (code.length === 2 && x.code === code));
  if (l) return l.code;
  /* no language code on the stream: go by its name, in English or in the language itself */
  const nm = String(s.language || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const names = { en: ['english', 'engelska', 'anglictina'], sv: ['swedish', 'svenska', 'svedstina'], cs: ['czech', 'cestina', 'tjeckiska'], uk: ['ukrainian', 'украінська', 'украiнська', 'ukrainska'], el: ['greek', 'ελληνικα', 'grekiska'] };
  const hit = Object.keys(names).find((c) => names[c].includes(nm) || nm === LANGS.find((x) => x.code === c).name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  return hit || null;
}
/* The subtitle the app uses for a title: your own last choice for it, otherwise the first subtitle
   in your preferred subtitle language, otherwise whatever Plex has selected. */
function pickedSub(ratingKey, subs) {
  const saved = store.get('sub.' + ratingKey, null);
  if (saved === 0 || (saved && subs.some((s) => s.id === saved))) return saved;
  const pref = prefLangOrder()[0];
  const mine = subs.filter((s) => streamLang(s) === pref);
  const best = mine.find((s) => !s.forced && !s.hearingImpaired) || mine[0];
  return best ? best.id : 0;
}
/* Name of a subtitle in its own language ("Svenska", "English"), as in the language list. */
function subLangName(s) {
  const c = streamLang(s);
  const l = c && LANGS.find((x) => x.code === c);
  return l ? l.name : (s.language || s.displayTitle || t('subtitles'));
}
/* What the Subtitles button says: the chosen language, or just "Subtitles" when none is chosen
   (for example when the file only has subtitles in a language that is not your preferred one). */
function subButtonText(ratingKey, subs) {
  const cur = subs.find((s) => s.id === pickedSub(ratingKey, subs));
  return cur ? subLangName(cur) : t('subtitles');
}
/* No subtitle in your preferred language on the file and nothing chosen: the button goes straight
   to downloading one in your preferred language, with everything else below the results. */
function subNeedsGuide(ratingKey, subs) {
  const pref = prefLangOrder()[0];
  return pickedSub(ratingKey, subs) === 0 && store.get('sub.' + ratingKey, null) !== 0 && !subs.some((s) => streamLang(s) === pref);
}
/* Layout: Off · subtitles on the file in your five languages · Download · subtitles in other languages. */
function openSubPicker(o) {
  const order = prefLangOrder();
  const cur = pickedSub(o.ratingKey, o.subs);
  const rank = (s) => order.indexOf(streamLang(s));
  const choose = async (id, downloaded) => {
    store.set('sub.' + o.ratingKey, id);
    /* Subtitle files the app draws itself are not selected on the server, so the server's stream stays
       untouched; others (shown by the server) are selected there as usual. */
    const chosen = o.subs.find((x) => x.id === id);
    const ownDraw = (chosen && chosen.ext) || (S.subDraw && chosen && chosen.key && /^(srt|subrip|vtt|webvtt|ass|ssa)$/i.test(chosen.codec || ''));
    try { await fetch(pmsURL('/library/parts/' + o.part.id, { subtitleStreamID: ownDraw ? 0 : id, allParts: 1 }), { method: 'PUT' }); } catch (e) { /* ignore */ }
    o.subs.forEach((s) => { s.selected = s.id === id; });
    closeModal(true);
    o.onChosen(id, !!downloaded);
  };
  const row = (s) => { const r = subRow(s); return optionRow('sp-' + s.id, r.name, r.tags.concat(o.timing && o.timing.autoIds.has(s.id) ? [t('syncAutoTag')] : []), s.id === cur, A(() => choose(s.id)), r.sub); };
  const mine = o.subs.filter((s) => rank(s) >= 0).sort((a, b) => rank(a) - rank(b));
  const others = o.subs.filter((s) => rank(s) < 0);
  let html = sheetHeader(t('subtitles'), '') + '<div class="optlist">' + optionRow('sp-0', t('off'), [], cur === 0, A(() => choose(0))) + '</div>';
  if (mine.length) html += '<span class="label">' + esc(t('yourLangs')) + '</span><div class="optlist">' + mine.map(row).join('') + '</div>';
  html += '<div class="optlist"><div class="subrow dlrow-sub f" data-key="dl" data-act="' + A(pickDownloadLang) + '"><span class="chk">' + ICON.download + '</span><span class="lang">' + esc(t('downloadSubs')) + '<small>' + esc(t('downloadSubsNote')) + '</small></span></div></div>';
  if (others.length) html += '<span class="label">' + esc(t('otherLangs')) + '</span><div class="optlist">' + others.map(row).join('') + '</div>';
  /* in the player: the timing of the chosen subtitle */
  const tm = o.timing;
  if (tm && (tm.autoAvail || tm.hasSub)) {
    html += '<span class="label">' + esc(t('syncTiming')) + '</span><div class="optlist">' +
      (tm.autoAvail ? optionRow('sp-auto', t('autoSyncRow') + ': ' + t(tm.auto ? 'syncOn' : 'syncOff'), [], false, A(tm.onAuto), t('autoSyncNote')) : '') +
      (tm.canSync ? optionRow('sp-hand', t('syncHand') + (tm.offText ? ' · ' + tm.offText : ''), [], false, A(tm.hand), t('syncHandNote')) : '') +
      (tm.canSync && tm.refAvail ? optionRow('sp-ref', t('syncRef'), [], false, A(tm.ref), t('syncRefSub')) : '') +
      '</div>' + (tm.hasSub && !tm.canSync ? '<p class="sheettext small">' + esc(t('syncPicNote')) + '</p>' : '');
  }
  if (o.second) pickDownloadLang();
  else if (o.guided) searchOnline(order[0]); else openModal(html, 'sp-' + cur);

  /* The rest of the choices, listed under the online results in guided mode. */
  function moreOptionsHTML() {
    return '<span class="label">' + esc(t('otherOptions')) + '</span><div class="optlist">' +
      optionRow('sp-0', t('off'), [], cur === 0, A(() => choose(0))) +
      mine.concat(others).map(row).join('') +
      '<div class="subrow dlrow-sub f" data-key="dl" data-act="' + A(pickDownloadLang) + '"><span class="chk">' + ICON.download + '</span><span class="lang">' + esc(t('downloadOther')) + '</span></div></div>';
  }

  function pickDownloadLang() {
    openModal(sheetHeader(t('downloadSubs'), '') + '<div class="optlist">' +
      order.map((code, i) => optionRow('dlang-' + code, LANGS.find((l) => l.code === code).name, i === 0 ? [t('preferred')] : [], i === 0, A(() => searchOnline(code)))).join('') + '</div>' +
      '<button type="button" class="btn f" data-key="spback" data-act="' + A(() => (o.second ? closeModal() : openSubPicker(Object.assign({}, o, { guided: false })))) + '">' + ICON.back + esc(t('back')) + '</button>', 'dlang-' + order[0]);
  }

  async function searchOnline(code) {
    const L = LANGS.find((l) => l.code === code);
    const guided = o.guided && code === order[0];
    const backBtn = guided ? moreOptionsHTML() : '<button type="button" class="btn f" data-key="spback" data-act="' + A(() => (o.second ? pickDownloadLang() : openSubPicker(Object.assign({}, o, { guided: false })))) + '">' + ICON.back + esc(t('back')) + '</button>';
    const backKey = guided ? 'dl' : 'spback';
    openModal(sheetHeader(t('searchOnline'), L.name) + '<div class="empty">' + esc(t('searching')) + '</div>' + (guided ? backBtn : ''), guided ? 'dl' : null);
    let res;
    try { res = (await api('/library/metadata/' + o.ratingKey + '/subtitles', { language: code, hearingImpaired: 0, forced: 0 })).Stream || []; } catch (e) { res = null; }
    if (res === null) {
      if (typeof osReady === 'function' && osReady()) return osDirect(code, null, backBtn, backKey);
      openModal(sheetHeader(t('searchOnline'), L.name) + '<p class="sheettext">' + esc(t('onlineFailed')) + '</p>' + backBtn, backKey); return;
    }
    if (!res.length) {
      openModal(sheetHeader(t('searchOnline'), L.name) + '<p class="sheettext"><b>' + esc(t('noSubsLang', { l: L.name })) + '</b></p>' +
        (code !== 'en' ? '<button type="button" class="btn primary f" data-key="tryen" data-act="' + A(() => searchOnline('en')) + '">' + esc(t('searchEnglish')) + '</button>' : '') + backBtn, code !== 'en' ? 'tryen' : backKey);
      return;
    }
    res.sort((a, b) => (b.score || 0) - (a.score || 0));
    const file = (o.part.file || '').split(/[\\/]/).pop().replace(/\.[^.]+$/, '').toLowerCase();
    openModal(sheetHeader(t('searchOnline'), L.name) + '<span class="label">' + esc(t('bestFirst')) + '</span><div class="optlist">' + res.map((r, i) => {
      const rel = r.title || r.displayTitle || L.name;
      const tags = [];
      if (file && rel.toLowerCase().replace(/\.[^.]+$/, '') === file) tags.push(t('matchesFile'));
      if (r.hearingImpaired) tags.push('HI/CC');
      sourceTags(rel).forEach((x) => tags.push(x));
      if (/2160p|4k/i.test(rel)) tags.push('4K'); else if (/1080p/i.test(rel)) tags.push('1080P'); else if (/720p/i.test(rel)) tags.push('720P');
      return '<div class="subrow f" data-key="or-' + i + '" data-act="' + A(() => download(r, code, backBtn, backKey)) + '"><span class="chk"></span><span class="lang">' + esc(rel) +
        (r.providerTitle ? '<small>' + esc(r.providerTitle) + '</small>' : '') + '</span><span class="tags">' + tagsHTML(tags, [t('matchesFile')]) + '</span></div>';
    }).join('') + '</div>' +
      (typeof osReady === 'function' && osReady() ? '<div class="optlist"><div class="subrow dlrow-sub f" data-key="osdirect" data-act="' + A(() => osDirect(code, null, backBtn, backKey)) + '"><span class="chk">' + ICON.download + '</span><span class="lang">' + esc(t('osDirect')) + '<small>' + esc(t('osDirectSub')) + '</small></span></div></div>' : '') +
      backBtn, 'or-0');
  }
  async function download(r, code, backBtn, backKey) {
    const before = new Set(o.subs.map((s) => s.id));
    toast(t('downloading'), 3000);
    try {
      await fetch(pmsURL('/library/metadata/' + o.ratingKey + '/subtitles', {
        key: r.key, codec: r.codec, language: r.languageCode || r.language,
        hearingImpaired: r.hearingImpaired ? 1 : 0, forced: r.forced ? 1 : 0, providerTitle: r.providerTitle
      }), { method: 'PUT' });
      let added = null;
      for (let i = 0; i < 12 && !added; i++) {
        await sleep(1500);
        const mm = ((await api('/library/metadata/' + o.ratingKey)).Metadata || [])[0];
        const p2 = mm && mm.Media && mm.Media[0] && mm.Media[0].Part && mm.Media[0].Part[0];
        const fresh = p2 ? (p2.Stream || []).filter((s) => s.streamType === 3) : [];
        added = fresh.find((s) => !before.has(s.id)) || null;
        if (added) { o.subs.length = 0; fresh.forEach((s) => o.subs.push(s)); }
      }
      if (added && o.second) { closeModal(true); o.onSecond(added); return; }
      if (added) return choose(added.id, true);
      /* Plex couldn't get it (its OpenSubtitles connection is down or used up): ask OpenSubtitles directly */
      if (typeof osReady === 'function' && osReady() && code) return osDirect(code, r, backBtn, backKey);
      toast(t('downloadSlow'), 6000);
      closeModal();
    } catch (e) {
      if (typeof osReady === 'function' && osReady() && code) return osDirect(code, r, backBtn, backKey);
      toast(t('onlineFailed'), 6000);
    }
  }
  /* Straight from OpenSubtitles with your own account. With a release picked in Plex's list, the same
     release is taken right away if OpenSubtitles has it; otherwise its own list is shown, best first. */
  async function osDirect(code, wanted, backBtn, backKey) {
    const L = LANGS.find((l) => l.code === code);
    openModal(sheetHeader(t('osDirect'), L.name) + '<div class="empty">' + esc(t('osTrying')) + '</div>', null);
    let hits;
    try { hits = await osSearch(o.ratingKey, code); } catch (e) {
      openModal(sheetHeader(t('osDirect'), L.name) + '<p class="sheettext">' + esc(t('osFail', { e: e.message || e })) + '</p>' + (backBtn || ''), backKey); return;
    }
    if (!hits.length) { openModal(sheetHeader(t('osDirect'), L.name) + '<p class="sheettext"><b>' + esc(t('noSubsLang', { l: L.name })) + '</b></p>' + (backBtn || ''), backKey); return; }
    const norm = (x) => String(x || '').toLowerCase().replace(/\.[a-z0-9]{2,4}$/, '').replace(/[^a-z0-9]+/g, '');
    const same = wanted && hits.find((h) => norm(h.release) === norm(wanted.title || wanted.displayTitle));
    const take = async (h) => {
      toast(t('downloading'), 3000);
      try {
        const res = await osDownload(o.ratingKey, h);
        o.subs.push(res.stream);
        if (res.remaining != null) toast(t('osGot', { n: res.remaining }), 5000);
        choose(res.stream.id, false);
      } catch (e) { toast(t('osFail', { e: e.message || e }), 9000); }
    };
    if (same) return take(same);
    openModal(sheetHeader(t('osDirect'), L.name) + '<span class="label">' + esc(wanted ? t('osPlexFailed') : t('bestFirst')) + '</span><div class="optlist">' + hits.slice(0, 25).map((h, i) => {
      const tags = [];
      if (h.hi) tags.push('HI/CC');
      if (h.machine) tags.push('AI');
      sourceTags(h.release).forEach((x) => tags.push(x));
      return '<div class="subrow f" data-key="os-' + i + '" data-act="' + A(() => take(h)) + '"><span class="chk"></span><span class="lang">' + esc(h.release || L.name) +
        '<small>OpenSubtitles · ' + esc(t('osDownloads', { n: h.downloads })) + '</small></span><span class="tags">' + tagsHTML(tags) + '</span></div>';
    }).join('') + '</div>' + (backBtn || ''), 'os-0');
  }
}

/* ---------- TVmaze for one show (status, next episode, missing episodes) ---------- */
const tvmCache = new Map();
async function tvmFor(m) {
  const id = await tvmIdFor(m);
  if (!id || id === -1) return null;
  if (tvmCache.has(id)) return tvmCache.get(id);
  const r2 = await tvmGet('https://api.tvmaze.com/shows/' + id + '?embed[]=episodes&embed[]=nextepisode');
  if (!r2.ok) return null;
  const sh = await r2.json();
  tvmCache.set(id, sh);
  return sh;
}

/* ---------- filmography (TMDB) ---------- */
/* Everything a person has been in or made, movies and series together, newest first.
   Titles in your library are marked and open their own page; the rest are faded and show their summary. */
function tmdbLang() { return { en: 'en-US', sv: 'sv-SE', cs: 'cs-CZ', uk: 'uk-UA', el: 'el-GR' }[S.lang] || 'en-US'; }
async function tmdbGet(path, params) {
  const isBearer = S.tmdb.length > 60;
  const q = Object.assign({}, params || {});
  if (!isBearer) q.api_key = S.tmdb;
  const qs = Object.keys(q).filter((k) => q[k] != null).map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(q[k])).join('&');
  const r = await fetch('https://api.themoviedb.org/3' + path + (qs ? '?' + qs : ''), { headers: isBearer ? { Authorization: 'Bearer ' + S.tmdb, Accept: 'application/json' } : { Accept: 'application/json' } });
  if (!r.ok) throw new Error('TMDB ' + r.status);
  return r.json();
}
function tmdbIdOf(m) {
  const x = ((m && m.Guid) || []).map((g) => /^tmdb:\/\/(\d+)/.exec(g.id || '')).find(Boolean);
  return x ? +x[1] : 0;
}
/* The name on Plex is matched to a TMDB person; when several people share the name,
   the one who was in the title you came from wins. */
const personCache = new Map();
async function findPerson(name, ctx) {
  const ck = name + '|' + (ctx && ctx.type) + (ctx && ctx.id);
  if (personCache.has(ck)) return personCache.get(ck);
  const res = (await tmdbGet('/search/person', { query: name, include_adult: 'false' })).results || [];
  if (!res.length) return null;
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const same = res.filter((p) => norm(p.name) === norm(name));
  const pool = same.length ? same : res;
  let pick = null;
  if (ctx && ctx.id) {
    pick = pool.find((p) => (p.known_for || []).some((k) => k.id === ctx.id && (k.media_type || ctx.type) === ctx.type)) || null;
    if (!pick && pool.length > 1) {
      for (const p of pool.slice(0, 3)) {
        const cc = await tmdbGet('/person/' + p.id + '/combined_credits').catch(() => null);
        if (cc && (cc.cast || []).concat(cc.crew || []).some((k) => k.id === ctx.id && k.media_type === ctx.type)) { pick = p; break; }
      }
    }
  }
  pick = pick || pool[0];
  personCache.set(ck, pick.id);
  return pick.id;
}
const TALK_GENRES = [10767, 10763, 10764];
function isAppearance(c) {
  if (c.media_type === 'tv' && (c.genre_ids || []).some((g) => TALK_GENRES.includes(g))) return true;
  if (c.department === 'Crew' && /thanks/i.test(c.job || '')) return true;
  return /^(self|himself|herself|themselves|guest|archive footage|\(archive footage\)|narrator \(voice\)\s*-\s*self)/i.test(String(c.character || '').trim()) || /\b(himself|herself|themselves)\b/i.test(c.character || '');
}
function mergeCredits(cc) {
  const map = new Map();
  const add = (c, dept, role) => {
    if (c.media_type !== 'movie' && c.media_type !== 'tv') return;
    const k = c.media_type + ':' + c.id;
    let e = map.get(k);
    if (!e) {
      e = {
        key: k, type: c.media_type, id: c.id, title: c.title || c.name || '', date: c.release_date || c.first_air_date || '',
        poster: c.poster_path, overview: c.overview || '', vote: c.vote_average || 0, votes: c.vote_count || 0,
        roles: [], depts: new Set(), eps: 0, appearance: true
      };
      map.set(k, e);
    }
    e.depts.add(dept);
    if (role && !e.roles.includes(role)) e.roles.push(role);
    if (c.episode_count) e.eps = Math.max(e.eps, c.episode_count);
    if (!isAppearance(c)) e.appearance = false;
  };
  (cc.cast || []).forEach((c) => add(c, 'Acting', c.character || ''));
  (cc.crew || []).forEach((c) => add(c, c.department === 'Directing' || c.department === 'Writing' || c.department === 'Production' ? c.department : 'Crew', c.job || ''));
  return Array.from(map.values()).sort((a, b) => (!a.date ? -1 : !b.date ? 1 : b.date.localeCompare(a.date)));
}
/* A film or show that isn't in your library (from an actor's page): what it is and who is in it, from TMDB.
   Each person opens their own page, so you can keep going from actor to film to actor. */
async function viewTmdbTitle(type, id, from) {
  const seq = viewSeq;
  const top = '<div class="top"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(back) + '">' + ICON.back + esc(from || t('back')) + '</button></div>' + clockHTML() + '</div>';
  render('<div class="screen">' + top + '<div class="empty">' + esc(t('loading')) + '</div></div>');
  let d;
  try { d = await tmdbGet('/' + type + '/' + id, { language: tmdbLang(), append_to_response: type === 'tv' ? 'aggregate_credits' : 'credits' }); } catch (e) { d = null; }
  if (seq !== viewSeq) return;
  if (!d) { render('<div class="screen">' + top + '<div class="empty">' + esc(t('notFound')) + '</div></div>'); initFocus(); return; }
  if (!d.overview && S.lang !== 'en') { const en = await tmdbGet('/' + type + '/' + id, { language: 'en-US' }).catch(() => null); if (en) d.overview = en.overview; }
  if (seq !== viewSeq) return;
  const title = d.title || d.name || '';
  const date = d.release_date || d.first_air_date || '';
  const run = type === 'movie' ? (d.runtime ? durText(d.runtime * 60000) : '') : (d.number_of_seasons ? t('seasonsN', { n: d.number_of_seasons }) : '');
  const meta = [date.slice(0, 4), run, (d.genres || []).slice(0, 3).map((g) => g.name).join(', '), d.vote_count >= 20 ? '★ ' + Number(d.vote_average).toFixed(1) : ''].filter(Boolean).join(' · ');
  const cr = type === 'tv' ? (d.aggregate_credits || {}) : (d.credits || {});
  const cast = (cr.cast || []).slice(0, 24).map((c) => ({ id: c.id, name: c.name, img: c.profile_path, role: c.character || ((c.roles || [])[0] || {}).character || '' }));
  const crew = (cr.crew || []).filter((c) => c.job === 'Director' || (c.jobs || []).some((j) => j.job === 'Director') || c.job === 'Screenplay' || c.job === 'Writer' || c.job === 'Creator')
    .slice(0, 4).map((c) => ({ id: c.id, name: c.name, img: c.profile_path, role: c.job || t('director'), kind: /Writer|Screenplay/.test(c.job || '') ? 'writer' : 'director' }));
  const face = (c, i) => '<div class="face f" data-key="tc-' + i + '" data-act="' + A(() => go(viewPerson, [c.name, null, { type: type, id: id, pid: c.id, kind: c.kind }, title])) + '">' +
    (c.img ? '<img class="img" loading="lazy" src="https://image.tmdb.org/t/p/w185' + esc(c.img) + '" alt="">' : '<div class="img"></div>') +
    '<b>' + esc(c.name) + '</b><span>' + esc(c.role) + '</span></div>';
  const people = cast.concat(crew);
  render('<div class="screen">' + top + '<div class="scroll hide-scroll">' +
    '<div class="tmdbhead">' + (d.poster_path ? '<img src="https://image.tmdb.org/t/p/w342' + esc(d.poster_path) + '" alt="">' : '') +
    '<div><h1>' + esc(title) + '</h1><p class="tmeta">' + esc(meta) + '</p><span class="tag">' + esc(t('notInLibrary')) + '</span>' +
    (d.tagline ? '<p class="ttag">' + esc(d.tagline) + '</p>' : '') + '<p class="tov">' + esc(d.overview || t('noOverview')) + '</p></div></div>' +
    (people.length ? '<h2 class="tcasth">' + esc(t('allCast')) + '</h2><div class="castgrid tcast">' + people.map(face).join('') + '</div>' : '') +
    '</div></div>');
  initFocus(current.focusKey || (people.length ? 'tc-0' : 'crumb'));
}
async function viewPerson(name, thumb, ctx, from) {
  const seq = viewSeq;
  const head = (count) => '<div class="top"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(back) + '">' + ICON.back + esc(from || t('back')) + '</button><h1>' + esc(name) + '</h1></div>' +
    (count ? '<span class="count">' + esc(count) + '</span>' : '') + '<div style="margin-left: auto"></div>' + clockHTML(false, 'margin-left: 28px') + '</div>';
  render('<div class="screen">' + head('') + '<div class="empty">' + esc(t('loading')) + '</div></div>');
  if (!S.tmdb) {
    render('<div class="screen">' + head('') + '<p class="sheettext" style="max-width: 900px">' + esc(t('filmNeedsKey')) + '</p>' +
      '<div><button type="button" class="btn f" data-default data-act="' + A(() => go(viewSettings)) + '">' + esc(t('settings')) + '</button></div></div>');
    initFocus();
    return;
  }
  const secs = (await api('/library/sections')).Directory || [];
  const [pid, idx] = await Promise.all([ctx && ctx.pid ? Promise.resolve(ctx.pid) : findPerson(name, ctx), loadLibIndex(secs)]);
  if (seq !== viewSeq) return;
  if (!pid) {
    render('<div class="screen">' + head('') + '<div class="empty">' + esc(t('personNotFound', { n: name })) + '</div></div>');
    return;
  }
  const p = await tmdbGet('/person/' + pid, { language: tmdbLang(), append_to_response: 'combined_credits' });
  if (!p.biography && S.lang !== 'en') {
    const en = await tmdbGet('/person/' + pid, { language: 'en-US' }).catch(() => null);
    if (en) p.biography = en.biography;
  }
  if (seq !== viewSeq) return;
  const all = mergeCredits(p.combined_credits || {});
  all.forEach((e) => { e.own = idx.get(e.key) || null; });
  const deptOrder = ['Acting', 'Directing', 'Writing', 'Production', 'Crew'];
  const depts = deptOrder.filter((d) => all.some((e) => e.depts.has(d)));
  const kindDept = ctx && ctx.kind ? { director: 'Directing', writer: 'Writing', producer: 'Production' }[ctx.kind] : null;
  const f = {
    type: 'all',
    dept: kindDept && depts.includes(kindDept) ? kindDept : (p.known_for_department && depts.includes(p.known_for_department) ? p.known_for_department : 'all'),
    mine: store.get('filmMine', false),
    appear: false,
    bio: false
  };
  const deptLabel = { Acting: t('deptActing'), Directing: t('deptDirecting'), Writing: t('deptWriting'), Production: t('deptProduction'), Crew: t('deptCrew') };
  const list = () => all.filter((e) => (f.type === 'all' || e.type === f.type) && (f.dept === 'all' || e.depts.has(f.dept)) && (!f.mine || e.own) && (f.appear || !e.appearance || e.own));
  const ownedN = all.filter((e) => e.own).length;
  const img = p.profile_path ? 'https://image.tmdb.org/t/p/w300' + p.profile_path : (thumb ? imgURL(thumb, 300, 300) : '');
  /* their age today (or when they died) */
  const ageAt = (from, to) => { const b = new Date(from), e = to ? new Date(to) : new Date(); if (isNaN(b) || isNaN(e)) return null; let n = e.getFullYear() - b.getFullYear(); if (e.getMonth() < b.getMonth() || (e.getMonth() === b.getMonth() && e.getDate() < b.getDate())) n--; return n >= 0 && n < 130 ? n : null; };
  const age = p.birthday ? ageAt(p.birthday, p.deathday) : null;
  const life = [
    p.birthday ? (p.place_of_birth ? t('bornIn', { d: p.birthday, p: p.place_of_birth }) : t('born', { d: p.birthday })) : '',
    age != null && !p.deathday ? t('ageNow', { n: age }) : '',
    p.deathday ? t('died', { d: p.deathday }) + (age != null ? ' (' + t('ageDied', { n: age }) + ')' : '') : ''
  ].filter(Boolean);

  const rowHTML = (e) => {
    const yr = e.date ? e.date.slice(0, 4) : t('tba');
    const role = e.roles.filter(Boolean).slice(0, 3).join(', ');
    const sub = [role, e.type === 'tv' && e.eps ? t('episodesN', { n: e.eps }) : ''].filter(Boolean).join(' · ');
    const poster = e.own ? imgURL(e.own.thumb, 120, 180) : (e.poster ? 'https://image.tmdb.org/t/p/w92' + e.poster : '');
    return '<div class="frow f' + (e.own ? ' own' : '') + '" data-key="fr-' + e.key + '" data-act="' + A(() => (e.own ? openItem(e.own) : go(viewTmdbTitle, [e.type, e.id, name]))) + '">' +
      '<span class="fy">' + esc(yr) + '</span>' +
      '<span class="fp">' + (poster ? '<img loading="lazy" src="' + esc(poster) + '" alt="">' : '') + (e.own ? '<i>' + ICON.play + '</i>' : '') + '</span>' +
      '<span class="ft"><b>' + esc(e.title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' +
      '<span class="tags"><span class="tag">' + esc(e.type === 'tv' ? t('seriesTag') : t('movieTag')) + '</span>' + (e.own ? '<span class="tag strong">' + esc(t('inLibrary').toUpperCase()) + '</span>' : '') + '</span>' +
      '<span class="fr">' + (e.votes >= 20 ? ICON.star + esc(e.vote.toFixed(1)) : '') + '</span>' +
      (e.own ? '' : '<p class="fo">' + esc(e.overview || t('noOverview')) + '</p>') + '</div>';
  };
  const seg = (items, cur, set) => '<div class="seg">' + items.map((o) => '<button type="button" class="f' + (cur === o[0] ? ' on' : '') + '" data-key="' + o[2] + '" data-act="' + A(() => set(o[0], o[2])) + '">' + esc(o[1]) + '</button>').join('') + '</div>';
  const draw = (focusKey) => {
    const l = list();
    const sc = $('.scroll', viewEl);
    const top = focusKey && sc ? sc.scrollTop : 0;
    render('<div class="screen">' + head(t('nCredits', { n: all.length, o: ownedN })) +
      '<div class="person">' +
      '<div class="pside">' + (img ? '<img class="pimg" src="' + esc(img) + '" alt="">' : '<div class="pimg"></div>') +
      (life.length ? '<div class="plife">' + life.map((x) => '<span>' + esc(x) + '</span>').join('') + '</div>' : '') +
      (p.biography ? '<p class="pbio' + (f.bio ? ' open' : '') + '">' + esc(p.biography) + '</p>' +
        '<button type="button" class="btn small f" data-key="bio" data-act="' + A(() => { f.bio = !f.bio; draw('bio'); }) + '">' + esc(f.bio ? t('showLess') : t('showMore')) + (f.bio ? ICON.up : ICON.down) + '</button>' : '') +
      '</div>' +
      '<div class="pmain"><div class="ptools">' +
      seg([['all', t('fAll'), 'ft-all'], ['movie', t('movies'), 'ft-movie'], ['tv', t('shows'), 'ft-tv']], f.type, (v, k) => { f.type = v; draw(k); }) +
      (depts.length > 1 ? seg([['all', t('deptAll'), 'fd-all']].concat(depts.map((d) => [d, deptLabel[d], 'fd-' + d])), f.dept, (v, k) => { f.dept = v; draw(k); }) : '') +
      '<button type="button" class="chip f' + (f.mine ? ' on' : '') + '" data-key="fmine" data-act="' + A(() => { f.mine = !f.mine; store.set('filmMine', f.mine); draw('fmine'); }) + '">' + (f.mine ? ICON.check : '') + esc(t('onlyMine')) + '</button>' +
      '<button type="button" class="chip f' + (f.appear ? ' on' : '') + '" data-key="fapp" data-act="' + A(() => { f.appear = !f.appear; draw('fapp'); }) + '">' + (f.appear ? ICON.check : '') + esc(t('appearances')) + '</button>' +
      '</div>' +
      '<div class="scroll hide-scroll"><div class="flist">' + (l.length ? l.map(rowHTML).join('') : '<div class="empty">' + esc(t('filmNoMatch')) + '</div>') + '</div></div>' +
      '</div></div></div>');
    const sc2 = $('.scroll', viewEl);
    if (sc2) sc2.scrollTop = top;
    initFocus(focusKey || (l[0] ? 'fr-' + l[0].key : null));
  };
  draw(current.focusKey);
}

/* ---------- details: movie, show or episode ---------- */
async function viewDetails(ratingKey, opts) {
  opts = opts || {};
  if (String(ratingKey).startsWith('wo-') && typeof viewUniverse === 'function') return viewUniverse(String(ratingKey).slice(3), opts);
  const seq = viewSeq;
  /* the item to land on (e.g. the next episode after the player); the episodes may only be drawn a moment later */
  let wantKey = current && current.focusKey, autoKey = null;
  render('<div class="screen"><div class="top"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(back) + '">' + ICON.back + esc(t('back')) + '</button>' + clockHTML() + '</div><div class="empty">' + esc(t('loading')) + '</div></div>');
  const [mres, xres] = await Promise.all([
    api('/library/metadata/' + ratingKey, { includeMarkers: 1, includeGuids: 1 }),
    api('/library/metadata/' + ratingKey + '/extras').catch(() => ({}))
  ]);
  const m = (mres.Metadata || [])[0];
  if (!m) throw new Error(t('notFound'));
  if (current) current.epKey = m.type === 'episode' ? String(m.ratingKey) : null; /* an episode's own page (the player may replace it on the way back) */
  const artPath = m.type === 'episode' ? (m.grandparentThumb || m.parentThumb || m.thumb) : m.thumb;
  filmTint(artPath ? imgURL(artPath, 120, 180) : '', seq);
  const isShow = m.type === 'show';
  const isEp = m.type === 'episode';
  const extras = xres.Metadata || [];
  /* the other films of its series (collection), in release order; drawn when they arrive */
  let series = null;
  if (m.type === 'movie') filmSeries(m).then((sr) => { if (sr && seq === viewSeq) { series = sr; if (!modalOpen()) redraw(); } }).catch(() => {});
  const localTrailer = extras.find((x) => x.subtype === 'trailer' || String(x.extraType) === '1') || null;
  const part = !isShow && m.Media && m.Media[0] && m.Media[0].Part && m.Media[0].Part[0];
  const subs = part ? (part.Stream || []).filter((s) => s.streamType === 3) : [];
  let seasons = [];
  if (isShow) seasons = ((await api('/library/metadata/' + ratingKey + '/children')).Metadata || []).filter((s) => s.type === 'season');
  const state = { season: null, episodes: [], tvm: null };
  if (isShow && seasons.length) {
    state.season = (opts.season != null && seasons.find((s) => s.index === opts.season)) || seasons.find((s) => s.viewedLeafCount < s.leafCount) || seasons[0];
    state.episodes = (await api('/library/metadata/' + state.season.ratingKey + '/children')).Metadata || [];
  }
  if (seq !== viewSeq) return;
  modalArt = artPath ? imgURL(artPath, 440, 660) : null;
  /* Back from further down the page (seasons, episodes, cast) goes up to the buttons first; Back from there leaves. */
  keyHandler = (e) => {
    if (e.key !== 'Escape' || modalOpen() || !focused) return false;
    if (focused.closest('.actions') || focused.closest('.eplinks') || focused.classList.contains('crumb')) return false;
    const top = $('.actions [data-default]', viewEl) || $('.actions .f', viewEl);
    if (!top) return false;
    setFocus(top, true);
    const sc = $('.dscroll', viewEl); if (sc) sc.scrollTop = 0;
    return true;
  };

  /* episodes of the selected season, with TVmaze episodes you don't have mixed in when "Missing episodes" is on */
  const tvmEps = () => (state.tvm && state.tvm._embedded && state.tvm._embedded.episodes) || [];
  const tmdbShow = tmdbIdOf(m);
  const stillKey = (sn, en) => tmdbShow + ':' + sn + ':' + en;
  const ghostOf = (e) => ({ ghost: true, season: e.season, index: e.number, title: e.name || '', airstamp: e.airstamp || e.airdate, airdate: e.airdate, summary: stripTags(e.summary), image: (e.image && (e.image.original || e.image.medium)) || stillCache.get(stillKey(e.season, e.number)) || '' });
  /* Episodes you don't have that have already aired: when TVmaze has no picture, get the still from TMDB. */
  const fillStills = () => {
    if (!S.tmdb || !tmdbShow || !S.showMissing || !state.tvm) return;
    const want = episodeList().filter((e) => e.ghost && !e.image && e.airstamp && Date.parse(e.airstamp) < Date.now() && !stillTried.has(stillKey(e.season, e.index)));
    if (!want.length) return;
    want.forEach((e) => stillTried.add(stillKey(e.season, e.index)));
    Promise.all(want.map((e) => tmdbGet('/tv/' + tmdbShow + '/season/' + e.season + '/episode/' + e.index).then((r) => {
      if (r && r.still_path) { stillCache.set(stillKey(e.season, e.index), 'https://image.tmdb.org/t/p/w780' + r.still_path); return true; }
      return false;
    }).catch(() => false))).then((found) => { if (found.some(Boolean) && seq === viewSeq && !modalOpen()) redraw(); });
  };
  const seasonList = () => {
    const list = seasons.map((s) => ({ plex: s, index: s.index, title: s.title }));
    if (S.showMissing && state.tvm) {
      const have = new Set(seasons.map((s) => s.index));
      Array.from(new Set(tvmEps().map((e) => e.season))).filter((n) => n && !have.has(n)).forEach((n) => list.push({ ghost: true, index: n, title: t('seasonN', { n: n }) }));
      list.sort((a, b) => a.index - b.index);
    }
    return list;
  };
  const episodeList = () => {
    let eps = state.season && state.season.ghost ? [] : state.episodes.slice();
    if (S.showMissing && state.tvm && state.season) {
      const sn = state.season.ghost ? state.season.index : state.season.index;
      const have = new Set(eps.map((e) => e.index));
      tvmEps().filter((e) => e.season === sn && !have.has(e.number)).forEach((e) => eps.push(ghostOf(e)));
      eps.sort((a, b) => a.index - b.index);
    }
    return eps;
  };
  const ghostStatus = (g) => (g.airstamp && Date.parse(g.airstamp) > Date.now() ? t('airsOn', { d: airLabel(g.airstamp) }) : t('notInLibrary'));
  const openGhost = (g) => openModal(sheetHeader('S' + g.season + ' E' + g.index + (g.title ? ' · ' + g.title : ''), ghostStatus(g)) +
    (g.image ? '<img class="sheetimg" src="' + esc(g.image) + '" alt="">' : '') +
    '<div class="tags"><span class="tag">' + esc(ghostStatus(g).toUpperCase()) + '</span></div>' +
    (g.summary ? '<p class="sheettext">' + esc(g.summary) + '</p>' : '') +
    '<button type="button" class="btn f" data-default data-act="' + A(() => closeModal()) + '">' + ICON.back + esc(t('back')) + '</button>');
  const epAct = (e) => A(() => (e.ghost ? openGhost(e) : go(viewDetails, [e.ratingKey])));
  const epKey = (e) => (e.ghost ? 'g-' + e.season + '-' + e.index : 'e-' + e.ratingKey);

  const episodesHTML = () => {
    const v = S.epView;
    const eps = episodeList();
    if (!eps.length) return '<div class="empty">' + esc(t('nothing')) + '</div>';
    if (v === 'list') {
      const openEp = (el, e) => {
        $$('.eprow2 .ex', viewEl).forEach((x) => { if (x.parentNode !== el) x.innerHTML = ''; });
        const x = $('.ex', el);
        if (!x || x.innerHTML) return;
        const th = e.ghost ? e.image : imgURL(e.thumb, 640, 360);
        x.innerHTML = (th ? '<img src="' + esc(th) + '" alt="">' : '<div class="ph"></div>') + '<p>' + esc(e.summary || (e.ghost ? ghostStatus(e) : '')) + '</p>';
      };
      return '<div class="eplist">' + eps.map((e) => '<div class="eprow2 f' + (e.ghost ? ' ghost' : '') + '" data-key="' + epKey(e) + '" data-act="' + epAct(e) + '" data-onfocus="' + A((el) => openEp(el, e)) + '">' +
        '<div class="emain"><span class="num">E' + esc(e.index) + '</span><span class="et">' + esc(e.title) + '</span>' +
        (e.ghost ? '<span class="tag">' + esc(ghostStatus(e).toUpperCase()) + '</span>' : (progress(e) ? '<span class="mini"><i style="width: ' + progress(e) + '%"></i></span>' : '') +
        '<span class="ed">' + esc(durText(e.duration)) + '</span><span class="ew">' + (e.viewCount && !e.viewOffset ? ICON.check : '') + '</span>') + '</div><div class="ex"></div></div>').join('') + '</div>';
    }
    if (v === 'detailed') {
      return '<div class="eplist">' + eps.map((e) => {
        const th = e.ghost ? e.image : imgURL(e.thumb, 480, 270);
        return '<div class="epdet f' + (e.ghost ? ' ghost' : '') + '" data-key="' + epKey(e) + '" data-act="' + epAct(e) + '">' +
          '<div style="position: relative">' + (th ? '<img class="img" loading="lazy" src="' + esc(th) + '" alt="">' : '<div class="img"></div>') +
          (!e.ghost && e.viewCount && !e.viewOffset ? '<span class="watched">' + ICON.check + '</span>' : '') +
          (!e.ghost && progress(e) ? '<div class="bar" style="position: absolute; left: 0; right: 0; bottom: 0"><i style="width: ' + progress(e) + '%"></i></div>' : '') + '</div>' +
          '<div class="eptext"><b>E' + esc(e.index) + ' · ' + esc(e.title) + '</b>' +
          (e.ghost ? '<span class="tags"><span class="tag">' + esc(ghostStatus(e).toUpperCase()) + '</span></span>'
            : '<span class="count">' + esc([durText(e.duration), e.originallyAvailableAt ? t('aired', { d: e.originallyAvailableAt }) : ''].filter(Boolean).join(' · ')) + '</span>') +
          '<p>' + esc(e.summary || '') + '</p></div></div>';
      }).join('') + '</div>';
    }
    return '<div class="hrow hide-scroll">' + eps.map((e) => {
      const pct = e.ghost ? 0 : progress(e);
      const th = e.ghost ? e.image : imgURL(e.thumb, 480, 270);
      return '<div class="card ep f' + (e.ghost ? ' ghost' : '') + '" data-key="' + epKey(e) + '" data-act="' + epAct(e) + '">' +
        '<div style="position: relative">' + (th ? '<img class="img" loading="lazy" src="' + esc(th) + '" alt="">' : '<div class="img"></div>') +
        (e.ghost ? '<span class="ghosttag">' + esc(ghostStatus(e)) + '</span>' : '') +
        (!e.ghost && e.viewCount && !e.viewOffset ? '<span class="watched">' + ICON.check + '</span>' : '') + '</div>' +
        (pct ? '<div class="bar"><i style="width: ' + pct + '%"></i></div>' : '') +
        '<div class="t" style="font-size: 18px">E' + esc(e.index) + ' · ' + esc(e.title) + '</div><div class="s">' + esc(e.ghost ? (e.airdate || '') : durText(e.duration)) + '</div></div>';
    }).join('') + '</div>';
  };

  const statusHTML = () => {
    if (!isShow || !state.tvm) return '';
    const nx = state.tvm._embedded && state.tvm._embedded.nextepisode;
    if (nx) return '<div class="status"><i></i>' + esc(t('nextEp', { c: 'S' + nx.season + ' E' + nx.number, d: airLabel(nx.airstamp || nx.airdate) })) + '</div>';
    if (state.tvm.status === 'Ended') {
      const now = Date.now();
      const aired = tvmEps().filter((e) => e.airdate && Date.parse(e.airstamp || e.airdate) <= now);
      const last = aired.length ? aired[aired.length - 1] : null;
      return '<div class="status ended">' + esc(last ? t('endedLast', { d: last.airdate, c: 'S' + last.season + ' E' + last.number }) : t('statusEnded')) + '</div>';
    }
    if (state.tvm.status === 'Running' || state.tvm.status === 'To Be Determined') return '<div class="status"><i></i>' + esc(t('statusReturning')) + '</div>';
    return '';
  };

  const draw = () => {
    const genres = (m.Genre || []).slice(0, 2).map((g) => g.tag);
    const meta = isEp
      ? [epCode(m), m.originallyAvailableAt, durText(m.duration), m.contentRating].filter(Boolean)
      : [m.year, genres.join(', '), isShow ? seasonsText(m.childCount) : durText(m.duration), m.contentRating].filter(Boolean);
    const tags = mediaTags(m);
    let actions = '';
    if (!isShow) {
      if (m.viewOffset) {
        actions += '<button type="button" class="btn primary f" data-default data-key="resume" data-act="' + A(() => go(viewPlayer, [m.ratingKey])) + '" data-ctx="' + A(() => itemMenu(m)) + '">' + ICON.play + esc(t('resume')) + ' <span style="font-weight: var(--w400); opacity: 0.75">' + esc(leftText(m)) + '</span></button>';
      } else {
        actions += '<button type="button" class="btn primary f" data-default data-key="play" data-act="' + A(() => go(viewPlayer, [m.ratingKey])) + '" data-ctx="' + A(() => itemMenu(m)) + '">' + ICON.play + esc(t('play')) + '</button>';
      }
    } else {
      /* just back from the player: the episode it ended on (the server may not have caught up yet) */
      const next = (opts.ep && state.episodes.find((e) => String(e.ratingKey) === String(opts.ep))) || state.episodes.find((e) => e.viewOffset) || state.episodes.find((e) => !e.viewCount) || state.episodes[0];
      if (next) actions += '<button type="button" class="btn primary f" data-default data-key="playnext" data-act="' + A(() => go(viewPlayer, [next.ratingKey])) + '" data-ctx="' + A(() => itemMenu(m)) + '">' + ICON.play + esc(next.viewOffset ? t('resume') : t('play')) + ' ' + esc(epCode(next)) + '</button>';
    }
    if (subs.length || part) {
      actions += '<button type="button" class="btn f" data-key="dsubs" data-act="' + A(() => openSubPicker({ ratingKey: m.ratingKey, part: part, subs: subs, guided: subNeedsGuide(m.ratingKey, subs), onChosen: () => { current.focusKey = 'dsubs'; draw(); } })) + '">' + ICON.cc + esc(subButtonText(m.ratingKey, subs)) + '</button>';
    }
    if (!isShow && (m.viewOffset || m.viewCount)) actions += '<button type="button" class="btn f" data-key="start" data-act="' + A(() => go(viewPlayer, [m.ratingKey, { fromStart: true }])) + '">' + esc(t('fromStart')) + '</button>';
    if (!isShow) {
      const seen = !!m.viewCount && !m.viewOffset;
      actions += '<button type="button" class="btn f" data-key="watched" data-act="' + A(async () => {
        try { await fetch(pmsURL(seen ? '/:/unscrobble' : '/:/scrobble', { key: m.ratingKey, identifier: 'com.plexapp.plugins.library' })); } catch (e) { /* ignore */ }
        toast(seen ? t('ctxResetDone') : t('markedWatched'), 3000);
        current.focusKey = 'watched'; run();
      }) + '">' + (seen ? '' : ICON.check) + esc(seen ? t('markUnwatched') : t('markWatched')) + '</button>';
    }
    if (!isEp) actions += '<button type="button" class="btn f" data-key="trailer" data-act="' + A(playTrailer) + '">' + ICON.film + esc(t('trailer')) + '</button>';
    if (!isShow && typeof songsFor === 'function' && songsFor(m.ratingKey).length) actions += '<button type="button" class="btn f" data-key="songs" data-act="' + A(() => songHistorySheet(m.ratingKey, isEp ? (m.grandparentTitle + ' · ' + epCode(m)) : m.title)) + '" aria-label="' + esc(t('songsN', { n: songsFor(m.ratingKey).length })) + '">' + ICON.music + esc(String(songsFor(m.ratingKey).length)) + '</button>';
    const woPid = typeof woPresetFor === 'function' ? woPresetFor(m) : null;
    if (woPid) actions += '<button type="button" class="btn f" data-key="worder" data-act="' + A(() => go(viewDetails, ['wo-' + woPid])) + '">' + ICON.lines + esc(WO_PRESETS[woPid].name) + '</button>';
    if (typeof artAllowedNow === 'function' && artAllowedNow()) actions += '<button type="button" class="btn icon f" data-key="artedit" aria-label="' + esc(t('artChange')) + '" data-act="' + A(() => artEditor(m)) + '">' + ICON.image + '</button>';
    /* the Watchlist bookmark is always last, the artwork button just before it */
    if (!isEp && typeof wlId === 'function' && wlId(m)) {
      const onWl = WL.ids.has(wlId(m));
      actions += '<button type="button" class="btn icon f' + (onWl ? ' on' : '') + '" data-key="wlbtn" aria-label="' + esc(t(onWl ? 'wlRemove' : 'wlAdd')) + '" data-act="' + A(async () => { await wlToggle(m); redraw('wlbtn'); }) + '">' + (onWl ? ICON.bookmarkOn : ICON.bookmark) + '</button>';
    }
    const seriesBlock = series ? '<h2 class="section-h">' + esc(series.title) + '<small>' + esc(t('seriesPos', { i: series.index + 1, n: series.items.length })) + '</small></h2><div class="hrow hide-scroll seriesrow">' +
      series.items.map((x) => {
        const here = String(x.ratingKey) === String(m.ratingKey);
        return cardHTML(x, 'sr-' + x.ratingKey, A(() => { if (!here) go(viewDetails, [x.ratingKey]); }), { sub: String(x.year || '') }).replace('class="card', 'class="card' + (here ? ' here' : ''));
      }).join('') + '</div>' : '';
    const extrasBlock = extras.length ? '<h2 class="section-h">' + esc(t('extras')) + '</h2><div class="hrow hide-scroll">' + extras.map((x) => {
      const th = imgURL(x.thumb, 480, 270);
      return '<div class="card ep f" data-key="x-' + x.ratingKey + '" data-act="' + A(() => go(viewPlayer, [x.ratingKey, { fromStart: true }])) + '">' +
        (th ? '<img class="img" loading="lazy" src="' + esc(th) + '" alt="">' : '<div class="img"></div>') +
        '<div class="t" style="font-size: 17px">' + esc(x.title) + '</div><div class="s">' + esc([TEXT.en['ex_' + x.subtype] ? t('ex_' + x.subtype) : t('ex_other'), durText(x.duration)].filter(Boolean).join(' · ')) + '</div></div>';
    }).join('') + '</div>' : '';
    /* how a long season list is shown: 'numbers' (a row of numbered squares), 'picker' (one button that opens a grid
       of all seasons, with previous/next), or 'posters' (a row of season posters) */
    const seasonPickerHTML = (sl, tab, compact, isOn) => {
      if (!compact) return '<div class="tabs" data-nav-r="missing,ev-' + S.epView + '">' + sl.map(tab).join('') + '</div>';
      const style = S.seasonStyle || 'numbers';
      const at = sl.findIndex(isOn);
      if (style === 'picker') {
        const step = (d) => { const n = sl[at + d]; if (n) { current.focusKey = d < 0 ? 'sp-prev' : 'sp-next'; pickSeason(n); } };
        const openAll = () => {
          const el = openModal(sheetHeader(t('seasonsLabel'), t('seasonsN', { n: sl.length })) + '<div class="sgrid">' + sl.map((x) => tab(x).replace('data-act="', 'data-close="1" data-act="')).join('') + '</div>', 's-' + (sl[at] ? (sl[at].ghost ? 'g' + sl[at].index : sl[at].plex.ratingKey) : ''), true);
          el.classList.add('seasonsheet');
          $$('[data-close]', el).forEach((b) => { const a = b.dataset.act; b.dataset.act = A(() => { closeModal(true); acts.get(a)(b); }); });
        };
        return '<div class="spick">' +
          '<button type="button" class="btn icon f" data-key="sp-prev" aria-label="‹"' + (at > 0 ? '' : ' disabled') + ' data-act="' + A(() => step(-1)) + '">' + ICON.back + '</button>' +
          '<button type="button" class="btn f" data-key="sp-all" data-act="' + A(openAll) + '">' + ICON.grid + esc(t('allSeasons', { n: sl.length })) + '</button>' +
          '<button type="button" class="btn icon f" data-key="sp-next" aria-label="›"' + (at < sl.length - 1 ? '' : ' disabled') + ' data-act="' + A(() => step(1)) + '">' + ICON.next + '</button></div>';
      }
      if (style === 'posters') {
        return '<div class="hrow hide-scroll sposters">' + sl.map((x) => {
          const p = x.plex;
          const pct = p && p.leafCount ? Math.round((p.viewedLeafCount || 0) / p.leafCount * 100) : 0;
          const th = p && (p.thumb || m.thumb) ? imgURL(p.thumb || m.thumb, 200, 300) : '';
          return '<div class="card spost f' + (isOn(x) ? ' on' : '') + (x.ghost ? ' ghost' : '') + '" data-key="s-' + (x.ghost ? 'g' + x.index : p.ratingKey) + '" data-act="' + A(() => pickSeason(x)) + '">' +
            '<div class="cimg">' + (th ? '<img class="img" loading="lazy" src="' + esc(th) + '" alt="">' : '<div class="img"></div>') + '<b class="snum">' + esc(x.index === 0 ? t('specials') : String(x.index)) + '</b></div>' +
            (pct ? '<div class="bar"><i style="width: ' + pct + '%"></i></div>' : '') + '</div>';
        }).join('') + '</div>';
      }
      return '<div class="tabs compact hide-scroll">' + sl.map(tab).join('') + '</div>';
    };
    /* the first thing in the season list (Down from Cards/List/Detailed lands here) */
    const firstSeasonKey = (sl) => {
      const st2 = S.seasonStyle || 'numbers';
      if (st2 === 'picker') return 'sp-all';
      const f = sl[0];
      return f ? 's-' + (f.ghost ? 'g' + f.index : f.plex.ratingKey) : '';
    };
    let seasonBlock = '';
    if (isShow) {
      const ev = S.epView;
      const sl = seasonList();
      const isOn = (s) => state.season && (s.ghost ? state.season.ghost && state.season.index === s.index : !state.season.ghost && s.plex.ratingKey === state.season.ratingKey);
      /* many seasons: one tidy row of numbered squares (with a watched bar) instead of a wall of "Season N" buttons */
      const compact = sl.length > 6;
      const tab = (s) => {
        const p = s.plex;
        const pct = p && p.leafCount ? Math.round((p.viewedLeafCount || 0) / p.leafCount * 100) : 0;
        const label = compact ? (s.index === 0 ? t('specials') : String(s.index)) : s.title;
        return '<button type="button" class="f' + (isOn(s) ? ' on' : '') + (s.ghost ? ' ghost' : '') + (compact && s.index === 0 ? ' wide' : '') + '" data-key="s-' + (s.ghost ? 'g' + s.index : s.plex.ratingKey) + '" aria-label="' + esc(s.title) + '" data-act="' + A(() => pickSeason(s)) + '">' + esc(label) +
          (compact && pct ? '<i class="sbar"><b style="width: ' + pct + '%"></b></i>' : '') + '</button>';
      };
      seasonBlock = '<div class="tabsrow' + (compact ? ' compact' : '') + '">' + (compact ? '<div class="seasonhead"><span class="label">' + esc(t('seasonsLabel')) + '</span><b>' + esc(state.season ? (state.season.ghost ? t('seasonN', { n: state.season.index }) : state.season.title) : '') + '</b></div>' : '') +
        (compact ? '<div class="seasonnav" data-nav-u="ev-' + S.epView + ',missing">' + seasonPickerHTML(sl, tab, compact, isOn) + '</div>' : seasonPickerHTML(sl, tab, compact, isOn)) +
        '<div class="tabtools"' + (compact ? ' data-nav-d="' + firstSeasonKey(sl) + '"' : '') + '>' +
        '<button type="button" class="chip f' + (S.showMissing ? ' on' : '') + '" data-key="missing" data-act="' + A(toggleMissing) + '">' + (S.showMissing ? ICON.check : '') + esc(t('showMissing')) + '</button>' +
        '<div class="seg">' + [['cards', t('cards')], ['list', t('list')], ['detailed', t('detailed')]].map((o) => '<button type="button" class="f' + (ev === o[0] ? ' on' : '') + '" data-key="ev-' + o[0] + '" data-act="' + A(() => { S.epView = o[0]; store.set('epView', o[0]); redraw('ev-' + o[0]); }) + '">' + esc(o[1]) + '</button>').join('') + '</div></div></div>' +
        episodesHTML();
    }
    const cast = (m.Role || []).slice(0, 14);
    const castBlock = cast.length ? '<h2 class="section-h">' + esc(t('castCrew')) + '</h2><div class="hrow hide-scroll">' + cast.map((p, i) =>
      '<div class="face f" data-key="p-' + i + '" data-act="' + A(() => go(viewPerson, [p.tag, p.thumb, personCtx(m), m.title])) + '">' +
      (p.thumb ? '<img class="img" loading="lazy" src="' + esc(imgURL(p.thumb, 280, 280)) + '" alt="">' : '<div class="img"></div>') +
      '<b>' + esc(p.tag) + '</b><span>' + esc(p.role || '') + '</span></div>').join('') +
      '<div class="castmore f" data-key="allcast" data-act="' + A(() => castSheet(crewOf(m), m.title, personCtx(m), () => { const d = $('[data-default]', viewEl); if (d) focused = d; })) + '"><div class="img">' + ICON.next + '</div><b>' + esc(t('allCast')) + '</b></div></div>' : '';
    const heroSrc = isEp ? (m.thumb || m.grandparentArt) : m.art;
    render('<div class="dscroll hide-scroll">' +
      '<div class="hero">' + (heroSrc ? '<img src="' + esc(imgURL(heroSrc, 1600, 900)) + '" alt="">' : '') + '</div>' +
      '<div style="display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 2"><div class="crumbs"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(() => replaceView(viewHome)) + '">' + ICON.back + esc(t('home')) + '</button>' +
        (m.librarySectionID ? '<span class="crumbsep" aria-hidden="true">' + ICON.next + '</span><button type="button" class="crumb f" data-key="crumb-lib" data-act="' + A(() => go(viewLibrary, [{ key: String(m.librarySectionID), type: isEp || isShow ? 'show' : 'movie', title: m.librarySectionTitle || t(isEp || isShow ? 'allShows' : 'allMovies') }])) + '">' + esc(m.librarySectionTitle || t(isEp || isShow ? 'shows' : 'movies')) + '</button>' : '') + '</div>' +
      '<div style="display: flex; align-items: center; gap: 28px">' + clockHTML(!!heroSrc, 'margin-left: 0') + '</div></div>' +
      '<div style="position: relative; z-index: 2">' +
      (isEp ? '<div class="eplinks">' +
        '<button type="button" class="linkbtn f" data-key="to-show" data-act="' + A(() => go(viewDetails, [m.grandparentRatingKey])) + '">' + esc(m.grandparentTitle) + '</button>' +
        '<span aria-hidden="true">·</span>' +
        '<button type="button" class="linkbtn f" data-key="to-season" data-act="' + A(() => go(viewDetails, [m.grandparentRatingKey, { season: m.parentIndex }])) + '">' + esc(m.parentTitle || t('seasonN', { n: m.parentIndex })) + '</button></div>' : '') +
      '<h1' + (isEp ? '' : ' data-logo="' + esc(m.ratingKey) + '"') + ' class="dtitle' + (isEp ? ' epname' : '') + (String(m.title || '').length > 70 ? ' tlong3' : String(m.title || '').length > 45 ? ' tlong2' : String(m.title || '').length > 28 ? ' tlong1' : '') + '">' + esc(m.title) + '</h1>' +
      '<div class="dmeta">' + meta.map((x) => '<span>' + esc(x) + '</span>').join('<span aria-hidden="true">·</span>') + '</div>' +
      '<div class="ratings">' + ratingsHTML(m) + (tags.length ? '<div class="tags">' + tagsHTML(tags) + '</div>' : '') + statusHTML() + '</div>' +
      (m.summary ? '<p class="summary">' + esc(m.summary) + '</p>' : '') +
      '<div class="actions"' + (isShow ? '' : ' data-nav-d="p-0"') + '>' + actions + '</div>' +
      seasonBlock + castBlock + seriesBlock + extrasBlock +
      '</div></div>');
    initFocus();
    if (wantKey) { if (focused && focused.dataset.key === wantKey) wantKey = null; else autoKey = focused && focused.dataset.key; }
    fillStills();
    /* admin check not done yet: add the artwork button as soon as it is */
    if (typeof artAllowedNow === 'function' && !artAllowedNow()) {
      const vs = viewSeq;
      isAdmin().then((yes) => {
        const box = $('.dscroll .actions', viewEl);
        if (!yes || vs !== viewSeq || !box || $('[data-key="artedit"]', box)) return;
        const wlb = $('[data-key="wlbtn"]', box);
        (wlb || box).insertAdjacentHTML(wlb ? 'beforebegin' : 'beforeend', '<button type="button" class="btn icon f" data-key="artedit" aria-label="' + esc(t('artChange')) + '" data-act="' + A(() => artEditor(m)) + '">' + ICON.image + '</button>');
      });
    }
  };
  const redraw = (focusKey) => {
    const sc = $('.dscroll', viewEl);
    const top = sc ? sc.scrollTop : 0;
    current.focusKey = focusKey || (wantKey && focused && focused.dataset.key === autoKey ? wantKey : (focused && focused.dataset.key));
    draw();
    const sc2 = $('.dscroll', viewEl);
    if (sc2) sc2.scrollTop = top;
  };
  const toggleMissing = async () => {
    S.showMissing = !S.showMissing;
    store.set('showMissing', S.showMissing);
    redraw('missing');
    if (S.showMissing && !state.tvm) toast(t('radarLoading'), 2500);
  };
  /* "More": the less used actions, so the page itself stays calm. */
  function openMore() {
    const rows = [];
    if (!isShow && m.viewOffset) rows.push(optionRow('mo-start', t('fromStart'), [], false, A(() => { closeModal(true); go(viewPlayer, [m.ratingKey, { fromStart: true }]); })));
    if (!isEp) rows.push(optionRow('mo-trailer', t('trailer'), [], false, A(() => { closeModal(true); playTrailer(); })));
    if (isShow) rows.push(optionRow('mo-missing', t('showMissing'), [], S.showMissing, A(() => { closeModal(true); toggleMissing(); })));
    if (extras.length) rows.push(optionRow('mo-extras', t('extras'), [], false, A(() => { closeModal(true); const x = $('[data-key^="x-"]', viewEl); if (x) setFocus(x); })));
    openModal(sheetHeader(m.title, '') + '<div class="optlist">' + rows.join('') + '</div>', rows.length ? null : null);
  }
  /* Trailer: the library's own trailer if there is one, otherwise the official trailer from TMDB (YouTube). */
  async function playTrailer() {
    const tmdbId = ((m.Guid || []).map((g) => /^tmdb:\/\/(\d+)/.exec(g.id || '')).find(Boolean) || [])[1];
    /* "YouTube first" gives trailers with subtitles in your language; Plex's own trailers have none */
    if (localTrailer && !(S.trailerSrc === 'youtube' && S.tmdb && tmdbId)) return go(viewPlayer, [localTrailer.ratingKey, { fromStart: true }]);
    return tmdbTrailer(isShow, tmdbId, m.title);
  }
  const pickSeason = async (s) => {
    if (s.ghost) {
      state.season = { ghost: true, index: s.index };
      state.episodes = [];
    } else {
      state.season = s.plex;
      state.episodes = (await api('/library/metadata/' + s.plex.ratingKey + '/children')).Metadata || [];
    }
    redraw('s-' + (s.ghost ? 'g' + s.index : s.plex.ratingKey));
  };
  draw();
  if (isShow) {
    tvmFor(m).then((sh) => {
      if (!sh || seq !== viewSeq) return;
      state.tvm = sh;
      if (!modalOpen()) redraw();
    }).catch(() => {});
  }
}

/* ---------- player ---------- */
async function viewPlayer(ratingKey, opts) {
  opts = opts || {};
  const seq = viewSeq;
  render('<div class="player"><div class="spinner"></div></div>');
  const m = ((await api('/library/metadata/' + ratingKey, { includeMarkers: 1 })).Metadata || [])[0];
  if (!m || seq !== viewSeq) return;
  const pArt = m.type === 'episode' ? (m.grandparentThumb || m.parentThumb || m.thumb) : m.thumb;
  modalArt = pArt ? imgURL(pArt, 440, 660) : null;
  const media = m.Media && m.Media[0];
  const part = media && media.Part && media.Part[0];
  if (!part) throw new Error(t('noFile'));
  const streams = part.Stream || [];
  const subs = streams.filter((s) => s.streamType === 3);
  /* subtitles fetched straight from OpenSubtitles earlier, kept on this TV */
  if (typeof osSavedFor === 'function') { try { (await osSavedFor(m.ratingKey)).forEach((x) => subs.push(x)); } catch (e) { /* none */ } }
  const audios = streams.filter((s) => s.streamType === 2);
  const durMs = m.duration || media.duration || 0;
  const creditsMarkers = (m.Marker || []).filter((x) => x.type === 'credits');
  const credits = creditsMarkers.find((x) => x.final) || creditsMarkers[creditsMarkers.length - 1] || null;
  const intro = (m.Marker || []).find((x) => x.type === 'intro') || null;
  /* the episode after this one (for "Next episode" at the credits) */
  let nextEp = null, nextP = Promise.resolve();
  const woNext = (m.type === 'episode' && typeof woNextKey === 'function') ? woNextKey(m.ratingKey) : undefined;
  if (woNext) nextP = api('/library/metadata/' + woNext).then((r) => { nextEp = (r.Metadata || [])[0] || null; }).catch(() => {});
  else if (woNext === undefined && m.type === 'episode' && m.grandparentRatingKey) {
    nextP = api('/library/metadata/' + m.grandparentRatingKey + '/allLeaves').then((r) => {
      const all = (r.Metadata || []).slice().sort((a, b) => (a.parentIndex - b.parentIndex) || (a.index - b.index));
      const i = all.findIndex((x) => String(x.ratingKey) === String(m.ratingKey));
      nextEp = i >= 0 ? all[i + 1] || null : null;
    }).catch(() => {});
  }
  /* a binge (a collection back to back): the next film in line takes the place of "next episode" */
  const queue = m.type !== 'episode' && opts.queue && opts.queue.length ? opts.queue : null;
  if (queue) nextP = api('/library/metadata/' + queue[0]).then((r) => { nextEp = (r.Metadata || [])[0] || null; }).catch(() => {});
  /* a film in a series: the next one is offered beside "Skip credits" and when the film ends (never started by itself) */
  let nextFilm = null;
  if (!queue && m.type === 'movie') nextP = filmSeries(m).then((sr) => { nextFilm = sr && sr.next ? sr.next : null; }).catch(() => {});
  const goNextFilm = () => { clearTimeout(st.upNextT); current.args = [nextFilm.ratingKey, { fromStart: true }]; current.focusKey = null; run(); };
  const goNext = () => {
    clearTimeout(st.upNextT);
    /* the page underneath (a show's episodes) will have the new episode selected when you come back */
    const under = stack[stack.length - 1];
    if (under && under.focusKey === 'e-' + m.ratingKey) under.focusKey = 'e-' + nextEp.ratingKey;
    current.args = [nextEp.ratingKey, queue ? { fromStart: true, queue: queue.slice(1) } : { fromStart: true }]; current.focusKey = null; run();
  };
  const newSession = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
  let session = newSession();

  const st = {
    subId: pickedSub(m.ratingKey, subs),
    audioId: (audios.find((s) => s.selected) || audios[0] || {}).id || 0,
    audioChanged: false,
    quality: S.quality,
    noText: new Set(), // subtitle files the server could not hand over: these are burned in instead
    cues: [],          // subtitle lines drawn by the app itself (with the film's saved timing applied)
    cuesRaw: [],       // the same lines as the file has them
    drawIds: new Set(store.get('subdraw.' + m.ratingKey, [])), // text subtitles you synced: the app draws them so the timing can change
    autoSynced: new Set(), // subtitles your Plex server lined up to the speech
    syncBar: null,
    sub2Id: store.get('sub2.' + m.ratingKey, 0), // second subtitle (dual mode), always drawn by the app at the top
    cues2: [],
    hold: null,       // position shown while a stream restarts, so the timeline never jumps
    pending: null,    // queued seek target in seconds
    info: false,
    idleTimer: null,
    hls: null,
    direct: false
  };
  const audioDefault = audios[0] ? audios[0].id : 0;
  const canDirect = () => (S.forceDirect && st.quality === 'orig') || (S.audioBoost || 100) <= 100 && st.quality === 'orig' && media.container === 'mp4' && media.videoCodec === 'h264' && ['aac', 'mp3'].includes(media.audioCodec) && !burnNeeded() && st.audioId === audioDefault;
  /* Text subtitles that Plex can hand over as a file (downloaded or sidecar .srt) are shown by the player itself,
     so switching is instant and never restarts the stream. Everything else is burned in by the server. */
  const textSub = (id) => {
    const ex = subs.find((x) => x.id === id && x.ext);
    if (ex) return ex;
    const s = subs.find((x) => x.id === id);
    if (!s || st.noText.has(id)) return null;
    /* one you synced is always drawn by the app (from the file, or pulled out of the video) */
    if (st.drawIds.has(id) && /^(srt|subrip|vtt|webvtt|ass|ssa|mov_text|tx3g|text)$/i.test(s.codec || '')) return s;
    if (!S.subDraw && !(S.forceDirect && st.quality === 'orig')) return null;
    return s.key && /^(srt|subrip|vtt|webvtt|ass|ssa)$/i.test(s.codec || '') ? s : null;
  };
  const burnNeeded = () => !!st.subId && !textSub(st.subId) && !st.burnFailed;

  const title = m.type === 'episode' ? m.grandparentTitle : m.title;
  const sub = m.type === 'episode' ? epCode(m) + ' · ' + m.title : [m.year, (m.Genre || []).slice(0, 1).map((g) => g.tag)[0], durText(durMs)].filter(Boolean).join(' · ');
  const cast = (m.Role || []).slice(0, 5);

  const isEpP = m.type === 'episode';
  const crumbP = isEpP ? m.grandparentTitle + ' · ' + epCode(m) : '';
  const bigTitle = isEpP ? (m.title || epCode(m)) : m.title;
  const bigSub = isEpP
    ? [t('seasonN', { n: m.parentIndex }), t('episodeN', { n: m.index }), durText(durMs)].filter(Boolean).join(' · ')
    : [m.year, (m.Genre || []).slice(0, 1).map((g) => g.tag)[0], durText(durMs)].filter(Boolean).join(' · ');
  stage.classList.add('inplayer');
  render('<div class="player pg' + (S.playerStyle === 'frame' ? ' pframe' : '') + '" id="pl">' +
    '<video id="vid" playsinline></video><div class="psubs" id="psubs"></div><div class="psubs psubs2" id="psubs2"></div><div class="spinner" id="spin"></div>' +
    '<div class="pfade" aria-hidden="true"></div><div class="pfadetop" aria-hidden="true"></div>' +
    '<button type="button" class="skipbtn" id="skipbtn" hidden></button><button type="button" class="skipbtn alt" id="nextfilm" hidden></button>' +
    '<div class="ptop"><span class="pcrumb">' + esc(isEpP ? m.grandparentTitle + ' · ' + bigSub : bigSub) + '</span><button type="button" class="wtbadge" hidden data-act="' + A(() => wtPanel()) + '"></button>' +
    clockHTML(true).replace(/<\/div>$/, '<div class="ends"><b id="ends"></b><span id="ends2"></span></div></div>') + '</div>' +
    '<div class="pbottom">' +
    '<div class="prow"><div class="ptl"><h1 class="ptitle"' + (isEpP ? '' : ' data-logo="' + esc(m.ratingKey) + '"') + '>' + esc(bigTitle) + '</h1><span class="psub">' + esc(bigSub) + '</span></div></div>' +
    '<section class="panel">' +
    '<div class="tl"><span class="time" id="pos">0:00</span>' +
    '<div class="track f" id="track" data-key="track"><div class="buf" id="buf"></div><div class="played" id="played"></div>' +
    (credits && durMs ? '<div class="credits" style="left: ' + (credits.startTimeOffset / durMs * 100).toFixed(2) + '%"></div>' : '') +
    '</div><span class="time r" id="rem"></span></div>' +
    '<div class="controls">' +
    '<button type="button" class="pbtn solid f" id="pp" data-default data-key="pp" data-act="' + A(() => togglePlay()) + '"></button>' +
    '<button type="button" class="pbtn f" data-key="subs" data-act="' + A(openSubs) + '"><span class="lbl">' + esc(t('subtitles')) + '</span><span id="subLabel"></span></button>' +
    '<button type="button" class="pbtn f" data-key="subs2" data-act="' + A(openSub2) + '"><span class="lbl">' + esc(t('sub2')) + '</span><span id="sub2Label"></span></button>' +
    '<button type="button" class="pbtn f" data-key="aud" data-act="' + A(openAudio) + '"><span class="lbl">' + esc(t('audio')) + '</span><span id="audLabel"></span></button>' +
    '<button type="button" class="pbtn f" data-key="qual" data-act="' + A(openQuality) + '"><span class="lbl">' + esc(t('quality')) + '</span><span id="qualLabel"></span></button>' +
    '<button type="button" class="pbtn f" data-key="wt" data-act="' + A(() => {
      if (wtActive()) { wtPanel(); pl.classList.remove('idle'); return; }
      /* inviting from the player: stop here, and everyone starts from this spot */
      vid.pause(); updateUI();
      wtStart(Object.assign({}, m, { viewOffset: Math.round(position() * 1000) }), { fromPlayer: true });
      pl.classList.remove('idle');
    }) + '">' + ICON.people + '<span class="lbl">' + esc(t('wtShort')) + '</span></button>' +
    (S.auddKey ? '<button type="button" class="pbtn f" data-key="song" data-ctx="' + A(() => songHistorySheet(m.ratingKey, m.type === 'episode' ? (m.grandparentTitle + ' · ' + epCode(m)) : m.title)) + '" data-act="' + A(() => { songFind(pl, m, position(), st.audioId); }) + '">' + ICON.music + '<span class="lbl">' + esc(t('songBtn')) + '</span></button>' : '') +
    '<button type="button" class="pbtn muted f" id="hint" data-key="hint" data-act="' + A(() => { setInfo(!st.info); if (st.info) setFocus($('#more'), true); }) + '"></button>' +
    '</div>' +
    '<div class="info" id="info" hidden>' +
    '<div class="icol"><span class="label">' + esc(t('about')) + '</span><p id="about">' + esc(m.summary || '') + '</p>' +
    '<button type="button" class="pbtn small f" id="more" data-key="more" data-nav-r="pf-0,allcast" data-act="' + A(toggleMore) + '">' + esc(t('showMore')) + ICON.next + '</button></div>' +
    '<div class="icol"><span class="label">' + esc(t('cast')) + '</span><div class="pcast" data-nav-d="allcast" data-nav-l="more">' +
    cast.map((p, i) => '<div class="face f" data-key="pf-' + i + '" data-act="' + A(() => { vid.pause(); current.args = [m.ratingKey, backHere('pp')]; go(viewPerson, [p.tag, p.thumb, personCtx(m), title]); }) + '">' + (p.thumb ? '<img class="img" src="' + esc(imgURL(p.thumb, 240, 240)) + '" alt="">' : '<div class="img"></div>') + '<b>' + esc(p.tag) + '</b>' + (p.role ? '<span class="prole">' + esc(p.role) + '</span>' : '') + '</div>').join('') +
    '</div><button type="button" class="pbtn small f" data-key="allcast" data-act="' + A(() => { vid.pause(); openCast(); }) + '">' + esc(t('allCast')) + ICON.next + '</button></div>' +
    '<div class="icol"><span class="label">' + esc(t('playback')) + '</span><div class="kv" id="kv"></div><div class="tags">' + tagsHTML(mediaTags(m)) + '</div>' +
      '<div class="pstyle" id="pstyle"><span class="label">' + esc(t('playerStyle')) + '</span><div class="seg abseg">' + [['frame', t('psFrame')], ['grid', t('psGrid')]].map((o) =>
        '<button type="button" class="f' + (S.playerStyle === o[0] ? ' on' : '') + '" data-key="pst-' + o[0] + '" data-act="' + A(() => {
          if (S.playerStyle === o[0]) return;
          S.playerStyle = o[0];
          store.set(userKey('playerStyle'), o[0]);
          pl.classList.toggle('pframe', o[0] === 'frame');
          $$('#pstyle .seg button', pl).forEach((b) => b.classList.toggle('on', b.dataset.key === 'pst-' + o[0]));
          const pc = $('.pclear', pl); if (pc && pc._place) setTimeout(() => pc._place(), 50);
        }) + '">' + esc(o[1]) + '</button>').join('') + '</div>' +
      /* all settings, on Playback & sound; Back comes back here, paused */
      '<button type="button" class="pbtn small icon f" data-key="pset" aria-label="' + esc(t('settings')) + '" data-act="' + A(() => { vid.pause(); current.args = [m.ratingKey, backHere('pset')]; setCat = 'play'; go(viewSettings); }) + '">' + ICON.sliders + '</button></div></div>' +
    '</div></section></div></div>');
  const pl = $('#pl'), vid = $('#vid');
  if (typeof playerClearart === 'function') playerClearart(m);
  if (typeof songJump !== 'undefined') songJump = { key: String(m.ratingKey), go: (at) => { if (!document.contains(vid)) return false; try { vid.currentTime = at; vid.play(); } catch (e) { /* ignore */ } return true; } };
  const position = () => (st.hold != null ? st.hold : (vid.currentTime || 0));
  /* going to an actor from here: Back returns to this spot, paused, with the info (or the cast page) open again */
  const backHere = (focusKey, castKey) => ({ at: position(), paused: true, info: true, focusKey: focusKey, castKey: castKey || null });
  /* back from an actor opened on the cast page: the cast page again; back from the cast page: the player, paused, on Play */
  const openCast = (focusKey) => {
    castSheet(crewOf(m), title, personCtx(m), (i) => { current.args = [m.ratingKey, backHere('more', 'cp-' + i)]; });
    const el = $('.modal', viewEl);
    if (el) el._onclose = () => setTimeout(() => { if (seq !== viewSeq || modalOpen()) return; setInfo(true); setFocus($('#pp'), true); }, 0);
    if (focusKey) { const f = $('.modal [data-key="' + focusKey + '"]', viewEl); if (f) setFocus(f, true); }
  };
  let resumePaused = !!opts.paused;

  function audioName(a) { return a ? (a.language || a.displayTitle || '?') + (a.channels ? ' ' + (a.channels >= 8 ? '7.1' : a.channels >= 6 ? '5.1' : a.channels === 2 ? '2.0' : '') : '') : ''; }
  function subName() { const s = subs.find((x) => x.id === st.subId); return s ? subLangName(s) : t('off'); }
  function refreshStatic() {
    $('#subLabel').textContent = st.subId ? subName() : t('off');
    const s2 = subs.find((x) => x.id === st.sub2Id);
    $('#sub2Label').textContent = s2 ? subLangName(s2) : t('off');
    $('#audLabel').textContent = audioName(audios.find((a) => a.id === st.audioId)).trim();
    $('#qualLabel').textContent = st.quality === 'orig' ? (st.direct ? t('directPlay') : t('original')) : qLabel(st.quality);
    $('#kv').innerHTML = [
      [t('video'), [resLabel(media.videoResolution), (media.videoCodec || '').toUpperCase()].filter(Boolean).join(' · ')],
      [t('audio'), audioName(audios.find((a) => a.id === st.audioId))],
      [t('subtitles'), subName()],
      [t('stream'), st.direct ? t('directPlay') : t('transcoding') + (st.quality !== 'orig' ? ' · ' + qLabel(st.quality) : '')]
    ].map((r) => '<span>' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span>').join('');
    $('#hint').innerHTML = esc(st.info ? t('hideInfo') : t('infoBtn')) + (st.info ? ICON.up : ICON.down);
  }
  function updateUI() {
    if (seq !== viewSeq) return;
    const pos = st.pending != null ? st.pending : position();
    const dur = durMs / 1000;
    $('#pos').textContent = longTime(pos);
    $('#rem').textContent = dur ? '−\u2009' + longTime(dur - pos) : '';
    $('#played').style.width = dur ? Math.min(100, pos / dur * 100) + '%' : '0';
    try {
      const b = vid.buffered;
      if (b.length && dur && st.hold == null) $('#buf').style.width = Math.min(100, b.end(b.length - 1) / dur * 100) + '%';
    } catch (e) { /* ignore */ }
    const now = Date.now();
    $('#ends').textContent = dur ? t('ends', { t: hhmm(new Date(now + (dur - pos) * 1000)) }) : '';
    const cs = credits ? credits.startTimeOffset / 1000 : null;
    $('#ends2').textContent = cs && pos < cs ? t('endsCredits', { t: hhmm(new Date(now + (cs - pos) * 1000)) }) : '';
    /* Skip intro / Skip credits (or Next episode), from the markers Plex finds in the file */
    const ms = pos * 1000;
    let skip = null;
    if (intro && ms >= intro.startTimeOffset && ms < intro.endTimeOffset - 1500) skip = 'intro';
    else if (credits && ms >= credits.startTimeOffset && ms < (credits.endTimeOffset || durMs) - 1500) skip = nextEp ? 'next' : 'credits';
    /* no credits found in the file: offer the next episode in the last 40 seconds anyway */
    else if (!credits && nextEp && durMs && durMs - ms < 40000) skip = 'next';
    /* dismissed with Back: gone until a different one comes up, or you jump back before it */
    if (st.skipGone && ((skip && st.skipGone !== skip) || ms < st.skipGoneAt - 5000)) st.skipGone = null;
    if (skip && st.skipGone === skip) skip = null;
    /* in the credits of a film with a sequel in your library: "Next: <film>" beside "Skip credits" (Left/Right picks) */
    if (st.ended) skip = null; /* the film is over: only the sequel offer stays */
    const wantNF = st.ended ? !!st.nf : !!(nextFilm && (skip === 'credits' || (!credits && !st.skipGone && durMs && durMs - ms < 40000)));
    if (wantNF !== !!st.nf) {
      st.nf = wantNF; st.nfSel = false;
      const nb = $('#nextfilm');
      nb.hidden = !wantNF;
      if (wantNF) nb.innerHTML = '<span><small class="up">' + esc(t('nextInSeries')) + '</small>' + esc(nextFilm.title) + '</span>' + ICON.next;
      pl.classList.toggle('nfsel', false);
    }
    if (skip !== st.skip) {
      st.skip = skip;
      const b = $('#skipbtn');
      b.hidden = !skip;
      if (skip) b.innerHTML = esc(skip === 'intro' ? t('skipIntro') : skip === 'next' ? t(queue ? 'nextFilm' : 'nextEpisode') : t('skipCredits')) + ICON.next + '<small>OK</small>';
    }
    /* the clearart stands on the panel's top edge, whatever its height */
    { const pc = $('.pclear', pl); if (pc && pc._place) { const ph = ($('.panel', pl) || {}).offsetHeight; if (pc._ph !== ph) { pc._ph = ph; pc._place(); } } }
    /* the skip button sits just above whatever is showing at the bottom (controls, or controls + info) */
    if (st.skip || st.nf) {
      const b = $('#skipbtn'), nb = $('#nextfilm'), pb = $('.pbottom', pl);
      const want = pl.classList.contains('idle') || !pb ? '' : (pb.offsetHeight + 28) + 'px';
      if (b && b.style.bottom !== want) b.style.bottom = want;
      if (nb && nb.style.bottom !== want) nb.style.bottom = want;
      /* the two sit side by side: the sequel to the left of "Skip credits" */
      const r = st.skip && st.nf ? (96 + b.offsetWidth + 16) + 'px' : '';
      if (nb && nb.style.right !== r) nb.style.right = r;
    }
    const ppHTML = vid.paused ? ICON.play + '<span>' + esc(t('play')) + '</span>' : ICON.pause + '<span>' + esc(t('pause')) + '</span>';
    if ($('#pp').innerHTML !== ppHTML) $('#pp').innerHTML = ppHTML;
  }

  function streamURL() {
    if (st.direct) return pmsURL(part.key);
    const q = QUALITIES.find((x) => x.id === st.quality) || QUALITIES[0];
    return pmsURL('/video/:/transcode/universal/start.m3u8', {
      hasMDE: 1,
      path: '/library/metadata/' + m.ratingKey,
      mediaIndex: 0,
      partIndex: 0,
      protocol: 'hls',
      fastSeek: 1,
      directPlay: 0,
      directStream: 1,
      /* the volume boost needs the server to convert the sound (to 5.1 Dolby when surround passthrough is on) */
      directStreamAudio: (S.audioBoost || 100) > 100 ? 0 : 1,
      videoQuality: 100,
      maxVideoBitrate: q.br || (S.server.relay ? 2000 : 200000),
      videoResolution: q.res || '3840x2160',
      subtitleSize: 100,
      audioBoost: S.audioBoost || 100,
      'X-Plex-Client-Profile-Extra': surroundExtra(vid),
      location: S.server.local ? 'lan' : 'wan',
      subtitles: burnNeeded() ? 'burn' : 'none',
      subtitleStreamID: burnNeeded() ? st.subId : null,
      autoAdjustSubtitle: burnNeeded() && autoSyncOn() && canAuto(subs.find((x) => x.id === st.subId)) ? 1 : null,
      audioStreamID: st.audioId || null,
      session: session,
      'X-Plex-Session-Identifier': session
    });
  }
  function stopTranscode() {
    const p = fetch(pmsURL('/video/:/transcode/universal/stop', { session: session })).then(() => {}, () => {});
    session = newSession();
    return p;
  }
  /* Streams always start at 0 and the player seeks inside them, so the timeline is the file's own time. */
  /* in a Watch Together room the room decides when to play, so the player doesn't start by itself */
  function autoPlay() {
    if (resumePaused) { resumePaused = false; updateUI(); return; } /* back from an actor's page: stay paused */
    if (typeof wtControls === 'function' && wtControls(m.ratingKey)) return;
    vid.play().catch(() => {});
  }
  /* The server burns in (or lists in the stream) whichever subtitle is selected on the file for this user,
     whatever the stream URL asks for, so before every start the file's selection is set to match the app:
     the chosen subtitle when the server shows it, nothing when the app draws it itself or subtitles are off. */
  let serverPick = null;
  function syncServerStreams() {
    const want = { subtitleStreamID: burnNeeded() ? st.subId : 0, allParts: 1 };
    if (st.audioId) want.audioStreamID = st.audioId;
    const k = JSON.stringify(want);
    if (k === serverPick) return Promise.resolve();
    serverPick = k;
    return fetch(pmsURL('/library/parts/' + part.id, want), { method: 'PUT' }).then(() => {}, () => {});
  }
  function start(at) {
    st.hold = at;
    updateUI();
    if (st.hls) { st.hls.destroy(); st.hls = null; }
    $('#spin').hidden = false;
    const wasDirect = st.direct;
    st.direct = canDirect();
    if (st.direct && st.subId && !textSub(st.subId) && !st.warnedPicSub) { st.warnedPicSub = true; setTimeout(() => toast(t('picSubDirect'), 9000), 1500); }
    /* let go of the old stream first, so its ending can't be taken for an error in the new one */
    /* the old stream is stopped first and the server given a moment: asking for the new one while the old one
       is still being stopped is what the server answered with "400" */
    const stopped = !wasDirect && st.streamed ? Promise.race([stopTranscode(), sleep(4000)]).then(() => sleep(500)) : Promise.resolve();
    refreshStatic();
    const tok = st.startTok = (st.startTok || 0) + 1;
    Promise.all([stopped, syncServerStreams()]).then(() => { if (seq === viewSeq && tok === st.startTok) begin(at); });
  }
  function begin(at) {
    st.streamed = true;
    if (st.direct) {
      vid.src = streamURL();
      vid.addEventListener('loadedmetadata', function once() { vid.removeEventListener('loadedmetadata', once); vid.currentTime = at; autoPlay(); });
    } else if (window.IS_TV && !st.nativeFailed && vid.canPlayType('application/vnd.apple.mpegurl')) {
      /* Samsung TVs play HLS themselves, which is lighter than hls.js; hls.js stays as the fallback */
      vid.src = streamURL();
      const onErr = () => { vid.removeEventListener('error', onErr); if (seq !== viewSeq) return; st.nativeFailed = true; start(at); };
      vid.addEventListener('error', onErr);
      vid.addEventListener('loadedmetadata', function once() { vid.removeEventListener('loadedmetadata', once); vid.removeEventListener('error', onErr); if (at) vid.currentTime = at; autoPlay(); });
      /* still nothing after 12 seconds: one more try with a brand-new stream (the app's own HLS player gets refused by the server here) */
      const tok = st.startTok;
      setTimeout(() => { if (seq === viewSeq && tok === st.startTok && st.hold != null && vid.readyState < 2 && !st.retried) { st.retried = true; start(at); } }, 12000);
    } else if (window.Hls && Hls.isSupported()) {
      vid.removeAttribute('src');
      const hls = new Hls({ maxBufferLength: 30, startPosition: at });
      st.hls = hls;
      hls.loadSource(streamURL());
      hls.attachMedia(vid);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { autoPlay(); });
      hls.on(Hls.Events.ERROR, (ev, data) => {
        if (!data || !data.fatal || seq !== viewSeq) return;
        /* the server can end a stream session (for example right after a subtitle was downloaded):
           start a fresh one at the same spot, twice at most, before giving up */
        const waits = [1500, 3000, 5000, 8000];
        if ((st.recover || 0) < waits.length) {
          const pos = position();
          st.hold = pos; $('#spin').hidden = false;
          setTimeout(() => { if (seq === viewSeq) start(pos); }, waits[st.recover || 0]);
          st.recover = (st.recover || 0) + 1;
          return;
        }
        if (burnNeeded()) { st.burnFailed = true; st.recover = 0; toast(t('subBurnFailed'), 8000); start(position()); return; }
        toast(t('playFailed', { d: (data.details || data.type) + (data.response && data.response.code ? ' (' + data.response.code + ')' : '') }), 10000);
      });
    } else if (vid.canPlayType('application/vnd.apple.mpegurl')) {
      vid.src = streamURL();
      vid.addEventListener('loadedmetadata', function once() { vid.removeEventListener('loadedmetadata', once); vid.currentTime = at; autoPlay(); });
    } else {
      toast(t('cantPlay'), 8000);
    }
  }
  function restart() { const at = st.pending != null ? st.pending : position(); st.pending = null; start(at); }
  function seekTo(target) {
    const dur = durMs / 1000;
    target = Math.max(0, dur ? Math.min(dur - 2, target) : target);
    vid.currentTime = target;
  }
  let seekTimer = null;
  function seekBy(delta) {
    const from = st.pending != null ? st.pending : position();
    st.pending = Math.max(0, from + delta);
    updateUI();
    clearTimeout(seekTimer);
    seekTimer = setTimeout(() => { const target = st.pending; st.pending = null; seekTo(target); }, 550);
    wake(1500); /* after skipping, the controls get out of the way quickly */
  }
  function doSkip() {
    if (st.nf && nextFilm && (st.nfSel || !st.skip)) { goNextFilm(); return; }
    if (st.skip === 'intro') { st.pending = null; seekTo(intro.endTimeOffset / 1000); return; }
    if (st.skip === 'next' && nextEp) { goNext(); return; }
    if (st.skip === 'credits') { if (credits.endTimeOffset && credits.endTimeOffset < durMs - 5000) seekTo(credits.endTimeOffset / 1000); else back(); }
  }
  function togglePlay() {
    if (vid.paused) vid.play().catch(() => {}); else vid.pause();
    updateUI();
    wake();
  }
  function wake(ms) {
    pl.classList.remove('idle');
    clearTimeout(st.idleTimer);
    st.idleTimer = setTimeout(() => {
      /* paused too: you often pause to look at the picture, so the controls get out of the way (any key brings them back) */
      if (!st.info && !st.syncBar && !modalOpen() && seq === viewSeq) { pl.classList.add('idle'); st.skFocus = false; pl.classList.remove('skfocus'); }
    }, ms || 3200);
  }
  function setInfo(on) {
    st.info = on;
    $('#info').hidden = !on;
    refreshStatic();
    if (on) fitAbout();
    wake();
    updateUI();
  }
  /* The summary fills its column down to the level of "All cast & crew", so both buttons line up;
     "Show more" only appears when the text doesn't fit, and opens the full text on its own page. */
  function fitAbout() {
    const p = $('#about'), more = $('#more'), cb = $('#info [data-key="allcast"]');
    if (!p) return;
    const lh = parseFloat(getComputedStyle(p).lineHeight) || 33;
    const lab = p.previousElementSibling;
    /* measure the row without the summary, so the other columns decide its height */
    p.style.display = 'none';
    const k = lab.getBoundingClientRect().height / (lab.offsetHeight || 1) || 1;
    let room = 4 * lh;
    if (cb && cb.offsetParent) room = Math.max(room, (cb.getBoundingClientRect().top - lab.getBoundingClientRect().bottom) / k - 28);
    p.style.display = '';
    p.style.webkitLineClamp = 'unset'; p.style.maxHeight = 'none';
    const full = p.scrollHeight;
    if (full <= room + 2) { p.style.maxHeight = ''; more.style.visibility = 'hidden'; return; }
    const lines = Math.max(2, Math.floor(room / lh));
    p.style.webkitLineClamp = String(lines);
    p.style.maxHeight = (lines * lh) + 'px';
    more.style.visibility = '';
  }
  function toggleMore() {
    const wasPlaying = !vid.paused;
    vid.pause();
    const el = openModal('<div class="fullhead"><div class="htitle"><button type="button" class="crumb f" data-key="crumb" data-act="' + A(() => closeModal()) + '">' + ICON.back + esc(t('back')) + '</button></div>' + clockHTML() + '</div>' +
      '<div class="aboutbody"><h1>' + esc(bigTitle) + '</h1>' +
      '<span class="psub">' + esc((crumbP ? crumbP + ' · ' : '') + bigSub) + '</span>' +
      '<p class="abouttext">' + esc(m.summary || '') + '</p>' +
      '<button type="button" class="btn f" data-default data-key="closeabout" data-act="' + A(() => closeModal()) + '">' + ICON.back + esc(t('back')) + '</button></div>', 'closeabout', true);
    el.classList.add('aboutpage');
    el._onclose = () => { if (wasPlaying && seq === viewSeq) vid.play().catch(() => {}); };
  }

  /* ---------- subtitle timing: Plex Auto-sync, by hand, or lined up to another subtitle ---------- */
  const textish = (x) => !!x && (!!x.ext || /^(srt|subrip|vtt|webvtt|ass|ssa|mov_text|tx3g|text)$/i.test(x.codec || ''));
  /* A stream that hangs (typically after a pause) is not patched up in place: the whole player starts over
     at the same spot, exactly like backing out and pressing play again, which is what reliably works on the TV. */
  const freshPlayer = (at) => {
    const n = (opts.reloads || 0) + 1;
    if (n > 3) return false;
    st.hold = at; $('#spin').hidden = false;
    current.args = [m.ratingKey, Object.assign({}, queue ? { queue: opts.queue } : {}, { at: at, reloads: n })]; current.focusKey = null; run();
    return true;
  };
  const reloadAt = (extra) => {
    const at = position();
    vid.pause();
    st.hold = at; $('#spin').hidden = false;
    current.args = [m.ratingKey, Object.assign({ at: at }, extra || {})]; current.focusKey = null; run();
  };
  function timingOpts() {
    const cur = subs.find((x) => x.id === st.subId);
    const v = cur ? subSyncGet(m.ratingKey, cur.id) : null;
    const pieces = v && (v.segs.length > 1 || v.segs[0].o || v.segs[0].k !== 1);
    return {
      auto: autoSyncOn(), autoAvail: subs.some(canAuto), autoIds: st.autoSynced,
      onAuto: () => { store.set(userKey('subAutoSync'), !autoSyncOn()); closeModal(true); reloadAt(); },
      canSync: !!cur && textish(cur), hasSub: !!cur,
      offText: v ? (v.o ? syncText(v.o) : '') + (pieces ? (v.o ? ' · ' : '') + t('syncRefShort') : '') : '',
      refAvail: !!cur && subs.some((x) => x.id !== cur.id && textish(x)),
      hand: () => { closeModal(true); ensureDrawn('hand'); },
      ref: () => { closeModal(true); ensureDrawn('ref'); }
    };
  }
  /* syncing needs the app to draw the subtitle; one the server was burning in is switched over first */
  function ensureDrawn(what) {
    if (st.cuesRaw.length && textSub(st.subId)) { if (what === 'hand') startSyncBar(); else openRefSync(); return; }
    st.drawIds.add(st.subId);
    store.set('subdraw.' + m.ratingKey, Array.from(st.drawIds));
    toast(t('syncPrep'), 4000);
    reloadAt({ syncOpen: what });
  }
  function startSyncBar() {
    if (!st.cuesRaw.length) { toast(t('syncNoText'), 5000); return; }
    const v = subSyncGet(m.ratingKey, st.subId);
    st.syncBar = { was: JSON.stringify(v), v: v };
    clearTimeout(st.idleTimer);
    pl.classList.add('idle', 'syncing');
    pl.insertAdjacentHTML('beforeend', '<div class="synchint" id="synchint">' + esc(t('syncHint')) + '</div><div class="syncbar" id="syncbar"></div>');
    drawSyncBar();
  }
  function drawSyncBar(lit) {
    const b = $('#syncbar');
    if (!b || !st.syncBar) return;
    const v = st.syncBar.v, cur = subs.find((x) => x.id === st.subId);
    const pieces = v.segs.length > 1 || v.segs[0].o || v.segs[0].k !== 1;
    const cell = (key, html, cls) => '<div class="' + (cls || '') + (lit === key ? ' on' : '') + '">' + html + '</div>';
    b.innerHTML = cell('', esc(t('syncTitle')) + '<small>' + esc(cur ? subLangName(cur) : '') + (pieces ? ' · ' + esc(t('syncRefShort')) : '') + '</small>', 'ttl') +
      cell('e', ICON.back + esc(t('syncEarlier'))) +
      cell('', '<b>' + esc(syncText(v.o)) + '</b><small>' + esc(v.o ? t(v.o > 0 ? 'syncIsLater' : 'syncIsEarlier', { s: Math.abs(Math.round(v.o * 10) / 10).toFixed(1) }) : t('syncAsFile')) + '</small>', 'val') +
      cell('l', esc(t('syncLater')) + ICON.next) +
      cell('', '<small>▲ ▼</small>' + esc(t('syncBig')), 'kb') +
      cell('', '<small>OK</small>' + esc(t('syncSave')), 'kb');
  }
  let syncLitT = null;
  function nudgeSync(d) {
    const v = st.syncBar.v;
    v.o = Math.round((v.o + d) * 10) / 10;
    subSyncSet(m.ratingKey, st.subId, v); applySync();
    drawSyncBar(d < 0 ? 'e' : 'l');
    clearTimeout(syncLitT); syncLitT = setTimeout(() => drawSyncBar(), 220);
  }
  function endSyncBar(save) {
    if (!st.syncBar) return;
    if (!save) subSyncSet(m.ratingKey, st.subId, JSON.parse(st.syncBar.was));
    st.syncBar = null;
    ['#syncbar', '#synchint'].forEach((q) => { const e = $(q, pl); if (e) e.remove(); });
    pl.classList.remove('syncing');
    applySync();
    if (save) toast(t('syncSaved'), 3000);
  }
  function openRefSync() {
    const cur = subs.find((x) => x.id === st.subId);
    const cands = subs.filter((x) => x.id !== st.subId && textish(x));
    if (!cur || !cands.length) { toast(t('syncNoRef'), 5000); return; }
    openModal(sheetHeader(t('syncRefTitle'), subLangName(cur)) + '<p class="sheettext">' + esc(t('syncRefNote', { l: subLangName(cur) })) + '</p><div class="optlist">' +
      cands.map((x) => { const r = subRow(x); return optionRow('sr-' + x.id, subLangName(x), r.tags, false, A(() => runRefSync(x)), r.sub); }).join('') + '</div>', 'sr-' + cands[0].id);
    pl.classList.remove('idle');
  }
  async function runRefSync(ref) {
    closeModal(true);
    const id = st.subId;
    toast(t('syncWorking', { l: subLangName(ref) }), 6000);
    let res = null;
    try {
      const txt = await subText(ref, true);
      const rc = parseVTT(toVTT(txt || ''));
      await sleep(30);
      res = rc.length ? subAlign(st.cuesRaw, rc) : null;
    } catch (e) { res = null; }
    if (seq !== viewSeq || id !== st.subId) return;
    if (!res || res.matched < Math.max(8, res.total * 0.25)) { toast(t('syncRefFail', { l: subLangName(ref) }), 8000); return; }
    const before = subSyncGet(m.ratingKey, id);
    subSyncSet(m.ratingKey, id, { o: 0, segs: res.segs });
    applySync();
    const speed = Math.abs(res.k - 1) > 0.0001 ? ', ' + t('syncSpeed', { p: Math.abs((res.k - 1) * 100).toFixed(1) }) : '';
    const el = openModal(sheetHeader(t('syncRefTitle'), subLangName(subs.find((x) => x.id === id))) + '<span class="label">' + esc(t('syncResult')) + '</span><div class="optlist">' +
      optionRow('srk', t('syncKeep', { o: syncText(res.o) }) + speed, [], false, A(() => { closeModal(); toast(t('syncSaved'), 3000); }),
        t('syncStats', { n: res.matched, m: res.total }) + (res.shifts ? ' · ' + t('syncShifts', { n: res.shifts }) : '')) +
      optionRow('sru', t('syncUndo'), [], false, A(() => { subSyncSet(m.ratingKey, id, before); applySync(); closeModal(); })) + '</div>', 'srk');
    pl.classList.remove('idle');
    return el;
  }
  function openSubs() {
    openSubPicker({
      ratingKey: m.ratingKey, part: part, subs: subs, guided: !st.subId && subNeedsGuide(m.ratingKey, subs),
      timing: timingOpts(),
      onChosen: (id, downloaded) => {
        /* Changing subtitles restarts the player from scratch at the same spot: the same path as opening
           the episode again, which is the one that works reliably. After a download the server needs a
           moment before it serves the file again, so wait a little first. */
        const at = position();
        vid.pause();
        st.hold = at; $('#spin').hidden = false;
        const go2 = () => { if (seq !== viewSeq) return; current.args = [m.ratingKey, { at: at }]; current.focusKey = null; run(); };
        if (downloaded) { toast(t('subPreparing'), 3500); setTimeout(go2, 3000); } else go2();
      }
    });
    pl.classList.remove('idle');
  }
  function toVTT(txt) {
    txt = String(txt || '').replace(/\r/g, '').replace(/^\uFEFF/, '');
    if (/^WEBVTT/.test(txt)) return txt;
    if (/^\[Script Info\]/m.test(txt)) {
      /* ASS/SSA: keep the dialogue text and timing, drop the styling */
      const ts = (x) => { const m = /(\d+):(\d\d):(\d\d)[.:](\d\d)/.exec(x); return m ? String(m[1]).padStart(2, '0') + ':' + m[2] + ':' + m[3] + '.' + m[4] + '0' : '00:00:00.000'; };
      const fmt = (/^Format:\s*(.*)$/m.exec(txt.split(/\[Events\]/)[1] || '') || [])[1];
      const cols = fmt ? fmt.split(',').map((c) => c.trim().toLowerCase()) : ['layer', 'start', 'end', 'style', 'name', 'marginl', 'marginr', 'marginv', 'effect', 'text'];
      const iS = cols.indexOf('start'), iE = cols.indexOf('end'), iT = cols.indexOf('text');
      const cues = txt.split('\n').filter((l) => /^Dialogue:/.test(l)).map((l) => {
        const parts = l.replace(/^Dialogue:\s*/, '').split(',');
        const text = parts.slice(iT).join(',').replace(/\{[^}]*\}/g, '').replace(/\\N/gi, '\n').replace(/\\h/g, ' ').trim();
        return text ? ts(parts[iS]) + ' --> ' + ts(parts[iE]) + '\n' + text : '';
      }).filter(Boolean);
      return 'WEBVTT\n\n' + cues.join('\n\n');
    }
    return 'WEBVTT\n\n' + txt.replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g, '$1.$2');
  }
  /* Text subtitles are drawn by the app itself (TVs do not reliably show <track> subtitles).
     If the server cannot hand over the file, the subtitle is burned into the picture instead. */
  function parseVTT(vtt) {
    const sec = (x) => { const m = /(?:(\d+):)?(\d\d):(\d\d)[.,](\d{1,3})/.exec(x); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4].padEnd(3, '0')) / 1000 : 0; };
    return vtt.split(/\n\s*\n/).map((block) => {
      const lines = block.split('\n');
      const i = lines.findIndex((l) => l.includes('-->'));
      if (i < 0) return null;
      const se = lines[i].split('-->');
      const text = lines.slice(i + 1).join('\n').replace(/<[^>]+>/g, '').trim();
      return text ? { a: sec(se[0]), b: sec(se[1]), text: text } : null;
    }).filter(Boolean).sort((x, y) => x.a - y.a);
  }
  let lastCue = '', lastCue2 = '';
  function drawCue() {
    const el = $('#psubs');
    if (!el) return;
    const now = vid.currentTime || 0;
    const el2 = $('#psubs2');
    const txt2 = st.cues2.length ? st.cues2.filter((c) => now >= c.a && now <= c.b).map((c) => c.text).join('\n') : '';
    if (el2 && txt2 !== lastCue2) { lastCue2 = txt2; el2.innerHTML = txt2 ? txt2.split('\n').map((l) => '<span>' + esc(l) + '</span>').join('<br>') : ''; }
    const txt = st.cues.filter((c) => now >= c.a && now <= c.b).map((c) => c.text).join('\n');
    if (txt === lastCue) return;
    lastCue = txt;
    el.innerHTML = txt ? txt.split('\n').map((l) => '<span>' + esc(l) + '</span>').join('<br>') : '';
  }
  /* the saved timing on top of the file's lines */
  function applySync() {
    const v = subSyncGet(m.ratingKey, st.subId);
    st.cues = st.cuesRaw.map((c) => ({ a: subSyncMap(c.a, v), b: subSyncMap(c.b, v), text: c.text }));
    lastCue = '\u0000'; drawCue();
  }
  /* a subtitle's text: downloaded, from its file (lined up by Plex when Auto-sync is on), or pulled out of the video */
  async function subText(s, auto) {
    if (s.extText) return s.extText;
    if (s.key) {
      if (auto && autoSyncOn() && canAuto(s)) {
        try {
          const txt = await fetchText(pmsURL(String(s.key).replace(/^(\/library\/streams\/\d+)$/, '$1.srt'), { format: 'srt', autoAdjustSubtitle: 1 }), { timeout: 30000, accept: '*/*' });
          if (/-->/.test(txt)) { st.autoSynced.add(s.id); return txt; }
        } catch (e) { /* not lined up: the file as it is */ }
      }
      return await fetchText(pmsURL(s.key), { timeout: 25000, accept: '*/*' });
    }
    const ck = m.ratingKey + ':' + s.id;
    const saved = sub2Store(ck);
    if (saved) return saved;
    toast(t('sub2Extracting'), 7000);
    const sess = newSession(), play = newSession();
    const who = { 'X-Plex-Client-Identifier': clientId + '-subs', 'X-Plex-Client-Profile-Name': 'Web', 'X-Plex-Platform': 'Chrome', 'X-Plex-Session-Identifier': play };
    const common = Object.assign({
      hasMDE: 1, path: '/library/metadata/' + m.ratingKey, mediaIndex: 0, partIndex: 0, fastSeek: 1,
      directPlay: 1, directStream: 1, directStreamAudio: 1, subtitleSize: 100, audioBoost: 100, videoQuality: 100,
      videoResolution: '4096x2160', location: S.server.local ? 'lan' : 'wan', mediaBufferSize: 50000,
      session: sess, subtitles: 'sidecar', subtitleStreamID: s.id
    }, /^(ass|ssa)$/i.test(s.codec || '') ? { advancedSubtitles: 'text' } : {}, who);
    try { await fetch(pmsURL('/library/parts/' + part.id, { subtitleStreamID: s.id, allParts: 1 }), { method: 'PUT' }); } catch (e) { /* ignore */ }
    try {
      await fetchText(pmsURL('/video/:/transcode/universal/decision', Object.assign({}, common, { protocol: 'hls' })), { timeout: 20000 });
      const txt = await fetchText(pmsURL('/subtitles/:/transcode/universal/start', Object.assign({}, common, { protocol: 'http', copyts: 1, offset: 0 })), { timeout: 180000, accept: '*/*' });
      if (/-->|Dialogue:/.test(txt)) sub2Store(ck, txt);
      return txt;
    } finally {
      serverPick = null;
      await syncServerStreams();
      fetch(pmsURL('/video/:/transcode/universal/stop', Object.assign({ session: sess }, who))).catch(() => {});
    }
  }
  async function applyTrack() {
    st.cues = []; st.cuesRaw = []; lastCue = '\u0000'; drawCue();
    const id = st.subId;
    const s = textSub(id);
    if (!s) return;
    try {
      const txt = await subText(s, true);
      if (id !== st.subId || seq !== viewSeq) return;
      st.cuesRaw = parseVTT(toVTT(txt));
      if (!st.cuesRaw.length) throw new Error('empty');
      applySync();
      if (st.autoSynced.has(id)) refreshStatic();
    } catch (e) {
      if (id !== st.subId || seq !== viewSeq) return;
      st.noText.add(id);
      toast(t('subLoadFailed') + (e.status ? ' (' + e.status + ')' : '') + ' ' + t('subBurnInstead'), 7000);
      start(position());
    }
  }
  /* Dual subtitles: a second, text-based subtitle shown at the top of the picture, on top of the normal one. */
  const textCodec = (x) => /^(srt|subrip|vtt|webvtt|ass|ssa|mov_text|tx3g|text)$/i.test(x.codec || '');
  async function loadSub2() {
    st.cues2 = []; lastCue2 = '\u0000'; drawCue();
    const id = st.sub2Id;
    const s2 = subs.find((x) => x.id === id);
    if (!s2) return;
    const cacheKey = m.ratingKey + ':' + id;
    const stale = () => id !== st.sub2Id || seq !== viewSeq;
    const use = (txt) => {
      const cues = parseVTT(toVTT(txt));
      if (!cues.length) return false;
      sub2Cache.set(cacheKey, cues);
      sub2Store(cacheKey, txt);
      if (!stale()) { st.cues2 = cues; drawCue(); }
      return true;
    };
    if (s2.extText) { use(s2.extText); return; }
    if (sub2Cache.has(cacheKey)) { st.cues2 = sub2Cache.get(cacheKey); drawCue(); return; }
    const saved = sub2Store(cacheKey);
    if (saved && use(saved)) return;
    const fails = [];
    /* 1) subtitles that exist as files (downloaded or next to the video) come straight from the server */
    if (s2.key) {
      for (let i = 0; i < 2 && !stale(); i++) {
        try { if (use(await fetchText(pmsURL(s2.key), { timeout: 25000, accept: '*/*' }))) return; fails.push('empty'); }
        catch (e) { fails.push(e.status || 'net'); }
        if (i === 0) await sleep(2500);
      }
    }
    if (stale()) return;
    /* 2) subtitles inside the video file: the server pulls the whole track out as text in the background
       (the same way Plex's own apps do it). Playback keeps going; this can take a minute or two. */
    toast(t('sub2Extracting'), 7000);
    const sess = newSession(), play = newSession();
    const who = { 'X-Plex-Client-Identifier': clientId + '-subs', 'X-Plex-Client-Profile-Name': 'Web', 'X-Plex-Platform': 'Chrome', 'X-Plex-Session-Identifier': play };
    const common = Object.assign({
      hasMDE: 1, path: '/library/metadata/' + m.ratingKey, mediaIndex: 0, partIndex: 0, fastSeek: 1,
      directPlay: 1, directStream: 1, directStreamAudio: 1, subtitleSize: 100, audioBoost: 100, videoQuality: 100,
      videoResolution: '4096x2160', location: S.server.local ? 'lan' : 'wan', mediaBufferSize: 50000,
      session: sess, subtitles: 'sidecar', subtitleStreamID: s2.id
    }, /^(ass|ssa)$/i.test(s2.codec || '') ? { advancedSubtitles: 'text' } : {}, who);
    /* the server extracts whichever subtitle is selected on the file, so select this one for a moment */
    try { await fetch(pmsURL('/library/parts/' + part.id, { subtitleStreamID: s2.id, allParts: 1 }), { method: 'PUT' }); } catch (e) { /* ignore */ }
    let ok = false;
    try {
      await fetchText(pmsURL('/video/:/transcode/universal/decision', Object.assign({}, common, { protocol: 'hls' })), { timeout: 20000 });
      const txt = await fetchText(pmsURL('/subtitles/:/transcode/universal/start', Object.assign({}, common, { protocol: 'http', copyts: 1, offset: 0 })), { timeout: 180000, accept: '*/*' });
      ok = use(txt);
      if (!ok) fails.push('empty');
    } catch (e) { fails.push(e.status || (e.name === 'AbortError' ? 'timeout' : 'net')); }
    finally {
      /* put the file's normal subtitle selection back */
      serverPick = null;
      await syncServerStreams();
      fetch(pmsURL('/video/:/transcode/universal/stop', Object.assign({ session: sess }, who))).catch(() => {});
    }
    if (ok) { if (!stale()) toast(t('sub2Ready'), 3000); return; }
    if (stale()) return;
    st.sub2Id = 0; store.set('sub2.' + m.ratingKey, 0); refreshStatic();
    toast(t('sub2Failed') + ' [' + Array.from(new Set(fails)).join(', ') + ']', 12000);
  }
  function openSub2() {
    const usable = subs.filter(textCodec);
    const other = subs.filter((x) => !textCodec(x));
    const pick = (id) => { closeModal(); st.sub2Id = id; store.set('sub2.' + m.ratingKey, id); refreshStatic(); loadSub2(); };
    openModal(sheetHeader(t('sub2'), t('sub2Note')) + '<div class="optlist">' +
      optionRow('s2-0', t('off'), [], !st.sub2Id, A(() => pick(0))) +
      usable.map((x) => { const r = subRow(x); return optionRow('s2-' + x.id, subLangName(x), r.tags, st.sub2Id === x.id, A(() => pick(x.id)), r.sub); }).join('') + '</div>' +
      '<div class="optlist"><div class="subrow dlrow-sub f" data-key="s2-dl" data-act="' + A(() => openSubPicker({
        ratingKey: m.ratingKey, part: part, subs: subs, second: true,
        onSecond: (added) => { toast(t('subPreparing'), 3500); setTimeout(() => { if (seq === viewSeq) pick(added.id); }, 2500); }
      })) + '"><span class="chk">' + ICON.download + '</span><span class="lang">' + esc(t('downloadSubs')) + '<small>' + esc(t('sub2DlNote')) + '</small></span></div></div>' +
      (other.length ? '<p class="sheettext">' + esc(t('sub2Images', { n: other.length })) + '</p>' : ''), 's2-' + (st.sub2Id || 0));
    pl.classList.remove('idle');
  }
  function openAudio() {
    openModal(sheetHeader(t('audioTracks'), t('onFile')) + '<div class="optlist">' + audios.map((a) => {
      const tags = [];
      if (a.codec) tags.push(String(a.codec).toUpperCase());
      if (a.channels) tags.push(a.channels >= 8 ? '7.1' : a.channels >= 6 ? '5.1' : a.channels === 2 ? 'STEREO' : a.channels + 'CH');
      if (/commentary/i.test(a.title || a.displayTitle || '')) tags.push(t('commentary'));
      return optionRow('aud-' + a.id, a.language || a.displayTitle || '?', tags, a.id === st.audioId, A(() => chooseAudio(a.id)), a.title || a.displayTitle || '');
    }).join('') + '</div>', 'aud-' + st.audioId);
    pl.classList.remove('idle');
  }
  function openQuality() {
    pickQuality(st.quality, (id) => { st.quality = id; closeModal(); restart(); }, st.direct ? t('directPlay') : t('transcoding'),
      '<span class="label">' + esc(t('directPlay')) + '</span><div class="optlist">' +
      optionRow('fd', t('forceDirect'), [], S.forceDirect, A(() => { S.forceDirect = !S.forceDirect; store.set('forceDirect', S.forceDirect); st.quality = 'orig'; closeModal(); restart(); }), t('forceDirectNote')) + '</div>');
    pl.classList.remove('idle');
  }
  async function chooseSub(id) {
    closeModal();
    if (id === st.subId) return;
    const at = position();
    st.subId = id;
    store.set('sub.' + m.ratingKey, id);
    start(at);
  }
  async function chooseAudio(id) {
    closeModal();
    if (id === st.audioId) return;
    const at = position();
    try { await fetch(pmsURL('/library/parts/' + part.id, { audioStreamID: id, allParts: 1 }), { method: 'PUT' }); } catch (e) { /* ignore */ }
    st.audioId = id;
    start(at);
  }

  /* progress reporting so Continue Watching stays in sync */
  let lastReport = 0;
  function report(state) {
    const ms = Math.floor(position() * 1000);
    if (!ms) return;
    fetch(pmsURL('/:/timeline', { ratingKey: m.ratingKey, key: '/library/metadata/' + m.ratingKey, state: state, time: ms, duration: durMs })).catch(() => {});
  }
  vid.addEventListener('timeupdate', drawCue);

  vid.addEventListener('seeked', drawCue);
  const cueTimer = setInterval(() => { if ((st.cues.length || st.cues2.length) && !vid.paused) drawCue(); }, 150);
  let lastT = -1, stuckFor = 0, goodFor = 0;
  const ticker = setInterval(() => {
    updateUI();
    /* the picture stands still while playing (the TV lost the stream, often after a pause): a fresh stream at the same spot */
    const ct = vid.currentTime || 0;
    if (!vid.paused && !vid.seeking && st.hold == null && !modalOpen()) {
      if (Math.abs(ct - lastT) < 0.05) stuckFor += 500; else { stuckFor = 0; goodFor += 500; if (goodFor > 30000) opts.reloads = 0; }
      if (durMs && ct * 1000 >= durMs - 2500 && stuckFor >= 1500) { stuckFor = 0; if (!st.endedDone) vid.dispatchEvent(new Event('ended')); }
      else if (stuckFor >= 5000) { stuckFor = 0; if (freshPlayer(ct || position())) toast(t('streamResume'), 3000); }
    } else stuckFor = 0;
    lastT = ct;
    if (Date.now() - lastReport > 10000 && !vid.paused && st.hold == null) { lastReport = Date.now(); report('playing'); }
  }, 500);

  vid.addEventListener('playing', () => { st.retried = false; clearTimeout(st.stallT); st.stalls = 0; st.recover = 0; st.hold = null; $('#spin').hidden = true; updateUI(); wake(); });
  vid.addEventListener('seeked', () => { st.hold = null; updateUI(); });
  vid.addEventListener('waiting', () => { $('#spin').hidden = false; });
  vid.addEventListener('pause', () => { updateUI(); if (st.hold == null) { report('paused'); st.pausedAt = Date.now(); } wake(1500); });
  /* After a long pause the server has often closed the converted stream, and the TV can sit waiting a long time.
     Resuming after more than a minute starts a fresh stream at the same spot right away; a stream that
     still hangs for 10 seconds after pressing play is restarted the same way. */
  vid.addEventListener('play', () => {
    const was = st.pausedAt; st.pausedAt = 0;
    clearTimeout(st.stallT);
    /* pressed play after a pause and the picture hasn't moved 4 seconds later: start over at this spot */
    const from = vid.currentTime;
    if (was) st.stallT = setTimeout(() => { if (seq === viewSeq && !vid.paused && !vid.seeking && st.hold == null && Math.abs(vid.currentTime - from) < 0.2) { if (freshPlayer(position())) toast(t('streamResume'), 3000); } }, 4000);
  });
  vid.addEventListener('ended', async () => {
    if (st.endedDone) return;
    st.endedDone = true;
    report('stopped');
    try { await nextP; } catch (e) { /* none */ }
    if (seq !== viewSeq) return;
    if (queue && nextEp) { goNext(); return; }
    /* an episode with one after it: that one starts in a few seconds (OK now, Back to stop) */
    if (nextEp && m.type === 'episode') {
      toast(t('upNextIn', { s: (nextEp.index != null ? epCode(nextEp) + ' · ' : '') + (nextEp.title || '') }), 8000);
      st.skip = 'next'; const b = $('#skipbtn'); if (b) { b.hidden = false; b.innerHTML = esc(t('nextEpisode')) + ICON.next + '<small>OK</small>'; }
      st.upNextT = setTimeout(goNext, 8000);
      return;
    }
    /* a film with a sequel: it is offered for 20 seconds (OK plays it, Back leaves); it never starts by itself */
    if (nextFilm) {
      st.skip = null; $('#skipbtn').hidden = true;
      st.nf = true; st.nfSel = true; st.ended = true;
      const nb = $('#nextfilm'); nb.hidden = false; nb.style.right = '';
      nb.innerHTML = '<span><small class="up">' + esc(t('nextInSeries')) + '</small>' + esc(nextFilm.title) + '</span>' + ICON.next + '<small>OK</small>';
      pl.classList.add('nfsel');
      st.upNextT = setTimeout(() => { if (seq === viewSeq) back(); }, 20000);
      return;
    }
    back();
  });

  keyHandler = (e) => {
    const k = e.key;
    if (modalOpen()) return false;
    if (st.syncBar) {
      if (k === 'ArrowLeft') nudgeSync(-0.1);
      else if (k === 'ArrowRight') nudgeSync(0.1);
      else if (k === 'ArrowUp') nudgeSync(1);
      else if (k === 'ArrowDown') nudgeSync(-1);
      else if (k === 'Enter') endSyncBar(true);
      else if (k === 'Escape' || k === 'Backspace') endSyncBar(false);
      else if (k === ' ') togglePlay();
      return true;
    }
    if (k === ' ') { togglePlay(); return true; }
    const isBack = k === 'Escape' || k === 'Backspace';
    /* Back while "Skip intro / Skip credits / Next episode" is showing takes it away (and nothing else);
       during the countdown after an episode, or the sequel offer after a film, Back leaves the player as before */
    if (isBack && (st.skip || st.nf) && !st.upNextT && !st.info && !st.skFocus) {
      st.skipGone = st.skip || 'credits'; st.skipGoneAt = position() * 1000; st.skip = null; st.nf = false; st.nfSel = false;
      $('#skipbtn').hidden = true; $('#nextfilm').hidden = true; pl.classList.remove('nfsel');
      return true;
    }
    /* The skip buttons are reached with the arrows: with the controls hidden Left/Right picks between the sequel
       and "Skip credits"; with the controls showing, Up from the buttons row goes to them (Down goes back). */
    const skipOn = !!(st.skip || st.nf);
    if (st.skFocus && !skipOn) { st.skFocus = false; pl.classList.remove('skfocus'); }
    if (skipOn && !st.info && !pl.classList.contains('idle') && !st.skFocus && k === 'ArrowUp' && focused && focused.closest('.controls')) {
      st.skFocus = true; pl.classList.add('skfocus'); wake(8000); return true;
    }
    if (st.skFocus) {
      wake(8000);
      if (k === 'ArrowLeft' || k === 'ArrowRight') { if (st.nf && st.skip) { st.nfSel = k === 'ArrowLeft'; pl.classList.toggle('nfsel', st.nfSel); } return true; }
      if (k === 'Enter') { st.skFocus = false; pl.classList.remove('skfocus'); doSkip(); return true; }
      if (k === 'ArrowDown' || isBack) { st.skFocus = false; pl.classList.remove('skfocus'); return true; }
      return true;
    }
    if (st.nf && st.skip && pl.classList.contains('idle') && (k === 'ArrowLeft' || k === 'ArrowRight')) {
      st.nfSel = k === 'ArrowLeft'; pl.classList.toggle('nfsel', st.nfSel); return true;
    }
    if (st.ended && st.nf && k === 'Enter') { goNextFilm(); return true; }
    if (pl.classList.contains('idle')) {
      if (k === 'Escape' || k === 'Backspace') return false; /* controls hidden: Back leaves the player */
      /* skipping with the controls hidden selects the timeline, so further Left/Right keep skipping;
         the buttons are only walked through after opening the controls with OK, Up or Down */
      if (k === 'ArrowLeft') { setFocus($('#track'), true); seekBy(-10); return true; }
      if (k === 'ArrowRight') { setFocus($('#track'), true); seekBy(30); return true; }
      /* like the Plex app: the first press only brings up the controls (Play/Pause focused),
         a second press pauses; with no second press the controls hide again after a few seconds */
      if (k === 'ArrowDown') { setInfo(true); setFocus($('#pp'), true); return true; }
      /* while "Skip intro" / "Skip credits" is showing, OK skips */
      if (k === 'Enter' && (st.skip || st.nf)) { doSkip(); return true; }
      /* paused with the controls hidden: OK plays right away */
      if (k === 'Enter' && vid.paused) { setFocus($('#pp'), true); togglePlay(); return true; }
      wake(); setFocus($('#pp'), true); return true;
    }
    wake();
    const inInfo = focused && focused.closest('#info');
    if (focused && focused.id === 'track') {
      if (k === 'Enter') { togglePlay(); return true; }
      if (k === 'ArrowLeft') { seekBy(-10); return true; }
      if (k === 'ArrowRight') { seekBy(30); return true; }
    }
    if (k === 'ArrowDown') {
      if (!st.info && focused && focused.closest('.controls')) { setInfo(true); setFocus($('#more'), true); return true; }
      move('d');
      return true;
    }
    if (k === 'ArrowUp') {
      if (inInfo) { move('u'); return true; }
      if (focused && focused.closest('.controls') && st.info) { setInfo(false); return true; }
      return false;
    }
    if ((k === 'Escape' || k === 'Backspace') && st.info) { setInfo(false); setFocus($('#pp'), true); return true; }
    /* Back while the controls are showing over a playing video: just hide them */
    if ((k === 'Escape' || k === 'Backspace') && !vid.paused && !pl.classList.contains('idle')) { clearTimeout(st.idleTimer); pl.classList.add('idle'); return true; }
    return false;
  };
  pl.addEventListener('mousemove', wake);
  vid.addEventListener('loadedmetadata', function wtHook() { vid.removeEventListener('loadedmetadata', wtHook); if (typeof wtOnPlayer === 'function' && wtOnPlayer(vid, m.ratingKey)) { refreshStatic(); } });
  $('#skipbtn').addEventListener('click', (e) => { e.stopPropagation(); st.nfSel = false; doSkip(); });
  $('#nextfilm').addEventListener('click', (e) => { e.stopPropagation(); if (nextFilm) goNextFilm(); });
  $('#track').addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    st.pending = null;
    seekTo((e.clientX - r.left) / r.width * (durMs / 1000));
  });

  cleanup = () => {
    clearTimeout(st.upNextT);
    /* Home puts the episode you were on (or the next one, if you finished it) first in the spotlight */
    if (m.type === 'episode') {
      const pos = position() * 1000;
      const done = vid.ended || (durMs && (pos > durMs * 0.92 || (credits && pos >= credits.startTimeOffset)));
      lastPlayback = { key: String(m.ratingKey), show: String(m.grandparentRatingKey), next: nextEp ? String(nextEp.ratingKey) : null, done: !!done, at: Date.now() };
      const under = stack[stack.length - 1];
      if (done && nextEp && under && under.focusKey === 'e-' + m.ratingKey) under.focusKey = 'e-' + nextEp.ratingKey;
      /* Back goes to the show, on the episode to watch next (this one, or the next if it's finished):
         from Home (spotlight, Continue watching) and from an episode's own page alike */
      const ep = done && nextEp ? nextEp : m;
      const showPage = { fn: viewDetails, args: [m.grandparentRatingKey, { season: ep.parentIndex != null ? ep.parentIndex : m.parentIndex, ep: String(ep.ratingKey) }], focusKey: 'e-' + ep.ratingKey };
      const isShow = (x) => x && x.fn === viewDetails && !x.epKey && String(x.args[0]) === String(m.grandparentRatingKey);
      /* Back lands on the page of the episode you were watching (or the next one, once this is finished);
         the show sits underneath, on that episode, so another Back goes there and then to where you came from */
      const epPage = { fn: viewDetails, args: [String(ep.ratingKey)], focusKey: null };
      const onShow = (x) => { x.focusKey = showPage.focusKey; x.args = showPage.args; };
      if (m.grandparentRatingKey && current) {
        if (current.fn === viewDetails && current.epKey) {
          /* started from an episode's page: that page is replaced by the current episode's */
          if (isShow(stack[stack.length - 1])) onShow(stack[stack.length - 1]); else stack.push(showPage);
          current = epPage;
        } else if (isShow(current)) { onShow(current); stack.push(current); current = epPage; }
        else if (current.fn !== viewPlayer) { stack.push(current); stack.push(showPage); current = epPage; }
      }
    }
    stage.classList.remove('inplayer');
    if (typeof wtOnPlayerClosed === 'function') wtOnPlayerClosed(vid);
    clearInterval(ticker);
    clearInterval(cueTimer);
    clearTimeout(st.idleTimer);
    clearTimeout(seekTimer);
    report('stopped');
    if (st.hls) st.hls.destroy();
    vid.pause();
    vid.removeAttribute('src');
    vid.load();
    if (!st.direct) stopTranscode();
  };

  st.direct = true; /* so the first start() does not send a stop for a session that never ran */
  {
    const at0 = opts.fromStart ? 0 : opts.at != null ? opts.at : (m.viewOffset || 0) / 1000;
    start(at0);
    if (st.sub2Id) loadSub2();
  }
  applyTrack().then(() => {
    if (seq !== viewSeq || !opts.syncOpen) return;
    if (opts.syncOpen === 'hand') startSyncBar(); else openRefSync();
  });
  if (opts.info) {
    setInfo(true);
    initFocus(opts.focusKey || 'more');
    if (opts.castKey) openCast(opts.castKey);
  } else initFocus(opts.focusKey || 'pp');
  wake();
}

/* ---------- boot ---------- */
async function boot() {
  applyTheme();
  applyFont();
  if (!S.token) return replaceView(viewLogin);
  if (!S.account) loadAccount();
  if (S.server) {
    try {
      await getJSON(S.server.uri + '/identity?' + plexParams({ 'X-Plex-Token': S.server.token }), { timeout: 6000 });
      return replaceView(viewHome);
    } catch (e) { /* look the server up again */ }
  }
  replaceView(viewServers);
}
boot();
