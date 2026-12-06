/* =====================================================================
   explainers/dlp.js: "DLP: the bag check on the way out"
   ===================================================================== */
(function () {
  const esc = EX.esc;
  const luhn = d => { let s = 0; [...d].reverse().forEach((c, i) => { let n = +c; if (i % 2) { n *= 2; if (n > 9) n -= 9; } s += n; }); return s % 10 === 0; };
  const DETECTORS = [
    { id: 'card', name: '💳 Payment card number', test: t => (t.match(/\b(?:\d[ -]?){13,16}\b/g) || []).some(m => luhn(m.replace(/\D/g, ''))) },
    { id: 'ssn', name: '🪪 US Social Security number', test: t => /\b\d{3}-\d{2}-\d{4}\b/.test(t) },
    { id: 'key', name: '🗝️ Cloud secret key (AWS)', test: t => /\bAKIA[0-9A-Z]{16}\b/.test(t) },
    { id: 'label', name: '🏷️ "Confidential" label', test: t => /\b(confidential|internal only|restricted)\b/i.test(t) },
    { id: 'bulk', name: '📇 Lots of personal emails (bulk data)', test: t => (t.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || []).length >= 3 },
  ];
  const CHANNELS = {
    teams:   { name: '💬 Teams chat to a colleague', ext: false },
    emailIn: { name: '📧 Email to a colleague', ext: false },
    emailEx: { name: '📧 Email to my personal Gmail', ext: true },
    cloud:   { name: '☁️ Upload to personal Dropbox', ext: true },
    usb:     { name: '💾 Copy to a USB stick', ext: true },
  };
  const PRESETS = [
    ['🍕 Lunch?', 'Fancy pizza at 12:30? 🍕'],
    ['💳 Card numbers', 'Refund these please: 4111 1111 1111 1111 and 5500 0000 0000 0004'],
    ['🔢 An order number', 'Your order number is 1234 5678 9012 3456, thanks!'],
    ['🗝️ AWS key', 'deploy creds: AKIAIOSFODNN7EXAMPLE / wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'],
    ['🏷️ Board paper', 'CONFIDENTIAL: Q3 acquisition plan attached. Board only.'],
    ['📇 Customer list', 'ana@example.com, ben@example.org, cai@example.net, dee@example.com, eli@example.org…'],
    ['🪪 HR form', 'New starter SSN: 078-05-1120, start date Monday.'],
  ];

  const ROUNDS = [
    { html: '<p class="ex-q">Why did "1234 5678 9012 3456" <i>not</i> trigger the card detector?</p>', choices: ['It\'s not a real card number: it fails the Luhn checksum', 'DLP was turned off'], answer: 0,
      why: 'Every real card number has a built-in check digit. Good DLP checks it, so random 16-digit numbers (orders, tracking IDs) don\'t cause false alarms.' },
    { html: '<p class="ex-q">Who causes most data leaks that DLP catches?</p>', choices: ['Hollywood-style master hackers', 'Ordinary staff making mistakes or taking shortcuts'], answer: 1,
      why: 'Mostly accidental: the wrong attachment, the wrong "To:", or working from a personal account. DLP\'s best job is the "are you sure?" moment.' },
    { html: '<p class="ex-q">An employee resigns and, in their last week, uploads 40 GB to a personal cloud drive. Which tools would notice?</p>', choices: ['DLP and a CASB (cloud app security)', 'The office firewall\'s port rules'], answer: 0,
      why: 'Port 443 to Dropbox looks normal to a firewall. DLP and CASB understand <i>what</i> is being uploaded and <i>where</i>.' },
  ];

  const html = `
${EX.hero('DLP: the bag check on the way out', 'Most security checks what\'s coming <i>in</i>. <b>Data loss prevention (DLP)</b> checks what\'s going <i>out</i>: emails, uploads, USB sticks, chat. It looks for sensitive data like card numbers, ID numbers, secret keys and "confidential" documents, then warns, blocks or logs.', 5)}
${EX.tldr('DLP spots sensitive data by its <b>content</b> (patterns, checksums, labels) and its <b>destination</b> (internal vs personal email, USB, cloud). Its best trick isn\'t stopping master spies. It\'s catching the everyday mistake before it becomes a breach.')}
${EX.cast([
  ['🧳', 'The bag', 'An email, upload, file copy or chat message on its way out.'],
  ['🔎', 'The scanner', 'Detectors for card numbers, IDs, secrets, labels and bulk personal data.'],
  ['🛃', 'The customs rules', 'Policies: allow internally, warn on risky, block to personal accounts.'],
])}

<h2>Try to sneak it out</h2>
<p>Pick a message and a way to send it, or type your own.</p>
<div class="ex-sim ex-dlp">
  <div class="ex-presets">${PRESETS.map(([l, v], i) => `<button type="button" data-i="${i}">${l}</button>`).join('')}</div>
  <textarea class="field ex-dlp-in" rows="3" spellcheck="false">${esc(PRESETS[1][1])}</textarea>
  <div class="ex-seg" data-k="ch">${Object.entries(CHANNELS).map(([k, c]) => `<button type="button" data-v="${k}" class="${k === 'emailEx' ? 'on' : ''}">${c.name}</button>`).join('')}</div>
  <div class="ex-dlp-out" aria-live="polite"></div>
</div>

<h2>Where DLP lives</h2>
${EX.cards([
  ['📧 Email DLP', 'Scans outgoing mail and attachments. The most common place to start.'],
  ['💻 Endpoint DLP', 'An agent on laptops watches USB copies, printing, uploads and copy-paste.'],
  ['☁️ Cloud / CASB', 'Watches SaaS apps: who shares what, publicly, from where.'],
  ['🏷️ Labels', 'People (or auto-classification) tag documents "Confidential", and the tag travels with the file.'],
])}

${EX.game('Quick check')}

${EX.cant('What DLP can\'t do', [
  ['Stop a determined insider.', 'A phone camera pointed at the screen beats any scanner.'],
  ['Read what it can\'t see.', 'Encrypted zips, images of text and unmonitored apps slip past.'],
  ['Be quiet out of the box.', 'Untuned DLP blocks legitimate work, and people find workarounds.'],
  ['Know what\'s sensitive without help.', 'You need data classification first. You can\'t protect what you haven\'t labelled.'],
], 'DLP works best as a seatbelt for honest mistakes, plus a tripwire that tells you when something big walks out the door.')}

${EX.gloss([
  ['DLP', 'Data loss prevention. Finds sensitive data leaving, and warns, blocks or logs.'],
  ['Exfiltration', 'Data being taken out of an organisation, deliberately or by accident.'],
  ['Data classification', 'Labelling data by sensitivity: Public, Internal, Confidential, Restricted.'],
  ['Luhn check', 'The checksum built into card numbers. It stops false positives on random numbers.'],
  ['CASB', 'Cloud access security broker. Visibility and control over cloud/SaaS use.'],
  ['PII', 'Personally identifiable information: names, emails, ID numbers…'],
])}`;

  function init(root) {
    const input = root.querySelector('.ex-dlp-in'), out = root.querySelector('.ex-dlp-out');
    let ch = 'emailEx';
    function check() {
      const txt = input.value, hits = DETECTORS.filter(d => d.test(txt)), c = CHANNELS[ch];
      const serious = hits.some(h => h.id !== 'label');
      let v;
      if (!hits.length) v = ['ok', '✅ Sent. Nothing sensitive found.'];
      else if (c.ext) v = ['bad', `⛔ Blocked. Sensitive data can't go to ${c.name.replace(/^\S+\s/, '').toLowerCase()}. Your manager and the security team have been notified.`];
      else if (serious) v = ['warn', '⚠️ Warning: "This message contains sensitive data. Are you sure? Please give a business reason." (Sent, and logged.)'];
      else v = ['ok', '✅ Sent internally. The label is fine for colleagues, and the document stays tagged.'];
      out.innerHTML = `<ul class="ex-hits">${hits.length ? hits.map(h => `<li><span class="ex-cat">FOUND</span>${h.name}</li>`).join('') : '<li class="ex-muted">No detectors triggered.</li>'}</ul>
        <div class="ex-verdict ${v[0]}">${v[1]}</div>`;
      root.querySelectorAll('.ex-dlp .ex-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === ch));
    }
    input.addEventListener('input', check);
    root.querySelector('.ex-dlp .ex-presets').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { input.value = PRESETS[+b.dataset.i][1]; check(); } });
    root.querySelector('.ex-dlp .ex-seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ch = b.dataset.v; check(); } });
    check();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🛃 Head of Customs' : '🧳 Bag Checker' });
  }

  EXPLAINERS.dlp = { html, init };
})();
