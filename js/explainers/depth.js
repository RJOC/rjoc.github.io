/* =====================================================================
   explainers/depth.js: "Defense in depth: the Swiss cheese model"
   ===================================================================== */
(function () {
  const LAYERS = [
    ['email', '📧 Email filter'], ['mfa', '🔐 MFA'], ['firewall', '🧱 Firewall'], ['waf', '🛡️ WAF'],
    ['patching', '🩹 Patching'], ['edr', '👁️ EDR'], ['segmentation', '🚧 Segmentation'], ['backups', '💾 Backups'],
  ];
  /* attack → { layer: how it stops it }  (layers are listed in the order the attack meets them) */
  const ATTACKS = [
    ['🎣 Phishing email with a malicious attachment', { email: 'Gateway sandbox spots the attachment', edr: 'EDR kills the macro when it launches PowerShell', segmentation: 'The infected laptop can\'t reach the servers' }],
    ['🔑 Password from a breach dump', { mfa: 'No second factor, no entry' }],
    ['💉 SQL injection on the website', { waf: 'WAF recognises the payload', patching: 'The vulnerable code was already fixed' }],
    ['🚪 Remote desktop left open to the internet', { firewall: 'Port 3389 is closed from outside', mfa: 'RDP login needs MFA' }],
    ['🐛 Exploit for a known VPN bug', { patching: 'The VPN was patched last week', edr: 'EDR spots the odd behaviour', segmentation: 'Attacker lands in a tiny zone' }],
    ['🔒 Ransomware encrypting everything', { edr: 'EDR detects mass encryption and isolates the host', segmentation: 'Spread stops at the zone wall', backups: 'Restore instead of paying' }],
  ];

  const ROUNDS = [
    { html: '<p class="ex-q">Your company has the world\'s best firewall. Do you still need MFA, EDR and backups?</p>', choices: ['No, the firewall stops everything', 'Yes, every layer has holes'], answer: 1,
      why: 'A phishing email walks straight past a firewall. Layers cover each other\'s blind spots.' },
    { html: '<p class="ex-q">Which mindset goes with defense in depth?</p>', choices: ['"Assume breach": plan for a layer failing', '"Our perimeter is unbreakable"'], answer: 0,
      why: 'Assume something will get through, and make sure the next layer catches it, or at least that you notice and can recover.' },
    { html: '<p class="ex-q">Which layer still helps <i>after</i> everything else has failed?</p>', choices: ['💾 Backups (and an incident response plan)', '🧱 The firewall'], answer: 0,
      why: 'Detection and recovery layers are what turn a disaster into a bad day.' },
  ];

  const html = `
${EX.hero('Defense in depth: the Swiss cheese model', 'No single security control is perfect. Each one is a slice of Swiss cheese, full of holes. Stack enough different slices and the holes rarely line up. That\'s <b>defense in depth</b>: layers that cover for each other.', 5, 'Intermediate')}
${EX.tldr('Never rely on one control. Combine <b>prevent</b> (firewall, MFA, patching), <b>detect</b> (EDR, SIEM) and <b>recover</b> (backups, incident response) layers, so an attack has to beat several different defenses in a row. Each layer only needs to catch what the others miss.')}
${EX.cast([
  ['🧀', 'Each slice', 'One control: email filter, MFA, firewall, EDR… Useful, but with holes.'],
  ['➡️', 'The attack', 'Looks for a path where the holes line up all the way through.'],
  ['🥪', 'The stack', 'Different <i>kinds</i> of layers, so one trick can\'t beat them all.'],
])}

<h2>Line up the holes</h2>
<p>Each attack travels left to right through your layers. A solid slice stops it, and a slice with a hole lets it through.
<b>Switch layers off</b> to see which attacks get through. Layer names in the results link to their own pages.</p>
<div class="ex-sim ex-dd">
  <div class="ex-dd-layers">${LAYERS.map(([k, n]) => `<label class="ex-chip-t"><input type="checkbox" data-l="${k}" checked><span>${n}</span></label>`).join('')}</div>
  <div class="ex-dd-rows"></div>
  <div class="ex-dd-sum" aria-live="polite"></div>
</div>

<h2>Prevent, detect, recover</h2>
${EX.steps([
  ['Prevent', 'Stop it at the door: ' + EX.link('firewall', 'firewall') + ', ' + EX.link('waf', 'WAF') + ', ' + EX.link('mfa', 'MFA') + ', ' + EX.link('email', 'email filtering') + ', ' + EX.link('patching', 'patching') + '.'],
  ['Limit', 'If it gets in, keep it small: ' + EX.link('leastpriv', 'least privilege') + ', ' + EX.link('segmentation', 'segmentation') + ', ' + EX.link('zerotrust', 'zero trust') + '.'],
  ['Detect', 'Notice quickly: ' + EX.link('edr', 'EDR') + ' on devices, a ' + EX.link('siem', 'SIEM') + ' watching the logs.'],
  ['Recover', 'Bounce back: ' + EX.link('backups', 'backups') + ' and a practised ' + EX.link('ir', 'incident response') + ' plan.'],
])}

${EX.game('Quick check')}

${EX.cant('Where defense in depth goes wrong', [
  ['Five of the same slice.', 'Three firewalls from three vendors still all miss phishing. Layers need to be <i>different</i>.'],
  ['Layers nobody watches.', 'An EDR alert that nobody reads is a slice with the middle cut out.'],
  ['Complexity.', 'Every layer has to be configured, patched and paid for. Too many and mistakes creep in.'],
  ['Forgetting recovery.', 'All prevention and no backups means one bad day becomes a catastrophe.'],
], 'The question is never "will a layer fail?" but "what catches it when one does?"')}

${EX.gloss([
  ['Defense in depth', 'Several independent layers of security, so one failure isn\'t a disaster.'],
  ['Swiss cheese model', 'James Reason\'s model from safety engineering: accidents happen when the holes in every layer line up.'],
  ['Assume breach', 'Design as if attackers are already inside. Focus on limiting and spotting them.'],
  ['Compensating control', 'An extra layer added because another one can\'t be fixed yet.'],
  ['Single point of failure', 'One thing that, if it breaks, breaks everything.'],
])}`;

  function init(root) {
    const rows = root.querySelector('.ex-dd-rows'), sum = root.querySelector('.ex-dd-sum');
    const NAMES = Object.fromEntries(LAYERS);
    function render() {
      const on = new Set([...root.querySelectorAll('[data-l]')].filter(c => c.checked).map(c => c.dataset.l));
      let stopped = 0;
      rows.innerHTML = ATTACKS.map(([name, stops]) => {
        let blockedAt = null;
        const slices = LAYERS.filter(([k]) => on.has(k)).map(([k, n]) => {
          if (blockedAt) return `<span class="ex-slice after" title="${n}"></span>`;
          if (stops[k]) { blockedAt = k; return `<span class="ex-slice solid" title="${n}: ${stops[k]}">🛑</span>`; }
          return `<span class="ex-slice hole" title="${n}: doesn't help here"><i></i></span>`;
        }).join('');
        if (blockedAt) stopped++;
        return `<div class="ex-dd-row ${blockedAt ? 'stop' : 'thru'}"><div class="ex-dd-name">${name}</div>
          <div class="ex-dd-path"><span class="ex-dd-arrow">➤</span>${slices}<span class="ex-dd-end">${blockedAt ? '' : '💥'}</span></div>
          <div class="ex-dd-why">${blockedAt ? `Stopped by <b>${EX.link(blockedAt, NAMES[blockedAt])}</b>: ${stops[blockedAt]}.` : `<b>Gets through!</b> None of your active layers handle this one. It needs ${Object.keys(stops).map(k => EX.link(k, NAMES[k])).join(' or ')}.`}</div></div>`;
      }).join('');
      sum.innerHTML = `<div class="ex-verdict ${stopped === ATTACKS.length ? 'ok' : stopped >= 4 ? 'warn' : 'bad'}">${stopped}/${ATTACKS.length} attacks stopped with ${on.size} layer${on.size === 1 ? '' : 's'}.</div>`;
    }
    root.querySelectorAll('[data-l]').forEach(c => c.addEventListener('change', render));
    render();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🧀 Master Cheesemonger' : '🥪 Sandwich in Progress' });
  }

  EXPLAINERS.depth = { html, init };
})();
