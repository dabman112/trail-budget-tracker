# Trail — Daily Money Tracker

A capstone project for the eHealth Africa 2026 Design Phase Cohort. Built with HTML, CSS, and vanilla JavaScript.

## Live demo
(https://trail-budget-tracker.vercel.app/).

## Figma design
_https://www.figma.com/design/6xqoHRvpG3J9djuQiH5yCT/Trail?node-id=1-5&t=vzEMpOhQCFHn9KnK-1

## Features
- **Wallet balance** — always-current, calculated from all logged income, outcome, and investment entries
- **Income / Outcome / Investment totals** — summarized per selected time range
- **Time-range views** — Daily, Weekly, Monthly, Yearly toggle that filters all charts and totals
- **Cash flow chart** — line chart of income vs. outcome over time (Chart.js)
- **Category breakdown** — doughnut chart showing where outcome is concentrated
- **Smart recommendations** — plain-language nudges when outcome crosses a threshold relative to income
- **Daily money checklist** — five daily habits with a running streak counter
- **Entry log** — add and delete individual transactions, with client-side validation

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
