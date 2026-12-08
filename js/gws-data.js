/* =====================================================================
   gws-data.js: fictional tenant for the Workspace Admin training
   simulator (portal.html). "Halcyon Labs" and every person, IP, app and
   message here is made up. Domains use the reserved .example TLD and IPs
   come from documentation ranges (192.0.2.0/24, 198.51.100.0/24,
   203.0.113.0/24).
   ===================================================================== */
window.GWS_DATA = {
  org: { name: 'Halcyon Labs', domain: 'halcyon.example', licences: 60 },

  /* ------------------------------------------------------------- users
     tsv: enforced | enrolled | off · role: Super Admin | Help Desk Admin | User */
  users: [
    { id: 'priya', name: 'Priya Shah', title: 'IT & Security Lead', ou: '/IT', role: 'Super Admin', tsv: 'enforced', key: true, last: 'Today, 08:12', status: 'active' },
    { id: 'maya', name: 'Maya Patel', title: 'Chief Financial Officer', ou: '/Finance', role: 'User', tsv: 'enrolled', key: false, last: 'Today, 03:41', status: 'active', forward: 'maya.p.invoices@mailbox.example' },
    { id: 'alex', name: 'Alex Kim', title: 'Account Executive', ou: '/Sales', role: 'User', tsv: 'enrolled', key: false, last: 'Today, 09:02', status: 'active' },
    { id: 'sam', name: 'Sam Ortega', title: 'Marketing Manager', ou: '/Marketing', role: 'User', tsv: 'off', key: false, last: 'Yesterday, 17:30', status: 'active' },
    { id: 'jordan', name: 'Jordan Lee', title: 'Software Engineer', ou: '/Engineering', role: 'User', tsv: 'enforced', key: true, last: 'Today, 09:15', status: 'active' },
    { id: 'chen', name: 'Wei Chen', title: 'Help Desk Technician', ou: '/IT', role: 'Help Desk Admin', tsv: 'enforced', key: true, last: 'Today, 07:58', status: 'active' },
    { id: 'olivia', name: 'Olivia Brown', title: 'HR Business Partner', ou: '/HR', role: 'User', tsv: 'off', key: false, last: '3 days ago', status: 'active' },
    { id: 'tom', name: 'Tom Walsh', title: 'Sales Intern', ou: '/Sales', role: 'User', tsv: 'off', key: false, last: '41 days ago', status: 'active' },
    { id: 'nina', name: 'Nina Rossi', title: 'Accounts Payable', ou: '/Finance', role: 'User', tsv: 'enrolled', key: false, last: 'Today, 08:47', status: 'active' },
    { id: 'ben', name: 'Ben Carter', title: 'Former Contractor', ou: '/Contractors', role: 'User', tsv: 'off', key: false, last: '96 days ago', status: 'active' },
    { id: 'svc', name: 'svc-backup', title: 'Service account (backups)', ou: '/Service', role: 'User', tsv: 'off', key: false, last: 'Today, 02:00', status: 'active' },
  ],

  groups: [
    ['all@', 'Everyone', 48, 'Domain members'],
    ['finance@', 'Finance team', 6, 'Members of the group'],
    ['it-admins@', 'IT admins', 3, 'Managers only'],
    ['sales@', 'Sales team', 14, 'Members of the group'],
    ['support@', 'Customer support inbox', 5, 'Anyone on the internet can post'],
  ],

  /* ------------------------------------------------------------- alerts */
  alerts: [
    { id: 'A1', type: 'Suspicious login', sev: 'High', status: 'Not started', time: 'Today, 03:41', user: 'maya', source: 'Google identity',
      summary: 'Maya Patel signed in from an IP and location never seen for this user.',
      detail: [['Login time', 'Today, 03:41 (her usual hours are 08:00–19:00)'], ['IP address', '203.0.113.77'], ['Location', 'Bucharest, Romania (she is based in Dublin)'], ['Login type', 'Password + SMS code (2SV)'], ['Device', 'New Windows device, unrecognised browser']],
      lab: 'compromise' },
    { id: 'A2', type: 'User reported phishing', sev: 'Medium', status: 'Not started', time: 'Today, 09:20', user: 'nina', source: 'Gmail',
      summary: '3 users reported "Invoice overdue - action required" as phishing. 9 copies were delivered.',
      detail: [['Subject', 'Invoice overdue - action required'], ['Sender', 'billing@halcyon-payments.example (look-alike domain)'], ['Recipients', '9 users, 3 reported'], ['Link', 'Points to a fake sign-in page on login-halcyon.example']],
      lab: 'phish' },
    { id: 'A3', type: 'Leaked password', sev: 'High', status: 'Not started', time: 'Yesterday, 22:05', user: 'tom', source: 'Google identity',
      summary: 'Credentials for tom@halcyon.example were found in a public data dump.',
      detail: [['User', 'Tom Walsh (Sales Intern, last active 41 days ago)'], ['2-Step Verification', 'Not enrolled'], ['Recommended', 'Reset the password, require 2SV, consider suspending: the account looks dormant']] },
    { id: 'A4', type: 'Device compromised', sev: 'Medium', status: 'Not started', time: 'Yesterday, 14:30', user: 'sam', source: 'Device management',
      summary: 'Sam Ortega\'s Android phone reported a rooted (compromised) state.',
      detail: [['Device', 'Pixel 8, Android'], ['Signal', 'Device integrity check failed: rooted'], ['Access', 'Still syncing Gmail and Drive']] },
    { id: 'A5', type: 'New OAuth app with risky scopes', sev: 'Low', status: 'Not started', time: 'Today, 09:02', user: 'alex', source: 'Activity rule',
      summary: 'Alex Kim granted "PDF Converter Pro" full access to Gmail and Drive.',
      detail: [['App', 'PDF Converter Pro (unverified publisher)'], ['Scopes', 'https://mail.google.com/ (read, send, delete all mail) and full Drive access'], ['Users granted', '1 so far']],
      lab: 'oauth' },
  ],

  /* ------------------------------------------------- investigation logs */
  logs: {
    login: [
      { time: 'Today, 09:15', actor: 'jordan', event: 'Login success', ip: '198.51.100.20', geo: 'Dublin, IE', type: 'Security key' },
      { time: 'Today, 09:02', actor: 'alex', event: 'Login success', ip: '198.51.100.31', geo: 'Dublin, IE', type: 'Password + 2SV' },
      { time: 'Today, 08:47', actor: 'nina', event: 'Login success', ip: '198.51.100.44', geo: 'Dublin, IE', type: 'Password + 2SV' },
      { time: 'Today, 08:12', actor: 'priya', event: 'Login success', ip: '198.51.100.10', geo: 'Dublin, IE', type: 'Security key' },
      { time: 'Today, 03:41', actor: 'maya', event: 'Suspicious login', ip: '203.0.113.77', geo: 'Bucharest, RO', type: 'Password + SMS' },
      { time: 'Today, 03:39', actor: 'maya', event: 'Login challenge passed', ip: '203.0.113.77', geo: 'Bucharest, RO', type: 'SMS code' },
      { time: 'Today, 03:36', actor: 'maya', event: 'Login failure', ip: '203.0.113.77', geo: 'Bucharest, RO', type: 'Password' },
      { time: 'Today, 03:35', actor: 'maya', event: 'Login failure', ip: '203.0.113.77', geo: 'Bucharest, RO', type: 'Password' },
      { time: 'Today, 02:00', actor: 'svc', event: 'Login success', ip: '192.0.2.50', geo: 'Cloud (us-east)', type: 'Password only' },
      { time: 'Yesterday, 18:04', actor: 'maya', event: 'Login success', ip: '198.51.100.22', geo: 'Dublin, IE', type: 'Password + SMS' },
      { time: 'Yesterday, 17:30', actor: 'sam', event: 'Login success', ip: '198.51.100.38', geo: 'Dublin, IE', type: 'Password only' },
    ],
    gmail: [
      { id: 'm1', time: 'Today, 09:01', from: 'billing@halcyon-payments.example', to: 'nina', subject: 'Invoice overdue - action required', verdict: 'Delivered', reported: true },
      { id: 'm2', time: 'Today, 09:01', from: 'billing@halcyon-payments.example', to: 'maya', subject: 'Invoice overdue - action required', verdict: 'Delivered', reported: false },
      { id: 'm3', time: 'Today, 09:01', from: 'billing@halcyon-payments.example', to: 'alex', subject: 'Invoice overdue - action required', verdict: 'Delivered', reported: true },
      { id: 'm4', time: 'Today, 09:01', from: 'billing@halcyon-payments.example', to: 'sam', subject: 'Invoice overdue - action required', verdict: 'Delivered', reported: false },
      { id: 'm5', time: 'Today, 09:01', from: 'billing@halcyon-payments.example', to: 'olivia', subject: 'Invoice overdue - action required', verdict: 'Delivered', reported: true },
      { id: 'm6', time: 'Today, 09:01', from: 'billing@halcyon-payments.example', to: 'tom', subject: 'Invoice overdue - action required', verdict: 'Delivered', reported: false },
      { id: 'm7', time: 'Today, 09:01', from: 'billing@halcyon-payments.example', to: 'chen', subject: 'Invoice overdue - action required', verdict: 'Delivered', reported: false },
      { id: 'm8', time: 'Today, 09:01', from: 'billing@halcyon-payments.example', to: 'jordan', subject: 'Invoice overdue - action required', verdict: 'Delivered', reported: false },
      { id: 'm9', time: 'Today, 09:01', from: 'billing@halcyon-payments.example', to: 'ben', subject: 'Invoice overdue - action required', verdict: 'Delivered', reported: false },
      { id: 'm10', time: 'Today, 08:30', from: 'newsletter@vendor.example', to: 'alex', subject: 'Your December product update', verdict: 'Delivered', reported: false },
      { id: 'm11', time: 'Today, 07:55', from: 'ceo-office@halcyon.example.co', to: 'nina', subject: 'Urgent wire transfer today', verdict: 'Spam', reported: false },
    ],
    drive: [
      { id: 'd1', time: 'Today, 08:50', actor: 'maya', doc: 'FY27 Budget - CONFIDENTIAL.xlsx', event: 'Change visibility', visibility: 'Public on the web' },
      { id: 'd2', time: 'Yesterday, 11:20', actor: 'sam', doc: 'Campaign assets.zip', event: 'Change visibility', visibility: 'Anyone with the link' },
      { id: 'd3', time: '3 days ago', actor: 'olivia', doc: 'Salary bands 2027.xlsx', event: 'Share externally', visibility: 'Shared with recruiter@agency.example' },
      { id: 'd4', time: 'Today, 09:10', actor: 'jordan', doc: 'Architecture notes', event: 'Edit', visibility: 'Internal' },
    ],
    oauth: [
      { id: 'o1', time: 'Today, 09:02', actor: 'alex', app: 'PDF Converter Pro', event: 'Authorize', scopes: 'Gmail (full), Drive (full)' },
      { id: 'o2', time: '12 days ago', actor: 'jordan', app: 'GitHub', event: 'Authorize', scopes: 'Profile, email' },
      { id: 'o3', time: '30 days ago', actor: 'sam', app: 'Canva', event: 'Authorize', scopes: 'Drive (files it creates)' },
    ],
    admin: [
      { time: 'Today, 03:52', actor: 'maya', event: 'Gmail setting changed', detail: 'Automatic forwarding to maya.p.invoices@mailbox.example turned on' },
      { time: 'Yesterday, 16:10', actor: 'priya', event: 'Admin role assigned', detail: 'Help Desk Admin → Wei Chen' },
      { time: '8 days ago', actor: 'priya', event: 'Setting changed', detail: 'Less secure apps: turned off for all users' },
    ],
  },

  /* ---------------------------------------------------- third-party apps */
  apps: [
    { id: 'pdfpro', name: 'PDF Converter Pro', verified: false, users: 1, scopes: ['Gmail: read, compose, send and permanently delete all mail', 'Drive: see, edit, create and delete all files'], access: 'Unconfigured', risk: 'High' },
    { id: 'github', name: 'GitHub', verified: true, users: 9, scopes: ['See your primary email address', 'See your personal info'], access: 'Trusted', risk: 'Low' },
    { id: 'canva', name: 'Canva', verified: true, users: 6, scopes: ['Drive: see, edit and delete only files this app uses'], access: 'Unconfigured', risk: 'Low' },
    { id: 'zoomish', name: 'MeetNow Scheduler', verified: true, users: 14, scopes: ['Calendar: see, edit, share and delete all calendars', 'See your primary email address'], access: 'Limited', risk: 'Medium' },
    { id: 'sigtool', name: 'Email Signature Studio', verified: false, users: 3, scopes: ['Gmail: manage basic mail settings', 'See your personal info'], access: 'Unconfigured', risk: 'Medium' },
  ],

  devices: [
    { name: 'MBP-PRIYA', owner: 'priya', type: 'macOS', mgmt: 'Advanced', status: 'Approved', enc: true, lock: true },
    { name: 'Pixel 8', owner: 'sam', type: 'Android', mgmt: 'Basic', status: 'Compromised (rooted)', enc: true, lock: true },
    { name: 'DESKTOP-7Q2KD', owner: 'maya', type: 'Windows', mgmt: 'Unmanaged', status: 'New, unrecognised', enc: false, lock: false },
    { name: 'iPhone 15', owner: 'maya', type: 'iOS', mgmt: 'Basic', status: 'Approved', enc: true, lock: true },
    { name: 'TP-X1-ALEX', owner: 'alex', type: 'Windows', mgmt: 'Advanced', status: 'Approved', enc: true, lock: true },
    { name: 'Chromebook-HR', owner: 'olivia', type: 'ChromeOS', mgmt: 'Advanced', status: 'Approved', enc: true, lock: true },
  ],

  /* ----------------------------------------------------------- settings */
  settings: {
    tsv: { allow: true, enforce: 'off', enrollDays: 'none', methods: 'any' },
    sharing: { external: 'on', warn: false, publish: true },
    gmail: { spf: 'pass', dkim: 'not started', dmarc: 'p=none', attachments: true, spoofing: false, autoForward: 'allowed' },
    lsa: 'off',
    session: '14 days',
  },
};
