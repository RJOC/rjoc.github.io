/* =====================================================================
   explainers/vpn.js: "VPN: a private tunnel through a public road"
   ===================================================================== */
(function () {
  /* Three ways to send the same login, and what each observer can see. */
  const MODES = {
    http: {
      name: '🔓 Plain HTTP', note: 'An old website with no padlock.',
      sniff: '<span class="k">GET</span> http://shop.example/login\n<span class="k">Host:</span> shop.example\n\nusername=goob&amp;<span class="hot">password=hunter2</span>',
      rows: { wifi: [1, 1, 1], isp: [1, 1, 1], vpn: null, site: [1, 1, 1] },
      say: 'Everything travels as plain text. Anyone on the café Wi-Fi can read your password as it goes past. 😱',
    },
    https: {
      name: '🔒 HTTPS', note: 'The padlock. Almost every site today.',
      sniff: '<span class="k">TLS</span> → shop.example:443   <span class="c">(site name still visible)</span>\n<span class="scr">▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒</span>',
      rows: { wifi: [1, 1, 0], isp: [1, 1, 0], vpn: null, site: [1, 1, 1] },
      say: 'The contents are scrambled, so your password is safe. But the Wi-Fi owner and your ISP can still see <i>which sites</i> you visit and when.',
    },
    vpn: {
      name: '🛡️ HTTPS + VPN', note: 'Everything goes through an encrypted tunnel first.',
      sniff: '<span class="k">WireGuard</span> → 198.51.100.20:51820   <span class="c">(just "the VPN server")</span>\n<span class="scr">▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒</span>',
      rows: { wifi: [1, 0, 0], isp: [1, 0, 0], vpn: [1, 1, 0], site: [0, 1, 1] },
      say: 'The café and your ISP only see an encrypted stream to the VPN server. But notice the new row: the <b>VPN company</b> can now see which sites you visit. You\'ve moved your trust, not removed it.',
    },
  };
  const WHO = [
    ['wifi', '☕ Person on the café Wi-Fi'],
    ['isp', '🏢 Your internet provider'],
    ['vpn', '🛡️ The VPN company'],
    ['site', '🛒 The website itself'],
  ];
  const COLS = ['Your real IP address', 'Which site you visit', 'What you type & read'];

  const ROUNDS = [
    { html: '<p class="ex-q">"With a VPN, I\'m completely anonymous online."</p>', answer: 1,
      why: 'If you log into Instagram, Instagram knows it\'s you. Cookies, accounts and browser fingerprints all still identify you. A VPN hides your IP address, not your identity.' },
    { html: '<p class="ex-q">"A VPN protects me from viruses and phishing."</p>', answer: 1,
      why: 'A VPN encrypts the road, but it doesn\'t inspect the cargo. A malicious download or a fake login page arrives through the tunnel just fine.' },
    { html: '<p class="ex-q">"The websites I visit see the VPN server\'s IP address instead of mine."</p>', answer: 0,
      why: 'Yes. Traffic leaves the tunnel at the VPN server, so that\'s the address the website sees. It\'s also how people "change country" for streaming.' },
    { html: '<p class="ex-q">"My VPN provider can\'t see what sites I visit."</p>', answer: 1,
      why: 'They can see where your traffic goes, just like your ISP could before. That\'s why the provider\'s logging policy and reputation matter so much.' },
    { html: '<p class="ex-q">"On sketchy public Wi-Fi, a VPN is a sensible extra layer."</p>', answer: 0,
      why: 'Yes. HTTPS already protects most of what you do, but a VPN also hides which sites you visit from the network owner and protects any app that isn\'t encrypted properly.' },
    { html: '<p class="ex-q">"Companies use VPNs so staff at home can reach internal systems."</p>', answer: 0,
      why: 'Yes, that\'s the original job of a VPN: putting your laptop "inside" the office network from anywhere. That\'s also why VPN gateways are a favourite target for attackers.' },
  ];

  const html = `
<header class="ex-hero">
  <div class="ex-kicker">cyber-explained / 03</div>
  <h1>VPN: a private tunnel through a public road</h1>
  <p class="ex-lead">A <b>Virtual Private Network</b> wraps everything your device sends in an encrypted tunnel that leads to a VPN server.
  Everyone along the way just sees a scrambled stream going to one place.</p>
  <div class="ex-pills"><span>Beginner</span><span>~4 min</span><span>Interactive</span></div>
</header>

<div class="ex-tldr"><b>TL;DR</b> A VPN hides <i>what</i> you're doing and <i>where</i> you're going from the local network and your internet provider,
and hides your IP address from websites. It does <b>not</b> make you anonymous, and it doesn't stop malware or phishing.
It also means you're now trusting the VPN company instead.</div>

<h2>Meet the cast</h2>
<div class="ex-cast">
  <div><span class="ex-emo">🧑‍💻</span><b>You</b><p>On free café Wi-Fi, about to log into a shop.</p></div>
  <div><span class="ex-emo">👀</span><b>The snoops</b><p>Anyone on the same Wi-Fi, the café's router, and your internet provider. They all handle your traffic.</p></div>
  <div><span class="ex-emo">🚇</span><b>The tunnel</b><p>The VPN. An armoured pipe from your laptop to a VPN server somewhere else.</p></div>
</div>

<h2>What does the snoop see?</h2>
<p>Same login, three ways of sending it. Switch between them and watch what leaks.</p>
<div class="ex-vpn">
  <div class="ex-seg" data-k="mode">${Object.entries(MODES).map(([k, m], i) => `<button type="button" data-v="${k}" class="${i === 0 ? 'on' : ''}">${m.name}</button>`).join('')}</div>
  <div class="ex-route">
    <div class="ex-hop"><span class="ex-emo">💻</span>You</div><i class="ex-pipe" data-seg="1"></i>
    <div class="ex-hop"><span class="ex-emo">☕</span>Café Wi-Fi</div><i class="ex-pipe" data-seg="1"></i>
    <div class="ex-hop"><span class="ex-emo">🏢</span>Your ISP</div><i class="ex-pipe" data-seg="1"></i>
    <div class="ex-hop ex-hop-vpn"><span class="ex-emo">🛡️</span>VPN server</div><i class="ex-pipe ex-pipe-vpn" data-seg="2"></i>
    <div class="ex-hop"><span class="ex-emo">🛒</span>shop.example</div>
  </div>
  <div class="ex-sniff"><div class="ex-sniff-h">☕ What the person on the café Wi-Fi captures:</div><pre></pre></div>
  <div class="ex-table-wrap"><table class="ex-board ex-see"><thead><tr><th>Who</th>${COLS.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody></tbody></table></div>
  <p class="ex-vpn-say"></p>
</div>

<h2>Two very different VPNs</h2>
<div class="ex-vs">
  <div><h3>🏠 Consumer / privacy VPN</h3><p class="ex-sub">An app you pay for monthly</p>
    <ul><li>Hides your browsing from public Wi-Fi and your ISP</li><li>Makes websites see a different IP and country</li><li>You're trusting the provider with everything you do</li></ul></div>
  <div><h3>🏢 Business / remote-access VPN</h3><p class="ex-sub">Your laptop "inside" the office, from anywhere</p>
    <ul><li>Lets staff reach internal apps, file shares and servers</li><li>Site-to-site VPNs join whole offices together</li><li>The VPN gateway faces the internet, so it must be patched fast</li></ul></div>
</div>

<h2>Myth or fact?</h2>
<div class="ex-game" aria-live="polite"></div>

<h2>What a VPN can't do</h2>
<ul class="ex-cant">
  <li><b>Make you anonymous.</b> Accounts, cookies and browser fingerprints still say who you are.</li>
  <li><b>Stop malware or phishing.</b> Bad stuff travels through the tunnel just as easily as good stuff.</li>
  <li><b>Remove trust.</b> It moves it. Your ISP can't see your browsing, but the VPN provider can.</li>
  <li><b>Limit what you can reach.</b> Old-style business VPNs often give access to the <i>whole</i> network once you're in.
    That's why companies are moving to "zero trust" access that checks every app separately.</li>
</ul>
<blockquote>Heads-up for companies: VPN gateways sit on the internet edge, and attackers love them. Several of the most exploited bugs of recent years were in VPN appliances. Patch them first, and put MFA in front of them.</blockquote>

<h2>Cheat sheet</h2>
<dl class="ex-gloss">
  <dt>VPN</dt><dd>Virtual Private Network. An encrypted tunnel between your device and a VPN server.</dd>
  <dt>WireGuard</dt><dd>A modern, fast, simple VPN protocol.</dd>
  <dt>OpenVPN / IPsec</dt><dd>Older, very widely used VPN protocols.</dd>
  <dt>Split tunnelling</dt><dd>Only some traffic goes through the VPN (e.g. work apps), and the rest goes direct.</dd>
  <dt>Kill switch</dt><dd>Blocks the internet if the VPN drops, so nothing leaks out unprotected.</dd>
  <dt>DNS leak</dt><dd>When your device still asks your ISP for website addresses, revealing where you're going despite the VPN.</dd>
  <dt>Zero trust (ZTNA)</dt><dd>The successor to the office VPN. It checks who you are and which app you want, every time, instead of letting you onto the whole network.</dd>
</dl>`;

  function init(root) {
    const pre = root.querySelector('.ex-sniff pre'), tbody = root.querySelector('.ex-see tbody'), say = root.querySelector('.ex-vpn-say');
    const vpnBox = root.querySelector('.ex-vpn');
    function render(mode) {
      const m = MODES[mode];
      root.querySelectorAll('.ex-vpn .ex-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === mode));
      vpnBox.dataset.mode = mode;
      pre.innerHTML = m.sniff;
      tbody.innerHTML = WHO.map(([k, label]) => {
        const row = m.rows[k];
        return `<tr class="${row ? '' : 'na'}"><th>${label}</th>${COLS.map((_, i) => `<td>${row ? (row[i] ? '<span class="see">👁️ sees it</span>' : '<span class="hid">🙈 hidden</span>') : '<span class="ex-muted">not involved</span>'}</td>`).join('')}</tr>`;
      }).join('');
      say.innerHTML = m.say;
    }
    root.querySelector('.ex-vpn .ex-seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) render(b.dataset.v); });
    render('http');

    EX.quiz(root.querySelector('.ex-game'), ROUNDS, {
      label: 'Claim', choices: ['✅ Fact', '❌ Myth'],
      rank: (s, n) => s === n ? '🏆 Tunnel Engineer' : s >= 4 ? '🚇 Frequent Commuter' : s >= 2 ? '🙂 Learner Driver' : '📢 VPN Ad Believer',
      outro: 'VPNs are useful tools with a very specific job. Most of the internet already uses HTTPS. The VPN mainly hides the "where".',
    });
  }

  EXPLAINERS.vpn = { html, init };
})();
