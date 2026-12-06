/* =====================================================================
   explainers/firewall.js: "Firewall: the gate guard with a clipboard"
   ===================================================================== */
(function () {
  const esc = EX.esc;

  /* The rule puzzle. Sources: internet | lan | vpn. Destinations: web | db | pc | internet. port: number | 'any'.
     The starting rules have three mistakes (and so does the default). */
  const START_RULES = [
    { act: 'allow', src: 'any', dst: 'web', port: 443,  note: 'HTTPS for customers' },
    { act: 'allow', src: 'any', dst: 'web', port: 80,   note: 'HTTP (redirects to HTTPS)' },
    { act: 'allow', src: 'any', dst: 'any', port: 3389, note: 'Remote desktop. TEMPORARY!! (Dave, 2019)' },
    { act: 'deny',  src: 'any', dst: 'any', port: 22,   note: 'No SSH from outside' },
    { act: 'allow', src: 'vpn', dst: 'any', port: 22,   note: 'Admins can SSH in over the VPN' },
    { act: 'allow', src: 'lan', dst: 'internet', port: 'any', note: 'Staff can browse the web' },
  ];
  const START_DEFAULT = 'allow';
  const NAMES = { any: 'any', internet: '🌐 internet', lan: '🏢 office LAN', vpn: '🔐 VPN users', web: '🖥️ web server', db: '🗄️ database', pc: '💻 office PCs' };
  const PORTS = { 22: 'SSH', 80: 'HTTP', 443: 'HTTPS', 445: 'SMB', 3306: 'MySQL', 3389: 'RDP' };
  const TRAFFIC = [
    { who: '🛍️ Customer',          src: 'internet', dst: 'web', port: 443,  want: 'allow', why: 'Customers need the website.' },
    { who: '🛍️ Customer (old link)', src: 'internet', dst: 'web', port: 80,   want: 'allow', why: 'Old http:// links should still work (and get redirected).' },
    { who: '🤖 RDP scanner',       src: 'internet', dst: 'pc',  port: 3389, want: 'deny',  why: 'Remote desktop open to the internet is a top way ransomware gangs get in.' },
    { who: '🤖 SSH password bot',  src: 'internet', dst: 'web', port: 22,   want: 'deny',  why: 'Bots try SSH logins all day long.' },
    { who: '👩‍💻 Admin on VPN',      src: 'vpn',      dst: 'web', port: 22,   want: 'allow', why: 'Admins need to manage the server, but only through the VPN.' },
    { who: '🧑‍💼 Staff browsing',    src: 'lan',      dst: 'internet', port: 443, want: 'allow', why: 'People need the internet to work.' },
    { who: '🪱 Worm',              src: 'internet', dst: 'pc',  port: 445,  want: 'deny',  why: 'File sharing (SMB) exposed to the internet is how WannaCry spread.' },
    { who: '🕵️ Database prober',   src: 'internet', dst: 'db',  port: 3306, want: 'deny',  why: 'Databases should never be reachable from the internet.' },
  ];
  const matches = (r, t) => (r.src === 'any' || r.src === t.src) && (r.dst === 'any' || r.dst === t.dst) && (r.port === 'any' || r.port === t.port);

  const ROUNDS = [
    { q: 'Rule: ALLOW  any → web-server  port 443\nPacket: 203.0.113.9 → web-server:443', choices: ['✅ Allowed', '🚫 Blocked'], answer: 0,
      why: 'It matches the rule exactly: HTTPS to the web server, from anyone.' },
    { q: 'Rules: 1. DENY  any → any  port 22\n       2. ALLOW vpn → any  port 22\nPacket: VPN user → server:22', choices: ['✅ Allowed', '🚫 Blocked'], answer: 1,
      why: 'Rules are read top to bottom and the <b>first match wins</b>. Rule 1 matches, so rule 2 is never reached.' },
    { q: 'You visit a website. The site\'s reply comes back to your laptop.\nThere is no rule allowing inbound traffic from that site.', choices: ['✅ Allowed', '🚫 Blocked'], answer: 0,
      why: 'A <b>stateful</b> firewall remembers that you started the conversation, so replies are let back in automatically.' },
    { q: 'Rules: (none match)\nDefault policy: DENY\nPacket: internet → office-pc:445', choices: ['✅ Allowed', '🚫 Blocked'], answer: 1,
      why: 'Nothing matched, so the default applies. "Default deny" means anything you didn\'t explicitly allow is blocked. That\'s the golden rule.' },
    { q: 'Rule: ALLOW any → web-server port 443\nPacket: SQL injection attack → web-server:443', choices: ['✅ Allowed', '🚫 Blocked'], answer: 0,
      why: 'The firewall only checks the address and port, and those are fine. Spotting attacks <i>inside</i> web traffic is a WAF\'s job.' },
  ];

  const html = `
<header class="ex-hero">
  <div class="ex-kicker">cyber-explained / 04</div>
  <h1>Firewall: the gate guard with a clipboard</h1>
  <p class="ex-lead">A <b>network firewall</b> sits between networks (usually your network and the internet) and decides which connections
  may pass. It works through a list of rules, top to bottom, like a guard with a clipboard.</p>
  <div class="ex-pills"><span>Beginner</span><span>~5 min</span><span>Interactive</span></div>
</header>

<div class="ex-tldr"><b>TL;DR</b> A firewall allows or blocks traffic based on <i>where it's from</i>, <i>where it's going</i> and <i>which port</i>.
The golden rule is <b>default deny</b>: block everything, then open only what you need. It checks the envelope, not the letter inside.</div>

<h2>Meet the cast</h2>
<div class="ex-cast">
  <div><span class="ex-emo">🏢</span><b>The building</b><p>Your network: servers, laptops, printers, the fridge with Wi-Fi.</p></div>
  <div><span class="ex-emo">🚪</span><b>The doors (ports)</b><p>Each service listens on a numbered door: 443 for websites, 22 for SSH, 3389 for remote desktop…</p></div>
  <div><span class="ex-emo">📋</span><b>The guard</b><p>The firewall. Checks every visitor against the clipboard, top to bottom, and the first matching rule wins.</p></div>
</div>

<h2>Common doors</h2>
<div class="ex-ports">${Object.entries(PORTS).concat([[53, 'DNS'], [25, 'Email (SMTP)']]).sort((a, b) => a[0] - b[0]).map(([p, n]) => `<div><b>${p}</b><span>${n}</span></div>`).join('')}</div>
<p class="ex-muted">A port being "open" just means something is listening there. The firewall decides who's allowed to knock.</p>

<h2>Fix the firewall</h2>
<p>You've inherited this rule list from Dave, who has since left the company. Eight kinds of traffic are hitting it.
<b>Make every row green.</b> Click ALLOW/DENY to flip a rule, use ↑ ↓ to reorder, and don't forget the default at the bottom.</p>
<div class="ex-fw">
  <div class="ex-fw-rules">
    <div class="ex-fw-h"><span>#</span><span>Action</span><span>From</span><span>To</span><span>Port</span><span>Note</span><span></span></div>
    <div class="ex-fw-list"></div>
    <div class="ex-fw-def"><span>*</span><button type="button" class="ex-act" data-def></button><span class="ex-fw-defl">Default: anything that matched no rule above</span></div>
  </div>
  <div class="ex-fw-score" aria-live="polite"></div>
  <div class="ex-table-wrap"><table class="ex-board ex-fw-traffic"><thead><tr><th>Traffic</th><th>To</th><th>Matched</th><th>Result</th><th></th></tr></thead><tbody></tbody></table></div>
  <button type="button" class="btn ex-fw-reset">↺ Reset to Dave's rules</button>
</div>

<h2>Remembering conversations</h2>
<div class="ex-cards">
  <div><b>🧠 Stateful</b><p>When you visit a website, the firewall notes "laptop 12 is talking to shop.example". The reply is let back in automatically, but a stranger knocking first is not.</p></div>
  <div><b>📤 Egress filtering</b><p>Checking traffic going <i>out</i>, too. If a server suddenly talks to a weird IP in the middle of the night, that's malware phoning home.</p></div>
</div>

<h2>Three generations</h2>
<ol class="ex-steps">
  <li><b>Packet filter</b><p>Checks each packet's address and port on its own. Fast, but it has no memory.</p></li>
  <li><b>Stateful firewall</b><p>Tracks whole conversations, so replies just work and fake ones don't.</p></li>
  <li><b>Next-gen (NGFW)</b><p>Also knows which <i>app</i> it is (Zoom vs BitTorrent) and which <i>user</i>, and adds intrusion prevention and threat feeds.</p></li>
  <li><b>+ WAF</b><p>For web apps specifically, a ${EX.link('waf', 'WAF')} reads the requests themselves.</p></li>
</ol>

<h2>Where firewalls live</h2>
<div class="ex-cards three">
  <div><b>🧱 At the edge</b><p>A box (or virtual box) between the office and the internet. The classic.</p></div>
  <div><b>💻 On every device</b><p>Windows Defender Firewall, macOS's firewall, ufw / nftables on Linux. Every laptop is its own little fortress.</p></div>
  <div><b>☁️ In the cloud</b><p>Security groups and network ACLs in AWS, Azure and GCP. Same idea, configured in a web console.</p></div>
</div>

<h2>Guard quiz</h2>
<div class="ex-game" aria-live="polite"></div>

<h2>What a firewall can't save you from</h2>
<ul class="ex-cant">
  <li><b>Attacks through open doors.</b> Port 443 has to be open for your website, and attacks can ride right through it. (Hello, ${EX.link('waf', 'WAF')}.)</li>
  <li><b>"Temporary" rules.</b> Misconfiguration is the #1 firewall problem. Every Dave rule is a hole someone forgot about.</li>
  <li><b>Things already inside.</b> A phished laptop or a malicious insider is already past the guard.</li>
  <li><b>Encrypted content.</b> Without TLS inspection, the firewall can't see what's inside HTTPS.</li>
</ul>
<blockquote>A firewall decides who gets to the door. It doesn't check what they do once they're in, so it works best as one layer of many.</blockquote>

<h2>Cheat sheet</h2>
<dl class="ex-gloss">
  <dt>Port</dt><dd>A numbered "door" a service listens on (0 to 65535).</dd>
  <dt>Rule / ACL</dt><dd>One line of the clipboard: allow or deny, from, to, port. Access Control List = the whole list.</dd>
  <dt>Default deny</dt><dd>Block everything not explicitly allowed. The golden rule.</dd>
  <dt>Stateful</dt><dd>Remembers ongoing conversations, so replies are allowed back in.</dd>
  <dt>DMZ</dt><dd>A separate zone for internet-facing servers, so a hacked web server isn't sitting next to the HR files.</dd>
  <dt>NGFW</dt><dd>Next-generation firewall: app-aware and user-aware, with built-in intrusion prevention.</dd>
  <dt>Egress filtering</dt><dd>Controlling outbound traffic, not just inbound.</dd>
</dl>`;

  function init(root) {
    let rules, def;
    const list = root.querySelector('.ex-fw-list'), defBtn = root.querySelector('[data-def]');
    const tbody = root.querySelector('.ex-fw-traffic tbody'), score = root.querySelector('.ex-fw-score');
    const portTxt = p => p === 'any' ? 'any' : `${p}${PORTS[p] ? ` <small>${PORTS[p]}</small>` : ''}`;
    function reset() { rules = START_RULES.map(r => ({ ...r })); def = START_DEFAULT; render(); }
    function render() {
      list.innerHTML = rules.map((r, i) => `<div class="ex-fw-rule" data-i="${i}">
        <span>${i + 1}</span><button type="button" class="ex-act ${r.act}" data-flip="${i}">${r.act.toUpperCase()}</button>
        <span>${NAMES[r.src]}</span><span>${NAMES[r.dst]}</span><span>${portTxt(r.port)}</span><span class="ex-fw-note">${esc(r.note)}</span>
        <span class="ex-fw-mv"><button type="button" data-up="${i}" ${i ? '' : 'disabled'} aria-label="Move rule up">↑</button><button type="button" data-down="${i}" ${i < rules.length - 1 ? '' : 'disabled'} aria-label="Move rule down">↓</button></span></div>`).join('');
      defBtn.className = 'ex-act ' + def; defBtn.textContent = def.toUpperCase();
      let good = 0;
      tbody.innerHTML = TRAFFIC.map(t => {
        const idx = rules.findIndex(r => matches(r, t)), got = idx < 0 ? def : rules[idx].act, ok = got === t.want;
        if (ok) good++;
        return `<tr class="${ok ? 'good' : 'oops'}"><th>${t.who}<small>${NAMES[t.src]}</small></th><td>${NAMES[t.dst]} : ${portTxt(t.port)}</td>
          <td>${idx < 0 ? 'default' : 'rule ' + (idx + 1)}</td><td><span class="ex-act ${got}">${got.toUpperCase()}</span></td>
          <td>${ok ? '✅' : `🚨 <small>${t.want === 'deny' ? 'should be blocked' : 'should be allowed'}. ${t.why}</small>`}</td></tr>`;
      }).join('');
      score.innerHTML = good === TRAFFIC.length
        ? `<div class="ex-verdict ok">🏆 ${good}/${TRAFFIC.length}: perfect firewall! Default deny, no Dave rule, and the VPN rule above the SSH block.</div>`
        : `<div class="ex-verdict ${good >= 6 ? 'warn' : 'bad'}">${good}/${TRAFFIC.length} handled correctly. Keep going!</div>`;
    }
    root.querySelector('.ex-fw-rules').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if ('def' in d) def = def === 'allow' ? 'deny' : 'allow';
      else if (d.flip) { const r = rules[+d.flip]; r.act = r.act === 'allow' ? 'deny' : 'allow'; }
      else if (d.up) { const i = +d.up; [rules[i - 1], rules[i]] = [rules[i], rules[i - 1]]; }
      else if (d.down) { const i = +d.down; [rules[i + 1], rules[i]] = [rules[i], rules[i + 1]]; }
      render();
    });
    root.querySelector('.ex-fw-reset').addEventListener('click', reset);
    reset();

    EX.quiz(root.querySelector('.ex-game'), ROUNDS, {
      label: 'Packet',
      rank: (s, n) => s === n ? '🏆 Chief Gatekeeper' : s >= 3 ? '📋 Clipboard Pro' : '🚪 Dave',
      outro: 'First match wins, replies are remembered, and anything unmatched hits the default. Make that default "deny".',
    });
  }

  EXPLAINERS.firewall = { html, init };
})();
