/* =====================================================================
   explainers/siem.js: "SIEM: the control room"
   ===================================================================== */
(function () {
  /* A few minutes of login logs. t = seconds after 09:00:00 */
  const LOGS = [];
  const add = (t, user, ip, ok, who) => LOGS.push({ t, user, ip, ok, who });
  [[12, 'sam'], [48, 'jordan'], [131, 'alex'], [176, 'morgan'], [305, 'chen'], [352, 'sam'], [420, 'jordan'], [470, 'lee']]
    .forEach(([t, u], i) => add(t, u, '10.0.4.' + (30 + i), true, 'normal'));
  [60, 71, 86].forEach(t => add(t, 'priya', '10.0.4.21', false, 'priya')); add(97, 'priya', '10.0.4.21', true, 'priya');
  [30, 150, 270, 390].forEach(t => add(t, 'svc-backup', '10.0.9.5', false, 'svc'));
  for (let i = 0; i < 12; i++) add(200 + i * 4, 'jsmith', '203.0.113.50', false, 'attacker');
  add(250, 'jsmith', '203.0.113.50', true, 'attacker');
  LOGS.sort((a, b) => a.t - b.t);
  const ts = s => `09:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const WHO = { attacker: '🦹 the attacker (203.0.113.50)', priya: '🙋 Priya (typo\'d her password)', svc: '🤖 svc-backup (expired password, retrying)' };

  function evaluate(n, win, by, needSuccess) {
    const keyOf = l => by === 'ip' ? l.ip : l.user;
    const alerts = new Map();   // key → { who, lines:Set }
    const fails = {};
    LOGS.forEach((l, i) => {
      const k = keyOf(l);
      if (!l.ok) {
        (fails[k] = fails[k] || []).push(i);
        fails[k] = fails[k].filter(j => l.t - LOGS[j].t <= win);
        if (!needSuccess && fails[k].length >= n) { const a = alerts.get(k) || { who: l.who, lines: new Set() }; fails[k].forEach(j => a.lines.add(j)); alerts.set(k, a); }
      } else if (needSuccess) {
        const recent = (fails[k] || []).filter(j => l.t - LOGS[j].t <= win);
        if (recent.length >= n) { const a = alerts.get(k) || { who: l.who, lines: new Set() }; recent.forEach(j => a.lines.add(j)); a.lines.add(i); alerts.set(k, a); }
      }
    });
    return alerts;
  }

  const ROUNDS = [
    { html: '<p class="ex-q">Your SIEM fires 4,000 alerts a day and the team ignores most of them. This is…</p>', choices: ['Alert fatigue: dangerous', 'Great coverage'], answer: 0,
      why: 'When everything is an alert, nothing is. Real attacks get lost in the noise. Tuning rules is a core SOC job.' },
    { html: '<p class="ex-q">Why collect logs from firewalls, EDR, email AND the identity provider in one place?</p>', choices: ['To connect the dots between them (correlation)', 'Storage is cheap'], answer: 0,
      why: 'A phishing click (email) → odd login (identity) → PowerShell (EDR) → data to a strange IP (firewall) only looks like an attack when you see it together.' },
    { html: '<p class="ex-q">An alert that fires on harmless activity is a…</p>', choices: ['False positive', 'False negative'], answer: 0,
      why: 'False positive = alarm, no attack. False negative = attack, no alarm. The second one is worse, but too many of the first hide it.' },
  ];

  const html = `
${EX.hero('SIEM: the control room', 'Every system in a company writes a diary: logins, firewall blocks, emails, alerts. A <b>SIEM (Security Information &amp; Event Management)</b> collects all those diaries into one place and runs <b>detection rules</b> over them, so the security team (the SOC) sees attacks as they happen.', 6, 'Intermediate')}
${EX.tldr('A SIEM is the security team\'s wall of CCTV screens: logs from everywhere, searchable in one place, with rules that raise alerts. The hard part isn\'t collecting logs, it\'s writing rules that catch attackers <b>without</b> drowning the team in false alarms.')}
${EX.cast([
  ['📚', 'The diaries', 'Logs from the identity provider, firewalls, EDR, email, cloud, apps…'],
  ['📺', 'The control room', 'The SIEM: collects, stores and searches everything.'],
  ['🕵️', 'The SOC analysts', 'The people who write the rules, triage alerts and respond.'],
])}

<h2>Write a detection rule</h2>
<p>Below are 8 minutes of login logs. Somewhere in there is a <b>brute-force attack</b>. Tune the rule so you catch the attacker, and <b>only</b> the attacker.</p>
<div class="ex-sim ex-siem">
  <div class="ex-rule">
    <span class="kw">ALERT WHEN</span> <input type="number" class="ex-num-in" data-k="n" min="1" max="20" value="3"> <span class="kw">failed logins from the same</span>
    <select data-k="by"><option value="user">user</option><option value="ip">IP address</option></select>
    <span class="kw">within</span> <input type="number" class="ex-num-in" data-k="win" min="10" max="900" step="10" value="600"> <span class="kw">seconds</span>
    <label><input type="checkbox" data-k="succ"> <span class="kw">…followed by a successful login</span></label>
  </div>
  <div class="ex-siem-res" aria-live="polite"></div>
  <div class="ex-logs"></div>
</div>

<h2>From log to action</h2>
${EX.steps([
  ['Collect', 'Logs flow in from everywhere: identity, EDR, firewall, cloud, email.'],
  ['Normalise', 'Different formats are turned into one shape ("user", "IP", "result"…).'],
  ['Detect', 'Rules and analytics look for attack patterns and correlate across sources.'],
  ['Triage', 'An analyst checks: real attack or false alarm? How bad?'],
  ['Respond', 'Disable the account, isolate the host (' + EX.link('edr', 'EDR') + '), start ' + EX.link('ir', 'incident response') + '.'],
])}

${EX.game('Quick check')}

${EX.cant('What a SIEM can\'t do', [
  ['See logs you never sent it.', 'Missing log sources are blind spots, and attackers love blind spots.'],
  ['Work out of the box.', 'Default rules are noisy. Value comes from tuning for <i>your</i> company.'],
  ['Stay cheap.', 'Many SIEMs charge by data volume. Teams often have to choose what to keep.'],
  ['Respond on its own.', 'That\'s SOAR (automation) or people. A SIEM raises the alarm.'],
], 'Logs nobody reads are just an expensive diary. Rules turn them into a smoke alarm.')}

${EX.gloss([
  ['SIEM', 'Security information &amp; event management. Central log collection, search and detection.'],
  ['SOC', 'Security operations centre: the team (and room) watching for attacks.'],
  ['Detection rule', 'A query that raises an alert when a pattern appears in the logs.'],
  ['Correlation', 'Linking events from different sources into one story.'],
  ['False positive / negative', 'Alarm with no attack / attack with no alarm.'],
  ['Alert fatigue', 'So many alerts that people stop paying attention.'],
  ['SOAR', 'Security orchestration, automation &amp; response: playbooks that act on alerts automatically.'],
])}`;

  function init(root) {
    const logsEl = root.querySelector('.ex-logs'), res = root.querySelector('.ex-siem-res');
    const val = k => root.querySelector(`[data-k="${k}"]`);
    function run() {
      const n = Math.max(1, +val('n').value || 1), win = Math.max(1, +val('win').value || 1), by = val('by').value, succ = val('succ').checked;
      const alerts = evaluate(n, win, by, succ), hitLines = new Set();
      alerts.forEach(a => a.lines.forEach(i => hitLines.add(i)));
      const whos = [...new Set([...alerts.values()].map(a => a.who))];
      const caught = whos.includes('attacker'), fps = whos.filter(w => w !== 'attacker');
      logsEl.innerHTML = LOGS.map((l, i) => `<div class="ex-log ${l.ok ? 'ok' : 'fail'} ${hitLines.has(i) ? 'hit' : ''}"><span>${ts(l.t)}</span><span>${l.ok ? 'LOGIN_OK  ' : 'LOGIN_FAIL'}</span><span>user=${l.user}</span><span>src=${l.ip}</span></div>`).join('');
      res.innerHTML = `<div class="ex-siem-alerts">${alerts.size ? whos.map(w => `<span class="${w === 'attacker' ? 'tp' : 'fp'}">🚨 ${WHO[w] || w}</span>`).join('') : '<span class="none">🔕 No alerts</span>'}</div>
        <div class="ex-verdict ${caught && !fps.length ? 'ok' : caught ? 'warn' : 'bad'}">${
          caught && !fps.length ? '🎯 Nailed it: the attacker is caught with zero false alarms. Ship this rule!'
          : caught ? `Caught the attacker, but ${fps.length} false alarm${fps.length > 1 ? 's' : ''} too. Your analysts will start ignoring this rule.`
          : fps.length ? '😬 Only false alarms, and the attacker slipped through.' : '🙈 Silent. The attacker is in and nobody knows.'}</div>`;
    }
    root.querySelectorAll('.ex-rule [data-k]').forEach(x => x.addEventListener('input', run));
    run();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '📺 SOC Lead' : '☕ Night-shift Analyst' });
  }

  EXPLAINERS.siem = { html, init };
})();
