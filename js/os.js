/* =====================================================================
   os.js — desktop shell: panel, whisker menu, window manager,
   virtual file system, notifications, boot / login / lock screens.
   ===================================================================== */
(function () {
  'use strict';
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = (tag, attrs = {}, html = '') => {
    const e = document.createElement(tag);
    for (const k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    if (html) e.innerHTML = html;
    return e;
  };
  const coarse = matchMedia('(pointer: coarse)').matches;
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  /* ------------------------------------------------------------------
     Icons
     ------------------------------------------------------------------ */
  const W = 'fill="#fff" fill-opacity=".88"';
  const folder = emblem => `<path d="M5 9.5A2.5 2.5 0 0 1 7.5 7h11l3.6 3.6h18.4A2.5 2.5 0 0 1 43 13.1V17H5z" fill="#1f56c2"/><path d="M5 15.5A2.5 2.5 0 0 1 7.5 13h33A2.5 2.5 0 0 1 43 15.5v23A2.5 2.5 0 0 1 40.5 41h-33A2.5 2.5 0 0 1 5 38.5z" fill="#3b7ff0"/><path d="M7.5 13h33A2.5 2.5 0 0 1 43 15.5V17H5v-1.5A2.5 2.5 0 0 1 7.5 13z" fill="#6aa3ff"/>${emblem || ''}`;
  const doc = (band, glyph) => `<path d="M11 4h18l9 9v31H11z" fill="#eef1f6"/><path d="M29 4v9h9z" fill="#c3cad6"/>${band ? `<rect x="11" y="31" width="27" height="10" fill="${band}"/>` : ''}<path d="M16 17h13M16 21.5h17M16 26h15" stroke="#8892a3" stroke-width="2"/>${glyph || ''}`;
  /* GOOB mascot: hexagon head with goblin ears; `face` is drawn on top */
  const goblin = (fill, stroke, sw, face) =>
    `<g fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round">` +
    `<path d="M35 19.5Q41.5 16.5 47 9Q44 22.5 35 30z"/><path d="M13 19.5Q6.5 16.5 1 9Q4 22.5 13 30z"/>` +
    `<path d="M24 11l13 7.5v15L24 41l-13-7.5v-15z"/></g>${face}`;
  const BIG = {
    folder: folder(),
    'folder-home': folder(`<path d="M24 21.5l-8 6.5h2.2v8h4.3v-5h3v5h4.3v-8H32z" ${W}/>`),
    'folder-code': folder(`<path d="M20 23l-5 5 5 5M28 23l5 5-5 5" stroke="#fff" stroke-opacity=".9" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    'folder-web': folder(`<circle cx="24" cy="28" r="7" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2"/><path d="M17 28h14M24 21c-3 3.5-3 10.5 0 14M24 21c3 3.5 3 10.5 0 14" stroke="#fff" stroke-opacity=".9" stroke-width="1.6" fill="none"/>`),
    'folder-locked': folder(`<rect x="19" y="26" width="10" height="8" rx="1.5" ${W}/><path d="M21 26v-2.5a3 3 0 0 1 6 0V26" stroke="#fff" stroke-opacity=".9" stroke-width="2" fill="none"/>`),
    text: doc(),
    md: doc('#367bf0', `<path d="M15 39v-6l3 3 3-3v6M27 33v6M24.5 36.5L27 39l2.5-2.5" stroke="#fff" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`),
    html: doc('#e8702a', `<path d="M20 33l-3 3 3 3M29 33l3 3-3 3" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`),
    script: doc('#2fb170', `<path d="M17 33.5l3 2.5-3 2.5M23 39h7" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`),
    pdf: doc('#d93a3f', `<text x="24.5" y="39" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="7.5" fill="#fff">PDF</text>`),
    url: doc('#7c5cff', `<path d="M22 37.5l-1.5 1.5a2.5 2.5 0 0 1-3.5-3.5l2.5-2.5a2.5 2.5 0 0 1 3.5 0M27 33.5l1.5-1.5a2.5 2.5 0 0 1 3.5 3.5L29.5 38a2.5 2.5 0 0 1-3.5 0" stroke="#fff" stroke-width="1.6" fill="none"/>`),
    contact: `<rect x="6" y="10" width="36" height="28" rx="3" fill="#e9edf4"/><circle cx="17" cy="21" r="4.5" fill="#367bf0"/><path d="M10 32a7 7 0 0 1 14 0z" fill="#367bf0"/><path d="M28 19h9M28 24h9M28 29h6" stroke="#8892a3" stroke-width="2"/>`,
    terminal: `<rect x="4" y="7" width="40" height="34" rx="4" fill="#1b1d24" stroke="#454b58" stroke-width="1.5"/><path d="M4 11a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v2H4z" fill="#30343f"/><path d="M11 21l6 5-6 5" stroke="#3ddc84" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 32h11" stroke="#e3e6ec" stroke-width="3" stroke-linecap="round"/>`,
    files: `<path d="M4 10a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#1f56c2"/><path d="M8 15h32v20H8z" fill="#eef1f6"/><path d="M4 21h40v17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#3b7ff0"/><circle cx="31" cy="30" r="5" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M34.5 33.5L38 37" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`,
    drive: `<rect x="5" y="13" width="38" height="22" rx="4" fill="#a4adbc"/><rect x="5" y="25" width="38" height="10" rx="3" fill="#6c7586"/><rect x="10" y="29" width="16" height="2.5" rx="1" fill="#4b5262"/><circle cx="36" cy="30" r="2" fill="#3ddc84"/>`,
    trash: `<rect x="10" y="10" width="28" height="5" rx="1.5" fill="#b9c1ce"/><rect x="19.5" y="6" width="9" height="5" rx="1.5" fill="#b9c1ce"/><path d="M12.5 16h23l-2 25.5a2.2 2.2 0 0 1-2.2 2H16.7a2.2 2.2 0 0 1-2.2-2z" fill="#8a93a4"/><path d="M19.5 21v17M24 21v17M28.5 21v17" stroke="#5d6576" stroke-width="2" stroke-linecap="round"/>`,
    browser: `<circle cx="24" cy="24" r="19" fill="#2563d9"/><circle cx="24" cy="24" r="19" fill="none" stroke="#7fb0ff" stroke-width="1.5"/><path d="M5 24h38M24 5c-7 7-7 31 0 38M24 5c7 7 7 31 0 38M8.5 14h31M8.5 34h31" stroke="#b8d3ff" stroke-width="1.6" fill="none"/>`,
    mail: `<rect x="4" y="10" width="40" height="28" rx="3.5" fill="#e9edf4"/><path d="M6 13l18 13.5L42 13" stroke="#367bf0" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M6 36l13-12M42 36L29 24" stroke="#c0c8d6" stroke-width="2"/>`,
    monitor: `<rect x="4" y="7" width="40" height="28" rx="3" fill="#1b1d24" stroke="#454b58" stroke-width="1.5"/><path d="M9 28l6-8 5 4 6-11 5 7 8-5" stroke="#3ddc84" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><rect x="19" y="36" width="10" height="4" fill="#6c7586"/><rect x="14" y="39.5" width="20" height="3" rx="1.5" fill="#8a93a4"/>`,
    gear: `<circle cx="24" cy="24" r="14" fill="none" stroke="#9aa3b2" stroke-width="7" stroke-dasharray="5.5 5.5"/><circle cx="24" cy="24" r="11.5" fill="#9aa3b2"/><circle cx="24" cy="24" r="5" fill="#1b1d24"/>`,
    lock: `<rect x="10" y="20" width="28" height="22" rx="3" fill="#e5b13a"/><path d="M16 20v-5a8 8 0 0 1 16 0v5" stroke="#b9c1ce" stroke-width="4" fill="none"/><circle cx="24" cy="30" r="3" fill="#7a5a12"/><rect x="22.8" y="31" width="2.4" height="6" fill="#7a5a12"/>`,
    error: `<circle cx="24" cy="24" r="19" fill="#e5484d"/><path d="M17 17l14 14M31 17L17 31" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    info: `<circle cx="24" cy="24" r="19" fill="#367bf0"/><circle cx="24" cy="15" r="2.6" fill="#fff"/><rect x="21.5" y="20" width="5" height="15" rx="2" fill="#fff"/>`,
    logo: goblin('#1a1f2b', '#367bf0', 2.4,
      `<path d="M15.5 21.5l4.5 3.5-4.5 3.5M32.5 21.5l-4.5 3.5 4.5 3.5" stroke="#5c9dff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 33h6" stroke="#e3e6ec" stroke-width="2.8" stroke-linecap="round"/>`),
    'logo-dead': goblin('#12161f', '#2d4570', 1.8,
      `<path d="M14.7 22.2l5.6 5.6M20.3 22.2l-5.6 5.6M27.7 22.2l5.6 5.6M33.3 22.2l-5.6 5.6" stroke="#5c87d6" stroke-width="2.4" stroke-linecap="round"/><path d="M21 33h6" stroke="#8a9ab5" stroke-width="2.4" stroke-linecap="round"/>`),
    /* cyber-explained: shield (security) + lightbulb (explained) */
    explained: `<path d="M24 3.5l17 6.2v12.6c0 10.6-7.2 18.6-17 22.2C14.2 40.9 7 32.9 7 22.3V9.7z" fill="#1f56c2"/>` +
      `<path d="M24 3.5l17 6.2v12.6c0 10.6-7.2 18.6-17 22.2z" fill="#367bf0"/>` +
      `<path d="M24 3.5l17 6.2v12.6c0 10.6-7.2 18.6-17 22.2C14.2 40.9 7 32.9 7 22.3V9.7z" fill="none" stroke="#7fb0ff" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M24 13.5a7 7 0 0 0-4.2 12.6c.9.7 1.4 1.6 1.4 2.6v.8h5.6v-.8c0-1 .5-1.9 1.4-2.6A7 7 0 0 0 24 13.5z" fill="#ffd25a"/>` +
      `<path d="M21.4 32h5.2M22.2 34.8h3.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M22 25.5l2-3 2 3" stroke="#b7791f" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M13.5 18h2.2M32.3 18h2.2M16.2 11.6l1.5 1.5M31.8 11.6l-1.5 1.5" stroke="#ffd25a" stroke-width="1.6" stroke-linecap="round"/>`,
    /* Security Architect: blueprint sheet with a little network diagram and a shield */
    architect: `<rect x="4" y="6" width="40" height="34" rx="4" fill="#173a73"/><path d="M4 14h40M4 22h40M4 30h40M12 6v34M20 6v34M28 6v34M36 6v34" stroke="#2c5aa6" stroke-width=".8"/>` +
      `<rect x="4" y="6" width="40" height="34" rx="4" fill="none" stroke="#5c9dff" stroke-width="1.5"/>` +
      `<path d="M14 15v9h10M24 24v-8h10M24 24v9" stroke="#b8d3ff" stroke-width="1.8" fill="none"/>` +
      `<rect x="9.5" y="10.5" width="9" height="7" rx="1.5" fill="#e5484d"/><rect x="29.5" y="12.5" width="9" height="7" rx="1.5" fill="#a371f7"/>` +
      `<rect x="19.5" y="29.5" width="9" height="7" rx="1.5" fill="#3ddc84"/>` +
      `<path d="M24 19.5l5 1.8v3.7c0 3.1-2.1 5.4-5 6.5-2.9-1.1-5-3.4-5-6.5v-3.7z" fill="#f0883e" stroke="#173a73" stroke-width="1.2" stroke-linejoin="round"/>`,
    /* ARTEX design study: infinity loop on a dark rounded square */
    artex: `<defs><linearGradient id="axgi" x1="0" x2="1"><stop offset="0" stop-color="#6b7bff"/><stop offset="1" stop-color="#b15cff"/></linearGradient></defs><rect x="4" y="6" width="40" height="36" rx="9" fill="#15161c"/><rect x="4" y="6" width="40" height="36" rx="9" fill="none" stroke="#2e3040" stroke-width="1.5"/>` +
      `<path d="M24 24c-2.6-3.4-4.8-5.2-7.4-5.2a5.2 5.2 0 0 0 0 10.4c2.6 0 4.8-1.8 7.4-5.2s4.8-5.2 7.4-5.2a5.2 5.2 0 0 1 0 10.4c-2.6 0-4.8-1.8-7.4-5.2z" fill="none" stroke="url(#axgi)" stroke-width="3" stroke-linecap="round"/>`,
    /* Lab Portal: app-launcher grid of four tiles with a key */
    portal: `<rect x="4" y="6" width="40" height="36" rx="9" fill="#1662dd"/><rect x="4" y="6" width="40" height="36" rx="9" fill="none" stroke="#6ea0ff" stroke-width="1.5"/>` +
      `<rect x="11" y="13" width="10" height="10" rx="2.5" fill="#fff"/><rect x="27" y="13" width="10" height="10" rx="2.5" fill="#fff" fill-opacity=".75"/><rect x="11" y="27" width="10" height="10" rx="2.5" fill="#fff" fill-opacity=".75"/>` +
      `<circle cx="30" cy="31" r="3.6" fill="none" stroke="#ffd25a" stroke-width="2.4"/><path d="M32.6 33.6l4.4 4.4M35 36l1.6-1.6" stroke="#ffd25a" stroke-width="2.4" stroke-linecap="round"/>`,
    app: `<rect x="6" y="6" width="36" height="36" rx="8" fill="#367bf0"/><path d="M16 24h16M24 16v16" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
  };
  const icon = name => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${BIG[name] || BIG.app}</svg>`;

  const SMALL = {
    search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>',
    wifi: '<path d="M1.5 6a9.5 9.5 0 0 1 13 0M4 8.8a6 6 0 0 1 8 0M6.3 11.5a2.6 2.6 0 0 1 3.4 0"/><circle cx="8" cy="13.6" r=".7" fill="currentColor"/>',
    volume: '<path d="M2 6h3l4-3v10l-4-3H2z"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.5a6.5 6.5 0 0 1 0 9"/>',
    battery: '<rect x="1.5" y="4.5" width="12" height="7" rx="1.5"/><path d="M15 7v2"/><rect x="3" y="6" width="7.5" height="4" fill="currentColor" stroke="none"/>',
    bell: '<path d="M4 11V7a4 4 0 0 1 8 0v4l1.5 1.5h-11z"/><path d="M6.5 14a1.5 1.5 0 0 0 3 0"/>',
    lock: '<rect x="3" y="7" width="10" height="7.5" rx="1.5"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/>',
    power: '<path d="M8 1.5v6"/><path d="M4.5 3.8a5.5 5.5 0 1 0 7 0"/>',
    logout: '<path d="M6 2.5H3v11h3"/><path d="M10 5l3 3-3 3M13 8H6"/>',
    restart: '<path d="M13 8a5 5 0 1 1-1.5-3.6"/><path d="M13 2.5v3h-3"/>',
    gear: '<circle cx="8" cy="8" r="2.2"/><circle cx="8" cy="8" r="4.6"/><path d="M8 1v1.8M8 13.2V15M1 8h1.8M13.2 8H15M3 3l1.3 1.3M11.7 11.7L13 13M3 13l1.3-1.3M11.7 4.3L13 3"/>',
    star: '<path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z"/>',
    clock: '<circle cx="8" cy="8" r="6.2"/><path d="M8 4.5V8l2.5 1.5"/>',
    grid: '<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>',
    target: '<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2"/><path d="M8 .8v3M8 12.2v3M.8 8h3M12.2 8h3"/>',
    left: '<path d="M10 3L5 8l5 5"/>', right: '<path d="M6 3l5 5-5 5"/>', up: '<path d="M3 10.5l5-5 5 5"/>',
    home: '<path d="M2 8l6-5.5L14 8M4 6.5V14h8V6.5"/>',
    reload: '<path d="M13 8a5 5 0 1 1-1.5-3.6"/><path d="M13 2.5v3h-3"/>',
    close: '<path d="M4 4l8 8M12 4l-8 8"/>', max: '<rect x="3.5" y="3.5" width="9" height="9" rx="1"/>', min: '<path d="M4 11.5h8"/>',
    restore: '<rect x="3" y="5.5" width="7.5" height="7.5" rx="1"/><path d="M5.5 5.5V3h7.5v7.5h-2.5"/>',
    desktop: '<rect x="1.5" y="2.5" width="13" height="9" rx="1"/><path d="M5.5 14h5M8 11.5V14"/>',
    user: '<circle cx="8" cy="5.5" r="3"/><path d="M2.5 14.5a5.5 5.5 0 0 1 11 0"/>',
    list: '<path d="M2 4h12M2 8h12M2 12h12"/>', icons: '<rect x="2" y="2" width="5" height="5"/><rect x="9" y="2" width="5" height="5"/><rect x="2" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5"/>',
    send: '<path d="M14.5 1.5L1.5 7l5 2 2 5z"/><path d="M14.5 1.5L6.5 9"/>',
    external: '<path d="M9.5 2h4.5v4.5M14 2L7.5 8.5"/><path d="M12 9.5V14H2V4h4.5"/>',
    plus: '<path d="M8 3v10M3 8h10"/>', menu: '<path d="M2.5 4h11M2.5 8h11M2.5 12h11"/>',
    folder: '<path d="M1.5 4a1 1 0 0 1 1-1h4l1.5 1.5h5.5a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"/>',
    drive: '<rect x="1.5" y="5" width="13" height="7" rx="1.5"/><circle cx="11.5" cy="8.5" r=".8" fill="currentColor"/>',
    trash: '<path d="M2.5 4h11M6 4V2.5h4V4M4 4l.8 10h6.4L12 4"/>',
    network: '<circle cx="8" cy="8" r="6.2"/><path d="M1.8 8h12.4M8 1.8c-2.5 2.5-2.5 9.9 0 12.4M8 1.8c2.5 2.5 2.5 9.9 0 12.4"/>',
    image: '<rect x="1.5" y="2.5" width="13" height="11" rx="1"/><circle cx="5.5" cy="6" r="1.2"/><path d="M1.5 12l4-4 3 3 2-2 4 4"/>',
    info: '<circle cx="8" cy="8" r="6.2"/><path d="M8 7.2V11.5M8 4.8v.2"/>',
    attach: '<path d="M13 7.5L8 12.5a3.2 3.2 0 0 1-4.5-4.5L9 2.5a2.1 2.1 0 0 1 3 3L6.5 11a1 1 0 0 1-1.5-1.5L10 4.5"/>',
    bookmark: '<path d="M4 2h8v12l-4-3-4 3z"/>', kill: '<circle cx="8" cy="8" r="6.2"/><path d="M5.5 5.5l5 5M10.5 5.5l-5 5"/>',
  };
  const i16 = name => `<svg class="i16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SMALL[name] || ''}</svg>`;

  /* ------------------------------------------------------------------
     Virtual file system
     ------------------------------------------------------------------ */
  const HOME = '/home/' + S.user;
  const fs = {
    HOME,
    norm(path, cwd = HOME) {
      if (path == null || path === '') return cwd;
      path = String(path).replace(/^~(?=\/|$)/, HOME);
      if (!path.startsWith('/')) path = cwd.replace(/\/$/, '') + '/' + path;
      const out = [];
      for (const p of path.split('/')) {
        if (!p || p === '.') continue;
        if (p === '..') out.pop(); else out.push(p);
      }
      return '/' + out.join('/');
    },
    get(abs) {
      let n = S.fs;
      for (const p of abs.split('/').filter(Boolean)) {
        if (!n || n.type !== 'dir' || !n.children[p]) return null;
        n = n.children[p];
      }
      return n;
    },
    pretty(abs) { return abs === HOME ? '~' : abs.startsWith(HOME + '/') ? '~' + abs.slice(HOME.length) : abs; },
    base(abs) { return abs === '/' ? '/' : abs.split('/').pop(); },
    parent(abs) { return fs.norm(abs + '/..'); },
    list(abs, all = false) {
      const n = fs.get(abs);
      if (!n || n.type !== 'dir') return [];
      return Object.keys(n.children)
        .filter(k => all || !k.startsWith('.'))
        .map(k => ({ name: k, node: n.children[k], path: (abs === '/' ? '' : abs) + '/' + k }))
        .sort((a, b) => (a.node.type === 'dir' ? 0 : 1) - (b.node.type === 'dir' ? 0 : 1) || a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    },
    iconFor(name, node, abs) {
      if (node.icon) return node.icon;
      if (node.type === 'dir') {
        if (node.locked) return 'folder-locked';
        if (abs === HOME) return 'folder-home';
        return 'folder';
      }
      if (node.type === 'link' && node.external) return 'url';
      const ext = (name.split('.').pop() || '').toLowerCase();
      return { md: 'md', html: 'html', sh: 'script', url: 'url', vcf: 'contact', desktop: 'app', pdf: 'pdf' }[ext] || 'text';
    },
    size(node) {
      if (node.type === 'dir') return 4096;
      if (node.type === 'link') return node.href.length + 40;
      return new Blob([node.content || '']).size;
    },
  };

  /* Open a path or a node: navigate, open external, or show in editor */
  function openPath(abs, opts = {}) {
    const node = fs.get(abs);
    if (!node) { dialog({ title: 'Error', icon: 'error', message: `The file “${esc(fs.pretty(abs))}” does not exist.` }); return; }
    if (node.locked) { dialog({ title: 'Error', icon: 'error', message: `You do not have the permissions necessary to view the contents of “${esc(fs.base(abs))}”.` }); return; }
    if (node.type === 'dir') return go('files.html?path=' + encodeURIComponent(fs.pretty(abs)));
    if (node.type === 'link') {
      if (node.external) return window.open(node.href, '_blank', 'noopener');
      return go(node.href);
    }
    if (node.href && !opts.edit) return go(node.href);
    openEditor(fs.base(abs), node.content || '');
  }
  function go(href) {
    document.body.classList.add('leaving');
    setTimeout(() => { location.href = href; }, 120);
  }

  /* ------------------------------------------------------------------
     Shell DOM
     ------------------------------------------------------------------ */
  const PANEL_H = 30;
  const isDesktopPage = !$('#app');
  const wallpapers = ['wp-0', 'wp-1', 'wp-2'];
  let wpIndex = store.get('wallpaper', 0) % wallpapers.length;

  const wall = h('div', { class: 'wallpaper ' + wallpapers[wpIndex] });
  const desk = h('nav', { class: 'desktop', 'aria-label': 'Desktop' });
  const winLayer = h('div', { class: 'win-layer' });
  const notifyArea = h('div', { class: 'notify-area', 'aria-live': 'polite' });
  document.body.prepend(wall, desk, winLayer, notifyArea);

  /* Desktop icons: absolutely positioned on a snap grid, draggable, positions saved */
  const CELL_W = 90, CELL_H = 96, PAD = 8;
  const icons = [];   // { d, el, col, row }
  const gridSize = () => ({
    cols: Math.max(1, Math.floor((desk.clientWidth - PAD) / CELL_W)),
    rows: Math.max(1, Math.floor((desk.clientHeight - PAD) / CELL_H)),
  });
  const place = it => { it.el.style.left = PAD + it.col * CELL_W + 'px'; it.el.style.top = PAD + it.row * CELL_H + 'px'; };
  const savePositions = () => { const p = {}; icons.forEach(it => { p[it.d.name] = [it.col, it.row]; }); store.set('icon-pos-v4', p); };

  function layoutIcons(reset = false) {
    const { cols, rows } = gridSize();
    const saved = reset ? {} : store.get('icon-pos-v4', {});
    const taken = new Set();
    const key = (c, r) => c + ',' + r;
    const pending = [];
    icons.forEach(it => {
      const p = saved[it.d.name];
      if (p && p[0] < cols && p[1] < rows && !taken.has(key(p[0], p[1]))) { it.col = p[0]; it.row = p[1]; taken.add(key(it.col, it.row)); }
      else pending.push(it);
    });
    // Default slots. Icons come in groups (d.group: 0 = portfolio, 1 = system, 2 = custom apps).
    // If every icon plus a one-row gap between groups fits in one column, stack them;
    // otherwise each group fills its own column(s), and the next group starts in a fresh column.
    const groupOf = it => it.d.group || 0;
    const groups = [...new Set(icons.map(groupOf))];
    const stack = icons.length + groups.length - 1 <= rows;
    const ideal = new Map();
    let gapRows = 0, col = 0, n = 0;
    icons.forEach((it, i) => {
      const newGroup = i && groupOf(it) !== groupOf(icons[i - 1]);
      if (newGroup) { gapRows++; col += Math.ceil(n / rows); n = 0; }
      ideal.set(it, stack ? [0, i + gapRows] : [Math.min(col + Math.floor(n / rows), cols - 1), n % rows]);
      n++;
    });
    // take the ideal slot, or the next free one after it (a full column spills into the next)
    pending.forEach(it => {
      let [c, r] = ideal.get(it);
      while (taken.has(key(c, r))) { r++; if (r >= rows) { r = 0; c++; } }
      it.col = c; it.row = r; taken.add(key(c, r));
    });
    icons.forEach(place);
  }

  S.desktop.forEach(d => {
    const a = h('a', { class: 'dicon', href: d.href, draggable: 'false' }, `<span class="ico-wrap">${icon(d.icon)}</span><span>${esc(d.name)}</span>`);
    const it = { d, el: a, col: 0, row: 0 };
    icons.push(it);
    let dragged = false;

    a.addEventListener('click', e => {
      if (dragged) { e.preventDefault(); dragged = false; return; }
      // single-click selects (like Xfce); keyboard Enter and touch open
      if (e.detail === 0 || coarse) return;
      e.preventDefault();
      $$('.dicon.sel').forEach(x => x.classList.remove('sel'));
      a.classList.add('sel');
    });
    a.addEventListener('dblclick', e => { e.preventDefault(); go(d.href); });

    a.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      const sx = e.clientX, sy = e.clientY, ox = a.offsetLeft, oy = a.offsetTop;
      let moving = false;
      dragged = false;
      const move = ev => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moving && Math.hypot(dx, dy) < 6) return;   // small jitter still counts as a click
        if (!moving) {
          moving = true;
          try { a.setPointerCapture(ev.pointerId); } catch (_) {}
          a.classList.add('dragging');
          $$('.dicon.sel').forEach(x => x.classList.remove('sel'));
          a.classList.add('sel');
        }
        const maxX = desk.clientWidth - a.offsetWidth, maxY = desk.clientHeight - a.offsetHeight;
        a.style.left = Math.max(0, Math.min(maxX, ox + dx)) + 'px';
        a.style.top = Math.max(0, Math.min(maxY, oy + dy)) + 'px';
      };
      const up = () => {
        a.removeEventListener('pointermove', move); a.removeEventListener('pointerup', up); a.removeEventListener('pointercancel', up);
        if (!moving) return;
        dragged = true;
        // read the drop point from the inline style (offsetLeft would lag once the transition is re-enabled)
        const dropX = parseFloat(a.style.left), dropY = parseFloat(a.style.top);
        a.classList.remove('dragging');
        const { cols, rows } = gridSize();
        const col = Math.max(0, Math.min(cols - 1, Math.round((dropX - PAD) / CELL_W)));
        const row = Math.max(0, Math.min(rows - 1, Math.round((dropY - PAD) / CELL_H)));
        const other = icons.find(o => o !== it && o.col === col && o.row === row);
        if (other) { other.col = it.col; other.row = it.row; place(other); }   // swap with whatever was there
        it.col = col; it.row = row; place(it);
        savePositions();
        setTimeout(() => { dragged = false; }, 0);   // only swallow the click that ends this drag
      };
      a.addEventListener('pointermove', move); a.addEventListener('pointerup', up); a.addEventListener('pointercancel', up);
    });
    desk.appendChild(a);
  });
  layoutIcons();
  let relayoutT;
  addEventListener('resize', () => { clearTimeout(relayoutT); relayoutT = setTimeout(() => layoutIcons(), 150); });
  desk.addEventListener('pointerdown', e => { if (e.target === desk) $$('.dicon.sel').forEach(x => x.classList.remove('sel')); });

  /* Panel */
  const panel = h('header', { class: 'panel' });
  panel.innerHTML = `
    <div class="panel-left">
      <button class="pbtn menu-btn" title="Applications" aria-label="Applications menu">${icon('logo')}</button>
      <span class="psep"></span>
      <button class="pbtn" data-act="showdesktop" title="Show Desktop">${i16('desktop')}</button>
      <a class="pbtn launcher" href="about.html" title="whoami: About me">${icon('md')}</a>
      <a class="pbtn launcher" href="files.html?path=~/Projects" title="Projects">${icon('folder-code')}</a>
      <a class="pbtn launcher" href="writeups.html" title="Writeups">${icon('browser')}</a>
      <button class="pbtn launcher hide-sm" data-act="terminal" title="Terminal Emulator (Ctrl+Alt+T)">${icon('terminal')}</button>
      <span class="psep"></span>
      <div class="ws" role="group" aria-label="Workspaces">${[1, 2, 3, 4].map(n => `<button data-ws="${n}" title="Workspace ${n}">${n}</button>`).join('')}</div>
      <span class="psep"></span>
      <div class="tasklist"></div>
    </div>
    <div class="panel-right">
      <canvas class="cpu-graph hide-sm" width="40" height="20" title="CPU usage"></canvas>
      <button class="pbtn hide-sm" title="Wired connection 1: connected">${i16('wifi')}</button>
      <button class="pbtn hide-sm" title="Volume 75%">${i16('volume')}</button>
      <button class="pbtn" data-act="notifs" title="Notifications">${i16('bell')}</button>
      <button class="pbtn hide-sm" title="Battery 87%">${i16('battery')}</button>
      <button class="pbtn clock" data-act="calendar"></button>
      <button class="pbtn" data-act="lock" title="Lock Screen">${i16('lock')}</button>
      <button class="pbtn" data-act="power" title="Log Out / Shut Down">${i16('power')}</button>
    </div>`;
  document.body.prepend(panel);

  /* Clock */
  const clockEl = $('.clock', panel);
  const fmtTime = d => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const fmtDate = d => d.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  function tick() {
    const d = new Date();
    clockEl.innerHTML = `<span class="clock-d">${d.toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short' })}&nbsp; </span>${fmtTime(d)}`;
    clockEl.title = fmtDate(d);
    $$('[data-clock]').forEach(el => { el.textContent = el.dataset.clock === 'date' ? fmtDate(d) : fmtTime(d); });
  }
  tick(); setInterval(tick, 1000);

  /* CPU graph */
  (function cpu() {
    const c = $('.cpu-graph', panel), ctx = c.getContext('2d'); const pts = Array(40).fill(4);
    setInterval(() => {
      pts.shift(); pts.push(Math.max(1, Math.min(19, pts[pts.length - 1] + (Math.random() * 8 - 4.2))));
      ctx.clearRect(0, 0, 40, 20); ctx.fillStyle = 'rgba(54,123,240,.55)';
      pts.forEach((v, i) => ctx.fillRect(i, 20 - v, 1, v));
      ctx.fillStyle = '#5c9dff'; pts.forEach((v, i) => ctx.fillRect(i, 20 - v, 1, 1));
    }, 500);
  })();

  /* ------------------------------------------------------------------
     Window manager
     ------------------------------------------------------------------ */
  const windows = [];
  let zTop = 10, cascade = 0, curWS = store.get('ws', 1);
  if (!isDesktopPage) curWS = 1;
  const tasklist = $('.tasklist', panel);

  function createWindow(o = {}) {
    const el = h('section', { class: 'win ' + (o.className || ''), role: 'dialog', tabindex: '-1' });
    el.innerHTML = `
      <div class="win-titlebar">
        <span class="win-ico">${icon(o.icon || 'app')}</span>
        <span class="win-title"></span>
        <div class="win-ctrls">
          ${o.dialog ? '' : `<button class="wc wc-min" aria-label="Minimize" title="Minimize">${i16('min')}</button>
          <button class="wc wc-max" aria-label="Maximize" title="Maximize">${i16('max')}</button>`}
          <button class="wc wc-close" aria-label="Close" title="Close">${i16('close')}</button>
        </div>
      </div>
      <div class="win-body"></div>`;
    const Wn = { el, body: $('.win-body', el), ws: curWS, primary: !!o.primary, minimized: false, maximized: false, onClose: o.onClose };

    const vw = winLayer.clientWidth || innerWidth, vh = winLayer.clientHeight || innerHeight - PANEL_H;
    const w = Math.min(o.width || 720, vw - 16), hh = Math.min(o.height || 480, vh - 16);
    el.style.width = w + 'px'; el.style.height = hh + 'px';
    el.style.left = Math.max(8, (o.x ?? (vw - w) / 2 + cascade)) + 'px';
    el.style.top = Math.max(8, (o.y ?? (vh - hh) / 2.4 + cascade)) + 'px';
    if (!o.primary && !o.dialog) cascade = (cascade + 26) % 130;

    Wn.setTitle = t => {
      Wn.title = t; $('.win-title', el).textContent = t; el.setAttribute('aria-label', t);
      if (Wn.task) $('span:last-child', Wn.task).textContent = t;
      if (Wn.primary) document.title = t;
    };
    Wn.focus = () => focusWin(Wn);
    Wn.close = () => closeWin(Wn);
    Wn.toggleMax = () => toggleMax(Wn);
    Wn.minimize = () => minimize(Wn);

    // taskbar button
    if (!o.dialog) {
      Wn.task = h('button', { class: 'task', title: '' }, `<span class="ti">${icon(o.icon || 'app')}</span><span></span>`);
      Wn.task.addEventListener('click', () => {
        if (Wn.minimized) { restore(Wn); }
        else if (el.classList.contains('active')) minimize(Wn);
        else focusWin(Wn);
      });
      tasklist.appendChild(Wn.task);
    }
    Wn.setTitle(o.title || 'Untitled');

    // controls
    $('.wc-close', el).addEventListener('click', () => closeWin(Wn));
    if (!o.dialog) {
      $('.wc-min', el).addEventListener('click', () => minimize(Wn));
      $('.wc-max', el).addEventListener('click', () => toggleMax(Wn));
    }

    // drag
    const tb = $('.win-titlebar', el);
    tb.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('.win-ctrls')) return;
      focusWin(Wn);
      if (Wn.maximized) return;
      const r = el.getBoundingClientRect(), lr = winLayer.getBoundingClientRect();
      const ox = e.clientX - r.left, oy = e.clientY - r.top;
      tb.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      const move = ev => {
        const x = Math.max(80 - r.width, Math.min(lr.width - 80, ev.clientX - lr.left - ox));
        const y = Math.max(0, Math.min(lr.height - 32, ev.clientY - lr.top - oy));
        el.style.left = x + 'px'; el.style.top = y + 'px';
      };
      const up = () => {
        el.classList.remove('dragging');
        tb.removeEventListener('pointermove', move); tb.removeEventListener('pointerup', up); tb.removeEventListener('pointercancel', up);
      };
      tb.addEventListener('pointermove', move); tb.addEventListener('pointerup', up); tb.addEventListener('pointercancel', up);
    });
    tb.addEventListener('dblclick', e => { if (!e.target.closest('.win-ctrls') && !o.dialog) toggleMax(Wn); });
    el.addEventListener('pointerdown', () => focusWin(Wn), true);

    winLayer.appendChild(el);
    windows.push(Wn);
    if (!o.dialog && (o.maximized || vw < 760)) toggleMax(Wn);
    focusWin(Wn);
    return Wn;
  }

  function focusWin(Wn) {
    windows.forEach(x => { x.el.classList.remove('active'); x.task && x.task.classList.remove('active'); });
    Wn.el.style.zIndex = ++zTop;
    Wn.el.classList.add('active');
    Wn.task && Wn.task.classList.add('active');
  }
  function topWindow() {
    return windows.filter(x => !x.minimized && x.ws === curWS).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
  }
  function minimize(Wn) {
    Wn.minimized = true; Wn.el.classList.add('minimized'); Wn.el.classList.remove('active');
    Wn.task && Wn.task.classList.add('min'); Wn.task && Wn.task.classList.remove('active');
    const t = topWindow(); if (t) focusWin(t);
  }
  function restore(Wn) {
    Wn.minimized = false; Wn.el.classList.remove('minimized'); Wn.task && Wn.task.classList.remove('min'); focusWin(Wn);
  }
  function toggleMax(Wn) {
    Wn.maximized = !Wn.maximized;
    Wn.el.classList.toggle('maximized', Wn.maximized);
    const b = $('.wc-max', Wn.el);
    if (b) b.innerHTML = i16(Wn.maximized ? 'restore' : 'max');
  }
  function closeWin(Wn) {
    if (Wn.onClose && Wn.onClose() === false) return;
    Wn.el.classList.add('closing');
    if (Wn.primary) { go('index.html'); return; }
    setTimeout(() => {
      Wn.el.remove(); Wn.task && Wn.task.remove();
      windows.splice(windows.indexOf(Wn), 1);
      const t = topWindow(); if (t) focusWin(t);
    }, 120);
  }

  /* Workspaces */
  function switchWS(n) {
    curWS = n; store.set('ws', n);
    $$('.ws button', panel).forEach(b => b.classList.toggle('on', +b.dataset.ws === n));
    windows.forEach(Wn => {
      Wn.el.classList.toggle('other-ws', Wn.ws !== n);
      if (Wn.task) Wn.task.hidden = Wn.ws !== n;
    });
  }
  $$('.ws button', panel).forEach(b => b.addEventListener('click', () => switchWS(+b.dataset.ws)));

  /* Dialog helper */
  function dialog({ title = 'Message', icon: ic = 'info', message = '', buttons = [{ label: 'OK' }] }) {
    const d = createWindow({ title, icon: ic, width: 420, height: 190, dialog: true, className: 'dialog' });
    d.body.innerHTML = `<div class="dlg-main"><span class="dlg-ico">${icon(ic)}</span><div class="dlg-msg">${message}</div></div><div class="dlg-btns"></div>`;
    buttons.forEach((b, i) => {
      const btn = h('button', { class: 'btn' + (i === buttons.length - 1 ? ' primary' : '') }, esc(b.label));
      btn.addEventListener('click', () => { b.action && b.action(); d.close(); });
      $('.dlg-btns', d.body).appendChild(btn);
    });
    setTimeout(() => $('.dlg-btns .btn:last-child', d.body).focus(), 30);
    return d;
  }

  /* ------------------------------------------------------------------
     Text editor (Mousepad-like)
     ------------------------------------------------------------------ */
  function highlightMd(line) {
    let s = esc(line);
    if (/^#{1,6}\s/.test(line)) return `<span class="md-h">${s}</span>`;
    if (/^&gt;\s?/.test(s)) return `<span class="md-quote">${s}</span>`;
    s = s.replace(/^(\s*)([-*]|\d+\.)(\s)(\[[ x]\])?/, (m, a, b, c, d) => `${a}<span class="md-li">${b}</span>${c}${d ? `<span class="md-check">${d}</span>` : ''}`);
    s = s.replace(/`([^`]+)`/g, '<span class="md-code">`$1`</span>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<span class="md-b">**$1**</span>');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
      const ext = /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
      return `<span class="md-p">[</span><a class="md-link" href="${u}"${ext}>${t}</a><span class="md-p">](</span><span class="md-url">${u}</span><span class="md-p">)</span>`;
    });
    return s;
  }
  function renderEditor(Wn, name, text) {
    Wn.el.classList.add('app-editor');
    const isMd = /\.md$/i.test(name);
    const lines = String(text).split('\n');
    Wn.body.innerHTML = `
      <div class="menubar">${['File', 'Edit', 'Search', 'View', 'Document', 'Help'].map(m => `<span>${m}</span>`).join('')}</div>
      <div class="ed-tabs"><div class="ed-tab">${esc(name)}<button class="ed-x" aria-label="Close tab">${i16('close')}</button></div></div>
      <div class="ed-main">${lines.map((l, i) => `<div class="ed-row" data-n="${i + 1}"><span class="ed-num">${i + 1}</span><span class="ed-line">${isMd ? highlightMd(l) : esc(l)}&#8203;</span></div>`).join('')}</div>
      <div class="statusbar"><span>Filetype: ${isMd ? 'Markdown' : 'Plain Text'}</span><span class="ed-pos">Line: 1 Column: 0</span><span>UTF-8</span><span>INS</span></div>`;
    $('.ed-x', Wn.body).addEventListener('click', () => Wn.close());
    const main = $('.ed-main', Wn.body);
    main.addEventListener('click', e => {
      const row = e.target.closest('.ed-row'); if (!row) return;
      $$('.ed-row.cur', main).forEach(r => r.classList.remove('cur'));
      row.classList.add('cur');
      const sel = getSelection(); const col = sel && sel.anchorNode && row.contains(sel.anchorNode) ? sel.anchorOffset : 0;
      $('.ed-pos', Wn.body).textContent = `Line: ${row.dataset.n} Column: ${col}`;
    });
    const first = $('.ed-row', main); first && first.classList.add('cur');
  }
  function openEditor(name, text) {
    const Wn = createWindow({ title: `${name} - Mousepad`, icon: /\.md$/i.test(name) ? 'md' : 'text', width: 680, height: 460 });
    renderEditor(Wn, name, text);
    return Wn;
  }

  /* ------------------------------------------------------------------
     Notifications
     ------------------------------------------------------------------ */
  const notifLog = [];
  function notify(title, body = '', ic = 'info', timeout = 5500) {
    notifLog.unshift({ title, body, ic, time: new Date() });
    const n = h('div', { class: 'notif', role: 'status' }, `<span class="n-ico">${icon(ic)}</span><div><b>${esc(title)}</b><p>${body}</p></div><button class="n-x" aria-label="Dismiss">${i16('close')}</button>`);
    const kill = () => { n.classList.add('out'); setTimeout(() => n.remove(), 250); };
    $('.n-x', n).addEventListener('click', kill);
    notifyArea.appendChild(n);
    if (timeout) setTimeout(kill, timeout);
  }

  /* ------------------------------------------------------------------
     Popups: whisker menu, context menus
     ------------------------------------------------------------------ */
  let openPopup = null;
  function closePopups() { if (openPopup) { openPopup.remove(); openPopup = null; } $('.menu-btn', panel).classList.remove('on'); }
  document.addEventListener('pointerdown', e => {
    if (openPopup && !openPopup.contains(e.target) && !e.target.closest('[data-popup-trigger]')) closePopups();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePopups(); });

  function menuAt(x, y, items) {
    closePopups();
    const m = h('div', { class: 'menu', role: 'menu' });
    items.forEach(it => {
      if (it === '-') return m.appendChild(h('hr'));
      const b = h('button', { role: 'menuitem' }, `${it.icon ? i16(it.icon) : '<span class="i16"></span>'}<span>${esc(it.label)}</span>`);
      if (it.disabled) b.disabled = true;
      b.addEventListener('click', () => { closePopups(); it.action && it.action(); });
      m.appendChild(b);
    });
    document.body.appendChild(m);
    const r = m.getBoundingClientRect();
    m.style.left = Math.min(x, innerWidth - r.width - 4) + 'px';
    m.style.top = Math.min(y, innerHeight - r.height - 4) + 'px';
    openPopup = m;
    return m;
  }

  /* Recently used */
  const recordRecent = id => { const r = store.get('recent', []).filter(x => x !== id); r.unshift(id); store.set('recent', r.slice(0, 8)); };
  function launch(app) {
    recordRecent(app.id);
    closePopups();
    go(app.href);
  }

  function openWhisker() {
    if (openPopup && openPopup.classList.contains('whisker')) return closePopups();
    closePopups();
    const m = h('div', { class: 'popup whisker', role: 'dialog', 'aria-label': 'Applications' });
    m.innerHTML = `
      <div class="wk-head">
        <div class="wk-user"><span class="avatar">${esc(S.owner[0] || 'K')}</span><div><b>${esc(S.owner)}</b><small>${esc(S.user)}@${esc(S.host)}</small></div></div>
        <div class="wk-actions">
          <a class="pbtn" href="files.html" title="File Manager">${i16('folder')}</a>
          <button class="pbtn" data-act="wallpaper" title="Change wallpaper">${i16('image')}</button>
          <button class="pbtn" data-act="lock" title="Lock Screen">${i16('lock')}</button>
          <button class="pbtn" data-act="power" title="Log Out">${i16('logout')}</button>
        </div>
      </div>
      <div class="wk-search">${i16('search')}<input type="search" placeholder="Search..." aria-label="Search applications"></div>
      <div class="wk-main"><ul class="wk-apps"></ul><ul class="wk-cats"></ul></div>`;
    document.body.appendChild(m);
    openPopup = m;
    $('.menu-btn', panel).classList.add('on');

    const appsEl = $('.wk-apps', m), catsEl = $('.wk-cats', m), input = $('input', m);
    let kb = 0, shown = [];
    const renderApps = list => {
      shown = list; kb = 0;
      appsEl.innerHTML = list.length ? '' : '<li class="wk-empty">No applications found</li>';
      list.forEach((a, i) => {
        const li = h('li', {}, `<a class="wk-app${i === 0 && input.value ? ' kb' : ''}" href="${a.href}"><span class="ico-wrap">${icon(a.icon)}</span><span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span></a>`);
        $('a', li).addEventListener('click', e => { e.preventDefault(); launch(a); });
        appsEl.appendChild(li);
      });
    };
    const showCat = id => {
      $$('.wk-cat', catsEl).forEach(c => c.classList.toggle('on', c.dataset.id === id));
      if (id === 'all') return renderApps([...S.apps].sort((a, b) => a.name.localeCompare(b.name)));
      if (id === 'recent') return renderApps(store.get('recent', []).map(r => S.apps.find(a => a.id === r)).filter(Boolean));
      renderApps(S.apps.filter(a => a.cats.includes(id)));
    };
    S.categories.forEach(c => {
      const li = h('li', { class: 'wk-cat', 'data-id': c.id, tabindex: '0' }, `${i16(c.icon)}<span>${esc(c.name)}</span>`);
      li.addEventListener('mouseenter', () => { if (!input.value) showCat(c.id); });
      li.addEventListener('click', () => { input.value = ''; showCat(c.id); });
      li.addEventListener('keydown', e => { if (e.key === 'Enter') showCat(c.id); });
      catsEl.appendChild(li);
    });
    showCat('fav');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (!q) return showCat('fav');
      $$('.wk-cat', catsEl).forEach(c => c.classList.remove('on'));
      renderApps(S.apps.filter(a => (a.name + ' ' + a.desc + ' ' + a.id).toLowerCase().includes(q)));
    });
    input.addEventListener('keydown', e => {
      const items = $$('.wk-app', appsEl);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        kb = (kb + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % Math.max(items.length, 1);
        items.forEach((x, i) => x.classList.toggle('kb', i === kb));
        items[kb] && items[kb].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && shown[kb]) launch(shown[kb]);
    });
    $$('[data-act]', m).forEach(b => b.addEventListener('click', () => { closePopups(); actions[b.dataset.act](); }));
    setTimeout(() => input.focus(), 20);
  }
  $('.menu-btn', panel).setAttribute('data-popup-trigger', '');
  $('.menu-btn', panel).addEventListener('click', openWhisker);

  /* Desktop right-click */
  function desktopMenu(e) {
    if (e.target.closest('.win, .panel, .popup, .menu')) return;
    e.preventDefault();
    menuAt(e.clientX, e.clientY, [
      { label: 'Open Terminal Here', icon: 'right', action: () => spawnTerminal() },
      { label: 'Open in File Manager', icon: 'folder', action: () => go('files.html?path=~/Desktop') },
      '-',
      { label: 'Create Folder...', icon: 'plus', disabled: true },
      { label: 'Create Document', icon: 'list', disabled: true },
      '-',
      { label: 'Arrange Desktop Icons', icon: 'icons', action: () => { store.set('icon-pos-v4', {}); layoutIcons(true); desk.classList.remove('arranged'); void desk.offsetWidth; desk.classList.add('arranged'); } },
      { label: 'Next Background', icon: 'image', action: () => actions.wallpaper() },
      { label: 'Applications', icon: 'grid', action: openWhisker },
      '-',
      { label: 'About This Site', icon: 'info', action: () => dialog({ title: 'About', icon: 'logo', message: `<b>${esc(S.owner)}</b><br>${esc(S.role)}<br><br><small>A Linux-desktop-style portfolio. Made with HTML, CSS & JS. Not affiliated with any Linux distribution.</small>` }) },
    ]);
  }
  wall.addEventListener('contextmenu', desktopMenu);
  desk.addEventListener('contextmenu', desktopMenu);
  winLayer.addEventListener('contextmenu', e => { if (e.target === winLayer) desktopMenu(e); });

  /* Show desktop toggle */
  let hiddenByShowDesktop = [];
  function showDesktop() {
    const vis = windows.filter(x => !x.minimized && x.ws === curWS);
    if (vis.length) { hiddenByShowDesktop = vis; vis.forEach(minimize); }
    else { hiddenByShowDesktop.forEach(restore); hiddenByShowDesktop = []; }
  }

  /* Terminal spawning (implementation lives in terminal.js) */
  function spawnTerminal(cwd) {
    if (!window.OS.Terminal) return go('terminal.html');
    const Wn = createWindow({ title: `${S.user}@${S.host}: ~`, icon: 'terminal', width: 760, height: 460 });
    window.OS.Terminal(Wn, { cwd });
    return Wn;
  }

  /* ------------------------------------------------------------------
     Overlays: boot, login, lock, shutdown
     ------------------------------------------------------------------ */
  function overlay(cls) { const o = h('div', { class: 'overlay ' + cls }); document.body.appendChild(o); return o; }

  function boot(then) {
    const o = overlay('boot');
    const pre = h('pre'); o.appendChild(pre);
    const svc = ['systemd-journald.service - Journal Service', 'systemd-udevd.service - Rule-based Manager for Device Events', 'Mounted boot.mount - /boot', 'networking.service - Raise network interfaces',
      'NetworkManager.service - Network Manager', 'ssh.service - OpenBSD Secure Shell server', `Mounted home-${S.user}-Projects.mount - ${HOME}/Projects`, 'portfolio.service - Personal Portfolio',
      'writeups.service - Research Notes Daemon', 'Reached target graphical.target - Graphical Interface', 'lightdm.service - Light Display Manager'];
    const lines = [
      'Loading Linux 6.12.0-portfolio-amd64 ...', 'Loading initial ramdisk ...', '',
      `[    0.000000] Linux version 6.12.0-portfolio-amd64 (${S.user}@${S.host})`, '[    0.004117] Command line: BOOT_IMAGE=/boot/vmlinuz root=/dev/sda1 ro quiet splash',
      '[    0.231883] x86/fpu: Enabled xstate features 0x7', `[    0.912341] Memory: ${(navigator.deviceMemory || 8) * 1024}MB available`, '',
      ...svc.map(s => `[  <b class="ok">OK</b>  ] ${s.startsWith('Mounted') || s.startsWith('Reached') ? s : 'Started ' + s}.`),
      '', `PortfolioOS GNU/Linux Rolling ${S.host} tty1`,
    ];
    let i = 0, done = false;
    const finish = () => { if (done) return; done = true; o.classList.add('fade'); setTimeout(() => { o.remove(); then && then(); }, 350); window.removeEventListener('keydown', finish); };
    const step = () => {
      if (done) return;
      if (i >= lines.length) return setTimeout(finish, 450);
      pre.innerHTML += lines[i++] + '\n';
      o.scrollTop = o.scrollHeight;
      setTimeout(step, i < 4 ? 260 : 55 + Math.random() * 70);
    };
    o.addEventListener('click', finish); window.addEventListener('keydown', finish);
    step();
  }

  function greeter(mode = 'login', then) {
    const o = overlay('greeter ' + wallpapers[wpIndex]);
    o.innerHTML = `
      <div class="gr-top"><span>${esc(S.host)}</span><span><span data-clock="date"></span> &nbsp; <b data-clock="time"></b></span><span>${i16('wifi')} ${i16('volume')} ${i16('power')}</span></div>
      ${mode === 'lock' ? `<div class="gr-big"><b data-clock="time"></b><span data-clock="date"></span></div>` : ''}
      <form class="gr-card">
        <span class="avatar big">${esc((S.loginName || S.owner)[0] || 'K')}</span>
        <b class="gr-name">${esc(S.loginName || S.owner)}</b>
        <small>${esc(S.user)}@${esc(S.host)}</small>
        <button class="btn primary gr-go" type="submit">${mode === 'lock' ? 'Unlock' : 'Log In'}</button>
        <small class="gr-hint">Press Enter to continue · Session: Xfce</small>
      </form>`;
    tick();
    $('form', o).addEventListener('submit', e => {
      e.preventDefault();
      o.classList.add('fade');
      setTimeout(() => { o.remove(); then && then(); }, 350);
    });
    setTimeout(() => $('.gr-go', o).focus(), 50);
  }

  function shutdown(restart) {
    closePopups();
    const o = overlay('boot off');
    o.innerHTML = `<pre>[  <b class="ok">OK</b>  ] Stopped portfolio.service.\n[  <b class="ok">OK</b>  ] Unmounted ${HOME}/Projects.\n[  <b class="ok">OK</b>  ] Reached target poweroff.target.\n${restart ? 'reboot: Restarting system' : 'reboot: Power down'}</pre>`;
    setTimeout(() => {
      if (restart) { o.remove(); boot(() => greeter('login', welcome)); return; }
      o.innerHTML = `<div class="dead"><span class="dead-face">${icon('logo-dead')}</span><p>System halted</p><button class="power-on" aria-label="Power on" title="Power on">${i16('power')}</button></div>`;
      $('.power-on', o).addEventListener('click', () => { o.remove(); boot(() => greeter('login', welcome)); });
    }, 1300);
  }

  function welcome() {
    notify(`Welcome, ${(S.loginName || S.owner).split(' ')[0]}`.replace('Welcome, Your', 'Welcome'), 'Double-click a desktop icon, open the menu (top left) or press <b>Ctrl+Alt+T</b> for a terminal.', 'logo', 8000);
  }

  /* ------------------------------------------------------------------
     Actions
     ------------------------------------------------------------------ */
  const actions = {
    showdesktop: showDesktop,
    terminal: () => spawnTerminal(),
    lock: () => { closePopups(); greeter('lock'); },
    wallpaper: () => {
      wpIndex = (wpIndex + 1) % wallpapers.length; store.set('wallpaper', wpIndex);
      wall.className = 'wallpaper ' + wallpapers[wpIndex];
    },
    power: btn => {
      const r = (btn || $('[data-act="power"]', panel)).getBoundingClientRect();
      menuAt(innerWidth - 210, r.bottom + 4, [
        { label: 'Lock Screen', icon: 'lock', action: () => greeter('lock') },
        { label: 'Log Out', icon: 'logout', action: () => greeter('login') },
        '-',
        { label: 'Restart', icon: 'restart', action: () => shutdown(true) },
        { label: 'Shut Down', icon: 'power', action: () => shutdown(false) },
      ]);
    },
    notifs: btn => {
      const r = btn.getBoundingClientRect();
      const items = notifLog.length ? notifLog.slice(0, 6).map(n => ({ label: `${fmtTime(n.time)}  ${n.title}`, icon: 'bell' })) : [{ label: 'No notifications', disabled: true }];
      menuAt(r.left - 120, r.bottom + 4, [...items, '-', { label: 'Clear log', icon: 'trash', action: () => { notifLog.length = 0; } }]);
    },
    calendar: btn => {
      closePopups();
      const r = btn.getBoundingClientRect(), d = new Date();
      const first = new Date(d.getFullYear(), d.getMonth(), 1), days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      const off = (first.getDay() + 6) % 7;
      let cells = Array(off).fill('<span></span>').join('');
      for (let i = 1; i <= days; i++) cells += `<span class="${i === d.getDate() ? 'today' : ''}">${i}</span>`;
      const m = h('div', { class: 'popup calendar' }, `<b>${d.toLocaleDateString([], { month: 'long', year: 'numeric' })}</b><div class="cal-grid">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<i>${x}</i>`).join('')}${cells}</div>`);
      document.body.appendChild(m);
      m.style.left = Math.max(4, Math.min(r.left, innerWidth - m.offsetWidth - 4)) + 'px';
      openPopup = m;
    },
  };
  $$('[data-act]', panel).forEach(b => {
    b.setAttribute('data-popup-trigger', '');
    b.addEventListener('click', () => {
      const act = b.dataset.act, same = openPopup && openPopup.dataset.src === act;
      closePopups();
      if (same) return;               // second click on the same button closes its popup
      actions[act](b);
      if (openPopup) openPopup.dataset.src = act;
    });
  });

  /* Keyboard shortcuts */
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.altKey && (e.key === 't' || e.key === 'T')) { e.preventDefault(); spawnTerminal(); }
    if (e.altKey && e.key === 'F1') { e.preventDefault(); openWhisker(); }
    if (e.ctrlKey && e.altKey && e.key === 'd') { e.preventDefault(); showDesktop(); }
    if (e.altKey && e.key === 'F4') { const t = topWindow(); if (t) { e.preventDefault(); closeWin(t); } }
  });

  /* ------------------------------------------------------------------
     Public API
     ------------------------------------------------------------------ */
  window.OS = { $, $$, h, esc, icon, i16, fs, store, coarse, createWindow, dialog, notify, menuAt, openPath, openEditor, renderEditor, go, spawnTerminal, closePopups, SITE: S };

  /* Primary window for app pages: <template id="app" data-title data-icon data-width data-height> */
  const tpl = $('#app');
  if (tpl) {
    const Wn = createWindow({
      primary: true, title: tpl.dataset.title || document.title, icon: tpl.dataset.icon,
      width: +tpl.dataset.width || 820, height: +tpl.dataset.height || 540, className: tpl.dataset.class || '',
      maximized: tpl.dataset.maximized === 'true',
    });
    Wn.body.appendChild(tpl.content.cloneNode(true));
    window.OS.primary = Wn;
    const appId = tpl.dataset.app; if (appId) recordRecent(appId);
  }
  switchWS(curWS);

  /* Desktop page extras: conky-style widget + boot on first visit */
  if (isDesktopPage) {
    const conky = h('aside', { class: 'conky', 'aria-label': 'System info' }, `
      <div class="ck-time" data-clock="time"></div>
      <div class="ck-date" data-clock="date"></div>
      <div class="ck-line"></div>
      <div class="ck-row"><span>USER</span><b>${esc(S.owner)}</b></div>
      <div class="ck-row"><span>ROLE</span><b>${esc(S.role)}</b></div>
      <div class="ck-row"><span>HOST</span><b>${esc(S.user)}@${esc(S.host)}</b></div>
      <div class="ck-row"><span>UPTIME</span><b class="ck-up">0m</b></div>
      <div class="ck-row"><span>PROJECTS</span><b>${S.projects.length}</b></div>
      <div class="ck-row"><span>WRITEUPS</span><b>${S.writeups.length}</b></div>
      <div class="ck-line"></div>
      <div class="ck-hint">dbl-click icons · right-click desktop · Ctrl+Alt+T</div>`);
    document.body.appendChild(conky);
    const t0 = Date.now();
    setInterval(() => { const m = Math.floor((Date.now() - t0) / 60000); $('.ck-up', conky).textContent = m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; }, 10000);
    tick();

    /* Boot + login only on the very first visit. Remembered in localStorage
       so new tabs, closing an app and browser restarts skip it. Restart and
       Log Out in the power menu still show it on purpose. */
    let seen = store.get('booted', false);
    try { seen = seen || !!sessionStorage.getItem('booted'); } catch { /* blocked */ }
    if (!seen) {
      store.set('booted', true);
      boot(() => greeter('login', welcome));
    }
  }
  requestAnimationFrame(() => document.body.classList.add('ready'));
})();
