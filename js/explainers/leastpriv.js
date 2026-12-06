/* =====================================================================
   explainers/leastpriv.js: "Least privilege: only the keys you need"
   ===================================================================== */
(function () {
  /* [name, needed for the job?, blast-radius points if abused, what an attacker could do] */
  const PERMS = [
    ['📧 Email & calendar', true, 1, 'Read and send email as Jordan'],
    ['📣 Marketing shared drive', true, 1, 'Leak unreleased campaigns'],
    ['📱 Company social media accounts', true, 2, 'Post scams from the official account'],
    ['📊 CRM: view customer contacts', true, 1, 'See customer details one by one'],
    ['📤 CRM: export ALL customers', false, 4, 'Download 80,000 customer records in one click'],
    ['🗂️ Old "Everyone" file share', false, 3, 'Browse years of forgotten files, passwords in spreadsheets…'],
    ['💰 Finance system', false, 4, 'See and change payments'],
    ['👥 HR records', false, 4, 'Salaries, addresses, medical notes'],
    ['🧑‍💻 Source code', false, 3, 'Steal or tamper with the product'],
    ['🛠️ Local admin on laptop', false, 3, 'Disable security tools and install anything'],
    ['👑 Domain admin', false, 10, 'Own the entire company network'],
  ];
  /* "Copy access from Pat": the classic mistake */
  const PAT = [0, 1, 2, 3, 4, 5, 6, 9, 10];
  const MAX = PERMS.reduce((s, p) => s + p[2], 0);

  const ROUNDS = [
    { html: '<p class="ex-q">A new starter needs access. The quickest option is "copy Pat\'s access". Pat has worked here for 12 years in 4 different teams.</p>', choices: ['Copy it, it\'s quick', 'Give the access for the new role only'], answer: 1,
      why: 'Long-serving staff collect access from every job they\'ve had (<b>access creep</b>). Copying it spreads the problem.' },
    { html: '<p class="ex-q">Priya moves from Finance to Marketing. What happens to her Finance access?</p>', choices: ['She keeps it, just in case', 'It\'s removed when she moves'], answer: 1,
      why: 'The "mover" step is the one most often forgotten. Access should follow the role, not pile up.' },
    { html: '<p class="ex-q">Every quarter, managers get a list: "does your team still need these permissions?" This is called…</p>', choices: ['An access review (recertification)', 'A performance review'], answer: 0,
      why: 'Regular access reviews catch leftover access. Many audits and regulations require them.' },
  ];

  const html = `
${EX.hero('Least privilege: only the keys you need', 'A hotel cleaner\'s key card opens the rooms on their floor, not the safe and not the manager\'s office. <b>Least privilege</b> means every person, app and service gets exactly the access their job needs, and nothing more.', 4)}
${EX.tldr('Every extra permission is extra damage waiting to happen if that account is phished or misused. Grant access by <b>role</b>, remove it when people move or leave, and review it regularly. The goal is a small <b>blast radius</b>.')}
${EX.cast([
  ['🏨', 'The key card', 'Each account\'s permissions: which doors it opens.'],
  ['🧹', 'The job', 'What the person actually needs to do. Access should match it exactly.'],
  ['💥', 'The blast radius', 'How much an attacker could do with that account. Smaller is better.'],
])}

<h2>Set up the new hire</h2>
<p><b>Jordan</b> starts Monday as a <b>Marketing Coordinator</b>. IT has copied the access of Pat, who's been here 12 years. Untick what Jordan doesn't need, and keep what the job does.</p>
<div class="ex-sim ex-lp">
  <div class="ex-lp-list">${PERMS.map(([n], i) => `<label class="ex-lp-item"><input type="checkbox" data-p="${i}"><span>${n}</span><small></small></label>`).join('')}</div>
  <div class="ex-lp-side">
    <div class="ex-lp-meter"><div class="ex-lp-m-h">💥 Blast radius if Jordan gets phished</div><div class="ex-meter"><i></i></div><div class="ex-lp-score"></div></div>
    <div class="ex-lp-job"></div>
    <div class="ex-lp-btns"><button type="button" class="btn" data-preset="pat">📋 Copy Pat's access</button><button type="button" class="btn" data-preset="none">🧹 Remove everything</button></div>
  </div>
</div>

<h2>How companies do it</h2>
${EX.cards([
  ['🏷️ Role-based access (RBAC)', 'Define a "Marketing Coordinator" role once, with the right access. New hires get the role, not a copy of a colleague.'],
  ['🔁 Access reviews', 'Managers regularly confirm what their team still needs. Everything else gets removed.'],
  ['⏳ Temporary access', 'Need the finance system for one project? Granted for 2 weeks, then it disappears. See ' + EX.link('pam', 'PAM') + '.'],
  ['⚖️ Separation of duties', 'The person who creates a supplier can\'t also approve paying them.'],
])}

${EX.game('Quick check')}

${EX.cant('What least privilege can\'t do', [
  ['Stop misuse of access people really need.', 'Jordan genuinely needs the social media accounts. Monitoring and MFA cover that.'],
  ['Maintain itself.', 'Without reviews, access creeps back up over the years.'],
  ['Be perfectly precise.', 'Too tight and people can\'t work, so they share accounts. Aim for "need", not "zero".'],
], 'Every permission is a promise that you trust that account with it, even on the day it gets phished.')}

${EX.gloss([
  ['Least privilege', 'Give the minimum access needed to do the job.'],
  ['RBAC', 'Role-based access control: permissions are attached to roles, and people get roles.'],
  ['ABAC', 'Attribute-based access control: decisions use attributes (department, location, device…).'],
  ['Access creep', 'Permissions piling up as people change jobs without old access being removed.'],
  ['Access review', 'A regular check, usually by managers, that access is still needed.'],
  ['IGA', 'Identity governance and administration: the tools that manage roles, requests and reviews.'],
])}`;

  function init(root) {
    const boxes = [...root.querySelectorAll('[data-p]')];
    function render() {
      let radius = 0; const missing = [], extra = [];
      boxes.forEach((b, i) => {
        const [n, need, pts, what] = PERMS[i];
        if (b.checked) radius += pts;
        if (need && !b.checked) missing.push(n);
        if (!need && b.checked) extra.push(n);
        const lbl = b.parentElement; lbl.classList.toggle('on', b.checked); lbl.classList.toggle('extra', !need && b.checked);
        lbl.querySelector('small').textContent = b.checked ? what : '';
      });
      const pct = Math.round(radius / MAX * 100);
      root.querySelector('.ex-lp .ex-meter i').style.width = pct + '%';
      root.querySelector('.ex-lp-score').innerHTML = `<b>${radius}</b> / ${MAX} ${pct > 50 ? '😱' : pct > 20 ? '😬' : '🙂'}`;
      root.querySelector('.ex-lp-job').innerHTML =
        missing.length ? `<div class="ex-verdict warn">🛑 Jordan can't do their job: missing ${missing.join(', ')}.</div>`
        : extra.length ? `<div class="ex-verdict bad">⚠️ Job covered, but ${extra.length} permission${extra.length === 1 ? '' : 's'} too many. Look for the red ones.</div>`
        : '<div class="ex-verdict ok">🏆 Perfect: Jordan can do the whole job, and a phished Jordan can\'t do much harm.</div>';
    }
    const preset = ids => { boxes.forEach((b, i) => { b.checked = ids.includes(i); }); render(); };
    boxes.forEach(b => b.addEventListener('change', render));
    root.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => preset(b.dataset.preset === 'pat' ? PAT : [])));
    preset(PAT);
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🗝️ Keymaster' : '🔑 Key Cutter' });
  }

  EXPLAINERS.leastpriv = { html, init };
})();
