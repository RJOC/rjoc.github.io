/* =====================================================================
   explainers/mitre.js: "MITRE ATT&CK: the attacker's recipe book"
   A trimmed-down Enterprise matrix (real tactic and technique IDs).
   ===================================================================== */
(function () {
  const TACTICS = [
    ['TA0001', 'Initial Access', [['T1566', 'Phishing'], ['T1190', 'Exploit Public-Facing Application'], ['T1078', 'Valid Accounts']]],
    ['TA0002', 'Execution', [['T1204', 'User Execution'], ['T1059', 'Command and Scripting Interpreter']]],
    ['TA0003', 'Persistence', [['T1053', 'Scheduled Task/Job'], ['T1136', 'Create Account']]],
    ['TA0004', 'Privilege Escalation', [['T1068', 'Exploitation for Privilege Escalation']]],
    ['TA0005', 'Defense Evasion', [['T1562', 'Impair Defenses'], ['T1070', 'Indicator Removal']]],
    ['TA0006', 'Credential Access', [['T1110', 'Brute Force'], ['T1003', 'OS Credential Dumping']]],
    ['TA0007', 'Discovery', [['T1087', 'Account Discovery'], ['T1018', 'Remote System Discovery']]],
    ['TA0008', 'Lateral Movement', [['T1021', 'Remote Services']]],
    ['TA0010', 'Exfiltration', [['T1567', 'Exfiltration Over Web Service']]],
    ['TA0040', 'Impact', [['T1490', 'Inhibit System Recovery'], ['T1486', 'Data Encrypted for Impact']]],
  ];
  const TECH = {}; TACTICS.forEach(([, tac, ts]) => ts.forEach(([id, name]) => { TECH[id] = { name, tac }; }));
  /* Attack chains: [technique, what happens] in order */
  const CHAINS = {
    ransomware: { name: '🔒 Ransomware crew', steps: [
      ['T1566', 'An invoice email with a booby-trapped attachment'], ['T1204', 'Someone opens it and clicks "Enable content"'],
      ['T1059', 'A hidden PowerShell command downloads their tools'], ['T1003', 'They dump admin passwords from memory'],
      ['T1021', 'They hop to the servers with those passwords'], ['T1562', 'They switch off the antivirus'],
      ['T1490', 'They delete the backups and shadow copies'], ['T1486', 'They encrypt everything and leave a ransom note']] },
    webapp: { name: '🌐 Data thief via the website', steps: [
      ['T1190', 'They exploit a bug in the public web app'], ['T1059', 'They run commands on the web server'],
      ['T1087', 'They list the accounts in the domain'], ['T1018', 'They map which servers exist'],
      ['T1021', 'They move to the database server'], ['T1567', 'They upload the customer database to a cloud drive']] },
    cloud: { name: '☁️ Account takeover', steps: [
      ['T1110', 'They spray common passwords at the login page'], ['T1078', 'One works: they log in as a real user'],
      ['T1136', 'They create a backdoor account of their own'], ['T1070', 'They clear the audit logs they can reach'],
      ['T1567', 'They sync the shared drive to their own storage']] },
  };
  const DEFAULT_ON = ['T1110', 'T1486'];  // what a typical "we have antivirus and lockouts" shop catches

  const ROUNDS = [
    { html: '<p class="ex-q">"The attacker adds a scheduled task so their malware starts again after a reboot." Which tactic?</p>', choices: ['Persistence', 'Exfiltration', 'Discovery'], answer: 0,
      why: 'Surviving a reboot is <b>Persistence</b> (TA0003). The scheduled task is the <i>technique</i> (T1053).' },
    { html: '<p class="ex-q">In ATT&amp;CK, what\'s the difference between a tactic and a technique?</p>', choices: ['Tactic = the goal (why), technique = the method (how)', 'They mean the same thing'], answer: 0,
      why: '"Credential Access" is the goal. "OS Credential Dumping" is one way to reach it.' },
    { html: '<p class="ex-q">You can only build one new detection this month. Where in the chain is it usually most valuable?</p>', choices: ['Early: before they spread or reach Impact', 'At Impact: when files are already encrypted'], answer: 0,
      why: 'A detection at Impact tells you that you\'ve lost. Catching Execution or Credential Access gives you time to respond.' },
    { html: '<p class="ex-q">ATT&amp;CK is built from…</p>', choices: ['Real attacks that were publicly reported', 'Theoretical attacks that might happen one day'], answer: 0,
      why: 'Every technique is backed by real-world reports of threat groups using it. That\'s why defenders trust it to prioritise.' },
  ];

  const html = `
${EX.hero('MITRE ATT&amp;CK: the attacker\'s recipe book', 'Attackers don\'t do one thing. They get in, run code, stay hidden, steal passwords, spread, then take what they came for. <b>MITRE ATT&amp;CK</b> is a free, public catalogue of every step real attackers have been seen using, organised into a big table that defenders and red teams both use.', 6, 'Intermediate')}
${EX.tldr('ATT&amp;CK is organised into <b>tactics</b> (the attacker\'s goal at each stage, like Credential Access) and <b>techniques</b> (how they achieve it, like OS Credential Dumping, T1003). Every technique is based on real reported attacks. Teams use it to <b>map their detection coverage</b>, plan purple-team tests and speak one shared language.')}
${EX.cast([
  ['📖', 'Tactics', 'The columns: the attacker\'s goal at each stage. "Why are they doing this?"'],
  ['🧩', 'Techniques', 'The cells: the specific method, each with an ID like T1059.'],
  ['🗺️', 'Your heatmap', 'Colour the cells you detect, and the gaps jump out.'],
])}

<h2>Map your coverage</h2>
<p><b>Click cells</b> to mark the techniques you can detect. Then pick an attacker and see <b>where in their chain you'd first catch them</b>.</p>
<div class="ex-sim ex-mt">
  <div class="ex-seg" data-mt="chain">${Object.entries(CHAINS).map(([k, c], i) => `<button type="button" data-c="${k}" class="${i ? '' : 'on'}">${c.name}</button>`).join('')}</div>
  <div class="ex-mt-wrap"><div class="ex-mt-grid">${TACTICS.map(([tid, tac, ts]) => `<div class="ex-mt-col"><div class="ex-mt-tac"><b>${tac}</b><code>${tid}</code></div>
    ${ts.map(([id, name]) => `<button type="button" class="ex-mt-cell" data-t="${id}" aria-pressed="false"><code>${id}</code><span>${name}</span><i class="ex-mt-step"></i></button>`).join('')}</div>`).join('')}</div></div>
  <p class="ex-muted"><span class="ex-mt-key det"></span> you detect it &nbsp; <span class="ex-mt-key used"></span> used by this attacker &nbsp; numbers = order of the attack</p>
  <ol class="ex-mt-chain"></ol>
  <div class="ex-mt-res" aria-live="polite"></div>
</div>

<h2>How teams use it</h2>
${EX.cards([
  ['🗺️ Coverage mapping', 'Colour the matrix by what you detect, like the game above. Tools like ATT&amp;CK Navigator do exactly this.'],
  ['🎯 Threat-informed priorities', 'Which groups target your industry? Which techniques do they use? Fix those gaps first.'],
  ['🟣 Purple-team plans', 'Pick techniques, test them (' + EX.link('purpleteam', 'purple teaming') + '), record results by ID.'],
  ['🧪 Tagging detections', 'Every rule (' + EX.link('detection', 'detection engineering') + ') is tagged with the technique it catches.'],
])}

${EX.game('Tactic or technique?')}

${EX.cant('What ATT&amp;CK isn\'t', [
  ['A checklist to finish.', 'Not every technique matters to you, and "covered" can mean anything from one weak rule to solid blocking.'],
  ['A measure of how secure you are.', 'Colouring cells green feels great. Testing whether those detections actually fire is what counts.'],
  ['Only for big companies.', 'Even a small team can pick the 10 techniques ransomware crews use most and check those.'],
], 'It\'s a shared map of the battlefield. Where you put your defenses is still up to you.')}

${EX.gloss([
  ['ATT&amp;CK', 'Adversarial Tactics, Techniques &amp; Common Knowledge, a free knowledge base run by MITRE.'],
  ['Tactic (TA…)', 'The attacker\'s goal at a stage: Initial Access, Persistence, Exfiltration…'],
  ['Technique (T…)', 'How they reach that goal. Sub-techniques add detail, e.g. T1059.001 = PowerShell.'],
  ['Procedure', 'The exact way a specific group carried out a technique.'],
  ['Navigator', 'MITRE\'s web tool for colouring the matrix into heatmaps.'],
  ['Kill chain', 'The older idea that attacks happen in a sequence of stages, and breaking any link stops them.'],
])}`;

  function init(root) {
    const on = new Set(DEFAULT_ON);
    let chain = 'ransomware';
    const res = root.querySelector('.ex-mt-res'), list = root.querySelector('.ex-mt-chain');
    function draw() {
      const c = CHAINS[chain], order = {};
      c.steps.forEach(([id], i) => { (order[id] = order[id] || []).push(i + 1); });
      root.querySelectorAll('.ex-mt-cell').forEach(b => {
        const id = b.dataset.t;
        b.classList.toggle('det', on.has(id)); b.setAttribute('aria-pressed', on.has(id));
        b.classList.toggle('used', !!order[id]);
        b.querySelector('.ex-mt-step').textContent = order[id] ? order[id].join(',') : '';
      });
      const first = c.steps.findIndex(([id]) => on.has(id)), hits = c.steps.filter(([id]) => on.has(id)).length;
      list.innerHTML = c.steps.map(([id, what], i) => `<li class="${on.has(id) ? 'caught' : ''} ${i === first ? 'first' : ''}"><code>${id}</code> ${what}
        <span class="ex-muted">· ${TECH[id].tac}</span>${i === first ? ' <b>← first alert</b>' : ''}</li>`).join('');
      const n = c.steps.length, last = c.steps[n - 1][0];
      const [cls, msg] = first === -1 ? ['bad', '🙈 You never see them. The first sign is the damage itself.']
        : first === n - 1 ? ['bad', `🚨 You catch them only at the very end (${TECH[last].tac}). By then the damage is done.`]
        : first <= 1 ? ['ok', `🎯 Caught at step ${first + 1} of ${n} (${TECH[c.steps[first][0]].tac}). Plenty of time to respond.`]
        : ['warn', `Caught at step ${first + 1} of ${n} (${TECH[c.steps[first][0]].tac}). Earlier would be better: which earlier step could you detect?`];
      res.innerHTML = `<div class="ex-verdict ${cls}">${msg} <span class="ex-muted">(${hits}/${n} steps detected)</span></div>`;
    }
    root.querySelector('.ex-mt-grid').addEventListener('click', e => {
      const b = e.target.closest('.ex-mt-cell'); if (!b) return;
      const id = b.dataset.t; on.has(id) ? on.delete(id) : on.add(id); draw();
    });
    root.querySelector('[data-mt="chain"]').addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      chain = b.dataset.c; root.querySelectorAll('[data-mt="chain"] button').forEach(x => x.classList.toggle('on', x === b)); draw();
    });
    draw();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🗺️ Cartographer' : '🧭 Still Finding North' });
  }

  EXPLAINERS.mitre = { html, init };
})();
