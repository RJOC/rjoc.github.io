/* =====================================================================
   explainers/email.js: "Email security: checking the wax seal"
   ===================================================================== */
(function () {
  const esc = EX.esc;

  /* Five emails that all claim to be from a bank. spf/dkim: pass | fail | none. `aligned` = the domain that
     passed SPF/DKIM is the same as the From: domain. DMARC passes if either aligned check passes. */
  const MAILS = [
    { id: 'real', tab: '✉️ The real thing', fromName: 'Bank of Example', from: 'alerts@bank.example', via: 'mail.bank.example (the bank\'s own server)',
      subject: 'Your monthly statement is ready', body: 'Hi G00834, your December statement is ready to view in online banking.',
      spf: 'pass', dkim: 'pass', aligned: true,
      story: 'Sent by a server listed in the bank\'s SPF record, and carrying the bank\'s DKIM signature. Everything checks out.' },
    { id: 'spoof', tab: '🎭 Straight-up spoof', fromName: 'Bank of Example', from: 'alerts@bank.example', via: 'vps-4471.cheap-host.example (some rented server)',
      subject: '⚠️ Unusual sign-in, verify now', body: 'We blocked a sign-in attempt. Verify your account within 24 hours or it will be suspended: http://bank-example.verify-id.example',
      spf: 'fail', dkim: 'none', aligned: true,
      story: 'Email lets anyone <i>type</i> any From address. But this server isn\'t on the bank\'s SPF list and there\'s no bank signature, so DMARC fails.' },
    { id: 'fwd', tab: '📨 Forwarded', fromName: 'Bank of Example', from: 'alerts@bank.example', via: 'lists.university.example (a forwarding mailing list)',
      subject: 'Your monthly statement is ready', body: 'Hi G00834, your December statement is ready to view in online banking.',
      spf: 'fail', dkim: 'pass', aligned: true,
      story: 'Forwarding means a different server delivered it, so SPF fails. But the DKIM wax seal survived the trip unbroken, and one aligned pass is enough for DMARC. That\'s why you want both.' },
    { id: 'look', tab: '👯 Lookalike domain', fromName: 'Bank of Example', from: 'alerts@bank-example-secure.example', via: 'mail.bank-example-secure.example (the attacker\'s server)',
      subject: '⚠️ Unusual sign-in, verify now', body: 'We blocked a sign-in attempt. Verify your account within 24 hours: https://bank-example-secure.example/login',
      spf: 'pass', dkim: 'pass', aligned: true, phish: true,
      story: 'Every check passes, because the attacker <b>owns</b> bank-example-secure.example and set up SPF, DKIM and DMARC properly. These checks prove <i>which domain</i> sent it, not that the sender is nice.' },
    { id: 'name', tab: '🏷️ Fake display name', fromName: 'Bank of Example Security', from: 'bank.security.team@freemail.example', via: 'smtp.freemail.example (a free email provider)',
      subject: 'Action required on your account', body: 'Please reply with your account number and the code we just texted you so we can secure your account.',
      spf: 'pass', dkim: 'pass', aligned: true, phish: true,
      story: 'A free email account with a convincing <i>display name</i>. The checks pass for freemail.example, which is genuinely who sent it. Many phones only show the name, not the address.' },
  ];
  const POLICIES = { none: 'p=none (just report)', quarantine: 'p=quarantine (send to spam)', reject: 'p=reject (bounce it)' };

  const ROUNDS = [
    { html: `<div class="ex-mini"><div><b>From:</b> IT Helpdesk &lt;it-support@yourcompany-helpdesk.example&gt;</div><div><b>Subject:</b> Your password expires in 2 hours</div><p>Click here to keep your current password: <u>https://yourcompany-helpdesk.example/keep</u></p></div>`,
      answer: 0, why: 'Urgency, a "keep your password" link, and a domain that\'s <i>almost</i> your company\'s. Classic credential phishing.' },
    { html: `<div class="ex-mini"><div><b>From:</b> GitHub &lt;noreply@github.com&gt;</div><div><b>Subject:</b> [GitHub] A new SSH key was added to your account</div><p>If you did this, you can ignore this email. If not, review your keys in your account settings.</p></div>`,
      answer: 1, why: 'Real domain, no link demanding action, and it tells you to go check your account yourself. That\'s what genuine security alerts look like. (When in doubt, open the site yourself rather than clicking.)' },
    { html: `<div class="ex-mini"><div><b>From:</b> Sarah Chen (CEO) &lt;sarah.chen.ceo@freemail.example&gt;</div><div><b>Subject:</b> Quick favour, confidential</div><p>Are you at your desk? I need you to buy 5 gift cards for a client. I'm in a meeting, just reply here. Don't tell anyone yet.</p></div>`,
      answer: 0, why: 'CEO fraud / business email compromise: authority, secrecy, urgency, gift cards, and a personal email address. Verify through a different channel, like calling her.' },
    { html: `<div class="ex-mini"><div><b>From:</b> Payroll &lt;payroll@yourcompany.example&gt; <span class="ex-auth ok">DMARC: pass</span></div><div><b>Subject:</b> Updated bank details for your salary</div><p>Please confirm your new bank details by replying with your account number.</p></div>`,
      answer: 0, why: 'It passed DMARC… because it really was sent from your company\'s mail. A <b>hacked internal mailbox</b> passes every check. Asking for bank details by email is the red flag.' },
  ];

  const html = `
<header class="ex-hero">
  <div class="ex-kicker">cyber-explained / 05</div>
  <h1>Email security: checking the wax seal</h1>
  <p class="ex-lead">Email was invented in the 1970s with no way to prove who sent a message. Anyone can type
  <code>From: ceo@yourcompany.com</code>. <b>SPF, DKIM and DMARC</b> bolt the proof on afterwards, and <b>email security gateways</b> scan what's inside.</p>
  <div class="ex-pills"><span>Beginner</span><span>~6 min</span><span>Interactive</span></div>
</header>

<div class="ex-tldr"><b>TL;DR</b> <b>SPF</b> = the list of post offices allowed to send your mail. <b>DKIM</b> = a tamper-proof wax seal on each letter.
<b>DMARC</b> = your instructions for letters that fail both (report, spam or bounce). Together they stop people faking <i>your exact domain</i>,
but not lookalike domains or hacked real accounts.</div>

<h2>Meet the cast</h2>
<div class="ex-cast">
  <div><span class="ex-emo">📮</span><b>SPF: the post office list</b><p>A public note saying "only these servers send mail for bank.example".</p></div>
  <div><span class="ex-emo">🔏</span><b>DKIM: the wax seal</b><p>Each email is signed with the domain's private key. If the seal is broken or missing, something's off.</p></div>
  <div><span class="ex-emo">📜</span><b>DMARC: the instructions</b><p>"If a letter claiming to be from us fails, put it in spam (or bin it), and send us a report."</p></div>
</div>

<h2>Inside the mailroom</h2>
<p>Five emails all claim to be from your bank. Pick one to see how the receiving mail server checks it, then change the bank's DMARC policy.</p>
<div class="ex-mail">
  <div class="ex-seg" data-k="mail">${MAILS.map((m, i) => `<button type="button" data-v="${m.id}" class="${i === 0 ? 'on' : ''}">${m.tab}</button>`).join('')}</div>
  <div class="ex-mail-grid">
    <div class="ex-client"></div>
    <div class="ex-checks">
      <div class="ex-policy">bank.example's DMARC policy:
        ${Object.entries(POLICIES).map(([k, v]) => `<label><input type="radio" name="ex-dmarc" value="${k}" ${k === 'reject' ? 'checked' : ''}> ${v}</label>`).join('')}
      </div>
      <div class="ex-check-list" aria-live="polite"></div>
    </div>
  </div>
</div>

<h2>Where these live: DNS</h2>
<p>All three are just public text records published in the domain's DNS, so anyone can look them up. Here's what bank.example might publish:</p>
<div class="ex-dns">
  <div><code><span class="n">bank.example</span> TXT "<b>v=spf1</b> ip4:192.0.2.10 include:_spf.mailhost.example <b>-all</b>"</code>
    <p><b>SPF:</b> mail for bank.example comes from 192.0.2.10 or our email provider. <code>-all</code> = anything else is a fake.</p></div>
  <div><code><span class="n">s1._domainkey.bank.example</span> TXT "<b>v=DKIM1</b>; k=rsa; p=MIIBIjANBgkqh…"</code>
    <p><b>DKIM:</b> the public key for checking our wax seals. <code>s1</code> is the "selector", so one domain can have several keys.</p></div>
  <div><code><span class="n">_dmarc.bank.example</span> TXT "<b>v=DMARC1</b>; <b>p=reject</b>; rua=mailto:dmarc@bank.example"</code>
    <p><b>DMARC:</b> reject anything that fails, and email us daily reports of who's sending as us.</p></div>
</div>
<p class="ex-muted">Tip: most organisations start at <code>p=none</code> to watch the reports, fix their legit senders (newsletters, invoicing tools…), then move up to <code>quarantine</code> and <code>reject</code>.</p>

<h2>The gateway: scanning the contents</h2>
<div class="ex-cards">
  <div><b>🧪 Attachment sandboxing</b><p>Opens attachments in a throwaway virtual machine to see if they do anything nasty before you get them.</p></div>
  <div><b>🔗 Link rewriting</b><p>Wraps every link so it's checked again <i>when you click</i>. Attackers often make a link go bad hours after sending.</p></div>
  <div><b>🏷️ "External" banners</b><p>"⚠️ This email came from outside the organisation." Simple, and it ruins a lot of "CEO" scams.</p></div>
  <div><b>🧠 Behaviour &amp; AI</b><p>Spots unusual patterns, like a "supplier" suddenly changing bank details or a first-time sender using urgent language.</p></div>
</div>

<h2>Phish or legit?</h2>
<div class="ex-game" aria-live="polite"></div>

<h2>What email security can't catch</h2>
<ul class="ex-cant">
  <li><b>Lookalike domains.</b> <code>bank-example-secure.example</code> can pass SPF, DKIM and DMARC perfectly. It's just not the bank.</li>
  <li><b>Hacked real accounts.</b> Mail from a supplier's compromised mailbox is genuinely from them, and passes everything.</li>
  <li><b>Display names.</b> "Bank Security" &lt;anything@freemail.example&gt; is allowed. The name field is just text.</li>
  <li><b>Humans in a hurry.</b> In the end, someone decides whether to click. Training, external banners and ${EX.link('mfa', 'MFA')} (so a stolen password isn't game over) all help.</li>
</ul>
<blockquote>SPF, DKIM and DMARC protect <i>your</i> domain from being faked. Set them up on every domain you own, even ones that never send email (with <code>v=spf1 -all</code> and <code>p=reject</code>).</blockquote>

<h2>Cheat sheet</h2>
<dl class="ex-gloss">
  <dt>SPF</dt><dd>Sender Policy Framework. The list of servers allowed to send mail for a domain.</dd>
  <dt>DKIM</dt><dd>DomainKeys Identified Mail. A cryptographic signature proving the domain sent it and nobody changed it.</dd>
  <dt>DMARC</dt><dd>Tells receivers what to do when SPF and DKIM fail for your domain (none / quarantine / reject), and sends you reports.</dd>
  <dt>Alignment</dt><dd>The domain that passed SPF or DKIM must match the From: address people actually see.</dd>
  <dt>SEG</dt><dd>Secure Email Gateway. Scans mail for malware, bad links and impersonation.</dd>
  <dt>BEC</dt><dd>Business Email Compromise. Fake (or hacked) "boss" or "supplier" emails asking for money or data.</dd>
  <dt>BIMI</dt><dd>Shows your logo next to emails in some inboxes, but only if you enforce DMARC.</dd>
</dl>`;

  function init(root) {
    const client = root.querySelector('.ex-client'), checks = root.querySelector('.ex-check-list');
    let cur = 'real';
    const badge = (r) => `<span class="ex-auth ${r === 'pass' ? 'ok' : r === 'fail' ? 'bad' : 'none'}">${r.toUpperCase()}</span>`;
    function render() {
      const m = MAILS.find(x => x.id === cur), pol = root.querySelector('input[name="ex-dmarc"]:checked').value;
      const isBankDomain = m.from.endsWith('@bank.example');
      const dmarc = (m.spf === 'pass' && m.aligned) || (m.dkim === 'pass' && m.aligned) ? 'pass' : 'fail';
      // DMARC policy only applies to the bank's own domain. Lookalikes publish their own (passing) records.
      const [fateTxt, fateCls] =
        dmarc === 'pass' ? (m.phish ? ['📥 Delivered to the inbox… but it\'s a phish', 'bad'] : ['📥 Delivered to the inbox', 'ok'])
        : { none: ['📥 Delivered… but it\'s fake! (p=none only reports it)', 'bad'],
            quarantine: ['🗑️ Sent to the spam folder', 'warn'],
            reject: ['⛔ Rejected: never delivered', 'ok'] }[isBankDomain ? pol : 'none'];
      root.querySelectorAll('.ex-mail .ex-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === cur));
      client.innerHTML = `<div class="ex-client-bar"><span></span><span></span><span></span><b>Inbox</b></div>
        <div class="ex-client-head"><div class="ex-avatar">${esc(m.fromName[0])}</div><div><b>${esc(m.fromName)}</b><small>&lt;${esc(m.from)}&gt;</small></div></div>
        <div class="ex-client-subj">${esc(m.subject)}</div><p class="ex-client-body">${esc(m.body)}</p>
        <div class="ex-hdr"><span>Received: from ${esc(m.via)}</span><span>Authentication-Results: spf=${m.spf}; dkim=${m.dkim}; dmarc=${dmarc}</span></div>`;
      checks.innerHTML = `
        <div class="ex-check"><span>📮 SPF</span>${badge(m.spf)}<small>${m.spf === 'pass' ? 'Sending server is on the domain\'s list' : 'This server isn\'t on the list'}</small></div>
        <div class="ex-check"><span>🔏 DKIM</span>${badge(m.dkim)}<small>${m.dkim === 'pass' ? 'Wax seal intact' : m.dkim === 'none' ? 'No seal at all' : 'Seal broken'}</small></div>
        <div class="ex-check"><span>📜 DMARC</span>${badge(dmarc)}<small>${dmarc === 'pass' ? 'At least one check passed for the From: domain' : `Both failed. ${isBankDomain ? `Policy is ${pol}` : 'No policy applies'}`}</small></div>
        <div class="ex-verdict ${fateCls}">${fateTxt}</div>
        <p class="ex-sim-story">${m.story}</p>`;
    }
    root.querySelector('.ex-mail .ex-seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { cur = b.dataset.v; render(); } });
    root.querySelectorAll('input[name="ex-dmarc"]').forEach(x => x.addEventListener('change', render));
    render();

    EX.quiz(root.querySelector('.ex-game'), ROUNDS, {
      label: 'Email', choices: ['🎣 Phish', '✅ Legit'],
      rank: (s, n) => s === n ? '🏆 Human Firewall' : s >= 3 ? '🔍 Sharp Eyes' : s >= 2 ? '🙂 Getting There' : '🐟 Hooked',
      outro: 'When in doubt, don\'t click. Go to the site or call the person through a channel you already trust.',
    });
  }

  EXPLAINERS.email = { html, init };
})();
