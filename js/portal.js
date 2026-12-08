/* =====================================================================
   portal.js: Lab Portal core. An Okta-style launcher of simulated
   consoles, plus the shared shell every console plugs into: state,
   router, page helpers, the labs drawer and a small SQL engine (used by
   the SIEM and osquery consoles).

   Consoles register themselves from their own files (js/lab-*.js):
     LP.register({ id, title, tile, brand, theme, notice, home, nav,
                   pages, labs, data, ver, search?, click?, set?,
                   input?, keydown?, badge?, onReset?, onSameRoute? })
   Routes look like #/<console>/<page>/<arg1>/<arg2>; #/ is the portal.
   Nothing here talks to any vendor or network: all state is local, and
   every company, person, IP and record is fictional.
   ===================================================================== */
(function () {
  'use strict';
  const { esc } = OS, W = OS.primary;
  const KEY = 'labportal.v2';
  const clone = o => JSON.parse(JSON.stringify(o));
  const has = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
  const CON = [];
  const byId = id => CON.find(c => c.id === id);
  let S = null, cur = null, labsOpen = false, navOpen = false, portalQ = '', portalSec = 'all', lastDone = null, curHash = '';

  /* ------------------------------------------------------------------ state */
  const freshCon = c => ({ ...clone(c.data()), f: {}, _v: c.ver || 1 });
  const fresh = () => { const s = { guide: true }; CON.forEach(c => { s[c.id] = freshCon(c); }); return s; };
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    if (!S || typeof S !== 'object') S = fresh();
    CON.forEach(c => { const s = S[c.id]; if (!s || typeof s !== 'object' || !s.f || s._v !== (c.ver || 1)) S[c.id] = freshCon(c); });
    if (typeof S.guide !== 'boolean') S.guide = true;
    try { localStorage.removeItem('labportal.v1'); } catch (e) { /* blocked */ }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } };
  /* A console's view of its own slice of state; survives resets. */
  const state = id => new Proxy({}, { get: (_, k) => S[id][k], set: (_, k, v) => { S[id][k] = v; return true; } });
  const changed = () => { save(); afterAction(); };
  const flag = (id, k) => { if (!S[id].f[k]) { S[id].f[k] = true; changed(); } };

  /* ------------------------------------------------------------------ icons */
  const P = {
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8"/>',
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    group: '<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.8"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M15 14.2c3.2-.4 6.5 1.4 6.5 5"/>',
    device: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M11 18.5h2"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    shield: '<path d="M12 2.5l8 3v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10v-6z"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    key: '<circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8L20 3M16.5 6.5l2.5 2.5M14 9l2 2"/>', api: '<path d="M8 6l-5 6 5 6M16 6l5 6-5 6M14 4l-4 16"/>',
    mail: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M3 6l9 7 9-7"/>', drive: '<path d="M8.5 3.5h7l6 10.5-3.5 6h-12L2.5 14z"/><path d="M2.5 14h19M8.5 3.5l6 10.5M15.5 3.5L9.5 14"/>',
    rules: '<path d="M4 6h10M4 12h16M4 18h7"/><circle cx="18" cy="6" r="2"/><circle cx="15" cy="18" r="2"/>', log: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    admin: '<path d="M12 2.5l8 3v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10v-6z"/><circle cx="12" cy="10" r="2.5"/><path d="M8 16.5c.8-1.8 2.2-2.6 4-2.6s3.2.8 4 2.6"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5M22 9v6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    grid: '<circle cx="5" cy="5" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="12" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5h.01"/>',
    warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    apps: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>',
    repo: '<path d="M5 19.5V5a2 2 0 0 1 2-2h12v14H7a2 2 0 0 0-2 2.5 2 2 0 0 0 2 2h12"/><path d="M9 7h6"/>',
    branch: '<circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="7" r="2.2"/><path d="M6 7.2v9.6M18 9.2c0 5-12 3-12 7.6"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="11" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
    cloud: '<path d="M7 19h10.5a4.5 4.5 0 0 0 .6-9 6 6 0 0 0-11.6 1.5A3.8 3.8 0 0 0 7 19z"/>',
    bucket: '<path d="M4 6l2 14h12l2-14"/><ellipse cx="12" cy="6" rx="8" ry="2.5"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    fire: '<path d="M12 22c4 0 7-2.8 7-7 0-4-3-6-4-10-2 2-2.5 4-2.5 5.5C11 9 10 7.5 10 5.5 7 8 5 11 5 15c0 4.2 3 7 7 7z"/>',
    term: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M6.5 9l3 3-3 3M12 15h5"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4.7V8M9 13h.01M15 13h.01M9.5 16.5h5"/><circle cx="12" cy="3.5" r="1.2"/>',
    plug: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>', laptop: '<rect x="4" y="4.5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
    db: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>', dash: '<rect x="3" y="3" width="8" height="10" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="3" y="15" width="8" height="6" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/>',
    bug: '<rect x="7" y="8" width="10" height="13" rx="5"/><path d="M12 11v10M7 14H3M21 14h-4M7 18l-3 2M17 18l3 2M7 10.5 4 8M17 10.5l3-2.5M9 8.5a3 3 0 0 1 6 0"/>',
    pkg: '<path d="M12 2.5l8.5 4.5v10L12 21.5 3.5 17V7z"/><path d="M3.5 7L12 11.5 20.5 7M12 11.5v10"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    okc: '<circle cx="12" cy="12" r="9.5"/><path d="M8 12.5l3 3 5-6"/>', tool: '<path d="M14.5 3.5a5 5 0 0 0-5.9 6.6L3 15.7V21h5.3l5.6-5.6a5 5 0 0 0 6.6-5.9l-3.2 3.2-3.6-.8-.8-3.6z"/>',
    tree: '<path d="M5 3v18M5 7h6M5 13h6M11 4h8v6h-8zM11 10h8v6h-8z"/>', save: '<path d="M5 3h11l4 4v14H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
  };
  const ic = (n, c = '') => `<svg class="lp-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
  const hue = s => [...String(s)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360;
  const av = (name, big) => `<span class="lp-av${big ? ' big' : ''}" style="--h:${hue(name)}">${esc((String(name || '?')[0] || '?').toUpperCase())}</span>`;

  /* -------------------------------------------------------- page helpers */
  const head = (t, sub, right = '') => `<div class="gw-ph"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${right}</div>`;
  const guide = (t, body) => S.guide ? `<aside class="gw-guide"><b>${ic('shield')} Security engineer's view: ${t}</b><div>${body}</div></aside>` : '';
  const card = (t, body, cls = '') => `<section class="gw-card ${cls}">${t ? `<h3>${t}</h3>` : ''}${body}</section>`;
  const chip = (txt, c) => `<span class="gw-chip c-${c}">${esc(txt)}</span>`;
  const sev = s => chip(s, /^(high|critical)$/i.test(s) ? 'bad' : /^medium$/i.test(s) ? 'warn' : 'blue');
  const sel = (key, opts, val) => `<select class="gw-sel" data-set="${esc(key)}">${opts.map(([v, l]) => `<option value="${esc(v)}"${v === val ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const tog = (key, on, label) => `<label class="gw-tog"><input type="checkbox" data-set="${esc(key)}"${on ? ' checked' : ''}><i></i><span>${label}</span></label>`;
  const link = (to, txt) => `<a data-go="${esc(to)}">${txt}</a>`;
  const table = (heads, body, empty = 'Nothing here.', cls = '') => `<div class="gw-table-wrap ${cls}"><table class="gw-table"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body ||
    `<tr><td colspan="${heads.length}" class="gw-empty t-mut">${empty}</td></tr>`}</tbody></table></div>`;
  const kv = pairs => `<dl class="gw-kv">${pairs.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const toast = msg => OS.notify(cur ? cur.title : 'Lab Portal', msg, 'portal', 3500);
  const btn = (attrs, label, cls = '') => `<button type="button" class="gw-btn ${cls}" ${attrs}>${label}</button>`;

  /* ================================================================ mini SQL
     SELECT [DISTINCT] cols|*|count/min/max/sum/avg(...) [AS x] FROM t
     [WHERE expr] [GROUP BY cols] [HAVING expr] [ORDER BY x [ASC|DESC]] [LIMIT n]
     expr: AND OR NOT ( ) = != <> < > <= >= LIKE ILIKE IN BETWEEN IS [NOT] NULL
     LIKE is case-insensitive here. Strings use 'single quotes'. */
  const KW = new Set(['select', 'distinct', 'from', 'where', 'group', 'by', 'having', 'order', 'asc', 'desc', 'limit', 'and', 'or', 'not', 'like', 'ilike', 'in', 'is', 'null', 'as', 'between', 'true', 'false']);
  const AGG = ['count', 'min', 'max', 'sum', 'avg'];
  function lex(src) {
    const out = [], re = /\s+|--[^\n]*|'((?:[^']|'')*)'|(\d+(?:\.\d+)?)|([A-Za-z_][\w.]*)|(<=|>=|<>|!=|=|<|>|\(|\)|\*|,|;)/y;
    let i = 0;
    while (i < src.length) {
      re.lastIndex = i; const m = re.exec(src);
      if (!m) throw new Error(src[i] === "'" ? 'A string is missing its closing quote (\')' : src[i] === '"' ? 'Use single quotes for text values, e.g. country = \'IE\'' : `Unexpected character "${src[i]}" at position ${i + 1}`);
      i = re.lastIndex;
      if (m[1] !== undefined) out.push({ t: 'str', v: m[1].replace(/''/g, "'") });
      else if (m[2] !== undefined) out.push({ t: 'num', v: +m[2] });
      else if (m[3] !== undefined) { const lw = m[3].toLowerCase(); out.push(KW.has(lw) ? { t: 'kw', v: lw } : { t: 'id', v: m[3] }); }
      else if (m[4] !== undefined) out.push({ t: 'op', v: m[4] });
    }
    return out;
  }
  function parse(src) {
    const T = lex(src); let p = 0;
    const peek = () => T[p], next = () => T[p++];
    const isKw = (...k) => !!T[p] && T[p].t === 'kw' && k.includes(T[p].v);
    const isOp = v => !!T[p] && T[p].t === 'op' && T[p].v === v;
    const found = () => T[p] ? ` but found "${T[p].v}"` : ' at the end of the query';
    const want = (t, v, msg) => { const x = T[p]; if (!x || x.t !== t || (v && x.v !== v)) throw new Error((msg || `Expected ${v || t}`) + found()); p++; return x; };
    const kw = k => want('kw', k, `Expected ${k.toUpperCase()}`);
    function call() {
      const name = next().v.toLowerCase();
      if (!AGG.includes(name)) throw new Error(`Unknown function ${name}(). Available: ${AGG.join(', ')}`);
      want('op', '('); let distinct = false, arg;
      if (isKw('distinct')) { p++; distinct = true; }
      if (isOp('*')) { p++; arg = '*'; } else arg = want('id', null, `Expected a column name inside ${name}()`).v;
      want('op', ')');
      if (arg === '*' && name !== 'count') throw new Error(`${name}(*) isn't valid: give it a column`);
      return { k: 'agg', fn: name, arg, distinct, key: `${name}(${distinct ? 'distinct ' : ''}${arg})` };
    }
    function primary() {
      const x = peek(); if (!x) throw new Error('The query ends too early');
      if (x.t === 'op' && x.v === '(') { p++; const e = expr(); want('op', ')', 'Missing a closing )'); return e; }
      if (x.t === 'str' || x.t === 'num') { p++; return { k: 'lit', v: x.v }; }
      if (x.t === 'kw' && ['null', 'true', 'false'].includes(x.v)) { p++; return { k: 'lit', v: x.v === 'null' ? null : x.v === 'true' ? 1 : 0 }; }
      if (x.t === 'id') { if (T[p + 1] && T[p + 1].t === 'op' && T[p + 1].v === '(') return call(); p++; return { k: 'col', n: x.v }; }
      throw new Error(`Unexpected "${x.v}"`);
    }
    function cmp() {
      const l = primary(); let neg = false;
      if (isKw('not') && T[p + 1] && T[p + 1].t === 'kw' && ['like', 'ilike', 'in', 'between'].includes(T[p + 1].v)) { p++; neg = true; }
      if (isKw('like', 'ilike')) { p++; return { k: 'like', l, r: primary(), neg }; }
      if (isKw('in')) { p++; want('op', '(', 'Expected ( after IN'); const list = [primary()]; while (isOp(',')) { p++; list.push(primary()); } want('op', ')', 'Missing a closing ) after the IN list'); return { k: 'in', l, list, neg }; }
      if (isKw('between')) { p++; const a = primary(); kw('and'); return { k: 'between', l, a, b: primary(), neg }; }
      if (isKw('is')) { p++; let n = false; if (isKw('not')) { p++; n = true; } kw('null'); return { k: 'isnull', l, neg: n }; }
      const x = peek();
      if (x && x.t === 'op' && ['=', '!=', '<>', '<', '>', '<=', '>='].includes(x.v)) { p++; return { k: 'cmp', op: x.v === '<>' ? '!=' : x.v, l, r: primary() }; }
      return l;
    }
    function not() { if (isKw('not')) { p++; return { k: 'not', e: not() }; } return cmp(); }
    function and() { let l = not(); while (isKw('and')) { p++; l = { k: 'and', l, r: not() }; } return l; }
    function expr() { let l = and(); while (isKw('or')) { p++; l = { k: 'or', l, r: and() }; } return l; }

    kw('select'); const q = { items: [], distinct: false, src };
    if (isKw('distinct')) { p++; q.distinct = true; }
    if (isOp('*')) { p++; q.star = true; } else {
      do {
        if (q.items.length) p++;
        const e = primary(); if (e.k !== 'col' && e.k !== 'agg') throw new Error('SELECT takes column names, * or count/min/max/sum/avg');
        let as = null;
        if (isKw('as')) { p++; as = want('id', null, 'Expected a name after AS').v; } else if (peek() && peek().t === 'id') as = next().v;
        q.items.push({ e, as });
      } while (isOp(','));
    }
    kw('from'); q.from = want('id', null, 'Expected a table name after FROM').v;
    if (isKw('where')) { p++; q.where = expr(); }
    if (isKw('group')) { p++; kw('by'); q.group = []; do { if (q.group.length) p++; q.group.push(want('id', null, 'Expected a column after GROUP BY').v); } while (isOp(',')); }
    if (isKw('having')) { p++; q.having = expr(); }
    if (isKw('order')) { p++; kw('by'); q.order = []; do { if (q.order.length) p++; const e = primary(); let desc = false; if (isKw('asc', 'desc')) desc = next().v === 'desc'; q.order.push({ e, desc }); } while (isOp(',')); }
    if (isKw('limit')) { p++; q.limit = want('num', null, 'Expected a number after LIMIT').v; }
    if (isOp(';')) p++;
    if (p < T.length) throw new Error(`Unexpected "${T[p].v}". Clauses go in this order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT`);
    return q;
  }
  const num = v => typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' && !isNaN(v) ? +v : NaN);
  function cmpv(a, op, b) {
    if (a == null || b == null) return false;
    const na = num(a), nb = num(b); let c;
    if (!isNaN(na) && !isNaN(nb)) c = na - nb; else { a = String(a); b = String(b); c = a < b ? -1 : a > b ? 1 : 0; }
    return op === '=' ? c === 0 : op === '!=' ? c !== 0 : op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0;
  }
  const truthy = v => !!v && v !== '0';
  function aggv(a, rs) {
    let vs = a.arg === '*' ? rs : rs.map(r => r[a.arg]).filter(v => v != null && v !== '');
    if (a.distinct) vs = [...new Set(vs.map(v => (typeof v === 'object' ? JSON.stringify(v) : v)))];
    if (a.fn === 'count') return vs.length;
    if (!vs.length) return null;
    if (a.fn === 'sum' || a.fn === 'avg') { const s = vs.reduce((t, v) => t + (num(v) || 0), 0); return a.fn === 'sum' ? s : Math.round(s / vs.length * 100) / 100; }
    return vs.reduce((m, v) => (m === undefined || cmpv(v, a.fn === 'min' ? '<' : '>', m)) ? v : m, undefined);
  }
  function sql(src, tables) {
    const q = parse(src);
    const tk = Object.keys(tables).find(k => k.toLowerCase() === q.from.toLowerCase());
    if (!tk) throw new Error(`No such table: ${q.from}. Tables you can query: ${Object.keys(tables).join(', ')}`);
    const tb = tables[tk], colset = new Set(tb.cols), aliases = new Set(q.items.map(i => i.as).filter(Boolean)), aggs = new Map();
    const noCol = n => new Error(`No such column: ${n}. Columns in ${tk}: ${tb.cols.join(', ')}`);
    const walk = (e, inWhere) => {
      if (!e) return;
      if (e.k === 'agg') { if (inWhere) throw new Error('count(), min() and friends belong in HAVING (after GROUP BY), not in WHERE'); if (e.arg !== '*' && !colset.has(e.arg)) throw noCol(e.arg); aggs.set(e.key, e); }
      if (e.k === 'col' && !colset.has(e.n) && (inWhere || !aliases.has(e.n))) throw noCol(e.n);
      ['l', 'r', 'e', 'a', 'b'].forEach(k => walk(e[k], inWhere)); (e.list || []).forEach(x => walk(x, inWhere));
    };
    q.items.forEach(i => walk(i.e)); walk(q.where, true); walk(q.having); (q.order || []).forEach(o => walk(o.e));
    (q.group || []).forEach(g => { if (!colset.has(g)) throw noCol(g); });
    const val = (e, env) => {
      switch (e.k) {
        case 'lit': return e.v;
        case 'col': return has(env, e.n) ? env[e.n] : null;
        case 'agg': return env[e.key];
        case 'and': return truthy(val(e.l, env)) && truthy(val(e.r, env));
        case 'or': return truthy(val(e.l, env)) || truthy(val(e.r, env));
        case 'not': return !truthy(val(e.e, env));
        case 'cmp': return cmpv(val(e.l, env), e.op, val(e.r, env));
        case 'like': { const s = val(e.l, env), pat = val(e.r, env); if (s == null || pat == null) return false;
          const re = new RegExp('^' + String(pat).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i'); return re.test(String(s)) !== e.neg; }
        case 'in': { const v = val(e.l, env); return v != null && e.list.some(x => cmpv(v, '=', val(x, env))) !== e.neg; }
        case 'between': { const v = val(e.l, env); return (cmpv(v, '>=', val(e.a, env)) && cmpv(v, '<=', val(e.b, env))) !== e.neg; }
        case 'isnull': { const v = val(e.l, env); return (v == null || v === '') !== e.neg; }
      }
      return null;
    };
    const matched = tb.rows.filter(r => !q.where || truthy(val(q.where, r)));
    const grouped = !!q.group || aggs.size > 0;
    let envs;
    if (grouped) {
      const gm = new Map();
      matched.forEach(r => { const k = JSON.stringify((q.group || []).map(g => r[g])); if (!gm.has(k)) gm.set(k, []); gm.get(k).push(r); });
      if (!q.group && !gm.size) gm.set('[]', []);
      envs = [...gm.values()].map(rs => { const env = { ...(rs[0] || {}) }; Object.defineProperty(env, '__rows', { value: rs }); aggs.forEach((a, key) => { env[key] = aggv(a, rs); }); return env; });
    } else envs = matched.map(r => ({ ...r }));
    envs.forEach(env => q.items.forEach(i => { if (i.as) env[i.as] = val(i.e, env); }));
    if (q.having) { if (!grouped) throw new Error('HAVING needs GROUP BY (or an aggregate like count(*))'); envs = envs.filter(env => truthy(val(q.having, env))); }
    if (q.order) envs.sort((x, y) => {
      for (const o of q.order) { const a = val(o.e, x), b = val(o.e, y);
        if (a == null && b == null) continue; if (a == null) return 1; if (b == null) return -1; if (cmpv(a, '=', b)) continue;
        const c = cmpv(a, '<', b) ? -1 : 1; return o.desc ? -c : c; }
      return 0; });
    const cols = q.star ? tb.cols.slice() : q.items.map(i => i.as || (i.e.k === 'agg' ? i.e.key : i.e.n));
    let out = envs.map(env => ({ env, row: q.star ? tb.cols.map(c => env[c]) : q.items.map(i => val(i.e, env)) }));
    if (q.distinct) { const seen = new Set(); out = out.filter(o => { const k = JSON.stringify(o.row); if (seen.has(k)) return false; seen.add(k); return true; }); }
    if (q.limit != null) out = out.slice(0, q.limit);
    const rows = out.map(o => o.row);
    return { q, table: tk, cols, rows, grouped, matched, envs: out.map(o => o.env),
      objs: rows.map(r => Object.fromEntries(cols.map((c, i) => [c.toLowerCase(), r[i]]))),
      ids: grouped ? [] : out.map(o => o.env.id) };
  }
  const sqlTable = (res, hl) => table(res.cols.map(esc), res.rows.map((r, i) => `<tr${hl && hl(res.objs[i]) ? ' class="hl"' : ''}>${r.map(v => `<td>${v == null ? '<span class="t-mut">null</span>' : esc(v)}</td>`).join('')}</tr>`).join(''), 'Query ran: 0 rows.', 'mono');

  /* ================================================================ PORTAL */
  const SECS = [['identity', 'Identity & SaaS', 'user'], ['cloud', 'Cloud & code', 'cloud'], ['detect', 'Detection & response', 'shield'], ['ai', 'AI security', 'bot']];
  const labCount = c => [(c.labs || []).filter(l => l.steps.every(st => st.ok())).length, (c.labs || []).length];
  function portal() {
    const q = portalQ.toLowerCase();
    const sections = SECS.filter(([k]) => portalSec === 'all' || portalSec === k)
      .map(([k, l]) => [l, CON.filter(c => c.tile.sec === k && (!q || (c.tile.name + c.tile.sub + (c.tile.tags || '')).toLowerCase().includes(q)))]).filter(([, cs]) => cs.length);
    const [dn, tot] = CON.reduce(([a, b], c) => { const [x, y] = labCount(c); return [a + x, b + y]; }, [0, 0]);
    return `<div class="po">
      <header class="po-top"><span class="po-logo">H</span><b>Halcyon Labs</b><span class="po-chip">Lab Portal</span>
        <label class="po-search">${ic('search')}<input type="search" placeholder="Search your apps" value="${esc(portalQ)}" data-in="portalQ" aria-label="Search apps"></label>
        <span class="po-grow"></span><span class="po-user">${av('Guest')}<span>Guest</span></span></header>
      <div class="po-body">
        <nav class="po-side"><div class="po-sh">My Apps</div>
          ${[['all', 'All apps', 'apps'], ...SECS].map(([k, l, i]) => `<button type="button" class="po-nav${portalSec === k ? ' on' : ''}" data-sec="${esc(k)}">${ic(i)}${esc(l)}</button>`).join('')}
          <div class="po-sh">Training · ${dn}/${tot} labs</div>
          ${CON.map(c => { const [x, y] = labCount(c); return `<button type="button" class="po-nav" data-go="/${esc(c.id)}/${esc(c.home)}" data-labs="1">${ic('cap')}${esc(c.tile.name)} <em class="${x === y ? 't-ok' : ''}">${x}/${y}</em></button>`; }).join('')}
          <button type="button" class="po-nav po-reset" data-a="resetall">${ic('reset')}Reset all labs</button>
          <div class="po-foot">Training environment. Simulated consoles with fictional data for a made-up company. Not affiliated with Google, GitHub or any other vendor named.</div></nav>
        <main class="po-main"><h1>My Apps</h1>
          <p class="po-sub">Pick a technology to practise on. Each tile opens a simulated console for the same fictional company, Halcyon Labs, with guided labs a security operations engineer would actually do. The incidents connect: the SIEM sees what happens in Workspace, GitHub, GCP and on the laptops.</p>
          ${sections.map(([s, cs]) => `<h2>${esc(s)}</h2><div class="po-tiles">${cs.map(c => { const t = c.tile, [x, y] = labCount(c);
            return `<button type="button" class="po-tile" data-go="/${esc(c.id)}/${esc(c.home)}"><span class="po-mark" style="--c:${t.c}">${esc(t.mark)}</span><b>${esc(t.name)}</b><small>${esc(t.sub)}</small><span class="po-live${x === y ? ' done' : ''}">${x === y ? '✓ ' : ''}${x}/${y} labs</span></button>`; }).join('')}</div>`).join('') || '<p class="po-sub">No apps match.</p>'}
        </main></div></div>`;
  }

  /* ================================================================ LABS */
  function labsPanel(c) {
    const labs = c.labs || [];
    const firstOpen = labs.find(l => l.steps.some(s => !s.ok()));
    return `<aside class="gw-labs${labsOpen ? ' open' : ''}" aria-label="Labs"><header><b>${ic('cap')} Labs</b><span class="gw-grow"></span><button type="button" class="gw-ib" data-a="labs" title="Close">${ic('x')}</button></header>
      <p class="t-mut">Guided scenarios. Steps tick themselves off as you do them in the console.</p>
      ${labs.map(l => { const n = l.steps.filter(s => s.ok()).length, all = n === l.steps.length; return `<details class="gw-lab${all ? ' done' : ''}"${firstOpen === l ? ' open' : ''}>
        <summary><span><b>${esc(l.name)}</b><small>${esc(l.who)}</small></span><em>${n}/${l.steps.length}</em></summary>
        <ol>${l.steps.map(s => `<li class="${s.ok() ? 'ok' : ''}">${ic(s.ok() ? 'check' : 'info')}<span>${s.html || esc(s.t)}</span>${s.ok() ? '' : `<a data-go="${esc(s.go)}">Go</a>`}</li>`).join('')}</ol>
        ${all ? `<p class="gw-debrief">${ic('star')} ${esc(l.debrief)}</p>` : ''}</details>`; }).join('')}
      <button type="button" class="gw-btn" data-a="reset">${ic('reset')} Reset this console</button></aside>`;
  }
  function afterAction() {
    const done = [];
    CON.forEach(c => (c.labs || []).forEach(l => { if (l.steps.every(s => s.ok())) done.push(c.id + ':' + l.id); }));
    if (lastDone) done.filter(d => !lastDone.includes(d)).forEach(d => { const [cid, lid] = d.split(':'), c = byId(cid);
      OS.notify(c.title, `🎓 Lab complete: <b>${esc(c.labs.find(l => l.id === lid).name)}</b>`, 'portal', 4500); });
    lastDone = done;
  }

  /* ============================================================ SHELL */
  W.el.classList.add('app-lp');
  W.body.innerHTML = '<div class="lp"></div>';
  const root = W.body.querySelector('.lp');

  function consoleView(c, page, a1, a2) {
    if (!has(c.pages, page)) page = c.home;
    const body = c.pages[page](a1, a2);
    const left = (c.labs || []).reduce((n, l) => n + l.steps.filter(s => !s.ok()).length, 0);
    return `<div class="gw ${c.theme}${navOpen ? ' nav-open' : ''}" data-con="${esc(c.id)}">
      <header class="gw-top"><button type="button" class="gw-ib" data-a="nav" title="Main menu">${ic('menu')}</button>
        <span class="gw-brand"><span class="gw-mark">${ic(c.brand.icon)}</span><b>${esc(c.brand.name)}</b><span class="gw-train">Training simulator</span></span>
        <label class="gw-search">${ic('search')}<input type="search" placeholder="${esc(c.brand.search || 'Search')}" data-in="gsearch" aria-label="Search"><div class="gw-sres"></div></label>
        <span class="gw-grow"></span>
        <button type="button" class="gw-labbtn" data-a="labs">${ic('cap')}<span>Labs</span>${left ? `<em>${left}</em>` : ''}</button>
        <button type="button" class="gw-ib" data-a="guide" title="Toggle security engineer notes" aria-pressed="${S.guide}">${ic('shield')}</button>
        <button type="button" class="gw-ib" data-go="/" title="Back to Lab Portal">${ic('grid')}</button>${av('Guest')}</header>
      <div class="gw-body"><nav class="gw-nav">${c.nav.map(([g, items]) => `${g ? `<div class="gw-ng">${esc(g)}</div>` : ''}${items.map(([k, n, i]) => {
        const b = c.badge ? c.badge(k) : 0;
        return `<button type="button" class="gw-navi${k === page ? ' on' : ''}" data-go="${esc(k)}">${ic(i)}<span>${esc(n)}</span>${b ? `<em>${b}</em>` : ''}</button>`; }).join('')}`).join('')}
        <div class="gw-navfoot">Simulated console · fictional data · ${esc(c.notice)}</div></nav>
        <div class="gw-scrim" data-a="nav"></div>
        <main class="gw-main" tabindex="-1">${body}</main>${labsPanel(c)}</div></div>`;
  }
  const pageNames = c => { const m = {}; c.nav.forEach(([, it]) => it.forEach(([k, n]) => { m[k] = n; })); return m; };

  /* -------------------------------------------------------------- router */
  const parts = () => location.hash.replace(/^#\/?/, '').split('/').map(s => { try { return decodeURIComponent(s); } catch (e) { return s; } });
  function route(to) {
    const h = '#/' + to;
    if (location.hash === h) { if (cur && cur.onSameRoute) cur.onSameRoute(); render(); } else location.hash = h;
  }
  function render() {
    curHash = location.hash;
    const p = parts(), c = byId(p[0]);
    const key = p.slice(0, 2).join('/'), y = (root.querySelector('.gw-main') || {}).scrollTop || 0, same = root.dataset.page === key;
    if (c !== cur) { labsOpen = labsOpen && !!c; }
    cur = c || null;
    if (c) { root.innerHTML = consoleView(c, p[1] || c.home, p[2], p[3]); W.setTitle && W.setTitle(`${c.title} · Lab Portal`); }
    else { root.innerHTML = portal(); W.setTitle && W.setTitle('Lab Portal'); }
    root.dataset.page = key;
    const m = root.querySelector('.gw-main'); if (m && same) m.scrollTop = y;
    if (lastDone === null) afterAction();
  }
  const rerender = () => render();
  window.addEventListener('hashchange', () => { if (location.hash !== curHash) render(); });

  /* -------------------------------------------------------------- events */
  function resetCon(c) { S[c.id] = freshCon(c); if (c.onReset) c.onReset(); save(); lastDone = null; afterAction(); }
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('input[type=checkbox][data-pick]')) return;
    const g = t.closest('[data-go]');
    if (g) {
      e.preventDefault(); const to = g.dataset.go; navOpen = false;
      if (g.dataset.labs) labsOpen = true;
      const box = root.querySelector('.gw-sres'); if (box) box.innerHTML = '';
      return to.startsWith('/') ? route(to.slice(1)) : route((cur ? cur.id + '/' : '') + to);
    }
    const sec = t.closest('[data-sec]'); if (sec) { portalSec = sec.dataset.sec; return rerender(); }
    const m = t.closest('[data-mock]'); if (m) return toast(`"${esc(m.dataset.mock)}" isn't modelled in this simulator.`);
    const a = t.closest('[data-a]');
    if (a) switch (a.dataset.a) {
      case 'nav': navOpen = !navOpen; return rerender();
      case 'labs': labsOpen = !labsOpen; return rerender();
      case 'guide': S.guide = !S.guide; save(); return rerender();
      case 'reset': { const c = cur; if (!c) return;
        OS.dialog({ title: `Reset ${c.tile.name}?`, icon: 'portal', message: 'Everything in this console goes back to the start, and its lab progress is cleared.', buttons: [{ label: 'Cancel' }, { label: 'Reset', action: () => { resetCon(c); rerender(); toast('Console reset.'); } }] }); return; }
      case 'resetall':
        OS.dialog({ title: 'Reset all labs?', icon: 'portal', message: 'Every console goes back to the start and all lab progress is cleared.', buttons: [{ label: 'Cancel' }, { label: 'Reset all', action: () => { CON.forEach(resetCon); rerender(); toast('All consoles reset.'); } }] }); return;
    }
    if (cur && cur.click && cur.click(t, parts(), e)) rerender();
  });
  root.addEventListener('change', e => {
    const t = e.target;
    if (cur && cur.change && cur.change(t)) return rerender();
    if (t.dataset.set && cur && cur.set) { cur.set(t.dataset.set, t.type === 'checkbox' ? t.checked : t.value); changed(); rerender(); }
  });
  root.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.in === 'portalQ') { portalQ = t.value; const p = t.selectionStart; rerender(); const n = root.querySelector('[data-in="portalQ"]'); n.focus(); n.setSelectionRange(p, p); return; }
    if (t.dataset.in === 'gsearch' && cur) {
      const q = t.value.trim().toLowerCase(), box = root.querySelector('.gw-sres');
      const hits = !q ? [] : [...(cur.search ? cur.search(q) : []), ...Object.entries(pageNames(cur)).filter(([, n]) => n.toLowerCase().includes(q)).map(([k, n]) => [k, n, 'Page'])].slice(0, 8);
      box.innerHTML = hits.map(([to, n, k]) => `<button type="button" data-go="${esc(to)}">${esc(n)}<small>${esc(k)}</small></button>`).join('') || (q ? '<span class="t-mut">No results</span>' : '');
      return;
    }
    if (cur && cur.input) cur.input(t);
  });
  root.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset.in === 'gsearch') { const b = root.querySelector('.gw-sres button'); if (b) b.click(); return; }
    if (e.key === 'Escape' && labsOpen) { labsOpen = false; return rerender(); }
    if (cur && cur.keydown && cur.keydown(e)) rerender();
  });

  /* -------------------------------------------------------------- API */
  window.LP = {
    register: c => { CON.push(c); }, state, flag, changed, save, rerender, route, sql, sqlTable, parts,
    esc, ic, av, head, guide, card, chip, sev, sel, tog, link, table, kv, toast, btn, clone, has, root: () => root,
    S: () => S, con: id => S[id],
  };
  document.addEventListener('DOMContentLoaded', () => {
    load();
    if (!location.hash) { try { history.replaceState(null, '', '#/'); } catch (e) { /* file:// */ } }
    render();
  });
})();
