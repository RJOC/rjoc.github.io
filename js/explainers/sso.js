/* =====================================================================
   explainers/sso.js: "SSO: one wristband for every ride"
   ===================================================================== */
(function () {
  const APPS = [['📧', 'Mail'], ['💬', 'Chat'], ['📊', 'CRM'], ['👥', 'HR'], ['🧑‍💻', 'Code'], ['💸', 'Expenses']];

  const ROUNDS = [
    { html: '<p class="ex-q">With SSO, an attacker who steals Sam\'s identity provider login gets…</p>', choices: ['Just one app', 'Every app Sam can use'], answer: 1,
      why: 'That\'s the trade-off: one front door means one key to everything. That\'s why SSO always comes with strong ' + EX.link('mfa', 'MFA') + ' (ideally passkeys).' },
    { html: '<p class="ex-q">Someone leaves the company. With SSO and automatic provisioning, how many accounts must IT remember to delete?</p>', choices: ['One (in the identity provider)', 'One per app'], answer: 0,
      why: 'Disable them in the identity provider and every connected app locks. SCIM can delete the app accounts automatically too.' },
    { html: '<p class="ex-q">Does the CRM ever see Sam\'s password with SSO?</p>', choices: ['Yes, it checks it', 'No, it gets a signed "this is Sam" token'], answer: 1,
      why: 'Only the identity provider sees the password. Apps receive a signed token (SAML or OpenID Connect) and trust the signature.' },
  ];

  const html = `
${EX.hero('SSO: one wristband for every ride', 'At a festival you show your ticket once, get a wristband, and then just flash it at every ride. <b>Single sign-on (SSO)</b> works the same way: log in once to an <b>identity provider</b>, and every work app lets you in on its say-so.', 5)}
${EX.tldr('SSO means one strong login (with MFA) instead of 40 weak passwords, and one place to switch someone off when they leave. The catch: the identity provider becomes the <b>crown jewel</b>. Whoever controls it controls access to everything.')}
${EX.cast([
  ['🎟️', 'The ticket office', 'The identity provider (IdP), such as Entra ID, Okta or Google. The only place you type your password.'],
  ['🎫', 'The wristband', 'A signed token that says "this is Sam, checked at 09:02, with MFA".'],
  ['🎢', 'The rides', 'Every app (mail, chat, CRM, HR…). They trust the wristband instead of checking passwords themselves.'],
])}

<h2>Try it</h2>
<div class="ex-sim ex-sso">
  <div class="ex-sso-top"><div class="ex-sso-who">👤 <b>Sam</b> · <span class="ex-sso-state">not signed in</span></div>
    <button type="button" class="btn primary ex-sso-login">🔐 Sign in to the identity provider (password + MFA)</button></div>
  <div class="ex-sso-apps">${APPS.map(([e, n], i) => `<button type="button" class="ex-sso-app" data-i="${i}"><span class="ex-emo">${e}</span>${n}<small>locked</small></button>`).join('')}</div>
  <pre class="ex-sso-log">Click an app…</pre>
</div>

<h2>The leaver test</h2>
<p>Sam has left the company on bad terms. How quickly is every account shut off?</p>
<div class="ex-sim ex-leave">
  <div class="ex-seg" data-k="mode"><button type="button" data-v="sso" class="on">🎟️ With SSO</button><button type="button" data-v="nosso">🔑 Without SSO</button></div>
  <button type="button" class="btn ex-leave-go">🚪 Offboard Sam</button>
  <div class="ex-leave-out" aria-live="polite"></div>
</div>

<h2>The joiner-mover-leaver cycle</h2>
${EX.steps([
  ['Joiner', 'HR adds Sam, and the identity provider creates their accounts in every app automatically (SCIM).'],
  ['Mover', 'Sam moves from Sales to Finance. Access changes with the role, and the old access is removed.'],
  ['Leaver', 'One switch in the identity provider ends every session and account.'],
])}

${EX.game('Quick check')}

${EX.cant('What SSO can\'t do', [
  ['Survive a hacked identity provider.', 'It\'s the master key. Protect admin accounts with ' + EX.link('pam', 'PAM') + ' and phishing-resistant MFA.'],
  ['See apps nobody connected.', 'Shadow IT apps with their own logins sit outside SSO and get forgotten.'],
  ['Stop stolen tokens.', 'Malware that steals the "wristband" (session cookie) can reuse it until it expires.'],
  ['Make one outage painless.', 'If the identity provider is down, nobody can log in to anything. Plan for it.'],
], 'SSO turns 40 weak doors into one very strong one. Make sure it really is very strong.')}

${EX.gloss([
  ['SSO', 'Single sign-on. Log in once, use many apps.'],
  ['IdP', 'Identity provider. The system that holds accounts and does the login.'],
  ['SAML', 'An older XML-based standard for passing the "this is Sam" token to apps.'],
  ['OpenID Connect (OIDC)', 'The modern, JSON-based login standard built on OAuth 2.0.'],
  ['SCIM', 'Standard for automatically creating and deleting user accounts in apps.'],
  ['Orphaned account', 'An account that still works after its owner has left.'],
])}`;

  function init(root) {
    const t = EX.timers();
    let signedIn = false;
    const log = root.querySelector('.ex-sso-log'), state = root.querySelector('.ex-sso-state');
    root.querySelector('.ex-sso-login').addEventListener('click', e => {
      signedIn = true; state.innerHTML = '<b class="ex-ok">signed in ✓ (MFA at ' + new Date().toTimeString().slice(0, 5) + ')</b>';
      e.target.disabled = true; e.target.textContent = '🎫 Wristband issued';
      log.textContent = 'login.company.example: password ✓  MFA ✓  → session started.\nNow click any app.';
    });
    root.querySelector('.ex-sso-apps').addEventListener('click', e => {
      const b = e.target.closest('.ex-sso-app'); if (!b) return;
      const n = APPS[+b.dataset.i][1];
      if (!signedIn) { log.textContent = `${n}: "Who are you?" → redirected to login.company.example\nlogin.company.example: please sign in first. ☝️`; return; }
      t.clear();
      const lines = [`${n}: "Who are you?" → redirect to login.company.example`, 'login.company.example: Sam already has a wristband ✓ (no password asked)',
        `login.company.example → ${n}: signed token { user: "sam", mfa: true, expires: "+1h" }`, `${n}: signature valid ✓, welcome Sam! 🎉`];
      log.textContent = '';
      lines.forEach((l, i) => t.later(() => { log.textContent += (i ? '\n' : '') + l; if (i === lines.length - 1) { b.classList.add('open'); b.querySelector('small').textContent = 'open'; } }, 280 * i));
    });

    let mode = 'sso';
    const out = root.querySelector('.ex-leave-out');
    root.querySelector('.ex-leave .ex-seg').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      mode = b.dataset.v; root.querySelectorAll('.ex-leave .ex-seg button').forEach(x => x.classList.toggle('on', x === b)); out.innerHTML = '';
    });
    root.querySelector('.ex-leave-go').addEventListener('click', () => {
      t.clear();
      const forgot = new Set(['Code', 'Expenses']);
      out.innerHTML = `<div class="ex-leave-apps">${APPS.map(([e, n]) => `<span data-a="${n}">${e} ${n}<small>active</small></span>`).join('')}</div><div class="ex-leave-v"></div>`;
      APPS.forEach(([, n], i) => t.later(() => {
        const el = out.querySelector(`[data-a="${n}"]`), off = mode === 'sso' || !forgot.has(n);
        el.classList.add(off ? 'off' : 'left'); el.querySelector('small').textContent = off ? 'disabled' : 'still active!';
        if (i === APPS.length - 1) out.querySelector('.ex-leave-v').innerHTML = mode === 'sso'
          ? '<div class="ex-verdict ok">✅ One click in the identity provider: all 6 apps locked in seconds.</div>'
          : '<div class="ex-verdict bad">🚨 IT worked through a checklist of 6 separate systems and missed 2. Sam can still push code and file expenses. These are <b>orphaned accounts</b>.</div>';
      }, mode === 'sso' ? 120 : 500 * (i + 1)));
    });

    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🎟️ Festival Director' : '🎫 Wristband Wearer' });
    return t.clear;
  }

  EXPLAINERS.sso = { html, init };
})();
