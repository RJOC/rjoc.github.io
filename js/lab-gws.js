/* =====================================================================
   lab-gws.js: Lab Portal console. A training simulator of the Google
   Workspace Admin console for the fictional tenant in gws-data.js.
   Not affiliated with Google.
   ===================================================================== */
(function () {
  'use strict';
  const { esc, ic, head, guide, card, chip, sel, tog, link } = LP;
  const S = LP.state('gws');
  const flag = k => LP.flag('gws', k);
  const U = id => S.users.find(u => u.id === id);
  const email = id => `${id}@${S.org.domain}`;
  const uname = id => (U(id) || { name: id }).name;
  const av = (id, big) => LP.av(uname(id), big);
  const toast = LP.toast;
  const has = LP.has;

  const NAV = [
    [null, [['home', 'Home', 'home']]],
    ['Directory', [['users', 'Users', 'user'], ['groups', 'Groups', 'group']]],
    [null, [['devices', 'Devices', 'device']]],
    ['Apps', [['gmail', 'Gmail', 'mail'], ['drive', 'Drive and Docs', 'drive']]],
    ['Security', [['alerts', 'Alert center', 'bell'], ['secdash', 'Security center', 'chart'], ['investigate', 'Investigation tool', 'search'], ['auth', 'Authentication', 'key'], ['api', 'API controls', 'api']]],
    [null, [['rules', 'Rules', 'rules']]],
    ['Reporting', [['audit', 'Audit and investigation', 'log']]],
    ['Account', [['roles', 'Admin roles', 'admin']]],
  ];
  const tsvChip = t => t === 'enforced' ? chip('Enforced', 'ok') : t === 'enrolled' ? chip('Enrolled', 'blue') : chip('Not enrolled', 'bad');
  const sevChip = LP.sev;
  const stChip = s => chip(s, s === 'Closed' ? 'ok' : s === 'In progress' ? 'warn' : 'grey');

  const PAGES = {};

  PAGES.home = () => {
    const off = S.users.filter(u => u.tsv === 'off' && u.status === 'active').length;
    const open = S.alerts.filter(a => a.status !== 'Closed').length;
    const health = [
      [S.settings.tsv.enforce !== 'off', '2-Step Verification enforced', 'auth'],
      [S.settings.gmail.dkim === 'authenticating', 'DKIM email authentication on', 'gmail'],
      [S.settings.gmail.autoForward === 'disabled', 'External auto-forwarding blocked', 'gmail'],
      [S.apps.every(a => a.verified || a.access !== 'Unconfigured'), 'Unverified third-party apps reviewed', 'api'],
      [!S.settings.sharing.publish, 'Publishing files to the web turned off', 'drive'],
    ];
    return head(`Welcome, Guest`, `${esc(S.org.name)} · ${esc(S.org.domain)} · Admin console (training simulator)`) +
      guide('start of the day', 'A security engineer usually opens the <b>Alert center</b> first, then the <b>Security center</b> dashboard, and checks the security health recommendations. Most real work happens in the <b>Investigation tool</b>: searching logs across users, Gmail, Drive and OAuth, and acting on what you find. Try the <b>Labs</b> (top right) for guided scenarios.') +
      `<div class="gw-grid3">
        ${card(`${ic('user')} Users`, `<b class="gw-big">${S.users.length}</b><p>${S.users.filter(u => u.status === 'suspended').length} suspended · <span class="${off ? 't-bad' : ''}">${off} without 2SV</span></p>${link('users', 'Manage users')}`)}
        ${card(`${ic('bell')} Alerts`, `<b class="gw-big ${open ? 't-bad' : ''}">${open}</b><p>open alerts need attention</p>${link('alerts', 'Open Alert center')}`)}
        ${card(`${ic('device')} Devices`, `<b class="gw-big">${S.devices.length}</b><p>${S.devices.filter(d => /Compromised|unrecognised/.test(d.status)).length} need review</p>${link('devices', 'Manage devices')}`)}
      </div>` +
      card(`${ic('shield')} Security health`, `<ul class="gw-health">${health.map(([ok, t, to]) => `<li class="${ok ? 'ok' : 'bad'}">${ic(ok ? 'check' : 'warn')}<span>${t}</span>${ok ? '' : link(to, 'Fix')}</li>`).join('')}</ul>`) +
      `<p class="t-mut">These sign-in and admin events also flow into the ${link('/siem/query', 'SIEM')}, where you can write detections for them.</p>`;
  };

  /* -------------------------------------------------------------- users */
  let uFilter = 'all';
  PAGES.users = arg => {
    if (arg && U(arg)) return userPage(U(arg));
    const F = { all: ['All users', () => true], tsv: ['2SV not enrolled', u => u.tsv === 'off'], admins: ['Admins', u => u.role !== 'User'],
      inactive: ['Inactive 30+ days', u => /\d+ days ago/.test(u.last) && parseInt(u.last, 10) >= 30], susp: ['Suspended', u => u.status === 'suspended'] };
    if (uFilter === 'tsv') flag('viewed_tsv');
    const list = S.users.filter(F[uFilter][1]);
    return head('Users', `${S.users.length} users in ${esc(S.org.domain)}`, `<button type="button" class="gw-btn" data-mock="Add new user">Add new user</button>`) +
      guide('who has access', 'Users is where you answer "who is this person and what can they reach?". Useful filters for security: users <b>without 2-Step Verification</b>, <b>admins</b> (keep this list tiny) and <b>inactive accounts</b>. Dormant accounts with old passwords are an easy way in for attackers. Click a user to suspend them, sign them out everywhere or see their connected apps.') +
      `<div class="gw-filters">${Object.entries(F).map(([k, [l]]) => `<button type="button" class="gw-fchip${uFilter === k ? ' on' : ''}" data-uf="${k}">${l}</button>`).join('')}</div>
      <div class="gw-table-wrap"><table class="gw-table"><thead><tr><th>Name</th><th>Organisational unit</th><th>Role</th><th>2-Step Verification</th><th>Last sign-in</th><th>Status</th></tr></thead><tbody>
      ${list.map(u => `<tr class="click" data-go="users/${esc(u.id)}"><td><span class="gw-who">${av(u.id)}<span><b>${esc(u.name)}</b><small>${esc(email(u.id))}</small></span></span></td><td>${esc(u.ou)}</td><td>${u.role === 'User' ? '<span class="t-mut">User</span>' : chip(u.role, 'violet')}</td>
        <td>${tsvChip(u.tsv)}${u.key ? ' ' + chip('Security key', 'ok') : ''}</td><td class="t-mut">${esc(u.last)}</td><td>${u.status === 'active' ? chip('Active', 'ok') : chip('Suspended', 'bad')}</td></tr>`).join('') || '<tr><td colspan="6" class="t-mut gw-empty">No users match.</td></tr>'}
      </tbody></table></div>`;
  };
  function userPage(u) {
    const apps = S.logs.oauth.filter(o => o.actor === u.id && o.event === 'Authorize' && !o.revoked);
    const devs = S.devices.filter(d => d.owner === u.id);
    return `<div class="gw-crumb">${link('users', 'Users')} › ${esc(u.name)}</div>
      <div class="gw-uhead">${av(u.id, true)}<div><h1>${esc(u.name)}</h1><p>${esc(email(u.id))} · ${esc(u.title)} · ${esc(u.ou)}</p>${u.status === 'active' ? chip('Active', 'ok') : chip('Suspended', 'bad')}</div></div>
      <div class="gw-actions">
        <button type="button" class="gw-btn" data-ua="pw">${ic('key')} Reset password</button>
        <button type="button" class="gw-btn" data-ua="cookies">${ic('reset')} Sign out everywhere</button>
        <button type="button" class="gw-btn ${u.status === 'active' ? 'danger' : ''}" data-ua="suspend">${u.status === 'active' ? 'Suspend user' : 'Reactivate user'}</button>
        <button type="button" class="gw-btn" data-go="investigate/login/${esc(u.id)}">${ic('search')} Investigate sign-ins</button></div>` +
      guide('responding to a user', '<b>Suspend</b> blocks sign-in and stops mail delivery to their devices. <b>Sign out everywhere</b> (reset sign-in cookies) kills existing sessions: an attacker who stole a session cookie stays logged in after a password reset unless you do this too. Always check for <b>forwarding rules</b> and <b>connected apps</b>, the two favourite ways attackers keep access.') +
      `<div class="gw-grid2">
        ${card('Security', `<dl class="gw-kv"><dt>2-Step Verification</dt><dd>${tsvChip(u.tsv)}</dd><dt>Security key</dt><dd>${u.key ? 'Registered' : '<span class="t-mut">None</span>'}</dd>
          <dt>Admin role</dt><dd>${esc(u.role)}</dd><dt>Password</dt><dd>${S.f['pw_' + u.id] ? 'Reset just now · must change at next sign-in' : 'Last changed 214 days ago'}</dd>
          <dt>Sign-in cookies</dt><dd>${S.f['cookies_' + u.id] ? 'Reset just now · all sessions ended' : 'Active sessions on ' + (devs.length || 1) + ' device(s)'}</dd></dl>`)}
        ${card('Connected applications', apps.length ? `<ul class="gw-list">${apps.map(o => `<li><b>${esc(o.app)}</b><small>${esc(o.scopes)}</small><button type="button" class="gw-btn sm danger" data-revoke="${esc(o.id)}">Remove access</button></li>`).join('')}</ul>` : '<p class="t-mut">No third-party apps have access.</p>')}
        ${card('Gmail routing', u.forward ? `<div class="gw-alertbox">${ic('warn')}<div>Automatic forwarding to <b>${esc(u.forward)}</b>. Set at 03:52 today, minutes after the suspicious sign-in.</div></div><button type="button" class="gw-btn danger" data-ua="forward">Remove forwarding address</button>` : '<p class="t-mut">No forwarding addresses.</p>')}
        ${card('Devices', devs.length ? `<ul class="gw-list">${devs.map(d => `<li><b>${esc(d.name)}</b><small>${esc(d.type)} · ${esc(d.status)}</small></li>`).join('')}</ul>` : '<p class="t-mut">No devices.</p>')}
      </div>`;
  }

  PAGES.groups = () => head('Groups', '') +
    guide('groups as a permission system', 'Groups often grant access to shared drives, apps and mailing lists. Watch for groups where <b>"Anyone on the internet can post"</b>: a gift for phishing that looks internal.') +
    `<div class="gw-table-wrap"><table class="gw-table"><thead><tr><th>Group</th><th>Name</th><th>Members</th><th>Who can post</th></tr></thead><tbody>${S.groups.map(([g, n, m, p]) =>
      `<tr><td><b>${esc(g)}${esc(S.org.domain)}</b></td><td>${esc(n)}</td><td>${m}</td><td>${/internet/.test(p) ? chip(p, 'warn') : esc(p)}</td></tr>`).join('')}</tbody></table></div>`;

  PAGES.devices = () => head('Devices', 'Mobile and endpoint management') +
    guide('device trust', 'Device management decides which phones and laptops can sync company data. A <b>compromised (rooted)</b> device or an <b>unrecognised</b> one that appeared during a suspicious sign-in should be blocked, and its account data wiped. Context-Aware Access can then require a managed, encrypted device to open sensitive apps. For full laptop management (FileVault, EDR, osquery) see the ' + link('/endpoint/overview', 'Endpoint console') + '.') +
    `<div class="gw-table-wrap"><table class="gw-table"><thead><tr><th>Device</th><th>Owner</th><th>Type</th><th>Management</th><th>Encrypted</th><th>Status</th><th></th></tr></thead><tbody>${S.devices.map((d, i) =>
      `<tr><td><b>${esc(d.name)}</b></td><td>${esc(uname(d.owner))}</td><td>${esc(d.type)}</td><td>${esc(d.mgmt)}</td><td>${d.enc ? ic('check', 't-ok') : ic('x', 't-bad')}</td>
      <td>${/Approved/.test(d.status) ? chip(d.status, 'ok') : /Blocked/.test(d.status) ? chip(d.status, 'grey') : chip(d.status, 'bad')}</td>
      <td>${/Approved|Blocked/.test(d.status) ? '' : `<button type="button" class="gw-btn sm danger" data-block="${i}">Block &amp; wipe account</button>`}</td></tr>`).join('')}</tbody></table></div>`;

  /* -------------------------------------------------------------- alerts */
  PAGES.alerts = arg => {
    const a = arg && S.alerts.find(x => x.id === arg);
    if (a) {
      flag('alert_' + a.id);
      if (a.status === 'Not started') { a.status = 'In progress'; LP.save(); }
      const pre = a.type === 'Suspicious login' ? `investigate/login/${a.user}` : a.type === 'User reported phishing' ? 'investigate/gmail/Invoice' : a.type === 'New OAuth app with risky scopes' ? 'investigate/oauth/PDF' : `users/${a.user}`;
      return `<div class="gw-crumb">${link('alerts', 'Alert center')} › ${esc(a.type)}</div>` + head(esc(a.type), `${esc(a.time)} · ${esc(a.source)}`, `<span>${sevChip(a.sev)}</span>`) +
        guide('working an alert', 'An alert is a lead, not a verdict. Read the details, <b>pivot into the logs</b> to confirm what happened and how far it went, <b>contain</b> it (suspend, sign out, block, delete), then record what you did and <b>close</b> the alert. Set the status as you go so teammates know it\'s being handled.') +
        `<div class="gw-grid2">${card('Summary', `<p>${esc(a.summary)}</p><dl class="gw-kv">${a.detail.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`)}
        ${card('Triage', `<dl class="gw-kv"><dt>Affected user</dt><dd>${link('users/' + a.user, esc(uname(a.user)))}</dd><dt>Status</dt><dd>${sel('alert.' + a.id, [['Not started', 'Not started'], ['In progress', 'In progress'], ['Closed', 'Closed']], a.status)}</dd>
          <dt>Assignee</dt><dd>Guest (you)</dd><dt>Severity</dt><dd>${sevChip(a.sev)}</dd></dl><div class="gw-actions">${link(pre, `<span class="gw-btn primary">${ic('search')} Investigate</span>`)}</div>`)}</div>`;
    }
    return head('Alert center', 'Security alerts from across your organisation') +
      guide('the queue', 'The Alert center gathers signals from Google: suspicious logins, leaked passwords, phishing, device and rule alerts. Work it like a SOC queue: highest severity first, and never close without a note on what you did.') +
      `<div class="gw-table-wrap"><table class="gw-table"><thead><tr><th>Alert</th><th>Severity</th><th>Status</th><th>Affected user</th><th>Source</th><th>Time</th></tr></thead><tbody>${S.alerts.map(a =>
        `<tr class="click" data-go="alerts/${esc(a.id)}"><td><b>${esc(a.type)}</b><small class="t-mut">${esc(a.summary)}</small></td><td>${sevChip(a.sev)}</td><td>${stChip(a.status)}</td><td>${esc(uname(a.user))}</td><td class="t-mut">${esc(a.source)}</td><td class="t-mut nowrap">${esc(a.time)}</td></tr>`).join('')}</tbody></table></div>`;
  };

  PAGES.secdash = () => {
    const tiles = [['Suspicious login attempts', S.logs.login.filter(l => l.event !== 'Login success').length, 'investigate/login/maya'],
      ['User-reported phishing', S.logs.gmail.filter(m => m.reported).length, 'investigate/gmail/Invoice'],
      ['Files shared outside the domain', S.logs.drive.filter(d => d.visibility !== 'Internal' && d.visibility !== 'Restricted').length, 'investigate/drive/'],
      ['Risky OAuth grants', S.logs.oauth.filter(o => /full/.test(o.scopes) && !o.revoked).length, 'investigate/oauth/']];
    return head('Security center', 'Dashboard') +
      guide('the big picture', 'The Security center dashboard shows trends rather than single alerts: how many suspicious logins, how much external sharing, how much spam and phishing. Each card drills into the <b>Investigation tool</b> with the right search already filled in.') +
      `<div class="gw-grid2">${tiles.map(([t, n, to]) => card(t, `<b class="gw-big ${n ? 't-bad' : 't-ok'}">${n}</b><p class="t-mut">last 7 days</p>${link(to, 'View in investigation tool')}`)).join('')}</div>`;
  };

  /* ------------------------------------------------------- investigation */
  const SRC = {
    login: { name: 'User log events', field: 'actor', cols: [['time', 'Time'], ['actor', 'User'], ['event', 'Event'], ['ip', 'IP address'], ['geo', 'Location'], ['type', 'Login type']] },
    gmail: { name: 'Gmail log events', field: 'subject', cols: [['time', 'Time'], ['from', 'From'], ['to', 'To'], ['subject', 'Subject'], ['verdict', 'Status']], act: ['Delete messages', 'del'] },
    drive: { name: 'Drive log events', field: 'doc', cols: [['time', 'Time'], ['actor', 'Owner'], ['doc', 'Document'], ['event', 'Event'], ['visibility', 'Visibility']], act: ['Restrict sharing', 'restrict'] },
    oauth: { name: 'OAuth log events', field: 'app', cols: [['time', 'Time'], ['actor', 'User'], ['app', 'Application'], ['event', 'Event'], ['scopes', 'Scopes']], act: ['Revoke access', 'revoke'] },
    admin: { name: 'Admin log events', field: 'detail', cols: [['time', 'Time'], ['actor', 'Actor'], ['event', 'Event'], ['detail', 'Details']] },
  };
  const invFresh = () => ({ src: 'login', field: 'actor', val: '', ran: false, picked: new Set() });
  let inv = invFresh(), invApplied = '';
  const cell = (k, v) => (k === 'actor' || k === 'to') ? esc(v + '@' + S.org.domain) : esc(v);
  const invRows = () => S.logs[inv.src].filter(r => !inv.val || String(r[inv.field] || '').toLowerCase().includes(inv.val.toLowerCase()));
  PAGES.investigate = (arg, arg2) => {
    if (arg && has(SRC, arg) && invApplied !== location.hash) { invApplied = location.hash; inv = { src: arg, field: SRC[arg].field, val: arg2 || '', ran: true, picked: new Set() }; }
    const s = SRC[inv.src], rows = invRows();
    if (inv.ran) { if (inv.src === 'login' && /maya/i.test(inv.val)) flag('inv_login_maya'); if (inv.src === 'gmail' && /invoice/i.test(inv.val)) flag('inv_gmail_invoice'); if (inv.src === 'drive') flag('inv_drive'); }
    return head('Investigation tool', 'Search, then act on what you find') +
      guide('the investigation tool', 'This is the security engineer\'s main workbench. Pick a <b>data source</b> (sign-ins, Gmail, Drive, OAuth, admin changes), add conditions, and search. You can then <b>act on the results in bulk</b>: delete every copy of a phishing email, restrict files that were made public, or revoke an app\'s tokens. Tip: search sign-ins by user, then pivot on any odd IP address.') +
      `<div class="gw-card gw-query"><div class="gw-qrow"><label>Data source ${sel('inv.src', Object.entries(SRC).map(([k, v]) => [k, v.name]), inv.src)}</label>
        <label>Field ${sel('inv.field', s.cols.map(([k, l]) => [k, l]), inv.field)}</label><span class="t-mut">contains</span>
        <input class="gw-input" data-in="inv.val" value="${esc(inv.val)}" placeholder="value (blank = everything)"><button type="button" class="gw-btn primary" data-inv="run">${ic('search')} Search</button></div></div>` +
      (inv.ran ? `<div class="gw-resbar"><b>${rows.length} result${rows.length === 1 ? '' : 's'}</b>${s.act ? `<span class="gw-grow"></span><button type="button" class="gw-btn sm" data-inv="all">Select all</button><button type="button" class="gw-btn sm danger" data-inv="act"${inv.picked.size ? '' : ' disabled'}>${s.act[0]} (${inv.picked.size})</button>` : ''}</div>
        <div class="gw-table-wrap"><table class="gw-table"><thead><tr>${s.act ? '<th></th>' : ''}${s.cols.map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>
        ${rows.map(r => { const gone = r.deleted || r.revoked || r.visibility === 'Restricted'; return `<tr class="${gone ? 'gone' : ''} ${inv.src === 'login' && r.event !== 'Login success' ? 'hl' : ''}">${s.act ? `<td>${gone ? '' : `<input type="checkbox" data-pick="${esc(r.id)}"${inv.picked.has(r.id) ? ' checked' : ''} aria-label="Select row">`}</td>` : ''}${s.cols.map(([k]) =>
          `<td>${k === 'verdict' && r.deleted ? chip('Deleted', 'grey') : k === 'scopes' && r.revoked ? chip('Revoked', 'grey') : k === 'ip' && /^203\./.test(r.ip) ? `<b class="t-bad">${esc(r.ip)}</b>` : cell(k, r[k])}</td>`).join('')}</tr>`; }).join('') || `<tr><td colspan="9" class="gw-empty t-mut">No events match.</td></tr>`}
        </tbody></table></div>` : `<div class="gw-empty-card t-mut">${ic('search')}<p>Choose a data source and condition, then search.</p></div>`);
  };

  /* ---------------------------------------------------------- authentication */
  PAGES.auth = () => {
    const t = S.settings.tsv, off = S.users.filter(u => u.tsv === 'off' && u.status === 'active');
    return head('Authentication', '2-Step Verification') +
      guide('MFA policy', 'Enforcing <b>2-Step Verification</b> is the single biggest account-security win. Give new users an <b>enrolment period</b> so they can set it up, then enforce. SMS codes can be phished or SIM-swapped (that\'s how Maya\'s attacker got in), so move admins and finance to <b>security keys or passkeys</b> and stop allowing SMS.') +
      (off.length ? `<div class="gw-alertbox">${ic('warn')}<div><b>${off.length} active users</b> have no 2-Step Verification: ${off.map(u => esc(u.name)).join(', ')}. ${link('users', 'Review')}</div></div>` : '') +
      card('2-Step Verification', `<div class="gw-form">
        ${tog('tsv.allow', t.allow, 'Allow users to turn on 2-Step Verification')}
        <label>Enforcement ${sel('tsv.enforce', [['off', 'Off'], ['on', 'On'], ['date', 'Turn on enforcement from date']], t.enforce)}</label>
        <label>New user enrolment period ${sel('tsv.enrollDays', [['none', 'None'], ['1d', '1 day'], ['1w', '1 week'], ['2w', '2 weeks']], t.enrollDays)}</label>
        <label>Allowed methods ${sel('tsv.methods', [['any', 'Any'], ['nosms', 'Any except verification codes via text, phone call'], ['key', 'Only security key']], t.methods)}</label></div>`) +
      card('Other sign-in settings', `<dl class="gw-kv"><dt>Less secure apps</dt><dd>${S.settings.lsa === 'off' ? chip('Off', 'ok') : chip('On', 'bad')} (apps that sign in with only a password)</dd><dt>Session length</dt><dd>${esc(S.settings.session)} · Google session control</dd><dt>Login challenges</dt><dd>On: Google asks for extra proof on risky sign-ins</dd></dl>`);
  };

  /* ---------------------------------------------------------- API controls */
  PAGES.api = () => head('API controls', 'App access control') +
    guide('OAuth apps', 'When a user clicks "Allow" on a third-party app, it can get tokens to read mail or files <b>without a password and without 2SV</b>. Attackers use "consent phishing" apps for exactly this. Review apps with broad scopes, <b>block</b> the unverified and risky ones, mark the ones you rely on as <b>trusted</b>, and stop users from granting unconfigured apps anything beyond basic sign-in.') +
    card('Accessed apps', `<div class="gw-table-wrap flat"><table class="gw-table"><thead><tr><th>App</th><th>Publisher</th><th>Users</th><th>Requested access</th><th>Risk</th><th>Access</th></tr></thead><tbody>${S.apps.map(a =>
      `<tr><td><b>${esc(a.name)}</b></td><td>${a.verified ? chip('Verified', 'ok') : chip('Unverified', 'bad')}</td><td>${a.users}</td><td><ul class="gw-scopes">${a.scopes.map(s => `<li>${esc(s)}</li>`).join('')}</ul></td><td>${sevChip(a.risk)}</td>
      <td>${sel('app.' + a.id, [['Unconfigured', 'Unconfigured'], ['Trusted', 'Trusted'], ['Limited', 'Limited'], ['Blocked', 'Blocked']], a.access)}</td></tr>`).join('')}</tbody></table></div>`) +
    card('Settings', `<div class="gw-form"><label>Unconfigured third-party apps ${sel('apiUnconf', [['allow', 'Allow users to access third-party apps'], ['basic', 'Allow users to access apps that only request basic info for Sign in with Google'], ['none', 'Don\'t allow users to access any third-party apps']], S.settings.apiUnconf || 'allow')}</label></div>
      <dl class="gw-kv"><dt>Domain-wide delegation</dt><dd><code>svc-backup</code> client · scopes: Drive (read-only). Review these regularly: they can act as <i>any</i> user.</dd></dl>`);

  /* --------------------------------------------------------------- gmail */
  PAGES.gmail = () => { const g = S.settings.gmail; return head('Gmail', 'Authentication, safety and routing') +
    guide('email security', 'Email is the main way in. <b>SPF, DKIM and DMARC</b> stop others sending as your domain: turn on DKIM, then move DMARC from <code>p=none</code> to quarantine or reject once reports look clean. In <b>Safety</b>, turn on protection against spoofing and dangerous attachments. In <b>Routing</b>, block automatic forwarding to outside addresses, a classic way attackers keep reading a mailbox.') +
    `<div class="gw-grid2">${card('Authenticate email', `<dl class="gw-kv"><dt>SPF</dt><dd>${chip('Pass', 'ok')} <code>v=spf1 include:_spf.google.com ~all</code></dd>
      <dt>DKIM</dt><dd>${g.dkim === 'authenticating' ? chip('Authenticating email', 'ok') : chip('Not started', 'bad') + ' <button type="button" class="gw-btn sm primary" data-g="dkim">Generate key &amp; start</button>'}</dd>
      <dt>DMARC</dt><dd>${chip(g.dmarc, 'warn')} <span class="t-mut">monitoring only: spoofed mail is still delivered</span></dd></dl>`)}
    ${card('Safety', `<div class="gw-form">${tog('gmail.attachments', g.attachments, 'Protect against encrypted attachments from untrusted senders')}${tog('gmail.spoofing', g.spoofing, 'Protect against domain spoofing based on similar domain names')}</div>`)}
    ${card('Routing', `<div class="gw-form"><label>Automatic forwarding ${sel('gmail.autoForward', [['allowed', 'Allow users to automatically forward incoming email'], ['disabled', 'Block automatic forwarding to external addresses']], g.autoForward)}</label></div>`)}</div>`; };

  PAGES.drive = () => { const s = S.settings.sharing; return head('Drive and Docs', 'Sharing settings') +
    guide('data exposure', 'Most data leaks in Workspace are sharing mistakes, not hacks: a budget "public on the web", salary data sent to an outside address. Set sensible defaults (<b>warn</b> on external sharing, <b>no publishing to the web</b>), then use the Investigation tool on Drive log events to find and restrict files that are already exposed.') +
    card('Sharing outside of ' + esc(S.org.name), `<div class="gw-form"><label>External sharing ${sel('sharing.external', [['on', 'On: users can share outside the organisation'], ['allow', 'Allowlisted domains only'], ['off', 'Off']], s.external)}</label>
      ${tog('sharing.warn', s.warn, 'Warn when files owned by users are shared outside the organisation')}${tog('sharing.publish', s.publish, 'Allow users to publish files on the web or make them visible to anyone with the link')}</div>`) +
    `<p>${link('investigate/drive/', 'Find files that are already shared externally →')}</p>`; };

  PAGES.rules = () => head('Rules', 'Activity and alert rules') +
    guide('custom detections', 'Rules are Workspace\'s built-in detection engineering: "when <i>this</i> appears in the logs, alert or act". Good examples: alert when a user grants an app full Gmail access, when an admin role is assigned, or when one user downloads hundreds of files. For detections that join Workspace with other sources, export the logs to a ' + link('/siem/query', 'SIEM') + '.') +
    `<div class="gw-table-wrap"><table class="gw-table"><thead><tr><th>Rule</th><th>Condition</th><th>Action</th><th>On</th></tr></thead><tbody>${[
      ['Risky OAuth grant', 'OAuth log: scope contains mail.google.com', 'Alert (Low)', true], ['Admin role assigned', 'Admin log: event = Assign role', 'Alert + email Priya', true],
      ['Mass download', 'Drive log: > 200 downloads by one user in 1 hour', 'Alert (High)', false], ['External auto-forward added', 'Admin log: Gmail forwarding set to external address', 'Alert (High)', false]].map(([n, c, a, on], i) =>
      `<tr><td><b>${n}</b></td><td class="t-mut">${c}</td><td>${a}</td><td>${tog('rule.' + i, S.f['rule' + i] != null ? S.f['rule' + i] : on, '')}</td></tr>`).join('')}</tbody></table></div>`;

  PAGES.audit = () => head('Audit and investigation', 'Admin log events') +
    guide('who changed what', 'Every admin and settings change is logged. After an incident, check here for changes an attacker (or a rushed colleague) made: forwarding turned on, roles granted, security settings weakened. Your own lab actions appear at the top.') +
    `<div class="gw-table-wrap"><table class="gw-table"><thead><tr><th>Time</th><th>Actor</th><th>Event</th><th>Details</th></tr></thead><tbody>${S.logs.admin.map(r =>
      `<tr><td class="t-mut nowrap">${esc(r.time)}</td><td>${esc(r.actor === 'guest' ? 'guest (you)' : r.actor + '@' + S.org.domain)}</td><td><b>${esc(r.event)}</b></td><td>${esc(r.detail)}</td></tr>`).join('')}</tbody></table></div>`;

  PAGES.roles = () => head('Admin roles', '') +
    guide('least privilege', 'Keep <b>Super Admins</b> to two or three named people, each with a security key, and use narrower roles (Help Desk, User Management) for day-to-day work. Super Admin accounts shouldn\'t be used for email and browsing.') +
    `<div class="gw-table-wrap"><table class="gw-table"><thead><tr><th>Role</th><th>Can do</th><th>Assigned to</th></tr></thead><tbody>${[
      ['Super Admin', 'Everything, including security settings and other admins', 'Super Admin'], ['Help Desk Admin', 'Reset passwords for non-admins', 'Help Desk Admin'],
      ['User Management Admin', 'Create, edit and suspend non-admin users', '-'], ['Services Admin', 'Manage Gmail, Drive and other service settings', '-']].map(([r, d, k]) =>
      `<tr><td><b>${r}</b></td><td class="t-mut">${d}</td><td>${S.users.filter(u => u.role === k).map(u => esc(u.name)).join(', ') || '<span class="t-mut">Nobody</span>'}</td></tr>`).join('')}</tbody></table></div>`;

  /* ================================================================ LABS */
  const LABS = [
    { id: 'compromise', name: 'Respond to a compromised account', who: 'Maya Patel (CFO)', steps: [
      { t: 'Open the "Suspicious login" alert', go: 'alerts/A1', ok: () => S.f.alert_A1 },
      { t: 'Review Maya\'s sign-in events in the Investigation tool', go: 'investigate/login/maya', ok: () => S.f.inv_login_maya },
      { t: 'Reset her password and sign her out everywhere', go: 'users/maya', ok: () => S.f.pw_maya && S.f.cookies_maya },
      { t: 'Remove the forwarding rule the attacker added', go: 'users/maya', ok: () => !U('maya').forward },
      { t: 'Restrict the budget file that was made public', go: 'investigate/drive/Budget', ok: () => S.logs.drive.find(d => d.id === 'd1').visibility === 'Restricted' },
      { t: 'Close the alert', go: 'alerts/A1', ok: () => S.alerts.find(a => a.id === 'A1').status === 'Closed' }],
      debrief: 'You contained a classic account takeover: the attacker phished the password and the SMS code, then added a forwarding rule to keep reading mail and shared a confidential file. Resetting the password alone would not have been enough: the session and the forwarding rule both had to go.' },
    { id: 'phish', name: 'Purge a phishing campaign', who: '9 recipients', steps: [
      { t: 'Open the "User reported phishing" alert', go: 'alerts/A2', ok: () => S.f.alert_A2 },
      { t: 'Find every copy in Gmail log events (subject contains "Invoice")', go: 'investigate/gmail/Invoice', ok: () => S.f.inv_gmail_invoice },
      { t: 'Delete all 9 copies from inboxes', go: 'investigate/gmail/Invoice', ok: () => S.logs.gmail.filter(m => /Invoice/.test(m.subject)).every(m => m.deleted) },
      { t: 'Turn on protection against look-alike (spoofed) domains', go: 'gmail', ok: () => S.settings.gmail.spoofing },
      { t: 'Close the alert', go: 'alerts/A2', ok: () => S.alerts.find(a => a.id === 'A2').status === 'Closed' }],
      debrief: 'Only 3 of 9 people reported the email, so the other 6 still had it. Bulk deletion with the Investigation tool removes the risk for everyone at once. Spoofing protection catches the next look-alike domain.' },
    { id: 'oauth', name: 'Shut down a consent-phishing app', who: 'Alex Kim', steps: [
      { t: 'Open the risky OAuth app alert', go: 'alerts/A5', ok: () => S.f.alert_A5 },
      { t: 'Block "PDF Converter Pro" in API controls', go: 'api', ok: () => S.apps.find(a => a.id === 'pdfpro').access === 'Blocked' },
      { t: 'Revoke the app\'s existing token from Alex', go: 'investigate/oauth/PDF', ok: () => S.logs.oauth.find(o => o.id === 'o1').revoked },
      { t: 'Stop users granting unconfigured apps more than basic sign-in', go: 'api', ok: () => S.settings.apiUnconf && S.settings.apiUnconf !== 'allow' },
      { t: 'Close the alert', go: 'alerts/A5', ok: () => S.alerts.find(a => a.id === 'A5').status === 'Closed' }],
      debrief: 'Blocking an app stops new grants, but the existing token keeps working until you revoke it. That token bypasses passwords and 2SV entirely, which is why OAuth apps are such a popular attack path.' },
    { id: 'mfa', name: 'Roll out 2-Step Verification', who: 'Whole organisation', steps: [
      { t: 'Find users without 2SV (Users → "2SV not enrolled")', go: 'users', ok: () => S.f.viewed_tsv },
      { t: 'Give new users an enrolment period', go: 'auth', ok: () => S.settings.tsv.enrollDays !== 'none' },
      { t: 'Turn on enforcement', go: 'auth', ok: () => S.settings.tsv.enforce !== 'off' },
      { t: 'Stop allowing SMS / phone codes', go: 'auth', ok: () => S.settings.tsv.methods !== 'any' },
      { t: 'Suspend the dormant accounts (Tom Walsh, Ben Carter)', go: 'users', ok: () => U('tom').status === 'suspended' && U('ben').status === 'suspended' }],
      debrief: 'Enforced, phishing-resistant MFA plus removing dormant accounts closes the two most common ways into a Workspace tenant: password reuse and leaked credentials.' },
    { id: 'hygiene', name: 'Harden email and sharing', who: 'Organisation settings', steps: [
      { t: 'Turn on DKIM email authentication', go: 'gmail', ok: () => S.settings.gmail.dkim === 'authenticating' },
      { t: 'Block automatic forwarding to external addresses', go: 'gmail', ok: () => S.settings.gmail.autoForward === 'disabled' },
      { t: 'Warn users when they share files externally', go: 'drive', ok: () => S.settings.sharing.warn },
      { t: 'Turn off publishing files to the web', go: 'drive', ok: () => !S.settings.sharing.publish },
      { t: 'Block & wipe Sam\'s compromised phone', go: 'devices', ok: () => /Blocked/.test(S.devices.find(d => d.owner === 'sam').status) }],
      debrief: 'These are the settings an attacker hopes you never changed. Each one turns a silent data leak into something that is either blocked or noticed.' },
  ];

  /* -------------------------------------------------------------- actions */
  const adminLog = (event, detail) => { S.logs.admin.unshift({ time: 'Just now', actor: 'guest', event, detail }); };
  function set(key, v) {
    const [a, b] = key.split('.');
    if (a === 'alert') { const al = S.alerts.find(x => x.id === b); if (al) { al.status = v; adminLog('Alert status changed', `${al.type} → ${v}`); if (v === 'Closed') toast(`Alert closed: ${esc(al.type)}`); } }
    else if (a === 'app') { const ap = S.apps.find(x => x.id === b); if (ap) { ap.access = v; adminLog('App access changed', `${ap.name} → ${v}`); } }
    else if (a === 'rule') { S.f['rule' + b] = v; }
    else if (a === 'inv') { inv[b] = v; if (b === 'src' && has(SRC, v)) { inv.field = SRC[v].field; inv.val = ''; inv.ran = false; inv.picked = new Set(); } }
    else if (a === 'apiUnconf') { S.settings.apiUnconf = v; adminLog('Setting changed', 'Unconfigured third-party apps → ' + v); }
    else if (has(S.settings, a) && typeof S.settings[a] === 'object' && has(S.settings[a], b)) { S.settings[a][b] = v; adminLog('Setting changed', `${a}.${b} → ${v}`); }
  }
  function click(t, parts) {
    const uf = t.closest('[data-uf]'); if (uf) { uFilter = uf.dataset.uf; return true; }
    const ua = t.closest('[data-ua]');
    if (ua && parts[1] === 'users' && U(parts[2])) {
      const u = U(parts[2]);
      if (ua.dataset.ua === 'pw') { flag('pw_' + u.id); adminLog('Password reset', u.name); toast(`Password reset for ${esc(u.name)}. They must choose a new one at next sign-in.`); }
      if (ua.dataset.ua === 'cookies') { flag('cookies_' + u.id); adminLog('Sign-in cookies reset', u.name); toast(`${esc(u.name)} has been signed out of all sessions.`); }
      if (ua.dataset.ua === 'suspend') { u.status = u.status === 'active' ? 'suspended' : 'active'; adminLog(u.status === 'suspended' ? 'User suspended' : 'User reactivated', u.name); toast(`${esc(u.name)} ${u.status === 'suspended' ? 'suspended' : 'reactivated'}.`); }
      if (ua.dataset.ua === 'forward') { adminLog('Gmail forwarding removed', `${u.name}: ${u.forward}`); u.forward = null; toast('Forwarding address removed.'); }
      LP.changed(); return true;
    }
    const rv = t.closest('[data-revoke]'); if (rv) { const o = S.logs.oauth.find(x => x.id === rv.dataset.revoke); if (o) { o.revoked = true; adminLog('App access revoked', `${o.app} for ${uname(o.actor)}`); LP.changed(); toast(`Access removed: ${esc(o.app)}`); } return true; }
    const bl = t.closest('[data-block]'); if (bl) { const d = S.devices[+bl.dataset.block]; if (d) { d.status = 'Blocked · account wiped'; adminLog('Device blocked', `${d.name} (${uname(d.owner)})`); LP.changed(); toast(`${esc(d.name)} blocked and account data wiped.`); } return true; }
    const gd = t.closest('[data-g]'); if (gd && gd.dataset.g === 'dkim') { S.settings.gmail.dkim = 'authenticating'; adminLog('DKIM', 'Key generated, authentication started'); LP.changed(); toast('DKIM key generated. In real life you\'d now add the TXT record to DNS.'); return true; }
    const iv = t.closest('[data-inv]');
    if (iv) {
      if (iv.dataset.inv === 'run') { const box = LP.root().querySelector('[data-in="inv.val"]'); inv.val = box ? box.value : inv.val; inv.ran = true; inv.picked = new Set(); return true; }
      if (iv.dataset.inv === 'all') { invRows().filter(r => r.id && !(r.deleted || r.revoked || r.visibility === 'Restricted')).forEach(r => inv.picked.add(r.id)); return true; }
      if (iv.dataset.inv === 'act') {
        const picked = S.logs[inv.src].filter(r => inv.picked.has(r.id)); const n = picked.length;
        picked.forEach(r => { if (inv.src === 'gmail') r.deleted = true; if (inv.src === 'drive') r.visibility = 'Restricted'; if (inv.src === 'oauth') r.revoked = true; });
        adminLog('Investigation action', `${SRC[inv.src].act[0]} on ${n} item(s)`); inv.picked = new Set(); LP.changed();
        toast(`${SRC[inv.src].act[0]}: done for ${n} item${n === 1 ? '' : 's'}.`); return true;
      }
    }
    return false;
  }

  LP.register({
    id: 'gws', ver: 1, title: 'Workspace Admin (training)', home: 'home', theme: 'th-gws', notice: 'not affiliated with Google',
    tile: { sec: 'identity', name: 'Google Workspace', sub: 'Admin console', mark: 'GW', c: '#1a73e8', tags: 'gmail drive identity mfa oauth' },
    brand: { name: 'Admin', icon: 'admin', search: 'Search for users or settings' },
    data: () => window.GWS_DATA, nav: NAV, pages: PAGES, labs: LABS, set, click,
    badge: k => k === 'alerts' ? S.alerts.filter(a => a.status !== 'Closed').length : 0,
    search: q => S.users.filter(u => (u.name + u.id).toLowerCase().includes(q)).map(u => ['users/' + u.id, u.name, 'User']),
    change: t => { if (t.dataset.pick) { t.checked ? inv.picked.add(t.dataset.pick) : inv.picked.delete(t.dataset.pick); return true; } return false; },
    input: t => { if (t.dataset.in === 'inv.val') inv.val = t.value; },
    keydown: e => { if (e.key === 'Enter' && e.target.dataset.in === 'inv.val') { inv.val = e.target.value; inv.ran = true; inv.picked = new Set(); return true; } return false; },
    onReset: () => { inv = invFresh(); invApplied = ''; uFilter = 'all'; },
    onSameRoute: () => { invApplied = ''; },
  });
})();
