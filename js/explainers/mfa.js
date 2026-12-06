/* =====================================================================
   explainers/mfa.js: "MFA & passkeys: why one key isn't enough"
   ===================================================================== */
(function () {
  const esc = EX.esc;

  /* Defenses × attacks scoreboard: [result, story]. result: in | blocked | maybe */
  const DEF = [
    { id: 'pw',      icon: '🔑', name: 'Password only' },
    { id: 'sms',     icon: '💬', name: 'SMS code' },
    { id: 'totp',    icon: '🔢', name: 'Authenticator app' },
    { id: 'push',    icon: '📲', name: 'Push "Approve?"' },
    { id: 'passkey', icon: '🗝️', name: 'Passkey / security key' },
  ];
  const ATK = [
    { id: 'leak',    icon: '📦', name: 'Leaked password',  desc: 'Your password leaked in some other site\'s data breach, and you reused it here.' },
    { id: 'sim',     icon: '📞', name: 'SIM swap',         desc: 'The attacker talks your phone carrier into moving your number onto their SIM card.' },
    { id: 'phish',   icon: '🎣', name: 'Fake login page',  desc: 'A perfect copy of the login page that passes everything you type to the real site, live.' },
    { id: 'fatigue', icon: '🔔', name: 'Push spam',        desc: 'The attacker has your password and fires off 40 "Approve sign-in?" prompts at 2 am.' },
  ];
  const R = {
    pw: {
      leak: ['in', 'No second step. The attacker types the leaked password and walks straight in.'],
      sim: ['in', 'They didn\'t even need your phone number. The password alone opened the door.'],
      phish: ['in', 'You typed your password into the fake page. That\'s all it took.'],
      fatigue: ['in', 'There\'s no prompt to spam. With just the password, they\'re already in.'],
    },
    sms: {
      leak: ['blocked', 'The site texts a code to your phone. The attacker has your password but not your phone. Blocked!'],
      sim: ['in', 'Your number now rings on the attacker\'s SIM, so the text with the code goes straight to them.'],
      phish: ['in', 'The fake page asks for the SMS code too. You type it, and it\'s relayed to the real site within seconds.'],
      fatigue: ['blocked', 'Texts don\'t have an "Approve" button, so there\'s nothing to trick you into tapping.'],
    },
    totp: {
      leak: ['blocked', 'The 6-digit code comes from an app on your phone. A password from a breach isn\'t enough.'],
      sim: ['blocked', 'The codes are made by the app itself, not sent to your number. Stealing the number gets them nothing.'],
      phish: ['in', 'You type the current code into the fake page. It\'s valid for about 30 seconds, which is plenty of time to relay it.'],
      fatigue: ['blocked', 'The app never sends prompts, so there\'s nothing to spam.'],
    },
    push: {
      leak: ['blocked', 'An unexpected "Approve sign-in?" pops up on your phone. You tap Deny.'],
      sim: ['blocked', 'The prompt goes to the app on your actual phone, not to your phone number.'],
      phish: ['in', 'You think you\'re logging in, so the prompt seems expected and you tap Approve. The attacker\'s session gets in.'],
      fatigue: ['maybe', 'Prompt #37 at 2 am… lots of people tap Approve just to make it stop. "Number matching" (typing the number shown on screen) kills this trick.'],
    },
    passkey: {
      leak: ['blocked', 'There is no password to leak. Nothing in a breach dump helps the attacker.'],
      sim: ['blocked', 'Passkeys have nothing to do with your phone number.'],
      phish: ['blocked', 'Your device checks the real web address. The fake site isn\'t bank.example, so the passkey simply refuses to answer.'],
      fatigue: ['blocked', 'Logging in needs your fingerprint, face or PIN on your own device, for the real site. There\'s no button to spam.'],
    },
  };
  const MARK = { in: '❌', blocked: '✅', maybe: '⚠️' };
  const VERDICT = { in: '🔓 Attacker is in', blocked: '🔒 Attacker blocked', maybe: '⚠️ Depends on you' };

  /* "Which site is asking?" The passkey was made for bank.example. */
  const RP = 'bank.example';
  const SITES = [
    ['bank.example', 'The real site'],
    ['login.bank.example', 'A real subdomain'],
    ['bank-example.com', 'Dash instead of a dot'],
    ['bank.example.verify-login.io', 'Real name at the front'],
    ['bаnk.example', 'Spot the difference?'],   // Cyrillic "а"
    ['banc.example', 'One letter off'],
  ];

  const ROUNDS = [
    { html: '<p class="ex-q">📲 It\'s 3 am. Your phone buzzes: <b>"Approve sign-in from Lagos?"</b> You\'re in bed. What do you do?</p>',
      choices: ['Tap Approve', 'Tap Deny, then change my password'], answer: 1,
      why: 'If you didn\'t start the login, someone else did, which means they already have your password. Deny it and change the password.' },
    { html: '<p class="ex-q">☎️ "Hi, it\'s IT support. We\'re fixing your account. Can you read me the 6-digit code we just texted you?"</p>',
      choices: ['Read it out, they\'re IT', 'Hang up'], answer: 1,
      why: 'Real IT never needs your code. Whoever asks for it is trying to log in as you right now.' },
    { html: '<p class="ex-q">🔐 Which is stronger?</p>',
      choices: ['Codes by text message', 'An authenticator app'], answer: 1,
      why: 'Both beat a password alone, but texts can be stolen with a SIM swap. App codes never leave your phone.' },
    { html: '<p class="ex-q">🧠 Is <b>password + "What was your first pet\'s name?"</b> multi-factor authentication?</p>',
      choices: ['Yes, that\'s two things', 'No'], answer: 1,
      why: 'Both are "something you know", and pet names are often on social media. MFA needs two <i>different kinds</i> of proof.' },
    { html: '<p class="ex-q">🎣 A link takes you to <b>micros0ft-login.example</b>, which looks exactly like the real login page. Which one protects you even if you don\'t notice?</p>',
      choices: ['Authenticator app code', 'A passkey'], answer: 1,
      why: 'You\'d happily type an app code into the fake page. A passkey checks the web address itself and won\'t work on a lookalike.' },
    { html: '<p class="ex-q">📱 You drop your phone in a lake. It had your authenticator app. What saves you?</p>',
      choices: ['The backup codes I saved when I set it up', 'Nothing, I\'m locked out forever'], answer: 0,
      why: 'Always save the backup / recovery codes (in a password manager or on paper), or register two devices or keys.' },
  ];

  const html = `
<header class="ex-hero">
  <div class="ex-kicker">cyber-explained / 02</div>
  <h1>MFA &amp; passkeys: why one key isn't enough</h1>
  <p class="ex-lead">Passwords leak all the time. <b>Multi-factor authentication (MFA)</b> asks for a second proof that it's really you,
  and <b>passkeys</b> go one better: they replace the password entirely and are almost impossible to phish.</p>
  <div class="ex-pills"><span>Beginner</span><span>~5 min</span><span>Interactive</span></div>
</header>

<div class="ex-tldr"><b>TL;DR</b> Turn on MFA everywhere. Any MFA beats none, but they aren't all equal:
text codes &lt; authenticator apps &lt; push with number matching &lt; <b>passkeys &amp; security keys</b>, which can't be typed into a fake website.</div>

<h2>The three kinds of proof</h2>
<div class="ex-cast">
  <div><span class="ex-emo">🧠</span><b>Something you know</b><p>A password, a PIN, the answer to a security question.</p></div>
  <div><span class="ex-emo">📱</span><b>Something you have</b><p>Your phone, an authenticator app, a USB security key.</p></div>
  <div><span class="ex-emo">👆</span><b>Something you are</b><p>Your fingerprint or your face.</p></div>
</div>
<p><b>Multi</b>-factor means at least two <i>different kinds</i>. A password plus a second password is still just one kind:
a thief who can steal one can usually steal the other.</p>

<h2>Break in (you're the attacker)</h2>
<p>Pick the victim's protection, then pick your attack. Does it work?</p>
<div class="ex-sim">
  <div class="ex-sim-row"><span class="ex-sim-lbl">🛡️ Their protection</span><div class="ex-seg" data-k="def">
    ${DEF.map((d, i) => `<button type="button" data-v="${d.id}" class="${i === 1 ? 'on' : ''}">${d.icon} ${d.name}</button>`).join('')}</div></div>
  <div class="ex-sim-row"><span class="ex-sim-lbl">🦹 Your attack</span><div class="ex-seg red" data-k="atk">
    ${ATK.map((a, i) => `<button type="button" data-v="${a.id}" class="${i === 1 ? 'on' : ''}">${a.icon} ${a.name}</button>`).join('')}</div></div>
  <div class="ex-sim-out" aria-live="polite"></div>
</div>

<h3 class="ex-h3">The full scoreboard</h3>
<div class="ex-table-wrap"><table class="ex-board">
  <thead><tr><th></th>${ATK.map(a => `<th>${a.icon}<br>${a.name}</th>`).join('')}</tr></thead>
  <tbody>${DEF.map(d => `<tr><th>${d.icon} ${d.name}</th>${ATK.map(a => `<td><button type="button" data-d="${d.id}" data-a="${a.id}" class="r-${R[d.id][a.id][0]}" title="${esc(d.name)} vs ${esc(a.name)}">${MARK[R[d.id][a.id][0]]}</button></td>`).join('')}</tr>`).join('')}</tbody>
</table></div>
<p class="ex-muted">✅ attacker blocked · ❌ attacker gets in · ⚠️ depends on the human. Click any square.</p>

<h2>How a passkey works (no maths, promise)</h2>
<ol class="ex-steps">
  <li><b>Sign up</b><p>Your device makes a matching pair of keys. The <i>private</i> key never leaves your device. The website only keeps the <i>public</i> one.</p></li>
  <li><b>Challenge</b><p>When you log in, the site sends a random puzzle that only your private key can sign.</p></li>
  <li><b>Unlock</b><p>You prove it's you to your <i>own device</i> with a fingerprint, face or PIN. That never goes to the website.</p></li>
  <li><b>Sign &amp; check</b><p>Your device signs the puzzle and the site checks it with your public key. You're in, and no secret ever crossed the internet.</p></li>
</ol>
<p>The site only stores a public key, so a breach of the website leaks nothing useful. And there's no password for you to type into the wrong place.</p>

<h2>Which website is asking?</h2>
<p>Here's the real superpower. You created a passkey for <code>${RP}</code>. Each site below asks your device to log in.
Your eyes can be fooled. Your passkey can't.</p>
<div class="ex-rp">
  <div class="ex-rp-sites">${SITES.map(([s, l], i) => `<button type="button" data-i="${i}"><code>${esc(s)}</code><small>${esc(l)}</small></button>`).join('')}</div>
  <div class="ex-rp-out" aria-live="polite"><p class="ex-muted">← Pick a website</p></div>
</div>

<h2>Help desk drill</h2>
<p>Real situations. What would you do?</p>
<div class="ex-game" aria-live="polite"></div>

<h2>What MFA can't save you from</h2>
<ul class="ex-cant">
  <li><b>Stolen sessions.</b> After you log in, the site gives your browser a cookie that says "already checked". Malware that steals that cookie skips MFA entirely.</li>
  <li><b>Weak account recovery.</b> If "forgot password" just texts a link, your account is only as strong as your phone number.</li>
  <li><b>Talking to the help desk.</b> Attackers phone support pretending to be you and ask them to reset your MFA. Companies need a strong identity check for this.</li>
  <li><b>Malware on your device.</b> If your computer is compromised, the attacker can act as you after you log in.</li>
</ul>
<blockquote>Any MFA blocks the vast majority of account takeovers. Passkeys are the best of the bunch: use them wherever a site offers them.</blockquote>

<h2>Cheat sheet</h2>
<dl class="ex-gloss">
  <dt>MFA / 2FA</dt><dd>Logging in with two or more different kinds of proof. 2FA is exactly two.</dd>
  <dt>TOTP</dt><dd>The 6-digit code from an authenticator app that changes every 30 seconds.</dd>
  <dt>Passkey</dt><dd>A login made of a key pair that's stored on your device (or synced by your password manager) and unlocked with your fingerprint, face or PIN.</dd>
  <dt>Security key</dt><dd>A small USB or NFC device that holds passkeys. It's the most phishing-resistant option.</dd>
  <dt>FIDO2 / WebAuthn</dt><dd>The open standards behind passkeys and security keys.</dd>
  <dt>SIM swap</dt><dd>Hijacking someone's phone number by tricking their carrier.</dd>
  <dt>MFA fatigue</dt><dd>Spamming push prompts until the victim approves one.</dd>
  <dt>AiTM phishing</dt><dd>"Adversary in the middle": a fake site that relays your login, and your code, to the real one in real time.</dd>
</dl>`;

  function init(root) {
    /* ---- simulator ---- */
    const out = root.querySelector('.ex-sim-out');
    const pick = { def: 'sms', atk: 'sim' };
    function render() {
      const d = DEF.find(x => x.id === pick.def), a = ATK.find(x => x.id === pick.atk), [res, story] = R[pick.def][pick.atk];
      out.innerHTML = `<div class="ex-verdict ${res === 'in' ? 'bad' : res === 'maybe' ? 'warn' : 'ok'}">${VERDICT[res]}</div>
        <p class="ex-sim-story"><b>${a.icon} ${a.name}:</b> ${a.desc}</p>
        <p class="ex-sim-story"><b>${d.icon} ${d.name}:</b> ${story}</p>`;
      root.querySelectorAll('.ex-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === pick[b.parentElement.dataset.k]));
      root.querySelectorAll('.ex-board button').forEach(b => b.classList.toggle('sel', b.dataset.d === pick.def && b.dataset.a === pick.atk));
    }
    root.querySelectorAll('.ex-seg').forEach(seg => seg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      pick[seg.dataset.k] = b.dataset.v; render();
    }));
    root.querySelector('.ex-board').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      pick.def = b.dataset.d; pick.atk = b.dataset.a; render();
      root.querySelector('.ex-sim').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    render();

    /* ---- which site is asking ---- */
    const rpOut = root.querySelector('.ex-rp-out');
    root.querySelector('.ex-rp-sites').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      root.querySelectorAll('.ex-rp-sites button').forEach(x => x.classList.toggle('on', x === b));
      const [site] = SITES[+b.dataset.i];
      const ok = site === RP || site.endsWith('.' + RP);
      const lookalike = /[^\x00-\x7f]/.test(site);
      rpOut.innerHTML = `
        <div class="ex-rp-line"><span>👀 Your eyes</span><b>${ok || lookalike || site.startsWith(RP) ? 'Looks like my bank!' : 'Hmm, close enough?'}</b></div>
        <div class="ex-rp-line"><span>🗝️ Your passkey</span><b class="${ok ? 'ok' : 'bad'}">${ok ? '✅ Signs you in' : '🙅 "I don\'t have a key for this site"'}</b></div>
        <p class="ex-muted">${ok
          ? `This really is <code>${RP}</code>${site !== RP ? ' (a subdomain of it)' : ''}, so the passkey works.`
          : lookalike
            ? 'That "а" is a Cyrillic letter that looks identical to the Latin "a". To a computer it\'s a completely different website.'
            : `It contains the right words, but the real domain is <code>${esc(site.split('.').slice(-2).join('.'))}</code>. Your browser tells the passkey the true address, so it stays silent.`}</p>`;
    });

    /* ---- quiz ---- */
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, {
      label: 'Situation',
      rank: (s, n) => s === n ? '🏆 Unphishable' : s >= 4 ? '🛡️ Hard Target' : s >= 2 ? '🙂 Getting There' : '🎣 Hooked',
      outro: 'Most account takeovers start with a stolen or reused password. A second factor stops most of them cold.',
    });
  }

  EXPLAINERS.mfa = { html, init };
})();
