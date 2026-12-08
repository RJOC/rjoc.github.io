/* =====================================================================
   lab-gcp.js: Lab Portal console. A training simulator of a Google Cloud
   console (IAM, service accounts, org policies, storage, compute,
   firewall, Logs Explorer, Security Command Center) for the fictional
   Halcyon Labs projects. Not affiliated with Google.
   ===================================================================== */
(function () {
  'use strict';
  const { esc, ic, head, guide, card, chip, sel, tog, link, table, kv, toast } = LP;
  const S = LP.state('gcp');
  const flag = k => LP.flag('gcp', k);
  const SA = 'ci-deployer@halcyon-prod.iam.gserviceaccount.com';

  const DATA = {
    iam: [
      { id: 'b1', who: 'priya@halcyon.example', kind: 'user', scope: 'Organisation', role: 'Organization Administrator', basic: false },
      { id: 'b2', who: 'group:platform-eng@halcyon.example', kind: 'group', scope: 'halcyon-prod', role: 'Compute Admin', basic: false },
      { id: 'b3', who: 'jordan@halcyon.example', kind: 'user', scope: 'halcyon-prod', role: 'Owner', basic: true, note: 'Granted "temporarily" for a launch 7 months ago' },
      { id: 'b4', who: 'ben@halcyon.example', kind: 'user', scope: 'halcyon-prod', role: 'Editor', basic: true, note: 'Former contractor, left 96 days ago' },
      { id: 'b5', who: 'dave.consult@mail.example', kind: 'external', scope: 'halcyon-prod', role: 'Viewer', basic: true, note: 'Personal account outside the organisation' },
      { id: 'b6', who: SA, kind: 'sa', scope: 'halcyon-prod', role: 'Editor', basic: true, rec: 'Cloud Run Developer + Artifact Registry Writer', note: 'Recommender: used 14 of 9,000+ permissions in 90 days' },
      { id: 'b7', who: 'group:engineering@halcyon.example', kind: 'group', scope: 'halcyon-dev', role: 'Editor', basic: true, note: 'Dev project: acceptable for now' },
    ],
    sas: [
      { email: SA, project: 'halcyon-prod', desc: 'Deploys api-gateway from GitHub Actions', disabled: false,
        keys: [{ id: '7f3a91c2', created: '211 days ago', last: 'Today, 09:16 from 203.0.113.140', deleted: false }, { id: 'e91b04aa', created: 'Today, 09:18', last: 'Today, 09:19 from 203.0.113.140', deleted: false }] },
      { email: 'backup-runner@halcyon-prod.iam.gserviceaccount.com', project: 'halcyon-prod', desc: 'Nightly exports (uses attached identity, no keys)', disabled: false, keys: [] },
      { email: 'legacy-etl@halcyon-dev.iam.gserviceaccount.com', project: 'halcyon-dev', desc: 'Old ETL job', disabled: false, keys: [{ id: 'c01de55e', created: '3 years ago', last: '400+ days ago', deleted: false }] },
    ],
    buckets: [
      { name: 'halcyon-prod-exports', project: 'halcyon-prod', loc: 'EU', public: true, ubla: false, desc: 'Nightly customer CSV exports for the finance team' },
      { name: 'halcyon-web-assets', project: 'halcyon-prod', loc: 'EU', public: true, ubla: true, desc: 'Public images, CSS and JS for halcyon.example (public on purpose)', intended: true },
      { name: 'halcyon-tf-state', project: 'halcyon-prod', loc: 'EU', public: false, ubla: true, desc: 'Terraform state' },
    ],
    vms: [
      { name: 'api-gateway-1', zone: 'europe-west1-b', type: 'e2-standard-2', created: '90 days ago', by: 'Terraform', status: 'RUNNING', ip: '198.51.100.5', snap: false },
      { name: 'bastion', zone: 'europe-west1-b', type: 'e2-micro', created: '1 year ago', by: 'priya@halcyon.example', status: 'RUNNING', ip: '198.51.100.6', snap: false },
      { name: 'gpu-worker-7f', zone: 'us-central1-a', type: 'a2-highgpu-8g (8 GPUs)', created: 'Today, 09:17', by: `${SA} (key 7f3a91c2)`, status: 'RUNNING', ip: '192.0.2.200', snap: false, bad: true },
    ],
    fw: [
      { name: 'allow-ssh-anywhere', dir: 'Ingress', src: '0.0.0.0/0', ports: 'tcp:22', targets: 'All instances' },
      { name: 'allow-https', dir: 'Ingress', src: '0.0.0.0/0', ports: 'tcp:443', targets: 'Tag: web' },
      { name: 'allow-iap-ssh', dir: 'Ingress', src: '35.235.240.0/20', ports: 'tcp:22', targets: 'All instances' },
    ],
    pol: [
      { id: 'storage.publicAccessPrevention', name: 'Enforce public access prevention', desc: 'Buckets can never be made public. Exceptions can be set per project (e.g. for website assets).', on: false },
      { id: 'iam.disableServiceAccountKeyCreation', name: 'Disable service account key creation', desc: 'No downloadable JSON keys. CI uses Workload Identity Federation (short-lived tokens) instead.', on: false },
      { id: 'iam.allowedPolicyMemberDomains', name: 'Domain restricted sharing', desc: 'IAM roles can only be granted to identities in halcyon.example.', on: false },
      { id: 'compute.requireOsLogin', name: 'Require OS Login', desc: 'SSH access is tied to IAM identities instead of keys in metadata.', on: false },
      { id: 'compute.vmExternalIpAccess', name: 'Restrict VM external IP addresses', desc: 'Only listed VMs may have public IPs.', on: false },
    ],
    logs: [
      { id: 'l1', time: 'Today 09:19', method: 'storage.objects.get', who: SA, ip: '203.0.113.140', res: 'halcyon-prod-exports/customers-2026-12-07.csv', rtype: 'gcs_bucket', sev: 'INFO' },
      { id: 'l2', time: 'Today 09:18', method: 'google.iam.admin.v1.CreateServiceAccountKey', who: SA, ip: '203.0.113.140', res: SA + ' (new key e91b04aa)', rtype: 'service_account', sev: 'NOTICE' },
      { id: 'l3', time: 'Today 09:17', method: 'v1.compute.instances.insert', who: SA, ip: '203.0.113.140', res: 'zones/us-central1-a/instances/gpu-worker-7f', rtype: 'gce_instance', sev: 'NOTICE' },
      { id: 'l4', time: 'Today 09:15', method: 'google.cloud.secretmanager.v1.SecretManagerService.AccessSecretVersion', who: SA, ip: '203.0.113.140', res: 'projects/halcyon-prod/secrets/db-password', rtype: 'secretmanager_secret', sev: 'INFO' },
      { id: 'l5', time: 'Today 09:14', method: 'SetIamPolicy (dry run: testIamPermissions)', who: SA, ip: '203.0.113.140', res: 'projects/halcyon-prod', rtype: 'project', sev: 'INFO' },
      { id: 'l6', time: 'Today 08:02', method: 'storage.objects.get', who: 'allUsers (anonymous)', ip: '198.51.100.201', res: 'halcyon-prod-exports/customers-2026-12-07.csv', rtype: 'gcs_bucket', sev: 'INFO' },
      { id: 'l7', time: 'Today 06:00', method: 'google.cloud.run.v1.Services.ReplaceService', who: SA, ip: '192.0.2.10', res: 'services/api-gateway', rtype: 'cloud_run_revision', sev: 'NOTICE' },
      { id: 'l8', time: 'Yesterday 22:40', method: 'storage.objects.list', who: 'allUsers (anonymous)', ip: '203.0.113.66', res: 'halcyon-prod-exports', rtype: 'gcs_bucket', sev: 'INFO' },
      { id: 'l9', time: 'Yesterday 22:41', method: 'storage.objects.get', who: 'allUsers (anonymous)', ip: '203.0.113.66', res: 'halcyon-prod-exports/customers-2026-12-06.csv', rtype: 'gcs_bucket', sev: 'INFO' },
      { id: 'l10', time: '12 days ago', method: 'storage.setIamPermissions', who: 'jordan@halcyon.example', ip: '198.51.100.20', res: 'halcyon-prod-exports (added allUsers: Storage Object Viewer)', rtype: 'gcs_bucket', sev: 'NOTICE' },
      { id: 'l11', time: '30 days ago', method: 'SetIamPolicy', who: 'jordan@halcyon.example', ip: '198.51.100.20', res: 'projects/halcyon-prod (added dave.consult@mail.example: Viewer)', rtype: 'project', sev: 'NOTICE' },
    ],
  };

  const NAV = [
    [null, [['dashboard', 'Dashboard', 'home']]],
    ['IAM & Admin', [['iam', 'IAM', 'admin'], ['sa', 'Service accounts', 'key'], ['orgpolicy', 'Organisation policies', 'rules']]],
    ['Resources', [['storage', 'Cloud Storage', 'bucket'], ['compute', 'Compute Engine', 'server'], ['firewall', 'VPC firewall', 'fire']]],
    ['Operations', [['logs', 'Logs Explorer', 'log'], ['scc', 'Security Command Center', 'shield']]],
  ];
  const B = n => S.buckets.find(b => b.name === n);
  const P = id => S.pol.find(p => p.id === id).on;
  const ciSA = () => S.sas.find(s => s.email === SA);
  const VM = n => S.vms.find(v => v.name === n);
  const IAM = id => S.iam.find(b => b.id === id);

  /* Findings are computed from the current state, like a posture scanner. */
  function findings() {
    return [
      { id: 'F1', cat: 'Public bucket ACL', cls: 'Misconfiguration', sev: 'High', res: 'halcyon-prod-exports', active: B('halcyon-prod-exports').public, fix: 'storage/halcyon-prod-exports',
        why: 'allUsers can list and read objects. The bucket holds customer CSV exports.' },
      { id: 'F2', cat: 'Anomalous service account key use', cls: 'Threat', sev: 'Critical', res: SA, active: ciSA().keys.some(k => !k.deleted) && !ciSA().disabled, fix: 'sa',
        why: 'Key 7f3a91c2, normally used only from GitHub Actions (192.0.2.10), was used from 203.0.113.140 to read a secret, launch a GPU VM and create a new key.' },
      { id: 'F3', cat: 'Execution: cryptocurrency mining', cls: 'Threat', sev: 'High', res: 'gpu-worker-7f', active: VM('gpu-worker-7f').status === 'RUNNING', fix: 'compute',
        why: 'New 8-GPU instance in a region the company never uses, connecting to a known mining pool.' },
      { id: 'F4', cat: 'Open SSH port', cls: 'Misconfiguration', sev: 'High', res: 'firewall allow-ssh-anywhere', active: S.fw.some(f => f.name === 'allow-ssh-anywhere' && f.src === '0.0.0.0/0'), fix: 'firewall',
        why: 'TCP 22 is open to the whole internet on every instance.' },
      { id: 'F5', cat: 'Basic role (Owner) granted on production', cls: 'Misconfiguration', sev: 'Medium', res: 'jordan@halcyon.example', active: !!IAM('b3'), fix: 'iam',
        why: 'Owner can change IAM itself. Use predefined roles.' },
      { id: 'F6', cat: 'Non-organisation IAM member', cls: 'Misconfiguration', sev: 'Medium', res: 'dave.consult@mail.example', active: !!IAM('b5'), fix: 'iam',
        why: 'A personal account outside halcyon.example can read production.' },
      { id: 'F7', cat: 'Over-privileged service account', cls: 'Misconfiguration', sev: 'Medium', res: SA, active: IAM('b6') && IAM('b6').role === 'Editor', fix: 'iam',
        why: 'The CI deployer has Editor on production, so whoever steals its key can do almost anything (as happened today).' },
      { id: 'F8', cat: 'User-managed service account key not rotated', cls: 'Misconfiguration', sev: 'Low', res: 'legacy-etl (c01de55e)', active: S.sas[2].keys.some(k => !k.deleted), fix: 'sa',
        why: 'Key is 3 years old and unused for over 400 days.' },
    ];
  }
  const PAGES = {};

  PAGES.dashboard = () => {
    const f = findings().filter(x => x.active);
    return head('Halcyon Labs', 'Organisation: halcyon.example · projects halcyon-prod, halcyon-dev (training simulator)') +
      guide('how cloud gets breached', 'Most cloud incidents come from <b>identity</b> (stolen keys, over-broad roles) and <b>misconfiguration</b> (public buckets, open ports), not clever exploits. Your loop: <b>Security Command Center</b> to find problems, <b>Logs Explorer</b> (Cloud Audit Logs) to see what actually happened, <b>IAM / org policies</b> to fix the cause. Audit logs also stream to the ' + link('/siem/query', 'SIEM') + ' as <code>gcp</code> events.') +
      `<div class="gw-grid3">
        ${card(`${ic('shield')} Active findings`, `<b class="gw-big ${f.length ? 't-bad' : 't-ok'}">${f.length}</b><p>${f.filter(x => x.cls === 'Threat').length} threats · ${f.filter(x => x.cls !== 'Threat').length} misconfigurations</p>${link('scc', 'Open Security Command Center')}`)}
        ${card(`${ic('admin')} IAM`, `<b class="gw-big">${S.iam.length}</b><p>${S.iam.filter(b => b.basic && b.scope === 'halcyon-prod').length} basic roles on production</p>${link('iam', 'Review IAM')}`)}
        ${card(`${ic('server')} Compute`, `<b class="gw-big">${S.vms.filter(v => v.status === 'RUNNING').length}</b><p>running instances</p>${link('compute', 'View instances')}`)}
      </div>` +
      card('Projects', table(['Project', 'Purpose', 'Billing this month'], `<tr><td><b>halcyon-prod</b></td><td>Production: api-gateway on Cloud Run, exports, secrets</td><td>${VM('gpu-worker-7f').status === 'RUNNING' ? '<b class="t-bad">€4,870 (forecast spike)</b>' : '€1,210'}</td></tr><tr><td><b>halcyon-dev</b></td><td>Development and testing</td><td>€180</td></tr>`, '', 'flat'));
  };

  /* -------------------------------------------------------------- IAM */
  PAGES.iam = () => head('IAM', 'Who has which role, where') +
    guide('least privilege', '<b>Basic roles</b> (Owner, Editor, Viewer) are far too broad for production: Editor can change almost everything, Owner can also change IAM. Replace them with predefined roles. Remove people who have left, and anyone from outside your domain. For service accounts, the <b>IAM recommender</b> shows which permissions were actually used.') +
    table(['Principal', 'Scope', 'Role', 'Notes', ''], S.iam.map(b => `<tr><td><b>${esc(b.who)}</b><small class="t-mut">${b.kind === 'sa' ? 'Service account' : b.kind === 'external' ? '<span class="t-bad">External account</span>' : b.kind === 'group' ? 'Group' : 'User'}</small></td>
      <td>${esc(b.scope)}</td><td>${b.basic && b.scope === 'halcyon-prod' ? chip(b.role, 'bad') : chip(b.role, 'blue')}</td><td class="t-mut">${esc(b.note || '')}</td>
      <td class="nowrap">${b.rec && b.role === 'Editor' ? `<button type="button" class="gw-btn sm primary" data-iam="rec:${b.id}">Apply recommendation</button> ` : ''}${b.id === 'b1' ? '' : `<button type="button" class="gw-btn sm danger" data-iam="rm:${b.id}">Remove</button>`}</td></tr>`).join(''));

  PAGES.sa = () => head('Service accounts', 'Machine identities and their keys') +
    guide('service account keys', 'A downloaded <b>JSON key</b> is a password that never expires and works from anywhere: once it leaks (say, from CI secrets) the attacker <i>is</i> that service account. After a leak, check whether the attacker <b>created more keys</b>, then delete them all or disable the account. Long-term fix: no keys at all, with <b>Workload Identity Federation</b> for GitHub Actions.') +
    S.sas.map((s, i) => card(`${ic('key')} ${esc(s.email)}`, `<p class="t-mut">${esc(s.desc)} · ${esc(s.project)}</p>${s.disabled ? chip('Disabled', 'grey') : ''}
      ${s.keys.length ? table(['Key ID', 'Created', 'Last used', ''], s.keys.map((k, j) => `<tr class="${k.deleted ? 'gone' : ''}"><td><code>${esc(k.id)}</code></td><td>${/Today/.test(k.created) ? `<b class="t-bad">${esc(k.created)}</b>` : esc(k.created)}</td><td class="${/203\./.test(k.last) ? 't-bad' : 't-mut'}">${esc(k.last)}</td>
        <td>${k.deleted ? chip('Deleted', 'grey') : `<button type="button" class="gw-btn sm danger" data-key="${i}:${j}">Delete key</button>`}</td></tr>`).join(''), '', 'flat') : '<p class="t-mut">No user-managed keys.</p>'}
      ${s.keys.length ? `<div class="gw-actions"><button type="button" class="gw-btn sm" data-sadis="${i}">${s.disabled ? 'Enable' : 'Disable'} service account</button></div>` : ''}`)).join('');

  PAGES.orgpolicy = () => head('Organisation policies', 'Guardrails that apply to every project') +
    guide('preventive controls', 'Fixing one bucket helps once; an <b>org policy</b> stops the whole class of mistake everywhere, forever. These five are the usual starting set. Enforcing them after the fact can break things (the website bucket needs a public exception), so roll out carefully.') +
    S.pol.map(p => card('', `<div class="gw-polrow"><div><b>${esc(p.name)}</b><small class="t-mut"><code>${esc(p.id)}</code></small><p class="t-mut">${esc(p.desc)}</p></div>${tog('pol.' + p.id, p.on, p.on ? 'Enforced' : 'Not enforced')}</div>`)).join('');

  /* -------------------------------------------------------------- resources */
  PAGES.storage = () => head('Cloud Storage', 'Buckets') +
    guide('public data', '"Public" means <code>allUsers</code> or <code>allAuthenticatedUsers</code> has a role on the bucket. Some buckets are public on purpose (website assets); most are accidents. Before removing access, check the <b>data access logs</b> to learn whether anyone already downloaded the data: that decides whether you have a breach to report.') +
    table(['Bucket', 'Purpose', 'Location', 'Public access', 'Uniform access', ''], S.buckets.map(b => `<tr><td><b>${esc(b.name)}</b></td><td class="t-mut">${esc(b.desc)}</td><td>${esc(b.loc)}</td>
      <td>${b.public ? chip('Public to internet', b.intended ? 'warn' : 'bad') : chip('Not public', 'ok')}</td><td>${b.ubla ? chip('On', 'ok') : chip('Off', 'grey')}</td>
      <td class="nowrap">${b.public ? `<button type="button" class="gw-btn sm danger" data-bkt="${esc(b.name)}">Remove public access</button>` : ''} ${link('logs/' + b.name, 'Logs')}</td></tr>`).join(''));

  PAGES.compute = () => head('Compute Engine', 'VM instances') +
    guide('a suspicious instance', 'Cryptominers are the most common payload after a cloud key is stolen: big GPU machines in odd regions. Before you delete, <b>snapshot the disk</b> so there\'s evidence to examine, then <b>stop</b> the instance to stop the bill and the mining.') +
    table(['Name', 'Zone', 'Machine type', 'Created', 'Created by', 'External IP', 'Status', ''], S.vms.map(v => `<tr class="${v.bad && v.status === 'RUNNING' ? 'hl' : ''}"><td><b>${esc(v.name)}</b></td><td>${esc(v.zone)}</td><td>${esc(v.type)}</td><td class="t-mut">${esc(v.created)}</td><td class="t-mut">${esc(v.by)}</td><td class="t-mut">${esc(v.ip)}</td>
      <td>${v.status === 'RUNNING' ? chip('Running', 'ok') : chip('Stopped', 'grey')}${v.snap ? ' ' + chip('Snapshot taken', 'blue') : ''}</td>
      <td class="nowrap">${v.snap ? '' : `<button type="button" class="gw-btn sm" data-vm="snap:${esc(v.name)}">Snapshot disk</button> `}${v.status === 'RUNNING' ? `<button type="button" class="gw-btn sm danger" data-vm="stop:${esc(v.name)}">Stop</button>` : ''}</td></tr>`).join(''));

  PAGES.firewall = () => head('VPC firewall rules', 'Network: default') +
    guide('network exposure', 'SSH or RDP open to <code>0.0.0.0/0</code> gets brute-forced within minutes. Limit SSH to the <b>Identity-Aware Proxy</b> range (<code>35.235.240.0/20</code>), so people connect through an identity check instead of straight from the internet.') +
    table(['Name', 'Direction', 'Source ranges', 'Protocols / ports', 'Targets', ''], S.fw.map((f, i) => `<tr><td><b>${esc(f.name)}</b></td><td>${esc(f.dir)}</td>
      <td>${f.name === 'allow-ssh-anywhere' ? sel('fw.' + i, [['0.0.0.0/0', '0.0.0.0/0 (anywhere)'], ['35.235.240.0/20', '35.235.240.0/20 (IAP only)']], f.src) : f.src === '0.0.0.0/0' ? chip(f.src, 'warn') : esc(f.src)}</td><td><code>${esc(f.ports)}</code></td><td>${esc(f.targets)}</td>
      <td><button type="button" class="gw-btn sm danger" data-fwdel="${i}">Delete</button></td></tr>`).join(''));

  /* -------------------------------------------------------------- logs explorer */
  const FIELDS = { 'protopayload.methodname': 'method', 'protopayload.authenticationinfo.principalemail': 'who', 'protopayload.requestmetadata.callerip': 'ip', 'protopayload.resourcename': 'res', 'resource.type': 'rtype', severity: 'sev',
    method: 'method', principal: 'who', ip: 'ip', resource: 'res' };
  let lq = '', lqApplied = '', lqErr = '';
  function runLogs(q) {
    lqErr = '';
    const terms = []; let rest = q.replace(/\bAND\b/g, ' ');
    rest = rest.replace(/([\w.]+)\s*(!=|=|:)\s*("([^"]*)"|\S+)/g, (m, f, op, v, qv) => {
      const k = FIELDS[f.toLowerCase()]; if (!k) { lqErr = `Unknown field "${f}". Try protoPayload.methodName, protoPayload.authenticationInfo.principalEmail, protoPayload.requestMetadata.callerIp, protoPayload.resourceName, resource.type or severity.`; return ' '; }
      terms.push({ k, op, v: (qv !== undefined ? qv : v).toLowerCase() }); return ' '; });
    rest.trim().split(/\s+/).filter(Boolean).forEach(w => terms.push({ k: '*', op: ':', v: w.replace(/^"|"$/g, '').toLowerCase() }));
    if (lqErr) return [];
    return S.logs.filter(r => terms.every(t => { const val = t.k === '*' ? Object.values(r).join(' ').toLowerCase() : String(r[t.k]).toLowerCase();
      return t.op === '=' ? val === t.v : t.op === '!=' ? val !== t.v : val.includes(t.v); }));
  }
  PAGES.logs = arg => {
    if (arg !== undefined && lqApplied !== location.hash) { lqApplied = location.hash; lq = arg; }
    const rows = lq.trim() ? runLogs(lq) : S.logs;
    if (lq.trim() && !lqErr) {
      if (rows.some(r => r.id === 'l2') && rows.some(r => r.id === 'l3') && rows.every(r => r.who === SA || /203\.0\.113\.140/.test(r.ip))) flag('logs_sa');
      if (rows.some(r => r.id === 'l6') && rows.some(r => r.id === 'l9') && rows.every(r => /halcyon-prod-exports/.test(r.res))) flag('logs_bucket');
    }
    return head('Logs Explorer', 'Cloud Audit Logs: admin activity and data access') +
      guide('reading audit logs', 'Every API call is logged with <b>who</b> (principalEmail), <b>from where</b> (callerIp) and <b>what</b> (methodName, resourceName). Filter on the suspicious principal or IP to get the attacker\'s whole timeline, then on the resource to see who else touched it. One line per condition; <code>=</code> is exact, <code>:</code> means "contains", and a bare word searches everything.') +
      `<div class="gw-card gw-query"><textarea class="lp-code" rows="3" spellcheck="false" data-in="lq" placeholder='protoPayload.authenticationInfo.principalEmail="${esc(SA)}"'>${esc(lq)}</textarea>
        <div class="gw-qrow" style="margin-top:10px"><button type="button" class="gw-btn primary" data-lrun="1">${ic('play')} Run query</button>
        <button type="button" class="gw-btn sm" data-lex='protoPayload.requestMetadata.callerIp="203.0.113.140"'>Example: by IP</button>
        <button type="button" class="gw-btn sm" data-lex='protoPayload.resourceName:"halcyon-prod-exports"'>Example: by resource</button></div></div>` +
      (lqErr ? `<div class="gw-alertbox">${ic('warn')}<div>${esc(lqErr)}</div></div>` : '') +
      `<div class="gw-resbar"><b>${rows.length} log entr${rows.length === 1 ? 'y' : 'ies'}</b></div>` +
      table(['Time', 'Severity', 'Method', 'Principal', 'Caller IP', 'Resource'], rows.map(r => `<tr class="${/203\./.test(r.ip) ? 'hl' : ''}"><td class="t-mut nowrap">${esc(r.time)}</td><td>${chip(r.sev, r.sev === 'NOTICE' ? 'blue' : 'grey')}</td><td><code>${esc(r.method)}</code></td><td>${esc(r.who)}</td><td class="${/203\./.test(r.ip) ? 't-bad' : 't-mut'}">${esc(r.ip)}</td><td>${esc(r.res)}</td></tr>`).join(''), 'No entries match.');
  };

  /* -------------------------------------------------------------- SCC */
  PAGES.scc = arg => {
    const all = findings(), f = arg && all.find(x => x.id === arg);
    if (f) {
      flag('scc_' + f.id);
      return `<div class="gw-crumb">${link('scc', 'Security Command Center')} › ${esc(f.cat)}</div>` + head(esc(f.cat), `${esc(f.cls)} · ${esc(f.res)}`, `<span>${LP.sev(f.sev)} ${f.active ? chip('Active', 'bad') : chip('Inactive (fixed)', 'ok')}</span>`) +
        guide('working a finding', 'Misconfiguration findings go <b>inactive</b> on their own once the setting is fixed. Threat findings mean something already happened: confirm the scope in Logs Explorer before cleaning up, or you may miss what the attacker left behind.') +
        card('Details', kv([['Why it matters', esc(f.why)], ['Resource', esc(f.res)], ['Next step', link(f.fix, 'Go to the resource →')], ['Investigate', link(f.id === 'F1' ? 'logs/halcyon-prod-exports' : f.id === 'F2' || f.id === 'F3' ? 'logs/' + SA : 'logs', 'Open Logs Explorer →')]]));
    }
    return head('Security Command Center', 'Findings across the organisation') +
      guide('the findings queue', 'SCC combines <b>misconfigurations</b> (posture) and <b>threats</b> (detections from logs and runtime). Threats first, then high-severity misconfigurations that make threats possible: today\'s stolen key was so damaging because the account had Editor.') +
      table(['Category', 'Class', 'Resource', 'Severity', 'State'], all.map(x => `<tr class="click" data-go="scc/${x.id}"><td><b>${esc(x.cat)}</b></td><td>${x.cls === 'Threat' ? chip('Threat', 'bad') : chip('Misconfiguration', 'grey')}</td><td class="t-mut">${esc(x.res)}</td><td>${LP.sev(x.sev)}</td><td>${x.active ? chip('Active', 'bad') : chip('Inactive', 'ok')}</td></tr>`).join(''));
  };

  /* ================================================================ LABS */
  const LABS = [
    { id: 'bucket', name: 'Public bucket with customer data', who: 'halcyon-prod-exports', steps: [
      { t: 'Open the "Public bucket ACL" finding', go: 'scc/F1', ok: () => S.f.scc_F1 },
      { t: 'Find who downloaded from it in the logs (filter on the bucket name)', go: 'logs/halcyon-prod-exports', ok: () => S.f.logs_bucket },
      { t: 'Remove public access from halcyon-prod-exports (leave the website bucket alone)', go: 'storage', ok: () => !B('halcyon-prod-exports').public && B('halcyon-web-assets').public },
      { t: 'Enforce the public access prevention org policy', go: 'orgpolicy', ok: () => P('storage.publicAccessPrevention') }],
      debrief: 'The logs showed anonymous downloads from two outside IPs, so this is a reportable data exposure, not just a misconfiguration: that is why you check logs before closing. The org policy stops the next bucket going public; the website bucket would get a project-level exception.' },
    { id: 'sakey', name: 'Stolen service account key', who: 'ci-deployer (from the GitHub CI compromise)', steps: [
      { t: 'Open the "Anomalous service account key use" finding', go: 'scc/F2', ok: () => S.f.scc_F2 },
      { t: 'Trace everything the key did (filter on the principal or 203.0.113.140)', go: 'logs/203.0.113.140', ok: () => S.f.logs_sa },
      { t: 'Delete every key on ci-deployer, including the one the attacker created', go: 'sa', ok: () => ciSA().keys.every(k => k.deleted) },
      { t: 'Snapshot, then stop, the GPU instance the attacker launched', go: 'compute', ok: () => VM('gpu-worker-7f').snap && VM('gpu-worker-7f').status !== 'RUNNING' },
      { t: 'Enforce "Disable service account key creation"', go: 'orgpolicy', ok: () => P('iam.disableServiceAccountKeyCreation') }],
      debrief: 'The attacker used the key stolen from CI to read the database password, start a cryptominer and create a second key for persistence. Deleting only the original key would have left them in. Also rotate db-password, since it was read. With key creation disabled, CI moves to Workload Identity Federation: short-lived tokens with nothing to steal.' },
    { id: 'lp', name: 'Least privilege on production', who: 'halcyon-prod IAM', steps: [
      { t: 'Remove Jordan\'s Owner role on halcyon-prod', go: 'iam', ok: () => !IAM('b3') },
      { t: 'Remove the former contractor (ben@)', go: 'iam', ok: () => !IAM('b4') },
      { t: 'Remove the external personal account', go: 'iam', ok: () => !IAM('b5') },
      { t: 'Apply the IAM recommendation for the ci-deployer service account', go: 'iam', ok: () => IAM('b6') && IAM('b6').role !== 'Editor' },
      { t: 'Enforce domain restricted sharing', go: 'orgpolicy', ok: () => P('iam.allowedPolicyMemberDomains') }],
      debrief: 'Basic roles, leftover contractors and outside accounts are the classic cloud access-review findings. Applying the recommender to the CI account matters most: had it been a Cloud Run deployer instead of Editor, the stolen key couldn\'t have launched VMs or read secrets.' },
    { id: 'net', name: 'Close network exposure', who: 'VPC default network', steps: [
      { t: 'Restrict allow-ssh-anywhere to the IAP range (or delete it)', go: 'firewall', ok: () => !S.fw.some(f => f.name === 'allow-ssh-anywhere' && f.src === '0.0.0.0/0') },
      { t: 'Enforce Require OS Login', go: 'orgpolicy', ok: () => P('compute.requireOsLogin') },
      { t: 'Enforce Restrict VM external IP addresses', go: 'orgpolicy', ok: () => P('compute.vmExternalIpAccess') }],
      debrief: 'SSH now goes through IAP, which checks the user\'s identity and device first, and OS Login ties access to IAM so removing a person removes their SSH access too. Restricting external IPs keeps new VMs off the internet by default.' },
  ];

  /* -------------------------------------------------------------- actions */
  const log = (method, res) => S.logs.unshift({ id: 'u' + Date.now(), time: 'Just now', method, who: 'guest@halcyon.example', ip: '198.51.100.99', res, rtype: 'audit', sev: 'NOTICE' });
  function set(key, v) {
    const [a, ...rest] = key.split('.'), b = rest.join('.');
    if (a === 'pol') { const p = S.pol.find(x => x.id === b); if (p) { p.on = v; log('SetOrgPolicy', `${b} → ${v ? 'enforced' : 'not enforced'}`); } }
    else if (a === 'fw') { const f = S.fw[+b]; if (f) { f.src = v; log('v1.compute.firewalls.patch', `${f.name} source → ${v}`); toast(`${esc(f.name)} now allows ${esc(v)}.`); } }
  }
  function click(t) {
    const im = t.closest('[data-iam]'); if (im) { const [act, id] = im.dataset.iam.split(':'); const b = IAM(id); if (!b) return true;
      if (act === 'rm') { S.iam = S.iam.filter(x => x.id !== id); log('SetIamPolicy', `removed ${b.who}: ${b.role} on ${b.scope}`); toast(`Removed ${esc(b.role)} from ${esc(b.who)}.`); }
      if (act === 'rec') { b.role = b.rec; b.basic = false; b.note = 'Least-privilege roles from IAM recommender'; log('SetIamPolicy', `${b.who}: Editor → ${b.rec}`); toast('Recommendation applied.'); }
      LP.changed(); return true; }
    const k = t.closest('[data-key]'); if (k) { const [i, j] = k.dataset.key.split(':').map(Number); const key = S.sas[i].keys[j]; key.deleted = true; log('google.iam.admin.v1.DeleteServiceAccountKey', `${S.sas[i].email} key ${key.id}`); LP.changed(); toast(`Key ${esc(key.id)} deleted.`); return true; }
    const sd = t.closest('[data-sadis]'); if (sd) { const s = S.sas[+sd.dataset.sadis]; s.disabled = !s.disabled; log(s.disabled ? 'DisableServiceAccount' : 'EnableServiceAccount', s.email); LP.changed(); toast(`${esc(s.email)} ${s.disabled ? 'disabled' : 'enabled'}.`); return true; }
    const bk = t.closest('[data-bkt]'); if (bk) { const b = B(bk.dataset.bkt); if (b) { b.public = false; log('storage.setIamPermissions', `${b.name}: removed allUsers`); toast(b.intended ? `${esc(b.name)} is private now… and the website\'s images just broke. That bucket was public on purpose.` : `${esc(b.name)} is no longer public.`); LP.changed(); } return true; }
    const vm = t.closest('[data-vm]'); if (vm) { const [act, n] = vm.dataset.vm.split(':'); const v = VM(n); if (v) { if (act === 'snap') { v.snap = true; log('v1.compute.disks.createSnapshot', `${n}-forensics`); toast(`Disk snapshot ${esc(n)}-forensics created.`); } else { v.status = 'TERMINATED'; log('v1.compute.instances.stop', n); toast(`${esc(n)} stopped.${v.snap ? '' : ' (No snapshot was taken first: evidence on the disk may be lost if it is deleted.)'}`); } LP.changed(); } return true; }
    const fd = t.closest('[data-fwdel]'); if (fd) { const f = S.fw[+fd.dataset.fwdel]; S.fw.splice(+fd.dataset.fwdel, 1); if (f) { log('v1.compute.firewalls.delete', f.name); toast(`Firewall rule ${esc(f.name)} deleted.`); } LP.changed(); return true; }
    if (t.closest('[data-lrun]')) { const box = LP.root().querySelector('[data-in="lq"]'); lq = box ? box.value : lq; return true; }
    const ex = t.closest('[data-lex]'); if (ex) { lq = ex.dataset.lex; return true; }
    return false;
  }

  LP.register({
    id: 'gcp', ver: 1, title: 'Cloud console (training)', home: 'dashboard', theme: 'th-gcp', notice: 'not affiliated with Google',
    tile: { sec: 'cloud', name: 'Google Cloud', sub: 'IAM, logs & Security Command Center', mark: 'GC', c: '#0b57d0', tags: 'gcp cloud iam bucket service account audit logs scc' },
    brand: { name: 'Cloud console', icon: 'cloud', search: 'Search resources, principals or pages' },
    data: () => DATA, nav: NAV, pages: PAGES, labs: LABS, set, click,
    badge: k => k === 'scc' ? findings().filter(f => f.active && f.cls === 'Threat').length : 0,
    search: q => [...S.buckets.filter(b => b.name.includes(q)).map(b => ['storage', b.name, 'Bucket']), ...S.vms.filter(v => v.name.includes(q)).map(v => ['compute', v.name, 'Instance']),
      ...S.iam.filter(b => b.who.toLowerCase().includes(q)).map(b => ['iam', b.who, 'Principal'])],
    input: t => { if (t.dataset.in === 'lq') lq = t.value; },
    keydown: e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.dataset.in === 'lq') { lq = e.target.value; return true; } return false; },
    onReset: () => { lq = ''; lqApplied = ''; lqErr = ''; },
    onSameRoute: () => { lqApplied = ''; },
  });
})();
