# Trail — Daily Money Tracker

A capstone project for the eHealth Africa 2026 Design Phase Cohort. A static, client-side budget tracker with a marketing landing page and a working dashboard app — built with HTML, CSS, and vanilla JavaScript.

## Live demo
_Add your deployed Vercel link here once deployed._

## Figma design
_Add your Figma file link here._

## Pages
- **`index.html`** — landing page: hero, live stat preview, feature grid, product showcase, call to action
- **`dashboard.html`** — the actual tracker: add entries, view totals, charts, daily checklist, entry log

## Features
- **Wallet balance** — always-current, calculated from all logged income, outcome, and investment entries
- **Income / Outcome / Investment totals** — summarized per selected time range
- **Time-range views** — Daily, Weekly, Monthly, Yearly toggle that filters all charts and totals
- **Cash flow chart** — line chart of income vs. outcome over time (Chart.js)
- **Category breakdown** — doughnut chart showing where outcome is concentrated
- **Smart recommendations** — plain-language nudges when outcome crosses a threshold relative to income
- **Daily money checklist** — five daily habits with a running streak counter
- **Entry log** — add and delete individual transactions, with client-side validation

## Tech stack
- HTML5, CSS3 (no framework)
- Vanilla JavaScript (no framework)
- [Chart.js](https://www.chartjs.org/) via CDN for charts
- Browser `localStorage` for persistence (no backend/database — this is a static prototype)
- Fonts: Space Grotesk, Inter, IBM Plex Mono (Google Fonts)

## Project structure
```
trail/
├── index.html          (landing page)
├── dashboard.html       (the app)
├── css/
│   └── style.css
├── js/
│   ├── landing.js       (hero stat counter animation)
│   └── script.js        (dashboard logic)
└── README.md
```

## Running locally
No build step required. Open `index.html` directly in a browser, or serve it with any static server:
```bash
npx serve .
```

## Deployment
Deployed as a static site on Vercel:
1. Push this repo to GitHub
2. Import the repo at vercel.com → Add New Project
3. Framework preset: **Other** (static site) — Vercel auto-detects `index.html`
4. Deploy

## Notes
This is a static prototype built for a UI/UX capstone assessment. It does not include real authentication, a real database, or real investment tracking — all dashboard data lives in the browser's `localStorage` and is specific to one device/browser. The "Sign in" and "Get started" buttons link straight into the dashboard for demo purposes.
