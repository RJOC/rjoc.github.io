/* =====================================================================
   explainers/patching.js: "Patch management: fix the holes that matter first"
   ===================================================================== */
(function () {
  /* [id, what, asset, cvss, internet-facing, known exploited (KEV), epss %, why] */
  const VULNS = [
    ['A', 'Remote code execution in the VPN gateway', '🌐 VPN appliance (1)', 9.8, true, true, 94, 'Internet-facing, being exploited right now, and it\'s the front door to the network. Drop everything.'],
    ['B', 'Deserialization bug in an internal HR app library', '🏢 HR app server (1)', 9.8, false, false, 0.4, 'Scary score, but internal only, no known exploits, and very unlikely to be used. Fix it soon, not first.'],
    ['C', 'Auth bypass in the email server', '🌐 Mail server (2)', 8.1, true, true, 71, 'Facing the internet and on the known-exploited list. Email servers are a favourite way in.'],
    ['D', 'Browser zero-day (sandbox escape)', '💻 Every laptop (900)', 8.8, true, true, 63, 'Every employee browses the web all day, and it\'s actively exploited. Huge exposure. Push the update fleet-wide.'],
    ['E', 'Denial of service in printer firmware', '🖨️ Office printers (12)', 7.5, false, false, 1.2, 'Annoying at worst, internal, not exploited. Schedule it.'],
    ['F', 'XSS in a website plugin', '🌐 Company website (1)', 6.1, true, false, 2.1, 'Public, but lower impact and not actively exploited. Plan it for this sprint.'],
    ['G', 'Critical bug in a test server\'s web console', '🧪 Isolated test VM (1)', 10.0, false, false, 0.8, 'A perfect 10 on paper, but the server is isolated, holds no data and isn\'t exposed. A trap for "highest CVSS first" thinking.'],
    ['H', 'Local privilege escalation in Windows', '🗄️ Windows servers (40)', 7.8, false, true, 38, 'Attackers already inside use it to become admin, and it\'s known exploited. Important, just below the internet-facing fires.'],
  ];
  const risk = v => v[3] * (v[4] ? 2 : 1) * (v[5] ? 3 : 1) * (1 + v[6] / 50);
  const BEST = [...VULNS].sort((a, b) => risk(b) - risk(a)).slice(0, 3).map(v => v[0]);

  const ROUNDS = [
    { html: '<p class="ex-q">You have 5,000 open vulnerabilities. Which list should guide what you patch first?</p>', choices: ['Highest CVSS score first', 'Known-exploited (KEV) + internet-facing + what matters to the business'], answer: 1,
      why: 'Only a few percent of vulnerabilities are ever exploited. CISA\'s KEV list and EPSS scores tell you which ones attackers actually use.' },
    { html: '<p class="ex-q">A vendor releases an emergency patch for an internet-facing system being exploited in the wild. How fast?</p>', choices: ['Days, ideally hours', 'Next quarter\'s maintenance window'], answer: 0,
      why: 'Attackers often start scanning within hours of a disclosure. Emergency patches need an emergency process (and a ' + EX.link('waf', 'WAF') + ' virtual patch while you wait).' },
    { html: '<p class="ex-q">You can\'t patch an old machine because the vendor went bust. Now what?</p>', choices: ['Ignore it', 'Isolate it, restrict access, monitor it, and plan to replace it'], answer: 1,
      why: 'When you can\'t fix the hole, shrink who can reach it (' + EX.link('segmentation', 'segmentation') + ') and watch it closely: compensating controls.' },
  ];

  const html = `
${EX.hero('Patch management: fix the holes that matter first', 'Thousands of new vulnerabilities are published every year, and every company has a backlog it can never fully clear. <b>Vulnerability management</b> is the art of finding the holes, and fixing the <i>right</i> ones first.', 5, 'Intermediate')}
${EX.tldr('You\'ll never patch everything, so <b>prioritise by real risk</b>: is it being exploited (CISA KEV)? How likely (EPSS)? Is it facing the internet? How important is the system? A CVSS 10 on an isolated test box matters less than a CVSS 8 on your email server that\'s under attack today.')}
${EX.cast([
  ['🔭', 'The scanner', 'Finds known vulnerabilities on every device, server and cloud asset.'],
  ['🗂️', 'The triage', 'Ranks them by real-world risk, not just severity score.'],
  ['🩹', 'The fix', 'Patch, upgrade, change config, or shield it until you can.'],
])}

<h2>You have time for three</h2>
<p>It's Monday. The scan found these 8 vulnerabilities, and your team can fix <b>three</b> this week. Pick wisely.</p>
<div class="ex-sim ex-pt">
  <div class="ex-table-wrap"><table class="ex-board ex-pt-t">
    <thead><tr><th></th><th>Vulnerability</th><th>Where</th><th>CVSS</th><th>Internet?</th><th>Exploited (KEV)?</th><th>EPSS</th></tr></thead>
    <tbody>${VULNS.map(v => `<tr data-id="${v[0]}"><td><input type="checkbox" data-v="${v[0]}" aria-label="Fix ${v[0]}"></td><th>${v[1]}</th><td>${v[2]}</td>
      <td><span class="ex-cvss" style="--c:${v[3] >= 9 ? '#e5484d' : v[3] >= 7 ? '#ff8b3d' : '#ffb86b'}">${v[3].toFixed(1)}</span></td>
      <td>${v[4] ? '🌐 yes' : 'no'}</td><td>${v[5] ? '🔥 yes' : 'no'}</td><td>${v[6]}%</td></tr>`).join('')}</tbody>
  </table></div>
  <div class="ex-pt-bar"><span class="ex-pt-n">0 / 3 chosen</span><button type="button" class="btn primary ex-pt-go" disabled>📋 Submit this week's plan</button></div>
  <div class="ex-pt-out" aria-live="polite"></div>
</div>

<h2>The cycle</h2>
${EX.steps([
  ['Discover', 'Know every asset. You can\'t patch what you don\'t know exists.'],
  ['Scan', 'Find vulnerabilities continuously, not once a year.'],
  ['Prioritise', 'Exploited? Exposed? Important? Rank by risk.'],
  ['Fix', 'Patch, or mitigate: config change, ' + EX.link('waf', 'WAF') + ' rule, isolation.'],
  ['Verify', 'Re-scan to prove it\'s really fixed, and track how long fixes take.'],
])}

${EX.game('Quick check')}

${EX.cant('What patching can\'t do', [
  ['Fix zero-days.', 'If there\'s no patch yet, you need other layers: ' + EX.link('edr', 'EDR') + ', segmentation, monitoring.'],
  ['Cover unknown assets.', 'The forgotten server nobody scans is the one that gets you.'],
  ['Happen without testing.', 'Patches occasionally break things, which is why teams need a fast but safe process.'],
], 'Attackers don\'t care about your backlog. They care about the one exposed, exploitable hole in it.')}

${EX.gloss([
  ['CVE', 'Common Vulnerabilities and Exposures: a unique ID for each known vulnerability (e.g. CVE-2024-12345).'],
  ['CVSS', 'A 0–10 severity score. Useful, but it measures how bad a bug <i>could</i> be, not how likely it is to be used.'],
  ['KEV', 'CISA\'s Known Exploited Vulnerabilities catalogue: bugs attackers are using in the wild.'],
  ['EPSS', 'Exploit Prediction Scoring System: the probability a vulnerability gets exploited in the next 30 days.'],
  ['Zero-day', 'A vulnerability attackers use before a fix exists.'],
  ['Virtual patch', 'A WAF or IPS rule that blocks an exploit until the real patch is applied.'],
  ['Patch Tuesday', 'Microsoft\'s monthly patch release, on the second Tuesday.'],
])}`;

  function init(root) {
    const boxes = [...root.querySelectorAll('[data-v]')], go = root.querySelector('.ex-pt-go'), out = root.querySelector('.ex-pt-out');
    const chosen = () => boxes.filter(b => b.checked).map(b => b.dataset.v);
    function update() {
      const c = chosen();
      boxes.forEach(b => { b.disabled = !b.checked && c.length >= 3; b.closest('tr').classList.toggle('on', b.checked); });
      root.querySelector('.ex-pt-n').textContent = `${c.length} / 3 chosen`;
      go.disabled = c.length !== 3;
      out.innerHTML = '';
      root.querySelectorAll('.ex-pt-t tr').forEach(r => r.classList.remove('best', 'meh'));
    }
    boxes.forEach(b => b.addEventListener('change', update));
    go.addEventListener('click', () => {
      const c = chosen(), hits = c.filter(id => BEST.includes(id)).length;
      root.querySelectorAll('.ex-pt-t tbody tr').forEach(r => r.classList.add(BEST.includes(r.dataset.id) ? 'best' : 'meh'));
      out.innerHTML = `<div class="ex-verdict ${hits === 3 ? 'ok' : hits === 2 ? 'warn' : 'bad'}">${hits === 3 ? '🏆 Perfect triage!' : `${hits}/3 of the highest-risk picks.`} The top three were <b>${BEST.join(', ')}</b>: internet-facing <i>and</i> actively exploited.</div>
        <ul class="ex-reasons">${VULNS.map(v => `<li><b>${v[0]}${c.includes(v[0]) ? ' (you)' : ''}:</b> ${v[7]}</li>`).join('')}</ul>`;
    });
    update();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🩹 Triage Master' : '🔧 Patch Apprentice' });
  }

  EXPLAINERS.patching = { html, init };
})();
