/* =====================================================================
   explainers/cspm.js: "CSPM: a building inspector for your cloud"
   ===================================================================== */
(function () {
  const esc = EX.esc;
  /* [icon, type, name, config lines, bad?, severity, explanation] */
  const RES = [
    ['🪣', 'Storage bucket', 'marketing-website-assets', ['public_read: true', 'contents: logos, images, CSS'], false, '',
      'Fine! It hosts the public website\'s images, so being public is the whole point. Context matters: good CSPM tools let you mark this as intended.'],
    ['🪣', 'Storage bucket', 'customer-exports-2024', ['public_read: true', 'contents: 214 CSV files'], true, 'Critical',
      'Customer data readable by anyone with the URL. This exact mistake causes many of the biggest cloud data leaks.'],
    ['🚪', 'Security group', 'web-sg', ['inbound: 0.0.0.0/0 → 443', 'attached to: load balancer'], false, '',
      'Fine: a public website must accept HTTPS from everyone.'],
    ['🚪', 'Security group', 'admin-sg', ['inbound: 0.0.0.0/0 → 22 (SSH)', 'attached to: 6 servers'], true, 'High',
      'SSH open to the whole internet. Bots will hammer it within minutes. Restrict it to the VPN or use a bastion or session manager.'],
    ['👑', 'Root account', 'root@company', ['mfa_enabled: false', 'last_used: 3 days ago'], true, 'Critical',
      'The all-powerful root account with no MFA, and it\'s being used day to day. Add MFA (a hardware key), lock it away, and use normal admin roles instead.'],
    ['🗄️', 'Database', 'orders-db', ['encrypted_at_rest: false', 'publicly_accessible: false'], true, 'Medium',
      'Not public (good), but unencrypted. A leaked snapshot or disk would expose everything. Turn on encryption with a KMS key.'],
    ['🗝️', 'Access key', 'ci-deploy', ['age: 412 days', 'permissions: AdministratorAccess'], true, 'High',
      'A long-lived key with full admin rights. If it ever leaks (e.g. committed to GitHub), it\'s game over. Rotate it, cut its permissions, and prefer short-lived credentials.'],
    ['📜', 'Audit logging', 'cloudtrail-main', ['enabled: true', 'all_regions: true', 'log_file_validation: true'], false, '',
      'Fine: every API call in every region is logged and tamper-evident. Exactly what you\'ll need in an investigation.'],
    ['🖥️', 'Virtual machine', 'build-runner-01', ['public_ip: none', 'os_patches: current', 'disk_encrypted: true'], false, '',
      'Fine: private, patched and encrypted.'],
  ];

  const ROUNDS = [
    { html: '<p class="ex-q">In the cloud, who is responsible for configuring your storage buckets correctly?</p>', choices: ['The cloud provider', 'You, the customer'], answer: 1,
      why: 'The <b>shared responsibility model</b>: the provider secures the cloud (data centres, hardware, hypervisors). You secure what you put <i>in</i> it, including configuration and access.' },
    { html: '<p class="ex-q">What causes most cloud breaches?</p>', choices: ['Hackers breaking the cloud provider\'s encryption', 'Customer misconfigurations and leaked credentials'], answer: 1,
      why: 'Public buckets, over-permissive access and leaked keys, not exotic hacks. That\'s exactly what CSPM hunts for.' },
    { html: '<p class="ex-q">Best place to catch a misconfiguration?</p>', choices: ['Before deployment, by scanning the infrastructure-as-code', 'In next year\'s audit'], answer: 0,
      why: '"Shift left": scan Terraform or CloudFormation in the pull request, and the mistake never reaches production. CSPM then catches whatever drifts later.' },
  ];

  const html = `
${EX.hero('CSPM: a building inspector for your cloud', 'Cloud platforms let anyone create servers, databases and storage in seconds, and misconfigure them just as fast. <b>Cloud Security Posture Management (CSPM)</b> is a building inspector that walks every room of your cloud accounts, all day, checking for open windows and unlocked doors.', 5, 'Intermediate')}
${EX.tldr('Most cloud breaches aren\'t clever hacks. They\'re <b>misconfigurations</b>: public storage, SSH open to the internet, no MFA on root, old admin keys. CSPM continuously scans your cloud settings against best practice and tells you what to fix, ideally before an attacker\'s scanner finds it.')}
${EX.cast([
  ['☁️', 'The building', 'Your cloud accounts: thousands of resources, created by many teams.'],
  ['📋', 'The building code', 'Best-practice benchmarks like the CIS Benchmarks, plus your own policies.'],
  ['🕵️', 'The inspector', 'CSPM: reads every setting via the cloud APIs and flags what breaks the code.'],
])}

<h2>Inspect the cloud</h2>
<p>Here are 9 resources from a real-looking cloud account. Click the ones you think are <b>misconfigured</b>, then run the scan. Careful: some things that look scary are fine.</p>
<div class="ex-sim ex-cs">
  <div class="ex-cs-grid">${RES.map(([e, type, name, cfg], i) => `<button type="button" class="ex-cs-res" data-i="${i}">
    <div class="ex-cs-h"><span>${e} ${type}</span><span class="ex-cs-flag">🚩</span></div><b>${esc(name)}</b>
    <code>${cfg.map(esc).join('<br>')}</code><div class="ex-cs-why"></div></button>`).join('')}</div>
  <div class="ex-cs-btns"><button type="button" class="btn primary ex-cs-scan">🔍 Run CSPM scan</button><button type="button" class="btn ex-cs-reset">↺ Reset</button></div>
  <div class="ex-cs-out" aria-live="polite"></div>
</div>

<h2>The shared responsibility model</h2>
${EX.vs(
  { h: '☁️ The cloud provider secures…', sub: 'Security OF the cloud', items: ['Data centres and physical security', 'Hardware, networks and hypervisors', 'The managed services themselves'] },
  { h: '🧑‍💻 You secure…', sub: 'Security IN the cloud', items: ['Who has access (identities and keys)', 'Configuration: public or private, open ports, encryption', 'Your data, apps and operating systems'] },
)}

${EX.game('Quick check')}

${EX.cant('What CSPM can\'t do', [
  ['Understand your intent.', 'It can\'t know the public bucket is <i>meant</i> to be public. Expect tuning and exceptions.'],
  ['Fix things by itself (safely).', 'Auto-remediation can break production. Most teams start with alerts and tickets.'],
  ['See inside workloads.', 'Malware running inside a VM is a job for workload protection and ' + EX.link('edr', 'EDR') + '. CSPM checks the settings around it.'],
], 'In the cloud, one checkbox can publish your customer database to the world. Something needs to watch the checkboxes.')}

${EX.gloss([
  ['CSPM', 'Cloud security posture management. Continuous scanning of cloud configuration.'],
  ['CNAPP', 'Cloud-native application protection platform: CSPM plus workload, identity and code scanning in one.'],
  ['Shared responsibility', 'The split of security duties between the cloud provider and the customer.'],
  ['IAM', 'Identity and access management: users, roles and permissions in the cloud.'],
  ['Infrastructure as code (IaC)', 'Cloud setup written as code (Terraform…), which can be scanned before deployment.'],
  ['Drift', 'When live settings slowly stop matching what was approved.'],
  ['CIS Benchmarks', 'Free, widely used security configuration checklists.'],
])}`;

  function init(root) {
    const cards = [...root.querySelectorAll('.ex-cs-res')], out = root.querySelector('.ex-cs-out');
    let scanned = false;
    root.querySelector('.ex-cs-grid').addEventListener('click', e => {
      const b = e.target.closest('.ex-cs-res'); if (!b || scanned) return;
      b.classList.toggle('flagged');
    });
    root.querySelector('.ex-cs-scan').addEventListener('click', () => {
      scanned = true; let right = 0;
      cards.forEach((c, i) => {
        const [, , , , bad, sev, why] = RES[i], flagged = c.classList.contains('flagged'), ok = flagged === bad;
        if (ok) right++;
        c.classList.add(bad ? 'is-bad' : 'is-ok', ok ? 'you-right' : 'you-wrong');
        c.querySelector('.ex-cs-why').innerHTML = `<span class="ex-auth ${bad ? 'bad' : 'ok'}">${bad ? sev.toUpperCase() : 'OK'}</span> ${ok ? '' : flagged ? '<i>(you flagged this)</i> ' : '<i>(you missed this)</i> '}${why}`;
      });
      const bads = RES.filter(r => r[4]).length;
      out.innerHTML = `<div class="ex-verdict ${right === RES.length ? 'ok' : right >= 7 ? 'warn' : 'bad'}">You judged ${right}/${RES.length} correctly. The scanner found ${bads} misconfigurations in about 2 seconds, and re-checks every few minutes.</div>`;
    });
    root.querySelector('.ex-cs-reset').addEventListener('click', () => {
      scanned = false; out.innerHTML = '';
      cards.forEach(c => { c.className = 'ex-cs-res'; c.querySelector('.ex-cs-why').innerHTML = ''; });
    });
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '☁️ Cloud Inspector' : '🌥️ Cloud Spotter' });
  }

  EXPLAINERS.cspm = { html, init };
})();
