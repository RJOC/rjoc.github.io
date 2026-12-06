/* =====================================================================
   explainers/common.js: shared helpers for the cyber-explained pages.
   Each topic lives in its own file (js/explainers/<slug>.js) and registers
     EXPLAINERS[slug] = { html, init(root, OS) → cleanup? }
   Titles, tags, kind and vendors/actors live in SITE.explainers (config.js).
   To add a topic: create the file, add a <script> for it in explained.html,
   and add its entry to SITE.explainers.
   ===================================================================== */
window.EXPLAINERS = window.EXPLAINERS || {};

window.EX = {
  esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),

  /* Multiple-choice game.
     rounds: [{ q: 'shown as code' | html: '<p>shown as-is</p>', choices?: [...], answer: index, why: 'html' }]
     o: { choices (default for every round), label ('Request', 'Question'…), rank(score, total) → text, outro: html } */
  quiz(el, rounds, o = {}) {
    let round = 0, score = 0;
    const choicesOf = r => r.choices || o.choices || ['Yes', 'No'];
    function show() {
      if (round >= rounds.length) {
        el.innerHTML = `<div class="ex-final"><div class="ex-big">${score}/${rounds.length}</div>
          ${o.rank ? `<p>Rank: <b>${o.rank(score, rounds.length)}</b></p>` : ''}
          ${o.outro ? `<p class="ex-muted">${o.outro}</p>` : ''}
          <button class="btn primary" data-g="again">Play again</button></div>`;
        return;
      }
      const r = rounds[round];
      el.innerHTML = `<div class="ex-g-head"><span>${o.label || 'Question'} ${round + 1} of ${rounds.length}</span><span>Score: ${score}</span></div>
        ${r.html || `<pre class="ex-req">${EX.esc(r.q)}</pre>`}
        <div class="ex-g-btns">${choicesOf(r).map((c, i) => `<button class="btn" data-g="${i}">${c}</button>`).join('')}</div>`;
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-g]'); if (!b || b.disabled) return;
      const g = b.dataset.g;
      if (g === 'again') { round = 0; score = 0; return show(); }
      if (g === 'next') { round++; return show(); }
      const r = rounds[round], right = +g === r.answer;
      if (right) score++;
      el.querySelectorAll('.ex-g-btns button').forEach((x, i) => {
        x.disabled = true;
        if (i === r.answer) x.classList.add('is-answer'); else if (x === b) x.classList.add('is-wrong');
      });
      el.querySelector('.ex-g-btns').insertAdjacentHTML('afterend', `
        <div class="ex-g-res ${right ? 'ok' : 'bad'}"><b>${right ? 'Correct!' : 'Not quite.'}</b> The answer is <b>${choicesOf(r)[r.answer]}</b>. ${r.why}</div>
        <button class="btn primary" data-g="next">${round + 1 < rounds.length ? 'Next →' : 'See my score'}</button>`);
      el.querySelector('.ex-g-head span:last-child').textContent = 'Score: ' + score;
    });
    show();
  },

  /* Link to another topic page (handled by explained.html without a full reload). */
  link: (slug, text) => `<a href="explained.html?topic=${slug}" data-nav="${slug}">${text}</a>`,

  /* ---- page building blocks (all take trusted HTML strings) ---- */
  hero: (title, lead, mins, level = 'Beginner') => `<header class="ex-hero"><div class="ex-kicker">cyber-explained</div>
    <h1>${title}</h1><p class="ex-lead">${lead}</p>
    <div class="ex-pills"><span>${level}</span><span>~${mins} min</span><span>Interactive</span></div></header>`,
  tldr: html => `<div class="ex-tldr"><b>TL;DR</b> ${html}</div>`,
  cast: (items, title = 'Meet the cast') => `<h2>${title}</h2><div class="ex-cast">${items.map(([e, b, p]) =>
    `<div><span class="ex-emo">${e}</span><b>${b}</b><p>${p}</p></div>`).join('')}</div>`,
  cards: (items, cls = '') => `<div class="ex-cards ${cls}">${items.map(([b, p]) => `<div><b>${b}</b><p>${p}</p></div>`).join('')}</div>`,
  steps: items => `<ol class="ex-steps">${items.map(([b, p]) => `<li><b>${b}</b><p>${p}</p></li>`).join('')}</ol>`,
  vs: (a, b) => `<div class="ex-vs">${[a, b].map(x => `<div><h3>${x.h}</h3><p class="ex-sub">${x.sub}</p><ul>${x.items.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>`,
  cant: (title, items, quote) => `<h2>${title}</h2><ul class="ex-cant">${items.map(([b, p]) => `<li><b>${b}</b> ${p}</li>`).join('')}</ul>${quote ? `<blockquote>${quote}</blockquote>` : ''}`,
  gloss: items => `<h2>Cheat sheet</h2><dl class="ex-gloss">${items.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`,
  game: (title, intro = '') => `<h2>${title}</h2>${intro ? `<p>${intro}</p>` : ''}<div class="ex-game" aria-live="polite"></div>`,

  /* setTimeout that is cleaned up when the page is left: const t = EX.timers(); t.later(fn, ms); return t.clear */
  timers() {
    const set = new Set();
    return {
      later(fn, ms) { const id = setTimeout(() => { set.delete(id); fn(); }, ms); set.add(id); return id; },
      clear() { set.forEach(clearTimeout); set.clear(); },
    };
  },
};
