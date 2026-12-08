/* =====================================================================
   terminal.js — a zsh-flavoured terminal over the virtual file system.
   OS.Terminal(windowObject, { cwd }) turns a window into a terminal.
   ===================================================================== */
(function () {
  'use strict';
  const { $, esc, fs, SITE: S, i16 } = window.OS;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const BOOT_T = Date.now();

  window.OS.Terminal = function (Wn, opts = {}) {
    Wn.el.classList.add('app-terminal');
    Wn.body.innerHTML = `
      <div class="menubar"><span>File</span><span>Actions</span><span>Edit</span><span>View</span><span>Help</span></div>
      <div class="term" tabindex="-1">
        <div class="term-out" role="log" aria-live="polite"></div>
        <div class="term-in">
          <div class="pr1"></div>
          <div class="pr2"><span class="t-green">└─</span><b class="t-blue">$</b>&nbsp;<input class="term-input" aria-label="Terminal input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></div>
        </div>
      </div>`;
    const term = $('.term', Wn.body), out = $('.term-out', Wn.body), input = $('.term-input', Wn.body), pr1 = $('.pr1', Wn.body), inBox = $('.term-in', Wn.body);
    let cwd = fs.norm(opts.cwd || '~'), oldCwd = cwd, busy = false, abort = false;
    const hist = JSON.parse(sessionStorage.getItem('term-hist') || '[]');
    let hIdx = hist.length;

    const promptHtml = () => `<span class="t-green">┌──(</span><b class="t-blue">${esc(S.user)}㉿${esc(S.host)}</b><span class="t-green">)-[</span><b class="t-white">${esc(fs.pretty(cwd))}</b><span class="t-green">]</span>`;
    const setPrompt = () => { pr1.innerHTML = promptHtml(); Wn.setTitle(`${S.user}@${S.host}: ${fs.pretty(cwd)}`); };
    const print = (html = '', cls = '') => { const d = document.createElement('div'); d.className = 'tl ' + cls; d.innerHTML = html; out.appendChild(d); scroll(); return d; };
    const text = t => print(esc(t));
    const scroll = () => { term.scrollTop = term.scrollHeight; };
    const focus = () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); };
    term.addEventListener('mouseup', focus);
    setPrompt();

    /* --------- formatting helpers --------- */
    const nameHtml = (e) => {
      const n = e.node, cls = n.type === 'dir' ? (n.locked ? 't-dir-locked' : 't-dir') : n.type === 'link' ? 't-link' : /\.sh$/.test(e.name) ? 't-exec' : 't-file';
      return `<a class="${cls}" data-open="${esc(e.path)}" href="#">${esc(e.name)}</a>`;
    };
    const perms = n => n.type === 'dir' ? (n.locked ? 'drwx------' : 'drwxr-xr-x') : n.type === 'link' ? 'lrwxrwxrwx' : '-rw-r--r--';
    const owner = (p, n) => (p.startsWith(fs.HOME) ? S.user : 'root').padEnd(5);
    out.addEventListener('click', e => {
      const a = e.target.closest('[data-open]'); if (!a) return;
      e.preventDefault();
      const node = fs.get(a.dataset.open);
      if (node && node.type === 'dir' && !node.locked) { run('cd ' + quote(fs.pretty(a.dataset.open))); }
      else window.OS.openPath(a.dataset.open);
    });
    const quote = s => /\s/.test(s) ? `"${s}"` : s;
    const tokenize = s => (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(t => t.replace(/^["']|["']$/g, ''));

    /* --------- commands --------- */
    const pageCmd = (href) => () => { text(`Opening ${href} ...`); window.OS.go(href); };
    const C = {
      help() {
        print(`<b class="t-white">Available commands</b>
<span class="t-blue">  navigation </span> ls [-la] [path]   cd [path]   pwd   tree [path]
<span class="t-blue">  files      </span> cat &lt;file&gt;   open &lt;path|url&gt;   find &lt;name&gt;
<span class="t-blue">  pages      </span> about   projects   architect   artex   portal   skills   writeups   resume   contact   files   home   explain [topic]
<span class="t-blue">  system     </span> whoami   id   hostname   uname -a   date   uptime   neofetch   history   clear   exit
<span class="t-blue">  tools      </span> nmap   ping &lt;host&gt;   ip a   socials   email   matrix   sudo   echo   man &lt;cmd&gt;
<span class="t-muted">  Tab completes · ↑/↓ history · Ctrl+L clears · Ctrl+C cancels · click names in ls output to open them</span>`);
      },
      ls(args) {
        const flags = args.filter(a => a.startsWith('-')).join('');
        const all = flags.includes('a'), long = flags.includes('l');
        const targets = args.filter(a => !a.startsWith('-'));
        (targets.length ? targets : ['.']).forEach((t, i) => {
          const p = fs.norm(t, cwd), n = fs.get(p);
          if (!n) return text(`ls: cannot access '${t}': No such file or directory`);
          if (n.locked) return text(`ls: cannot open directory '${t}': Permission denied`);
          if (targets.length > 1) print(`${i ? '\n' : ''}${esc(t)}:`);
          let entries = n.type === 'dir' ? fs.list(p, all) : [{ name: fs.base(p), node: n, path: p }];
          if (all && n.type === 'dir') entries = [{ name: '.', node: n, path: p }, { name: '..', node: fs.get(fs.parent(p)), path: fs.parent(p) }, ...entries];
          if (!entries.length) return;
          if (long) {
            const d = new Date(), stamp = d.toLocaleDateString('en-US', { month: 'short' }) + ' ' + String(d.getDate()).padStart(2) + ' ' + d.toTimeString().slice(0, 5);
            print(`total ${entries.length * 4}\n` + entries.map(e => `${perms(e.node)} 1 ${owner(e.path)} ${owner(e.path)} ${String(fs.size(e.node)).padStart(5)} ${stamp} ${nameHtml(e)}${e.node.type === 'link' ? ` <span class="t-muted">-&gt; ${esc(e.node.href)}</span>` : ''}`).join('\n'));
          } else print(entries.map(e => nameHtml(e)).join('  '), 'wrap');
        });
      },
      cd(args) {
        let t = args[0] || '~';
        if (t === '-') { t = oldCwd; text(fs.pretty(t)); }
        const p = fs.norm(t, cwd), n = fs.get(p);
        if (!n) return text(`cd: no such file or directory: ${t}`);
        if (n.type !== 'dir') return text(`cd: not a directory: ${t}`);
        if (n.locked) return text(`cd: permission denied: ${t}`);
        oldCwd = cwd; cwd = p;
      },
      pwd() { text(cwd); },
      tree(args) {
        const root = fs.norm(args[0] || '.', cwd); let dirs = 0, files = 0;
        const lines = [`<span class="t-dir">${esc(args[0] || '.')}</span>`];
        const walk = (p, pre, depth) => {
          const n = fs.get(p); if (!n || n.locked || depth > 4) return;
          const list = fs.list(p);
          list.forEach((e, i) => {
            const last = i === list.length - 1;
            lines.push(`${pre}${last ? '└── ' : '├── '}${nameHtml(e)}`);
            if (e.node.type === 'dir') { dirs++; walk(e.path, pre + (last ? '    ' : '│   '), depth + 1); } else files++;
          });
        };
        walk(root, '', 0);
        print(lines.join('\n') + `\n\n${dirs} directories, ${files} files`);
      },
      cat(args) {
        if (!args.length) return text('cat: missing operand');
        args.forEach(a => {
          const p = fs.norm(a, cwd), n = fs.get(p);
          if (!n) return text(`cat: ${a}: No such file or directory`);
          if (n.type === 'dir') return text(`cat: ${a}: Is a directory`);
          if (n.locked) return text(`cat: ${a}: Permission denied`);
          if (n.type === 'link') return print(`<span class="t-muted">[Desktop Entry]\nType=Link\nName=${esc(fs.base(p))}</span>\nURL=<a href="${esc(n.href)}" ${n.external ? 'target="_blank" rel="noopener"' : ''}>${esc(n.href)}</a>`);
          text(n.content);
        });
      },
      open(args) {
        const t = args[0];
        if (!t) return text('usage: open <path|url>');
        if (/^https?:\/\//.test(t)) { window.open(t, '_blank', 'noopener'); return text(`Opening ${t}`); }
        const p = fs.norm(t, cwd);
        if (!fs.get(p)) return text(`open: ${t}: No such file or directory`);
        window.OS.openPath(p);
      },
      find(args) {
        const q = (args[args.length - 1] || '').toLowerCase().replace(/\*/g, '');
        if (!q) return text('usage: find <name>');
        const hits = [];
        const walk = p => fs.list(p, true).forEach(e => { if (e.name.toLowerCase().includes(q)) hits.push(e); if (e.node.type === 'dir' && !e.node.locked) walk(e.path); });
        walk('/');
        print(hits.length ? hits.map(e => `<a class="${e.node.type === 'dir' ? 't-dir' : 't-file'}" data-open="${esc(e.path)}" href="#">${esc(e.path)}</a>`).join('\n') : `find: no match for '${esc(q)}'`);
      },
      whoami() { text(S.user); },
      id() { text(`uid=1000(${S.user}) gid=1000(${S.user}) groups=1000(${S.user}),4(adm),20(dialout),27(sudo),100(users),106(netdev),119(wireshark),121(bluetooth),136(scanner),142(kaboxer)`); },
      hostname() { text(S.host); },
      uname(args) { text(args.includes('-a') ? `Linux ${S.host} 6.12.0-portfolio-amd64 #1 SMP PREEMPT_DYNAMIC PortfolioOS 6.12.0-1 (2026-12-05) x86_64 GNU/Linux` : 'Linux'); },
      date() { text(new Date().toString()); },
      uptime() { const m = Math.max(1, Math.round((Date.now() - BOOT_T) / 60000)); text(` ${new Date().toTimeString().slice(0, 8)} up ${m} min,  1 user,  load average: 0.13, 0.08, 0.02`); },
      echo(args, raw) { text(raw.replace(/^echo\s?/, '').replace(/^["']|["']$/g, '').replace(/\$USER/g, S.user).replace(/\$HOME/g, fs.HOME).replace(/\$SHELL/g, '/usr/bin/zsh')); },
      history() { print(hist.map((c, i) => `${String(i + 1).padStart(5)}  ${esc(c)}`).join('\n')); },
      clear() { out.innerHTML = ''; },
      exit() { Wn.close(); },
      whois() { C.about(); },
      about: pageCmd('about.html'), projects: pageCmd('files.html?path=~/Projects'), skills: pageCmd('skills.html'),
      architect: pageCmd('architect.html'), artex: pageCmd('artex.html'), portal: pageCmd('portal.html'), writeups: pageCmd('writeups.html'), blog: pageCmd('writeups.html'), contact: pageCmd('contact.html'), home: pageCmd('index.html'),
      files: pageCmd('files.html?path=' + encodeURIComponent('~')), thunar: (a) => window.OS.go('files.html?path=' + encodeURIComponent(fs.pretty(fs.norm(a[0] || '.', cwd)))),
      firefox: pageCmd('writeups.html'), mousepad: (a) => a[0] ? window.OS.openPath(fs.norm(a[0], cwd), { edit: true }) : pageCmd('about.html')(),
      email() { print(`<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>`); },
      socials() { print(S.socials.map(s => `<span class="t-blue">${esc(s.name.padEnd(11))}</span> <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a>`).join('\n')); },
      sudo(args) {
        if (!args.length) return text('usage: sudo -h | -K | -k | -V\nusage: sudo [-u user] command');
        print(`[sudo] password for ${esc(S.user)}: \n<span class="t-red">${esc(S.user)} is not in the sudoers file.</span>\nThis incident will be reported. 👀`);
      },
      rm(args) {
        if (args.includes('/') && args.some(a => /^-\w*r/.test(a))) return text(`rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe`);
        if (args.includes('--no-preserve-root')) return print('<span class="t-red">Nice try.</span> This is a website, not your actual root partition.');
        text(`rm: cannot remove '${args.filter(a => !a.startsWith('-'))[0] || ''}': Read-only file system`);
      },
      ip(args) {
        if (!args.length) return text('Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }');
        print(`1: lo: &lt;LOOPBACK,UP,LOWER_UP&gt; mtu 65536 qdisc noqueue state UNKNOWN
    inet <span class="t-blue">127.0.0.1</span>/8 scope host lo
2: eth0: &lt;BROADCAST,MULTICAST,UP,LOWER_UP&gt; mtu 1500 qdisc fq_codel state <span class="t-green">UP</span>
    link/ether 08:00:27:13:37:42 brd ff:ff:ff:ff:ff:ff
    inet <span class="t-blue">10.0.2.15</span>/24 brd 10.0.2.255 scope global dynamic eth0
3: tun0: &lt;POINTOPOINT,MULTICAST,NOARP,UP,LOWER_UP&gt; mtu 1500 state UNKNOWN
    inet <span class="t-blue">10.10.14.7</span>/23 scope global tun0`);
      },
      ifconfig() { C.ip(['a']); },
      async nmap(args) {
        const target = args.filter(a => !a.startsWith('-'))[0] || location.hostname || 'localhost';
        text(`Starting Nmap 7.95 ( https://nmap.org ) at ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`);
        await sleep(700); if (abort) return;
        text(`Nmap scan report for ${target}\nHost is up (0.00042s latency).\nNot shown: 994 closed tcp ports (reset)`);
        await sleep(400);
        const rows = [['22/tcp', 'ssh', 'OpenSSH 9.9 (protocol 2.0)', null], ['80/tcp', 'http', 'whoami', 'about.html'], ['443/tcp', 'https', 'projects', 'files.html?path=~/Projects'],
          ['1337/tcp', 'waste', 'skills', 'skills.html'], ['8080/tcp', 'http-proxy', 'writeups', 'writeups.html'], ['25/tcp', 'smtp', 'contact', 'contact.html']];
        print('<b>PORT      STATE SERVICE     VERSION</b>');
        for (const [p, s, v, href] of rows) {
          if (abort) return;
          await sleep(220);
          print(`${p.padEnd(9)} <span class="t-green">open</span>  ${s.padEnd(11)} ${href ? `<a href="${href}">${esc(v)}</a>` : esc(v)}`);
        }
        await sleep(300);
        text(`\nNmap done: 1 IP address (1 host up) scanned in 2.13 seconds`);
      },
      async ping(args) {
        const host = args.filter(a => !a.startsWith('-'))[0];
        if (!host) return text('ping: usage error: Destination address required');
        text(`PING ${host} (93.184.216.34) 56(84) bytes of data.`);
        const times = [];
        for (let i = 1; i <= 4; i++) {
          await sleep(650); if (abort) break;
          const t = (12 + Math.random() * 8).toFixed(1); times.push(+t);
          text(`64 bytes from ${host} (93.184.216.34): icmp_seq=${i} ttl=56 time=${t} ms`);
        }
        text(`\n--- ${host} ping statistics ---\n${times.length} packets transmitted, ${times.length} received, 0% packet loss`);
      },
      neofetch() {
        const L = {
          G: [' ##### ', '##     ', '## ### ', '##   ##', ' ##### '],
          O: [' ##### ', '##   ##', '##   ##', '##   ##', ' ##### '],
          B: ['###### ', '##   ##', '###### ', '##   ##', '###### '],
        };
        const word = [0, 1, 2, 3, 4].map(r => ['G', 'O', 'O', 'B'].map(c => L[c][r]).join('  '));
        const art = ['', '', '', ...word, '', '', '', ''].map(l => esc(l.padEnd(34)));
        const info = [
          `<b class="t-blue">${esc(S.user)}</b>@<b class="t-blue">${esc(S.host)}</b>`, '-'.repeat(S.user.length + S.host.length + 1),
          `<b class="t-blue">OS</b>: PortfolioOS GNU/Linux Rolling x86_64`, `<b class="t-blue">Host</b>: ${esc(S.owner)}`,
          `<b class="t-blue">Kernel</b>: 6.12.0-portfolio-amd64`, `<b class="t-blue">Uptime</b>: ${Math.max(1, Math.round((Date.now() - BOOT_T) / 60000))} mins`,
          `<b class="t-blue">Packages</b>: ${S.projects.length} (projects), ${S.writeups.length} (writeups)`, `<b class="t-blue">Shell</b>: zsh 5.9`,
          `<b class="t-blue">Resolution</b>: ${screen.width}x${screen.height}`, `<b class="t-blue">DE</b>: Xfce 4.20 (in a browser)`,
          `<b class="t-blue">CPU</b>: ${navigator.hardwareConcurrency || 4} cores`, `<b class="t-blue">Role</b>: ${esc(S.role)}`,
        ];
        const colors = ['#1b1d24', '#e5484d', '#3ddc84', '#e5b13a', '#367bf0', '#b46cff', '#2ec4d6', '#e3e6ec'].map(c => `<span style="background:${c}">   </span>`).join('');
        /* side by side needs ~80 columns; on a narrow (phone) terminal, stack the logo above the info */
        if (term.clientWidth >= 660) print(art.map((a, i) => `<span class="t-blue">${a}</span>  ${info[i] || ''}`).join('\n') + `\n${' '.repeat(36)}${colors}`);
        else print(`<span class="t-blue">${word.map(esc).join('\n')}</span>\n\n${info.join('\n')}\n\n${colors}`);
      },
      man(args) {
        const c = args[0];
        if (!c) return text('What manual page do you want?\nFor example, try \'man man\'.');
        if (!C[c]) return text(`No manual entry for ${c}`);
        print(`<b>${esc(c.toUpperCase())}(1)</b>                  User Commands\n\n<b>NAME</b>\n       ${esc(c)} - see 'help' for a one-line summary\n\n<b>BUGS</b>\n       Runs in a browser. Some features may be imaginary.`);
      },
      matrix() {
        return new Promise(resolve => {
          const cv = document.createElement('canvas'); cv.className = 'matrix'; term.appendChild(cv);
          const ctx = cv.getContext('2d'); cv.width = term.clientWidth; cv.height = term.clientHeight;
          cv.style.top = term.scrollTop + 'px';
          const cols = Math.floor(cv.width / 14), drops = Array(cols).fill(0).map(() => Math.random() * -40);
          const chars = 'ｱｲｳｴｵｶｷｸｹｺ0123456789ABCDEF<>/$#';
          const id = setInterval(() => {
            ctx.fillStyle = 'rgba(12,14,18,.12)'; ctx.fillRect(0, 0, cv.width, cv.height);
            ctx.fillStyle = '#3ddc84'; ctx.font = '14px monospace';
            drops.forEach((y, i) => { ctx.fillText(chars[Math.random() * chars.length | 0], i * 14, y * 16); drops[i] = y * 16 > cv.height && Math.random() > .975 ? 0 : y + 1; });
            if (abort) stop();
          }, 45);
          const stop = () => { clearInterval(id); cv.remove(); window.removeEventListener('keydown', stop); resolve(); };
          setTimeout(() => window.addEventListener('keydown', stop, { once: true }), 100);
          cv.addEventListener('click', stop);
          print('<span class="t-muted">press any key to exit</span>');
        });
      },
      vim() { text('Opening vim... just kidding. You would never get out. Try: mousepad <file>'); },
      exit_() {},
    };
    C.ll = (a) => C.ls(['-la', ...a]); C.la = (a) => C.ls(['-a', ...a]); C.dir = C.ls;
    C['xdg-open'] = C.open; C.nano = C.vim; C.vi = C.vim; C.cls = C.clear; C.logout = C.exit;
    C.resume = pageCmd('resume.html'); C.cv = C.resume;
    C.explain = (a) => {
      const topics = (S.explainers || []).filter(t => !t.soon);
      const t = a[0] && topics.find(x => x.slug === a[0].toLowerCase());
      if (a[0] && !t) return text(`explain: no page for '${a[0]}'. Try: ${topics.map(x => x.slug).join(', ')}`);
      pageCmd(t ? 'explained.html?topic=' + t.slug : 'explained.html')();
    };
    delete C.exit_;

    /* --------- run loop --------- */
    async function run(raw) {
      raw = raw.trim();
      print(promptHtml() + `\n<span class="t-green">└─</span><b class="t-blue">$</b> ${esc(raw)}`, 'echo');
      if (raw) { hist.push(raw); sessionStorage.setItem('term-hist', JSON.stringify(hist.slice(-200))); }
      hIdx = hist.length;
      if (!raw) return;
      const segs = raw.split(/\s*(?:&&|;)\s*/);
      busy = true; abort = false; inBox.classList.add('busy');
      for (const seg of segs) {
        const [cmd, ...args] = tokenize(seg);
        if (!cmd) continue;
        const fn = C[cmd];
        try {
          if (fn) await fn(args, seg);
          else print(`<span class="t-red">zsh: command not found: ${esc(cmd)}</span>`);
        } catch (err) { text(String(err)); }
        if (abort) break;
      }
      busy = false; inBox.classList.remove('busy');
      setPrompt(); scroll(); focus();
    }

    /* --------- tab completion --------- */
    function complete() {
      const v = input.value, parts = v.split(/\s+/), last = parts[parts.length - 1];
      let options;
      if (parts.length === 1) options = Object.keys(C).filter(c => c.startsWith(last));
      else {
        const slash = last.lastIndexOf('/');
        const dirPart = slash >= 0 ? last.slice(0, slash + 1) : '', base = slash >= 0 ? last.slice(slash + 1) : last;
        const dir = fs.norm(dirPart || '.', cwd);
        options = fs.list(dir, base.startsWith('.')).filter(e => e.name.startsWith(base)).map(e => dirPart + e.name + (e.node.type === 'dir' ? '/' : ''));
      }
      if (options.length === 1) { parts[parts.length - 1] = options[0] + (parts.length === 1 ? ' ' : ''); input.value = parts.join(' '); }
      else if (options.length > 1) {
        let pre = options[0];
        options.forEach(o => { while (!o.startsWith(pre)) pre = pre.slice(0, -1); });
        if (pre.length > last.length) { parts[parts.length - 1] = pre; input.value = parts.join(' '); }
        else { print(promptHtml() + `\n<span class="t-green">└─</span><b class="t-blue">$</b> ${esc(v)}`, 'echo'); print(options.map(o => esc(o.split('/').filter(Boolean).pop() + (o.endsWith('/') ? '/' : ''))).join('  '), 'wrap'); }
      }
    }

    input.addEventListener('keydown', e => {
      if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && input.selectionEnd === input.selectionStart) {
        if (busy) { abort = true; print('^C'); return; }
        print(promptHtml() + `\n<span class="t-green">└─</span><b class="t-blue">$</b> ${esc(input.value)}^C`, 'echo'); input.value = ''; return;
      }
      if (busy) { e.preventDefault(); return; }
      if (e.key === 'Enter') { const v = input.value; input.value = ''; run(v); }
      else if (e.key === 'Tab') { e.preventDefault(); complete(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) input.value = hist[--hIdx]; }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(hist.length, hIdx + 1); input.value = hist[hIdx] || ''; }
      else if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); C.clear(); }
    });

    if (opts.motd !== false) print(`<span class="t-muted">Linux ${esc(S.host)} 6.12.0-portfolio-amd64 x86_64 · type <b class="t-white">help</b> to list commands</span>`);
    if (opts.run) run(opts.run);
    setTimeout(focus, 60);
    return { run };
  };
})();
