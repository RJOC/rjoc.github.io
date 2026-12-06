/* =====================================================================
   explainers/swg.js: "Web gateway & browser isolation: a sealed window"
   ===================================================================== */
(function () {
  const esc = EX.esc;
  const CATS = {
    business: { name: '💼 Business & productivity', def: 'allow' },
    news:     { name: '📰 News',                    def: 'allow' },
    newdom:   { name: '🐣 Newly registered domains', def: 'isolate' },
    uncat:    { name: '❔ Uncategorised',            def: 'isolate' },
    gambling: { name: '🎰 Gambling',                 def: 'block' },
    phishing: { name: '🎣 Phishing',                 def: 'block' },
    malware:  { name: '🦠 Malware',                  def: 'block' },
  };
  /* [url, category, what really happens there] */
  const SITES = [
    ['docs.example-office.com', 'business', 'A normal document editor.'],
    ['news.example.com/today', 'news', 'Just the news.'],
    ['invoice-portal-0412.example', 'newdom', 'Registered 2 days ago… it\'s actually a fresh phishing kit nobody has categorised yet.'],
    ['cheap-flights-deals.example', 'uncat', 'A real but obscure travel site, mostly harmless, full of dodgy ads.'],
    ['lucky-spins-casino.example', 'gambling', 'Online slots. Against company policy.'],
    ['login-micros0ft.example', 'phishing', 'A known credential-phishing page.'],
    ['cdn-update.example/flash_update.exe', 'malware', 'Serves ransomware disguised as an update.'],
    ['blog.example.org/post', 'uncat', 'A small personal blog, but its ad network was compromised today and serves a drive-by exploit.'],
  ];
  const DANGER = { newdom: true, phishing: true, malware: true };

  const ROUNDS = [
    { html: '<p class="ex-q">With browser isolation, where does the risky web page actually run?</p>', choices: ['On your laptop', 'In a throwaway browser in the cloud; you just see a live picture of it'], answer: 1,
      why: 'Any malicious code runs on a disposable remote machine. Your laptop only receives safe pixels (or cleaned-up page content).' },
    { html: '<p class="ex-q">Most web traffic is HTTPS. How can a gateway see inside to scan it?</p>', choices: ['TLS inspection: the gateway decrypts, scans and re-encrypts', 'It can\'t, ever'], answer: 0,
      why: 'Company devices trust the gateway\'s certificate, so it can look inside. It\'s usually skipped for banking and health sites, for privacy.' },
    { html: '<p class="ex-q">Why isolate brand-new domains instead of blocking them?</p>', choices: ['Most are harmless, but phishing loves fresh domains, so isolate = safe and still usable', 'They load faster'], answer: 0,
      why: 'Blocking everything new breaks real work. Isolating lets people browse while neutralising the risk, often with typing into forms disabled.' },
  ];

  const html = `
${EX.hero('Web gateway &amp; browser isolation: a sealed window', 'Every click on the web is a tiny risk. A <b>secure web gateway (SWG)</b> checks every website you visit against what\'s known to be bad and what company policy allows. <b>Remote browser isolation (RBI)</b> handles the "not sure" sites: you see them through a sealed window while they run somewhere else.', 5, 'Intermediate')}
${EX.tldr('The gateway <b>categorises</b> every site and applies policy: allow, block or isolate. It also scans downloads and can decrypt HTTPS to look inside. Isolation runs risky pages in a disposable cloud browser, so even a zero-day exploit hits a machine that\'s about to be thrown away.')}
${EX.cast([
  ['🚦', 'The traffic light', 'The gateway: green (allow), red (block), amber (isolate) for every site.'],
  ['📚', 'The site directory', 'Billions of URLs categorised and scored by the vendor, updated constantly.'],
  ['🪟', 'The sealed window', 'Isolation: look and click, but nothing gets through the glass.'],
])}

<h2>Set the policy, then browse</h2>
<div class="ex-sim ex-swg">
  <div class="ex-swg-pol">${Object.entries(CATS).map(([k, c]) => `<div class="ex-swg-row"><span>${c.name}</span><div class="ex-seg ex-seg-sm" data-c="${k}">
    ${['allow', 'isolate', 'block'].map(a => `<button type="button" data-v="${a}" class="${a === c.def ? 'on' : ''}">${{ allow: '✅ Allow', isolate: '🪟 Isolate', block: '⛔ Block' }[a]}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="ex-swg-sites">${SITES.map(([u], i) => `<button type="button" data-s="${i}"><code>${esc(u)}</code></button>`).join('')}</div>
  <div class="ex-swg-out" aria-live="polite"><p class="ex-muted">↑ Click a website to visit it.</p></div>
</div>

<h2>What a gateway checks</h2>
${EX.cards([
  ['🗂️ URL category &amp; reputation', 'Is this site known-bad, brand new, or against policy?'],
  ['📥 Downloads', 'Files are scanned (and sandboxed) before they reach the laptop.'],
  ['🔓 TLS inspection', 'Decrypts HTTPS to look inside, re-encrypts, and skips banking and health sites for privacy.'],
  ['📤 Uploads', 'Stops company files going to personal cloud storage. See ' + EX.link('dlp', 'DLP') + '.'],
])}
<p>Today these usually come from the cloud as part of <b>SSE / SASE</b> bundles: gateway + isolation + CASB + ${EX.link('zerotrust', 'ZTNA')} in one service, which protects laptops whether they're in the office or at home.</p>

${EX.game('Quick check')}

${EX.cant('What a web gateway can\'t do', [
  ['Know brand-new threats instantly.', 'A phishing site 10 minutes old has no reputation yet. That\'s what isolation and "newly registered" rules are for.'],
  ['See traffic that bypasses it.', 'Personal phones on 5G or devices without the agent are outside the gateway.'],
  ['Stop people typing passwords into fake sites, on its own.', 'Isolation can make forms read-only, but ' + EX.link('mfa', 'passkeys') + ' are the real fix.'],
], 'The web is where most attacks start. A gateway makes every click pass a quick check first.')}

${EX.gloss([
  ['SWG', 'Secure web gateway. Filters and inspects web traffic by policy.'],
  ['RBI', 'Remote browser isolation. Risky pages run remotely, and you see a safe stream.'],
  ['URL categorisation', 'Sorting websites into categories (news, gambling, malware…) for policy.'],
  ['TLS inspection', 'Decrypting HTTPS traffic at the gateway to scan it.'],
  ['Drive-by download', 'Malware delivered just by visiting a page, often via a hacked ad.'],
  ['SSE / SASE', 'Security service edge / secure access service edge: cloud bundles of gateway, CASB, ZTNA (+ networking for SASE).'],
])}`;

  function init(root) {
    const pol = Object.fromEntries(Object.entries(CATS).map(([k, c]) => [k, c.def]));
    const out = root.querySelector('.ex-swg-out');
    let last = null;
    function visit(i) {
      last = i;
      const [url, cat, truth] = SITES[i], act = pol[cat], danger = DANGER[cat] || /drive-by/.test(truth);
      root.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', +b.dataset.s === i));
      const page = act === 'block'
        ? `<div class="ex-swg-page blocked"><b>⛔ Access denied</b><p>${CATS[cat].name.replace(/^\S+\s/, '')} sites are blocked by company policy.</p></div>`
        : act === 'isolate'
          ? `<div class="ex-swg-page iso"><span class="ex-swg-tag">🪟 Isolated · running in a remote browser · downloads off · forms read-only</span><b>${esc(url)}</b><p class="ex-muted">You see a live, safe picture of the page.</p></div>`
          : `<div class="ex-swg-page"><b>${esc(url)}</b><p class="ex-muted">Loaded normally on your laptop.</p></div>`;
      const v = act === 'block' ? (danger || cat === 'gambling' ? ['ok', 'Blocked, good call.'] : ['warn', 'Blocked a harmless site. Expect a helpdesk ticket. 😅'])
        : act === 'isolate' ? (danger ? ['ok', '🛡️ The danger ran in the throwaway remote browser. Your laptop is untouched.'] : ['ok', 'Isolated: a bit slower, but safe and usable.'])
        : danger ? ['bad', '💥 It ran on your laptop. ' + (cat === 'malware' ? 'The "update" was ransomware.' : cat === 'phishing' ? 'You were one password away from handing over your account.' : 'Exploit delivered straight to your browser.')]
        : cat === 'gambling' ? ['warn', 'Allowed: not dangerous, but against company policy.'] : ['ok', 'Allowed, and it\'s fine.'];
      out.innerHTML = `${page}<p class="ex-sim-story"><b>Truth:</b> ${truth}</p><div class="ex-verdict ${v[0]}">${v[1]}</div>`;
    }
    root.querySelectorAll('.ex-swg-pol .ex-seg').forEach(s => s.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      pol[s.dataset.c] = b.dataset.v; s.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      if (last != null) visit(last);
    }));
    root.querySelector('.ex-swg-sites').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) visit(+b.dataset.s); });
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🪟 Glazier' : '🚦 Traffic Warden' });
  }

  EXPLAINERS.swg = { html, init };
})();
