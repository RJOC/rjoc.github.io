/* =====================================================================
   architect.js: Security Architect, a drag-and-drop builder for
   enterprise security architectures, with a live security review and
   attack simulations. Data lives in architect-data.js.
   ===================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, i16, store } = OS, A = window.ARCH, W = OS.primary;
  const P = A.parts, Z = A.zones;
  const NODE_W = 64, NODE_H = 52, SVGNS = 'http://www.w3.org/2000/svg';
  const KEY = 'architect.v1';

  /* Behaviour sets used by the review and the simulations */
  const FILTERS = new Set(['firewall', 'waf', 'cdn', 'vpn', 'ztna', 'egw', 'swg']);     // things that decide what gets through
  const TELEMETRY = new Set(['siem', 'edr', 'backup', 'saas', 'vault', 'internet', 'remote']); // links to these are logs, agents, secrets or the outside, not doors between zones
  const NOTRANSIT = new Set(['siem', 'edr', 'backup', 'saas', 'vault']);                 // traffic never routes *through* these
  const GATED = ['swg', 'egw', 'vpn', 'ztna'];                                         // outbound-only or login-required: not a public way in
  const USERS = new Set(['pc', 'laptop', 'phone']);
  const PUBLIC = new Set(['web', 'mail', 'lb']);
  const CROWN = new Set(['db', 'file']);
  const SENSITIVE = new Set(['pc', 'laptop', 'phone', 'iot', 'app', 'db', 'file', 'ad', 'idp', 'pam', 'vault', 'siem', 'backup']);

  /* ------------------------------------------------------------------ state */
  let S = { zones: [], nodes: [], links: [] };
  let sel = null;                 // { kind: 'node'|'zone'|'link', id }
  let tab = 'info';               // right panel tab: info | review | attack
  let connectMode = false, connectFrom = null;
  let sample = null;              // id of the sample last loaded (for its "why" notes)
  let sim = null;                 // { marks: {nodeId: cls}, linkMarks: Set }
  let vb = { x: 0, y: 0, w: 1200, h: 760 };
  const undo = [];
  let uid = 1;
  const nid = p => p + (uid++).toString(36) + Math.random().toString(36).slice(2, 5);

  /* ------------------------------------------------------------------ layout */
  W.el.classList.add('app-arch');
  W.body.innerHTML = `
    <div class="menubar"><span>File</span><span>Edit</span><span>View</span><span>Help</span></div>
    <div class="toolbar ar-tools">
      <button class="tbtn" data-act="samples" title="Load a sample architecture">${i16('folder')}<span class=\"ar-lbl\"> Samples</span></button>
      <button class="tbtn" data-act="new" title="Start with an empty canvas">${i16('plus')}<span class=\"ar-lbl\"> New</span></button>
      <span class="ar-sep"></span>
      <button class="tbtn" data-act="connect" title="Connect mode: tap one part, then another (or drag from a part's dot)">${i16('attach')}<span class=\"ar-lbl\"> Connect</span></button>
      <button class="tbtn" data-act="delete" title="Delete selection (Del)">${i16('trash')}</button>
      <button class="tbtn" data-act="undo" title="Undo (Ctrl+Z)">${i16('reload')}</button>
      <span class="ar-sep"></span>
      <button class="tbtn" data-act="zoomout" title="Zoom out">−</button>
      <button class="tbtn" data-act="fit" title="Fit to screen">${i16('max')}</button>
      <button class="tbtn" data-act="zoomin" title="Zoom in">+</button>
      <span style="flex:1"></span>
      <button class="tbtn" data-act="share" title="Copy a link to this design">${i16('external')}<span class=\"ar-lbl\"> Share</span></button>
      <button class="tbtn" data-act="export" title="Download as JSON">${i16('drive')}</button>
      <button class="tbtn" data-act="import" title="Open a JSON design">${i16('folder')}</button>
      <button class="ar-score" data-act="review" title="Security review"><b>–</b><span>review</span></button>
    </div>
    <div class="ar-main">
      <aside class="ar-palette" aria-label="Parts"></aside>
      <div class="ar-stage">
        <svg class="ar-svg" xmlns="${SVGNS}" preserveAspectRatio="xMidYMid meet" tabindex="0" aria-label="Architecture canvas">
          <defs><pattern id="ar-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#2a2e38"/></pattern></defs>
          <rect class="ar-bg" x="-5000" y="-5000" width="10000" height="10000" fill="url(#ar-grid)"/>
          <g class="ar-zones"></g><g class="ar-links"></g><g class="ar-nodes"></g><g class="ar-temp"></g>
        </svg>
        <div class="ar-hint"></div>
      </div>
      <aside class="ar-side">
        <div class="ar-tabs" role="tablist">
          <button data-tab="info" role="tab">Inspect</button>
          <button data-tab="review" role="tab">Review</button>
          <button data-tab="attack" role="tab">Attack sim</button>
        </div>
        <div class="ar-panel"></div>
      </aside>
    </div>
    <input type="file" accept=".json,application/json" class="ar-file" hidden>`;

  const svg = $('.ar-svg', W.body), gZones = $('.ar-zones', svg), gLinks = $('.ar-links', svg), gNodes = $('.ar-nodes', svg), gTemp = $('.ar-temp', svg);
  const panel = $('.ar-panel', W.body), hint = $('.ar-hint', W.body), scoreBtn = $('.ar-score', W.body);

  /* ------------------------------------------------------------------ palette */
  const glyph = (part, size = 24) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[part].glyph}"/></svg>`;
  const groupColor = g => (A.groups.find(x => x.id === g) || {}).color || '#8d94a1';
  $('.ar-palette', W.body).innerHTML =
    `<div class="ar-pal-h">Zones</div><div class="ar-pal-zones">${Object.entries(Z).map(([k, z]) =>
      `<button class="ar-zchip" data-zone="${k}" style="--c:${z.color}" title="${esc(z.about)}">${esc(z.name)}</button>`).join('')}</div>` +
    A.groups.map(g => `<div class="ar-pal-h">${esc(g.name)}</div><div class="ar-pal-grid">${Object.entries(P).filter(([, p]) => p.group === g.id).map(([k, p]) =>
      `<button class="ar-part" data-part="${k}" style="--c:${g.color}" title="${esc(p.what)}"><span>${glyph(k, 22)}</span><small>${esc(p.name)}</small></button>`).join('')}</div>`).join('') +
    `<p class="ar-pal-tip">Tap or drag a part onto the canvas. Drag from the dot on a part to connect it.</p>`;

  /* ------------------------------------------------------------------ geometry helpers */
  const node = id => S.nodes.find(n => n.id === id);
  const zone = id => S.zones.find(z => z.id === id);
  const inside = (z, x, y) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  function zoneOf(n) {
    let best = null;
    for (const z of S.zones) if (inside(z, n.x, n.y) && (!best || z.w * z.h < best.w * best.h)) best = z;
    return best;
  }
  const label = n => n.label || P[n.type].name;
  const zLabel = z => z ? (z.name || Z[z.type].name) : 'no zone';
  function toWorld(cx, cy) {
    const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
    const m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x: cx, y: cy };
  }
  const setVB = () => svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  function fit() {
    const xs = [], ys = [];
    S.zones.forEach(z => { xs.push(z.x, z.x + z.w); ys.push(z.y, z.y + z.h); });
    S.nodes.forEach(n => { xs.push(n.x - 50, n.x + 50); ys.push(n.y - 40, n.y + 50); });
    if (!xs.length) { vb = { x: 0, y: 0, w: 1200, h: 760 }; return setVB(); }
    const x0 = Math.min(...xs) - 30, y0 = Math.min(...ys) - 30, x1 = Math.max(...xs) + 30, y1 = Math.max(...ys) + 30;
    const r = svg.clientWidth / Math.max(1, svg.clientHeight) || 1.5;
    let w = x1 - x0, h = y1 - y0;
    if (w / h < r) w = h * r; else h = w / r;
    vb = { x: (x0 + x1 - w) / 2, y: (y0 + y1 - h) / 2, w, h }; setVB();
  }
  function zoom(f, cx, cy) {
    const nw = Math.min(6000, Math.max(250, vb.w * f)), k = nw / vb.w;
    if (cx == null) { cx = vb.x + vb.w / 2; cy = vb.y + vb.h / 2; }
    vb = { x: cx - (cx - vb.x) * k, y: cy - (cy - vb.y) * k, w: nw, h: vb.h * k }; setVB();
  }

  /* ------------------------------------------------------------------ graph helpers */
  function adj() {
    const m = new Map(S.nodes.map(n => [n.id, []]));
    S.links.forEach(l => { if (m.has(l.a) && m.has(l.b)) { m.get(l.a).push(l.b); m.get(l.b).push(l.a); } });
    return m;
  }
  /* Shortest path from any of `from` to any of `to`, never passing *through* a node whose type is in `wall`. */
  function path(from, to, wall = new Set()) {
    const g = adj(), goal = new Set(to.map(n => n.id)), prev = new Map(), q = [];
    from.forEach(n => { prev.set(n.id, null); q.push(n.id); });
    while (q.length) {
      const cur = q.shift();
      if (goal.has(cur) && !from.some(f => f.id === cur)) {
        const out = []; for (let c = cur; c != null; c = prev.get(c)) out.unshift(c);
        return out;
      }
      if (prev.get(cur) !== null && (wall.has(node(cur).type) || NOTRANSIT.has(node(cur).type))) continue;
      for (const nx of g.get(cur) || []) if (!prev.has(nx)) { prev.set(nx, cur); q.push(nx); }
    }
    return null;
  }
  const ofType = (...t) => S.nodes.filter(n => t.includes(n.type));

  /* ------------------------------------------------------------------ the security review */
  function review() {
    const F = [];   // { lvl: fail|warn|info|pass, t, why, fix, ids, ex }
    const add = (lvl, t, why, fix, ids = [], ex) => F.push({ lvl, t, why, fix, ids, ex });
    const n = S.nodes, inet = ofType('internet'), users = n.filter(x => USERS.has(x.type));
    if (!n.length) return [];

    // 1. Exposure: sensitive things reachable from the internet without passing any filter
    if (inet.length) {
      const exposed = n.filter(x => SENSITIVE.has(x.type) && path(inet, [x], FILTERS));
      if (exposed.length) add('fail', `${exposed.length} sensitive part${exposed.length > 1 ? 's are' : ' is'} reachable from the internet with nothing in the way`,
        'There\'s a route from the internet to ' + exposed.slice(0, 4).map(label).join(', ') + (exposed.length > 4 ? '…' : '') + ' that never crosses a firewall or other filter. Bots scan the whole internet every few minutes, and they will find it.',
        'Put a firewall between the internet and everything else, and allow only what must be public.', exposed.map(x => x.id), 'firewall');
      else if (n.length > 2) add('pass', 'Nothing sensitive is directly exposed', 'Every route from the internet to your internal parts crosses at least one filter.');

      const naked = n.filter(x => PUBLIC.has(x.type) && path(inet, [x], new Set(['firewall', 'waf', 'cdn', 'egw'])));
      if (naked.length) add('warn', 'Public servers sit naked on the internet', `${naked.map(label).join(', ')} can be reached without a firewall, WAF or CDN in front. Public doesn't have to mean unprotected.`,
        'Put the edge firewall (and a WAF/CDN for websites) in front.', naked.map(x => x.id), 'firewall');

      const webs = ofType('web', 'app').filter(x => path(inet, [x], new Set(['waf', 'cdn', ...GATED])) && path(inet, [x]));
      if (webs.length) add('warn', 'Web apps are reachable without a WAF', `The firewall has to allow HTTPS for ${webs.map(label).join(', ')} to work, so SQL injection and XSS ride straight through it. Only a WAF reads what's inside the request.`,
        'Add a WAF (or a CDN with WAF) in front of the web tier.', webs.map(x => x.id), 'waf');
      else if (ofType('web').length) add('pass', 'Web tier is behind a WAF', 'Requests to your web servers are inspected for application attacks first.', '', [], 'waf');

      const dbs = ofType('db', 'file').filter(x => path(inet, [x], new Set(['web', 'app', 'mail', 'iot', ...USERS, ...GATED])) && path(inet, [x]));
      if (dbs.length) add('fail', 'Data can be reached without going through the app', `There's a route from the internet to ${dbs.map(label).join(', ')} that skips the application tier. Databases should only ever answer the app server.`,
        'Only link databases to app servers (through a data firewall). Nothing else should reach them.', dbs.map(x => x.id), 'segmentation');
    } else if (n.length > 1) add('info', 'Add the Internet', 'Every architecture starts from what\'s outside. Add an Internet part so the review can trace attack paths.');

    // 2. Zones & segmentation
    const zoned = n.map(x => [x, zoneOf(x)]);
    const usedZones = new Set(zoned.map(([, z]) => z && z.id).filter(Boolean));
    const internal = zoned.filter(([x, z]) => x.type !== 'internet' && x.type !== 'saas' && x.type !== 'remote' && !(z && (z.type === 'internet' || z.type === 'remote')) && !FILTERS.has(x.type));
    const internalZones = new Set(internal.map(([, z]) => z ? z.id : 'none'));
    if (internal.length >= 4 && internalZones.size <= 1) add('fail', 'Flat network: everything is in one zone',
      'With no internal walls, one phished laptop can talk to every server and database. This is how small breaches become total breaches.',
      'Drag zones onto the canvas (Corporate LAN, Server, Data…) and separate users from servers with a firewall.', internal.map(([x]) => x.id), 'segmentation');
    else if (internalZones.size > 1) add('pass', `Network is split into ${internalZones.size} internal zones`, 'Segmentation limits how far an attacker can spread from one foothold.', '', [], 'segmentation');

    const byZone = new Map();
    zoned.forEach(([x, z]) => { if (z) { if (!byZone.has(z.id)) byZone.set(z.id, []); byZone.get(z.id).push(x); } });
    byZone.forEach((xs, zid) => {
      const t = new Set(xs.map(x => x.type)), z = zone(zid);
      const hasUsers = xs.some(x => USERS.has(x.type)), crown = xs.filter(x => CROWN.has(x.type));
      if (hasUsers && crown.length) add('warn', `Users and data share "${zLabel(z)}"`, `${crown.map(label).join(', ')} sit in the same zone as staff devices. Phishing lands on staff devices, so data should be at least one firewall away.`,
        'Move databases and file servers into a Data zone.', crown.map(x => x.id), 'segmentation');
      if (t.has('iot') && xs.some(x => USERS.has(x.type) || CROWN.has(x.type) || ['app', 'web', 'ad'].includes(x.type)))
        add('warn', `IoT devices share "${zLabel(z)}"`, 'Printers and cameras rarely get patched, so they are easy footholds. On the same network as PCs or servers, they become a way in.',
          'Give IoT and guest devices their own Guest/IoT zone.', xs.filter(x => x.type === 'iot').map(x => x.id), 'segmentation');
      const pub = xs.filter(x => PUBLIC.has(x.type));
      if (pub.length && z.type !== 'dmz' && z.type !== 'internet' && z.type !== 'cloud' && xs.some(x => USERS.has(x.type) || CROWN.has(x.type) || ['app', 'ad', 'idp'].includes(x.type)))
        add('warn', `Internet-facing servers are inside "${zLabel(z)}"`, `${pub.map(label).join(', ')} accept connections from strangers. If one is hacked, everything in the same zone is next.`,
          'Move internet-facing servers into a DMZ.', pub.map(x => x.id), 'depth');
    });

    // Links that cross a zone boundary without a filter on either end
    const holes = S.links.filter(l => {
      const a = node(l.a), b = node(l.b); if (!a || !b) return false;
      if (FILTERS.has(a.type) || FILTERS.has(b.type) || TELEMETRY.has(a.type) || TELEMETRY.has(b.type)) return false;
      const za = zoneOf(a), zb = zoneOf(b);
      return za && zb && za.id !== zb.id;
    });
    if (holes.length) add('warn', `${holes.length} connection${holes.length > 1 ? 's cross' : ' crosses'} a zone boundary without a firewall`,
      'A zone is only a wall if the doors are guarded: ' + holes.slice(0, 3).map(l => `${label(node(l.a))} ↔ ${label(node(l.b))}`).join(', ') + (holes.length > 3 ? '…' : '') + ' cross straight over.',
      'Route these connections through a firewall placed on the zone boundary.', [...new Set(holes.flatMap(l => [l.a, l.b]))], 'firewall');

    const direct = S.links.filter(l => { const a = node(l.a), b = node(l.b); return a && b && ((USERS.has(a.type) && CROWN.has(b.type)) || (USERS.has(b.type) && CROWN.has(a.type))); });
    if (direct.length) add('warn', 'Staff devices talk straight to data stores', 'Direct PC → database or file-server links are how ransomware spreads and how one phish becomes a data breach.',
      'Have users go through the application, and keep file shares on least-privilege.', [...new Set(direct.flatMap(l => [l.a, l.b]))], 'leastpriv');

    // 3. Identity
    if (users.length || ofType('remote', 'saas').length) {
      if (!ofType('idp').length) add('warn', 'No SSO + MFA', 'Stolen passwords are the most common way in. Without MFA, a password from a breach dump is all an attacker needs.',
        'Add SSO + MFA and put every app behind it.', [], 'mfa');
      else add('pass', 'SSO + MFA in place', 'A stolen password alone won\'t get anyone in.', '', [], 'mfa');
    }
    const servers = ofType('web', 'app', 'db', 'file', 'ad', 'mail');
    if (servers.length >= 3 && !ofType('pam').length) add('info', 'No PAM or jump host for admins', 'Admin credentials are the keys to the kingdom. Without PAM, they sit on ordinary laptops where malware can steal them.',
      'Add a PAM / jump host in a management zone and only allow admin logins from it.', [], 'pam');
    if (ofType('app', 'web').length && !ofType('vault').length) add('info', 'No secrets vault', 'Apps need database passwords and API keys. Without a vault they end up hard-coded in config files and git repos.',
      'Add a Secrets / KMS vault the app fetches from at runtime.', [], 'encryption');

    // 4. Remote access
    const remote = ofType('remote');
    if (remote.length) {
      if (!ofType('vpn', 'ztna').length && !ofType('saas').length) add('warn', 'Remote staff have no secure way in', 'There\'s no VPN or ZTNA, so either remote staff can\'t work, or something internal has been opened to the internet for them.',
        'Add a VPN gateway (classic) or ZTNA (zero trust).', remote.map(x => x.id), 'vpn');
      const bad = S.links.filter(l => { const a = node(l.a), b = node(l.b); if (!a || !b) return false; const [r, o] = a.type === 'remote' ? [a, b] : b.type === 'remote' ? [b, a] : []; return r && !['internet', 'vpn', 'ztna', 'saas', 'laptop', 'phone', 'pc'].includes(o.type); });
      if (bad.length) add('fail', 'Remote workers connect straight to internal systems', 'A home network is outside your control. Connecting it straight to servers punches a hole in every wall.',
        'Route remote access through a VPN or ZTNA, with MFA.', bad.flatMap(l => [l.a, l.b]), 'zerotrust');
    }

    // 5. Email & web
    if (users.length) {
      if (ofType('mail').length && !ofType('egw').length) add('warn', 'Mail server without email security', 'Phishing is the number one way attackers get in, and nothing is filtering inbound email.',
        'Put Email security in front of the mail server.', ofType('mail').map(x => x.id), 'email');
      else if (!ofType('egw').length) add('info', 'Consider email security', 'Phishing is the number one way in. Cloud email includes basic filtering, and a dedicated gateway (or SPF/DKIM/DMARC) does better.', 'Add Email security.', [], 'email');
      if (!ofType('swg').length && users.length >= 2) add('info', 'Outbound web traffic is unfiltered', 'Staff can download anything and malware can phone home freely.', 'Add a Web gateway between users and the internet.', [], 'swg');
    }

    // 6. Detect & recover
    const endpoints = n.filter(x => USERS.has(x.type) || ['web', 'app', 'file', 'ad', 'mail'].includes(x.type));
    if (endpoints.length) {
      if (!ofType('edr').length) add('warn', 'No EDR on endpoints or servers', 'When a phish gets through (and some will), nothing on the device can spot the malware or isolate the machine.',
        'Add EDR and connect it to your devices and servers.', [], 'edr');
      else add('pass', 'EDR is watching endpoints', 'Malware that lands on a device can be spotted and isolated.', '', [], 'edr');
    }
    if (n.length >= 6) {
      const siem = ofType('siem');
      if (!siem.length) add('warn', 'No SIEM: attacks would go unnoticed', 'Prevention eventually fails. Without central logging, breaches go undetected for months on average.',
        'Add a SIEM and connect firewalls, identity and servers to it.', [], 'siem');
      else if (!S.links.some(l => siem.some(s => s.id === l.a || s.id === l.b))) add('info', 'The SIEM isn\'t receiving anything', 'A SIEM with no log sources is an expensive screensaver.', 'Connect firewalls, the identity provider and servers to it.', siem.map(x => x.id), 'siem');
      else add('pass', 'Central logging (SIEM) in place', 'You have a chance of spotting an attack while it\'s happening.', '', [], 'siem');
    }
    const data = ofType('db', 'file');
    if (data.length) {
      const bk = ofType('backup');
      if (!bk.length) add('warn', 'No backups', 'If ransomware encrypts the database, or someone drops a table, there\'s no way back except paying, or starting again.',
        'Add backups, kept separate from production (3-2-1).', data.map(x => x.id), 'backups');
      else if (bk.some(b => { const zb = zoneOf(b); return zb && data.some(d => zoneOf(d) === zb); })) add('info', 'Backups sit next to the data they protect', 'Ransomware that reaches the database can reach the backups in the same zone too.',
        'Keep backups in a management zone, offsite or immutable.', bk.map(x => x.id), 'backups');
      else add('pass', 'Backups are kept separately', 'If the worst happens, you can restore instead of paying.', '', [], 'backups');
    }
    return F;
  }
  function grade(F) {
    if (!S.nodes.length) return { score: null, g: '–' };
    const s = Math.max(0, Math.min(100, 100 - F.reduce((a, f) => a + ({ fail: 20, warn: 8, info: 2 }[f.lvl] || 0), 0)));
    return { score: s, g: s >= 90 ? 'A' : s >= 75 ? 'B' : s >= 60 ? 'C' : s >= 40 ? 'D' : 'F' };
  }

  /* ------------------------------------------------------------------ attack simulations */
  const SCEN = [
    { id: 'sqli', name: 'Web attack (SQL injection)', needs: ['internet', 'db'], about: 'An attacker types a malicious query into your website\'s login form, hoping to dump the database.',
      run() {
        const steps = [], src = ofType('internet'), p = path(src, ofType('db'), new Set(GATED));
        if (!p) return [{ st: 'block', t: 'There\'s no network path from the internet to any database. The attacker can\'t even knock. (Make sure your app can still reach it, though.)' }];
        steps.push({ id: p[0], st: 'note', t: 'Attacker submits <code>\' OR 1=1 --</code> into the login form.' });
        for (const id of p.slice(1)) {
          const x = node(id), L = esc(label(x));
          switch (x.type) {
            case 'waf': steps.push({ id, st: 'block', t: `<b>${L}</b> recognises the SQL injection pattern and drops the request. (Still fix the code: attackers obfuscate.)` }); return steps;
            case 'cdn': steps.push({ id, st: 'block', t: `<b>${L}</b>: the CDN's built-in WAF rules spot the injection at the edge, before it gets anywhere near your servers.` }); return steps;
            case 'firewall': steps.push({ id, st: 'pass', t: steps.some(x => x.fw) ? `<b>${L}</b>: this tier is allowed to talk to the next one, and the malicious query rides inside a legitimate connection.`
              : `<b>${L}</b>: port 443 is allowed for the website, and this is valid HTTPS. Firewalls check addresses and ports, not what's inside.`, fw: 1 }); break;
            case 'lb': steps.push({ id, st: 'pass', t: `<b>${L}</b> passes it to a healthy web server. It balances load, it doesn't inspect.` }); break;
            case 'web': steps.push({ id, st: 'pass', t: `<b>${L}</b> forwards the form to the application.` }); break;
            case 'app': steps.push({ id, st: 'pass', t: `<b>${L}</b> pastes the input into a SQL query. <i>This is the real bug.</i>` }); break;
            case 'ids': steps.push({ id, st: 'note', t: `<b>${L}</b> raises an alert, but it only watches. The request keeps going.` }); break;
            case 'vpn': case 'ztna': case 'egw': case 'swg': steps.push({ id, st: 'block', t: `The only route goes through <b>${L}</b>, which needs a staff login. The attacker is stuck.` }); return steps;
            case 'db': steps.push({ id, st: 'hit', t: `<b>${L}</b> runs the query and returns every customer record. 💥` }); break;
            default: steps.push({ id, st: 'pass', t: `Passes through <b>${L}</b>.` });
          }
        }
        detectRecover(steps, false);
        return steps;
      } },
    { id: 'phish', name: 'Phishing → ransomware', needs: ['pc|laptop'], about: 'A staff member opens a fake invoice. The attacker wants to encrypt your data and demand payment.',
      run() {
        const steps = [], victim = ofType('pc', 'laptop')[0], egw = ofType('egw')[0], edr = ofType('edr')[0];
        steps.push({ id: (ofType('internet')[0] || {}).id, st: 'note', t: 'Attacker emails a convincing "overdue invoice" with a macro-laden attachment.' });
        if (egw) { steps.push({ id: egw.id, st: 'block', t: `<b>${esc(label(egw))}</b> detonates the attachment in a sandbox, sees it misbehave, and quarantines it.` }); return steps; }
        steps.push({ id: victim.id, st: 'pass', t: `No email filtering. <b>${esc(label(victim))}</b> opens the attachment, and malware runs.` });
        if (edr) { steps.push({ id: edr.id, st: 'block', t: `<b>${esc(label(edr))}</b> sees Word spawn PowerShell, kills the process and isolates the machine.` }); return steps; }
        steps.push({ id: victim.id, st: 'hit', t: 'No EDR. The attacker now controls the machine and starts looking around.' });
        const targets = ofType('db', 'file', 'ad'), p = targets.length && path([victim], targets);
        if (!p) { steps.push({ st: 'block', t: 'From this device there\'s no route to any server or data. Damage is limited to one machine.' }); return steps; }
        for (const id of p.slice(1)) {
          const x = node(id), L = esc(label(x));
          if (x.type === 'firewall') { steps.push({ id, st: 'block', t: `<b>${L}</b>: workstations aren't allowed to reach that zone. Lateral movement stalls here.` }); return steps; }
          if (CROWN.has(x.type) || x.type === 'ad') steps.push({ id, st: 'hit', t: `Ransomware reaches <b>${L}</b> and encrypts it. 🔒💀` });
          else steps.push({ id, st: 'pass', t: `Spreads via <b>${L}</b>.` });
        }
        detectRecover(steps, true);
        return steps;
      } },
    { id: 'creds', name: 'Stolen password', needs: [], about: 'An employee\'s password was leaked in another site\'s breach. The attacker tries it on your systems.',
      run() {
        const steps = [{ st: 'note', t: 'Attacker buys an employee\'s email and password from a breach dump, because people reuse passwords.' }];
        const idp = ofType('idp')[0], zt = ofType('ztna')[0], vpn = ofType('vpn')[0], saas = ofType('saas')[0];
        if (!zt && !vpn && !saas) { steps.push({ st: 'block', t: 'There\'s no remote login exposed (no VPN, ZTNA or SaaS), so nowhere to use the password. (Check that staff can actually work remotely!)' }); return steps; }
        const door = zt || vpn || saas;
        steps.push({ id: door.id, st: 'pass', t: `Attacker logs in at <b>${esc(label(door))}</b>. The password is correct.` });
        if (idp) { steps.push({ id: idp.id, st: 'block', t: `<b>${esc(label(idp))}</b> asks for the second factor. The attacker doesn't have the phone or passkey. Login denied. ✋` }); return steps; }
        if (zt) {
          steps.push({ id: zt.id, st: 'hit', t: 'No MFA, so they get in. But ZTNA only connects them to the apps that user may use. There\'s no network to roam.' });
          steps.push({ st: 'note', t: 'Damage is limited to one user\'s apps. Add SSO + MFA to stop even this.' }); detectRecover(steps, false); return steps;
        }
        if (vpn) {
          steps.push({ id: vpn.id, st: 'hit', t: `No MFA. <b>${esc(label(vpn))}</b> drops the attacker onto the internal network as a trusted user.` });
          const p = path([vpn], ofType('db', 'file', 'ad'));
          if (p) for (const id of p.slice(1)) {
            const x = node(id), L = esc(label(x));
            if (x.type === 'firewall') { steps.push({ id, st: 'block', t: `<b>${L}</b> only lets VPN users reach approved apps. They're stuck in the remote-access segment.` }); return steps; }
            if (CROWN.has(x.type) || x.type === 'ad') steps.push({ id, st: 'hit', t: `Browses to <b>${L}</b> and starts copying data out.` });
            else steps.push({ id, st: 'pass', t: `Moves through <b>${L}</b>.` });
          }
        } else steps.push({ id: saas.id, st: 'hit', t: 'No MFA. They read the user\'s email and files, then send phishing to colleagues from a trusted address.' });
        detectRecover(steps, false);
        return steps;
      } },
    { id: 'iot', name: 'Hacked printer / camera', needs: ['iot'], about: 'An old printer with known vulnerabilities is compromised from guest Wi-Fi or the internet.',
      run() {
        const dev = ofType('iot')[0], steps = [{ id: dev.id, st: 'hit', t: `<b>${esc(label(dev))}</b> runs 2017 firmware. A public exploit gives the attacker a shell on it.` }];
        const p = path([dev], S.nodes.filter(x => CROWN.has(x.type) || USERS.has(x.type) || ['app', 'ad'].includes(x.type)));
        if (!p) { steps.push({ st: 'block', t: 'The device is isolated and can\'t reach anything valuable. A hacked printer is just a hacked printer. 🎉' }); return steps; }
        for (const id of p.slice(1)) {
          const x = node(id), L = esc(label(x));
          if (x.type === 'firewall') { steps.push({ id, st: 'block', t: `<b>${L}</b>: the IoT segment can only reach the internet. Contained.` }); return steps; }
          if (p[p.length - 1] === id) steps.push({ id, st: 'hit', t: `From the printer, the attacker reaches <b>${L}</b>. Same network, no wall. 💥` });
          else steps.push({ id, st: 'pass', t: `Pivots through <b>${L}</b>.` });
        }
        detectRecover(steps, ofType('db', 'file').some(d => p.includes(d.id)));
        return steps;
      } },
  ];
  function detectRecover(steps, ransom) {
    const siem = ofType('siem')[0], bk = ofType('backup')[0];
    steps.push(siem ? { id: siem.id, st: 'detect', t: `<b>${esc(label(siem))}</b> correlates the odd activity and alerts the team. Found in hours, not months.` }
      : { st: 'note', t: 'No SIEM, so nobody notices. Breaches like this often go undetected for months.' });
    if (ransom) steps.push(bk ? { id: bk.id, st: 'detect', t: `<b>${esc(label(bk))}</b>: you wipe and restore instead of paying the ransom.` }
      : { st: 'note', t: 'No backups. Pay the ransom, or lose the data.' });
    else if (bk) steps.push({ st: 'note', t: 'Backups can\'t un-leak stolen data. That\'s why the prevention layers matter.' });
  }
  const scenReady = s => s.needs.every(req => req.split('|').some(t => ofType(t).length));

  /* ------------------------------------------------------------------ rendering */
  function render(canvasOnly) {
    const selId = sel && sel.id;
    gZones.innerHTML = S.zones.map(z => {
      const t = Z[z.type], c = t.color, on = selId === z.id ? ' sel' : '';
      return `<g class="ar-zone${on}" data-zone-id="${z.id}" style="--c:${c}">
        <rect class="ar-zone-body" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10"/>
        <rect class="ar-zone-head" data-drag="zone" x="${z.x}" y="${z.y}" width="${Math.min(z.w, 34 + zLabel(z).length * 7.4)}" height="24" rx="10"/>
        <text x="${z.x + 12}" y="${z.y + 16.5}" class="ar-zone-t" data-drag="zone">${esc(zLabel(z))}</text>
        <path class="ar-zone-rs" data-drag="resize" d="M${z.x + z.w - 16} ${z.y + z.h - 4}L${z.x + z.w - 4} ${z.y + z.h - 16}M${z.x + z.w - 10} ${z.y + z.h - 4}L${z.x + z.w - 4} ${z.y + z.h - 10}"/>
        <rect data-drag="resize" x="${z.x + z.w - 20}" y="${z.y + z.h - 20}" width="20" height="20" fill="transparent"/></g>`;
    }).join('');
    gLinks.innerHTML = S.links.map(l => {
      const a = node(l.a), b = node(l.b); if (!a || !b) return '';
      const cls = (selId === l.id ? ' sel' : '') + (sim && sim.links.has(l.id) ? ' sim' : '');
      return `<g class="ar-link${cls}" data-link-id="${l.id}"><line class="ar-link-hit" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><line class="ar-link-l" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/></g>`;
    }).join('');
    const fl = new Set(sel && sel.kind === 'finding' ? sel.ids : []);
    gNodes.innerHTML = S.nodes.map(n => {
      const p = P[n.type], c = groupColor(p.group), mark = sim && sim.marks[n.id];
      const cls = (selId === n.id ? ' sel' : '') + (connectFrom === n.id ? ' from' : '') + (mark ? ' m-' + mark : '') + (fl.has(n.id) ? ' flag' : '');
      const lab = label(n), short = lab.length > 18 ? lab.slice(0, 17) + '…' : lab;
      return `<g class="ar-node${cls}" data-node-id="${n.id}" transform="translate(${n.x} ${n.y})" style="--c:${c}">
        <rect class="ar-node-box" x="${-NODE_W / 2}" y="${-NODE_H / 2}" width="${NODE_W}" height="${NODE_H}" rx="9"/>
        <g transform="translate(-14 -16) scale(1.1667)" class="ar-node-g"><path d="${p.glyph}"/></g>
        <text class="ar-node-t" y="${NODE_H / 2 + 15}">${esc(short)}</text>
        <circle class="ar-port" data-drag="port" cx="${NODE_W / 2}" cy="0" r="6"/></g>`;
    }).join('');
    const F = review(), g = grade(F);
    scoreBtn.className = 'ar-score g-' + g.g.replace('–', 'x');
    scoreBtn.innerHTML = `<b>${g.g}</b><span>${g.score == null ? 'review' : g.score + '/100'}</span>`;
    hint.innerHTML = connectMode ? (connectFrom ? 'Now tap the part to connect to… <button data-act="connect">done</button>' : 'Connect mode: tap the first part… <button data-act="connect">done</button>')
      : !S.nodes.length ? 'Empty canvas. Add parts from the left, or load one of the <a href="#" data-act="samples">sample architectures</a>.' : '';
    hint.hidden = !hint.innerHTML;
    if (!canvasOnly) renderPanel(F, g);
  }

  function renderPanel(F = review(), g = grade(F)) {
    $$('.ar-tabs button', W.body).forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
    const exLink = (slug, txt = 'Learn more') => slug ? `<a class="ar-ex" href="explained.html?topic=${slug}" target="_blank" rel="noopener">${i16('external')} ${txt}: ${esc((OS.SITE.explainers.find(e => e.slug === slug) || {}).short || slug)}</a>` : '';
    if (tab === 'review') {
      const order = { fail: 0, warn: 1, info: 2, pass: 3 }, icon = { fail: '✖', warn: '!', info: 'i', pass: '✓' };
      const cnt = k => F.filter(f => f.lvl === k).length;
      panel.innerHTML = !S.nodes.length ? '<p class="ar-muted">Add some parts and the review will check your design as you build.</p>' : `
        <div class="ar-grade g-${g.g}"><b>${g.g}</b><div><span>${g.score}/100</span><small>${cnt('fail')} critical · ${cnt('warn')} warnings · ${cnt('info')} tips · ${cnt('pass')} good</small></div></div>
        <p class="ar-muted">Updates as you build. Tap a finding to highlight the parts involved.</p>
        ${[...F].sort((a, b) => order[a.lvl] - order[b.lvl]).map((f, i) => `
          <div class="ar-f ar-f-${f.lvl}" data-f="${i}" tabindex="0"><span class="ar-f-i">${icon[f.lvl]}</span><div>
            <b>${esc(f.t)}</b><p>${esc(f.why)}</p>${f.fix ? `<p class="ar-fix">→ ${esc(f.fix)}</p>` : ''}${exLink(f.ex)}</div></div>`).join('')}`;
      const sorted = [...F].sort((a, b) => order[a.lvl] - order[b.lvl]);
      $$('.ar-f', panel).forEach(el => el.addEventListener('click', e => {
        if (e.target.closest('a')) return;
        const f = sorted[+el.dataset.f]; sel = f.ids.length ? { kind: 'finding', ids: f.ids } : null; render();
      }));
      return;
    }
    if (tab === 'attack') {
      panel.innerHTML = `<p class="ar-muted">Pick an attack and watch it walk through your design. Each part it meets either lets it pass, stops it, or spots it.</p>
        ${SCEN.map(s => `<button class="ar-scen" data-scen="${s.id}" ${scenReady(s) ? '' : 'disabled'}><b>${esc(s.name)}</b><small>${scenReady(s) ? esc(s.about) : 'Needs: ' + s.needs.map(t => t.split('|').map(x => P[x].name).join(' or ')).join(', ')}</small></button>`).join('')}
        <ol class="ar-steps"></ol><div class="ar-verdict"></div>`;
      $$('.ar-scen', panel).forEach(b => b.addEventListener('click', () => runSim(SCEN.find(s => s.id === b.dataset.scen))));
      return;
    }
    // info tab
    if (sel && sel.kind === 'node' && node(sel.id)) {
      const n = node(sel.id), p = P[n.type], z = zoneOf(n), want = p.where;
      const fit = want === 'boundary' ? (z ? `Firewalls usually sit <i>on the line between</i> zones. This one is inside "${esc(zLabel(z))}".` : 'Good: it sits on a zone boundary.')
        : z && z.type === want ? `Good: it's in a ${esc(Z[want].name)} zone.` : `Usually lives in a <b>${esc(Z[want].name)}</b> zone${z ? `, but it's currently in "${esc(zLabel(z))}"` : ''}.`;
      const conns = S.links.filter(l => l.a === n.id || l.b === n.id).map(l => node(l.a === n.id ? l.b : l.a)).filter(Boolean);
      panel.innerHTML = `
        <div class="ar-ih" style="--c:${groupColor(p.group)}"><span>${glyph(n.type, 26)}</span><div><input class="field ar-name" value="${esc(label(n))}" aria-label="Label"><small>${esc(p.name)} · ${esc(A.groups.find(g => g.id === p.group).name)}</small></div></div>
        <h4>What it is</h4><p>${esc(p.what)}</p>
        <h4>Why architects use it</h4><p>${esc(p.why)}</p>
        <h4>Where it goes</h4><p>${fit}</p>
        <h4>Watch out</h4><p class="ar-tip">${esc(p.tip)}</p>
        ${exLink(p.explain)}
        <h4>Connections (${conns.length})</h4><p>${conns.length ? conns.map(c => `<span class="ar-chip" data-goto="${c.id}">${esc(label(c))}</span>`).join(' ') : '<span class="ar-muted">None yet. Drag from the dot on its right edge to another part.</span>'}</p>
        <div class="ar-row"><button class="btn" data-act="connect">Connect…</button><button class="btn" data-act="delete">Delete</button></div>`;
      $('.ar-name', panel).addEventListener('change', e => { snap(); n.label = e.target.value.trim() === p.name ? '' : e.target.value.trim(); save(); render(); });
      $$('[data-goto]', panel).forEach(c => c.addEventListener('click', () => { sel = { kind: 'node', id: c.dataset.goto }; render(); }));
    } else if (sel && sel.kind === 'zone' && zone(sel.id)) {
      const z = zone(sel.id), t = Z[z.type];
      const members = S.nodes.filter(n => zoneOf(n) === z);
      panel.innerHTML = `
        <div class="ar-ih" style="--c:${t.color}"><span class="ar-zsw"></span><div><input class="field ar-name" value="${esc(zLabel(z))}" aria-label="Zone name"><small>Network zone</small></div></div>
        <h4>Type</h4><select class="field ar-ztype">${Object.entries(Z).map(([k, v]) => `<option value="${k}" ${k === z.type ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
        <h4>What it's for</h4><p>${esc(t.about)}</p>
        <h4>Trust level</h4><div class="ar-trust"><i style="width:${(t.trust / 5) * 100}%"></i></div><p class="ar-muted">${['Untrusted', 'Low', 'Low', 'Medium', 'High', 'Highest'][t.trust]}. ${t.trust >= 4 ? 'Little should get in here.' : t.trust <= 1 ? 'Nothing from here is trusted.' : 'Kept apart from higher-trust zones by firewalls.'}</p>
        <h4>Inside (${members.length})</h4><p>${members.map(m => `<span class="ar-chip" data-goto="${m.id}">${esc(label(m))}</span>`).join(' ') || '<span class="ar-muted">Empty. Drag parts into it.</span>'}</p>
        ${exLink('segmentation')}
        <div class="ar-row"><button class="btn" data-act="delete">Delete zone</button></div>`;
      $('.ar-name', panel).addEventListener('change', e => { snap(); z.name = e.target.value.trim(); save(); render(); });
      $('.ar-ztype', panel).addEventListener('change', e => { snap(); if (z.name === Z[z.type].name) z.name = ''; z.type = e.target.value; save(); render(); });
      $$('[data-goto]', panel).forEach(c => c.addEventListener('click', () => { sel = { kind: 'node', id: c.dataset.goto }; render(); }));
    } else if (sel && sel.kind === 'link' && S.links.find(l => l.id === sel.id)) {
      const l = S.links.find(x => x.id === sel.id), a = node(l.a), b = node(l.b), za = zoneOf(a), zb = zoneOf(b);
      const guarded = FILTERS.has(a.type) || FILTERS.has(b.type);
      panel.innerHTML = `<h4>Connection</h4><p><b>${esc(label(a))}</b> ↔ <b>${esc(label(b))}</b></p>
        <p>${za === zb ? `Both ends are in ${za ? `"${esc(zLabel(za))}"` : 'no zone'}.` : `Crosses from <b>${esc(zLabel(za))}</b> to <b>${esc(zLabel(zb))}</b>. ${guarded ? 'A filter sits on this connection, so the crossing is guarded.' : TELEMETRY.has(a.type) || TELEMETRY.has(b.type) ? 'This is a logging, agent or SaaS flow.' : '<span class="ar-bad">Nothing guards this crossing, so it\'s a hole in the wall.</span>'}`}</p>
        <p class="ar-muted">A line means "these two can talk". In a real network each one would be a firewall rule, so keep them few.</p>
        <div class="ar-row"><button class="btn" data-act="delete">Delete connection</button></div>`;
    } else if (sample && A.samples.find(s => s.id === sample)) {
      const s = A.samples.find(x => x.id === sample);
      panel.innerHTML = `<div class="ar-sample-h"><small>${esc(s.level)}</small><h3>${esc(s.name)}</h3><p>${esc(s.blurb)}</p></div>
        <h4>Why it looks like this</h4><ul class="ar-why">${s.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
        <p class="ar-muted">Click any part or zone to see what it does. Open <b>Review</b> for a security check, or <b>Attack sim</b> to try to break it.</p>`;
    } else {
      panel.innerHTML = `<h3 class="ar-welcome">Security Architect</h3>
        <p>Design a network the way security architects do: start from the internet, then add walls (zones and firewalls), filters and watchers, until an attacker has to beat several layers to reach the data.</p>
        <ol class="ar-how"><li><b>Load a sample</b> to see what real architectures look like, from a flat home network to zero trust.</li>
        <li><b>Click anything</b> to learn what it is and why it's there.</li>
        <li><b>Review</b> grades your design live and explains each finding.</li>
        <li><b>Attack sim</b> sends real-world attacks through your design.</li></ol>
        <div class="ar-row"><button class="btn primary" data-act="samples">Browse samples</button></div>`;
    }
  }

  /* ------------------------------------------------------------------ simulation playback */
  let simTimer = null;
  function runSim(s) {
    clearTimeout(simTimer);
    const steps = s.run(), list = $('.ar-steps', panel), verdict = $('.ar-verdict', panel);
    $$('.ar-scen', panel).forEach(b => b.classList.toggle('on', b.dataset.scen === s.id));
    sim = { marks: {}, links: new Set() }; list.innerHTML = ''; verdict.innerHTML = ''; verdict.className = 'ar-verdict';
    let i = 0, prev = null;
    const icons = { note: '•', pass: '→', block: '✋', hit: '💥', detect: '👁' };
    (function next() {
      if (i >= steps.length) {
        const blocked = steps.find(x => x.st === 'block'), hit = steps.some(x => x.st === 'hit');
        verdict.className = 'ar-verdict ' + (blocked ? 'ok' : hit ? 'bad' : 'ok');
        verdict.innerHTML = blocked ? `<b>Stopped.</b> ${blocked.id ? 'The attack was blocked at ' + esc(label(node(blocked.id))) + '.' : 'The attack had nowhere to go.'} Try deleting that part and running it again: that's defense in depth.`
          : hit ? '<b>Breached.</b> Open <b>Review</b> for what to add, then run this again.' : '<b>No damage done.</b>';
        sim.done = true;
        return;
      }
      const st = steps[i++];
      if (st.id && node(st.id)) {
        sim.marks[st.id] = st.st;
        if (prev && st.st !== 'detect') { const l = S.links.find(x => (x.a === prev && x.b === st.id) || (x.b === prev && x.a === st.id)); if (l) sim.links.add(l.id); }
        if (st.st !== 'detect') prev = st.id;
      }
      list.insertAdjacentHTML('beforeend', `<li class="st-${st.st}"><span>${icons[st.st]}</span><div>${st.t}</div></li>`);
      list.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      renderCanvasOnly();
      simTimer = setTimeout(next, matchMedia('(prefers-reduced-motion: reduce)').matches ? 80 : 850);
    })();
  }
  function clearSim() { if (sim) { clearTimeout(simTimer); sim = null; } }
  const renderCanvasOnly = () => render(true);

  /* ------------------------------------------------------------------ persistence */
  const pack = () => ({ v: 1, zones: S.zones.map(z => [z.type, Math.round(z.x), Math.round(z.y), Math.round(z.w), Math.round(z.h), z.name || '']),
    nodes: S.nodes.map(n => [n.id, n.type, Math.round(n.x), Math.round(n.y), n.label || '']), links: S.links.map(l => l.a + ' ' + l.b), sample });
  function unpack(d) {
    if (!d || !Array.isArray(d.nodes)) throw new Error('Not a Security Architect design');
    S = {
      zones: (d.zones || []).filter(z => Z[z[0]]).map(z => ({ id: nid('z'), type: z[0], x: +z[1], y: +z[2], w: +z[3], h: +z[4], name: z[5] || '' })),
      nodes: d.nodes.filter(n => P[n[1]]).map(n => ({ id: String(n[0]), type: n[1], x: +n[2], y: +n[3], label: n[4] || '' })),
      links: [],
    };
    (d.links || []).forEach(s => { const [a, b] = String(s).split(' '); if (node(a) && node(b)) S.links.push({ id: nid('l'), a, b }); });
    sample = d.sample || null;
  }
  const save = () => store.set(KEY, pack());
  function snap() { undo.push(JSON.stringify(pack())); if (undo.length > 60) undo.shift(); }
  function doUndo() { const s = undo.pop(); if (!s) return OS.notify('Security Architect', 'Nothing to undo.', 'info', 2500); clearSim(); unpack(JSON.parse(s)); sel = null; save(); render(); }

  function loadSample(id) {
    const s = A.samples.find(x => x.id === id); if (!s) return;
    snap(); clearSim();
    const ids = {};
    S = {
      zones: s.zones.map(z => ({ id: nid('z'), type: z[0], x: z[1], y: z[2], w: z[3], h: z[4], name: z[5] || '' })),
      nodes: s.nodes.map(n => { ids[n[0]] = nid('n'); return { id: ids[n[0]], type: n[1], x: n[2], y: n[3], label: n[4] || '' }; }),
      links: s.links.split(/\s+/).filter(Boolean).map(p => { const [a, b] = p.split('-'); return { id: nid('l'), a: ids[a], b: ids[b] }; }).filter(l => l.a && l.b),
    };
    sample = id; sel = null; tab = 'info'; save(); render(); fit();
  }

  /* ------------------------------------------------------------------ editing */
  function addNode(type, x, y) {
    snap(); clearSim();
    if (x == null) { x = vb.x + vb.w / 2 + (Math.random() - .5) * 80; y = vb.y + vb.h / 2 + (Math.random() - .5) * 60; }
    const n = { id: nid('n'), type, x, y, label: '' };
    S.nodes.push(n); sel = { kind: 'node', id: n.id }; tab = 'info'; save(); render();
  }
  function addZone(type, x, y) {
    snap(); clearSim();
    const w = 300, h = 220;
    if (x == null) { x = vb.x + vb.w / 2 - w / 2; y = vb.y + vb.h / 2 - h / 2; } else { x -= 40; y -= 12; }
    const z = { id: nid('z'), type, x, y, w, h, name: '' };
    S.zones.push(z); sel = { kind: 'zone', id: z.id }; tab = 'info'; save(); render();
  }
  function link(a, b) {
    if (!a || !b || a === b) return;
    if (S.links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))) return OS.notify('Security Architect', 'Those two are already connected.', 'info', 2500);
    snap(); clearSim(); S.links.push({ id: nid('l'), a, b }); save();
  }
  function del() {
    if (!sel || sel.kind === 'finding') return;
    snap(); clearSim();
    if (sel.kind === 'node') {
      // Pulling an inline box (firewall, WAF, load balancer…) out of a cable joins the two ends back up,
      // so "delete the WAF and run the attack again" shows what the WAF was doing.
      const gone = node(sel.id), nb = S.links.filter(l => l.a === sel.id || l.b === sel.id).map(l => l.a === sel.id ? l.b : l.a);
      S.nodes = S.nodes.filter(n => n.id !== sel.id); S.links = S.links.filter(l => l.a !== sel.id && l.b !== sel.id);
      if (gone && nb.length === 2 && (FILTERS.has(gone.type) || ['lb', 'ids', 'router'].includes(gone.type)) && !S.links.some(l => (l.a === nb[0] && l.b === nb[1]) || (l.a === nb[1] && l.b === nb[0]))) {
        S.links.push({ id: nid('l'), a: nb[0], b: nb[1] });
        OS.notify('Security Architect', `Removed ${esc(label(gone))} and joined ${esc(label(node(nb[0])))} ↔ ${esc(label(node(nb[1])))} so traffic still flows. Ctrl+Z to undo.`, 'info', 4500);
      }
    }
    if (sel.kind === 'zone') S.zones = S.zones.filter(z => z.id !== sel.id);
    if (sel.kind === 'link') S.links = S.links.filter(l => l.id !== sel.id);
    sel = null; save(); render();
  }

  /* ------------------------------------------------------------------ pointer interaction on the canvas */
  let drag = null;
  svg.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    svg.focus({ preventScroll: true });
    const w = toWorld(e.clientX, e.clientY);
    const nEl = e.target.closest('[data-node-id]'), zEl = e.target.closest('[data-zone-id]'), lEl = e.target.closest('[data-link-id]');
    const role = e.target.getAttribute('data-drag');
    svg.setPointerCapture(e.pointerId);
    if (nEl) {
      const n = node(nEl.dataset.nodeId);
      if (role === 'port' && !connectMode) drag = { kind: 'wire', from: n.id, x: w.x, y: w.y };
      else drag = { kind: 'node', id: n.id, dx: w.x - n.x, dy: w.y - n.y, sx: e.clientX, sy: e.clientY, moved: false };
    } else if (lEl) {
      sel = { kind: 'link', id: lEl.dataset.linkId }; tab = 'info'; render(); drag = null;
    } else if (zEl && role) {
      const z = zone(zEl.dataset.zoneId);
      const members = S.nodes.filter(n => zoneOf(n) === z).map(n => [n, n.x - z.x, n.y - z.y]);
      drag = { kind: role === 'resize' ? 'resize' : 'zone', id: z.id, dx: w.x - z.x, dy: w.y - z.y, members, sx: e.clientX, sy: e.clientY, moved: false };
    } else if (zEl) {
      drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, vb: { ...vb }, zoneClick: zEl.dataset.zoneId, moved: false };
    } else drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, vb: { ...vb }, moved: false };
  });
  svg.addEventListener('pointermove', e => {
    if (!drag) return;
    const w = toWorld(e.clientX, e.clientY);
    const far = Math.hypot(e.clientX - (drag.sx ?? e.clientX), e.clientY - (drag.sy ?? e.clientY)) > 4;
    if (drag.kind === 'node') {
      if (!drag.moved && !far) return;
      if (!drag.moved) { snap(); clearSim(); drag.moved = true; }
      const n = node(drag.id); n.x = Math.round(w.x - drag.dx); n.y = Math.round(w.y - drag.dy); render(true);
    } else if (drag.kind === 'zone' || drag.kind === 'resize') {
      if (!drag.moved && !far) return;
      if (!drag.moved) { snap(); clearSim(); drag.moved = true; }
      const z = zone(drag.id);
      if (drag.kind === 'zone') { z.x = Math.round(w.x - drag.dx); z.y = Math.round(w.y - drag.dy); drag.members.forEach(([n, ox, oy]) => { n.x = z.x + ox; n.y = z.y + oy; }); }
      else { z.w = Math.max(120, Math.round(w.x - z.x)); z.h = Math.max(80, Math.round(w.y - z.y)); }
      render(true);
    } else if (drag.kind === 'wire') {
      const a = node(drag.from);
      gTemp.innerHTML = `<line class="ar-wire" x1="${a.x}" y1="${a.y}" x2="${w.x}" y2="${w.y}"/>`;
    } else if (drag.kind === 'pan') {
      if (!far && !drag.moved) return; drag.moved = true;
      const r = svg.getBoundingClientRect(), s = Math.max(drag.vb.w / r.width, drag.vb.h / r.height) || 1;
      vb.x = drag.vb.x - (e.clientX - drag.sx) * s; vb.y = drag.vb.y - (e.clientY - drag.sy) * s; setVB();
    }
  });
  const endDrag = e => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.kind === 'wire') {
      gTemp.innerHTML = '';
      const t = document.elementFromPoint(e.clientX, e.clientY), tn = t && t.closest && t.closest('[data-node-id]');
      if (tn) { link(d.from, tn.dataset.nodeId); sel = { kind: 'node', id: d.from }; }
      render();
    } else if (d.kind === 'node') {
      if (d.moved) { save(); render(); return; }
      if (connectMode) {
        if (!connectFrom) connectFrom = d.id;
        else { link(connectFrom, d.id); connectFrom = null; }
      }
      sel = { kind: 'node', id: d.id }; tab = 'info'; render();
    } else if (d.kind === 'zone' || d.kind === 'resize') {
      if (d.moved) save();
      sel = { kind: 'zone', id: d.id }; tab = 'info'; render();
    } else if (d.kind === 'pan' && !d.moved) {
      sel = d.zoneClick ? { kind: 'zone', id: d.zoneClick } : null; if (sel) tab = 'info';
      if (connectMode) connectFrom = null;
      render();
    }
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', () => { drag = null; gTemp.innerHTML = ''; });
  svg.addEventListener('wheel', e => { e.preventDefault(); const w = toWorld(e.clientX, e.clientY); zoom(Math.exp(e.deltaY * (e.ctrlKey ? .01 : .0015)), w.x, w.y); }, { passive: false });
  svg.addEventListener('dblclick', e => { const z = e.target.closest('[data-zone-id]'); if (z && !e.target.closest('[data-node-id]')) { sel = { kind: 'zone', id: z.dataset.zoneId }; tab = 'info'; render(); $('.ar-name', panel)?.select(); } });

  /* palette: tap to add, or drag onto the canvas */
  const pal = $('.ar-palette', W.body);
  let pdrag = null;
  pal.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-part],[data-zone]'); if (!b) return;
    pdrag = { b, sx: e.clientX, sy: e.clientY, ghost: null, id: e.pointerId };
  });
  addEventListener('pointermove', e => {
    if (!pdrag || e.pointerId !== pdrag.id) return;
    if (!pdrag.ghost && Math.hypot(e.clientX - pdrag.sx, e.clientY - pdrag.sy) > 8 && e.pointerType === 'mouse') {
      pdrag.ghost = pdrag.b.cloneNode(true); pdrag.ghost.classList.add('ar-ghost'); document.body.appendChild(pdrag.ghost);
    }
    if (pdrag.ghost) { pdrag.ghost.style.left = e.clientX + 'px'; pdrag.ghost.style.top = e.clientY + 'px'; }
  });
  addEventListener('pointerup', e => {
    if (!pdrag || e.pointerId !== pdrag.id) return;
    const d = pdrag; pdrag = null;
    const add = (x, y) => d.b.dataset.part ? addNode(d.b.dataset.part, x, y) : addZone(d.b.dataset.zone, x, y);
    if (d.ghost) {
      d.ghost.remove();
      const r = svg.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { const w = toWorld(e.clientX, e.clientY); add(Math.round(w.x), Math.round(w.y)); }
    } else if (d.b.contains(e.target)) add();
  });

  /* ------------------------------------------------------------------ toolbar & keys */
  function samplesMenu(anchor) {
    const r = anchor.getBoundingClientRect();
    OS.menuAt(r.left, r.bottom + 4, A.samples.map(s => ({ label: `${s.name}  ·  ${s.level}`, icon: 'folder', action: () => loadSample(s.id) })));
  }
  const ACT = {
    samples: b => samplesMenu(b || $('[data-act="samples"]', W.body)),
    new: () => { if (S.nodes.length || S.zones.length) { snap(); } clearSim(); S = { zones: [], nodes: [], links: [] }; sample = null; sel = null; tab = 'info'; save(); render(); fit(); },
    connect: () => { connectMode = !connectMode; connectFrom = connectMode && sel && sel.kind === 'node' ? sel.id : null; $('[data-act="connect"]', W.body).classList.toggle('on', connectMode); render(); },
    delete: del, undo: doUndo,
    zoomin: () => zoom(1 / 1.25), zoomout: () => zoom(1.25), fit,
    review: () => { tab = 'review'; render(); },
    export: () => {
      const blob = new Blob([JSON.stringify(pack(), null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'architecture.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    },
    import: () => $('.ar-file', W.body).click(),
    share: async () => {
      const url = location.href.split('#')[0] + '#d=' + btoa(unescape(encodeURIComponent(JSON.stringify(pack())))).replace(/=+$/, '');
      try { await navigator.clipboard.writeText(url); OS.notify('Link copied', 'Anyone with the link sees this design.', 'info', 3500); }
      catch { OS.dialog({ title: 'Share link', message: `<textarea class="field" style="width:100%;height:90px" readonly>${esc(url)}</textarea>` }); }
    },
  };
  W.body.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || !ACT[b.dataset.act]) return;
    e.preventDefault(); ACT[b.dataset.act](b);
  });
  $$('.ar-tabs button', W.body).forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; if (tab !== 'attack') clearSim(); render(); }));
  $('.ar-file', W.body).addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try { snap(); unpack(JSON.parse(await f.text())); sel = null; save(); render(); fit(); }
    catch (err) { OS.dialog({ title: 'Open design', icon: 'error', message: esc(err.message || 'Could not read that file.') }); }
    e.target.value = '';
  });
  document.addEventListener('keydown', e => {
    if (/input|textarea|select/i.test(document.activeElement.tagName)) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); del(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); }
    else if (e.key === 'Escape') { connectMode = false; connectFrom = null; sel = null; $('[data-act="connect"]', W.body).classList.remove('on'); render(); }
  });
  new ResizeObserver(() => { if (svg.clientWidth) setVB(); }).observe(svg);

  /* ------------------------------------------------------------------ start */
  const params = new URLSearchParams(location.search), hash = location.hash.match(/#d=([\w+/-]+)/);
  try {
    if (hash) { unpack(JSON.parse(decodeURIComponent(escape(atob(hash[1]))))); history.replaceState(null, '', location.pathname + location.search); }
    else if (params.get('sample')) { loadSample(params.get('sample')); }
    else { const saved = store.get(KEY, null); if (saved && saved.nodes && saved.nodes.length) unpack(saved); else loadSample('dmz'); }
  } catch (_) { loadSample('dmz'); }
  render();
  requestAnimationFrame(fit);
})();
