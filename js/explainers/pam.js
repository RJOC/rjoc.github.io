/* =====================================================================
   explainers/pam.js: "PAM: the master key lives in a safe"
   ===================================================================== */
(function () {
  const ACTIONS = [
    ['🔄 Restart the web service', 'normal'],
    ['📜 Read the error logs', 'normal'],
    ['💰 Read the payroll table', 'flag', 'Not related to the ticket: flagged for review'],
    ['👑 Create a new admin account', 'flag', 'Persistence trick attackers love: flagged and blocked by policy'],
  ];

  const ROUNDS = [
    { html: '<p class="ex-q">Why do attackers go hunting for admin accounts first?</p>', choices: ['They can turn off defenses, reach everything and deploy ransomware everywhere', 'Admin accounts have nicer wallpapers'], answer: 0,
      why: 'Almost every big ransomware attack involves stealing privileged credentials. With domain admin, an attacker can push ransomware to every machine at once.' },
    { html: '<p class="ex-q">Alex is a sysadmin. Should Alex\'s everyday account (email, web browsing) also be an admin?</p>', choices: ['Yes, it\'s convenient', 'No, use a separate admin account, only when needed'], answer: 1,
      why: 'If the everyday account gets phished, the attacker shouldn\'t get admin rights with it. Keep the two separate.' },
    { html: '<p class="ex-q">What is a "break-glass" account?</p>', choices: ['An emergency admin account, locked away and alarmed, for when everything else fails', 'The account for the office window cleaner'], answer: 0,
      why: 'For example, when the identity provider is down. It\'s kept in a safe (often literally), and any use sets off alarms.' },
  ];

  const html = `
${EX.hero('PAM: the master key lives in a safe', 'Every company has master keys: domain admins, root accounts, database owners. <b>Privileged access management (PAM)</b> locks them in a safe. You sign them out for a reason and a short time, every move is recorded, and the lock is changed when you hand them back.', 5, 'Intermediate')}
${EX.tldr('Admin accounts are what attackers want most. PAM removes <b>standing</b> admin rights (always-on) and replaces them with <b>just-in-time</b> access: requested, approved, time-limited, recorded, with the password rotated afterwards. What isn\'t there can\'t be stolen.')}
${EX.cast([
  ['🔐', 'The vault', 'Holds the admin passwords and keys. People rarely even see them.'],
  ['⏳', 'The sign-out sheet', 'Just-in-time access: who, why, for how long, approved by whom.'],
  ['🎥', 'The CCTV', 'Session recording. Every command typed as an admin is kept for review.'],
])}

<h2>Request admin access</h2>
<p>You're <b>Alex from IT</b>. Ticket <code>INC-4821</code>: the web app is down. You need admin on <code>prod-web-01</code>.</p>
<div class="ex-sim ex-pam">
  <div class="ex-pam-steps">
    <div class="ex-pam-step" data-s="1"><b>1. Request</b><span>Reason: INC-4821 · Duration: 1 hour</span></div>
    <div class="ex-pam-step" data-s="2"><b>2. Approve</b><span>Waiting for a manager…</span></div>
    <div class="ex-pam-step" data-s="3"><b>3. Session</b><span>Not started</span></div>
    <div class="ex-pam-step" data-s="4"><b>4. Revoke &amp; rotate</b><span>—</span></div>
  </div>
  <button type="button" class="btn primary ex-pam-go">🙋 Request admin access</button>
  <div class="ex-pam-live" hidden>
    <div class="ex-pam-bar"><i></i><span class="ex-pam-left">60 min left</span><span class="ex-pam-cred">🔑 Checked-out password: ●●●●●●●●●●●● (you never see it)</span></div>
    <div class="ex-pam-acts">${ACTIONS.map(([n], i) => `<button type="button" class="btn" data-a="${i}">${n}</button>`).join('')}</div>
  </div>
  <pre class="ex-pam-log">🎥 Session recording will appear here.</pre>
</div>

<h2>Standing vs just-in-time</h2>
${EX.vs(
  { h: '😬 Standing access', sub: 'Admin 24/7, "just in case"', items: ['Alex\'s admin rights exist all night, every night', 'Phish Alex once, get admin forever', 'Nobody knows which admin did what', 'Passwords unchanged since 2019'] },
  { h: '😌 Just-in-time (PAM)', sub: 'Admin for an hour, for a reason', items: ['Zero admin rights when not needed', 'Phish Alex: the attacker gets an ordinary account', 'Every session recorded and searchable', 'Password rotated after every use'] },
)}

${EX.game('Quick check')}

${EX.cant('What PAM can\'t do', [
  ['Catch an approved bad actor in real time.', 'If an admin abuses a valid session, recording helps you find out, but someone has to watch the flags.'],
  ['Cover accounts it doesn\'t know about.', 'Forgotten service accounts and old local admins need to be discovered and brought into the vault.'],
  ['Be painless.', 'Engineers hate friction. If PAM is too slow, people find workarounds.'],
], 'The best admin password is one that doesn\'t exist until you need it, and stops existing when you\'re done.')}

${EX.gloss([
  ['Privileged account', 'Any account that can change systems or see everything: admins, root, service accounts.'],
  ['PAM', 'Privileged access management. Vaulting, just-in-time access, session recording and rotation for admin accounts.'],
  ['JIT access', 'Just-in-time. Rights granted only for a specific task and time window.'],
  ['Standing privilege', 'Admin rights that are always on. The thing PAM tries to remove.'],
  ['Session recording', 'A video and keystroke log of what an admin did.'],
  ['Break-glass account', 'An emergency account for when normal access is broken. Locked away and alarmed.'],
  ['Service account', 'A non-human account used by apps. Often over-privileged and forgotten.'],
])}`;

  function init(root) {
    const t = EX.timers();
    const log = root.querySelector('.ex-pam-log'), live = root.querySelector('.ex-pam-live'), go = root.querySelector('.ex-pam-go');
    const step = (n, txt, cls = 'done') => { const s = root.querySelector(`.ex-pam-step[data-s="${n}"]`); s.className = 'ex-pam-step ' + cls; s.querySelector('span').textContent = txt; };
    const stamp = () => new Date().toTimeString().slice(0, 8);
    const write = l => { log.textContent += `\n[${stamp()}] ${l}`; log.scrollTop = log.scrollHeight; };
    let left = 0, active = false;
    function start() {
      t.clear(); active = false;
      go.disabled = true; log.textContent = '🎥 Session recording';
      [1, 2, 3, 4].forEach(n => root.querySelector(`.ex-pam-step[data-s="${n}"]`).className = 'ex-pam-step');
      step(1, 'Reason: INC-4821 · 1 hour · submitted ✓');
      write('alex requested admin on prod-web-01 (INC-4821, 60 min)');
      step(2, 'Waiting for a manager…', 'busy');
      t.later(() => {
        step(2, 'Approved by Morgan (manager) ✓'); write('approved by morgan');
        step(3, 'Live · being recorded', 'busy'); write('vault: password checked out for alex (hidden)');
        live.hidden = false; active = true; left = 60;
        root.querySelectorAll('[data-a]').forEach(b => { b.disabled = false; });
        (function tick() {
          root.querySelector('.ex-pam-bar i').style.width = (left / 60 * 100) + '%';
          root.querySelector('.ex-pam-left').textContent = `${left} min left`;
          if (left <= 0) return end();
          left -= 2; t.later(tick, 250);   // 1 hour ≈ 7.5 seconds
        })();
      }, 1200);
    }
    function end() {
      active = false;
      root.querySelectorAll('[data-a]').forEach(b => { b.disabled = true; });
      step(3, 'Ended (time up)'); write('session expired: admin rights removed');
      step(4, 'Password rotated ✓ · access revoked ✓'); write('vault: password rotated. The old one is now useless.');
      go.disabled = false; go.textContent = '🙋 Request again';
    }
    go.addEventListener('click', start);
    root.querySelector('.ex-pam-acts').addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b || !active) return;
      const [n, kind, note] = ACTIONS[+b.dataset.a];
      write(`${kind === 'flag' ? '🚩 ' : ''}alex: ${n.replace(/^\S+\s/, '')}${note ? `  ← ${note}` : ''}`);
    });
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🔐 Keeper of the Keys' : '🗝️ Key Holder' });
    return t.clear;
  }

  EXPLAINERS.pam = { html, init };
})();
