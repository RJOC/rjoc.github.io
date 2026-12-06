/* =====================================================================
   explainers/detection.js: "Detection engineering: building the smoke alarms"
   A Sigma-style rule builder with test cases (detection as code).
   ===================================================================== */
(function () {
  const esc = EX.esc;
  const OFFICE = ['WINWORD.EXE', 'EXCEL.EXE', 'OUTLOOK.EXE'];
  /* Process-creation events used as test cases. evil = the rule SHOULD alert. */
  const EVENTS = [
    { id: 'word_macro_encoded', evil: true, label: 'Word macro launches hidden, encoded PowerShell',
      parent: 'WINWORD.EXE', image: 'powershell.exe', ofn: 'PowerShell.EXE', cmd: 'powershell.exe -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0A…' },
    { id: 'short_flag', evil: true, label: 'Attacker shortens the flag to -e',
      parent: 'cmd.exe', image: 'powershell.exe', ofn: 'PowerShell.EXE', cmd: 'powershell -e SQBFAFgAIAAoAE4AZQB3AC0A…' },
    { id: 'renamed_binary', evil: true, label: 'Attacker copies powershell.exe and renames it',
      parent: 'explorer.exe', image: 'svc-updater.exe', ofn: 'PowerShell.EXE', cmd: 'svc-updater.exe -EncodedCommand SQBFAFgAIAAoAE4A…' },
    { id: 'sccm_inventory', evil: false, label: 'IT management (SCCM) runs an encoded inventory script',
      parent: 'CcmExec.exe', image: 'powershell.exe', ofn: 'PowerShell.EXE', cmd: 'powershell.exe -NoLogo -EncodedCommand JABjAG8AbQBwAHUAdABlAHIA…' },
    { id: 'nightly_backup', evil: false, label: 'Nightly backup script',
      parent: 'svchost.exe', image: 'powershell.exe', ofn: 'PowerShell.EXE', cmd: 'powershell.exe -ExecutionPolicy Bypass -File C:\\Scripts\\backup.ps1' },
    { id: 'admin_check', evil: false, label: 'Admin checks a service',
      parent: 'explorer.exe', image: 'powershell.exe', ofn: 'PowerShell.EXE', cmd: 'powershell.exe Get-Service Spooler' },
  ];
  const IMG = {
    name: { label: 'Process name is powershell.exe', yaml: "Image|endswith: '\\powershell.exe'", test: e => /(^|\\)powershell\.exe$/i.test(e.image) },
    ofn:  { label: 'Original file name is PowerShell.EXE', yaml: "OriginalFileName: 'PowerShell.EXE'", test: e => e.ofn === 'PowerShell.EXE' },
  };
  const CMD = {
    full: { label: '-EncodedCommand', yaml: "CommandLine|contains: '-EncodedCommand'", test: e => /-EncodedCommand/i.test(e.cmd) },
    enc:  { label: '-enc', yaml: "CommandLine|contains: '-enc'", test: e => /-enc/i.test(e.cmd) },
    e:    { label: 'anything starting -e', yaml: "CommandLine|contains: ' -e'", test: e => /\s-e/i.test(e.cmd) },
    abbr: { label: 'any short form (-e, -en, -enc … -EncodedCommand)', yaml: "CommandLine|re: '(?i)\\s-e[ncodema]*\\s'", test: e => /\s-e[ncodema]*\s/i.test(e.cmd) },
  };

  const ROUNDS = [
    { html: '<p class="ex-q">Why keep detection rules in Git with test cases, like software?</p>', choices: ['So every change is reviewed and tested before it goes live', 'Because SIEMs can\'t store rules'], answer: 0,
      why: '"Detection as code": version history, peer review and automatic tests stop a small edit from silently breaking a rule.' },
    { html: '<p class="ex-q">An attacker renames powershell.exe to notepad2.exe. Which field still gives them away?</p>', choices: ['OriginalFileName (baked into the file)', 'The process name'], answer: 0,
      why: 'Renaming a file changes its name on disk, not the metadata Microsoft compiled into it. Good rules key on things attackers can\'t cheaply change.' },
    { html: '<p class="ex-q">What is Sigma?</p>', choices: ['A shared, vendor-neutral format for writing detection rules', 'A brand of SIEM'], answer: 0,
      why: 'Write the rule once in Sigma (YAML), then convert it to Splunk, Elastic, Sentinel and others. Thousands of community rules exist.' },
  ];

  const html = `
${EX.hero('Detection engineering: building the smoke alarms', 'A ' + EX.link('siem', 'SIEM') + ' is only as good as the rules running in it. <b>Detection engineering</b> is the craft of writing those rules: catching real attacker behaviour, surviving the attacker\'s tricks, and staying quiet about everything normal. Today\'s teams treat rules like code, with tests.', 6, 'Advanced')}
${EX.tldr('A good detection is <b>precise</b> (few false alarms), <b>robust</b> (still works when the attacker changes small things) and <b>tested</b>. Teams write rules in a shared format like <b>Sigma</b>, map them to ' + EX.link('mitre', 'ATT&amp;CK') + ', keep them in Git, and run test cases on every change: that\'s <b>detection as code</b>.')}
${EX.cast([
  ['🧪', 'The test cases', 'Real attack samples that MUST alert, and normal activity that must NOT.'],
  ['📜', 'The rule', 'Conditions on fields like process name, command line and parent process.'],
  ['🦊', 'The attacker', 'Will rename files, shorten flags and hide in normal-looking activity.'],
])}

<h2>Write a rule, run the tests</h2>
<p>Goal: alert on <b>encoded PowerShell</b> (ATT&amp;CK T1059.001), a favourite of malware droppers. Three test cases are attacks, three are normal IT work. Make all six pass.</p>
<div class="ex-sim ex-de">
  <div class="ex-de-opts">
    <div><span class="ex-muted">Match the program by…</span><div class="ex-seg ex-seg-sm" data-o="img">${Object.entries(IMG).map(([k, o], i) => `<button type="button" data-v="${k}" class="${i ? '' : 'on'}">${o.label}</button>`).join('')}</div></div>
    <div><span class="ex-muted">Command line contains…</span><div class="ex-seg ex-seg-sm" data-o="cmd">${Object.entries(CMD).map(([k, o], i) => `<button type="button" data-v="${k}" class="${i ? '' : 'on'}"><code>${esc(o.label)}</code></button>`).join('')}</div></div>
    <div class="ex-checks-row"><label><input type="checkbox" data-o="office"> Only when the parent is an Office app</label>
      <label><input type="checkbox" data-o="sccm"> Exclude the IT management agent (CcmExec.exe)</label></div>
  </div>
  <div class="ex-de-split">
    <pre class="ex-de-yaml" aria-label="Sigma rule"></pre>
    <div class="ex-de-tests" aria-live="polite"></div>
  </div>
</div>

<h2>The detection lifecycle</h2>
${EX.steps([
  ['Pick a behaviour', 'From threat intel, an ' + EX.link('mitre', 'ATT&amp;CK') + ' gap, or a ' + EX.link('hunting', 'hunt') + ' that found something.'],
  ['Get samples', 'Run the attack safely (' + EX.link('purpleteam', 'purple team') + ', Atomic Red Team) and capture what the logs show.'],
  ['Write &amp; test', 'Write the rule, add test cases for the attack and for normal activity.'],
  ['Deploy &amp; tune', 'Watch it in production, tune out false positives, document what an analyst should do.'],
  ['Re-test forever', 'Re-run tests on every change, and ' + EX.link('bas', 'simulate attacks') + ' regularly to catch drift.'],
])}

${EX.game('Quick check')}

${EX.cant('What a detection rule can\'t do', [
  ['Catch what isn\'t logged.', 'No command-line logging, no command-line rule. Check the data first.'],
  ['Be perfect forever.', 'Software updates, new IT tools and new attacker tricks all change the picture.'],
  ['Explain itself.', 'An alert with no context ("what now?") wastes analyst time. Every rule needs a short runbook.'],
], 'A rule nobody tested is a smoke alarm with no battery. It looks reassuring right up until the fire.')}

${EX.gloss([
  ['Detection engineering', 'Designing, testing and maintaining the rules that find attacks.'],
  ['Sigma', 'Open, vendor-neutral YAML format for log detection rules.'],
  ['Detection as code', 'Rules in version control with review, tests and automatic deployment.'],
  ['True / false positive', 'Alert on a real attack / alert on something harmless.'],
  ['False negative', 'A real attack that didn\'t alert. The most dangerous result.'],
  ['Robustness', 'How hard it is for an attacker to dodge the rule with small changes.'],
  ['YARA', 'A rule language for matching patterns inside files, used for malware.'],
])}`;

  function init(root) {
    const o = { img: 'name', cmd: 'full', office: false, sccm: false };
    const yaml = root.querySelector('.ex-de-yaml'), tests = root.querySelector('.ex-de-tests');
    function fires(e) {
      return IMG[o.img].test(e) && CMD[o.cmd].test(e) && (!o.office || OFFICE.includes(e.parent)) && !(o.sccm && /ccmexec\.exe$/i.test(e.parent));
    }
    function draw() {
      const cond = ['selection_img', 'selection_cmd'];
      let y = `title: Encoded PowerShell
id: ex-ps-encoded-001
tags: [attack.execution, attack.t1059.001]
logsource: { category: process_creation, product: windows }
detection:
  selection_img:
    ${IMG[o.img].yaml}
  selection_cmd:
    ${CMD[o.cmd].yaml}`;
      if (o.office) { y += `\n  selection_parent:\n    ParentImage|endswith: ['\\WINWORD.EXE', '\\EXCEL.EXE', '\\OUTLOOK.EXE']`; cond.push('selection_parent'); }
      if (o.sccm) y += `\n  filter_sccm:\n    ParentImage|endswith: '\\CcmExec.exe'`;
      y += `\n  condition: ${cond.join(' and ')}${o.sccm ? ' and not filter_sccm' : ''}\nlevel: high`;
      yaml.textContent = y;
      let pass = 0, fn = 0, fp = 0;
      const rows = EVENTS.map(e => {
        const got = fires(e), ok = got === e.evil;
        if (ok) pass++; else if (e.evil) fn++; else fp++;
        return `<div class="ex-de-t ${ok ? 'pass' : 'fail'}"><span class="ex-de-r">${ok ? '✔ PASS' : '✘ FAIL'}</span>
          <div><b>test_${e.id}</b><span class="ex-muted">${esc(e.label)} · expect ${e.evil ? '🚨 alert' : '🔕 quiet'}, got ${got ? '🚨 alert' : '🔕 quiet'}</span>
          <code>${esc(e.parent)} → ${esc(e.cmd)}</code></div></div>`;
      }).join('');
      const msg = pass === EVENTS.length ? ['ok', '🎉 6/6 passing: catches all three attack variants and stays quiet for IT. Merge it!']
        : fn && fp ? ['bad', `${pass}/6 passing: misses ${fn} attack${fn > 1 ? 's' : ''} <i>and</i> fires on ${fp} normal event${fp > 1 ? 's' : ''}.`]
        : fn ? ['bad', `${pass}/6 passing: ${fn} attack${fn > 1 ? 's slip' : ' slips'} through (false negative${fn > 1 ? 's' : ''}).`]
        : ['warn', `${pass}/6 passing: catches every attack, but ${fp} false alarm${fp > 1 ? 's' : ''}. Analysts will learn to ignore it.`];
      tests.innerHTML = `<div class="ex-verdict ${msg[0]}">${msg[1]}</div>${rows}`;
    }
    root.querySelectorAll('.ex-de [data-o]').forEach(el => {
      if (el.matches('input')) el.addEventListener('change', () => { o[el.dataset.o] = el.checked; draw(); });
      else el.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        o[el.dataset.o] = b.dataset.v; el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw();
      });
    });
    draw();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🔧 Rule Smith' : '🧯 Junior Firefighter' });
  }

  EXPLAINERS.detection = { html, init };
})();
