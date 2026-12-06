/* =====================================================================
   artex.js: ARTEX design study. A static, non-functional model of the
   ARTEX web UI (an open-source AI penetration testing framework), with a
   guide on every page explaining how it is configured and what it does.
   Nothing here talks to a network: all data comes from artex-data.js.
   ===================================================================== */
(function () {
  'use strict';
  const { esc } = OS, D = window.ARTEX, W = OS.primary;
  const KEY = 'artex.v1';
  const pref = Object.assign({ dark: false, guide: true, banner: true }, OS.store ? OS.store.get(KEY, {}) : {});
  const savePref = () => { try { OS.store ? OS.store.set(KEY, pref) : 0; } catch (e) { /* ignore */ } };

  /* ------------------------------------------------------------- icons (16px, stroke) */
  const P = {
    dashboard: '<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>',
    chat: '<path d="M2.5 3.5h11v7.5h-7l-3 2.5v-2.5h-1z"/>',
    tasks: '<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="3.3"/><circle cx="8" cy="8" r=".8" fill="currentColor"/>',
    findings: '<ellipse cx="8" cy="9" rx="3.5" ry="4.5"/><path d="M8 4.5v9M4.5 9H2M14 9h-2.5M4.8 6L3 4.5M11.2 6L13 4.5M4.8 12L3 13.5M11.2 12l1.8 1.5M6.3 4.6L5.5 2.5M9.7 4.6l.8-2.1"/>',
    traffic: '<path d="M1.5 8.5h3l2-5 3 9 2-4h3"/>',
    tool: '<path d="M2.5 4.5l3.5 3.5-3.5 3.5M8 12h5.5"/>',
    llmrec: '<circle cx="8" cy="8" r="1.6"/><path d="M5 5a4.2 4.2 0 0 0 0 6M11 5a4.2 4.2 0 0 1 0 6M3 3a7 7 0 0 0 0 10M13 3a7 7 0 0 1 0 10"/>',
    assets: '<rect x="6" y="1.5" width="4" height="3.5" rx=".8"/><rect x="1.5" y="11" width="4" height="3.5" rx=".8"/><rect x="10.5" y="11" width="4" height="3.5" rx=".8"/><path d="M8 5v3M3.5 11V8h9v3"/>',
    sync: '<path d="M2.5 2.5h7v11h-7zM12 5.5l2 2-2 2M14 7.5H9"/>',
    folder: '<path d="M1.5 4a1 1 0 0 1 1-1h3.5l1.5 1.5h6a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"/>',
    llm: '<circle cx="8" cy="8" r="6"/><path d="M8 2v12M3 5.5c3 1.5 7 1.5 10 0M3 10.5c3-1.5 7-1.5 10 0"/>',
    agents: '<rect x="2.5" y="5" width="11" height="8" rx="2"/><path d="M8 2v3M5.5 9h.01M10.5 9h.01" stroke-width="2"/>',
    mcp: '<path d="M6 2v3.5M10 2v3.5M4 5.5h8v2a4 4 0 0 1-8 0zM8 11.5V14"/>',
    skills: '<path d="M8 2l1.3 3.2L12.5 6 10 8.3l.6 3.4L8 10.1l-2.6 1.6.6-3.4L3.5 6l3.2-.8z"/>',
    wrench: '<path d="M10.5 2a3 3 0 0 0-2.9 3.8L2.5 11a1.4 1.4 0 0 0 2 2l5.2-5.1A3 3 0 0 0 13.6 5l-1.8 1.8-1.6-.4-.4-1.6L11.6 3A3 3 0 0 0 10.5 2z"/>',
    bell: '<path d="M4 11V7a4 4 0 0 1 8 0v4l1.5 1.5h-11z"/><path d="M6.5 14a1.5 1.5 0 0 0 3 0"/>',
    shield: '<path d="M8 1.8l5 2v4c0 3.2-2.1 5.4-5 6.4-2.9-1-5-3.2-5-6.4v-4z"/><path d="M8 5v3.5M8 10.5h.01"/>',
    block: '<circle cx="8" cy="8" r="6"/><path d="M3.8 3.8l8.4 8.4"/>',
    approve: '<rect x="3" y="2.5" width="10" height="11.5" rx="1.2"/><path d="M6 1.5h4v2H6zM5.5 7h5M5.5 10h3"/>',
    logs: '<path d="M4 2.5h7.5v10a1.5 1.5 0 0 1-3 0V11H2.5v1.5A1.5 1.5 0 0 0 4 14h6M4 2.5A1.5 1.5 0 0 0 2.5 4v1H4M6 5.5h3.5M6 8h3.5"/>',
    settings: '<path d="M2 4.5h6M11 4.5h3M2 11.5h2M7 11.5h7"/><circle cx="9.5" cy="4.5" r="1.5"/><circle cx="5.5" cy="11.5" r="1.5"/>',
    arch: '<rect x="1.5" y="2" width="5" height="4" rx="1"/><rect x="9.5" y="2" width="5" height="4" rx="1"/><rect x="5.5" y="10" width="5" height="4" rx="1"/><path d="M4 6v2h8V6M8 8v2"/>',
    setup: '<path d="M8 2v8M5 7l3 3 3-3M3 12.5h10"/>',
    side: '<rect x="2" y="2.5" width="12" height="11" rx="1.5"/><path d="M6 2.5v11"/>',
    search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>',
    gear: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"/>',
    moon: '<path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.3 4.3 0 0 0 6.5 6.5z"/>',
    sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>',
    info: '<circle cx="8" cy="8" r="6"/><path d="M8 7v4M8 5h.01"/>',
    clock: '<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.5 1.5"/>',
    alert: '<path d="M8 2l6.5 11.5h-13z"/><path d="M8 6.5v3M8 11.5h.01"/>',
    oct: '<path d="M5.5 1.8h5l3.7 3.7v5l-3.7 3.7h-5l-3.7-3.7v-5z"/><path d="M8 5v3.5M8 10.5h.01"/>',
    retest: '<path d="M2.5 8a5.5 5.5 0 1 0 1.7-4M2.5 2.5v3h3"/>',
    dive: '<path d="M8 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM4 14v-3l4-4 4 4v3"/>',
    export: '<path d="M8 2v8M5 7l3 3 3-3M3 13h10"/>',
    chev: '<path d="M6 4l4 4-4 4"/>',
    back: '<path d="M13 8H3M7 4L3 8l4 4"/>',
    pause: '<path d="M5.5 3v10M10.5 3v10"/>',
    out: '<path d="M6 3h7v7M13 3L4 12"/>',
    send: '<path d="M2 8l12-5.5L10 14l-2-4.5z"/>',
    plus: '<path d="M8 3v10M3 8h10"/>',
    minus: '<path d="M3 8h10"/>',
    fit: '<path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/>',
    x: '<path d="M4 4l8 8M12 4l-8 8"/>',
    dots: '<circle cx="8" cy="3.5" r=".9" fill="currentColor"/><circle cx="8" cy="8" r=".9" fill="currentColor"/><circle cx="8" cy="12.5" r=".9" fill="currentColor"/>',
  };
  const ic = (n, cls = '') => `<svg class="ax-i ${cls}" viewBox="0 0 16 16" aria-hidden="true">${P[n] || ''}</svg>`;
  /* ARTEX wordmark: an infinity loop in the brand blue-violet (drawn for this study) */
  const LOGO = `<svg class="ax-logo" viewBox="0 0 40 24" aria-hidden="true"><defs><linearGradient id="axg" x1="0" x2="1"><stop offset="0" stop-color="#5b6cff"/><stop offset="1" stop-color="#a24bff"/></linearGradient></defs>
    <path d="M20 12c-3-4-5.5-6-8.5-6a6 6 0 0 0 0 12c3 0 5.5-2 8.5-6s5.5-6 8.5-6a6 6 0 0 1 0 12c-3 0-5.5-2-8.5-6z" fill="none" stroke="url(#axg)" stroke-width="3.2" stroke-linecap="round"/></svg>`;

  /* ------------------------------------------------------------- navigation */
  const NAV = [
    ['Features', [
      ['dashboard', 'Dashboard', 'dashboard'], ['chat', 'Chat', 'chat'], ['tasks', 'Tasks', 'tasks'], ['findings', 'Findings', 'findings'],
      ['traffic', 'Traffic', 'traffic'], ['toolruns', 'Tool runs', 'tool'], ['llmrec', 'LLM records', 'llmrec'], ['assets', 'Assets', 'assets'],
      ['assetsync', 'Asset sync', 'sync'], ['workspace', 'Workspace', 'folder']]],
    ['System', [
      ['llm', 'LLM', 'llm'], ['agents', 'Agents', 'agents'], ['mcp', 'MCP', 'mcp'], ['skills', 'Skills', 'skills'], ['tools', 'Tools', 'wrench'],
      ['notifications', 'Notifications', 'bell'], ['rules', 'Intercept rules', 'shield'], ['blocking', 'Asset blocking', 'block'],
      ['approvals', 'Approvals', 'approve'], ['logs', 'Logs', 'logs'], ['settings', 'System settings', 'settings']]],
    ['Design study', [['arch', 'How it\'s built', 'arch'], ['setup', 'Setup & config', 'setup']]],
  ];
  const PAGE_NAME = {}; NAV.forEach(([, items]) => items.forEach(([id, name]) => { PAGE_NAME[id] = name; }));

  /* -------------------------------------------------------------- helpers */
  const SEV = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' };
  const STATUS = { confirmed: 'Confirmed', pending: 'Pending', fixed: 'Fixed' };
  const taskOf = id => D.tasks.find(t => t.id === id) || { name: id };
  const sevPill = s => `<span class="ax-pill sev-${s}">${s === 'critical' ? '● ' : ''}${SEV[s]}</span>`;
  const stPill = s => `<span class="ax-pill st-${s}">● ${STATUS[s]}</span>`;
  const count = (arr, f) => arr.filter(f).length;
  const head = (title, sub, right = '') => `<div class="ax-ph"><div><h1>${title}</h1><p>${sub}</p></div>${right}</div>`;
  const card = (title, body, cls = '', right = '') => `<section class="ax-card ${cls}"><header>${title}${right ? `<span class="ax-ch-r">${right}</span>` : ''}</header>${body}</section>`;
  const kv = rows => `<dl class="ax-kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const code = s => `<pre class="ax-code">${esc(s)}</pre>`;
  /* Guide callout: the "insight" layer explaining what the real page does and how it is configured */
  const guide = (title, body) => `<aside class="ax-guide"><b>${ic('info')} ${title}</b><div>${body}</div></aside>`;
  const notify = msg => OS.notify('ARTEX (design study)', msg, 'artex', 3500);
  const MOCK = 'This is a design study: nothing runs.';

  /* --------------------------------------------------------------- layout */
  W.el.classList.add('app-artex');
  W.body.innerHTML = `
  <div class="ax${pref.dark ? ' dark' : ''}${pref.guide ? '' : ' noguide'}">
    <nav class="ax-side" aria-label="ARTEX navigation">
      <div class="ax-brand">${LOGO}<b>ARTEX</b><small>design study</small></div>
      <div class="ax-navs">${NAV.map(([g, items]) => `<div class="ax-ng"><div class="ax-ngh">${g}</div>${items.map(([id, name, i]) =>
        `<button type="button" class="ax-nav" data-p="${id}">${ic(i)}<span>${name}</span>${id === 'approvals' ? `<em class="ax-badge">${D.approvals.length}</em>` : ''}</button>`).join('')}</div>`).join('')}</div>
      <div class="ax-user"><span class="ax-av">N</span><b>ARTEX</b><button type="button" class="ax-ib" title="Account (not modelled)">${ic('dots')}</button></div>
    </nav>
    <div class="ax-scrim"></div>
    <div class="ax-main">
      <div class="ax-top">
        <button type="button" class="ax-ib" data-a="side" title="Toggle sidebar">${ic('side')}</button>
        <label class="ax-search">${ic('search')}<input type="search" placeholder="Search" aria-label="Search pages"><kbd>⌘ J</kbd><div class="ax-sres"></div></label>
        <span class="ax-grow"></span>
        <button type="button" class="ax-gtog" data-a="guide" aria-pressed="${pref.guide}">${ic('info')}<span>Guide</span></button>
        <button type="button" class="ax-ib dark-b" data-a="settings" title="System settings">${ic('gear')}</button>
        <button type="button" class="ax-ib dark-b" data-a="theme" title="Toggle dark mode">${ic(pref.dark ? 'sun' : 'moon')}</button>
        <span class="ax-av sm">A</span>
      </div>
      <div class="ax-banner"${pref.banner ? '' : ' hidden'}>${ic('info')}<span><b>Design study.</b> A static model of the ARTEX web UI, made to show how the tool is laid out, configured and used. Fictional data (acme.com, private IP ranges). Nothing on these pages runs or connects anywhere.</span><button type="button" class="ax-ib" data-a="banner" title="Hide">${ic('x')}</button></div>
      <div class="ax-page" tabindex="-1"></div>
    </div>
  </div>`;
  const root = W.body.querySelector('.ax'), page = root.querySelector('.ax-page');

  /* ================================================================ PAGES */
  const PAGES = {};

  /* ---------------------------------------------------------- dashboard */
  PAGES.dashboard = () => {
    const F = D.findings, T = D.tasks;
    const sevs = ['critical', 'high', 'medium', 'low'];
    const stat = (icn, label, big, sub) => `<div class="ax-stat"><span class="ax-sl">${ic(icn)} ${label}</span><b>${big}</b><span class="ax-ss">${sub}</span></div>`;
    return head('Overview', 'System-wide status · live updates') +
      guide('What the dashboard shows', 'One screen for the whole install: running tasks, confirmed findings, the shared asset graph, recorded traffic and LLM token spend. In the real app these numbers stream in live over <b>server-sent events</b> from the Go backend, so you can leave it open while agents work.') +
      `<div class="ax-stats">
        ${stat('tasks', 'Active tasks', `${count(T, t => t.status === 'Exploring')} <small>/ ${T.length}</small>`, `<i class="c-blue">Exploring ${count(T, t => t.status === 'Exploring')}</i> <i class="c-amber">Paused ${count(T, t => t.status === 'Paused')}</i> <i class="c-blue">Done ${count(T, t => t.status === 'Done')}</i>`)}
        ${stat('findings', 'Confirmed findings', F.length, sevs.map(s => `<i class="c-${s}">${SEV[s]} ${count(F, f => f.sev === s)}</i>`).join(' '))}
        ${stat('assets', 'Asset nodes', 26, 'Shared across tasks')}
        ${stat('traffic', 'Traffic exchanges', D.traffic.length + 9, '<i class="c-blue">● Recording</i>')}
        ${stat('llm', 'Token usage', '2.9M', 'Input 2.7M (1.7M cached) · output 211.7k')}
      </div>` +
      card(`${ic('llm')} LLM token consumption`, `<div class="ax-tok">
        <div class="ax-tok-l"><span class="ax-muted">Total (input + output)</span><b class="ax-huge">2.9M</b><span class="ax-muted">${T.length} tasks</span>
          ${[['Input (uncached)', '985.4k', 34, 'blue'], ['Cache hit', '1.7M', 59, 'green'], ['Output', '211.7k', 7, 'violet']].map(([l, v, p, c]) =>
            `<div class="ax-bar"><span>${l}</span><i class="c-${c}">${v}</i><div><s class="b-${c}" style="width:${p}%"></s></div></div>`).join('')}
          <div class="ax-hit"><span>Cache hit rate</span><i class="c-green">64%</i></div></div>
        <div class="ax-tok-r"><div class="ax-legend"><span><i class="b-blue"></i>Input</span><span><i class="b-violet"></i>Output</span><span><i class="b-green"></i>Cache read</span>
          <div class="ax-seg sm ax-range">${['7 days', '30 days', '3 months', '6 months', '1 year'].map((r, i) => `<button type="button" class="${i === 1 ? 'on' : ''}" data-r="${[7, 30, 90, 180, 365][i]}">${r}</button>`).join('')}</div></div>
          <div class="ax-chart"></div></div></div>`, 'wide', `<span class="ax-seg sm"><button type="button" class="on">All</button><button type="button">Claude Opus 4.8 <em class="ax-tag g">Default</em></button><button type="button">DeepSeek V4</button></span>`) +
      `<div class="ax-two">` +
      card(`${ic('traffic')} Activity stream`, `<div class="ax-chips">${[['tool_use', 9], ['tool_result', 9], ['text', 4], ['thinking', 4]].map(([k, n]) => `<span class="ax-chip">${k} <b>${n}</b></span>`).join('')}</div>
        <ul class="ax-act">${D.activity.map(([who, kind, txt, t]) => `<li><span class="ax-who">${who}</span><div><b>${kind}</b><p>${esc(txt)}</p></div><span class="ax-r"><span class="ax-chip">${kind}</span><small>${t}</small></span></li>`).join('')}</ul>`,
        '', `30 events · <a data-go="tasks">View tasks ${ic('out')}</a>`) +
      card(`${ic('findings')} Findings`, `<ul class="ax-fl">${F.slice(0, 6).map(f => `<li>${sevPill(f.sev)}<div><b>${esc(f.name)}</b> <span class="ax-muted">${esc(taskOf(f.task).name)}</span><p>${esc(f.desc)}</p></div><small>${f.time.split(',')[0]}</small></li>`).join('')}</ul>`,
        '', `<a data-go="findings">All ${ic('out')}</a>`) +
      `</div>`;
  };
  function drawChart(days = 30) {
    const el = page.querySelector('.ax-chart'); if (!el) return;
    let seed = days * 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const n = Math.min(days, 60), w = 600, h = 170;
    const series = [['blue', .5], ['green', .9], ['violet', .14]].map(([c, k]) => {
      const pts = Array.from({ length: n }, (_, i) => { const active = i > n * .35; return active ? (0.25 + rnd() * .75) * k : rnd() * .05 * k; });
      return [c, pts];
    });
    const x = i => 8 + i * (w - 16) / (n - 1), y = v => h - 18 - v * (h - 34);
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${[0, .25, .5, .75, 1].map(v => `<line x1="0" x2="${w}" y1="${y(v)}" y2="${y(v)}" class="ax-grid"/>`).join('')}
      ${series.map(([c, pts]) => `<path class="ax-area a-${c}" d="M${x(0)},${y(0)} ${pts.map((v, i) => `L${x(i)},${y(v)}`).join(' ')} L${x(n - 1)},${y(0)}Z"/><path class="ax-line l-${c}" d="${pts.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')}"/>`).join('')}
      <text x="8" y="${h - 3}" class="ax-axis">${days} days ago</text><text x="${w - 8}" y="${h - 3}" text-anchor="end" class="ax-axis">today</text></svg>`;
  }

  /* --------------------------------------------------------------- chat */
  PAGES.chat = () => head('Chat', 'Talk to the main agent while a task runs') +
    guide('Human in the loop', 'ARTEX runs on its own, but a <b>main agent</b> sits between you and the planner. You can ask for a summary of the attack chain, or inject a <b>hint</b>. The hint becomes a node in the exploration graph (see Tasks → Exploration graph) and the planner treats it as a lead, not an order. Scope, budgets and interception rules still apply to anything it spawns.') +
    `<div class="ax-chat"><div class="ax-msgs">${D.chat.map(([who, h]) => `<div class="ax-msg ${who}"><span class="ax-av ${who === 'agent' ? 'agent' : ''}">${who === 'agent' ? LOGO : 'A'}</span><div>${h}</div></div>`).join('')}</div>
      <form class="ax-compose"><select aria-label="Task">${D.tasks.map(t => `<option>${esc(t.name)}</option>`).join('')}</select><input placeholder="Give the agent a hint or ask for a summary…" aria-label="Message"><button type="submit" class="ax-btn dark">${ic('send')} Send</button></form></div>`;

  /* --------------------------------------------------------------- tasks */
  let openTask = null, taskTab = 'graph';
  PAGES.tasks = () => openTask ? taskDetail(D.tasks.find(t => t.id === openTask)) :
    head('Tasks', 'Each task is one engagement: a goal, a scope and a budget', `<button type="button" class="ax-btn dark" data-mock="New task">${ic('plus')} New task</button>`) +
    guide('How a task is set up', 'Creating a task asks for a <b>goal in plain language</b> ("gain admin on acme.com and prove user data can be read"), the <b>scope</b> (domains, IP ranges, URLs: everything else is off-limits), an <b>LLM profile</b>, the number of <b>workers</b> (default 3) and a <b>token / turn budget</b>. A goals agent breaks the goal into sub-goals, then the planner takes over. Click a task to open it.') +
    `<div class="ax-table-wrap"><table class="ax-table"><thead><tr><th>Task</th><th>Status</th><th>Model</th><th>Workers</th><th>Findings</th><th>Coverage</th><th>Tokens</th><th>Started</th></tr></thead><tbody>
      ${D.tasks.map(t => `<tr class="click" data-task="${t.id}"><td><b>${esc(t.name)}</b><small class="ax-muted">${esc(t.goal)}</small></td><td><span class="ax-pill ts-${t.status.toLowerCase()}">● ${t.status}</span></td>
        <td>${esc(t.model)}</td><td>${t.workers}</td><td>${t.findings}</td><td><div class="ax-cov"><s style="width:${Math.round(100 * t.coverage[0] / t.coverage[1])}%"></s></div><small>${t.coverage[0]}/${t.coverage[1]}</small></td><td>${t.tokens}</td><td class="ax-muted">${t.started}</td></tr>`).join('')}
    </tbody></table></div>`;

  const TABS = [['sessions', 'Sessions'], ['overview', 'Overview'], ['graph', 'Exploration graph'], ['broadcast', 'Broadcast'], ['findings', 'Findings'], ['retests', 'Retests'],
    ['testassets', 'Test assets'], ['creds', 'Credentials'], ['coverage', 'Asset coverage'], ['approval', 'Interception approval'], ['report', 'Report']];
  function taskDetail(t) {
    const tab = TABS.find(x => x[0] === taskTab) ? taskTab : 'graph';
    const F = D.findings.filter(f => f.task === t.id);
    let body;
    if (tab === 'graph') body = guide('The exploration graph', 'Every task keeps its own graph. The <b>planner</b> is the only agent that creates <b>intents</b> (things to try). <b>Workers</b> pick intents up, run tools in a sandbox and write back <b>facts</b>. A fact that <b>proves</b> a weakness becomes a <b>vulnerability</b>. Any change to the graph wakes the planner, so the plan keeps adapting. Click a node.') +
      `<div class="ax-graph"><div class="ax-gleg"><div>${[['start', 'Start'], ['goal', 'Goal'], ['intent', 'Intent'], ['fact', 'Fact'], ['vuln', 'Vulnerability'], ['hint', 'Hint']].map(([k, l]) => `<span><i class="n-${k}"></i>${l}</span>`).join('')}</div>
        <div>${[['spawns', 'spawns'], ['chain', 'intent chain'], ['yields', 'yields'], ['proves', 'proves']].map(([k, l]) => `<span><s class="e-${k}"></s>${l}</span>`).join('')}</div></div>
        <div class="ax-gsvg"></div><div class="ax-gzoom"><button type="button" data-z="in" title="Zoom in">${ic('plus')}</button><button type="button" data-z="out" title="Zoom out">${ic('minus')}</button><button type="button" data-z="fit" title="Fit">${ic('fit')}</button></div>
        <div class="ax-gdet" hidden></div></div>`;
    else if (tab === 'findings') body = findingsTable(F);
    else if (tab === 'coverage') body = guide('Asset coverage', 'The <b>scope</b> rows you entered are the denominator: every in-scope asset is either tested or not. ARTEX keeps a coverage ledger, so "we found 9 bugs" also comes with "and here are the 13 hosts we never got to".') +
      `<div class="ax-table-wrap"><table class="ax-table"><thead><tr><th>In-scope asset</th><th>Tested</th><th>Intents</th><th>Findings</th></tr></thead><tbody>${['www.acme.com', 'shop.acme.com', 'admin.acme.com', 'api.acme.com', 'legacy.acme.com', 'dev.acme.com', 'mail.acme.com'].map((a, i) =>
        `<tr><td><code>${a}</code></td><td>${i < 5 ? '<span class="ax-pill st-ok">● Tested</span>' : '<span class="ax-pill st-none">○ Untested</span>'}</td><td>${[6, 5, 4, 3, 1, 0, 0][i]}</td><td>${[3, 4, 2, 0, 1, 0, 0][i]}</td></tr>`).join('')}</tbody></table></div>`;
    else if (tab === 'approval') body = approvalsList();
    else if (tab === 'overview') body = `<div class="ax-two">${card('Task settings', kv([['Goal', esc(t.goal)], ['Scope', '<code>*.acme.com</code> <code>203.0.113.0/28</code> (fictional)'], ['LLM profile', esc(t.model) + ' (+1 failover)'], ['Workers', t.workers], ['Noise profile', 'balanced'], ['Budget', '2,000,000 tokens · 400 turns'], ['Sandbox', 'required (per-task container)']]))}
      ${card('Progress', kv([['Status', t.status], ['Findings', t.findings], ['Coverage', `${t.coverage[0]} of ${t.coverage[1]} in-scope assets`], ['Tokens used', t.tokens], ['Started', t.started]]))}</div>`;
    else body = `<div class="ax-empty">${ic('info')}<p><b>${TABS.find(x => x[0] === tab)[1]}</b>: ${{
      sessions: 'every agent session (planner, workers, retester) with its full turn-by-turn transcript.',
      broadcast: 'notes the planner pushes to every worker at once, e.g. "admin.acme.com locks after 5 tries, slow down".',
      retests: 'retester runs for this task: each finding re-tried and marked Still reproducible, Fixed or Cannot confirm.',
      testassets: 'test accounts and seed data you provide (e.g. two customer logins so IDOR can be proven safely).',
      creds: 'credentials discovered or supplied, stored encrypted with the install\'s secret key.',
      report: 'a generated report: summary, attack chain, findings with evidence, coverage and remediation.',
    }[tab]}</p><small>Not modelled in this design study.</small></div>`;
    return `<div class="ax-th"><button type="button" class="ax-ib" data-a="back" title="Back to tasks">${ic('back')}</button><h1>${esc(t.name)}</h1><span class="ax-grow"></span>
      <code class="ax-tid">${t.id}</code><span class="ax-pillbox">${ic('llm')} ${esc(t.model)} +1</span><span class="ax-pill ts-${t.status.toLowerCase()}">● ${t.status}</span>
      <button type="button" class="ax-btn" data-mock="Pause task">${ic('pause')} Pause</button></div><p class="ax-tgoal">${esc(t.goal)}</p>
      <div class="ax-tabs">${TABS.map(([k, l]) => `<button type="button" data-tab="${k}" class="${k === tab ? 'on' : ''}">${l}${k === 'approval' && D.approvals.length ? ` <em class="ax-badge">${D.approvals.length}</em>` : ''}</button>`).join('')}</div><div class="ax-tbody">${body}</div>`;
  }

  /* exploration graph (SVG) */
  let gz = 1;
  function drawGraph() {
    const host = page.querySelector('.ax-gsvg'); if (!host) return;
    const G = D.graph, NW = 150, NH = 44, CW = 200, byCol = {};
    G.forEach(n => (byCol[n.col] = byCol[n.col] || []).push(n));
    const H = Math.max(...Object.values(byCol).map(c => c.length)) * 62 + 40;
    const pos = {};
    Object.entries(byCol).forEach(([c, ns]) => ns.forEach((n, i) => { pos[n.id] = { x: 20 + c * CW, y: (H - ns.length * 62) / 2 + i * 62 + 9 }; }));
    const Wd = 20 + 5 * CW - (CW - NW) + 20;
    const edges = G.flatMap(n => (n.from || []).map(([p, k]) => {
      const a = pos[p], b = pos[n.id], same = a.x === b.x;
      const x1 = same ? a.x + NW / 2 : a.x + NW, y1 = same ? a.y + NH : a.y + NH / 2, x2 = same ? b.x + NW / 2 : b.x, y2 = same ? b.y : b.y + NH / 2;
      const d = same ? `M${x1},${y1} C${x1 + 60},${y1 + 20} ${x2 + 60},${y2 - 20} ${x2},${y2}` : `M${x1},${y1} C${x1 + 26},${y1} ${x2 - 26},${y2} ${x2},${y2}`;
      return `<path class="ax-edge e-${k}" d="${d}" data-a="${p}" data-b="${n.id}"/>`;
    })).join('');
    const TYPE = { start: 'Start', goal: 'Goal', intent: 'Intent', fact: 'Fact', vuln: 'Vulnerability', hint: 'Hint' };
    const nodes = G.map(n => `<g class="ax-node n-${n.type}" data-n="${n.id}" transform="translate(${pos[n.id].x},${pos[n.id].y})" tabindex="0" role="button" aria-label="${TYPE[n.type]}: ${esc(n.label)}">
      <rect width="${NW}" height="${NH}" rx="7"/><rect class="ax-nchip" x="8" y="8" width="10" height="10" rx="3"/><text x="23" y="17" class="ax-nt">${TYPE[n.type]}</text><text x="23" y="17" dx="${n.type.length * 0 + 0}" class="ax-nid" text-anchor="end" transform="translate(${NW - 30},0)">${n.id}</text>
      <text x="9" y="34" class="ax-nl">${esc(n.label.length > 24 ? n.label.slice(0, 23) + '…' : n.label)}</text></g>`).join('');
    host.innerHTML = `<svg viewBox="0 0 ${Wd / gz} ${H / gz}" style="min-width:${Math.round(Wd * gz)}px">${edges}${nodes}</svg>`;
    host.dataset.w = Wd; host.dataset.h = H;
  }
  function graphSelect(id) {
    const n = D.graph.find(x => x.id === id), det = page.querySelector('.ax-gdet'); if (!n || !det) return;
    page.querySelectorAll('.ax-node').forEach(g => g.classList.toggle('sel', g.dataset.n === id));
    page.querySelectorAll('.ax-edge').forEach(e => e.classList.toggle('hot', e.dataset.a === id || e.dataset.b === id));
    const kids = D.graph.filter(x => (x.from || []).some(([p]) => p === id));
    det.hidden = false;
    det.innerHTML = `<button type="button" class="ax-ib" data-a="gclose" title="Close">${ic('x')}</button><span class="ax-pill n-${n.type}">${{ start: 'Start', goal: 'Goal', intent: 'Intent', fact: 'Fact', vuln: 'Vulnerability', hint: 'Hint' }[n.type]}</span> <code>${n.id}</code><h3>${esc(n.label)}</h3><p>${esc(n.detail)}</p>
      ${n.from ? `<p class="ax-muted">From: ${n.from.map(([p, k]) => `<code>${p}</code> (${k})`).join(', ')}</p>` : ''}${kids.length ? `<p class="ax-muted">Leads to: ${kids.map(k => `<code>${k.id}</code>`).join(', ')}</p>` : ''}`;
  }

  /* ------------------------------------------------------------- findings */
  let sevFilter = 'all', fQuery = '';
  const open = new Set();
  function findingsTable(F) {
    return `<div class="ax-table-wrap"><table class="ax-table ax-ft"><thead><tr><th class="cb"><input type="checkbox" aria-label="Select all"></th><th></th><th>Severity</th><th>Vulnerability name</th><th>Asset</th><th>Status</th><th>Task</th><th>Time</th><th>Actions</th></tr></thead><tbody>
      ${F.length ? F.map(f => { const i = D.findings.indexOf(f); return `<tr data-f="${i}" class="${open.has(i) ? 'open' : ''}"><td class="cb"><input type="checkbox" aria-label="Select"></td><td><button type="button" class="ax-ib exp" data-a="expand" title="Details">${ic('chev')}</button></td>
        <td>${sevPill(f.sev)}</td><td class="nm"><b>${esc(f.name)}</b><small>${esc(f.desc)}</small><span class="ax-chip">${f.ev} traffic evidence items</span></td>
        <td><code class="ax-asset">${esc(f.asset)}</code></td><td>${stPill(f.status)}</td><td class="ax-trunc">${esc(taskOf(f.task).name)} ${ic('out')}</td><td class="ax-muted nowrap">${f.time}</td>
        <td class="nowrap"><button type="button" class="ax-lb" data-a="retest">${ic('retest')} Retest</button> <button type="button" class="ax-lb" data-mock="Deep-dive">${ic('dive')} Deep-dive</button></td></tr>
        ${open.has(i) ? `<tr class="ax-fx"><td colspan="9"><div class="ax-proof">${[0, 1, 2, 3, 4].map(l => `<span class="${l <= f.proof ? 'on' : ''} ${l >= 3 ? 'v' : ''}">${l}</span>`).join('')}<b>Proof level ${f.proof}</b><span class="ax-muted">${f.proof >= 3 ? 'Verified: a recorded HTTP response is bound to this finding and its evidence lines were checked against the stored body.' : 'Not yet verified: level 3 (a bound response that shows the impact) is the minimum for a verified finding.'}</span></div></td></tr>` : ''}`; }).join('')
        : '<tr><td colspan="9" class="ax-muted" style="text-align:center;padding:30px">No findings match.</td></tr>'}</tbody></table></div>`;
  }
  PAGES.findings = () => {
    const F = D.findings, sevs = ['critical', 'high', 'medium', 'low'];
    const list = F.filter(f => (sevFilter === 'all' || f.sev === sevFilter) && (!fQuery || (f.name + f.desc + f.asset).toLowerCase().includes(fQuery)));
    const big = (l, n, icn, c) => `<div class="ax-stat"><span class="ax-sl">${l}</span><b class="c-${c}">${ic(icn)} ${n}</b></div>`;
    return head('Vulnerabilities', 'Vulnerabilities aggregated across all tasks', `<span class="ax-seg"><button type="button" class="on">All vulnerabilities</button><button type="button" data-mock="By task">By task</button><button type="button" data-mock="By asset">By asset</button></span>`) +
      guide('Evidence, not opinions', 'Every HTTP request a worker makes goes through ARTEX\'s <b>recording proxy</b> (port 8788). A finding only counts as <b>verified</b> when a stored response is bound to it and its evidence quotes match that response line for line. Click the arrow on a row to see its <b>proof level</b> (0–4). <b>Retest</b> sends the finding to a separate retester agent. Results export to CSV.') +
      `<div class="ax-stats six">${big('Total vulnerabilities', F.length, 'findings', 'fg')}${big('Pending', count(F, f => f.status === 'pending'), 'clock', 'amber')}${big('Critical', count(F, f => f.sev === 'critical'), 'oct', 'critical')}${big('High', count(F, f => f.sev === 'high'), 'alert', 'high')}${big('Medium', count(F, f => f.sev === 'medium'), 'alert', 'medium')}${big('Low', count(F, f => f.sev === 'low'), 'info', 'low')}</div>
      <div class="ax-filters"><label class="ax-input">${ic('search')}<input type="search" class="ax-fq" placeholder="Search vulnerability content" value="${esc(fQuery)}"></label>
        <span class="ax-seg ax-sevf">${['all', ...sevs].map(s => `<button type="button" data-s="${s}" class="${s === sevFilter ? 'on' : ''}">${s === 'all' ? 'All' : SEV[s]}</button>`).join('')}</span>
        <select aria-label="Status"><option>All statuses</option><option>Confirmed</option><option>Pending</option><option>Fixed</option></select><select aria-label="Type"><option>All types</option></select><select aria-label="Task"><option>All tasks</option>${D.tasks.map(t => `<option>${esc(t.name)}</option>`).join('')}</select>
        <span class="ax-grow"></span><button type="button" class="ax-btn" data-a="csv">${ic('export')} Export</button></div>` + findingsTable(list);
  };

  /* --------------------------------------------------------------- traffic */
  let trSel = 2;
  PAGES.traffic = () => {
    const [m, host, path, st, size, who, via] = D.traffic[trSel];
    const resp = st === 500 ? 'HTTP/1.1 500 Internal Server Error\ncontent-type: text/html\n\n<h1>Server error</h1>\n<p>Database error: unterminated quoted string near \'shoes\'\'</p>   ← evidence line quoted by finding F-06'
      : st === 401 ? 'HTTP/1.1 401 Unauthorized\ncontent-type: application/json\n\n{"error":"invalid credentials"}'
      : st === 302 ? 'HTTP/1.1 302 Found\nlocation: /dashboard\nset-cookie: session=…; HttpOnly'
      : `HTTP/1.1 ${st} OK\ncontent-type: ${path.startsWith('/v1') || path.startsWith('/api') ? 'application/json' : 'text/html'}\ncontent-length: ${size}\n\n…`;
    return head('Traffic', 'Every HTTP exchange the agents made, recorded by the proxy') +
      guide('The recording proxy', 'Workers\' tools and the shared browser send their HTTP traffic through a <b>man-in-the-middle proxy</b> on port 8788, which uses a CA certificate ARTEX generates itself. Each exchange is stored in PostgreSQL. That gives you an audit trail of exactly what was sent to the target, and gives findings something to bind their evidence to. A browser extension can also record a human\'s logged-in session for the agents to reuse.') +
      `<div class="ax-split"><div class="ax-table-wrap"><table class="ax-table ax-tr"><thead><tr><th>#</th><th>Method</th><th>Host</th><th>Path</th><th>Status</th><th>Size</th><th>By</th></tr></thead><tbody>
        ${D.traffic.map((r, i) => `<tr class="click ${i === trSel ? 'sel' : ''}" data-tr="${i}"><td class="ax-muted">${1040 + i}</td><td><b>${r[0]}</b></td><td>${r[1]}</td><td><code>${esc(r[2])}</code></td><td><span class="ax-code-s s${String(r[3])[0]}">${r[3]}</span></td><td class="ax-muted">${r[4]}</td><td class="ax-muted">${r[5]} · ${r[6]}</td></tr>`).join('')}</tbody></table></div>
        <div class="ax-card ax-trd"><header>Exchange #${1040 + trSel}<span class="ax-ch-r"><button type="button" class="ax-btn sm" data-mock="Replay request">${ic('retest')} Replay</button></span></header>
          <h4>Request</h4>${code(`${m} ${path} HTTP/1.1\nhost: ${host}\nuser-agent: ${via === 'browser' ? 'Mozilla/5.0 (shared browser)' : via + '/artex'}\nx-artex-task: t-acme-web\nx-artex-worker: ${who}`)}
          <h4>Response</h4>${code(resp)}</div></div>`;
  };

  /* ------------------------------------------------------------- tool runs */
  PAGES.toolruns = () => head('Tool runs', 'Commands workers ran inside the sandbox') +
    guide('Agents drive real tools', 'Workers don\'t invent their own exploits. They run standard open-source tools (<b>nmap, httpx, katana, nuclei, ffuf, dalfox, sqlmap, curl, ripgrep</b>, a headless browser) through a Bash tool inside a <b>disposable per-task sandbox container</b>. Every command is checked against the <b>interception rules</b> first, so some run straight away and some wait for a human.') +
    `<div class="ax-table-wrap"><table class="ax-table"><thead><tr><th>Tool</th><th>Agent</th><th>Command</th><th>Duration</th><th>Result</th></tr></thead><tbody>
      ${D.toolRuns.map(([t, w, c, d, x]) => `<tr><td><b>${t}</b></td><td class="ax-muted">${w}</td><td><code>${esc(c)}</code></td><td class="ax-muted">${d}</td><td>${x === null ? '<span class="ax-pill st-pending">● Awaiting approval</span>' : '<span class="ax-pill st-ok">● exit 0</span>'}</td></tr>`).join('')}</tbody></table></div>`;

  /* ---------------------------------------------------------------- assets */
  PAGES.assets = () => {
    const tree = (o, depth) => Object.entries(o).map(([k, v]) => {
      const kind = ['root', 'sub', 'ip', 'svc'][depth];
      const kids = Array.isArray(v) ? v.map(s => `<li><span class="ax-an a-svc">${s.startsWith('/') ? 'endpoint' : 'service'}</span> <code>${esc(s)}</code></li>`).join('') : tree(v, depth + 1);
      return `<li><span class="ax-an a-${kind}">${['root domain', 'subdomain', 'ip', ''][depth]}</span> <b>${esc(k)}</b>${kids ? `<ul>${kids}</ul>` : ''}</li>`;
    }).join('');
    return head('Assets', 'The shared asset graph: everything any task has discovered') +
      guide('One asset graph per company', 'Separate from each task\'s exploration graph, ARTEX keeps a <b>shared asset graph</b>: root domain → subdomain → IP → service → app → endpoint. The program, not the LLM, deduplicates nodes and works out parent links, so two tasks that find the same host don\'t create two copies. Assets can also be imported from recon tools such as bbot, and individual assets can be <b>blocked</b> so no agent touches them.') +
      `<div class="ax-card"><ul class="ax-tree">${tree(D.assets, 0)}</ul></div>`;
  };

  /* ------------------------------------------------------------------- LLM */
  PAGES.llm = () => head('LLM', 'Model profiles the agents use', `<button type="button" class="ax-btn dark" data-mock="Add profile">${ic('plus')} Add profile</button>`) +
    guide('Bring your own model', 'ARTEX doesn\'t ship a model. You add <b>profiles</b>: a provider format (<code>anthropic</code>, <code>openai</code>, <code>openai-responses</code> or <code>ollama</code> for local models), a model name, an API key and an optional base URL or proxy. Tasks pick a profile, and if a provider fails ARTEX <b>fails over</b> to the next one and rotates workers across profiles. Keys are stored encrypted with the install\'s <code>keys/secret.key</code>. The same settings can come from environment variables on first boot.') +
    `<div class="ax-cards3">${[['Claude Opus 4.8', 'anthropic', 'claude-opus-4-8', 'Default', true], ['DeepSeek V4', 'openai', 'deepseek-v4', 'Failover', true], ['Local (Ollama)', 'ollama', 'qwen3:32b', 'Off', false]].map(([n, p, m, tag, on]) =>
      `<div class="ax-card ax-prof"><header>${n}<span class="ax-ch-r"><em class="ax-tag ${tag === 'Default' ? 'g' : tag === 'Off' ? '' : 'b'}">${tag}</em></span></header>${kv([['Provider', `<code>${p}</code>`], ['Model', `<code>${m}</code>`], ['API key', p === 'ollama' ? '<span class="ax-muted">none (local)</span>' : '<code>••••••••••••3f9a</code>'], ['Base URL', p === 'ollama' ? '<code>http://127.0.0.1:11434</code>' : '<span class="ax-muted">provider default</span>']])}
        <label class="ax-tog"><input type="checkbox" ${on ? 'checked' : ''} data-mock="Toggle profile"><i></i> Enabled</label></div>`).join('')}</div>` +
    card('Equivalent environment variables', code('ARTEX_LLM_PROVIDER=anthropic\nARTEX_LLM_MODEL=claude-opus-4-8\nANTHROPIC_API_KEY=sk-ant-…            # or OPENAI_API_KEY\nARTEX_LLM_BASE_URL=                   # optional: gateway or local endpoint\nARTEX_LLM_PROXY=                      # optional: outbound proxy for LLM calls'));

  /* ---------------------------------------------------------------- agents */
  let noise = 'balanced';
  PAGES.agents = () => head('Agents', 'The roles that make up an ARTEX run') +
    guide('Planner + workers', 'An ARTEX run is a small team of LLM agents with fixed jobs. Only the <b>planner</b> decides what to try next. <b>Workers</b> (N per task) do the work and report facts. The <b>goals</b> agent turns your sentence into sub-goals and scope, the <b>main agent</b> talks to you, and the <b>retester</b> re-checks findings later. Budgets cap tokens and turns per task and per intent. When a budget runs out, the task is forced to wrap up and write its results.') +
    `<div class="ax-cards3">${[
      ['goals', 'Goals', 'Reads the task goal, extracts the scope and splits it into sub-goals. Runs once at the start.', '1 per task'],
      ['planner', 'Planner', 'The only agent that creates intents. Keeps a todo list that persists between wake-ups. Woken whenever the graph changes.', '1 per task'],
      ['worker', 'Worker', 'Takes an intent, runs tools in the sandbox, writes facts and findings. Can search other workers\' traces.', '3 per task (default)'],
      ['mainagent', 'Main agent', 'Your contact in Chat: summarises progress, passes hints to the planner.', '1 per install'],
      ['retester', 'Retester', 'Re-runs a finding and marks it Still reproducible, Fixed or Cannot confirm.', 'on demand'],
      ['judge', 'Judge', 'Answers a fixed set of 8 closed questions (yes / no / unknown) to sanity-check claims.', 'on demand'],
    ].map(([k, n, d, c]) => `<div class="ax-card ax-role"><header><span class="ax-rdot r-${k}"></span>${n}<span class="ax-ch-r ax-muted">${c}</span></header><p>${d}</p></div>`).join('')}</div>` +
    `<div class="ax-two">${card('Noise profile', `<p class="ax-muted">How hard workers may push a target. Best effort, not a security boundary.</p><span class="ax-seg ax-noise">${['quiet', 'balanced', 'aggressive'].map(n => `<button type="button" data-noise="${n}" class="${n === noise ? 'on' : ''}">${n}</button>`).join('')}</span>
        <p class="ax-noise-d">${{ quiet: 'Low request rate, no brute forcing, no full port sweeps. For production during business hours.', balanced: 'Moderate rates, small wordlists, credential checks only through approval rules. The usual choice.', aggressive: 'High rates and big wordlists. Lab or staging only.' }[noise]}</p>`)}
      ${card('Budgets', kv([['Task tokens', '<code>ARTEX_TASK_BUDGET_TOKENS</code> = 2,000,000'], ['Task turns', '<code>ARTEX_TASK_BUDGET_TURNS</code> = 400'], ['Per-intent tokens', '<code>ARTEX_INTENT_BUDGET_TOKENS</code> = 150,000'], ['Per-intent turns', '<code>ARTEX_INTENT_BUDGET_TURNS</code> = 40'], ['On exhaustion', 'forced wrap-up + report']]))}</div>`;

  /* ------------------------------------------------------- intercept rules */
  PAGES.rules = () => head('Intercept rules', 'Decide which commands run, wait for a human, or never run', `<button type="button" class="ax-btn dark" data-mock="Add rule">${ic('plus')} Add rule</button>`) +
    guide('The approval gate', 'Before a worker\'s command runs, ARTEX checks it against these rules. A rule matches by <b>exact string</b>, <b>regex</b> or <b>argv prefix</b> (the start of the command), and then <b>approves</b>, <b>denies</b> or <b>asks</b> a human. Every decision is logged with who made it: a human, a rule, the model or the system. Rules are the main way to keep an autonomous agent inside the rules of engagement.') +
    `<div class="ax-table-wrap"><table class="ax-table"><thead><tr><th>On</th><th>Match</th><th>Pattern</th><th>Action</th><th>Why</th></tr></thead><tbody>
      ${D.rules.map(r => `<tr><td><label class="ax-tog"><input type="checkbox" ${r.on ? 'checked' : ''}><i></i></label></td><td><span class="ax-chip">${r.match}</span></td><td><code>${esc(r.pattern)}</code></td>
        <td><span class="ax-pill act-${r.action}">${r.action}</span></td><td class="ax-muted">${esc(r.note)}</td></tr>`).join('')}</tbody></table></div>`;

  /* ------------------------------------------------------------- approvals */
  function approvalsList() {
    return D.approvals.length ? D.approvals.map((a, i) => `<div class="ax-card ax-appr"><header>${ic('shield')} ${a.id} · ${a.who} wants to run a command<span class="ax-ch-r ax-muted">${esc(taskOf(a.task).name)}</span></header>
      ${code(a.cmd)}<p><b>Matched rule:</b> <code>${esc(a.rule)}</code></p><p><b>Worker's reason:</b> ${esc(a.why)}</p>
      <div class="ax-row"><button type="button" class="ax-btn dark" data-appr="${i}" data-d="approve">Approve once</button><button type="button" class="ax-btn" data-appr="${i}" data-d="deny">Deny</button><button type="button" class="ax-btn" data-appr="${i}" data-d="rule">Always deny (add rule)</button></div></div>`).join('')
      : `<div class="ax-empty">${ic('approve')}<p>No pending approvals.</p></div>`;
  }
  PAGES.approvals = () => head('Approvals', 'Commands waiting for a human decision') +
    guide('Human sign-off', 'When an intercept rule says <b>ask</b>, the worker pauses and the request lands here (and in Notifications, if configured). You see the exact command, which rule caught it and the worker\'s reasoning. Your decision is recorded with your name. Try it: the buttons update the badge, but nothing runs.') + approvalsList();

  /* -------------------------------------------------------------- settings */
  PAGES.settings = () => head('System settings', 'Install-wide configuration') +
    guide('Where settings live', 'Server settings come from <code>config.json</code> and environment variables at start-up. Everything else (display language, LLM profiles, rules, notifications) is stored in PostgreSQL and edited here. By default the web UI only listens on <b>127.0.0.1:8787</b>, so it isn\'t reachable from the network until you change <code>ARTEX_BIND</code> and set a CORS allowlist.') +
    `<div class="ax-two">${card('Display', kv([['Display language', '<select><option>English</option><option>한국어</option><option>中文</option><option>Español</option><option>日本語</option></select>'], ['Theme', 'Light / dark (top-right toggle)']]))}
      ${card('Network', kv([['Web UI / API', '<code>127.0.0.1:8787</code> · <code>ARTEX_BIND</code>'], ['Recording proxy', '<code>:8788</code> (own CA certificate)'], ['CORS origins', '<code>ARTEX_CORS_ORIGINS</code> (empty = same origin)'], ['Trusted proxies', '<code>ARTEX_TRUSTED_PROXIES</code>']]))}
      ${card('Safety', kv([['Sandbox', '<code>ARTEX_SANDBOX=required</code>: disposable container per task'], ['Egress proxy', 'blocks private ranges and the internet until a target is in scope'], ['Target gate', 'off by default; checks redirects and DNS stay in scope'], ['Untrusted output', 'tool output is wrapped as data so pages can\'t instruct the agent (advisory)']]))}
      ${card('Database & secrets', kv([['Database', 'PostgreSQL via <code>config.json</code> → <code>database</code>, or <code>ARTEX_PG_DSN</code>'], ['Schema', 'created automatically at start-up'], ['Secrets', 'encrypted with <code>keys/secret.key</code>: back up <code>keys/</code>'], ['Updates', 'in-app, SHA-256 checked, auto-rollback after 3 failed starts']]))}</div>`;

  /* --------------------------------------------------------- design study */
  PAGES.arch = () => head('How it\'s built', 'The architecture behind the screens') +
    guide('One binary, one database', 'ARTEX is a single <b>Go</b> binary with the <b>Next.js</b> web UI compiled into it, plus a <b>PostgreSQL</b> database. The binary serves the UI and a REST API under <code>/api</code> (JWT sessions, server-sent events for live updates), runs the agent engine, and hosts the recording proxy. Tool execution happens in separate sandbox containers.') +
    `<div class="ax-card ax-archd"><svg viewBox="0 0 860 400" role="img" aria-label="ARTEX architecture diagram">
      <defs><marker id="axa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" class="ax-ah"/></marker></defs>
      ${[[20, 30, 150, 54, 'You (browser)', ':8787', 'u'], [230, 20, 400, 290, 'artex (single Go binary)', '', 'bin'], [250, 60, 170, 50, 'Next.js web UI', 'embedded with go:embed', 'b'], [440, 60, 170, 50, 'REST /api', 'JWT · SSE live events', 'b'],
        [250, 130, 360, 110, 'Agent engine', '', 'eng'], [265, 165, 100, 40, 'goals', '', 'r'], [380, 165, 100, 40, 'planner', '', 'r'], [495, 165, 100, 40, 'workers ×N', '', 'r'],
        [250, 255, 170, 44, 'Guard / intercept', 'rules + approvals', 'b'], [440, 255, 170, 44, 'Recording proxy', ':8788 · own CA', 'b'],
        [20, 230, 150, 54, 'PostgreSQL', 'graphs · traffic · findings', 'db'], [680, 140, 160, 60, 'Sandbox container', 'per task: nmap, httpx, nuclei…', 'sb'],
        [680, 250, 160, 54, 'Egress proxy', 'scope allowlist', 'sb'], [680, 330, 160, 50, 'In-scope target', 'acme.com (fictional)', 't'], [20, 120, 150, 54, 'LLM provider', 'Anthropic · OpenAI · Ollama', 'llm']]
        .map(([x, y, w, h, t, s, k]) => `<g class="ax-box k-${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><text x="${x + w / 2}" y="${y + (s ? h / 2 - 3 : (k === 'bin' || k === 'eng' ? 18 : h / 2 + 4))}" text-anchor="middle" class="t">${t}</text>${s ? `<text x="${x + w / 2}" y="${y + h / 2 + 13}" text-anchor="middle" class="s">${s}</text>` : ''}</g>`).join('')}
      ${[[170, 57, 250, 80], [170, 147, 250, 185], [170, 257, 250, 210], [595, 185, 680, 170], [760, 200, 760, 250], [760, 304, 760, 330], [610, 277, 680, 277], [365, 185, 380, 185], [480, 185, 495, 185], [545, 205, 335, 255]]
        .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ax-al" marker-end="url(#axa)"/>`).join('')}
    </svg></div>` +
    `<div class="ax-two">${card('Two graphs', `<p><b>Exploration graph</b> (one per task): goal → intent → fact → finding, plus hints. Edges: <i>spawns, derived_from, yields, proves</i>.</p><p><b>Asset graph</b> (shared): root domain → subdomain → IP → service → app → endpoint.</p><p>An <b>anchor</b> table links the two, so a finding points at the exact asset it lives on.</p>`)}
      ${card('Evidence model', `<p>Findings must point at recorded traffic. Proof-of-exploitation levels run from <b>0</b> (suspicion) to <b>4</b> (impact shown).</p><div class="ax-proof">${[0, 1, 2, 3, 4].map(l => `<span class="on ${l >= 3 ? 'v' : ''}">${l}</span>`).join('')}</div><p class="ax-muted">Level 3 is the minimum for "verified". Evidence quotes must match the stored response body exactly (only whitespace is ignored).</p>`)}
      ${card('Other parts', kv([['MCP', 'Connect external tools over Streamable HTTP or SSE'], ['Skills', 'Markdown playbooks in <code>skills/</code> the agents can load'], ['Web search', 'Brave, Tavily or Keenable for research'], ['Shared browser', 'A live headless browser you can <i>Take over</i> and <i>Hand back</i>'], ['Notifications', 'Alerts for approvals and new findings']]))}
      ${card('Stack', kv([['Backend', 'Go, net/http, pgx'], ['Frontend', 'Next.js static export, Tailwind, embedded in the binary'], ['Agents', 'norma agent SDK'], ['Licence', 'AGPL-3.0'], ['UI languages', 'English, Korean, Chinese, Spanish, Japanese']]))}</div>`;

  PAGES.setup = () => head('Setup & config', 'What it takes to stand ARTEX up (summarised from its public README)') +
    `<div class="ax-warn">${ic('alert')}<div><b>Authorised testing only, and check your source.</b> ARTEX is an autonomous attack tool. Only point it at systems you own or have written permission to test, and run it in an isolated lab. The original repository was taken down in October 2026. Several forks and Docker images are circulating, and some have been <b>backdoored</b>. Build from a maintained, reviewed fork. Versions up to 0.7.0 had a prompt-injection-to-RCE flaw (GHSA-9fqx-7xv3-gj58), fixed in 0.7.1.</div></div>` +
    `<ol class="ax-steps">
      <li><b>Get the code</b><p>Clone the maintained fork you have reviewed, then copy the example environment file.</p>${code('git clone <maintained-fork-url> artex && cd artex\ncp .env.example .env')}</li>
      <li><b>Set the essentials in <code>.env</code></b><p>At minimum, a database password. An LLM key can go here or in the UI later.</p>${code('POSTGRES_PASSWORD=change-me\nANTHROPIC_API_KEY=            # optional here; can be set on the LLM page\nARTEX_SANDBOX=required\nARTEX_BIND=127.0.0.1:8787     # default: local only')}</li>
      <li><b>Start it</b><p>Docker Compose brings up the app, PostgreSQL, the sandbox runner and the egress proxy. Building from source is also possible (<code>npm run build:static</code> for the UI, then <code>go build -tags embedui</code>).</p>${code('docker compose up -d')}</li>
      <li><b>First-run setup</b><p>Open <code>http://localhost:8787/setup</code>. It asks for a one-time setup token printed in the logs, then an admin password (8+ characters).</p>${code("docker compose logs artex | grep -F '[auth]'")}</li>
      <li><b>Configure</b><p>Add an LLM profile (<a data-go="llm">LLM</a>), review <a data-go="rules">intercept rules</a>, pick a <a data-go="agents">noise profile and budgets</a>, then create a task with a goal and a tight scope (<a data-go="tasks">Tasks</a>).</p></li>
    </ol>` +
    `<div class="ax-two">${card('<code>config.json</code> (database block)', code('{\n  "database": {\n    "host": "postgres",\n    "port": 5432,\n    "user": "artex",\n    "password": "…",\n    "dbname": "artex",\n    "sslmode": "disable"\n  }\n}\n// or one DSN: ARTEX_PG_DSN=postgres://artex:…@postgres:5432/artex'))}
      ${card('Useful environment variables', kv([['ARTEX_BIND', 'listen address (default 127.0.0.1:8787)'], ['ARTEX_SETUP_TOKEN', 'fixed first-run token instead of a random one'], ['ARTEX_ADMIN_PASSWORD', 'set the admin password non-interactively'], ['ARTEX_CORS_ORIGINS', 'allowed browser origins'], ['ARTEX_LLM_*', 'provider, model, base URL, proxy'], ['ARTEX_NOISE_PROFILE', 'quiet · balanced · aggressive'], ['ARTEX_TASK_BUDGET_*', 'token and turn caps'], ['ARTEX_TAG', 'pin an image release']].map(([k, v]) => [`<code>${k}</code>`, v])))}</div>` +
    `<p class="ax-src">Sources: the ARTEX Global Edition README (jiwoochris/artex-global), Akita on Rails, "Checking your web apps' security with ARTEX" (Dec 2026), and vibe-eval, "How ARTEX works". This page is an independent design study, not affiliated with the ARTEX project.</p>`;

  /* ------------------------------------------- pages not modelled in detail */
  const STUB = {
    llmrec: ['LLM records', 'Every prompt and response sent to the model, with token counts and cost per task, agent and turn. Useful for auditing why an agent did something, and for spotting prompt injection from target content.'],
    assetsync: ['Asset sync', 'Import assets from external recon tools (for example bbot or ScopeSentry) into the shared asset graph, so tasks start from what you already know.'],
    workspace: ['Workspace', 'Files the agents produced or used: wordlists, downloaded responses, scripts and exported reports, per task.'],
    mcp: ['MCP', 'Connect Model Context Protocol servers over Streamable HTTP or SSE, so agents can call extra tools such as ticketing, a CMDB or a custom scanner.'],
    skills: ['Skills', 'Markdown playbooks in the skills/ folder ("how we test JWTs", "our rules for SMB") that agents load when relevant.'],
    tools: ['Tools', 'Which command-line tools exist in the sandbox image and which agents may use them. Web search providers (Brave, Tavily, Keenable) are configured here too.'],
    notifications: ['Notifications', 'Where alerts go: new critical findings, approvals waiting, a task finishing or running out of budget.'],
    blocking: ['Asset blocking', 'Mark assets that must never be touched (a fragile production database, a third party\'s host) even when they fall inside a scope range.'],
    logs: ['Logs', 'Server, engine and audit logs, including who approved what, and when.'],
  };
  Object.entries(STUB).forEach(([id, [t, d]]) => {
    PAGES[id] = () => head(t, d) + `<div class="ax-empty">${ic('info')}<p>${esc(d)}</p><small>This page is listed to match the real navigation, but isn't modelled in this design study. Try <a data-go="dashboard">Dashboard</a>, <a data-go="tasks">Tasks</a> or <a data-go="findings">Findings</a>.</small></div>`;
  });

  /* ================================================================ ROUTER */
  let cur = 'dashboard';
  function go(id, keepScroll) {
    if (!PAGES[id]) id = 'dashboard';
    if (id !== 'tasks' && cur === 'tasks') openTask = null;
    cur = id;
    root.querySelectorAll('.ax-nav').forEach(b => b.classList.toggle('on', b.dataset.p === id));
    const y = page.scrollTop;
    page.innerHTML = PAGES[id]();
    page.scrollTop = keepScroll ? y : 0;
    if (id === 'dashboard') drawChart(30);
    if (id === 'tasks' && openTask && taskTab === 'graph') drawGraph();
    root.classList.remove('side-open');
    try { history.replaceState(null, '', '?page=' + id + (openTask ? '&task=' + openTask : '')); } catch (e) { /* file:// */ }
  }
  const rerender = () => go(cur, true);

  /* ================================================================ EVENTS */
  root.addEventListener('click', e => {
    const t = e.target;
    const nav = t.closest('.ax-nav'); if (nav) return go(nav.dataset.p);
    const g = t.closest('[data-go]'); if (g) { e.preventDefault(); return go(g.dataset.go); }
    const m = t.closest('[data-mock]'); if (m) { if (m.matches('input')) e.preventDefault(); return notify(`"${m.dataset.mock}": ${MOCK}`); }
    const a = t.closest('[data-a]');
    if (a) switch (a.dataset.a) {
      case 'side': root.classList.toggle(root.clientWidth < 760 ? 'side-open' : 'side-hide'); return;
      case 'theme': pref.dark = !pref.dark; root.classList.toggle('dark', pref.dark); a.innerHTML = ic(pref.dark ? 'sun' : 'moon'); savePref(); return;
      case 'guide': pref.guide = !pref.guide; root.classList.toggle('noguide', !pref.guide); a.setAttribute('aria-pressed', pref.guide); savePref(); return;
      case 'banner': pref.banner = false; root.querySelector('.ax-banner').hidden = true; savePref(); return;
      case 'settings': return go('settings');
      case 'back': openTask = null; return go('tasks');
      case 'gclose': page.querySelector('.ax-gdet').hidden = true; page.querySelectorAll('.ax-node.sel,.ax-edge.hot').forEach(x => x.classList.remove('sel', 'hot')); return;
      case 'expand': { const i = +a.closest('tr').dataset.f; open.has(i) ? open.delete(i) : open.add(i); return rerender(); }
      case 'retest': {
        const f = D.findings[+a.closest('tr').dataset.f];
        a.disabled = true; a.innerHTML = `${ic('retest', 'spin')} Retesting…`;
        setTimeout(() => { if (f.retest === 'Fixed') f.status = 'fixed'; notify(`Retester: "${f.name}" → <b>${f.retest}</b> (simulated result)`); rerender(); }, 1200);
        return;
      }
      case 'csv': {
        const rows = [['severity', 'name', 'asset', 'status', 'task', 'proof_level'], ...D.findings.map(f => [f.sev, f.name, f.asset, f.status, taskOf(f.task).name, f.proof])];
        const blob = new Blob([rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' });
        const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = 'artex-findings-fictional.csv'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 1000);
        return;
      }
    }
    const tr = t.closest('[data-task]'); if (tr) { openTask = tr.dataset.task; taskTab = 'graph'; return go('tasks'); }
    const tab = t.closest('[data-tab]'); if (tab) { taskTab = tab.dataset.tab; return rerender(); }
    const s = t.closest('[data-s]'); if (s) { sevFilter = s.dataset.s; return rerender(); }
    const x = t.closest('[data-tr]'); if (x) { trSel = +x.dataset.tr; return rerender(); }
    const nz = t.closest('[data-noise]'); if (nz) { noise = nz.dataset.noise; return rerender(); }
    const r = t.closest('.ax-range [data-r]'); if (r) { r.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === r)); return drawChart(+r.dataset.r); }
    const z = t.closest('[data-z]'); if (z) { gz = z.dataset.z === 'fit' ? 1 : Math.max(.6, Math.min(2, gz * (z.dataset.z === 'in' ? 1.25 : .8))); drawGraph(); return; }
    const n = t.closest('.ax-node'); if (n) return graphSelect(n.dataset.n);
    const ap = t.closest('[data-appr]'); if (ap) {
      const it = D.approvals.splice(+ap.dataset.appr, 1)[0];
      const d = ap.dataset.d;
      if (d === 'rule') D.rules.unshift({ on: true, match: 'argv-prefix', pattern: it.cmd.split(' ')[0], action: 'deny', note: 'Added from an approval decision.' });
      notify(`${it.id} ${d === 'approve' ? 'approved once' : d === 'deny' ? 'denied' : 'denied, and a deny rule was added'} (decided by: human). ${MOCK}`);
      root.querySelectorAll('.ax-nav .ax-badge').forEach(b => { b.textContent = D.approvals.length; b.hidden = !D.approvals.length; });
      return rerender();
    }
    if (t.closest('.ax-seg') && !t.closest('[data-mock]')) { const b = t.closest('button'); if (b) b.parentNode.querySelectorAll('button').forEach(x2 => x2.classList.toggle('on', x2 === b)); }
  });
  root.querySelector('.ax-scrim').addEventListener('click', () => root.classList.remove('side-open'));
  root.addEventListener('keydown', e => { const n = e.target.closest && e.target.closest('.ax-node'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); graphSelect(n.dataset.n); } });
  root.addEventListener('input', e => {
    if (e.target.matches('.ax-fq')) { fQuery = e.target.value.toLowerCase(); const pos = e.target.selectionStart; rerender(); const q = page.querySelector('.ax-fq'); q.focus(); q.setSelectionRange(pos, pos); }
  });
  root.addEventListener('submit', e => {
    if (!e.target.matches('.ax-compose')) return;
    e.preventDefault();
    const inp = e.target.querySelector('input'), v = inp.value.trim(); if (!v) return;
    const box = page.querySelector('.ax-msgs');
    box.insertAdjacentHTML('beforeend', `<div class="ax-msg human"><span class="ax-av">A</span><div>${esc(v)}</div></div><div class="ax-msg agent"><span class="ax-av agent">${LOGO}</span><div class="ax-muted">In the real app the main agent would answer here and, if this is a hint, add a <code>hint</code> node to the exploration graph. ${MOCK}</div></div>`);
    inp.value = ''; box.lastElementChild.scrollIntoView({ block: 'nearest' });
  });

  /* search box: jump to a page */
  const sIn = root.querySelector('.ax-search input'), sRes = root.querySelector('.ax-sres');
  const matches = q => Object.entries(PAGE_NAME).filter(([, n]) => n.toLowerCase().includes(q)).slice(0, 7);
  sIn.addEventListener('input', () => {
    const q = sIn.value.trim().toLowerCase();
    sRes.innerHTML = q ? (matches(q).map(([id, n]) => `<button type="button" data-go="${id}">${esc(n)}</button>`).join('') || '<span class="ax-muted">No pages</span>') : '';
  });
  sIn.addEventListener('keydown', e => { if (e.key === 'Enter') { const m = matches(sIn.value.trim().toLowerCase())[0]; if (m) { go(m[0]); sIn.value = ''; sRes.innerHTML = ''; sIn.blur(); } } if (e.key === 'Escape') { sIn.value = ''; sRes.innerHTML = ''; } });
  sRes.addEventListener('click', () => { sIn.value = ''; sRes.innerHTML = ''; });
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); sIn.focus(); } });

  /* start page from the URL (?page=findings, ?page=tasks&task=t-acme-web) */
  const qs = new URLSearchParams(location.search);
  if (qs.get('task') && D.tasks.some(t => t.id === qs.get('task'))) openTask = qs.get('task');
  go(qs.get('page') || 'dashboard');
})();
