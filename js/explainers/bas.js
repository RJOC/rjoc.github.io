/* =====================================================================
   explainers/bas.js: "Breach & attack simulation: a fire drill for your defenses"
   ===================================================================== */
(function () {
  /* [simulation, the control that should stop it] */
  const SIMS = [
    ['📧 Email with a malicious attachment', 'Email gateway'],
    ['🌐 Download from a known-bad website', 'Web gateway'],
    ['🔒 Ransomware-style file encryption', 'EDR'],
    ['🔑 Dump passwords from memory (LSASS)', 'EDR'],
    ['📤 Upload a fake customer list to a personal cloud drive', 'DLP'],
    ['📡 Malware beacon over HTTPS', 'Web gateway + SIEM'],
    ['🚪 Remote desktop (RDP) from the internet', 'Firewall'],
    ['🔀 Spread to another PC over SMB', 'Segmentation'],
  ];
  /* B = blocked, D = detected, M = missed. One string per week, one letter per simulation. */
  const WEEKS = [
    { r: 'BBBBMDBD', log: ['Initial setup: simulation agents installed on 20 test machines'] },
    { r: 'BBBBBDBD', log: ['DLP policy for personal cloud storage switched on'] },
    { r: 'BBMMBDMD', log: ['100 new laptops rolled out from a fresh image', 'Firewall rule added so a supplier can reach their kiosk PC by RDP', 'Email gateway licence renewed'] },
    { r: 'BBBBBDBD', log: ['EDR agent added to the laptop image and pushed to the 100 new laptops', 'Supplier RDP rule restricted to the supplier\'s own IP address'] },
  ];
  const ST = { B: ['🛡️ Blocked', 'ok'], D: ['🚨 Detected', 'warn'], M: ['🙈 Missed', 'bad'] };

  const DIAG = [
    { html: '<p class="ex-q">Week 3: the two <b>EDR</b> simulations suddenly went from Blocked to Missed. Which change caused it?</p>',
      choices: ['The new laptop image', 'The supplier firewall rule', 'The email licence renewal'], answer: 0,
      why: 'The fresh image didn\'t include the EDR agent, so 100 laptops had no EDR at all. Nobody noticed until the simulation ran on one.' },
    { html: '<p class="ex-q">Week 3: <b>RDP from the internet</b> now gets through. Why?</p>',
      choices: ['The email licence renewal', 'The supplier rule allowed RDP from <i>anywhere</i>, not just the supplier', 'The new laptops'], answer: 1,
      why: 'A classic: a "temporary" rule written as "any source" instead of the supplier\'s IP. BAS caught it in a week, rather than an attacker finding it first.' },
  ];
  const ROUNDS = [
    { html: '<p class="ex-q">What does BAS do that a yearly penetration test doesn\'t?</p>', choices: ['Re-tests your controls automatically, every day or week', 'Finds brand-new zero-days'], answer: 0,
      why: 'A pentest is a deep snapshot once a year. BAS is a shallow but constant check that what worked last week still works today.' },
    { html: '<p class="ex-q">Is it safe to run attack simulations in production?</p>', choices: ['Yes, they use harmless imitations of real techniques', 'No, they release real malware'], answer: 0,
      why: 'BAS tools use benign samples and safe versions of attacker behaviour: enough to trigger your defenses, never enough to do damage.' },
    { html: '<p class="ex-q">A simulation shows "Detected" but not "Blocked". Is that a failure?</p>', choices: ['Not necessarily: some things are better detected than blocked', 'Yes, everything must be blocked'], answer: 0,
      why: 'Blocking everything breaks the business. For many techniques an alert someone acts on is the right control. The question is: did anyone see the alert?' },
  ];

  const html = `
${EX.hero('Breach &amp; attack simulation: a fire drill for your defenses', 'You bought the firewall, the ' + EX.link('edr', 'EDR') + ' and the email filter. But are they still working <i>today</i>? Settings change, new laptops arrive, someone adds a "temporary" rule. <b>Breach and attack simulation (BAS)</b> safely runs mini-attacks on a schedule and tells you which defenses still catch them.', 5, 'Intermediate')}
${EX.tldr('BAS tools run <b>safe, automated imitations</b> of real attack techniques (mapped to ' + EX.link('mitre', 'ATT&amp;CK') + ') against your real defenses, daily or weekly, and report what was <b>blocked, detected or missed</b>. Their superpower is spotting <b>drift</b>: the quiet moment a control stops working.')}
${EX.cast([
  ['🤖', 'The simulator', 'Small agents on test machines that run harmless versions of attacker moves.'],
  ['🛡️', 'Your controls', 'Firewall, EDR, email and web gateways, DLP, segmentation…'],
  ['📈', 'The scorecard', 'Week by week: what still works, and what quietly broke.'],
])}

<h2>Four weeks of simulations</h2>
<p>Step through the weeks. Watch the scorecard, read the change log, and work out what broke.</p>
<div class="ex-sim ex-ba">
  <div class="ex-seg" data-ba="weeks">${WEEKS.map((w, i) => `<button type="button" data-w="${i}" class="${i ? '' : 'on'}">Week ${i + 1}</button>`).join('')}</div>
  <div class="ex-ba-body"></div>
</div>
<h3>Diagnose week 3</h3>
<div class="ex-game ex-ba-diag" aria-live="polite"></div>

<h2>Where BAS fits</h2>
${EX.cards([
  ['🔍 Vulnerability scan', 'Weekly. "Which software is out of date?" (' + EX.link('patching', 'patching') + ')'],
  ['🧑‍💻 Penetration test', 'Once or twice a year. "Can a skilled human break in?" Deep, creative, expensive.'],
  ['🔴 Red team', 'Occasionally. "Would we notice and respond to a real attack?"'],
  ['🟣 Purple team', 'Every few months. "Let\'s find and fix detection gaps together." (' + EX.link('purpleteam', 'more') + ')'],
  ['🤖 BAS', 'Daily or weekly. "Do the defenses we have still work today?"'],
])}

${EX.game('Quick check')}

${EX.cant('What BAS can\'t do', [
  ['Think like a human attacker.', 'It runs a library of known techniques. Creative attack paths still need people.'],
  ['Fix anything.', 'It tells you a control broke. Someone still has to fix it, and re-run the test.'],
  ['Test what it can\'t reach.', 'Machines without an agent, and systems it isn\'t allowed to touch, are blind spots.'],
], 'Buying a defense is a one-time event. Knowing it still works is a weekly habit.')}

${EX.gloss([
  ['BAS', 'Breach and attack simulation: automated, safe, repeatable attack tests.'],
  ['Control validation', 'Proving a security control works, rather than assuming it does.'],
  ['Drift', 'A control slowly or suddenly becoming less effective after changes.'],
  ['CTEM', 'Continuous threat exposure management: a wider programme of always finding, testing and fixing exposures.'],
  ['Atomic Red Team', 'A free library of small attack tests, mapped to ATT&amp;CK, often used for DIY BAS.'],
])}`;

  function init(root) {
    const body = root.querySelector('.ex-ba-body');
    function week(i) {
      root.querySelectorAll('[data-ba="weeks"] button').forEach((b, j) => b.classList.toggle('on', j === i));
      const w = WEEKS[i], prev = WEEKS[i - 1];
      const count = k => [...w.r].filter(x => x === k).length;
      body.innerHTML = `<div class="ex-ba-sum"><span class="ex-st ok">🛡️ ${count('B')} blocked</span><span class="ex-st warn">🚨 ${count('D')} detected</span><span class="ex-st bad">🙈 ${count('M')} missed</span></div>
        <div class="ex-table-wrap"><table class="ex-board ex-ba-t"><thead><tr><th>Simulation</th><th>Should be stopped by</th><th>Result</th></tr></thead><tbody>
        ${SIMS.map(([s, c], j) => {
          const now = w.r[j], was = prev && prev.r[j], change = was && was !== now;
          const worse = change && 'BDM'.indexOf(now) > 'BDM'.indexOf(was);
          return `<tr class="${change ? (worse ? 'worse' : 'better') : ''}"><th>${s}</th><td>${c}</td><td><span class="ex-st ${ST[now][1]}">${ST[now][0]}</span>${change ? ` <span class="ex-ba-chg">${worse ? '▼ was' : '▲ was'} ${ST[was][0].split(' ')[1]}</span>` : ''}</td></tr>`;
        }).join('')}</tbody></table></div>
        <div class="ex-ba-log"><b>📝 Change log this week</b><ul>${w.log.map(l => `<li>${l}</li>`).join('')}</ul></div>
        ${i === 2 ? '<div class="ex-verdict bad">⚠️ Three controls regressed this week. Diagnose them below.</div>' : i === 3 ? '<div class="ex-verdict ok">✅ Back to green, and the re-run proves the fixes worked.</div>' : ''}`;
    }
    root.querySelector('[data-ba="weeks"]').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) week(+b.dataset.w); });
    week(0);
    EX.quiz(root.querySelector('.ex-ba-diag'), DIAG, { label: 'Clue', rank: (s, n) => s === n ? '🔎 Drift Detective' : '🧐 Keep Digging' });
    EX.quiz(root.querySelector('.ex-game:not(.ex-ba-diag)'), ROUNDS, { rank: (s, n) => s === n ? '🚒 Fire Marshal' : '🔥 Drill Participant' });
  }

  EXPLAINERS.bas = { html, init };
})();
