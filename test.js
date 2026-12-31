// jsdom test for Xgo AI Agents v1000.0 — run: NODE_PATH=/tmp/node_modules node test.js
// Loads index.html in jsdom with scripts enabled and checks the hero, demo
// agent (plan / run / fake error / recovery / complete), run history, theme
// toggle, keyboard shortcuts, learn-more search, copy summary, features,
// learn-more, pricing, local-only form, and the no-network guards.
// Exits 0 on all pass.
"use strict";
const fs = require("fs");
const path = require("path");
let JSDOM;
try { ({ JSDOM } = require("jsdom")); }
catch (e) { ({ JSDOM } = require("/tmp/node_modules/jsdom")); }

const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const failures = [];
function check(name, ok) {
  if (ok) { pass++; console.log("PASS  " + name); }
  else { fail++; failures.push(name); console.log("FAIL  " + name); }
}

(async function main() {
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "http://localhost/" });
  const d = dom.window.document;
  const win = dom.window;
  const A = win.XGO_AGENTS;

  // 1. Version + structure
  check("title says v1000.0", /v1000\.0/.test(d.title));
  check("meta version is 1000.0", d.querySelector('meta[name="version"]')?.content === "1000.0");
  check("XGO_AGENTS.version is 1000.0", A && A.version === "1000.0");
  check("hero eyebrow says v1000.0", /v1000\.0/.test(d.querySelector(".eyebrow").textContent));
  check("footer says v1000.0", /v1000\.0/.test(d.querySelector("footer").textContent));
  check("pricing tag says v1000.0", /v1000\.0/.test(d.getElementById("pricing").textContent));
  check("no stale v1.0 version strings", !/v1\.0/.test(html));
  check("hero H1 is Reliable AI Agents", /Reliable AI Agents/.test(d.querySelector("h1").textContent));
  check("hero has Try the live demo button", !!d.querySelector('a[href="#demo"].btn-primary'));
  check("hero has Learn more button", !!d.querySelector('a[href="#learn"].btn-ghost'));
  check("skip link present", !!d.querySelector(".skip"));
  check("main landmark present", !!d.querySelector("main#main"));
  check("5 nav links", d.querySelectorAll("nav.main a").length === 5);
  check("no external http(s) resources", !/<(script|link|img)[^>]+(src|href)=["']https?:\/\//i.test(html));
  check("no fetch/XHR/WebSocket calls in script", !/fetch\s*\(|new XMLHttpRequest|new WebSocket/.test(html));
  check("no inline onclick handlers", !/onclick=/.test(html));
  check("no Temporal branding/text copied", !/temporal/i.test(html.replace(/temporal\.io/g, "")) || !/Temporal Technologies|Workflow as Code|Durable Execution/i.test(html));
  check("no Temporal name anywhere", !/Temporal/.test(html));

  // 2. Demo — initial state
  check("6 demo tasks offered", d.querySelectorAll(".task").length === 6);
  check("XGO_AGENTS lists 6 tasks", A.tasks.length === 6);
  check("new jobs present (brief, facts, followup)", ["brief", "facts", "followup"].every(function (t) { return A.tasks.includes(t); }));
  check("5 steps rendered initially", d.querySelectorAll("#stepList li").length === 5);
  check("status starts idle", A.getState().status === "idle");
  check("progress starts 0%", /0% complete/.test(d.getElementById("progressLabel").textContent));
  check("live log seeded with 2 rows", d.querySelectorAll("#liveLog li").length === 2);
  check("log has role=log", d.getElementById("liveLog").getAttribute("role") === "log");
  check("log has aria-live polite", d.getElementById("liveLog").getAttribute("aria-live") === "polite");
  check("summary hidden at start", d.getElementById("demoSummary").hidden === true);
  check("run button enabled at start", d.getElementById("runBtn").disabled === false);
  check("hero stats mention 6 jobs", /6 jobs/.test(d.querySelector(".hero-stats").textContent));

  // 3. Demo — task switching
  d.querySelector('[data-task="inbox"]').click();
  check("switching task updates state", A.getState().task === "inbox");
  check("inbox steps still 5", d.querySelectorAll("#stepList li").length === 5);
  d.querySelector('[data-task="brief"]').click();
  check("switching to new brief job", A.getState().task === "brief");
  check("brief steps still 5", d.querySelectorAll("#stepList li").length === 5);
  d.querySelector('[data-task="summary"]').click();
  check("switching back to summary", A.getState().task === "summary");

  // 4. Demo — full simulated run (fast mode, no timers to wait on)
  const ran = await A.runDemo({ fast: true });
  check("runDemo resolves true", ran === true);
  check("status is done after run", A.getState().status === "done");
  check("all 5 steps done", A.getState().done === 5);
  check("progress says 100%", /100% complete/.test(d.getElementById("progressLabel").textContent));
  check("progress bar is 100%", d.getElementById("progressBar").style.width === "100%");
  check("all 5 step rows marked done", d.querySelectorAll("#stepList li.done").length === 5);
  const logText = d.getElementById("liveLog").textContent;
  check("log shows a plan was written", /Plan written — 5 steps/.test(logText));
  check("log shows each step running", /Step 1:/.test(logText) && /Step 5:/.test(logText));
  check("log shows the simulated failure", /failed: simulated timeout/.test(logText));
  check("log shows retry of only that step", /retrying step 3 only/.test(logText));
  check("log shows the retry worked", /Retry worked/.test(logText));
  check("log shows run complete", /Run complete/.test(logText));
  check("summary shown after run", d.getElementById("demoSummary").hidden === false);
  check("summary mentions retry, not restart", /retried safely; nothing was restarted/.test(d.getElementById("summaryText").textContent));
  check("status pill says done", /Done/.test(d.getElementById("statusPill").textContent));
  check("focus moves to summary heading on completion", d.activeElement === d.getElementById("summaryHeading"));

  // 5. Copy run summary
  const copied = A.copySummary();
  check("copySummary returns the run summary text", /Weekly summary drafted/.test(copied) && /retried safely/.test(copied));
  check("copy summary button present", !!d.getElementById("copySummaryBtn"));

  // 6. Run history (localStorage)
  check("history saved after run", A.getHistory().length === 1);
  check("history entry names the job", A.getHistory()[0].title === "Draft a weekly summary");
  check("history entry records recovery", A.getHistory()[0].recovered === true);
  check("history list renders 1 row", d.querySelectorAll("#historyList li").length === 1);
  check("history row shows steps + recovery", /5 steps/.test(d.getElementById("historyList").textContent) && /recovered/.test(d.getElementById("historyList").textContent));
  check("history empty note hidden once runs exist", d.getElementById("historyEmpty").hidden === true);

  // 7. Demo — reset
  d.getElementById("resetBtn").click();
  check("reset returns to idle", A.getState().status === "idle");
  check("reset clears done steps", A.getState().done === 0);
  check("reset hides summary", d.getElementById("demoSummary").hidden === true);
  check("reset re-enables run button", d.getElementById("runBtn").disabled === false);
  check("reset keeps run history", A.getHistory().length === 1);

  // 8. Demo — second task also recovers (route run), history grows
  d.querySelector('[data-task="route"]').click();
  await A.runDemo({ fast: true });
  check("route run also completes", A.getState().status === "done" && A.getState().done === 5);
  check("route run also logged a recovery", /Retry worked/.test(d.getElementById("liveLog").textContent));
  check("history now has 2 runs, newest first", A.getHistory().length === 2 && A.getHistory()[0].title === "Plan a demo delivery route");
  check("history list renders 2 rows", d.querySelectorAll("#historyList li").length === 2);

  // 9. Demo — new job run (facts) also recovers
  d.querySelector('[data-task="facts"]').click();
  await A.runDemo({ fast: true });
  check("facts run also completes with recovery", A.getState().status === "done" && /Retry worked/.test(d.getElementById("liveLog").textContent));
  check("history now has 3 runs", A.getHistory().length === 3);

  // 10. Clear history
  A.clearHistory();
  check("clearHistory empties stored history", A.getHistory().length === 0);
  check("clearHistory empties rendered list", d.querySelectorAll("#historyList li").length === 0);
  check("history empty note returns after clear", d.getElementById("historyEmpty").hidden === false);

  // 11. Theme toggle
  check("theme defaults to dark", A.getTheme() === "dark");
  A.setTheme("light");
  check("setTheme light applies data-theme", d.documentElement.getAttribute("data-theme") === "light");
  check("light theme saved in localStorage", win.localStorage.getItem("xgo-agents-theme") === "light");
  check("theme button label flips to Dark theme", d.getElementById("themeBtn").textContent === "Dark theme");
  A.setTheme("dark");
  check("setTheme dark restores dark", d.documentElement.getAttribute("data-theme") === "dark");
  check("light theme CSS variables present", /html\[data-theme="light"\]/.test(html));
  check("theme toggle button present in header", !!d.getElementById("themeBtn"));

  // 12. Keyboard shortcuts
  d.querySelector('[data-task="summary"]').click();
  d.body.dispatchEvent(new win.KeyboardEvent("keydown", { key: "4", bubbles: true }));
  check("keyboard 4 selects brief job", A.getState().task === "brief");
  d.body.dispatchEvent(new win.KeyboardEvent("keydown", { key: "1", bubbles: true }));
  check("keyboard 1 selects summary job", A.getState().task === "summary");
  check("shortcuts note lists R, 1-6, C", /R/.test(d.querySelector(".shortcuts").textContent) && /1/.test(d.querySelector(".shortcuts").textContent) && /C/.test(d.querySelector(".shortcuts").textContent));

  // 13. Learn-more search (debounced filter, tested via exposed filterLearn)
  check("learn-more has 7 details items", d.querySelectorAll("#learn details").length === 7);
  check("learn search input present", !!d.getElementById("learnSearch"));
  check("filterLearn keyboard shows 1 answer", A.filterLearn("keyboard") === 1);
  check("filterLearn hides non-matching answers", d.querySelectorAll("#learn details:not([hidden])").length === 1);
  check("filterLearn nonsense shows no-match note", A.filterLearn("zzzzqqq") === 0 && d.getElementById("learnNoMatch").hidden === false);
  check("filterLearn empty restores all 7", A.filterLearn("") === 7 && d.querySelectorAll("#learn details:not([hidden])").length === 7);

  // 14. Mobile menu
  d.getElementById("menuBtn").click();
  check("menu button opens nav", d.getElementById("mainNav").classList.contains("open"));
  check("menu button aria-expanded true when open", d.getElementById("menuBtn").getAttribute("aria-expanded") === "true");
  d.querySelector("#mainNav a").click();
  check("nav link closes menu", !d.getElementById("mainNav").classList.contains("open"));

  // 15. Performance / pause guards (static code checks)
  check("timers pause on visibilitychange", /visibilitychange/.test(html) && /document\.hidden/.test(html));
  check("DOM lookups cached in variables", /var pill = \$\("statusPill"\)/.test(html) && /taskBtns = els\("\.task"\)/.test(html));
  check("learn search is debounced", /setTimeout\(function \(\) \{ filterLearn/.test(html) && /150/.test(html));

  // 16. Content sections
  check("platform section has 6 how-it-works cards", d.querySelectorAll("#platform .card").length === 6);
  check("features section has 6 cards", d.querySelectorAll("#features .card").length === 6);
  check("learn-more states demo-only truth", /demo is simulated/.test(d.getElementById("learn").textContent));
  check("learn-more has shortcuts answer", /keyboard shortcuts/i.test(d.getElementById("learn").textContent));
  check("learn-more has durable-memory answer", /remember where it left off/i.test(d.getElementById("learn").textContent));
  check("honest limits block present", /Honest limits/.test(d.getElementById("learn").textContent));
  check("pricing shows A$20/month", /A\$20\/month/.test(d.getElementById("pricing").textContent));
  check("pricing lists six jobs + history + shortcuts", /Six demo jobs/.test(d.getElementById("pricing").textContent));
  check("pricing says no payment taken here", /No payment is taken on this page/.test(d.getElementById("pricing").textContent));
  check("footer states demo only + no backend", /no real backend/.test(d.querySelector("footer").textContent));

  // 17. Form — local only
  const form = d.getElementById("demoForm");
  check("form has name + email fields", !!d.getElementById("fName") && !!d.getElementById("fEmail"));
  d.getElementById("fName").value = "";
  d.getElementById("fEmail").value = "not-an-email";
  form.dispatchEvent(new win.Event("submit", { cancelable: true }));
  check("invalid submit shows local error, no confirmation", !d.getElementById("formError").hidden && d.getElementById("formConfirm").hidden === true);
  d.getElementById("fName").value = "Joel Garland";
  d.getElementById("fEmail").value = "joel@example.com";
  form.dispatchEvent(new win.Event("submit", { cancelable: true }));
  check("valid submit shows local confirmation", d.getElementById("formConfirm").hidden === false);
  check("confirmation names the person, says nothing sent", /Joel Garland/.test(d.getElementById("confirmText").textContent) && /Nothing was sent/.test(d.getElementById("confirmText").textContent));
  check("form says in-app only", /sends nothing anywhere/.test(d.getElementById("request").textContent));

  // 18. Layout / responsive guards (static CSS checks — jsdom has no layout engine)
  check("viewport meta present", !!d.querySelector('meta[name="viewport"]'));
  check("box-sizing border-box set", /box-sizing:\s*border-box/.test(html));
  check("overflow-x hidden on body", /overflow-x:\s*hidden/.test(html));
  check("620px breakpoint present (phone layout)", /@media \(max-width:\s*620px\)/.test(html));
  check("820px breakpoint present (tablet layout)", /@media \(max-width:\s*820px\)/.test(html));
  check("phone breakpoint stacks grids to 1 column", /620px[\s\S]*?\.grid-3,\s*\.grid-2\s*\{\s*grid-template-columns:\s*1fr/.test(html));
  check("phone breakpoint stacks hero buttons full width", /\.hero-actions \.btn\s*\{\s*flex:\s*1 1 100%/.test(html));
  check("phone breakpoint hides nav until menu opens", /620px[\s\S]*?nav\.main\s*\{\s*display:\s*none/.test(html));
  check("dark theme background is dark", /--bg:#0b0f14/.test(html));
  check("reduced-motion respected", /prefers-reduced-motion/.test(html));
  check("reduced-motion kills transitions too", /prefers-reduced-motion[\s\S]*?transition:\s*none/.test(html));
  check("focus-visible style present", /:focus-visible/.test(html));


  // New specifications v1000.0 (28 Dec 2026): icon rail, banner, README
  check("spec: left icon rail present with labelled buttons",
    d.querySelectorAll("#xgo-rail .xgo-rail-btn").length >= 8 &&
    Array.from(d.querySelectorAll("#xgo-rail .xgo-rail-btn")).every(b => b.getAttribute("aria-label")));
  d.querySelector('#xgo-rail [data-rail-scroll="demo"]').click();
  check("spec: rail Demo button marks aria-current",
    d.querySelector('#xgo-rail [data-rail-scroll="demo"]').getAttribute("aria-current") === "page");
  d.querySelector('#xgo-rail [data-rail-scroll="xgo-spec"]').click();
  check("spec: rail Limits button moves aria-current",
    d.querySelector('#xgo-rail [data-rail-scroll="xgo-spec"]').getAttribute("aria-current") === "page" &&
    !d.querySelector('#xgo-rail [data-rail-scroll="demo"]').hasAttribute("aria-current"));
  check("spec: every rail scroll target exists",
    Array.from(d.querySelectorAll("#xgo-rail .xgo-rail-btn")).every(b =>
      !!d.getElementById(b.getAttribute("data-rail-scroll"))));
  check("spec: v1000.0 banner states honest limits + local/offline privacy",
    /v1000\.0/.test(d.getElementById("xgo-spec").textContent) &&
    /no real network viewing/i.test(d.getElementById("xgo-spec").textContent) &&
    /no facial recognition/i.test(d.getElementById("xgo-spec").textContent) &&
    /offline-first/i.test(d.getElementById("xgo-spec").textContent));
  check("spec: rail CSS fixed left + scrolling + no-overflow phone guard",
    /\.xgo-rail\{position:fixed;left:0/.test(html) && /overflow-y:auto/.test(html) &&
    /body\{padding-left:56px\}/.test(html) && /@media \(max-width:480px\)/.test(html));
  check("spec: README new-specifications section with guide/promo + rules", (() => {
    const r = fs.readFileSync(path.join(__dirname, "README.md"), "utf8");
    return /New specifications v1000\.0/.test(r) && /guide\.png/.test(r) && /promo\.mp4/.test(r) &&
      /ask first/i.test(r) && /moelzy merges/i.test(r) && /All Rights Reserved/.test(r);
  })());

  console.log("\n" + pass + " passed, " + fail + " failed");
  if (fail) { console.log("Failures: " + failures.join("; ")); process.exit(1); }
})().catch(function (e) { console.error("TEST HARNESS ERROR", e); process.exit(1); });
