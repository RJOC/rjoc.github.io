# Portfolio OS

A portfolio website styled as a dark Xfce/Kali-like Linux desktop. Plain HTML/CSS/JS, no build step.
Open `index.html` in a browser, or serve the folder with any static host (GitHub Pages, Netlify, `python -m http.server`).

## Make it yours
Almost everything lives in **`js/config.js`**:

| What | Where in config.js |
|---|---|
| Name, role, email, socials | top of `SITE` |
| About page (Markdown) | `SITE.about` |
| Projects (become folders in `~/Projects`) | `SITE.projects` |
| Skills (Task Manager rows) | `SITE.skills` |
| Writeups / blog posts (HTML bodies) | `SITE.writeups` |
| App menu entries + categories | `SITE.apps`, `SITE.categories` |
| Desktop icons | `SITE.desktop` |
| Virtual file system | bottom of the file (`S.fs`) |

## Pages
| Page | App style |
|---|---|
| `index.html` | Desktop (boot + login on first visit per session) |
| `about.html` | Mousepad text editor |
| `files.html?path=~/Projects` | Thunar-style file manager (any path) |
| `skills.html` | Task manager |
| `writeups.html?post=slug` | Web browser |
| `resume.html` | Document viewer; prints / saves a one-page A4 résumé (`SITE.resume` in config.js) |
| `explained.html?topic=waf` | Web browser; "cyber-explained" one-page topic explainers (list in `SITE.explainers`, one file per topic in `js/explainers/`) |
| `architect.html?sample=dmz` | Security Architect: drag-and-drop security architecture builder with a live review and attack simulations (parts, zones and samples in `js/architect-data.js`) |
| `artex.html?page=tasks&task=t-acme-web` | ARTEX design study: a static model of the ARTEX AI-pentest web UI, with guides on how it's set up and configured (fictional data in `js/artex-data.js`) |
| `portal.html#/gws/home` | Lab Portal: Okta-style launcher of six simulated consoles with labs: Workspace, GCP, GitHub, SQL SIEM, macOS endpoints, AI agents/MCP. Core in `js/portal.js`, one `js/lab-*.js` per console |
| `contact.html` | Mail compose (opens the visitor's mail app) |
| `terminal.html?run=cmd` | Terminal (`help` lists commands) |

## Shortcuts
`Ctrl+Alt+T` terminal · `Alt+F1` app menu · `Ctrl+Alt+D` show desktop · `Alt+F4` close window · right-click desktop for options.

Wallpapers are in `img/` (original artwork; swap in your own).
