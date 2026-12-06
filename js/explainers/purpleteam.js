/* =====================================================================
   explainers/purpleteam.js: "Purple teaming: red and blue in the same room"
   ===================================================================== */
(function () {
  const ST = {
    missed:  ['🙈 Missed', 'bad'],
    logged:  ['📝 Logged, no alert', 'warn'],
    alerted: ['🚨 Alerted', 'ok'],
    blocked: ['🛡️ Blocked', 'ok'],
  };
  const GOOD = s => s === 'alerted' || s === 'blocked';
  /* [ATT&CK id, what red does, first result, fix options, right fix, result after the fix, why] */
  const TECHS = [
    ['T1110.003', 'Password spraying against the VPN login', 'alerted'],
    ['T1059.001', 'Run an encoded PowerShell command on a laptop', 'missed',
      ['Turn on PowerShell script-block logging and alert on encoded commands', 'Ask the red team not to use PowerShell', 'Block every script company-wide'], 0, 'alerted',
      'Nobody was collecting PowerShell logs, so there was nothing to alert on. Blocking all scripts would break IT\'s own tools.'],
    ['T1003.001', 'Dump passwords from memory (LSASS)', 'blocked'],
    ['T1053.005', 'Hide a scheduled task that runs every hour', 'logged',
      ['Collect more logs', 'Alert on new tasks that run scripts from user folders', 'Turn off Task Scheduler'], 1, 'alerted',
      'The event was already in the SIEM (event 4698). It just had no rule. More logs wouldn\'t help: a rule would.'],
    ['T1021.002', 'Jump to another PC through admin shares (PsExec-style)', 'missed',
      ['Buy a second SIEM', 'Block port 443 internally', 'Alert when a laptop creates a service on another machine'], 2, 'alerted',
      'Servers and IT tools do this all day, but ordinary laptops almost never should. That difference is the detection.'],
    ['T1567.002', 'Upload "stolen" files to a personal cloud drive', 'missed',
      ['Block uploads to personal cloud storage at the web gateway', 'Alert on every upload anywhere', 'Turn off Wi-Fi'], 0, 'blocked',
      'Alerting on every upload would bury the team in noise. A gateway policy stops it outright.'],
    ['T1490', 'Delete backups with vssadmin delete shadows', 'logged',
      ['Rename vssadmin.exe', 'Let EDR block "delete shadows" and alert on it', 'Stop taking local backups'], 1, 'blocked',
      'Almost nothing legitimate deletes every shadow copy, and it\'s a classic step right before ransomware. Safe to block.'],
  ];

  const ROUNDS = [
    { html: '<p class="ex-q">The red team finishes a test and sends a 90-page PDF to the blue team three weeks later. What\'s the purple-team improvement?</p>', choices: ['Run the attacks together and fix gaps on the spot', 'Make the PDF shorter'], answer: 0,
      why: 'Purple teaming turns a one-way report into a live feedback loop: attack, check what was seen, fix it, re-test, in the same session.' },
    { html: '<p class="ex-q">Red runs a technique. The log is in the SIEM, but no alert fired. What\'s the gap?</p>', choices: ['A missing detection rule', 'A missing log source'], answer: 0,
      why: '"Logged but not alerted" means the data is there, so the fix is a rule. "Missed" with no logs means collecting the data first.' },
    { html: '<p class="ex-q">What usually maps the plan and the results of a purple-team exercise?</p>', choices: ['MITRE ATT&amp;CK technique IDs', 'CVE numbers'], answer: 0,
      why: 'ATT&amp;CK gives both teams one shared vocabulary for "what the attacker did", so results can be compared across exercises.' },
  ];

  const html = `
${EX.hero('Purple teaming: red and blue in the same room', 'The <b>red team</b> attacks. The <b>blue team</b> defends. Traditionally they work apart, and blue finds out what it missed weeks later in a report. <b>Purple teaming</b> puts them side by side: red runs an attack, blue checks what it saw, and together they fix the gap before moving on.', 6, 'Intermediate')}
${EX.tldr('Purple teaming is a <b>collaborative exercise</b>, not a separate team. Red runs real attacker techniques one at a time, blue checks whether each was <b>blocked, alerted, only logged, or missed</b>, they fix the gaps, and red <b>re-tests</b>. The output is measurably better detection, not a report.')}
${EX.cast([
  ['🔴', 'Red team', 'Plays the attacker, using techniques real threat groups use.'],
  ['🔵', 'Blue team', 'Watches the SIEM and EDR, writes rules, tunes controls.'],
  ['🟣', 'The purple loop', 'Attack → observe → fix → re-test, together, technique by technique.'],
])}

<h2>Run a purple-team exercise</h2>
<p>Red has a playbook of 7 techniques. Run it, see how blue did, then pick a fix for every gap and re-test.</p>
<div class="ex-sim ex-pu">
  <div class="ex-pu-bar"><button type="button" class="btn primary" data-pu="run">🔴 Red: run the playbook</button>
    <button type="button" class="btn" data-pu="retest" disabled>🔁 Re-test the fixes</button>
    <button type="button" class="btn" data-pu="reset">Reset</button></div>
  <div class="ex-pu-rows"></div>
  <div class="ex-pu-score" aria-live="polite"></div>
</div>

<h2>Red report vs purple loop</h2>
${EX.vs(
  { h: '📄 Classic red team', sub: 'Attack quietly, report later', items: ['Blue doesn\'t know it\'s a test', 'Great for testing real response', 'Findings arrive weeks later', 'Fixes are never re-tested'] },
  { h: '🟣 Purple exercise', sub: 'Attack openly, fix together', items: ['Blue watches every step', 'Each gap is found <i>and</i> fixed', 'Results mapped to ' + EX.link('mitre', 'ATT&amp;CK'), 'Re-test proves the fix works'] },
)}
<p class="ex-muted">Both have a place. Red teams test whether you'd <i>notice</i> a real attack; purple exercises make your detection better, fast.</p>

<h2>The loop</h2>
${EX.steps([
  ['Plan', 'Pick techniques that matter: what threat groups targeting your industry actually use (' + EX.link('mitre', 'ATT&amp;CK') + ').'],
  ['Execute', 'Red runs one technique, often with free tools like Atomic Red Team.'],
  ['Observe', 'Blue checks: blocked? alerted? only logged? missed?'],
  ['Fix', 'Add the log source, write the rule (' + EX.link('detection', 'detection engineering') + ') or tighten the control.'],
  ['Re-test', 'Red runs it again. Green? Next technique. Then repeat regularly (' + EX.link('bas', 'BAS') + ' can automate this).'],
])}

${EX.game('Quick check')}

${EX.cant('Where purple teaming goes wrong', [
  ['Testing only what you already catch.', 'The goal is to find gaps, so pick techniques you\'re <i>not</i> sure about.'],
  ['No re-test.', 'A fix nobody re-ran is a guess.'],
  ['Turning it into blame.', 'Missed techniques are the whole point. Every miss found here is one an attacker can\'t use later.'],
  ['One and done.', 'Systems, people and attackers change. Detection drifts unless you keep testing.'],
], 'Red finds the holes. Blue fills them. Purple makes sure they stay filled.')}

${EX.gloss([
  ['Red team', 'Plays the attacker to test defenses.'],
  ['Blue team', 'Defends: monitoring, detection and response.'],
  ['Purple teaming', 'Red and blue working together in a live feedback loop.'],
  ['TTPs', 'Tactics, techniques and procedures: how an attacker operates.'],
  ['Atomic test', 'A small, safe, repeatable test of one technique.'],
  ['Detection coverage', 'Which attacker techniques you would actually notice.'],
])}`;

  function init(root) {
    const T = EX.timers();
    const rows = root.querySelector('.ex-pu-rows'), score = root.querySelector('.ex-pu-score');
    const runB = root.querySelector('[data-pu="run"]'), reB = root.querySelector('[data-pu="retest"]');
    let state; // per technique: { shown, now, pick, retested }

    function reset() {
      T.clear();
      state = TECHS.map(t => ({ shown: false, now: t[2], pick: null, retested: false }));
      runB.disabled = false; reB.disabled = true;
      draw();
    }
    const pill = s => `<span class="ex-st ${ST[s][1]}">${ST[s][0]}</span>`;
    function draw() {
      rows.innerHTML = TECHS.map((t, i) => {
        const s = state[i], [id, what, first, fixes, right, , why] = t;
        const fixed = s.retested && GOOD(s.now);
        let fix = s.retested ? `<p class="ex-sim-story">${fixed ? '✅ Re-tested: fixed. ' : '❌ Re-tested: still a gap. '}${why}</p>` : '';
        if (s.shown && fixes && !fixed) {
          fix = `<div class="ex-pu-fix"><span class="ex-muted">🔵 Blue, pick a fix:</span><div class="ex-seg ex-seg-sm" data-i="${i}">${fixes.map((f, j) =>
            `<button type="button" data-f="${j}" class="${s.pick === j ? 'on' : ''}">${f}</button>`).join('')}</div>
            ${s.pick != null && !s.retested ? '<p class="ex-muted">Fix applied. Re-test to see if it worked.</p>' : ''}</div>` + fix;
        }
        return `<div class="ex-pu-row ${s.shown ? 'shown' : ''}"><div class="ex-pu-head"><code>${id}</code><b>${what}</b>
          <span class="ex-pu-st">${s.shown ? (s.retested && s.now !== first ? pill(first) + ' → ' : '') + pill(s.now) : '<span class="ex-muted">waiting…</span>'}</span></div>${fix}</div>`;
      }).join('');
      const shown = state.filter(s => s.shown).length;
      if (!shown) { score.innerHTML = ''; return; }
      const firstGood = TECHS.filter(t => GOOD(t[2])).length, nowGood = state.filter(s => GOOD(s.now)).length;
      const done = state.some(s => s.retested);
      score.innerHTML = shown < TECHS.length ? '' : `<div class="ex-pu-meter"><span>Before</span><i><b style="width:${firstGood / TECHS.length * 100}%"></b></i><span>${firstGood}/${TECHS.length}</span></div>
        ${done ? `<div class="ex-pu-meter"><span>After</span><i><b style="width:${nowGood / TECHS.length * 100}%"></b></i><span>${nowGood}/${TECHS.length}</span></div>` : ''}
        <div class="ex-verdict ${done ? (nowGood === TECHS.length ? 'ok' : 'warn') : 'warn'}">${!done
          ? `Blue caught ${firstGood} of ${TECHS.length}. Pick a fix for each gap, then re-test.`
          : nowGood === TECHS.length ? '🟣 Every technique is now blocked or alerted. That\'s a great purple session.'
          : `${nowGood}/${TECHS.length} covered. Some fixes didn't work: pick again and re-test.`}</div>`;
    }
    runB.addEventListener('click', () => {
      runB.disabled = true;
      TECHS.forEach((t, i) => T.later(() => { state[i].shown = true; draw(); if (i === TECHS.length - 1) reB.disabled = false; }, 350 * (i + 1)));
    });
    reB.addEventListener('click', () => {
      state.forEach((s, i) => {
        const t = TECHS[i];
        if (t[3] && s.pick != null && !s.retested) { s.retested = true; s.now = s.pick === t[4] ? t[5] : t[2]; }
      });
      draw();
      const left = state.filter((s, i) => TECHS[i][3] && !(s.retested && GOOD(s.now))).length;
      if (left) score.insertAdjacentHTML('afterbegin', `<p class="ex-muted">${left} gap${left > 1 ? 's' : ''} still need${left > 1 ? '' : 's'} a working fix.</p>`);
    });
    root.querySelector('[data-pu="reset"]').addEventListener('click', reset);
    rows.addEventListener('click', e => {
      const b = e.target.closest('[data-f]'); if (!b) return;
      const i = +b.closest('[data-i]').dataset.i; Object.assign(state[i], { pick: +b.dataset.f, retested: false, now: TECHS[i][2] }); draw();
    });
    reset();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🟣 Purple Belt' : '🔴🔵 Still Two Teams' });
    return T.clear;
  }

  EXPLAINERS.purpleteam = { html, init };
})();
