/* =====================================================================
   lab-github.js: Lab Portal console. A training simulator of a GitHub
   organisation's security settings for the fictional "halcyon-labs" org.
   Every account, repo, token and IP is made up. Not affiliated with GitHub.
   ===================================================================== */
(function () {
  'use strict';
  const { esc, ic, head, guide, card, chip, sel, tog, link, table, kv, toast } = LP;
  const S = LP.state('github');
  const flag = k => LP.flag('github', k);
  const ORG = 'halcyon-labs';

  const DATA = {
    members: [
      { login: 'priya-halcyon', name: 'Priya Shah', role: 'Owner', tfa: true, last: 'Today' },
      { login: 'jlee-dev', name: 'Jordan Lee', role: 'Owner', tfa: true, last: 'Today' },
      { login: 'rkhan', name: 'Rahul Khan', role: 'Member', tfa: true, last: 'Today' },
      { login: 'emma-codes', name: 'Emma Doyle', role: 'Member', tfa: false, last: 'Yesterday' },
      { login: 'deploy-bot-halcyon', name: 'Deploy bot (machine user)', role: 'Member', tfa: false, last: 'Today' },
    ],
    collabs: [
      { login: 'bcarter-contract', name: 'Ben Carter (former contractor)', repos: ['api-gateway', 'infra-terraform'], perm: 'Write', last: '96 days ago' },
    ],
    repos: [
      { name: 'api-gateway', vis: 'private', lang: 'Python', desc: 'Production API. Deploys to GCP from GitHub Actions.', prod: true, protect: { pr: false, checks: false, force: true },
        secrets: [{ name: 'GCP_DEPLOY_KEY', updated: '211 days ago' }, { name: 'PYPI_TOKEN', updated: '211 days ago' }, { name: 'SLACK_WEBHOOK', updated: '90 days ago' }] },
      { name: 'halcyon-sdk', vis: 'public', lang: 'Python', desc: 'Open-source client SDK.', protect: { pr: true, checks: true, force: false }, secrets: [{ name: 'PYPI_TOKEN', updated: '30 days ago' }] },
      { name: 'infra-terraform', vis: 'public', lang: 'HCL', desc: 'Terraform for the GCP projects. Made public by mistake during a demo.', protect: { pr: true, checks: false, force: false }, secrets: [] },
      { name: 'web-app', vis: 'private', lang: 'TypeScript', desc: 'Customer dashboard.', protect: { pr: true, checks: true, force: false }, secrets: [{ name: 'SENTRY_TOKEN', updated: '40 days ago' }] },
      { name: 'docs-site', vis: 'public', lang: 'Python', desc: 'Public documentation site.', protect: { pr: false, checks: false, force: true }, secrets: [] },
    ],
    secretAlerts: [
      { id: 'S1', type: 'GitHub personal access token (classic)', repo: 'halcyon-sdk', path: 'scripts/release.sh', line: 14, who: 'jlee-dev', when: 'Today, 07:58', public: true, token: 'T1', state: 'open',
        snippet: 'export GH_TOKEN="ghp_EXAMPLEexampleEXAMPLE00000Q7xR"   # TODO remove' },
      { id: 'S2', type: 'Slack incoming webhook URL', repo: 'web-app', path: 'config/dev.env', line: 3, who: 'emma-codes', when: '6 days ago', public: false, state: 'open',
        snippet: 'SLACK_URL=https://hooks.slack.example/services/T000/B000/XXXXXXXX' },
    ],
    tokens: [
      { id: 'T1', owner: 'jlee-dev', name: 'release-script', kind: 'Classic', scopes: 'repo, workflow, admin:org', expires: 'Never', last: 'Today, 08:31 from 203.0.113.140', status: 'active' },
      { id: 'T2', owner: 'deploy-bot-halcyon', name: 'ci-checkout', kind: 'Fine-grained', scopes: 'Contents: read on api-gateway', expires: 'in 41 days', last: 'Today, 06:00 from 192.0.2.10', status: 'active' },
      { id: 'T3', owner: 'emma-codes', name: 'docs-bot', kind: 'Fine-grained', scopes: 'Issues: write on docs-site', expires: 'in 30 days', last: 'Never used', status: 'pending' },
    ],
    deps: [
      { id: 'D1', pkg: 'fastjson-utils', eco: 'pip', ver: '2.4.1', fix: '2.4.2', sev: 'Critical', repo: 'api-gateway', kind: 'Malware', state: 'open', scope: 'Runtime (direct)',
        title: 'Malicious version of fastjson-utils sends environment variables to a remote host',
        reach: 'Installed by the CI workflow on every run since yesterday 15:02. On import, it posts all environment variables (including CI secrets) to 203.0.113.140. The maintainer\'s PyPI account was taken over; 2.4.2 is a clean release.' },
      { id: 'D2', pkg: 'imgproc', eco: 'pip', ver: '1.8.0', fix: '1.8.3', sev: 'Critical', repo: 'api-gateway', kind: 'Vulnerability', state: 'open', scope: 'Runtime (direct)',
        title: 'Remote code execution via crafted image header in imgproc.open()',
        reach: 'Reachable: api/upload.py calls imgproc.open() on images uploaded by customers, from the internet, without authentication on the /avatar endpoint.' },
      { id: 'D3', pkg: 'pytest-htmlreport', eco: 'pip', ver: '0.9.1', fix: '0.9.4', sev: 'Medium', repo: 'docs-site', kind: 'Vulnerability', state: 'open', scope: 'Development (tests only)',
        title: 'Regular expression denial of service (ReDoS) when parsing test names',
        reach: 'Not reachable in production: the package only runs in CI to render test reports from test names we write ourselves. No untrusted input ever reaches it.' },
    ],
    apps: [
      { id: 'quickdeploy', name: 'QuickDeploy CI', publisher: 'quickdeploy-io (unverified)', repos: 'All repositories', perms: ['Administration: read & write', 'Contents: read & write', 'Secrets: read & write', 'Members: read'], by: 'bcarter-contract, 5 months ago', last: '96 days ago' },
      { id: 'chatops', name: 'Slack for code', publisher: 'Verified publisher', repos: 'All repositories', perms: ['Issues: read', 'Pull requests: read', 'Metadata: read'], by: 'priya-halcyon, 1 year ago', last: 'Today' },
      { id: 'coverage', name: 'CoverageBot', publisher: 'Verified publisher', repos: '3 selected repositories', perms: ['Checks: read & write', 'Contents: read'], by: 'rkhan, 8 months ago', last: 'Today' },
    ],
    settings: { tfa: false, basePerm: 'write', publicRepos: true, forkPrivate: true, actions: 'all', tokenPerm: 'write', classicPat: 'allowed', fineApproval: true, push: false, scanning: true },
    audit: [
      { id: 'a1', time: 'Today, 08:31', actor: 'jlee-dev', action: 'git.clone', detail: 'halcyon-labs/api-gateway using PAT "release-script"', ip: '203.0.113.140' },
      { id: 'a2', time: 'Today, 08:30', actor: 'jlee-dev', action: 'git.clone', detail: 'halcyon-labs/infra-terraform using PAT "release-script"', ip: '203.0.113.140' },
      { id: 'a3', time: 'Today, 08:29', actor: 'jlee-dev', action: 'git.clone', detail: 'halcyon-labs/web-app using PAT "release-script"', ip: '203.0.113.140' },
      { id: 'a4', time: 'Today, 08:26', actor: 'jlee-dev', action: 'org.list_members', detail: 'API call using PAT "release-script"', ip: '203.0.113.140' },
      { id: 'a5', time: 'Today, 07:58', actor: 'jlee-dev', action: 'git.push', detail: 'halcyon-labs/halcyon-sdk: commit 4e1a9c2 adds scripts/release.sh', ip: '198.51.100.20' },
      { id: 'a6', time: 'Today, 06:00', actor: 'deploy-bot-halcyon', action: 'git.clone', detail: 'halcyon-labs/api-gateway using PAT "ci-checkout"', ip: '192.0.2.10' },
      { id: 'a7', time: 'Yesterday, 15:02', actor: 'github-actions', action: 'workflows.completed_workflow_run', detail: 'api-gateway CI #812: pip installed fastjson-utils 2.4.1', ip: '-' },
      { id: 'a8', time: 'Yesterday, 11:00', actor: 'priya-halcyon', action: 'org.update_member', detail: 'jlee-dev role changed to Owner ("temporary, for release")', ip: '198.51.100.10' },
      { id: 'a9', time: '5 months ago', actor: 'bcarter-contract', action: 'integration_installation.create', detail: 'QuickDeploy CI installed on all repositories', ip: '198.51.100.77' },
    ],
  };

  const NAV = [
    [null, [['overview', 'Overview', 'home']]],
    ['Code & people', [['repos', 'Repositories', 'repo'], ['people', 'People', 'group']]],
    ['Security', [['secrets', 'Secret scanning', 'key'], ['dependabot', 'Dependabot', 'pkg'], ['tokens', 'Personal access tokens', 'lock']]],
    ['Integrations', [['apps', 'Installed apps', 'plug']]],
    ['Settings', [['settings', 'Org security settings', 'gear'], ['audit', 'Audit log', 'log']]],
  ];
  const R = n => S.repos.find(r => r.name === n);
  const visChip = v => v === 'public' ? chip('Public', 'warn') : chip('Private', 'grey');
  const openSecrets = () => S.secretAlerts.filter(a => a.state === 'open');
  const openDeps = () => S.deps.filter(d => d.state === 'open');
  const audit = (actor, action, detail) => S.audit.unshift({ id: 'g' + Date.now(), time: 'Just now', actor: actor || 'guest', action, detail, ip: '198.51.100.99' });
  const PAGES = {};

  PAGES.overview = () => {
    const st = S.settings;
    const health = [
      [st.tfa, 'Two-factor authentication required for all members', 'settings'],
      [st.push, 'Secret scanning push protection on', 'settings'],
      [st.basePerm === 'read' || st.basePerm === 'none', 'Base permission is Read or lower', 'settings'],
      [st.tokenPerm === 'read', 'Workflow GITHUB_TOKEN is read-only by default', 'settings'],
      [!S.repos.some(r => r.vis === 'public' && r.name === 'infra-terraform'), 'No infrastructure code in public repos', 'repos/infra-terraform'],
      [R('api-gateway').protect.pr && R('api-gateway').protect.checks && !R('api-gateway').protect.force, 'Production repo main branch protected', 'repos/api-gateway'],
    ];
    return head(`${ORG}`, 'Organisation security overview (training simulator)') +
      guide('where GitHub risk lives', 'For a security team, GitHub is three things: <b>who can get in</b> (members, outside collaborators, tokens, installed apps), <b>what leaks out</b> (secrets committed to code, public repos), and <b>what runs</b> (dependencies and Actions workflows: the software supply chain). The audit log ties it together. All of it streams into the ' + link('/siem/query', 'SIEM') + ' as <code>github</code> events.') +
      `<div class="gw-grid3">
        ${card(`${ic('key')} Secret scanning`, `<b class="gw-big ${openSecrets().length ? 't-bad' : 't-ok'}">${openSecrets().length}</b><p>open secret alerts</p>${link('secrets', 'Review')}`)}
        ${card(`${ic('pkg')} Dependabot`, `<b class="gw-big ${openDeps().length ? 't-bad' : 't-ok'}">${openDeps().length}</b><p>open dependency alerts</p>${link('dependabot', 'Triage')}`)}
        ${card(`${ic('group')} People`, `<b class="gw-big">${S.members.length + S.collabs.length}</b><p>${S.members.filter(m => !m.tfa).length} members without 2FA · ${S.collabs.length} outside collaborator(s)</p>${link('people', 'Review access')}`)}
      </div>` +
      card(`${ic('shield')} Security posture`, `<ul class="gw-health">${health.map(([ok, t, to]) => `<li class="${ok ? 'ok' : 'bad'}">${ic(ok ? 'check' : 'warn')}<span>${t}</span>${ok ? '' : link(to, 'Fix')}</li>`).join('')}</ul>`);
  };

  /* -------------------------------------------------------------- repos */
  PAGES.repos = arg => {
    const r = arg && R(arg);
    if (r) {
      flag('repo_' + r.name);
      const p = r.protect;
      return `<div class="gw-crumb">${link('repos', 'Repositories')} › ${esc(r.name)}</div>` +
        head(`${ic('repo')} ${esc(ORG)}/<b>${esc(r.name)}</b>`, esc(r.desc), visChip(r.vis)) +
        guide('repository settings', '<b>Branch protection</b> on <code>main</code> means nobody (including a stolen token) can push straight to production: changes need a reviewed pull request and passing checks, and history can\'t be rewritten with a force push. <b>Actions secrets</b> are readable by any workflow that runs in the repo, so a malicious dependency in CI can steal them: rotate them after any CI compromise.') +
        `<div class="gw-grid2">${card(`${ic('branch')} Branch protection: main`, `<div class="gw-form">
          ${tog(`prot.${r.name}.pr`, p.pr, 'Require a pull request with 1 approving review before merging')}
          ${tog(`prot.${r.name}.checks`, p.checks, 'Require status checks (CI, tests, code scanning) to pass')}
          ${tog(`prot.${r.name}.force`, p.force, 'Allow force pushes')}</div>`)}
        ${card(`${ic('lock')} Actions secrets`, r.secrets.length ? `<ul class="gw-list">${r.secrets.map((s, i) => `<li><b><code>${esc(s.name)}</code></b><small>Updated ${esc(s.updated)}</small>${s.updated === 'just now' ? chip('Rotated', 'ok') : `<button type="button" class="gw-btn sm" data-rot="${esc(r.name)}:${i}">Rotate</button>`}</li>`).join('')}</ul>` : '<p class="t-mut">No secrets.</p>')}
        ${card(`${ic('gear')} Danger zone`, `<div class="gw-form"><label>Visibility ${sel(`vis.${r.name}`, [['public', 'Public: anyone on the internet can see this repository'], ['private', 'Private: only people with access']], r.vis)}</label></div>`)}</div>`;
    }
    return head('Repositories', `${S.repos.length} repositories in ${ORG}`) +
      guide('the repo list', 'Check <b>visibility</b> first: infrastructure code, internal tooling and anything with config files should not be public. Then check which repos deploy to production, and that those have branch protection and tight secrets.') +
      table(['Repository', 'Visibility', 'Language', 'main protected', 'Actions secrets'], S.repos.map(r => `<tr class="click" data-go="repos/${esc(r.name)}"><td><b>${esc(r.name)}</b><small class="t-mut">${esc(r.desc)}</small></td><td>${visChip(r.vis)}</td><td>${esc(r.lang)}</td>
        <td>${r.protect.pr && r.protect.checks && !r.protect.force ? chip('Protected', 'ok') : r.protect.pr ? chip('Partly', 'warn') : chip('No', 'bad')}</td><td>${r.secrets.length}</td></tr>`).join(''));
  };

  /* -------------------------------------------------------------- people */
  PAGES.people = () => head('People', `${S.members.length} members · ${S.collabs.length} outside collaborators`) +
    guide('access review', 'Keep <b>Owners</b> to the two or three people who truly administer the org: an Owner\'s stolen token can do anything. Members without <b>2FA</b> are the easiest accounts to take over. <b>Outside collaborators</b> (contractors, agencies) are often forgotten when a contract ends: they keep access until someone removes it.') +
    card('Members', table(['Member', 'Role', '2FA', 'Last active'], S.members.map(m => `<tr><td><span class="gw-who">${LP.av(m.name)}<span><b>${esc(m.login)}</b><small>${esc(m.name)}</small></span></span></td>
      <td>${m.role === 'Owner' ? chip('Owner', 'violet') : 'Member'}</td><td>${m.tfa ? chip('On', 'ok') : chip('Off', 'bad')}</td><td class="t-mut">${esc(m.last)}</td></tr>`).join(''), 'No members.', 'flat')) +
    card('Outside collaborators', table(['Collaborator', 'Repositories', 'Permission', 'Last active', ''], S.collabs.map(c => `<tr><td><b>${esc(c.login)}</b><small class="t-mut">${esc(c.name)}</small></td><td>${c.repos.map(esc).join(', ')}</td><td>${chip(c.perm, 'warn')}</td><td class="t-mut">${esc(c.last)}</td>
      <td><button type="button" class="gw-btn sm danger" data-rmcol="${esc(c.login)}">Remove from organisation</button></td></tr>`).join(''), 'No outside collaborators.', 'flat'));

  /* -------------------------------------------------------------- secret scanning */
  PAGES.secrets = arg => {
    const a = arg && S.secretAlerts.find(x => x.id === arg);
    if (a) {
      flag('alert_' + a.id);
      const tk = a.token && S.tokens.find(t => t.id === a.token);
      return `<div class="gw-crumb">${link('secrets', 'Secret scanning')} › ${esc(a.type)}</div>` + head(esc(a.type), `${esc(a.repo)} · ${esc(a.path)}:${a.line} · pushed by ${esc(a.who)} · ${esc(a.when)}`, a.state === 'open' ? chip('Open', 'bad') : chip('Closed: ' + a.state, 'ok')) +
        guide('a leaked secret', 'Order matters: <b>1. revoke</b> the secret at its source (deleting the commit does not help: forks, clones and scrapers already have it), <b>2. investigate</b> what it was used for in the audit log, <b>3. close</b> the alert with the right reason. A secret in a <b>public</b> repo is found by bots within minutes.') +
        `<div class="gw-grid2">${card('Where it was found', `<pre class="lp-pre">${esc(a.snippet)}</pre>${kv([['Repository', `${esc(a.repo)} ${a.public ? chip('Public: exposed to the internet', 'bad') : chip('Private', 'grey')}`], ['File', `<code>${esc(a.path)}</code> line ${a.line}`], ['Commit author', esc(a.who)]])}`)}
        ${card('Remediate', `${tk ? kv([['Token', `${esc(tk.name)} (${esc(tk.kind)}) owned by ${esc(tk.owner)}`], ['Scopes', esc(tk.scopes)], ['Last used', `<b class="${/203\./.test(tk.last) ? 't-bad' : ''}">${esc(tk.last)}</b>`], ['Status', tk.status === 'revoked' ? chip('Revoked', 'ok') : chip('Still valid', 'bad')]]) : '<p class="t-mut">This secret is not a GitHub token: rotate it in the service that issued it.</p>'}
          <div class="gw-actions">${tk ? link('tokens', `<span class="gw-btn">${ic('lock')} Manage tokens</span>`) + link('audit/release-script', `<span class="gw-btn">${ic('search')} Search audit log</span>`) : ''}</div>
          <div class="gw-form"><label>Close alert as ${sel('secret.' + a.id, [['open', 'Open'], ['revoked', 'Revoked'], ['false_positive', 'False positive'], ['used_in_tests', 'Used in tests'], ['wont_fix', 'Won\'t fix']], a.state)}</label></div>`)}</div>`;
    }
    return head('Secret scanning', 'Credentials found in code across the organisation') +
      guide('secret scanning', 'GitHub scans every push for known credential formats (cloud keys, tokens, webhooks). <b>Push protection</b> goes further and blocks the push before the secret ever lands. Turn it on in ' + link('settings', 'org settings') + '.') +
      table(['Secret', 'Repository', 'Location', 'Found', 'Status'], S.secretAlerts.map(a => `<tr class="click" data-go="secrets/${esc(a.id)}"><td><b>${esc(a.type)}</b></td><td>${esc(a.repo)} ${a.public ? chip('Public', 'warn') : ''}</td><td><code>${esc(a.path)}</code></td><td class="t-mut nowrap">${esc(a.when)}</td><td>${a.state === 'open' ? chip('Open', 'bad') : chip(a.state, 'ok')}</td></tr>`).join(''));
  };

  /* -------------------------------------------------------------- dependabot */
  PAGES.dependabot = arg => {
    const d = arg && S.deps.find(x => x.id === arg);
    if (d) {
      flag('dep_' + d.id);
      return `<div class="gw-crumb">${link('dependabot', 'Dependabot')} › ${esc(d.pkg)}</div>` + head(esc(d.title), `${esc(d.pkg)} ${esc(d.ver)} (${esc(d.eco)}) in ${esc(d.repo)}`, `<span>${LP.sev(d.sev)} ${d.kind === 'Malware' ? chip('Malware', 'bad') : ''}</span>`) +
        guide('is it exploitable here?', 'Severity is the worst case for <i>anyone</i>; your job is to decide the risk <i>for us</i>. Ask: is the vulnerable code <b>reachable</b>? Does <b>untrusted input</b> get to it? Is it in <b>production</b> or only in tests? Fix what is reachable fast, and dismiss what isn\'t with a clear reason so the queue stays trustworthy. <b>Malware</b> is different: assume everything the package could touch is compromised.') +
        `<div class="gw-grid2">${card('Context', kv([['Dependency scope', esc(d.scope)], ['Repository', link('repos/' + d.repo, esc(d.repo))], ['Fixed in', esc(d.fix)], ['Reachability', esc(d.reach)]]))}
        ${card('Action', d.state === 'fixed' ? `<p>${chip('Fixed', 'ok')} Upgraded to ${esc(d.fix)} and merged.</p>` : d.state === 'dismissed' ? `<p>${chip('Dismissed', 'grey')} Reason: ${esc(d.reason)}</p><button type="button" class="gw-btn sm" data-dep="reopen:${esc(d.id)}">Reopen</button>` :
          `<div class="gw-actions"><button type="button" class="gw-btn primary" data-dep="fix:${esc(d.id)}">${ic('check')} Merge Dependabot PR (upgrade to ${esc(d.fix)})</button></div>
          <div class="gw-form"><label>Or dismiss as <select class="gw-sel" data-depdismiss="${esc(d.id)}"><option value="">Choose a reason…</option><option value="not_used">Vulnerable code is not actually used</option><option value="tolerable">Risk is tolerable to this project</option><option value="inaccurate">Alert is inaccurate</option><option value="no_bandwidth">No bandwidth to fix this</option></select></label></div>`)}</div>`;
    }
    return head('Dependabot', 'Vulnerable and malicious dependencies') +
      guide('the dependency queue', 'Dependabot matches your lockfiles against advisory databases. Sort by what is <b>reachable in production</b>, not just by severity. A compromised package (malware) beats everything else: it has already run.') +
      table(['Alert', 'Package', 'Repository', 'Scope', 'Severity', 'Status'], S.deps.map(d => `<tr class="click" data-go="dependabot/${esc(d.id)}"><td><b>${esc(d.title)}</b></td><td><code>${esc(d.pkg)} ${esc(d.ver)}</code></td><td>${esc(d.repo)}</td><td class="t-mut">${esc(d.scope)}</td>
        <td>${LP.sev(d.sev)}</td><td>${d.state === 'open' ? chip('Open', 'bad') : chip(d.state, d.state === 'fixed' ? 'ok' : 'grey')}</td></tr>`).join(''));
  };

  /* -------------------------------------------------------------- tokens */
  PAGES.tokens = () => head('Personal access tokens', 'Tokens with access to organisation resources') +
    guide('tokens', 'A personal access token acts as the user, with no 2FA prompt. <b>Classic</b> tokens can reach every repo the user can, and often never expire. Prefer <b>fine-grained</b> tokens (one repo, minimum permissions, an expiry date) and require admin approval for them. Watch the "last used from" IP: a token used from an unknown address is a stolen token.') +
    table(['Token', 'Owner', 'Type', 'Access', 'Expires', 'Last used', ''], S.tokens.map(t => `<tr class="${t.status === 'revoked' ? 'gone' : ''}"><td><b>${esc(t.name)}</b></td><td>${esc(t.owner)}</td><td>${t.kind === 'Classic' ? chip('Classic', 'warn') : chip('Fine-grained', 'blue')}</td><td class="t-mut">${esc(t.scopes)}</td>
      <td>${t.expires === 'Never' ? chip('Never', 'bad') : esc(t.expires)}</td><td class="${/203\./.test(t.last) ? 't-bad' : 't-mut'}">${esc(t.last)}</td>
      <td>${t.status === 'revoked' ? chip('Revoked', 'grey') : t.status === 'pending' ? `<button type="button" class="gw-btn sm" data-tok="approve:${t.id}">Approve</button> <button type="button" class="gw-btn sm danger" data-tok="revoke:${t.id}">Deny</button>` : `<button type="button" class="gw-btn sm danger" data-tok="revoke:${t.id}">Revoke</button>`}</td></tr>`).join(''));

  /* -------------------------------------------------------------- apps */
  PAGES.apps = () => head('Installed apps', 'GitHub Apps and OAuth apps with access to the organisation') +
    guide('third-party integrations', 'An installed app holds its own credentials, separate from any person. One with <b>write access to all repositories and secrets</b> is as powerful as an Owner, and is a supply-chain risk if its vendor is breached. Review who installed it, whether it\'s still used, and cut it to the repositories and permissions it really needs.') +
    S.apps.map(a => card(`${ic('plug')} ${esc(a.name)}`, `${kv([['Publisher', /unverified/.test(a.publisher) ? chip(a.publisher, 'bad') : esc(a.publisher)], ['Repository access', a.repos === 'All repositories' ? chip(a.repos, 'warn') : esc(a.repos)], ['Permissions', `<ul class="gw-scopes">${a.perms.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`], ['Installed by', esc(a.by)], ['Last used', esc(a.last)]])}
      <div class="gw-actions"><button type="button" class="gw-btn sm danger" data-app="${esc(a.id)}">Uninstall</button></div>`)).join('') || '<p class="t-mut">No apps installed.</p>';

  /* -------------------------------------------------------------- settings */
  PAGES.settings = () => { const s = S.settings, no2fa = S.members.filter(m => !m.tfa);
    return head('Organisation security settings', '') +
      guide('org-wide guardrails', 'These defaults apply to every repo, so they are where you get the most security per click. Requiring <b>2FA</b> removes members who haven\'t set it up (tell them first!). A <b>Read</b> base permission means people get write access only through teams. A <b>read-only GITHUB_TOKEN</b> and an <b>Actions allow-list</b> limit what a compromised workflow or dependency can do.') +
      `<div class="gw-grid2">${card(`${ic('lock')} Authentication & access`, `<div class="gw-form">${tog('set.tfa', s.tfa, 'Require two-factor authentication for everyone in the organisation')}
        ${!s.tfa && no2fa.length ? `<div class="gw-alertbox">${ic('warn')}<div>Turning this on removes ${no2fa.map(m => `<b>${esc(m.login)}</b>`).join(', ')} until they set up 2FA.</div></div>` : ''}
        <label>Base permission for members ${sel('set.basePerm', [['none', 'No permission'], ['read', 'Read'], ['write', 'Write'], ['admin', 'Admin']], s.basePerm)}</label>
        ${tog('set.publicRepos', s.publicRepos, 'Members can create public repositories')}${tog('set.forkPrivate', s.forkPrivate, 'Allow forking of private repositories')}</div>`)}
      ${card(`${ic('key')} Tokens & secrets`, `<div class="gw-form"><label>Classic personal access tokens ${sel('set.classicPat', [['allowed', 'Allowed'], ['blocked', 'Blocked: fine-grained tokens only']], s.classicPat)}</label>
        ${tog('set.fineApproval', s.fineApproval, 'Require approval for fine-grained personal access tokens')}${tog('set.scanning', s.scanning, 'Secret scanning on all repositories')}${tog('set.push', s.push, 'Push protection: block pushes that contain secrets')}</div>`)}
      ${card(`${ic('play')} GitHub Actions`, `<div class="gw-form"><label>Allowed actions ${sel('set.actions', [['all', 'Allow all actions and reusable workflows'], ['verified', 'Allow actions by GitHub and verified creators'], ['selected', 'Allow selected actions only (pinned to commit SHAs)']], s.actions)}</label>
        <label>Default GITHUB_TOKEN permissions ${sel('set.tokenPerm', [['write', 'Read and write'], ['read', 'Read repository contents only']], s.tokenPerm)}</label></div>`)}</div>`; };

  /* -------------------------------------------------------------- audit log */
  let auditQ = '', auditApplied = '';
  PAGES.audit = arg => {
    if (arg !== undefined && auditApplied !== location.hash) { auditApplied = location.hash; auditQ = arg; }
    const q = auditQ.toLowerCase(), rows = S.audit.filter(r => !q || Object.values(r).join(' ').toLowerCase().includes(q));
    if (q && /release-script|203\.0\.113\.140/.test(q) && rows.some(r => r.id === 'a1')) flag('audit_token');
    return head('Audit log', 'Every action in the organisation, who did it and from where') +
      guide('following a token', 'Filter by the <b>token name</b>, <b>actor</b> or <b>IP address</b> to reconstruct what happened. Look for actions that don\'t fit the person: cloning many repos at once, from an IP you haven\'t seen, right after a secret leaked. That tells you the leak was <i>used</i>, which changes the incident from hygiene to a breach.') +
      `<div class="gw-card gw-query"><div class="gw-qrow"><label style="flex:1">Filter (matches any field: actor, action, repo, token name, IP) <input class="gw-input" style="width:100%" data-in="auditQ" value="${esc(auditQ)}" placeholder="e.g. release-script or 203.0.113.140"></label><button type="button" class="gw-btn primary" data-auditrun="1">${ic('search')} Filter</button></div></div>` +
      table(['Time', 'Actor', 'Action', 'Details', 'IP'], rows.map(r => `<tr class="${/203\./.test(r.ip) ? 'hl' : ''}"><td class="t-mut nowrap">${esc(r.time)}</td><td>${esc(r.actor)}</td><td><code>${esc(r.action)}</code></td><td>${esc(r.detail)}</td><td class="${/203\./.test(r.ip) ? 't-bad' : 't-mut'}">${esc(r.ip)}</td></tr>`).join(''), 'No events match.');
  };

  /* ================================================================ LABS */
  const api = () => R('api-gateway');
  const LABS = [
    { id: 'leak', name: 'Leaked token in a public repo', who: 'Jordan Lee · halcyon-sdk', steps: [
      { t: 'Open the secret-scanning alert in halcyon-sdk', go: 'secrets/S1', ok: () => S.f.alert_S1 },
      { t: 'Search the audit log for what the token did', go: 'audit/release-script', ok: () => S.f.audit_token },
      { t: 'Revoke the "release-script" token', go: 'tokens', ok: () => S.tokens.find(t => t.id === 'T1').status === 'revoked' },
      { t: 'Close the alert as "Revoked"', go: 'secrets/S1', ok: () => S.secretAlerts.find(a => a.id === 'S1').state === 'revoked' },
      { t: 'Turn on push protection for the organisation', go: 'settings', ok: () => S.settings.push }],
      debrief: 'Revoke first, investigate second. The audit log showed the token cloning three private repos from 203.0.113.140 within half an hour of the push, so this is now a data-exposure incident, not just hygiene. Push protection would have blocked the commit in the first place.' },
    { id: 'supply', name: 'Compromised dependency in CI', who: 'api-gateway · fastjson-utils', steps: [
      { t: 'Open the malware alert for fastjson-utils', go: 'dependabot/D1', ok: () => S.f.dep_D1 },
      { t: 'Merge the upgrade to the clean version', go: 'dependabot/D1', ok: () => S.deps.find(d => d.id === 'D1').state === 'fixed' },
      { t: 'Rotate every Actions secret in api-gateway (the malware read them)', go: 'repos/api-gateway', ok: () => api().secrets.every(s => s.updated === 'just now') },
      { t: 'Make the default GITHUB_TOKEN read-only', go: 'settings', ok: () => S.settings.tokenPerm === 'read' },
      { t: 'Restrict which Actions can run', go: 'settings', ok: () => S.settings.actions !== 'all' }],
      debrief: 'The package ran inside CI, where it could read every secret passed to the job, so removing it is only half the fix: everything it could read must be rotated. The stolen GCP_DEPLOY_KEY turns up in the GCP console lab. A read-only token and an Actions allow-list shrink what the next bad dependency can do.' },
    { id: 'triage', name: 'Triage Dependabot by real exploitability', who: 'api-gateway · docs-site', steps: [
      { t: 'Read the reachability note on the imgproc alert', go: 'dependabot/D2', ok: () => S.f.dep_D2 },
      { t: 'Fix the reachable critical (merge the imgproc upgrade)', go: 'dependabot/D2', ok: () => S.deps.find(d => d.id === 'D2').state === 'fixed' },
      { t: 'Read the pytest-htmlreport alert', go: 'dependabot/D3', ok: () => S.f.dep_D3 },
      { t: 'Dismiss it with the reason that matches its reachability note', go: 'dependabot/D3', ok: () => { const d = S.deps.find(x => x.id === 'D3'); return d.state === 'dismissed' && d.reasonKey === 'not_used'; } }],
      debrief: 'Both alerts looked urgent by severity, but only one was exploitable: imgproc takes images from the internet, the ReDoS only ever sees our own test names. Dismissing with a precise reason keeps the queue honest, so the next critical gets attention.' },
    { id: 'access', name: 'Access review and offboarding', who: 'Organisation members', steps: [
      { t: 'Remove the former contractor (outside collaborator)', go: 'people', ok: () => !S.collabs.some(c => c.login === 'bcarter-contract') },
      { t: 'Uninstall the unverified app with write access to everything', go: 'apps', ok: () => !S.apps.some(a => a.id === 'quickdeploy') },
      { t: 'Require two-factor authentication for everyone', go: 'settings', ok: () => S.settings.tfa },
      { t: 'Lower the base permission to Read', go: 'settings', ok: () => S.settings.basePerm === 'read' || S.settings.basePerm === 'none' }],
      debrief: 'Offboarding gaps are one of the most common findings in any access review: the contractor left months ago, but kept write access and the app they installed. 2FA and a Read base permission mean the next stolen password gets far less.' },
    { id: 'harden', name: 'Protect production code', who: 'Repositories', steps: [
      { t: 'api-gateway: require a reviewed pull request on main', go: 'repos/api-gateway', ok: () => api().protect.pr },
      { t: 'api-gateway: require status checks to pass', go: 'repos/api-gateway', ok: () => api().protect.checks },
      { t: 'api-gateway: block force pushes', go: 'repos/api-gateway', ok: () => !api().protect.force },
      { t: 'Make infra-terraform private', go: 'repos/infra-terraform', ok: () => R('infra-terraform').vis === 'private' },
      { t: 'Block classic personal access tokens', go: 'settings', ok: () => S.settings.classicPat === 'blocked' }],
      debrief: 'With main protected, a stolen token or a compromised laptop can\'t push straight to production: every change needs review and passing checks. Public Terraform hands attackers a map of your cloud. Classic tokens are broad and long-lived: fine-grained only is the safer default.' },
  ];

  /* -------------------------------------------------------------- actions */
  function set(key, v) {
    const [a, b, c] = key.split('.');
    if (a === 'set' && LP.has(S.settings, b)) {
      if (b === 'tfa' && v) { const gone = S.members.filter(m => !m.tfa); S.members = S.members.filter(m => m.tfa); if (gone.length) toast(`2FA required. Removed until they enrol: ${gone.map(m => esc(m.login)).join(', ')}. (Machine users need 2FA too, or a GitHub App instead.)`); }
      S.settings[b] = v; audit(null, 'org.update_setting', `${b} → ${v}`);
    } else if (a === 'prot') { const r = R(b); if (r && LP.has(r.protect, c)) { r.protect[c] = v; audit(null, 'protected_branch.update', `${b}/main: ${c} → ${v}`); } }
    else if (a === 'vis') { const r = R(b); if (r) { r.vis = v; audit(null, 'repo.access', `${b} made ${v}`); toast(`${esc(b)} is now ${esc(v)}.`); } }
    else if (a === 'secret') { const al = S.secretAlerts.find(x => x.id === b); if (al) { al.state = v; audit(null, 'secret_scanning_alert.resolve', `${al.type} in ${al.repo} → ${v}`); if (v !== 'open') toast('Secret scanning alert closed.'); } }
  }
  function click(t, parts) {
    const rot = t.closest('[data-rot]'); if (rot) { const [rn, i] = rot.dataset.rot.split(':'); const s = R(rn).secrets[+i]; s.updated = 'just now'; audit(null, 'repo.update_actions_secret', `${rn}: ${s.name} rotated`); LP.changed(); toast(`${esc(s.name)} rotated. In real life: issue a new credential at the source, update the secret, then revoke the old one.`); return true; }
    const rc = t.closest('[data-rmcol]'); if (rc) { S.collabs = S.collabs.filter(c => c.login !== rc.dataset.rmcol); audit(null, 'org.remove_outside_collaborator', rc.dataset.rmcol); LP.changed(); toast(`${esc(rc.dataset.rmcol)} removed from all repositories.`); return true; }
    const tk = t.closest('[data-tok]'); if (tk) { const [act, id] = tk.dataset.tok.split(':'); const x = S.tokens.find(y => y.id === id); if (x) { x.status = act === 'approve' ? 'active' : 'revoked'; audit(null, 'personal_access_token.' + (act === 'approve' ? 'request_approved' : 'revoked'), `${x.name} (${x.owner})`); LP.changed(); toast(`Token "${esc(x.name)}" ${act === 'approve' ? 'approved' : 'revoked'}.`); } return true; }
    const ap = t.closest('[data-app]'); if (ap) { const x = S.apps.find(y => y.id === ap.dataset.app); S.apps = S.apps.filter(y => y.id !== ap.dataset.app); if (x) { audit(null, 'integration_installation.destroy', x.name); toast(`${esc(x.name)} uninstalled: its tokens stop working immediately.`); } LP.changed(); return true; }
    const dp = t.closest('[data-dep]'); if (dp) { const [act, id] = dp.dataset.dep.split(':'); const d = S.deps.find(x => x.id === id); if (d) { d.state = act === 'fix' ? 'fixed' : 'open'; if (act === 'fix') { audit('dependabot', 'pull_request.merged', `${d.repo}: bump ${d.pkg} to ${d.fix}`); toast(`Upgraded ${esc(d.pkg)} to ${esc(d.fix)}.`); } LP.changed(); } return true; }
    if (t.closest('[data-auditrun]')) { const box = LP.root().querySelector('[data-in="auditQ"]'); auditQ = box ? box.value : auditQ; return true; }
    return false;
  }
  function change(t) {
    if (t.dataset.depdismiss && t.value) { const d = S.deps.find(x => x.id === t.dataset.depdismiss); if (d) { d.state = 'dismissed'; d.reasonKey = t.value; d.reason = t.options[t.selectedIndex].text; audit(null, 'dependabot_alerts.dismiss', `${d.pkg} in ${d.repo}: ${d.reason}`); LP.changed(); toast('Alert dismissed.'); } return true; }
    return false;
  }

  LP.register({
    id: 'github', ver: 1, title: 'GitHub org (training)', home: 'overview', theme: 'th-gh', notice: 'not affiliated with GitHub',
    tile: { sec: 'cloud', name: 'GitHub', sub: 'Organisation security', mark: 'GH', c: '#24292f', tags: 'code repo supply chain secrets dependabot tokens actions' },
    brand: { name: ORG, icon: 'branch', search: 'Search repositories, people or alerts' },
    data: () => DATA, nav: NAV, pages: PAGES, labs: LABS, set, click, change,
    badge: k => k === 'secrets' ? openSecrets().length : k === 'dependabot' ? openDeps().length : 0,
    search: q => [...S.repos.filter(r => r.name.includes(q)).map(r => ['repos/' + r.name, r.name, 'Repository']),
      ...S.members.filter(m => (m.login + m.name).toLowerCase().includes(q)).map(m => ['people', m.login, 'Member']),
      ...S.deps.filter(d => d.pkg.includes(q)).map(d => ['dependabot/' + d.id, d.pkg, 'Dependabot'])],
    input: t => { if (t.dataset.in === 'auditQ') auditQ = t.value; },
    keydown: e => { if (e.key === 'Enter' && e.target.dataset.in === 'auditQ') { auditQ = e.target.value; return true; } return false; },
    onReset: () => { auditQ = ''; auditApplied = ''; },
    onSameRoute: () => { auditApplied = ''; },
  });
})();
