/* =====================================================================
   explainers/encryption.js: "Encryption & key management: the lock is easy, the keys are hard"
   Uses real AES-256-GCM via the browser's Web Crypto API.
   ===================================================================== */
(function () {
  const esc = EX.esc;
  const ROUNDS = [
    { html: '<p class="ex-q">Where should the encryption key for a database live?</p>', choices: ['In a config file next to the database', 'In a separate key management service (KMS) or HSM'], answer: 1,
      why: 'Keeping the key next to the lock means a thief takes both. Separate key storage, with its own access control and logs, is the point.' },
    { html: '<p class="ex-q">A laptop with full-disk encryption is stolen while switched off. The thief gets…</p>', choices: ['Everything on it', 'A very expensive paperweight'], answer: 1,
      why: 'Encryption at rest protects lost and stolen devices. (While the laptop is on and unlocked, though, the data is readable.)' },
    { html: '<p class="ex-q">The company deletes the only copy of a key. The data it protected is…</p>', choices: ['Recoverable by the vendor', 'Gone forever'], answer: 1,
      why: 'Strong encryption has no back door. That\'s great against thieves, terrible if you lose the key. It\'s also a feature: "crypto-shredding" deletes data by deleting its key.' },
  ];

  const html = `
${EX.hero('Encryption: the lock is easy, the keys are hard', 'Encryption scrambles data so only someone with the right <b>key</b> can read it. Modern encryption (like AES) is effectively unbreakable. In practice, attackers don\'t break the lock, they find the key. That\'s why <b>key management</b> is the real job.', 6, 'Intermediate')}
${EX.tldr('Encrypt data <b>in transit</b> (TLS, the padlock) and <b>at rest</b> (disks, databases, backups). Keep keys away from the data, in a KMS or HSM, with access control, logging and rotation. Lose the key and the data is gone, which can also be a way to delete it on purpose.')}
${EX.cast([
  ['🔒', 'The lock', 'The algorithm (AES, RSA…). Public, well tested, effectively unbreakable.'],
  ['🔑', 'The key', 'A long random secret. Whoever has it can read everything.'],
  ['🏦', 'The key bank', 'A KMS or HSM: special systems that store keys and do crypto without handing the key out.'],
])}

<h2>Lock it up (for real)</h2>
<p>This uses genuine <b>AES-256-GCM</b> encryption, running in your browser. Try the buttons in order, then break things.</p>
<div class="ex-sim ex-enc">
  <label class="ex-enc-lbl">📝 Secret message</label>
  <textarea class="field ex-enc-in" rows="2" spellcheck="false">Q4 acquisition target: Example Corp. Offer £42m. Do not share!</textarea>
  <div class="ex-enc-btns">
    <button type="button" class="btn" data-a="gen">🔑 Generate key</button>
    <button type="button" class="btn primary" data-a="enc">🔒 Encrypt</button>
    <button type="button" class="btn" data-a="dec">🔓 Decrypt with current key</button>
    <button type="button" class="btn" data-a="rot">🔁 Rotate key</button>
    <button type="button" class="btn" data-a="lose">🗑️ Lose the key</button>
  </div>
  <div class="ex-enc-keys"></div>
  <div class="ex-enc-ct"></div>
  <div class="ex-enc-out" aria-live="polite"></div>
</div>

<h2>Three states of data</h2>
${EX.cards([
  ['🚚 In transit', 'Moving across a network. Protected by TLS (the HTTPS padlock) and ' + EX.link('vpn', 'VPNs') + '.'],
  ['🗄️ At rest', 'Sitting on a disk, in a database or in a backup. Protected by disk and database encryption.'],
  ['🧠 In use', 'Being processed in memory. The hardest to protect. "Confidential computing" is an emerging fix.'],
], 'three')}

<h2>Envelope encryption: how the cloud does it</h2>
${EX.steps([
  ['Data key', 'A fresh key encrypts the actual data, fast and local.'],
  ['Master key', 'A master key in the KMS/HSM encrypts that data key. The master key never leaves the KMS.'],
  ['Store together', 'Encrypted data + encrypted data key are stored side by side. Useless without the KMS.'],
  ['Decrypt', 'Ask the KMS to unwrap the data key (access-checked and logged), then decrypt locally.'],
])}

${EX.game('Quick check')}

${EX.cant('What encryption can\'t do', [
  ['Protect data from someone with the key.', 'If an attacker steals an admin\'s login, the app happily decrypts everything for them.'],
  ['Protect data in use.', 'Once decrypted for processing or display, it\'s readable in memory and on screen.'],
  ['Forgive sloppy keys.', 'Keys in code repos, shared by email or never rotated undo all the maths.'],
  ['Hide metadata.', 'Who talked to whom, when, and how much can still leak.'],
], 'Encryption turns a data-protection problem into a key-protection problem. That\'s progress, because keys are small and easier to guard.')}

${EX.gloss([
  ['Symmetric encryption', 'The same key locks and unlocks (e.g. AES). Fast, used for bulk data.'],
  ['Asymmetric encryption', 'A public key locks, a private key unlocks (e.g. RSA, elliptic curves). Used for TLS, signatures and passkeys.'],
  ['TLS', 'The protocol behind the HTTPS padlock. Encryption in transit.'],
  ['KMS', 'Key management service: creates, stores, rotates and controls keys.'],
  ['HSM', 'Hardware security module: a tamper-resistant device that keeps keys inside it.'],
  ['Key rotation', 'Regularly replacing keys, so a leaked key exposes less.'],
  ['Crypto-shredding', 'Deleting data by destroying the key that encrypted it.'],
])}`;

  function init(root) {
    EX.quiz(root.querySelector('.ex-game'), ROUNDS, { rank: (s, n) => s === n ? '🏦 Key Banker' : '🔑 Key Holder' });
    const subtle = window.crypto && crypto.subtle;
    const out = root.querySelector('.ex-enc-out'), ctEl = root.querySelector('.ex-enc-ct'), keysEl = root.querySelector('.ex-enc-keys');
    const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
    const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    let key = null, keyId = 0, keyFp = '', ct = null;   // ct = { iv, data, keyId }
    const say = (cls, html) => { out.innerHTML = `<div class="ex-verdict ${cls}">${html}</div>`; };
    const showKey = () => { keysEl.innerHTML = key ? `🔑 Current key <b>#${keyId}</b> <code>${keyFp}…</code> <span class="ex-muted">(256 random bits, shown as a short fingerprint)</span>` : '<span class="ex-muted">No key.</span>'; };
    async function gen() { key = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']); keyId++; keyFp = hex(await subtle.exportKey('raw', key)).slice(0, 16); showKey(); }
    if (!subtle) { out.innerHTML = '<p class="ex-muted">Your browser blocks Web Crypto on this page (it needs HTTPS). The demo works on the live site.</p>'; return; }
    root.querySelector('.ex-enc-btns').addEventListener('click', async e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      try {
        switch (b.dataset.a) {
          case 'gen': await gen(); say('ok', `New key #${keyId} created. Real systems would create this inside a KMS.`); break;
          case 'enc': {
            if (!key) await gen();
            const iv = crypto.getRandomValues(new Uint8Array(12));
            const data = await subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(root.querySelector('.ex-enc-in').value));
            ct = { iv, data, keyId };
            ctEl.innerHTML = `<div class="ex-enc-lbl">🔒 What a thief sees (encrypted with key #${keyId}):</div><code class="ex-enc-blob">${b64(data)}</code>`;
            say('ok', 'Encrypted! Try changing one letter of the message and encrypting again: the output looks completely different.');
            break;
          }
          case 'dec': {
            if (!ct) return say('warn', 'Encrypt something first.');
            if (!key) return say('bad', '🗑️ There is no key. The ciphertext above is now just random-looking bytes, <b>forever</b>. (That\'s crypto-shredding.)');
            const pt = await subtle.decrypt({ name: 'AES-GCM', iv: ct.iv }, key, ct.data);
            say('ok', `🔓 Decrypted with key #${keyId}: <b>${esc(new TextDecoder().decode(pt))}</b>`);
            break;
          }
          case 'rot': {
            const old = keyId; await gen();
            say('warn', `🔁 Rotated: key #${old} → #${keyId}. Data locked with #${old} must be re-encrypted (or #${old} kept, retired, just for reading). Try decrypting now.`);
            break;
          }
          case 'lose': key = null; showKey(); say('bad', '🗑️ The key is gone. Try decrypting.'); break;
        }
      } catch (_) {
        say('bad', `⛔ Decryption failed. This data was locked with key #${ct.keyId}, and you're using key #${keyId}. AES-GCM refuses a wrong key outright, with no partial output.`);
      }
    });
    showKey();
  }

  EXPLAINERS.encryption = { html, init };
})();
