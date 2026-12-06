/* =====================================================================
   explainers/zerotrust.js: "Zero trust: there is no inside"
   ===================================================================== */
(function () {
  /* Same phished laptop, two architectures. [icon, name, castle story, zero-trust result, zero-trust story] */
  const RES = [
    ['📧', 'Sam\'s email', 'Sam\'s own mailbox.', 'in', 'Sam really has access, so the attacker inherits it… and nothing more.'],
    ['📣', 'Marketing drive', 'Sam\'s team files.', 'in', 'Sam\'s role allows it, so it\'s reachable (and the strange download volume raises an alert).'],
    ['💰', 'Finance database', 'Inside the network, the database port was open to everyone.', 'no', 'Policy: Finance roles only, from managed devices. Denied and logged.'],
    ['👥', 'HR records', 'An old file share with "Everyone: read".', 'no', 'Sam isn\'t in HR. Denied, and the attempt sets off an alert.'],
    ['🧑‍💻', 'Source code', 'Git server reachable from any internal IP.', 'no', 'Needs an engineering role plus a fresh MFA check. Blocked.'],
    ['👑', 'Domain admin', 'Found an admin password in a script on a file share. Game over.', 'no', 'Admin tools only work from hardened admin workstations. Not reachable.'],
    ['💾', 'Backups', 'The backup server was on the same flat network, so it got encrypted too.', 'no', 'The backup system isn\'t even visible from user devices.'],
  ];
  const APPS = {
    email:  { name: '📧 Email', roles: ['marketing', 'finance', 'it'], sensitive: false },
    crm:    { name: '📊 CRM', roles: ['marketing', 'finance'], sensitive: false },
    fin:    { name: '💰 Finance system', roles: ['finance'], sensitive: true },
    admin:  { name: '👑 Admin console', roles: ['it'], sensitive: true },
  };
  const ROLES = { marketing: '📣 Marketing', finance: '💰 Finance', it: '🛠️ IT admin' };

  const ROUNDS = [
    { html: '<p class="ex-q">Zero trust means…</p>', choices: ['We trust nobody, so nobody can work', 'Every request is checked, no matter where it comes from'], answer: 1,
      why: 'It\'s not about distrusting people. It\'s about not trusting <i>location</i>. Being "on the office network" proves nothing.' },
    { html: '<p class="ex-q">Can you buy zero trust as a single product?</p>', choices: ['Yes, one box does it', 'No, it\'s an approach built from many parts'], answer: 1,
      why: 'Vendors sell pieces (identity, device checks, access proxies, segmentation). Zero trust is how you put them together.' },
    { html: '<p class="ex-q">With zero trust, what becomes the most important thing to protect?</p>', choices: ['The office firewall', 'Identity: accounts, MFA and the identity provider'], answer: 1,
      why: 'When identity decides every access, stealing an identity is the attacker\'s main goal. Strong MFA and a well-guarded identity provider are essential.' },
    { html: '<p class="ex-q">An employee\'s laptop hasn\'t installed updates for 3 months. They try to open the finance system.</p>', choices: ['Allow, they have the right role', 'Deny or limit until the device is healthy'], answer: 1,
      why: 'Device health is a signal too. A right person on a risky device can still be blocked from sensitive apps until it\'s patched.' },
  ];

  const html = `
${EX.hero('Zero trust: there is no "inside"', 'The old way was a castle: a strong wall around the network, and everyone inside is trusted. <b>Zero trust</b> drops the idea of "inside". Every request, from anyone, anywhere, is checked: who are you, is your device healthy, and should you have this?', 6, 'Intermediate')}
${EX.tldr('"Never trust, always verify." Access is decided <b>per request, per app</b>, using identity, device health and context, never just because you\'re on the office network. When (not if) one account gets phished, the attacker gets that person\'s access and nothing more.')}
${EX.cast([
  ['🏰', 'The castle (old way)', 'Hard shell, soft middle. Get past the VPN or the firewall once, and you can wander everywhere.'],
  ['🪪', 'A badge reader on every door', 'Every app checks your badge every time, even if you\'re already "inside".'],
  ['🧠', 'The policy engine', 'Decides each request using identity, device health, location, time and risk.'],
])}

<h2>Same breach, two networks</h2>
<p>Sam in Marketing opens a phishing email and the attacker gets control of Sam's laptop. How far do they get?</p>
<div class="ex-sim ex-zt">
  <div class="ex-seg" data-k="arch"><button type="button" data-v="castle" class="on">🏰 Castle &amp; moat</button><button type="button" data-v="zt">🛡️ Zero trust</button></div>
  <button type="button" class="btn primary ex-zt-run">▶ Run the breach</button>
  <div class="ex-zt-grid">${RES.map(([e, n], i) => `<div class="ex-zt-res" data-i="${i}"><span class="ex-emo">${e}</span><b>${n}</b><small>waiting…</small></div>`).join('')}</div>
  <div class="ex-zt-sum" aria-live="polite"></div>
</div>

<h2>Be the policy engine</h2>
<p>Every request gets checked against the signals. Change them and watch the decision.</p>
<div class="ex-sim ex-pe">
  <div class="ex-sim-row"><span class="ex-sim-lbl">👤 Role</span><div class="ex-seg" data-k="role">${Object.entries(ROLES).map(([k, v], i) => `<button type="button" data-v="${k}" class="${i ? '' : 'on'}">${v}</button>`).join('')}</div></div>
  <div class="ex-sim-row"><span class="ex-sim-lbl">🎯 Wants</span><div class="ex-seg" data-k="app">${Object.entries(APPS).map(([k, v], i) => `<button type="button" data-v="${k}" class="${i ? '' : 'on'}">${v.name}</button>`).join('')}</div></div>
  <div class="ex-sim-row"><span class="ex-sim-lbl">📡 Signals</span><div class="ex-checks-row">
    <label><input type="checkbox" data-s="mfa" checked> Passed MFA</label>
    <label><input type="checkbox" data-s="device" checked> Company device, up to date</label>
    <label><input type="checkbox" data-s="place" checked> Usual country &amp; time</label>
  </div></div>
  <div class="ex-sim-out" aria-live="polite"></div>
</div>

<h2>The building blocks</h2>
${EX.cards([
  ['🪪 Strong identity', 'SSO and phishing-resistant MFA for every user. See ' + EX.link('sso', 'SSO') + ' and ' + EX.link('mfa', 'MFA') + '.'],
  ['💻 Device health', 'Only managed, patched, encrypted devices get into sensitive apps.'],
  ['🔐 Least privilege', 'Each person can reach only what their job needs. See ' + EX.link('leastpriv', 'least privilege') + '.'],
  ['🧱 Microsegmentation', 'Servers can\'t freely talk to each other either. See ' + EX.link('segmentation', 'segmentation') + '.'],
  ['🚪 App access instead of network access', 'ZTNA connects you to one app, not the whole network, unlike an old-style ' + EX.link('vpn', 'VPN') + '.'],
  ['👁️ Watch everything', 'Every decision is logged and fed to the ' + EX.link('siem', 'SIEM') + ', so odd patterns stand out.'],
])}

${EX.game('Quick check')}

${EX.cant('What zero trust can\'t do', [
  ['Happen overnight.', 'It\'s a multi-year journey, usually starting with identity and the most sensitive apps.'],
  ['Fix old apps for free.', 'Legacy systems that can\'t do modern login need proxies or wrappers, or replacing.'],
  ['Stop a valid user going rogue.', 'If someone is allowed to see data, zero trust lets them. Monitoring and DLP cover that.'],
  ['Survive a stolen identity provider.', 'Everything trusts the identity system, so it becomes the crown jewel. Protect it like one.'],
], 'Zero trust isn\'t "trust nobody". It\'s "trust is earned per request, and it expires".')}

${EX.gloss([
  ['Zero trust', 'A security model with no trusted network location. Every access is verified explicitly.'],
  ['ZTNA', 'Zero Trust Network Access. Connects a user to one specific app after checks, instead of to the whole network.'],
  ['Policy engine (PDP)', 'The brain that decides allow, deny or step-up for each request.'],
  ['Enforcement point (PEP)', 'The gate that applies the decision (a proxy, gateway or agent).'],
  ['Device posture', 'How healthy a device is: managed, patched, encrypted, EDR running.'],
  ['BeyondCorp', 'Google\'s influential zero-trust model, built after the 2009 "Operation Aurora" attacks.'],
  ['NIST SP 800-207', 'The US standard document that defines zero-trust architecture.'],
])}`;

  function init(root) {
    const t = EX.timers();
    /* ---- breach replay ---- */
    let arch = 'castle';
    const resEls = root.querySelectorAll('.ex-zt-res'), sum = root.querySelector('.ex-zt-sum');
    function resetRes() { t.clear(); resEls.forEach(el => { el.className = 'ex-zt-res'; el.querySelector('small').textContent = 'waiting…'; }); sum.innerHTML = ''; }
    root.querySelector('.ex-zt .ex-seg').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      arch = b.dataset.v; root.querySelectorAll('.ex-zt .ex-seg button').forEach(x => x.classList.toggle('on', x === b)); resetRes();
    });
    root.querySelector('.ex-zt-run').addEventListener('click', () => {
      resetRes();
      let got = 0;
      RES.forEach(([, , castle, zt, ztWhy], i) => t.later(() => {
        const ok = arch === 'castle' || zt === 'in';
        if (ok) got++;
        resEls[i].classList.add(ok ? 'pwned' : 'safe');
        resEls[i].querySelector('small').textContent = arch === 'castle' ? castle : ztWhy;
        if (i === RES.length - 1) sum.innerHTML = arch === 'castle'
          ? `<div class="ex-verdict bad">🔥 Attacker reached ${got}/${RES.length}, including domain admin and the backups. That's a ransomware-the-whole-company day.</div>`
          : `<div class="ex-verdict ok">🛡️ Attacker reached ${got}/${RES.length}: only what Sam could already see. ${RES.length - got} denied attempts, each one an alert for the security team.</div>`;
      }, 350 * (i + 1)));
    });

    /* ---- policy engine ---- */
    const pick = { role: 'marketing', app: 'email' };
    const out = root.querySelector('.ex-pe .ex-sim-out');
    function decide() {
      const sig = {}; root.querySelectorAll('[data-s]').forEach(c => { sig[c.dataset.s] = c.checked; });
      const app = APPS[pick.app], reasons = [];
      let d = 'allow';
      if (!app.roles.includes(pick.role)) { d = 'deny'; reasons.push(`${ROLES[pick.role]} isn't a role that needs ${app.name}.`); }
      else {
        if (!sig.device) { if (app.sensitive) { d = 'deny'; reasons.push('Sensitive app + unmanaged or out-of-date device = no.'); } else { d = 'limit'; reasons.push('Unhealthy device: browser-only access, no downloads.'); } }
        if (!sig.place && d !== 'deny') { d = 'stepup'; reasons.push('Unusual country or time: ask for MFA again and alert the SOC.'); }
        if (!sig.mfa && d !== 'deny') { d = 'stepup'; reasons.push('No MFA yet this session: prompt for it before continuing.'); }
        if (d === 'allow') reasons.push('Right role, healthy device, MFA done, normal context. Welcome in, <i>for this app only</i>.');
      }
      const V = { allow: ['✅ Allow', 'ok'], limit: ['🟡 Allow, limited', 'warn'], stepup: ['🔐 Step-up: prove it again', 'warn'], deny: ['⛔ Deny', 'bad'] }[d];
      out.innerHTML = `<div class="ex-verdict ${V[1]}">${V[0]}</div><ul class="ex-reasons">${reasons.map(r => `<li>${r}</li>`).join('')}</ul>`;
      root.querySelectorAll('.ex-pe .ex-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === pick[b.parentElement.dataset.k]));
    }
    root.querySelectorAll('.ex-pe .ex-seg').forEach(seg => seg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pick[seg.dataset.k] = b.dataset.v; decide(); } }));
    root.querySelectorAll('[data-s]').forEach(c => c.addEventListener('change', decide));
    decide();

    EX.quiz(root.querySelector('.ex-game'), ROUNDS, {
      rank: (s, n) => s === n ? '🏆 Zero Trust Architect' : s >= 3 ? '🪪 Badge Checker' : '🏰 Still Living in a Castle',
    });
    return t.clear;
  }

  EXPLAINERS.zerotrust = { html, init };
})();
