/* =====================================================================
   explainers/hunting.js: "Threat hunting: looking for what the alarms missed"
   ===================================================================== */
(function () {
  const esc = EX.esc;
  /* Each hunt: a hypothesis, a "stacked" table across the fleet, one row is evil. */
  const HUNTS = [
    { name: '⏰ Scheduled tasks', hyp: 'An attacker who got in last month added a scheduled task so their malware survives reboots (ATT&amp;CK T1053).',
      how: 'Every scheduled task on all <b>1,200</b> laptops, stacked: how many machines have each one? Attackers are rare. Real software is everywhere.',
      cols: ['Task name', 'Machines', 'Runs'], answer: 5,
      rows: [
        ['\\Microsoft\\Windows\\UpdateOrchestrator\\Schedule Scan', 1200, 'usoclient.exe StartScan'],
        ['\\OneDriveStandaloneUpdateTask', 1118, 'OneDriveStandaloneUpdater.exe'],
        ['\\GoogleUpdateTaskMachineCore', 846, 'GoogleUpdate.exe /c'],
        ['\\Adobe Acrobat Update Task', 512, 'AdobeARM.exe'],
        ['\\Dell SupportAssist AutoUpdate', 37, 'SupportAssistAgent.exe /update'],
        ['\\WindowsDefenderCheck', 1, 'powershell.exe -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0A…'],
        ['\\BackupJob-Finance', 2, 'robocopy.exe D:\\Finance \\\\nas01\\finance /MIR'],
      ],
      why: {
        5: 'Found it. On just one machine, named to <i>sound</i> like Microsoft, running hidden, encoded PowerShell. Real Defender doesn\'t work like that.',
        6: 'Rare, but boring: a backup copy for the finance team\'s two PCs, running a normal copy tool. Rare ≠ evil, so you check what it runs.',
        4: 'Only 37 machines, but they\'re all Dell laptops running Dell\'s own updater. Rare because of the hardware, not an attacker.',
        _: 'This one is on hundreds of machines and runs well-known software. Attackers rarely land everywhere at once.' } },
    { name: '📡 Beaconing', hyp: 'Malware on a laptop "phones home" to the attacker\'s server on a timer, waiting for orders (command and control, TA0011).',
      how: 'Outbound connections for one day, grouped by destination. People browse <i>irregularly</i>. Malware checks in like clockwork.',
      cols: ['Destination', 'Machines', 'Rhythm'], answer: 2,
      rows: [
        ['teams.microsoft.com', 940, 'irregular'],
        ['update.av-vendor.example', 1200, 'hourly'],
        ['cdn-img-23.example', 1, 'beacon'],
        ['weather-widget.example', 14, 'irregular2'],
        ['api.payroll-saas.example', 6, 'office'],
      ],
      why: {
        2: 'Found it. One laptop, every 60 seconds, all day and night, to a domain nothing else talks to. That\'s a beacon.',
        1: 'Perfectly regular, but on <i>every</i> machine: the antivirus checking for updates. Regular + everywhere = normal software.',
        4: 'Only six machines, but only in office hours, from the finance team, to the payroll provider. Matches how people work.',
        _: 'Irregular gaps like this are people clicking around. Machines are much more regular.' } },
    { name: '🌳 Odd parents', hyp: 'Someone planted a web shell on a public web server, so they can run commands through it (T1505.003).',
      how: 'Every "parent → child" process pair across the fleet this week. Some parents should never start a command shell.',
      cols: ['Parent → child', 'Machines', 'Example'], answer: 3,
      rows: [
        ['explorer.exe → chrome.exe', 1180, 'User opens a browser'],
        ['services.exe → svchost.exe', 1250, 'Windows starting its services'],
        ['CcmExec.exe → powershell.exe', 1150, 'IT management running inventory scripts'],
        ['w3wp.exe → cmd.exe', 1, 'WEB-02: cmd.exe /c whoami &amp;&amp; ipconfig'],
        ['WINWORD.EXE → splwow64.exe', 300, 'Word sending a document to the printer'],
        ['OUTLOOK.EXE → msedge.exe', 700, 'Clicking a link in an email'],
      ],
      why: {
        3: 'Found it. w3wp.exe is the IIS web server. It serves pages: it should never start a command prompt, let alone run <code>whoami</code>. Classic web shell.',
        2: 'Encoded PowerShell from the IT management agent on nearly every machine. Noisy, but that\'s how SCCM works.',
        _: 'Very common and expected. Hunting is about the rare and the strange.' } },
  ];
  /* Little timing strips: x-positions of 14 connections across a day */
  const RHYTHM = {
    irregular: [3, 6, 7, 18, 21, 22, 23, 40, 52, 55, 61, 64, 78, 81],
    irregular2: [10, 11, 29, 33, 34, 47, 48, 49, 50, 66, 70, 85, 86, 90],
    hourly: Array.from({ length: 14 }, (_, i) => 3 + i * 7),
    beacon: Array.from({ length: 48 }, (_, i) => 1 + i * 2.05),
    office: [33, 34, 36, 38, 41, 44, 46, 49, 52, 55, 58, 61, 64, 66],
  };
  const strip = k => `<svg class="ex-hu-rh" viewBox="0 0 100 10" preserveAspectRatio="none" aria-label="${k === 'beacon' ? 'every 60 seconds' : k === 'hourly' ? 'every hour' : k === 'office' ? 'office hours only' : 'irregular'}">
    <rect x="33" y="0" width="34" height="10" class="day"/>${RHYTHM[k].map(x => `<rect x="${x}" y="1" width=".8" height="8"/>`).join('')}</svg>`;

  const ROUNDS = [
    { html: '<p class="ex-q">How is threat hunting different from responding to alerts?</p>', choices: ['Hunters go looking without waiting for an alert', 'Hunters only work at night'], answer: 0,
      why: 'Alerts catch what you already know to look for. Hunting assumes something got past them and goes searching, starting from a hypothesis.' },
    { html: '<p class="ex-q">A hunt finds nothing. Was it wasted?</p>', choices: ['No: you learned something, and you can turn it into a detection', 'Yes, nothing was found'], answer: 0,
      why: 'A clean hunt still raises confidence, often reveals missing logs, and the query can become an automatic rule.' },
    { html: '<p class="ex-q">"Stacking" (counting how many machines have each value) works because…</p>', choices: ['Attackers are usually on a few machines, real software on many', 'Malware always has a long name'], answer: 0,
      why: 'Long-tail analysis: sort by rarity and look at the bottom. Rare isn\'t always evil, but evil is usually rare.' },
  ];

  const html = `
${EX.hero('Threat hunting: looking for what the alarms missed', 'Alarms only ring for things someone thought to set an alarm for. A <b>threat hunter</b> assumes an attacker is already inside and got past them, then goes looking: forming a hypothesis, digging through data, and spotting what doesn\'t fit.', 6, 'Intermediate')}
${EX.tldr('Hunting is <b>proactive</b>: start from a <b>hypothesis</b> ("an attacker would add a scheduled task"), search the data for evidence, and investigate anything odd. A favourite trick is <b>stacking</b>: count how common each thing is across all machines, because real software is everywhere and attackers usually aren\'t. Every good hunt ends as a new <b>detection rule</b>.')}
${EX.cast([
  ['💡', 'The hypothesis', 'An educated guess about what an attacker would do, often from ' + EX.link('mitre', 'ATT&amp;CK') + '.'],
  ['📊', 'The data', 'EDR telemetry, logs in the SIEM, network flows: the more history, the better.'],
  ['🕵️', 'The hunter', 'Someone curious who knows what "normal" looks like, so the strange stands out.'],
])}

<h2>Go hunting</h2>
<p>Three hunts, three hypotheses. Each table is <b>stacked</b> across the whole company. <b>Click the row you'd investigate.</b></p>
<div class="ex-sim ex-hu">
  <div class="ex-seg" data-hu="tabs">${HUNTS.map((h, i) => `<button type="button" data-h="${i}" class="${i ? '' : 'on'}">${h.name}</button>`).join('')}</div>
  <div class="ex-hu-body"></div>
</div>

<h2>The hunting loop</h2>
${EX.steps([
  ['Hypothesis', 'What would an attacker do here? Threat intel and ' + EX.link('mitre', 'ATT&amp;CK') + ' are full of ideas.'],
  ['Collect', 'Make sure the data exists: process starts, scheduled tasks, network connections…'],
  ['Analyse', 'Stack, sort, filter, graph. Look for rare, new, or out-of-pattern.'],
  ['Investigate', 'Anything odd gets a closer look, and if it\'s real, ' + EX.link('ir', 'incident response') + ' takes over.'],
  ['Automate', 'Turn the hunt into a rule (' + EX.link('detection', 'detection engineering') + ') so next time it\'s an alert.'],
])}

${EX.game('Quick check')}

${EX.cant('What hunting can\'t do', [
  ['Find things in data you don\'t have.', 'No process logs, no process hunt. Hunts often end by finding a logging gap.'],
  ['Replace good detections.', 'Hunting is slow and human. Anything you find twice should become an alert.'],
  ['Work without knowing "normal".', 'You can\'t spot strange if you don\'t know what usual looks like for your company.'],
], 'Alerts catch what you expect. Hunters catch what you didn\'t.')}

${EX.gloss([
  ['Threat hunting', 'Proactively searching for attackers who weren\'t caught by alerts.'],
  ['Hypothesis', 'A testable guess about attacker behaviour that guides a hunt.'],
  ['Stacking / long tail', 'Counting how often each value appears and looking at the rare ones.'],
  ['Beaconing', 'Malware checking in with its server at regular intervals.'],
  ['Web shell', 'A small script on a web server that lets an attacker run commands through it.'],
  ['Telemetry', 'The detailed activity data that tools like ' + EX.link('edr', 'EDR') + ' collect from every device.'],
])}`;

  function init(root) {
    const body = root.querySelector('.ex-hu-body');
    const picked = HUNTS.map(() => null);
    let cur = 0;
    function draw() {
      const h = HUNTS[cur], p = picked[cur];
      body.innerHTML = `<p class="ex-hu-hyp"><b>💡 Hypothesis:</b> ${h.hyp}</p><p class="ex-muted">${h.how}</p>
        <div class="ex-table-wrap"><table class="ex-board ex-hu-t"><thead><tr>${h.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>
        ${[...h.rows.keys()].sort((a, b) => h.rows[b][1] - h.rows[a][1]).map(i => {
          const [v, n, x] = h.rows[i];
          return `<tr data-r="${i}" tabindex="0" class="${p === i ? (i === h.answer ? 'hit' : 'miss') : ''} ${p != null && i === h.answer ? 'evil' : ''}">
            <td><code>${esc(v)}</code></td><td class="ex-hu-n"><span style="--w:${Math.max(2, n / 12.5)}%"></span>${n.toLocaleString()}</td>
            <td>${h.cols[2] === 'Rhythm' ? strip(x) : `<code class="ex-hu-x">${x.includes('&amp;') ? x : esc(x)}</code>`}</td></tr>`;
        }).join('')}</tbody></table></div>
        ${h.cols[2] === 'Rhythm' ? '<p class="ex-muted">Each tick is one connection over 24 hours; the lighter band is office hours.</p>' : ''}
        <div aria-live="polite">${p == null ? '<p class="ex-muted">↑ Click the row you\'d investigate first.</p>'
          : `<div class="ex-verdict ${p === h.answer ? 'ok' : 'warn'}">${p === h.answer ? '🎯 ' : '🤔 Not this one. '}${h.why[p] || h.why._}</div>
             ${p !== h.answer ? '<p class="ex-muted">Try another row.</p>' : cur < HUNTS.length - 1 ? '<button type="button" class="btn primary" data-hu="next">Next hunt →</button>' : '<p class="ex-sim-story">All three hunts done. Each of these queries could now become an automatic detection.</p>'}`}</div>`;
    }
    function pick(tr) { if (!tr) return; picked[cur] = +tr.dataset.r; draw(); }
    body.addEventListener('click', e => {
      if (e.target.closest('[data-hu="next"]')) return tab(cur + 1);
      pick(e.target.closest('tr[data-r]'));
    });
    body.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const tr = e.target.closest('tr[data-r]'); if (tr) { e.preventDefault(); pick(tr); } } });
    function tab(i) { cur = i; root.querySelectorAll('[data-hu="tabs"] button').forEach((b, j) => b.classList.toggle('on', j === i)); draw(); }
    root.querySelector('[data-hu="tabs"]').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) tab(+b.dataset.h); });
    draw();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🐺 Apex Hunter' : '🔦 Torch Bearer' });
  }

  EXPLAINERS.hunting = { html, init };
})();
