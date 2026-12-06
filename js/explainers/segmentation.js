/* =====================================================================
   explainers/segmentation.js: "Segmentation: watertight compartments"
   ===================================================================== */
(function () {
  const ZONES = [
    { id: 'office',  name: '🏢 Office PCs',   nodes: ['💻 PC-01', '💻 PC-02', '💻 PC-03', '💻 PC-04', '💻 PC-05', '💻 PC-06'] },
    { id: 'servers', name: '🗄️ Servers',      nodes: ['🗄️ Files', '🗄️ Email', '🗄️ App'] },
    { id: 'finance', name: '💰 Finance',       nodes: ['💰 Payroll', '💰 Ledger'] },
    { id: 'iot',     name: '📷 Printers & IoT', nodes: ['🖨️ Printer', '📷 CCTV', '📺 Lobby TV'] },
    { id: 'backup',  name: '💾 Backups',       nodes: ['💾 Backup vault'] },
  ];

  const ROUNDS = [
    { html: '<p class="ex-q">Why put printers, cameras and smart TVs in their own zone?</p>', choices: ['They\'re rarely patched and easy to hack', 'They use too much bandwidth'], answer: 0,
      why: 'IoT devices are notoriously weak. If one is hacked, it shouldn\'t be a stepping stone to payroll.' },
    { html: '<p class="ex-q">Staff still need the file server. With segmentation, what\'s allowed between Office and Servers?</p>', choices: ['Everything, they\'re all colleagues', 'Only the specific ports the apps need'], answer: 1,
      why: 'Allow the few flows the business needs (e.g. HTTPS to the app) and nothing else, especially not remote admin and file-sharing protocols worms love.' },
    { html: '<p class="ex-q">"Microsegmentation" means…</p>', choices: ['Walls around individual machines and apps, not just big zones', 'A very small network'], answer: 0,
      why: 'Even PCs in the same office can\'t talk to each other directly. That stops a worm hopping desk to desk.' },
  ];

  const html = `
${EX.hero('Segmentation: watertight compartments', 'Big ships are split into watertight compartments, so one hole doesn\'t sink the whole ship. <b>Network segmentation</b> does the same for computers: split the network into zones with walls between them, so one infected laptop can\'t take down the company.', 5, 'Intermediate')}
${EX.tldr('A <b>flat</b> network lets anything talk to anything, so ransomware spreads to everything in minutes. <b>Segmented</b> networks put firewalls between zones (offices, servers, finance, IoT, backups) and allow only the connections each zone really needs.')}
${EX.cast([
  ['🚢', 'The compartments', 'Zones grouped by job and risk: staff PCs, servers, finance, printers, backups.'],
  ['🚪', 'The bulkhead doors', 'Firewall rules between zones. Closed by default, opened only for specific needs.'],
  ['🦠', 'The flood', 'Ransomware or an attacker, trying to spread from the first machine they hit.'],
])}

<h2>Release the ransomware</h2>
<p>PC-01 just opened a malicious attachment. Turn walls on or off, then watch how far it spreads.</p>
<div class="ex-sim ex-seg-lab">
  <div class="ex-seg-walls">
    <button type="button" class="btn" data-preset="flat">🫓 Flat network</button>
    <button type="button" class="btn" data-preset="seg">🚢 Fully segmented</button>
    ${ZONES.filter(z => z.id !== 'office').map(z => `<label class="ex-chip-t"><input type="checkbox" data-wall="${z.id}"><span>Wall: ${z.name}</span></label>`).join('')}
    <label class="ex-chip-t"><input type="checkbox" data-wall="micro"><span>🔬 Microsegment the office PCs</span></label>
  </div>
  <div class="ex-net">${ZONES.map(z => `<div class="ex-zone" data-z="${z.id}"><div class="ex-zone-h">${z.name}</div>
    <div class="ex-zone-nodes">${z.nodes.map((n, i) => `<span class="ex-node" data-n="${z.id}:${i}">${n}</span>`).join('')}</div></div>`).join('')}</div>
  <button type="button" class="btn primary ex-seg-go">🦠 Release ransomware on PC-01</button>
  <div class="ex-seg-sum" aria-live="polite"></div>
</div>

<h2>Ways to build the walls</h2>
${EX.cards([
  ['🏷️ VLANs + internal firewalls', 'The classic: separate virtual networks, with firewall rules deciding what crosses between them.'],
  ['🔬 Microsegmentation', 'Software rules on each server or workload, so even neighbours can\'t talk unless allowed.'],
  ['🏭 OT / IoT separation', 'Factory machines, cameras and building systems kept far away from office IT.'],
  ['💾 Isolated backups', 'Backups on a network the rest of the company can\'t even see, so ransomware can\'t reach them.'],
])}

${EX.game('Quick check')}

${EX.cant('What segmentation can\'t do', [
  ['Stop attacks through allowed paths.', 'If PCs may reach the app server on HTTPS, an attack over HTTPS still gets there.'],
  ['Design itself.', 'You need to map who talks to what first. Too strict breaks the business, too loose does nothing.'],
  ['Stay correct without care.', '"Temporary" any-to-any rules slowly turn a segmented network flat again.'],
], 'Segmentation won\'t stop the first infection. It decides whether that\'s one laptop or the whole company.')}

${EX.gloss([
  ['Flat network', 'Everything can reach everything. Easy to run, a nightmare to defend.'],
  ['Segment / zone', 'A group of systems with the same role and trust level.'],
  ['VLAN', 'Virtual LAN. Separates networks logically on the same physical switches.'],
  ['Microsegmentation', 'Very fine-grained rules, down to each workload or app.'],
  ['Lateral movement', 'An attacker hopping from machine to machine after getting in.'],
  ['Blast radius', 'How much damage one compromise can do.'],
])}`;

  function init(root) {
    const t = EX.timers(), sum = root.querySelector('.ex-seg-sum');
    const nodes = [...root.querySelectorAll('.ex-node')];
    const walls = () => Object.fromEntries([...root.querySelectorAll('[data-wall]')].map(c => [c.dataset.wall, c.checked]));
    const zoneOf = el => el.dataset.n.split(':')[0];
    function reset() { t.clear(); nodes.forEach(n => n.classList.remove('hit', 'next')); sum.innerHTML = ''; paintWalls(); }
    function paintWalls() { const w = walls(); root.querySelectorAll('.ex-zone').forEach(z => z.classList.toggle('walled', !!w[z.dataset.z] || (z.dataset.z === 'office' && w.micro))); }
    // can infection jump from node a to node b?
    function canReach(a, b, w) {
      const za = zoneOf(a), zb = zoneOf(b);
      if (za === zb) return !(za === 'office' && w.micro);
      return !w[za] && !w[zb];
    }
    root.querySelectorAll('[data-wall]').forEach(c => c.addEventListener('change', reset));
    root.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
      const seg = b.dataset.preset === 'seg';
      root.querySelectorAll('[data-wall]').forEach(c => { c.checked = seg; });
      reset();
    }));
    root.querySelector('.ex-seg-go').addEventListener('click', () => {
      reset();
      const w = walls(), hit = new Set([nodes[0]]);
      nodes[0].classList.add('hit');
      let wave = [nodes[0]], tick = 0;
      (function spread() {
        const next = nodes.filter(n => !hit.has(n) && wave.some(s => canReach(s, n, w)));
        if (!next.length) {
          const pct = Math.round(hit.size / nodes.length * 100);
          sum.innerHTML = `<div class="ex-verdict ${pct > 60 ? 'bad' : pct > 20 ? 'warn' : 'ok'}">${pct > 60 ? '🔥' : '🛡️'} ${hit.size}/${nodes.length} machines encrypted after ${tick} wave${tick === 1 ? '' : 's'}.
            ${hit.size === nodes.length ? 'Including the backups. Time to talk to the ransom negotiators.' : [...root.querySelectorAll('.ex-zone')].filter(z => !z.querySelector('.hit')).map(z => z.querySelector('.ex-zone-h').textContent).join(', ') + ' survived.'}</div>`;
          return;
        }
        tick++;
        t.later(() => { next.forEach(n => { hit.add(n); n.classList.add('hit'); }); wave = [...hit]; spread(); }, 600);
      })();
    });
    paintWalls();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🚢 Shipbuilder' : '🛶 Still Bailing Water' });
    return t.clear;
  }

  EXPLAINERS.segmentation = { html, init };
})();
