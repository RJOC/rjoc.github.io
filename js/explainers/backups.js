/* =====================================================================
   explainers/backups.js: "Backups: the spare key at your mum's house"
   ===================================================================== */
(function () {
  const ROUNDS = [
    { html: '<p class="ex-q">Your backups run every night and say "Success". Are you safe?</p>', choices: ['Yes, it says success', 'Not until you\'ve actually restored from them'], answer: 1,
      why: '"Success" can mean an empty folder, a missing database or an unreadable tape. The only backup you can trust is one you\'ve test-restored.' },
    { html: '<p class="ex-q">Why do ransomware gangs go after backup servers first?</p>', choices: ['Without backups, victims are far more likely to pay', 'Backup servers are fast'], answer: 0,
      why: 'Working backups are the #1 reason companies don\'t pay. That\'s why at least one copy must be immutable or offline, out of the attacker\'s reach.' },
    { html: '<p class="ex-q">RPO is…</p>', choices: ['How much data you can afford to lose (time since the last backup)', 'How fast you must be back online'], answer: 0,
      why: 'Recovery Point Objective = how far back in time you\'ll land. Recovery Time Objective (RTO) = how long until you\'re working again.' },
  ];

  const html = `
${EX.hero('Backups: the spare key at your mum\'s house', 'You keep a spare house key at your mum\'s, not under the doormat, because a burglar checks the doormat. Good <b>backups</b> work the same way: several copies, in different places, at least one where an attacker can\'t reach it, and tested so you know they work.', 4)}
${EX.tldr('Follow <b>3-2-1-1-0</b>: <b>3</b> copies of your data, on <b>2</b> different types of storage, <b>1</b> off-site, <b>1</b> immutable or offline (ransomware can\'t touch it), and <b>0</b> errors when you test-restore. Backups are what let you say "no" to a ransom.')}
${EX.cast([
  ['📦', 'The copies', 'More than one, and not all in the same place.'],
  ['🧊', 'The frozen one', 'Immutable or offline: nobody, not even an admin, can change or delete it for 30 days.'],
  ['🧪', 'The fire drill', 'Regular test restores. Untested backups are just hopes.'],
])}

<h2>Build a backup plan, then break it</h2>
<div class="ex-sim ex-bk">
  <div class="ex-sim-row"><span class="ex-sim-lbl">📦 Copies</span><div class="ex-seg" data-k="copies"><button type="button" data-v="1" class="on">1 (on the same server)</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button></div></div>
  <div class="ex-sim-row"><span class="ex-sim-lbl">⏱️ How often</span><div class="ex-seg" data-k="freq"><button type="button" data-v="weekly" class="on">Weekly</button><button type="button" data-v="daily">Daily</button><button type="button" data-v="hourly">Hourly</button></div></div>
  <div class="ex-sim-row"><span class="ex-sim-lbl">✅ Extras</span><div class="ex-checks-row">
    <label><input type="checkbox" data-o="media"> 2 different storage types</label>
    <label><input type="checkbox" data-o="offsite"> 1 copy off-site / in another cloud region</label>
    <label><input type="checkbox" data-o="immutable"> 1 copy immutable or offline</label>
    <label><input type="checkbox" data-o="tested"> Restores tested every quarter</label>
  </div></div>
  <div class="ex-bk-rule"></div>
  <div class="ex-bk-btns"><b>Disaster strikes:</b>
    <button type="button" class="btn" data-x="ransom">🔒 Ransomware (with admin rights)</button>
    <button type="button" class="btn" data-x="fire">🔥 Fire in the server room</button>
    <button type="button" class="btn" data-x="oops">🙈 Someone deletes a folder</button>
  </div>
  <div class="ex-bk-out" aria-live="polite"></div>
</div>

<h2>Know your numbers</h2>
${EX.cards([
  ['⏪ RPO: recovery point', 'How much work can you afford to lose? Hourly backups = at most an hour. Weekly = up to a week.'],
  ['⏱️ RTO: recovery time', 'How long until things work again? Depends on how fast you can restore, which you only know if you\'ve tried.'],
  ['📚 Retention', 'How far back can you go? Attackers may hide for weeks, so you need copies from <i>before</i> they arrived.'],
  ['🧪 Test restores', 'Pick a random system each quarter and restore it for real. Time it.'],
])}

${EX.game('Quick check')}

${EX.cant('What backups can\'t do', [
  ['Stop data theft.', 'Modern ransomware gangs steal data <i>and</i> encrypt it. Backups fix the encryption, not the leak. See ' + EX.link('dlp', 'DLP') + ' and ' + EX.link('encryption', 'encryption') + '.'],
  ['Restore instantly.', 'Restoring terabytes takes days. Plan the order: what does the business need first?'],
  ['Clean infected data.', 'Back up a compromised system and you restore the compromise. Pick a clean point.'],
], 'Nobody cares about backups until the day they\'re the only thing that matters.')}

${EX.gloss([
  ['3-2-1-1-0', '3 copies, 2 media, 1 off-site, 1 immutable/offline, 0 restore errors.'],
  ['Immutable backup', 'Can\'t be changed or deleted, even by an admin, until a set date.'],
  ['Air gap', 'A copy physically or logically disconnected from the network.'],
  ['RPO / RTO', 'How much data you can lose / how quickly you must recover.'],
  ['Snapshot', 'A quick point-in-time copy, usually on the same system. Handy, but not a real backup alone.'],
  ['Retention', 'How long old backups are kept.'],
])}`;

  function init(root) {
    const pick = { copies: '1', freq: 'weekly' }, out = root.querySelector('.ex-bk-out'), rule = root.querySelector('.ex-bk-rule');
    const opts = () => Object.fromEntries([...root.querySelectorAll('[data-o]')].map(c => [c.dataset.o, c.checked]));
    const LOSS = { weekly: 'up to 7 days of work', daily: 'up to a day of work', hourly: 'at most an hour of work' };
    function showRule() {
      const o = opts(), c = +pick.copies;
      const items = [[c >= 3, '3 copies'], [o.media && c >= 2, '2 media'], [o.offsite && c >= 2, '1 off-site'], [o.immutable && c >= 2, '1 immutable'], [o.tested, '0 errors (tested)']];
      rule.innerHTML = items.map(([ok, l]) => `<span class="${ok ? 'ok' : ''}">${ok ? '✅' : '⬜'} ${l}</span>`).join('');
      root.querySelectorAll('.ex-bk .ex-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === pick[b.parentElement.dataset.k]));
    }
    function disaster(x) {
      const o = opts(), c = +pick.copies, lines = [];
      let survived;
      if (x === 'ransom') {
        if (c === 1) { survived = false; lines.push('Your only backup lived on the same server. It was encrypted along with everything else.'); }
        else if (!o.immutable) { survived = false; lines.push('The attackers had admin rights. They found the backup system and deleted or encrypted every copy, including the off-site one, before triggering the ransomware.'); }
        else { survived = true; lines.push('They deleted what they could, but the immutable copy simply refused. 🧊'); }
      } else if (x === 'fire') {
        if (c === 1 || !o.offsite) { survived = false; lines.push('All copies were in the same building. The fire took the servers <i>and</i> the backups.'); }
        else { survived = true; lines.push('The off-site copy was safely in another location. 🏠'); }
      } else { survived = true; lines.push('Easy: the folder came back from the most recent backup. (This is what backups do 99% of the time.)'); }
      if (survived) {
        lines.push(`Data lost: <b>${LOSS[pick.freq]}</b> (your RPO).`);
        lines.push(o.tested ? 'Restore went smoothly. You\'d practised it. ⏱️ Back up in hours.' : '😬 First real restore ever: it turned out the database wasn\'t in the backup job. Took 9 days to rebuild.');
      }
      const ok = survived && o.tested;
      out.innerHTML = `<div class="ex-verdict ${!survived ? 'bad' : ok ? 'ok' : 'warn'}">${!survived ? '💀 Data gone. Time to consider paying, or starting over.' : ok ? '🏆 Recovered!' : '😅 Recovered… eventually.'}</div>
        <ul class="ex-reasons">${lines.map(l => `<li>${l}</li>`).join('')}</ul>`;
    }
    root.querySelectorAll('.ex-bk .ex-seg').forEach(s => s.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pick[s.dataset.k] = b.dataset.v; showRule(); out.innerHTML = ''; } }));
    root.querySelectorAll('[data-o]').forEach(c => c.addEventListener('change', () => { showRule(); out.innerHTML = ''; }));
    root.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => disaster(b.dataset.x)));
    showRule();
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '💾 Restore Hero' : '📼 Tape Collector' });
  }

  EXPLAINERS.backups = { html, init };
})();
