/* =====================================================================
   SITE CONFIG — edit this file to make the desktop yours.
   Everything (menu, desktop icons, file system, terminal) reads from here.
   ===================================================================== */
window.SITE = {
  owner: 'G00834',
  loginName: 'Guest',        // shown on the login / lock screen (generic, not your handle)
  user: 'kali',               // shown in prompt: user㉿host
  host: 'kali',
  role: 'Security Researcher · CTF Player · Developer',
  email: 'you@example.com',
  location: 'Planet Earth',

  socials: [
    { name: 'GitHub',     url: 'https://github.com/G00834',            handle: '@G00834' },
    { name: 'LinkedIn',   url: 'https://www.linkedin.com/in/G00834',   handle: 'in/G00834' },
    { name: 'HackTheBox', url: 'https://app.hackthebox.com/profile/0000', handle: 'G00834' },
    { name: 'TryHackMe',  url: 'https://tryhackme.com/p/G00834',       handle: 'G00834' },
  ],

  /* ---------- about.md (Markdown; [links](page.html) are clickable) ---------- */
  about: `# whoami

Hi, I'm **G00834** — a security researcher, CTF player and developer.
This machine is my portfolio. Poke around: everything on the desktop opens.

## Currently
- Studying for: \`OSCP\` (swap in your cert)
- Playing: Hack The Box, TryHackMe, local CTFs
- Building: tools that make recon less painful

## Quick links
- [Projects](files.html?path=~/Projects)   things I built and broke
- [Skills](skills.html)                    running processes in my head
- [Writeups](writeups.html)                CTF and lab notes
- [Contact](contact.html)                  say hi
- [Terminal](terminal.html)                for keyboard people

## Experience
- 2025 – now    Junior Penetration Tester @ Company
- 2023 – 2025   SOC Analyst @ Company
- 2021 – 2023   IT Support @ Company

## Certifications
- [ ] OSCP (in progress)
- [x] CompTIA Security+
- [x] eJPT

> Edit this file in js/config.js. It's plain Markdown.`,

  /* ---------- Projects → ~/Projects/<slug>/ ---------- */
  projects: [
    /* Add a project by copying this shape (only slug, name and desc are required):
       { slug: 'my-tool', name: 'my-tool', year: 2026, tags: ['python'],
         desc: 'One line about it.',
         repo: 'https://github.com/G00834/my-tool',      // optional → source-code.url
         demo: 'https://...',                            // optional → live-demo.url
         readme: `# my-tool ...Markdown...` },            // optional → README.md (else desc is used)
    */
    { slug: 'security-architect', name: 'security-architect', year: 2026, tags: ['architecture', 'blue-team', 'interactive'],
      desc: 'Drag-and-drop builder for enterprise security architectures, with a live review and attack simulations.',
      app: 'architect.html', appIcon: 'architect',
      readme: `# security-architect

Design a network the way security architects do, and see *why*
architectures look the way they do.

## What it does
- Drag parts onto a canvas: PCs, firewalls, WAFs, web/app/DB servers,
  VPN, ZTNA, SSO + MFA, PAM, SIEM, EDR, backups and more
- Draw zones (DMZ, server, data, management, guest/IoT…) and wire it all up
- Click anything to learn what it is, why it's there and where it belongs
- **Review** grades the design live (exposed databases, flat networks,
  missing WAF/MFA/EDR/backups, holes in zone walls…)
- **Attack sim** walks real attacks through your design: SQL injection,
  phishing → ransomware, stolen passwords, a hacked printer

## Samples
Flat network (what not to do) · Small business · Classic 3-tier web app ·
Enterprise defense in depth · Zero trust / SASE · Cloud web app

Open \`architect.html\`, or type \`architect\` in the terminal.` },
    { slug: 'artex-design-study', name: 'artex-design-study', year: 2026, tags: ['red-team', 'ui-design', 'ai'],
      desc: 'A design study of ARTEX, the open-source AI pentest framework: its UI, how it is configured and what it does.',
      app: 'artex.html', appIcon: 'artex',
      readme: `# artex-design-study

A static, clickable model of the web UI of **ARTEX**, an open-source
framework where LLM agents run penetration tests on their own.
It copies the look of the real dashboard so you can see how the tool
is laid out, configured and used, without installing or running it.

## What's inside
- Dashboard, Chat, Tasks (with an interactive exploration graph),
  Findings with proof levels, Traffic, Tool runs and Assets
- System pages: LLM profiles, agent roles, noise profile and budgets,
  intercept rules, approvals and system settings
- A Guide layer on every page explaining what the real page does
- "How it's built" (architecture) and "Setup & config" pages

## Notes
All data is fictional (acme.com, private IP ranges). Nothing runs or
connects anywhere. Not affiliated with the ARTEX project. Use tools like
this only on systems you're authorised to test.

Open \`artex.html\`, or type \`artex\` in the terminal.` },
    { slug: 'lab-portal', name: 'lab-portal', year: 2026, tags: ['blue-team', 'identity', 'training'],
      desc: 'An Okta-style portal of six simulated consoles (Workspace, GCP, GitHub, a SQL SIEM, macOS endpoints, AI agents) with 24 security operations labs.',
      app: 'portal.html', appIcon: 'portal',
      readme: `# lab-portal

A launcher of simulated consoles for one fictional company, Halcyon
Labs, so you can practise security operations work without a real
tenant. The incidents connect across consoles: a token leaked on
GitHub, a CI compromise, a stolen GCP key, a phished CFO and an
infostealer all show up in the SIEM.

## Consoles and labs
- Google Workspace Admin: users, Gmail, Drive, alert center,
  investigation tool, 2SV, OAuth apps (5 labs)
- Google Cloud: IAM, service account keys, org policies, buckets,
  VMs, firewall, Logs Explorer, Security Command Center (4 labs)
- GitHub org: secret scanning, Dependabot triage, tokens, installed
  apps, branch protection, Actions settings, audit log (5 labs)
- SIEM (SQL): hunts and detections over every source, with a small
  SQL engine, dashboards and source onboarding (4 labs)
- Endpoints (macOS): MDM profiles, EDR alert with process tree,
  isolation, osquery live queries (3 labs)
- AI agents & MCP: server credentials, tool policies, human approvals,
  skills and a prompt-injection trace (3 labs)

Every page has a "security engineer's view" note you can toggle.

All data is fictional (.example domains, documentation IP ranges) and
nothing connects anywhere. Not affiliated with Google, GitHub or any
vendor named.

Open \`portal.html\`, or type \`portal\` in the terminal.` },
    { slug: 'cyber-explained', name: 'cyber-explained', year: 2026, tags: ['education', 'appsec', 'interactive'],
      desc: 'Fun, interactive one-page explainers for 25 security topics, from WAFs to zero trust and purple teaming.',
      explainers: true,   // adds one file per SITE.explainers topic (see below)
      readme: `# cyber-explained

Security topics explained in one page each: plain English, a silly analogy,
and something interactive to poke at.

## Topics
25 one-page explainers. Products & Defenses, grouped by layer: perimeter,
identity, architecture, detection & response, data, and cloud & hygiene.
Purple Team: purple teaming, MITRE ATT&CK, threat hunting, detection
engineering and breach & attack simulation.

Open index.html to see them all, or type \`explain\` in the terminal.` },
  ],

  /* ---------- cyber-explained topics → explained.html?topic=<slug> ----------
     Metadata lives here; each page's content lives in js/explainers.js.
     Set soon: true to list a topic as "coming soon" without a page.
     Footer of each page, chosen by `kind`:
       kind: 'product' → vendors: [{ name, product, url, note }]       ("Who sells it")
       kind: 'attack'  → actors:  [{ name, aka, url, note }]          ("Who uses it"; url e.g. a MITRE ATT&CK group page) */
  explainers: [
    { slug: 'waf', title: 'WAF: the bouncer for your website', short: 'WAF', level: 'Beginner', mins: 5,
      summary: 'What a Web Application Firewall is, how it decides who gets in, and why it is a seatbelt, not a force field.',
      tags: ['web', 'defense', 'appsec'], kind: 'product', layer: 'Perimeter',
      vendors: [
        { name: 'Cloudflare', product: 'Cloudflare WAF', url: 'https://www.cloudflare.com/application-services/products/waf/', note: 'Runs at the CDN edge; managed rules plus your own custom ones.' },
        { name: 'Amazon Web Services', product: 'AWS WAF', url: 'https://aws.amazon.com/waf/', note: 'Attaches to CloudFront, load balancers and API Gateway.' },
        { name: 'Microsoft', product: 'Azure WAF', url: 'https://learn.microsoft.com/azure/web-application-firewall/', note: 'Built into Azure Front Door and Application Gateway.' },
        { name: 'Akamai', product: 'App & API Protector', url: 'https://www.akamai.com/products/app-and-api-protector', note: 'Edge WAF with bot and DDoS protection.' },
        { name: 'Imperva (Thales)', product: 'Imperva WAF', url: 'https://www.imperva.com/products/web-application-firewall-waf/', note: 'Cloud or on-prem appliance.' },
        { name: 'Fortinet', product: 'FortiWeb', url: 'https://www.fortinet.com/products/web-application-firewall/fortiweb', note: 'Hardware, VM or cloud WAF.' },
        { name: 'OWASP (open source)', product: 'ModSecurity + Core Rule Set', url: 'https://coreruleset.org/', note: 'Free rules you can run yourself in front of Apache, Nginx and others.' },
      ] },
    { slug: 'mfa', title: 'MFA & passkeys: why one key isn\'t enough', short: 'MFA & passkeys', level: 'Beginner', mins: 5,
      summary: 'The three kinds of proof, which second factors attackers can beat, and why passkeys can\'t be phished.',
      tags: ['identity', 'defense', 'passkeys'], kind: 'product', layer: 'Identity',
      vendors: [
        { name: 'Yubico', product: 'YubiKey', url: 'https://www.yubico.com/', note: 'Hardware security keys: the gold standard for phishing-resistant login.' },
        { name: 'Cisco', product: 'Duo', url: 'https://duo.com/', note: 'MFA and push approvals for businesses, with number matching.' },
        { name: 'Okta', product: 'Okta Verify', url: 'https://www.okta.com/', note: 'Identity platform with MFA, passkeys and single sign-on.' },
        { name: 'Microsoft', product: 'Microsoft Authenticator', url: 'https://www.microsoft.com/security/mobile-authenticator-app', note: 'Authenticator app with push, codes and passkeys.' },
        { name: 'Google', product: 'Titan Security Key', url: 'https://store.google.com/product/titan_security_key', note: 'Google\'s own FIDO security key.' },
        { name: '1Password', product: '1Password', url: 'https://1password.com/', note: 'Password manager that stores and syncs passkeys across devices.' },
        { name: 'FIDO Alliance (standard)', product: 'Passkeys / FIDO2', url: 'https://fidoalliance.org/passkeys/', note: 'The industry group behind the open passkey standards.' },
      ] },
    { slug: 'vpn', title: 'VPN: a private tunnel through a public road', short: 'VPN', level: 'Beginner', mins: 4,
      summary: 'What a VPN actually hides, from whom, and the myths VPN adverts would rather you believed.',
      tags: ['network', 'privacy', 'defense'], kind: 'product', layer: 'Perimeter',
      vendors: [
        { name: 'WireGuard (open source)', product: 'WireGuard', url: 'https://www.wireguard.com/', note: 'The modern, lightweight VPN protocol many products are built on.' },
        { name: 'OpenVPN', product: 'OpenVPN', url: 'https://openvpn.net/', note: 'Long-standing open-source VPN, plus business versions.' },
        { name: 'Tailscale', product: 'Tailscale', url: 'https://tailscale.com/', note: 'WireGuard-based mesh VPN that connects your devices directly.' },
        { name: 'Palo Alto Networks', product: 'GlobalProtect', url: 'https://www.paloaltonetworks.com/', note: 'Business remote-access VPN.' },
        { name: 'Cisco', product: 'Cisco Secure Client (AnyConnect)', url: 'https://www.cisco.com/', note: 'Very common corporate VPN client.' },
        { name: 'Proton', product: 'Proton VPN', url: 'https://protonvpn.com/', note: 'Consumer privacy VPN with a free tier.' },
        { name: 'Mullvad', product: 'Mullvad VPN', url: 'https://mullvad.net/', note: 'Privacy VPN known for needing no email to sign up.' },
      ] },
    { slug: 'firewall', title: 'Firewall: the gate guard with a clipboard', short: 'Firewall', level: 'Beginner', mins: 5,
      summary: 'Ports, rules, "first match wins" and default deny. Then fix a badly configured firewall yourself.',
      tags: ['network', 'defense'], kind: 'product', layer: 'Perimeter',
      vendors: [
        { name: 'Palo Alto Networks', product: 'Next-Generation Firewall', url: 'https://www.paloaltonetworks.com/', note: 'App- and user-aware enterprise firewalls.' },
        { name: 'Fortinet', product: 'FortiGate', url: 'https://www.fortinet.com/', note: 'Widely deployed firewalls, from small offices to data centres.' },
        { name: 'Cisco', product: 'Cisco Secure Firewall', url: 'https://www.cisco.com/', note: 'Enterprise firewalls (formerly ASA / Firepower).' },
        { name: 'Check Point', product: 'Quantum', url: 'https://www.checkpoint.com/', note: 'One of the original firewall companies.' },
        { name: 'Netgate (open source)', product: 'pfSense', url: 'https://www.pfsense.org/', note: 'Free firewall you can run on any spare PC. Great for home labs.' },
        { name: 'Deciso (open source)', product: 'OPNsense', url: 'https://opnsense.org/', note: 'Free, open-source firewall with a friendly web UI.' },
      ] },
    { slug: 'email', title: 'Email security: checking the wax seal', short: 'Email security', level: 'Beginner', mins: 6,
      summary: 'SPF, DKIM and DMARC explained with post offices and wax seals, plus what they still can\'t catch.',
      tags: ['email', 'phishing', 'defense'], kind: 'product', layer: 'Perimeter',
      vendors: [
        { name: 'Proofpoint', product: 'Proofpoint Email Protection', url: 'https://www.proofpoint.com/', note: 'Secure email gateway used by many large companies.' },
        { name: 'Mimecast', product: 'Mimecast Email Security', url: 'https://www.mimecast.com/', note: 'Email filtering, archiving and awareness training.' },
        { name: 'Microsoft', product: 'Defender for Office 365', url: 'https://learn.microsoft.com/defender-office-365/', note: 'Built-in protection for Microsoft 365 mailboxes.' },
        { name: 'Google', product: 'Gmail (Google Workspace)', url: 'https://workspace.google.com/', note: 'Spam, phishing and malware filtering built into Gmail.' },
        { name: 'Barracuda', product: 'Email Protection', url: 'https://www.barracuda.com/', note: 'Email gateway and API-based protection.' },
        { name: 'dmarcian', product: 'dmarcian', url: 'https://dmarcian.com/', note: 'Helps you read DMARC reports and get to p=reject.' },
      ] },
    /* ---- enterprise architecture topics ---- */
    { slug: 'swg', title: 'Web gateway & browser isolation: a sealed window', short: 'Web gateway', level: 'Intermediate', mins: 5,
      summary: 'Allow, block or isolate every website, and why risky pages are safest running on someone else\'s computer.',
      tags: ['web', 'sase', 'defense'], kind: 'product', layer: 'Perimeter',
      vendors: [
        { name: 'Zscaler', product: 'Zscaler Internet Access', url: 'https://www.zscaler.com/', note: 'Cloud web gateway, one of the original SSE providers.' },
        { name: 'Netskope', product: 'Netskope SWG', url: 'https://www.netskope.com/', note: 'Gateway with strong cloud app (CASB) and data protection.' },
        { name: 'Cloudflare', product: 'Cloudflare Gateway & Browser Isolation', url: 'https://www.cloudflare.com/', note: 'Part of Cloudflare One, their zero-trust bundle.' },
        { name: 'Menlo Security', product: 'Menlo Secure Cloud Browser', url: 'https://www.menlosecurity.com/', note: 'Specialists in remote browser isolation.' },
        { name: 'Palo Alto Networks', product: 'Prisma Access', url: 'https://www.paloaltonetworks.com/', note: 'SASE platform including SWG and isolation.' },
        { name: 'Cisco', product: 'Cisco Umbrella', url: 'https://umbrella.cisco.com/', note: 'DNS-layer and web security.' },
      ] },
    { slug: 'sso', title: 'SSO: one wristband for every ride', short: 'SSO', level: 'Beginner', mins: 5,
      summary: 'Single sign-on and identity providers: one strong login for every app, and one switch when someone leaves.',
      tags: ['identity', 'iam', 'defense'], kind: 'product', layer: 'Identity',
      vendors: [
        { name: 'Microsoft', product: 'Entra ID', url: 'https://www.microsoft.com/security/business/microsoft-entra', note: 'The identity provider behind Microsoft 365. Very widely used.' },
        { name: 'Okta', product: 'Okta Workforce Identity', url: 'https://www.okta.com/', note: 'Independent identity provider with thousands of app integrations.' },
        { name: 'Ping Identity', product: 'PingOne', url: 'https://www.pingidentity.com/', note: 'Enterprise identity, popular in banks and large companies.' },
        { name: 'Google', product: 'Cloud Identity', url: 'https://workspace.google.com/', note: 'Identity for Google Workspace and beyond.' },
        { name: 'JumpCloud', product: 'JumpCloud', url: 'https://jumpcloud.com/', note: 'Identity and device management for smaller companies.' },
        { name: 'Keycloak (open source)', product: 'Keycloak', url: 'https://www.keycloak.org/', note: 'Free, self-hosted identity provider.' },
      ] },
    { slug: 'pam', title: 'PAM: the master key lives in a safe', short: 'PAM', level: 'Intermediate', mins: 5,
      summary: 'Privileged access management: just-in-time admin rights, vaulted passwords and recorded sessions.',
      tags: ['identity', 'admin', 'defense'], kind: 'product', layer: 'Identity',
      vendors: [
        { name: 'CyberArk', product: 'CyberArk Privileged Access', url: 'https://www.cyberark.com/', note: 'The best-known PAM vendor.' },
        { name: 'BeyondTrust', product: 'Password Safe / Privilege Management', url: 'https://www.beyondtrust.com/', note: 'Vaulting, remote access and endpoint privilege control.' },
        { name: 'Delinea', product: 'Secret Server', url: 'https://delinea.com/', note: 'Vault and PAM platform (formerly Thycotic + Centrify).' },
        { name: 'Teleport', product: 'Teleport', url: 'https://goteleport.com/', note: 'Just-in-time access to servers, Kubernetes and databases. Open-source core.' },
        { name: 'HashiCorp', product: 'Vault', url: 'https://www.hashicorp.com/products/vault', note: 'Secrets management and dynamic, short-lived credentials.' },
      ] },
    { slug: 'leastpriv', title: 'Least privilege: only the keys you need', short: 'Least privilege', level: 'Beginner', mins: 4,
      summary: 'Why every extra permission is a liability, and how roles and access reviews shrink the blast radius.',
      tags: ['identity', 'iga', 'defense'], kind: 'product', layer: 'Identity',
      vendorsIntro: 'Identity governance (IGA) tools that manage roles, requests and access reviews:',
      vendors: [
        { name: 'SailPoint', product: 'Identity Security Cloud', url: 'https://www.sailpoint.com/', note: 'The best-known identity governance platform.' },
        { name: 'Saviynt', product: 'Saviynt Identity Cloud', url: 'https://saviynt.com/', note: 'Cloud identity governance and access reviews.' },
        { name: 'Microsoft', product: 'Entra ID Governance', url: 'https://www.microsoft.com/security/business/microsoft-entra', note: 'Access reviews and lifecycle workflows for Entra users.' },
        { name: 'Okta', product: 'Okta Identity Governance', url: 'https://www.okta.com/', note: 'Requests, certifications and lifecycle management.' },
        { name: 'Veza', product: 'Veza', url: 'https://veza.com/', note: 'Maps who can actually do what across apps, data and cloud.' },
      ] },
    { slug: 'zerotrust', title: 'Zero trust: there is no "inside"', short: 'Zero trust', level: 'Intermediate', mins: 6,
      summary: 'Never trust, always verify: replay the same breach on a castle network and a zero-trust one, then be the policy engine.',
      tags: ['architecture', 'ztna', 'defense'], kind: 'product', layer: 'Architecture',
      vendors: [
        { name: 'Zscaler', product: 'Zscaler Private Access', url: 'https://www.zscaler.com/', note: 'ZTNA: app-by-app access instead of a VPN.' },
        { name: 'Cloudflare', product: 'Cloudflare One / Access', url: 'https://www.cloudflare.com/', note: 'Zero-trust access, gateway and isolation in one.' },
        { name: 'Microsoft', product: 'Entra (Conditional Access & Private Access)', url: 'https://www.microsoft.com/security/business/microsoft-entra', note: 'Identity-driven access policies.' },
        { name: 'Palo Alto Networks', product: 'Prisma Access', url: 'https://www.paloaltonetworks.com/', note: 'SASE platform with ZTNA.' },
        { name: 'Netskope', product: 'Netskope Private Access', url: 'https://www.netskope.com/', note: 'ZTNA as part of its SSE platform.' },
        { name: 'Google', product: 'BeyondCorp / Chrome Enterprise Premium', url: 'https://cloud.google.com/beyondcorp', note: 'The model that started it all.' },
      ] },
    { slug: 'segmentation', title: 'Segmentation: watertight compartments', short: 'Segmentation', level: 'Intermediate', mins: 5,
      summary: 'Release ransomware on a flat network, then build walls and watch it stall at the first zone.',
      tags: ['network', 'architecture', 'defense'], kind: 'product', layer: 'Architecture',
      vendors: [
        { name: 'Illumio', product: 'Illumio Segmentation', url: 'https://www.illumio.com/', note: 'Microsegmentation pioneer.' },
        { name: 'Akamai', product: 'Akamai Guardicore Segmentation', url: 'https://www.akamai.com/', note: 'Software-based microsegmentation.' },
        { name: 'Zero Networks', product: 'Zero Networks', url: 'https://zeronetworks.com/', note: 'Automated segmentation with just-in-time MFA for admin ports.' },
        { name: 'Cisco', product: 'Cisco Secure Workload', url: 'https://www.cisco.com/', note: 'Workload microsegmentation (formerly Tetration).' },
        { name: 'Fortinet', product: 'FortiGate (internal segmentation)', url: 'https://www.fortinet.com/', note: 'Firewalls used between internal zones.' },
      ] },
    { slug: 'depth', title: 'Defense in depth: the Swiss cheese model', short: 'Defense in depth', level: 'Intermediate', mins: 5,
      summary: 'Stack the slices: switch layers off and watch which attacks find a path straight through.',
      tags: ['architecture', 'strategy', 'defense'], kind: 'product', layer: 'Architecture',
      vendorsTitle: 'Frameworks to know', vendorsIntro: 'Defense in depth isn\'t a product. These frameworks help you choose and check your layers:',
      vendors: [
        { name: 'NIST', product: 'Cybersecurity Framework (CSF) 2.0', url: 'https://www.nist.gov/cyberframework', note: 'Govern, identify, protect, detect, respond, recover.' },
        { name: 'Center for Internet Security', product: 'CIS Critical Security Controls', url: 'https://www.cisecurity.org/controls', note: 'A prioritised list of 18 controls, great for "where do we start?".' },
        { name: 'MITRE', product: 'ATT&CK', url: 'https://attack.mitre.org/', note: 'A catalogue of real attacker techniques: check which ones your layers cover.' },
        { name: 'MITRE', product: 'D3FEND', url: 'https://d3fend.mitre.org/', note: 'The defensive counterpart: techniques mapped to the attacks they counter.' },
      ] },
    { slug: 'edr', title: 'EDR: a security camera with a brain', short: 'EDR', level: 'Intermediate', mins: 5,
      summary: 'Spot the malicious process in real-looking process trees, then choose how to respond.',
      tags: ['endpoint', 'detection', 'defense'], kind: 'product', layer: 'Detection & response',
      vendors: [
        { name: 'CrowdStrike', product: 'Falcon', url: 'https://www.crowdstrike.com/', note: 'Cloud-native EDR/XDR, widely used by large companies.' },
        { name: 'Microsoft', product: 'Defender for Endpoint', url: 'https://www.microsoft.com/security/business/endpoint-security/microsoft-defender-endpoint', note: 'Built into Windows, part of Microsoft 365 E5.' },
        { name: 'SentinelOne', product: 'Singularity', url: 'https://www.sentinelone.com/', note: 'EDR/XDR with strong automated response.' },
        { name: 'Palo Alto Networks', product: 'Cortex XDR', url: 'https://www.paloaltonetworks.com/', note: 'XDR combining endpoint, network and cloud data.' },
        { name: 'Sophos', product: 'Intercept X', url: 'https://www.sophos.com/', note: 'Popular EDR plus a managed (MDR) service.' },
        { name: 'Wazuh (open source)', product: 'Wazuh', url: 'https://wazuh.com/', note: 'Free XDR/SIEM platform, great for home labs.' },
      ] },
    { slug: 'siem', title: 'SIEM: the control room', short: 'SIEM', level: 'Intermediate', mins: 6,
      summary: 'Write a detection rule that catches a brute-force attack without crying wolf at Priya\'s typos.',
      tags: ['soc', 'detection', 'logs'], kind: 'product', layer: 'Detection & response',
      vendors: [
        { name: 'Splunk (Cisco)', product: 'Splunk Enterprise Security', url: 'https://www.splunk.com/', note: 'The classic enterprise SIEM.' },
        { name: 'Microsoft', product: 'Sentinel', url: 'https://www.microsoft.com/security/business/siem-and-xdr/microsoft-sentinel', note: 'Cloud-native SIEM on Azure.' },
        { name: 'Google', product: 'Google Security Operations', url: 'https://cloud.google.com/security', note: 'Cloud SIEM (formerly Chronicle).' },
        { name: 'Elastic', product: 'Elastic Security', url: 'https://www.elastic.co/security', note: 'SIEM built on Elasticsearch, with a free tier.' },
        { name: 'Sumo Logic', product: 'Cloud SIEM', url: 'https://www.sumologic.com/', note: 'Cloud log analytics and SIEM.' },
        { name: 'Wazuh (open source)', product: 'Wazuh', url: 'https://wazuh.com/', note: 'Free SIEM/XDR to learn with.' },
      ] },
    { slug: 'ir', title: 'Incident response: the fire drill', short: 'Incident response', level: 'Intermediate', mins: 6,
      summary: 'A 2 am ransomware tabletop exercise: six decisions, from the first phone call to the lessons learned.',
      tags: ['ir', 'soc', 'ransomware'], kind: 'product', layer: 'Detection & response',
      vendorsTitle: 'Who you call (and what to read)', vendorsIntro: 'Incident response firms, and the guides responders work from:',
      vendors: [
        { name: 'Google Cloud', product: 'Mandiant', url: 'https://cloud.google.com/security/mandiant', note: 'One of the best-known IR and threat-intel firms.' },
        { name: 'CrowdStrike', product: 'CrowdStrike Services', url: 'https://www.crowdstrike.com/', note: 'Incident response and recovery.' },
        { name: 'Palo Alto Networks', product: 'Unit 42', url: 'https://unit42.paloaltonetworks.com/', note: 'Incident response and threat research.' },
        { name: 'NIST', product: 'SP 800-61 (Incident handling guide)', url: 'https://csrc.nist.gov/', note: 'The standard reference for IR processes.' },
        { name: 'SANS Institute', product: 'Incident handler resources', url: 'https://www.sans.org/', note: 'Training, posters and the well-known IR steps.' },
      ] },
    { slug: 'encryption', title: 'Encryption: the lock is easy, the keys are hard', short: 'Encryption', level: 'Intermediate', mins: 6,
      summary: 'Real AES encryption in your browser: encrypt, rotate, lose the key, plus how the cloud manages keys.',
      tags: ['data', 'crypto', 'kms'], kind: 'product', layer: 'Data',
      vendors: [
        { name: 'Amazon Web Services', product: 'AWS KMS', url: 'https://aws.amazon.com/kms/', note: 'Managed keys for everything in AWS.' },
        { name: 'Microsoft', product: 'Azure Key Vault', url: 'https://azure.microsoft.com/products/key-vault', note: 'Keys, secrets and certificates in Azure.' },
        { name: 'Google Cloud', product: 'Cloud KMS', url: 'https://cloud.google.com/security', note: 'Key management on Google Cloud.' },
        { name: 'HashiCorp', product: 'Vault', url: 'https://www.hashicorp.com/products/vault', note: 'Secrets and encryption-as-a-service across clouds.' },
        { name: 'Thales', product: 'Luna HSM', url: 'https://cpl.thalesgroup.com/', note: 'Hardware security modules.' },
        { name: 'Let\'s Encrypt', product: 'Let\'s Encrypt', url: 'https://letsencrypt.org/', note: 'Free TLS certificates. The reason most of the web has the padlock.' },
      ] },
    { slug: 'dlp', title: 'DLP: the bag check on the way out', short: 'DLP', level: 'Beginner', mins: 5,
      summary: 'Try to sneak card numbers, keys and customer lists out by email, USB and cloud. See what gets caught, and why.',
      tags: ['data', 'insider', 'defense'], kind: 'product', layer: 'Data',
      vendors: [
        { name: 'Microsoft', product: 'Purview DLP', url: 'https://www.microsoft.com/security/business/microsoft-purview', note: 'DLP and sensitivity labels across Microsoft 365.' },
        { name: 'Broadcom', product: 'Symantec DLP', url: 'https://www.broadcom.com/', note: 'Long-established enterprise DLP.' },
        { name: 'Forcepoint', product: 'Forcepoint DLP', url: 'https://www.forcepoint.com/', note: 'Data-focused security and DLP.' },
        { name: 'Netskope', product: 'Netskope DLP', url: 'https://www.netskope.com/', note: 'Cloud and web DLP inside its SSE platform.' },
        { name: 'Proofpoint', product: 'Information Protection', url: 'https://www.proofpoint.com/', note: 'Email and endpoint DLP plus insider-risk tools.' },
      ] },
    { slug: 'backups', title: 'Backups: the spare key at your mum\'s house', short: 'Backups', level: 'Beginner', mins: 4,
      summary: 'Build a backup plan, then hit it with ransomware, fire and fat fingers. The 3-2-1-1-0 rule, explained.',
      tags: ['data', 'ransomware', 'recovery'], kind: 'product', layer: 'Data',
      vendors: [
        { name: 'Veeam', product: 'Veeam Data Platform', url: 'https://www.veeam.com/', note: 'Very widely used backup and recovery.' },
        { name: 'Rubrik', product: 'Rubrik Security Cloud', url: 'https://www.rubrik.com/', note: 'Immutable backups with a ransomware-recovery focus.' },
        { name: 'Cohesity', product: 'Cohesity DataProtect', url: 'https://www.cohesity.com/', note: 'Backup and data security platform.' },
        { name: 'Commvault', product: 'Commvault Cloud', url: 'https://www.commvault.com/', note: 'Long-standing enterprise backup.' },
        { name: 'Backblaze', product: 'B2 Cloud Storage', url: 'https://www.backblaze.com/', note: 'Affordable off-site storage with object lock (immutability).' },
        { name: 'restic (open source)', product: 'restic', url: 'https://restic.net/', note: 'Free, encrypted, deduplicating backups for your own machines.' },
      ] },
    { slug: 'cspm', title: 'CSPM: a building inspector for your cloud', short: 'CSPM', level: 'Intermediate', mins: 5,
      summary: 'Hunt the misconfigurations in a cloud account (some are traps), then run the scanner.',
      tags: ['cloud', 'posture', 'defense'], kind: 'product', layer: 'Cloud & hygiene',
      vendors: [
        { name: 'Wiz', product: 'Wiz', url: 'https://www.wiz.io/', note: 'Fast-growing cloud security (CNAPP) platform.' },
        { name: 'Palo Alto Networks', product: 'Prisma Cloud / Cortex Cloud', url: 'https://www.paloaltonetworks.com/', note: 'CNAPP covering posture, workloads and code.' },
        { name: 'Microsoft', product: 'Defender for Cloud', url: 'https://azure.microsoft.com/products/defender-for-cloud', note: 'Posture management across Azure, AWS and GCP.' },
        { name: 'Orca Security', product: 'Orca', url: 'https://orca.security/', note: 'Agentless cloud security.' },
        { name: 'AWS', product: 'Security Hub', url: 'https://aws.amazon.com/security-hub/', note: 'AWS\'s own posture checks and findings hub.' },
        { name: 'Prowler (open source)', product: 'Prowler', url: 'https://prowler.com/', note: 'Free cloud security scanner. Try it on your own account.' },
      ] },
    { slug: 'patching', title: 'Patch management: fix the holes that matter first', short: 'Patching', level: 'Intermediate', mins: 5,
      summary: 'Eight vulnerabilities, time to fix three. Learn why the highest CVSS score isn\'t always the biggest risk.',
      tags: ['vulnerabilities', 'kev', 'defense'], kind: 'product', layer: 'Cloud & hygiene',
      vendors: [
        { name: 'Tenable', product: 'Nessus / Tenable Vulnerability Management', url: 'https://www.tenable.com/', note: 'The classic vulnerability scanner.' },
        { name: 'Qualys', product: 'VMDR', url: 'https://www.qualys.com/', note: 'Cloud-based vulnerability management.' },
        { name: 'Rapid7', product: 'InsightVM', url: 'https://www.rapid7.com/', note: 'Vulnerability management with risk scoring.' },
        { name: 'Greenbone (open source)', product: 'OpenVAS', url: 'https://www.greenbone.net/', note: 'Free vulnerability scanner.' },
        { name: 'CISA', product: 'Known Exploited Vulnerabilities catalog', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', note: 'Free list of bugs attackers are using right now.' },
        { name: 'FIRST', product: 'EPSS', url: 'https://www.first.org/epss/', note: 'Free scores predicting which vulnerabilities will be exploited.' },
      ] },
    { slug: 'sqli',     title: 'SQL injection',      kind: 'attack',  soon: true },
    { slug: 'phishing', title: 'Phishing',           kind: 'attack',  soon: true },
    { slug: 'purpleteam', title: 'Purple teaming: red and blue in the same room', short: 'purple teaming', level: 'Intermediate', mins: 6,
      summary: 'Run a purple-team exercise: red attacks technique by technique, blue fixes each gap, then everyone re-tests.',
      tags: ['purple', 'exercises', 'attack'], kind: 'purple', layer: 'Exercises',
      vendorsTitle: 'Tools & frameworks', vendorsIntro: 'Free frameworks and tools that purple teams plan, run and track exercises with:',
      vendors: [
        { name: 'MITRE', product: 'MITRE ATT&CK', url: 'https://attack.mitre.org/', note: 'The shared list of attacker techniques that exercises are planned and scored against.' },
        { name: 'Red Canary', product: 'Atomic Red Team', url: 'https://atomicredteam.io/', note: 'Free library of small, safe tests for individual ATT&CK techniques.' },
        { name: 'MITRE', product: 'Caldera', url: 'https://caldera.mitre.org/', note: 'Open-source platform for automated adversary emulation.' },
        { name: 'Security Risk Advisors', product: 'VECTR', url: 'https://vectr.io/', note: 'Free tool for tracking purple-team tests and results over time.' },
        { name: 'SCYTHE', product: 'SCYTHE', url: 'https://scythe.io/', note: 'Commercial adversary emulation platform used for purple teaming.' },
      ] },
    { slug: 'mitre', title: 'MITRE ATT&CK: the attacker\'s recipe book', short: 'ATT&CK', level: 'Intermediate', mins: 6,
      summary: 'Tactics, techniques and IDs explained. Colour in your own detection heatmap and see where you\'d first catch three attackers.',
      tags: ['purple', 'framework', 'att&ck'], kind: 'purple', layer: 'Framework',
      vendorsTitle: 'Tools & frameworks', vendorsIntro: 'ATT&CK and the free projects around it:',
      vendors: [
        { name: 'MITRE', product: 'MITRE ATT&CK', url: 'https://attack.mitre.org/', note: 'The knowledge base itself: every tactic, technique and known group.' },
        { name: 'MITRE', product: 'ATT&CK Navigator', url: 'https://mitre-attack.github.io/attack-navigator/', note: 'Web tool for colouring the matrix into coverage heatmaps.' },
        { name: 'MITRE', product: 'D3FEND', url: 'https://d3fend.mitre.org/', note: 'The defensive companion: a catalogue of countermeasures.' },
        { name: 'MITRE', product: 'ATT&CK Evaluations', url: 'https://evals.mitre.org/', note: 'Public tests of how security products handle emulated attacks.' },
        { name: 'MITRE', product: 'Center for Threat-Informed Defense', url: 'https://ctid.mitre.org/', note: 'Free research projects that build on ATT&CK.' },
      ] },
    { slug: 'hunting', title: 'Threat hunting: looking for what the alarms missed', short: 'threat hunting', level: 'Intermediate', mins: 6,
      summary: 'Three hunts through company-wide data: a sneaky scheduled task, a malware beacon and a web shell. Find the odd one out.',
      tags: ['purple', 'hunting', 'soc'], kind: 'purple', layer: 'Hunting',
      vendorsTitle: 'Tools & frameworks', vendorsIntro: 'Platforms and tools hunters search with:',
      vendors: [
        { name: 'Rapid7', product: 'Velociraptor', url: 'https://docs.velociraptor.app/', note: 'Free, open-source tool for querying thousands of endpoints at once.' },
        { name: 'Microsoft', product: 'Defender XDR advanced hunting', url: 'https://learn.microsoft.com/defender-xdr/advanced-hunting-overview', note: 'KQL queries across endpoint, email and identity data.' },
        { name: 'Splunk (Cisco)', product: 'Splunk', url: 'https://www.splunk.com/', note: 'A long-time favourite for hunting through log data.' },
        { name: 'Elastic', product: 'Elastic Security', url: 'https://www.elastic.co/security', note: 'SIEM and endpoint data, with hunting queries and timelines.' },
        { name: 'CrowdStrike', product: 'Falcon threat hunting', url: 'https://www.crowdstrike.com/', note: 'Managed 24/7 hunting by the vendor\'s own team.' },
      ] },
    { slug: 'detection', title: 'Detection engineering: building the smoke alarms', short: 'detection engineering', level: 'Advanced', mins: 6,
      summary: 'Write a Sigma-style rule for encoded PowerShell and make all six test cases pass, including the attacker\'s tricks.',
      tags: ['purple', 'detection', 'sigma'], kind: 'purple', layer: 'Detection',
      vendorsTitle: 'Tools & frameworks', vendorsIntro: 'Rule formats and open rule libraries detection engineers use:',
      vendors: [
        { name: 'SigmaHQ', product: 'Sigma', url: 'https://sigmahq.io/', note: 'Vendor-neutral rule format, with thousands of community rules.' },
        { name: 'Elastic', product: 'Elastic detection rules', url: 'https://github.com/elastic/detection-rules', note: 'Open rule library, managed as code with tests.' },
        { name: 'Splunk (Cisco)', product: 'Splunk Security Content', url: 'https://research.splunk.com/', note: 'Free detections and analytic stories, mapped to ATT&CK.' },
        { name: 'VirusTotal', product: 'YARA', url: 'https://virustotal.github.io/yara/', note: 'Pattern-matching rules for finding malware in files.' },
        { name: 'Panther', product: 'Panther', url: 'https://panther.com/', note: 'SIEM built around detections written and tested as Python code.' },
      ] },
    { slug: 'bas', title: 'Breach & attack simulation: a fire drill for your defenses', short: 'BAS', level: 'Intermediate', mins: 5,
      summary: 'Four weeks of automated attack simulations. Spot the week the defenses quietly broke, and work out why.',
      tags: ['purple', 'validation', 'automation'], kind: 'purple', layer: 'Validation',
      vendorsTitle: 'Tools & frameworks', vendorsIntro: 'Commercial BAS platforms, plus free ways to start:',
      vendors: [
        { name: 'SafeBreach', product: 'SafeBreach', url: 'https://www.safebreach.com/', note: 'One of the original BAS platforms.' },
        { name: 'AttackIQ', product: 'AttackIQ', url: 'https://www.attackiq.com/', note: 'Security control validation mapped to ATT&CK.' },
        { name: 'Cymulate', product: 'Cymulate', url: 'https://cymulate.com/', note: 'Exposure management and attack simulation.' },
        { name: 'Picus Security', product: 'Picus', url: 'https://www.picussecurity.com/', note: 'Control validation with ready-made fixes for gaps it finds.' },
        { name: 'Red Canary', product: 'Atomic Red Team (free)', url: 'https://atomicredteam.io/', note: 'Schedule these tests yourself for a do-it-yourself BAS.' },
      ] },
  ],

  /* Groups on the Cyber Explained list, in display order (topics are grouped by their `kind`).
     team picks the look: 'blue' = defender prompt + shield, 'red' = root prompt + crosshair,
     'purple' = defender prompt running sudo + shield-with-crosshair.
     Purple topics use the same vendors footer as products (set vendorsTitle, e.g. 'Tools & frameworks'). */
  explainerKinds: {
    product: { label: 'Products & Defenses', team: 'blue', dir: 'defense', blurb: 'The tools and tricks that keep the bad guys out.' },
    attack:  { label: 'Attacks',             team: 'red',  dir: 'attacks', blurb: 'How the bad guys get in, and what it looks like from their side.' },
    purple:  { label: 'Purple Team',         team: 'purple', dir: 'purple', blurb: 'Red and blue in the same room: attack, detect, fix, repeat.' },
  },

  /* ---------- Skills → Task Manager (skills.html) ---------- */
  skills: [
    { proc: 'python3',     name: 'Python',              cat: 'Programming', level: 88, years: 5, note: 'Tooling, automation, exploit scripts.' },
    { proc: 'zsh',         name: 'Bash / Zsh',          cat: 'Programming', level: 82, years: 5, note: 'Glue for everything.' },
    { proc: 'nmap',        name: 'Nmap',                cat: 'Recon',       level: 90, years: 4, note: 'NSE scripts, timing, evasion flags.' },
    { proc: 'burpsuite',   name: 'Burp Suite',          cat: 'Web',         level: 78, years: 3, note: 'Repeater, Intruder, extensions.' },
    { proc: 'sqlmap',      name: 'SQL Injection',       cat: 'Web',         level: 72, years: 3, note: 'Manual first, sqlmap second.' },
    { proc: 'msfconsole',  name: 'Metasploit',          cat: 'Exploitation',level: 70, years: 3, note: 'Modules, handlers, post-exploitation.' },
    { proc: 'wireshark',   name: 'Wireshark',           cat: 'Network',     level: 75, years: 4, note: 'Packet analysis and protocol dissection.' },
    { proc: 'bloodhound',  name: 'Active Directory',    cat: 'Exploitation',level: 60, years: 2, note: 'Kerberoasting, ACL abuse, BloodHound paths.' },
    { proc: 'ghidra',      name: 'Reverse Engineering', cat: 'Binary',      level: 50, years: 2, note: 'Ghidra, GDB + pwndbg.' },
    { proc: 'gcc',         name: 'C',                   cat: 'Programming', level: 55, years: 3, note: 'Enough to break it.' },
    { proc: 'node',        name: 'JavaScript',          cat: 'Programming', level: 74, years: 4, note: 'Built this site.' },
    { proc: 'dockerd',     name: 'Docker',              cat: 'Infra',       level: 66, years: 3, note: 'Labs, CI, isolated tooling.' },
    { proc: 'splunkd',     name: 'SIEM / Splunk',       cat: 'Blue Team',   level: 64, years: 2, note: 'Detection rules and triage.' },
  ],

  /* ---------- Writeups → Web Browser (writeups.html) ---------- */
  writeups: [
    { slug: 'methodology', title: 'My methodology for a new box', date: '2026-11-20', tags: ['methodology', 'recon'],
      summary: 'The checklist I run through every time I start a fresh target.',
      body: `<p>Every box starts the same way: slow down, enumerate, take notes.</p>
<h2>1. Recon</h2>
<pre><code>nmap -p- --min-rate 5000 -oA scans/all $IP
nmap -sCV -p $PORTS -oA scans/detail $IP</code></pre>
<p>Full port sweep first, then scripts and versions against what's open.</p>
<h2>2. Enumerate each service</h2>
<ul><li>HTTP: tech stack, directories, vhosts, source comments</li><li>SMB: null sessions, shares</li><li>Anything unusual: read the docs, search for known CVEs</li></ul>
<h2>3. Foothold → privesc</h2>
<p>Once in: <code>id</code>, <code>sudo -l</code>, SUID binaries, cron, writable paths, credentials in config files.</p>
<blockquote>Replace this post with your own notes. Posts live in <code>js/config.js</code>.</blockquote>` },
    { slug: 'sqli-login-lab', title: 'Lab: bypassing a login form with SQLi', date: '2026-10-02', tags: ['web', 'sqli', 'lab'],
      summary: 'A walkthrough of a classic auth bypass in a deliberately vulnerable lab app.',
      body: `<p>Target: a deliberately vulnerable training app running locally (DVWA-style).</p>
<h2>Finding it</h2>
<p>A single quote in the username field produced a database error, a strong hint that input is concatenated into the query.</p>
<h2>Why it works</h2>
<pre><code>SELECT * FROM users WHERE user = '$u' AND pass = '$p'</code></pre>
<p>Unescaped input lets the attacker change the query logic.</p>
<h2>The fix</h2>
<p>Parameterised queries. Always. Plus least-privilege DB accounts and generic error messages.</p>` },
    { slug: 'building-this-site', title: 'Building a Linux desktop in the browser', date: '2026-12-05', tags: ['dev', 'javascript'],
      summary: 'How the window manager, menu and fake terminal behind this site work.',
      body: `<p>No frameworks: one shared <code>os.js</code> builds the panel, menu and window manager on every page.</p>
<h2>Virtual file system</h2>
<p>The file manager and terminal both read the same JS object tree, so <code>ls ~/Projects</code> and the Projects folder always agree.</p>
<h2>Windows</h2>
<p>Pointer events for dragging, CSS <code>resize</code> for resizing, and a z-index counter for focus.</p>` },
  ],

  /* ---------- Résumé → Document Viewer (resume.html) ----------
     Skills are pulled from `skills` above. Set `pdf` to a file path
     (e.g. 'files/resume.pdf') to show a Download button for your own PDF. */
  resume: {
    pdf: '',
    summary: 'Security researcher with hands-on experience in penetration testing, SOC operations and tool development. Comfortable across recon, web exploitation and Active Directory, and able to explain findings clearly to technical and non-technical audiences.',
    experience: [
      { role: 'Junior Penetration Tester', org: 'Company', dates: '2025 – Present',
        points: ['Delivered web application and internal network assessments for clients.', 'Wrote reports with reproducible findings and prioritised remediation advice.'] },
      { role: 'SOC Analyst', org: 'Company', dates: '2023 – 2025',
        points: ['Triaged SIEM alerts and escalated confirmed incidents.', 'Built detection rules that reduced false positives.'] },
      { role: 'IT Support', org: 'Company', dates: '2021 – 2023',
        points: ['Supported 300+ users across Windows and Linux endpoints.'] },
    ],
    education: [
      { what: 'BSc Cyber Security', where: 'University', dates: '2018 – 2021' },
    ],
    certs: ['CompTIA Security+', 'eJPT', 'OSCP (in progress)'],
  },

  /* ---------- Bookmarks shown in the browser ---------- */
  bookmarks: [
    { name: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
    { name: 'GTFOBins',     url: 'https://gtfobins.github.io/' },
    { name: 'HackTricks',   url: 'https://book.hacktricks.wiki/' },
    { name: 'Exploit-DB',   url: 'https://www.exploit-db.com/' },
    { name: 'CyberChef',    url: 'https://gchq.github.io/CyberChef/' },
  ],
};

/* =====================================================================
   Applications (menu + desktop). icon names are defined in os.js.
   ===================================================================== */
SITE.apps = [
  { id: 'about',    name: 'whoami',           desc: 'About me (about.md)',            icon: 'md',          href: 'about.html',                 cats: ['fav', '01'] },
  { id: 'projects', name: 'Projects',         desc: 'Things I built and broke',       icon: 'folder-code', href: 'files.html?path=~/Projects', cats: ['fav', '03'] },
  { id: 'architect', name: 'Security Architect', desc: 'Build & attack security architectures', icon: 'architect', href: 'architect.html', cats: ['fav', '02', 'usual'] },
  { id: 'portal',   name: 'Lab Portal', desc: 'Practise in simulated admin consoles', icon: 'portal', href: 'portal.html', cats: ['fav', '02', 'usual'] },
  { id: 'artex',    name: 'ARTEX (design study)', desc: 'How an AI pentest tool is set up', icon: 'artex', href: 'artex.html', cats: ['fav', '02'] },
  { id: 'explained', name: 'Cyber Explained',  desc: 'Security topics in one fun page', icon: 'browser',     href: 'explained.html',             cats: ['fav', '03', 'usual'] },
  { id: 'skills',   name: 'Task Manager',     desc: 'Skills: running processes',      icon: 'monitor',     href: 'skills.html',                cats: ['fav', '02', 'sys'] },
  { id: 'writeups', name: 'Web Browser',      desc: 'Writeups and research notes',    icon: 'browser',     href: 'writeups.html',              cats: ['fav', '04', 'usual'] },
  { id: 'resume',   name: 'Document Viewer',  desc: 'Résumé (printable / save as PDF)', icon: 'pdf',       href: 'resume.html',                cats: ['fav', '04', 'usual'] },
  { id: 'contact',  name: 'Mail',             desc: 'Contact me',                     icon: 'mail',        href: 'contact.html',               cats: ['fav', '05', 'usual'] },
  { id: 'terminal', name: 'Terminal Emulator',desc: 'Use the command line',           icon: 'terminal',    href: 'terminal.html',              cats: ['fav', 'usual', 'sys'] },
  { id: 'files',    name: 'File Manager',     desc: 'Browse the file system',         icon: 'files',       href: 'files.html',                 cats: ['usual', 'sys'] },
  { id: 'home',     name: 'Home Folder',      desc: 'Open your personal folder',      icon: 'folder-home', href: 'files.html?path=~',          cats: ['usual'] },
  { id: 'trash',    name: 'Trash',            desc: 'Deleted things (or are they?)',  icon: 'trash',       href: 'files.html?path=~/.Trash',   cats: ['sys'] },
];

SITE.categories = [
  { id: 'fav',    name: 'Favorites',                    icon: 'star' },
  { id: 'recent', name: 'Recently Used',                icon: 'clock' },
  { id: 'all',    name: 'All Applications',             icon: 'grid' },
  { id: '01',     name: '01 - Information Gathering',   icon: 'target' },
  { id: '02',     name: '02 - Vulnerability Analysis',  icon: 'target' },
  { id: '03',     name: '03 - Web Application Analysis',icon: 'target' },
  { id: '04',     name: '04 - Reporting Tools',         icon: 'target' },
  { id: '05',     name: '05 - Social Engineering',      icon: 'target' },
  { id: 'usual',  name: 'Usual Applications',           icon: 'gear' },
  { id: 'sys',    name: 'System',                       icon: 'desktop' },
];

/* Desktop icons, top-to-bottom. `group` 0 = portfolio, 1 = OS flavour, 2 = custom apps: stacked in one column
   with a gap between groups when the screen is tall enough, otherwise one column per group. */
SITE.desktop = [
  { name: 'whoami',      icon: 'md',          href: 'about.html',                 group: 0 },
  { name: 'Projects',    icon: 'folder-code', href: 'files.html?path=~/Projects', group: 0 },
  { name: 'Skills',      icon: 'monitor',     href: 'skills.html',                group: 0 },
  { name: 'Writeups',    icon: 'browser',     href: 'writeups.html',              group: 0 },
  { name: 'Résumé',      icon: 'pdf',         href: 'resume.html',                group: 0 },
  { name: 'Contact',     icon: 'mail',        href: 'contact.html',               group: 0 },
  { name: 'Terminal',    icon: 'terminal',    href: 'terminal.html',              group: 1 },
  { name: 'Home',        icon: 'folder-home', href: 'files.html?path=~',          group: 1 },
  { name: 'File System', icon: 'drive',       href: 'files.html?path=/',          group: 1 },
  { name: 'Trash',       icon: 'trash',       href: 'files.html?path=~/.Trash',   group: 1 },
  { name: 'Cyber Explained', icon: 'explained', href: 'explained.html',         group: 2 },
  { name: 'Security Architect', icon: 'architect', href: 'architect.html',      group: 2 },
  { name: 'ARTEX',       icon: 'artex',       href: 'artex.html',                 group: 2 },
  { name: 'Lab Portal',  icon: 'portal',      href: 'portal.html',                group: 2 },
];

/* =====================================================================
   Virtual file system (used by the file manager and the terminal)
   dir:  { type:'dir',  children:{...}, icon?, locked? }
   file: { type:'file', content, href? }  (href → opening navigates there)
   link: { type:'link', href, external? }
   ===================================================================== */
(function (S) {
  const D = (children = {}, x = {}) => ({ type: 'dir', children, ...x });
  const F = (content, x = {}) => ({ type: 'file', content, ...x });
  const L = (href, x = {}) => ({ type: 'link', href, ...x });

  const projects = {};
  S.projects.forEach(p => {
    const kids = { 'README.md': F(p.readme || `# ${p.name}\n\n${p.desc}`) };
    if (p.repo) kids['source-code.url'] = L(p.repo, { external: true });
    if (p.demo) kids['live-demo.url'] = L(p.demo, { external: true });
    if (p.app) kids[p.slug + '.desktop'] = L(p.app, { icon: p.appIcon || 'app' });
    if (p.explainers) {
      kids['index.html'] = L('explained.html', { icon: 'html' });
      S.explainers.filter(t => !t.soon).forEach(t => { kids[t.slug + '.html'] = L('explained.html?topic=' + t.slug, { icon: 'html' }); });
    }
    projects[p.slug] = D(kids, { icon: p.icon || 'folder-code', desc: p.desc });
  });

  const writeups = {};
  S.writeups.forEach(w => { writeups[w.slug + '.html'] = L('writeups.html?post=' + w.slug, { icon: 'html' }); });

  const socials = {};
  S.socials.forEach(s => { socials[s.name.toLowerCase() + '.url'] = L(s.url, { external: true }); });

  const home = D({
    Desktop: D({
      'about.md': F(S.about, { href: 'about.html' }),
      'Projects': L('files.html?path=~/Projects', { icon: 'folder-code' }),
      'skills.desktop': L('skills.html', { icon: 'monitor' }),
      'resume.pdf': L('resume.html', { icon: 'pdf' }),
      'writeups.desktop': L('writeups.html', { icon: 'browser' }),
      'contact.desktop': L('contact.html', { icon: 'mail' }),
    }),
    Documents: D({
      'about.md': F(S.about, { href: 'about.html' }),
      'resume.pdf': L('resume.html', { icon: 'pdf' }),
      'todo.txt': F('- [ ] pop more shells\n- [x] build a desktop in the browser\n- [ ] sleep'),
    }),
    Downloads: D({}),
    Music: D({}),
    Pictures: D({}),
    Projects: D(projects, { icon: 'folder-code' }),
    Public: D({}),
    Templates: D({}),
    Videos: D({}),
    Writeups: D(writeups, { icon: 'folder-web' }),
    Links: D(socials, { icon: 'folder-web' }),
    'about.md': F(S.about, { href: 'about.html' }),
    'skills.sh': L('skills.html', { icon: 'script' }),
    'contact.vcf': L('contact.html', { icon: 'contact' }),
    '.zshrc': F(`# ~/.zshrc\nexport EDITOR=vim\nalias ll='ls -lah'\nalias please='sudo'\nPROMPT_ALTERNATIVE=twoline`),
    '.Trash': D({
      'old_portfolio_v1.html': F('<marquee>Welcome to my homepage!!!</marquee>\n<!-- we do not talk about this -->'),
      'passwords.txt': F('nice try 😉'),
      'final_FINAL_v3.txt': F('This is why version control exists.'),
    }, { icon: 'trash' }),
  });

  S.fs = D({
    bin: D({}), boot: D({}), dev: D({}),
    etc: D({
      hostname: F(S.host),
      motd: F(`Welcome to ${S.owner}'s machine.\nType 'help' in the terminal to get started.`),
      'os-release': F('PRETTY_NAME="PortfolioOS GNU/Linux Rolling"\nNAME="PortfolioOS"\nID=portfolio\nVERSION="2026.4"'),
      passwd: F(`root:x:0:0:root:/root:/usr/bin/zsh\n${S.user}:x:1000:1000:${S.owner}:/home/${S.user}:/usr/bin/zsh`),
      shadow: F('', { locked: true }),
    }),
    home: D({ [S.user]: home }),
    lib: D({}), media: D({}), mnt: D({}),
    opt: D({ 'ctf-tools': D({ 'README.md': F('# ctf-tools\n\nStuff that lives outside the package manager.') }) }),
    proc: D({}),
    root: D({}, { locked: true }),
    srv: D({}), tmp: D({ '.X0-lock': F('1337') }),
    usr: D({ share: D({ wordlists: D({ 'rockyou.txt.gz': F('[binary data, 14,344,392 lines of regret]') }) }) }),
    var: D({ log: D({ 'auth.log': F('Dec  5 23:03:01 kali sshd[1337]: Accepted publickey for kali') }) }),
  });
})(SITE);
