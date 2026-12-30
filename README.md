# Xgo AI Agents — v1000.0

An original Xgo AI agent platform page, inspired in layout only by the temporal.io style (dark theme, big hero, demo button, learn-more section). **No branding, logo, name, text, wording or images were copied from Temporal or any other vendor** — all copy, design and art here are Xgo's own. There are zero mentions of Temporal anywhere in the page.

- **Version:** v1000.0
- **Format:** Single-file HTML (`index.html`, ~53 KB) — open it in any modern browser, phone or desktop. No build step, no server, no dependencies, no external requests.
- **Suggested price:** A$20/month
- **Tests:** `test.js` in this folder — run with `NODE_PATH=/tmp/node_modules node test.js`

> **Version numbers are labels.** v1000.0 does not mean a thousand releases happened — it is the label for the final milestone in the changelog below. Each milestone grouped real improvements; there were no empty version bumps.

## What it is

- **Hero — "Reliable AI Agents"** — in Xgo's own words: agents that plan the work, run it step by step, remember exactly where they left off, and pick themselves back up when something goes wrong. Big "Try the live demo" and "Learn more" buttons, plus demo figures (6 jobs, 1 hiccup, 0 sent).
- **Live demo — a working simulated agent** — pick one of 6 demo jobs (draft a weekly summary, tidy a demo inbox, plan a demo delivery route, prepare a demo meeting brief, gather demo facts for a report, draft a demo follow-up email), press **Run the agent**, and watch it:
  1. Write a visible plan (5 steps) before it starts
  2. Run each step in order, with a progress bar and a step checklist
  3. Hit **one simulated hiccup on purpose** (step 3 fails with a simulated timeout)
  4. **Recover, not restart** — it pauses, retries only that step, and carries on
  5. Finish with a short summary and a complete live log (every entry timestamped, `role="log"`, `aria-live="polite"`), with focus moved to the summary heading
  - A **Reset demo** button restores the idle state. A **Copy run summary** button copies the finished run's summary (clipboard where available). The demo exposes `window.XGO_AGENTS` (`version`, `tasks`, `getState()`, `setTask()`, `runDemo({fast})`, `resetDemo()`, `getHistory()`, `clearHistory()`, `copySummary()`, `getTheme()`, `setTheme()`, `filterLearn()`) for testing.
  - **Keyboard shortcuts:** `R` runs the agent, `1`–`6` picks a job, `C` copies the run summary (ignored while typing in a field).
- **Recent runs** — finished runs are saved in the browser's localStorage (newest first, up to 10 kept) and listed under the demo with job, time, step count and recovery note; a **Clear history** button wipes them. Nothing leaves the browser.
- **How a reliable agent works** — 6 cards: plan first, run step by step, remember where it left off, retry safely, ask a human when it matters, show its work.
- **Features** — 6 cards: durable runs, readable step plans, bounded logged retries, human checkpoints, clear logs, works beside your tools.
- **Learn more** — 7 expandable answers (what a durable agent is, which jobs suit it, what an agent should never do alone, how the agent remembers where it left off, can more than one job run at a time, what keyboard shortcuts exist, is this page a real platform?) with a **debounced search box** that filters the answers, plus an **Honest limits** block.
- **Pricing** — one simple price, A$20/month suggested, subscription; "No payment is taken on this page."
- **Request a demo form** — name, email, team/company (optional), message (optional). **Sends nothing anywhere**: submitting shows a local confirmation on the page only, with a local validity check first. No data leaves the page, nothing is stored.

## Changelog — grouped by milestone

- **v10 — more demo jobs.** Three new jobs added (meeting brief, gather facts for a report, follow-up email), bringing the total to 6. Each has its own 5-step plan, its own step-3 simulated hiccup and its own recovery and completion summary. Hero figures updated from "5 steps" to "6 jobs".
- **v20–v50 — history, theme, accessibility.** Agent run history: finished runs saved in localStorage, loaded on page open, listed newest-first under the demo, with a Clear history button. Dark/light theme toggle in the header, choice saved in localStorage (dark stays the default). Accessibility: live log now `aria-live="polite"`, focus moves to the run summary when a run completes, `:focus-visible` styling, skip link and `<main>` landmark kept, reduced-motion now also disables transitions.
- **v100 — learn-more, pricing and demo polish.** Learn-more grown from 4 to 7 expandable answers (durability memory, parallel jobs, keyboard shortcuts) with a debounced search box and a no-matches note. Pricing card lists the new capabilities. Keyboard shortcuts added (`R` run, `1`–`6` pick a job, `C` copy summary). Copy run summary button added to the finished-run box.
- **v200–v500 — performance and polish.** DOM lookups cached once and reused; learn-more search debounced at 150 ms; demo timers pause while the tab is hidden (`visibilitychange`) and resume with the remaining time when it comes back. Alignment audit across all sections: sticky header, nav, hero stats, demo shell, history panel and footer all re-checked at 375px and desktop widths; mobile menu added (Menu button toggles the nav at ≤620px, closes when a link is tapped) and header buttons re-balanced so nothing overlaps.
- **v1000 — final polish.** Version bumped to v1000.0 everywhere (title, meta tag, hero eyebrow, pricing tag, footer, script, README). README changelog written, grouped by milestone, stating plainly that version numbers are labels. Full test suite re-run green.

## Honest limits (stated in the app)

- Demo only. No real backend, no real API calls, no accounts, no data sent anywhere — the page contains no `fetch(`, `XMLHttpRequest` or `WebSocket` calls and loads no external resources.
- The demo agent, its jobs, its error and its results are all simulated in this page with made-up data.
- Not a hosted service, not a guarantee of uptime or accuracy, and not a promise that a real agent would behave the same way. A real deployment would need a real backend, real tool connections, and human checkpoints for anything that matters.
- Run history and theme choice are stored only in the visitor's own browser (localStorage). The request-a-demo form stores nothing at all.

## Layout

- Dark theme by default (`#0b0f14` background) with a light theme available from the header toggle; sticky header with Xgo mark, Menu button on phones, nav and Request-a-demo button.
- Alignment checked for phone (375px) and desktop: `box-sizing: border-box`, `overflow-x: hidden`, grids stack to 1 column and buttons go full-width at the 620px breakpoint, 2-column demo body stacks at 820px, `prefers-reduced-motion` respected, skip link and `<main>` landmark included.

## Testing

- `node --check` on the extracted inline script: passes (19,504 bytes of script).
- jsdom load test (`test.js`, run with `NODE_PATH=/tmp/node_modules node test.js`): **122 checks, 122 passed** — covers version v1000.0 everywhere (and no stale v1.0 strings), hero copy and both buttons, nav, no external resources, no network calls, no inline handlers, no Temporal mentions, the demo's initial state, task switching (including the 3 new jobs), a full simulated run (plan logged, all 5 steps done, simulated failure, retry of only that step, recovery, 100% progress, summary shown, focus moved to the summary), copy run summary, run history (saved after a run, newest-first, kept across reset, cleared on demand), a second and third task run that also recover, theme toggle (dark default, light saved to localStorage, label flips), keyboard shortcuts (digits select jobs), learn-more search (filter to 1 answer, no-match note, restore all 7), mobile menu open/close, visibility-pause and DOM-caching and debounce code guards, all content sections (6 how-it-works cards, 6 feature cards, 7 learn-more items, A$20/month pricing), the local-only form (invalid submit shows a local error, valid submit shows a local confirmation naming the person and saying nothing was sent), and the responsive/dark-theme/light-theme CSS guards. The suite grew from 69 checks at v1.0 to 122 at v1000.0.

## How to run

Open `index.html` in a browser. Everything runs locally.

## Status

Built 13 Dec 2026, upgraded to v1000.0 the same day. Status (30 Dec 2026): part of the Xgo catalogue on GitHub (ask-first, permission-only; only moelzy merges). Subscription-only via Xgo Premium A$20/month at the official Stripe checkout in this package — no one-off sale. Local upgrades batch for moelzy's approval before pushing.

---
© 2026 Joel Garland / Xgo — All rights reserved. Do not copy, redistribute or use commercially without permission.

## Contribute

Want to help add to this project? See [CONTRIBUTING.md](CONTRIBUTING.md). Contributions are welcome via pull request and are licensed to Joel Garland / Xgo — see CONTRIBUTING.md for details.

## New specifications v1000.0

Local upgrade to the Xgo new specifications (28 Dec 2026). This package stays separate and single-purpose. Not published/pushed in this run.

### How to use (steps)
1. Open `index.html` in a browser — no install, no account.
2. Use the new left-hand scrolling icon rail (Home, Demo, Platform, Features, Learn, Pricing, Request, Limits) to jump to each section; every rail button works.
3. Pick a demo job and run the simulated agent to watch it plan, stumble, recover and finish.
4. Read the Limits banner under the header before relying on anything you see.
5. Run the tests: `NODE_PATH=/tmp/node_modules node test.js` (jsdom required) — 129/129 checks passing locally on 28 Dec 2026, including the new icon-rail/banner/README spec checks.

### Honest limits
Demo only: the agent run is simulated in this page with demo data. No real backend, no real API calls, no real network viewing, monitoring or blocking, and no facial recognition.

### Local / offline privacy
Runs entirely in your browser, offline-first, with no network calls from this page. Run history and form entries stay on your device; nothing is sent anywhere. Phone-first layout with no horizontal overflow at 390px wide.

- **Licence / permission rules:** All Rights Reserved © Joel Garland / Xgo. Ask first / open an issue before coding, pull request only, at least 1 approval, and moelzy merges. Nobody codes on this project without asking first.
- **Guide / promo:** step-by-step guide picture `guide.png` and promo video `promo.mp4` are referenced here for the GitHub package where they exist; they are not in this local folder in this run, and nothing was published or pushed in this local upgrade.

## 👑 Subscribe — A$20/month (Stripe or PayPal, subscription only)

- **Subscribe with Stripe — A$20/month:** live now — [subscribe safely on Stripe](https://buy.stripe.com/7sY14nbvdgUp8IebJM33W00) (pay only on Stripe checkout).
- **Subscribe with PayPal — A$20/month:** checkout being set up by the owner (not live yet, no payment taken here).
- Subscription only — no one-off purchase. Software package + app included; cancel any time with Stripe (or PayPal once live).
- Pay only on Stripe or PayPal checkout — never by bank transfer, gift card or code. No card details are entered in this app.
- PayPal subscription checkout is still being set up by the owner; the Stripe link above is the live checkout. Owner bank/tax setup stays inside Stripe/PayPal only — never in chat or this repo.

## Add to your phone Home Screen

Open this package's `index.html` in your phone browser, then use **Add to Home Screen** (iPhone Safari: Share button; Android Chrome: browser menu) to keep an Xgo shortcut with the rest of your apps. This is a browser shortcut, not an App Store or Google Play install: it opens the same page, needs the file or hosted page to stay where it is, and does not change the honest demo/starter limits above. It never asks for your password, card details or one-time codes.


## Files (17 top-level entries)

`.editorconfig` · `.gitattributes` · `.github` · `.gitignore` · `404.html` · `BRANCH-PROTECTION.md` · `CHANGELOG.md` · `CODE_OF_CONDUCT.md` · `CODEOWNERS` · `CONTRIBUTING.md` · `index.html` · `LICENSE` · `PRIVACY.md` · `README.md` · `SECURITY.md` · `SUPPORT.md` · `test.js`

The app/demo files are the starting point; the support, privacy, security, licence, changelog and GitHub permission files explain the honest demo/starter limits and how to get help. Ask first / pull request only / only moelzy merges; never send passwords, card details or one-time codes. Where a subscription is shown, pay only through the official Stripe checkout link in this README (PayPal only once the owner confirms it is live).

## Support

See `SUPPORT.md` for how to get help, the honest demo/starter limits, and the permission-only contribution rules (ask first, pull request only, only moelzy merges).

See `PRIVACY.md` for what stays on your device, the external checkout/link rules, and the honest demo/starter limits (ask first, pull request only, only moelzy merges).


## Package picture

Xgo AI Agents uses the Xgo realistic professional v4 picture (deep navy/gold, adult presentation, no cartoon/kid look), embedded as the hero/guide picture in `index.html`. Image: AI-generated realistic picture — not a photograph. Honest limits: An original Xgo AI agent platform page, inspired in layout only by the temporal.io style (dark theme, big….
