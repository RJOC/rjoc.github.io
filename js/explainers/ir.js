/* =====================================================================
   explainers/ir.js: "Incident response: the fire drill"
   ===================================================================== */
(function () {
  const scene = (time, stage, text) => `<div class="ex-ir-scene"><span class="ex-ir-time">${time}</span><span class="ex-ir-stage">${stage}</span><p>${text}</p></div>`;
  const ROUNDS = [
    { html: scene('02:14', 'Detect &amp; analyse', 'The on-call phone rings. Files on the file server <code>FS-02</code> are being renamed to <code>.locked</code>, and a <code>README_DECRYPT.txt</code> has appeared. What do you do first?'),
      choices: ['Reboot the server, that usually fixes things', 'Confirm it\'s real, start an incident log, and call the incident lead', 'Email all staff right away'], answer: 1,
      why: 'Confirm, write down everything with timestamps from minute one, and get the right people in. Rebooting can destroy evidence and won\'t stop the attacker.' },
    { html: scene('02:31', 'Contain', 'It\'s real: encryption is spreading from FS-02. What now?'),
      choices: ['Isolate FS-02 from the network (EDR isolation or unplug the cable), but leave it powered on', 'Power it off and wipe it immediately', 'Leave it alone, we need those files'], answer: 0,
      why: 'Cut it off so it can\'t spread, but keep it running: memory holds clues (and sometimes keys). Wiping destroys the evidence you need to find out how they got in.' },
    { html: scene('03:05', 'Scope', 'The EDR timeline shows the attacker logged in with the service account <code>svc-deploy</code>.'),
      choices: ['Reset only your own password', 'Disable svc-deploy, reset its credentials and check everywhere else it logged in', 'It\'s just a service account, ignore it'], answer: 1,
      why: 'Find every foothold: the account, where it was used, other machines with the same activity. Kick them out of all of them at once, or they come straight back.' },
    { html: scene('03:40', 'Communicate', 'Leadership needs updates every hour. How do you talk to the response team?'),
      choices: ['The usual company email and chat', 'An out-of-band channel: a phone bridge or a separate chat the attacker can\'t see', 'A post on social media'], answer: 1,
      why: 'If the attacker has admin access, they may be reading your email. Use a separate channel, and loop in legal (regulators may need telling, e.g. within 72 hours under GDPR).' },
    { html: scene('Day 2', 'Eradicate &amp; recover', 'The hole is found (an unpatched VPN) and closed. Time to bring the files back.'),
      choices: ['Pay the ransom, it\'s faster', 'Restore last night\'s backup straight away', 'Restore from a backup taken before the attacker got in, after checking it\'s clean'], answer: 2,
      why: 'The attacker may have been inside for weeks, so last night\'s backup could include their backdoor. Restore from a known-clean point, with the hole patched first.' },
    { html: scene('Week 2', 'Lessons learned', 'Everything\'s back. What happens now?'),
      choices: ['Find out who clicked and discipline them', 'A blameless review: what failed, what worked, fix it and update the playbook', 'Nothing, it\'s over'], answer: 1,
      why: 'Blame makes people hide mistakes next time. A blameless review leads to fixes (patch faster, MFA on the VPN, better alerts) that stop it happening again.' },
  ];

  const html = `
${EX.hero('Incident response: the fire drill', 'Every building has a fire plan: who calls whom, where to meet, who checks the floors. <b>Incident response (IR)</b> is the same for cyber attacks. When the alarm goes off at 2 am, nobody should be making the plan up on the spot.', 6, 'Intermediate')}
${EX.tldr('Have a plan <i>before</i> you need it: roles, contacts, playbooks and practice. When it happens, the order is <b>detect → contain → eradicate → recover → learn</b>. Contain first, preserve evidence, communicate out-of-band, and restore from clean backups.')}
${EX.cast([
  ['🧯', 'The incident lead', 'Runs the response and makes the calls. One person, clearly in charge.'],
  ['🔬', 'The responders', 'Security, IT, often an outside IR firm. They investigate and clean up.'],
  ['📣', 'Everyone else', 'Leadership, legal, PR, HR, insurers, sometimes regulators and police.'],
])}

<h2>The lifecycle</h2>
${EX.steps([
  ['Prepare', 'Plans, contact lists (on paper too!), logging, backups, practice drills.'],
  ['Detect &amp; analyse', 'Is it real? What is it? How bad? Start the incident log.'],
  ['Contain', 'Stop the spread: isolate machines, disable accounts, block IPs.'],
  ['Eradicate', 'Remove the attacker completely: malware, backdoors, stolen credentials.'],
  ['Recover', 'Restore from clean backups and watch closely for their return.'],
  ['Learn', 'A blameless review, then fix the gaps and update the playbook.'],
])}

${EX.game('Tabletop: ransomware at 2 am', 'Companies practise with "tabletop exercises", walking through a scenario around a table. Your turn. It\'s 2:14 am…')}

<h2>The go-bag (prepare before it happens)</h2>
${EX.cards([
  ['📇 Offline contact list', 'Phone numbers for the team, IR firm, insurer and lawyers, printed out, because email may be down.'],
  ['📘 Playbooks', 'Step-by-step plans for the likely cases: ransomware, phishing, data leak, lost laptop.'],
  ['📜 Logs that go back far enough', 'Attackers are often inside for weeks. You need logs from before the alarm went off. See ' + EX.link('siem', 'SIEM') + '.'],
  ['💾 Tested, offline backups', 'The thing that decides whether you pay a ransom. See ' + EX.link('backups', 'backups') + '.'],
  ['⚖️ Legal &amp; regulators', 'Know your notification deadlines (e.g. 72 hours for a GDPR breach) before the clock starts.'],
  ['🤝 Retainer', 'An IR firm already on contract, so you\'re not negotiating prices at 3 am.'],
])}

${EX.cant('Common IR mistakes', [
  ['Wiping too early.', 'You destroy the evidence of how they got in, so they get in again.'],
  ['Partial clean-up.', 'Kicking the attacker out of one machine while they still hold 5 other footholds.'],
  ['Talking on hacked channels.', 'Discussing the response over email the attacker is reading.'],
  ['Never practising.', 'A plan nobody has rehearsed fails at the first surprise.'],
], 'You can\'t choose whether you\'ll have an incident. You can choose whether you\'ve practised for it.')}

${EX.gloss([
  ['Incident', 'A security event that actually harms, or threatens, the organisation.'],
  ['Playbook / runbook', 'Pre-written steps for a specific type of incident.'],
  ['Tabletop exercise', 'A discussion-based practice run of a realistic scenario.'],
  ['Containment', 'Stopping an incident from spreading or getting worse.'],
  ['Dwell time', 'How long an attacker was inside before being detected.'],
  ['Forensics', 'Collecting and analysing evidence in a way that holds up later.'],
  ['NIST SP 800-61', 'The widely used US guide to computer incident handling.'],
])}`;

  function init(root) {
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, {
      label: 'Decision',
      rank: (s, n) => s === n ? '🧯 Incident Commander' : s >= 4 ? '🚒 Seasoned Responder' : s >= 2 ? '🔦 On-call Rookie' : '🔥 Made It Worse',
      outro: 'Real incidents are messier, but the order holds: contain, preserve evidence, find every foothold, recover clean, learn.',
    });
  }

  EXPLAINERS.ir = { html, init };
})();
