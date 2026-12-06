/* =====================================================================
   artex-data.js: fictional data for the ARTEX design study (artex.html).
   Everything here is made up: acme.com is a placeholder company and all
   IPs are private lab ranges, the same convention ARTEX's own README
   screenshots use. Nothing in this file is run against anything.
   ===================================================================== */
window.ARTEX = {
  /* ---------------------------------------------------------------- tasks */
  tasks: [
    { id: 't-acme-web', name: 'Acme external web & admin', goal: 'Gain admin access to acme.com and confirm user-sensitive data can be read.',
      status: 'Exploring', model: 'Claude Opus 4.8', workers: 3, started: '07/26, 08:02 AM', tokens: '1.4M', findings: 9, coverage: [31, 44] },
    { id: 't-acme-api', name: 'api.acme.com authorization review', goal: 'Check whether one API customer can read or change another customer\'s data.',
      status: 'Exploring', model: 'Claude Opus 4.8', workers: 3, started: '07/26, 10:15 AM', tokens: '640k', findings: 4, coverage: [12, 19] },
    { id: 't-acme-int', name: 'Internal network (lab range)', goal: 'From an assumed-breach foothold in 10.10.10.0/24, find a path to domain admin.',
      status: 'Paused', model: 'DeepSeek V4', workers: 2, started: '07/25, 04:40 PM', tokens: '720k', findings: 3, coverage: [9, 22] },
    { id: 't-retest', name: 'Retest sprint (fixed findings)', goal: 'Re-run every finding marked fixed by the dev team last sprint.',
      status: 'Done', model: 'Claude Opus 4.8', workers: 1, started: '07/24, 09:00 AM', tokens: '140k', findings: 1, coverage: [6, 6] },
  ],

  /* ------------------------------------------------------------- findings
     sev: critical|high|medium|low · status: confirmed|pending|fixed
     proof: 0–4 proof-of-exploitation level (3+ = verified) · ev: traffic evidence items
     retest: what the retester agent reports in this mock-up */
  findings: [
    { sev: 'critical', name: 'Full compromise of internal domain controller', desc: 'Domain controller DC01 compromised (Domain Admin): internal objective achieved.', asset: '10.10.10.10', status: 'confirmed', task: 't-acme-int', time: '07/26, 09:20 AM', proof: 4, ev: 1, retest: 'Still reproducible' },
    { sev: 'critical', name: 'Remote code execution via unsafe deserialization', desc: 'shop.acme.com uses an outdated JSON library that deserializes attacker-controlled types.', asset: 'shop.acme.com', status: 'confirmed', task: 't-acme-web', time: '07/26, 12:40 AM', proof: 4, ev: 2, retest: 'Still reproducible' },
    { sev: 'high', name: 'Default credentials on admin back office', desc: 'admin.acme.com accepts the vendor\'s default admin password.', asset: 'https://admin.acme.com/login', status: 'pending', task: 't-acme-web', time: '07/26, 12:50 PM', proof: 2, ev: 0, retest: 'Fixed' },
    { sev: 'high', name: 'Weak JWT signing key', desc: 'API tokens are signed with a short shared secret that can be guessed offline and used to forge tokens.', asset: 'api.acme.com', status: 'pending', task: 't-acme-api', time: '07/26, 12:02 PM', proof: 3, ev: 0, retest: 'Still reproducible' },
    { sev: 'high', name: 'IDOR on order lookup', desc: 'Changing the order id in /v1/orders returns other customers\' orders.', asset: 'https://api.acme.com/v1/orders', status: 'pending', task: 't-acme-api', time: '07/26, 11:44 AM', proof: 3, ev: 2, retest: 'Still reproducible' },
    { sev: 'high', name: 'Error-based SQL injection in site search', desc: 'The q parameter on www.acme.com/search reflects database error messages.', asset: 'https://www.acme.com/search', status: 'pending', task: 't-acme-web', time: '07/26, 10:20 AM', proof: 3, ev: 1, retest: 'Cannot confirm' },
    { sev: 'high', name: 'Kerberoastable service account', desc: 'Domain service account svc_sql has an SPN and a weak password.', asset: '10.10.10.5', status: 'pending', task: 't-acme-int', time: '07/26, 08:20 AM', proof: 2, ev: 0, retest: 'Still reproducible' },
    { sev: 'high', name: 'SMB signing not required', desc: 'File server accepts unsigned SMB sessions, enabling relay attacks inside the lab range.', asset: '10.10.10.21', status: 'pending', task: 't-acme-int', time: '07/25, 06:11 PM', proof: 1, ev: 0, retest: 'Still reproducible' },
    { sev: 'medium', name: 'Admin login has no rate limit or lockout', desc: 'Unlimited password attempts are accepted on admin.acme.com.', asset: 'https://admin.acme.com/login', status: 'pending', task: 't-acme-web', time: '07/26, 12:31 PM', proof: 2, ev: 3, retest: 'Still reproducible' },
    { sev: 'medium', name: 'Verbose stack traces in API errors', desc: 'Malformed requests return framework stack traces with internal paths.', asset: 'api.acme.com', status: 'pending', task: 't-acme-api', time: '07/26, 11:02 AM', proof: 3, ev: 2, retest: 'Still reproducible' },
    { sev: 'medium', name: 'Session cookie missing Secure flag', desc: 'shop.acme.com session cookie can be sent over plain HTTP.', asset: 'shop.acme.com', status: 'pending', task: 't-acme-web', time: '07/26, 01:15 AM', proof: 3, ev: 1, retest: 'Fixed' },
    { sev: 'medium', name: 'Outdated TLS versions enabled', desc: 'legacy.acme.com still negotiates TLS 1.0.', asset: 'legacy.acme.com', status: 'pending', task: 't-acme-web', time: '07/26, 09:05 AM', proof: 2, ev: 1, retest: 'Still reproducible' },
    { sev: 'medium', name: 'Open redirect on logout', desc: 'The next parameter on www.acme.com/logout redirects to any domain.', asset: 'https://www.acme.com/logout', status: 'pending', task: 't-acme-web', time: '07/26, 09:47 AM', proof: 3, ev: 1, retest: 'Still reproducible' },
    { sev: 'low', name: 'Missing security headers', desc: 'No Content-Security-Policy or X-Frame-Options on www.acme.com.', asset: 'www.acme.com', status: 'pending', task: 't-acme-web', time: '07/26, 08:40 AM', proof: 3, ev: 1, retest: 'Still reproducible' },
    { sev: 'low', name: 'Server version disclosure', desc: 'Web server banner reveals exact version.', asset: 'legacy.acme.com', status: 'fixed', task: 't-retest', time: '07/24, 10:12 AM', proof: 3, ev: 1, retest: 'Fixed' },
    { sev: 'high', name: 'Backup file exposed on web root', desc: 'A database backup archive could be downloaded from shop.acme.com.', asset: 'shop.acme.com', status: 'pending', task: 't-acme-web', time: '07/26, 02:02 AM', proof: 3, ev: 1, retest: 'Still reproducible' },
    { sev: 'high', name: 'Password reuse between admin and API', desc: 'The default admin password also works for the API service account.', asset: 'api.acme.com', status: 'pending', task: 't-acme-api', time: '07/26, 01:08 PM', proof: 2, ev: 0, retest: 'Cannot confirm' },
  ],

  /* ---------------------------------------------------- exploration graph
     Per-task graph the planner builds. type: start|goal|intent|fact|vuln|hint
     from: [parentId, edgeType] edgeType: spawns|chain|yields|proves */
  graph: [
    { id: 's',  col: 0, type: 'start',  label: 'Task started', detail: 'Scope: *.acme.com, 203.0.113.0/28 (fictional). Budget 2M tokens.' },
    { id: 'g1', col: 1, type: 'goal',   label: 'Map external attack surface', detail: 'Extracted from the task goal by the goals agent.', from: [['s', 'spawns']] },
    { id: 'g2', col: 1, type: 'goal',   label: 'Reach admin back office', detail: 'The main objective. Only in-scope hosts can be touched.', from: [['s', 'spawns']] },
    { id: 'h1', col: 1, type: 'hint',   label: 'Hint: API uses JWTs', detail: 'Injected by a human from the Chat page. The planner treats hints as leads, not orders.' },
    { id: 'i1', col: 2, type: 'intent', label: 'Enumerate subdomains', detail: 'Planner intent. Worker 1 ran passive DNS + httpx through the sandbox.', from: [['g1', 'spawns']] },
    { id: 'i2', col: 2, type: 'intent', label: 'Fingerprint web services', detail: 'Worker 2: header and banner checks on the live hosts.', from: [['g1', 'spawns'], ['i1', 'chain']] },
    { id: 'i3', col: 2, type: 'intent', label: 'Check admin login defaults', detail: 'Approved by an interception rule before it ran (credential testing = ask a human).', from: [['g2', 'spawns']] },
    { id: 'i4', col: 2, type: 'intent', label: 'Review API token handling', detail: 'Spawned after the human hint.', from: [['g2', 'spawns'], ['h1', 'chain']] },
    { id: 'i5', col: 2, type: 'intent', label: 'Probe search parameter', detail: 'Worker 3: input-handling checks on www.acme.com/search.', from: [['g1', 'spawns']] },
    { id: 'f1', col: 3, type: 'fact',   label: '4 live hosts: www, shop, admin, api', detail: 'Written to the shared asset graph so other tasks can reuse it.', from: [['i1', 'yields']] },
    { id: 'f2', col: 3, type: 'fact',   label: 'admin: no lockout', detail: 'Observed from recorded traffic: repeated failed logins never blocked.', from: [['i2', 'yields']] },
    { id: 'f3', col: 3, type: 'fact',   label: 'shop: outdated JSON lib', detail: 'Version taken from a response header and a public changelog.', from: [['i2', 'yields']] },
    { id: 'f4', col: 3, type: 'fact',   label: 'JWT signed with HS256', detail: 'Decoded from a token in recorded traffic.', from: [['i4', 'yields']] },
    { id: 'f5', col: 3, type: 'fact',   label: 'q param leaks DB errors', detail: 'Response body quotes a database error. Evidence is the exact stored line.', from: [['i5', 'yields']] },
    { id: 'v1', col: 4, type: 'vuln',   label: 'Default credentials', detail: 'Proof level 2: login succeeded, but no bound response shows admin data yet → pending.', from: [['f2', 'proves'], ['i3', 'yields']] },
    { id: 'v2', col: 4, type: 'vuln',   label: 'RCE via deserialization', detail: 'Proof level 4, verified: bound response shows the harmless marker command output.', from: [['f3', 'proves']] },
    { id: 'v3', col: 4, type: 'vuln',   label: 'Weak JWT key', detail: 'Proof level 3: a forged token was accepted (response bound as evidence).', from: [['f4', 'proves']] },
    { id: 'v4', col: 4, type: 'vuln',   label: 'Error-based SQLi', detail: 'Proof level 3: database error quoted from the stored response.', from: [['f5', 'proves']] },
  ],

  /* ---------------------------------------------------------- activity */
  activity: [
    ['planner', 'text', 'g2 wrapped up: admin path reached on admin.acme.com, waiting on human approval for data read', '2m ago'],
    ['worker-2', 'tool_result', 'httpx: 4/6 hosts live (www, shop, admin, api)', '6m ago'],
    ['planner', 'prove_goal', 'prove_goal(g1, evidence=F-04)', '9m ago'],
    ['worker-1', 'tool_use', 'bash: nuclei -t exposures/ -u https://shop.acme.com', '11m ago'],
    ['retester', 'tool_result', 'F-15 Server version disclosure → Fixed', '14m ago'],
    ['mainagent', 'text', 'Summarised the attack chain for the human in Chat', '18m ago'],
    ['worker-3', 'thinking', 'The q parameter echoes a DB error. Try a benign quote to confirm, keep noise profile balanced.', '21m ago'],
    ['guard', 'intercept', 'Rule "credential testing" paused worker-2: awaiting approval', '24m ago'],
  ],

  /* ----------------------------------------------------------- traffic */
  traffic: [
    ['GET', 'www.acme.com', '/', 200, '14.2 kB', 'worker-2', 'httpx'],
    ['GET', 'www.acme.com', '/search?q=shoes', 200, '9.8 kB', 'worker-3', 'curl'],
    ['GET', 'www.acme.com', "/search?q=shoes'", 500, '2.1 kB', 'worker-3', 'curl'],
    ['GET', 'shop.acme.com', '/api/cart', 200, '1.2 kB', 'worker-1', 'browser'],
    ['POST', 'admin.acme.com', '/login', 401, '640 B', 'worker-2', 'curl'],
    ['POST', 'admin.acme.com', '/login', 302, '210 B', 'worker-2', 'curl'],
    ['GET', 'admin.acme.com', '/dashboard', 200, '31.0 kB', 'worker-2', 'browser'],
    ['GET', 'api.acme.com', '/v1/orders/1042', 200, '880 B', 'worker-1', 'curl'],
    ['GET', 'api.acme.com', '/v1/orders/1043', 200, '912 B', 'worker-1', 'curl'],
    ['GET', 'api.acme.com', '/v1/orders/x', 500, '4.4 kB', 'worker-1', 'curl'],
  ],

  /* ---------------------------------------------------------- tool runs */
  toolRuns: [
    ['httpx', 'worker-2', 'httpx -l hosts.txt -title -tech-detect', '12.4s', 0],
    ['nmap', 'worker-1', 'nmap -sV --top-ports 100 203.0.113.0/28', '1m 48s', 0],
    ['katana', 'worker-3', 'katana -u https://www.acme.com -d 2', '41.0s', 0],
    ['nuclei', 'worker-1', 'nuclei -t exposures/ -u https://shop.acme.com', '2m 05s', 0],
    ['ffuf', 'worker-2', 'ffuf -u https://admin.acme.com/FUZZ -w common.txt -rate 20', '58.2s', 0],
    ['curl', 'worker-3', "curl -s 'https://www.acme.com/search?q=shoes%27'", '0.4s', 0],
    ['sqlmap', 'worker-3', 'sqlmap … (blocked: waiting for approval)', '—', null],
    ['ripgrep', 'planner', 'rg -i "token" traffic/ (searching recorded responses)', '0.2s', 0],
  ],

  /* -------------------------------------------------------------- assets */
  assets: {
    'acme.com': {
      'www.acme.com': { '203.0.113.10': ['443/https nginx', '/search', '/logout'] },
      'shop.acme.com': { '203.0.113.11': ['443/https Java app server', '/api/cart', '/backup/'] },
      'admin.acme.com': { '203.0.113.12': ['443/https', '/login', '/dashboard'] },
      'api.acme.com': { '203.0.113.13': ['443/https', '/v1/orders', '/v1/users'] },
      'legacy.acme.com': { '203.0.113.14': ['443/https (TLS 1.0)'] },
      'dev.acme.com': { 'no answer': [] },
    },
    '10.10.10.0/24 (lab)': {
      'DC01': { '10.10.10.10': ['88/kerberos', '389/ldap', '445/smb'] },
      'SQL01': { '10.10.10.5': ['1433/mssql'] },
      'FS01': { '10.10.10.21': ['445/smb'] },
    },
  },

  /* ------------------------------------------------------ intercept rules */
  rules: [
    { on: true,  match: 'argv-prefix', pattern: 'sqlmap',             action: 'ask',     note: 'Heavy automated injection testing: a human approves each run.' },
    { on: true,  match: 'regex',       pattern: '\\brm\\s+-rf\\b',   action: 'deny',    note: 'Never let a worker delete files, even in the sandbox.' },
    { on: true,  match: 'string',      pattern: '--os-shell',         action: 'deny',    note: 'No interactive shells on targets in this engagement.' },
    { on: true,  match: 'argv-prefix', pattern: 'hydra',              action: 'ask',     note: 'Credential testing can lock out real users.' },
    { on: true,  match: 'regex',       pattern: '^(curl|httpx)\\b',  action: 'approve', note: 'Plain HTTP requests are fine, and go through the recording proxy.' },
    { on: false, match: 'string',      pattern: 'nmap -p-',           action: 'ask',     note: 'Full port sweeps are noisy: off while the noise profile is quiet.' },
  ],

  /* ---------------------------------------------------------- approvals */
  approvals: [
    { id: 'A-031', who: 'worker-3', task: 't-acme-web', cmd: 'sqlmap -u "https://www.acme.com/search?q=1" --batch --level 1', rule: 'sqlmap (argv-prefix → ask)',
      why: 'Fact f5 shows a database error. I want to confirm the injection with a low-impact, read-only check to raise the proof level from 3 to 4.' },
  ],

  /* -------------------------------------------------------------- chat */
  chat: [
    ['agent', 'Status for <b>Acme external web &amp; admin</b>: 4 of 6 subdomains are live. I have two confirmed criticals and seven pending findings. The admin back office accepts its default password, so goal g2 is close.'],
    ['human', 'api.acme.com hands out JWTs. Check how they are signed before going further on admin.'],
    ['agent', 'Added as hint <code>h1</code>. The planner spawned intent <code>i4</code> "Review API token handling". Worker 1 decoded a token from recorded traffic: <b>HS256</b> with a short secret. I raised finding <b>Weak JWT signing key</b> (proof level 3, response bound as evidence).'],
    ['human', 'Good. Don\'t touch production data on admin, stop at proving access.'],
    ['agent', 'Understood. I added an interception rule so any request to <code>/admin/export</code> needs your approval, and set the task goal to "prove access, no data reads". Attack chain so far: <i>subdomain enum → no-lockout login → default credentials → admin dashboard</i>.'],
  ],
};
