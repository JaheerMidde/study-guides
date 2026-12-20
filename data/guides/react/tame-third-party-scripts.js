registerGuide("tame-third-party-scripts", {
  id: "tame-third-party-scripts",
  track: "react",
  order: 27,
  level: "Hard",
  title: "Third-party scripts own 60% of main-thread time: tame them without losing the business",
  concepts: ["performance", "browser", "architecture", "governance"],
  goal: "You will be able to **audit, quantify, defer, isolate, and govern third-party scripts** (GTM, chat widgets, heatmaps, A/B testing, pixel trackers) that swallow **60% of main-thread time** — delivering real **INP/LCP wins WITHOUT breaking marketing attribution, support chat, or revenue**!",
  expects: "Staff-flavored Hard performance question! Interviewers test **both engineering AND stakeholder alignment**: you can't just say *'delete GTM!'*. Show **per-vendor attribution (who owns the 60%?)**, **facade / lazy-on-intent loading**, **server-side tagging & Web Workers (Partytown)**, **consent-gating**, and a **business-backed Governance Budget**!",
  ask: [
    "How do you prove **which exact third-party vendor** owns that 60% of main-thread time?",
    "How do you tame a heavy **live-chat widget** (e.g. Intercom/Zendesk) without hurting support?",
    "Compare **`next/script` strategies**, **facade pattern**, **server-side tagging**, and **Partytown (Web Worker)**.",
    "How do you prevent marketing from sneaking 12 new heavy pixels back in via GTM next month?"
  ],
  words: [
    ["Third-party script (3P)", "Any JS loaded from outside your app: GTM, GA4, Meta/TikTok pixels, Intercom/Zendesk chat, Hotjar/FullStory heatmaps, A/B testing SDKs."],
    ["Main-thread blocking", "3P tags parsing, executing, attaching global listeners, and running `MutationObserver`s on the **exact same single thread** as your React UI!"],
    ["Long Animation Frames (LoAF)", "Modern Chrome API naming the exact **external script URL** responsible for slow frames (perfect for vendor accountability!)."],
    ["Facade pattern", "Rendering a **tiny 2 KB fake chat/video button** initially; downloading the **400 KB real Intercom/YouTube SDK** *only* on hover/click!"],
    ["Server-side tagging (sGTM)", "Sending **one tiny event** to your server, which fans out to Meta, TikTok, GA4, etc. server-to-server — removing 80% of client pixels!"],
    ["Partytown (Web Worker)", "Runs supported analytics/pixel scripts off the main thread inside a Web Worker (great for pure beacons; watch compatibility with DOM-heavy widgets!)."],
    ["`next/script` strategies", "`afterInteractive` (normal), **`lazyOnload`** (idle after load — great for chat/surveys!), `worker` (experimental off-thread). Avoid `beforeInteractive`!"],
    ["Render-blocking A/B flicker script", "Anti-flicker snippets (`opacity: 0` for 4 s!) hiding the entire page while waiting for an A/B tool — move experiments to **edge middleware / SSR**!"],
    ["Consent-gated loading", "Don't download or execute marketing/ad scripts at all until the user grants GDPR/CCPA consent (saves CPU *and* legal risk!)."],
    ["Tag audit / ownership sheet", "Table listing every GTM tag: **Vendor · Owner · Business value · KB / ms cost · Consent category · Kill date**!"],
    ["Self-hosting / SRI", "Hosting critical static scripts locally or pinning Subresource Integrity where possible (eliminates extra DNS/TLS + supply-chain risk)."],
    ["Performance governance", "Quarterly tag purge + blocking review for any new script adding > 50 ms TBT or > 50 KB gzip!"]
  ],
  like: [
    "15 outside vendors setting up noisy booths right inside your narrow coffee-shop doorway",
    "One metaphor aligns engineers, PMs, and marketing in 10 seconds!",
    [
      ["Why you can't just lock them outside", "Marketing & Support genuinely need attribution, chat, and experiments to grow the business!"],
      ["Facade pattern (Intercom)", "Put a clean **little doorbell sign** (*'Chat with us'*, 2 KB) at the door — bring the giant support desk out **only when someone actually presses it!**"],
      ["Server-side tagging (sGTM)", "Hand **one clipboard** to the back office, and let *them* email 10 ad partners instead of crowding 10 salespeople into the front doorway!"],
      ["Tag governance", "Every booth needs a **named owner, lease renewal date, and noise limit** — expired booths get cleared out!"]
    ]
  ],
  flow: [
    "**Attribute cost** per vendor (Chrome Perf **3P badge**, **LoAF**, WebPageTest, block-one test)",
    "**Delete dead tags** (old agencies, retired campaigns — zero business pushback!)",
    "**Defer & Facade:** `lazyOnload`, **2 KB chat facade**, move A/B anti-flicker to **Edge/SSR**",
    "**Consolidate off main thread:** **Server-side GTM** (1 beacon -> N vendors) + selective **Partytown**",
    "**Govern:** named owner + TTL + perf budget (no unreviewed GTM drops!)"
  ],
  who: ["per-vendor ms", "kill dead tags", "chat facade", "server-side GTM", "tag governance"],
  read: "Don't delete business tools blindly — **attribute exact ms per vendor**, **remove dead tags**, **facade heavy widgets**, **move pixels server-side (sGTM) + A/B to Edge**, and **govern GTM with owners & budgets**!",
  explain: [
    "Saying *'just delete all third-party scripts!'* fails in real companies because marketing attribution, customer support chat, and experiments pay the bills. The senior move is **evidence + surgical architecture + governance**. First, **measure per-vendor cost** using Chrome Performance's **3rd-party grouping**, **Long Animation Frames (LoAF)**, and **A/B blocking tests** (disable 1 script in DevTools Request Blocking and compare TBT/INP!). Show stakeholders a 1-page cost table: e.g. *'Intercom = 420 ms, Old Facebook agency pixel = 180 ms (nobody uses it!), Anti-flicker A/B = +1.4 s LCP!'*.",
    "Next, apply **4 surgical wins** ranked by ROI & zero business loss: (1) **Delete dead/duplicate tags** (usually 20–30% instantly!); (2) **Replace heavy widgets with Facades** (a 2 KB *'Chat'* button loads Intercom **only on click/hover**, saving 400+ ms for the 97% who never click chat!); (3) **Move pixels to Server-Side Tagging (sGTM)** (send **1** tiny JSON event to your endpoint; server fans out to Meta/TikTok/GA4 — cutting client JS massively and improving ad-blocker resilience!) and **move A/B testing to Edge Middleware / SSR** (killing anti-flicker scripts!); (4) **Defer remaining tags** (`lazyOnload` / consent-gated) and run pure beacons off-thread (Partytown where compatible).",
    "Finally, stop regressions with **tag governance**: every GTM tag needs a **business owner, purpose, expiry date, and main-thread budget** — plus change alerts if TBT/INP jumps after a GTM publish!"
  ],
  steps: [
    [
      "Attribute the exact 60% per vendor (facts, not opinions)",
      "Use **Chrome Performance** (Summary / Bottom-Up → *Group by 3rd party*), **LoAF** script URLs, and **Request Blocking** diffs (before vs after blocking each tag).",
      "Translate ms into **business language**: *'This unused pixel adds +400 ms INP on Checkout (costs real conversion!)'*."
    ],
    [
      "Step 1 (Zero risk): Delete dead & duplicate tags",
      "Audit GTM with Marketing: old agency pixels, retired holiday promos, **duplicate GA4 + UA + double-loaded Meta pixels**. Easy 20–30% win in one afternoon!",
      "Removing something nobody uses has no downside, and it earns trust for the harder steps."
    ],
    [
      "Step 2 (Huge win): Replace heavy widgets with **Facades**",
      "Live chat (Intercom/Zendesk/Drift), YouTube embeds, and Maps often download 300–800 KB and hog the main thread even when **95–98% of visitors never open them**!",
      "Render a lightweight styled button (`2 KB`); dynamically inject the real widget script **on click / hover / intent**."
    ],
    [
      "Step 3: Move A/B testing to **Edge / SSR** & kill anti-flicker",
      "Client-side A/B tools often inject an **anti-flicker script setting `opacity: 0` up to 4 seconds** — catastrophically wrecking LCP!",
      "Assign variants at **CDN Edge Middleware / server render** so the right variant arrives in byte 1 with **0 flicker and 0 blocking JS**."
    ],
    [
      "Step 4: Consolidate pixels with **Server-Side Tagging (sGTM)**",
      "Instead of 10 client pixels running 10 separate SDKs, send **one clean event** to your first-party endpoint (`/collect`), which fans out server-to-server to Meta CAPI, GA4, TikTok, etc.!",
      "Bonus: better user privacy, stronger CSP, and cleaner data control!"
    ],
    [
      "Step 5: Governance so GTM never balloons again",
      "Maintain a **Tag Registry** (Vendor · Owner · ROI · KB/ms · Expiry), restrict GTM publish rights (require perf check for tags > 50 ms / 50 KB), gate non-essential tags behind **consent**, and monitor **LHCI + LoAF RUM alerts**.",
      "Without an owner and an end date, the tags come back within a few months."
    ]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "Facade loading for heavy widgets",
      boxes: {
        boot: ["Initial page load", 0, 1],
        btn: ["Fake Chat button (2 KB)", 1, 1],
        idle: ["User reads / scrolls", 2, 0],
        click: ["User hovers / clicks", 2, 1],
        sdk: ["Real SDK (450 KB)", 3, 1]
      },
      arrows: [["boot", "btn"], ["btn", "idle"], ["btn", "click"], ["click", "sdk"]],
      frames: [
        {
          caption: "On initial load, ship only a tiny styled button (`~2 KB`) instead of booting the full vendor SDK immediately.",
          on: ["boot", "btn"],
          hide: ["idle", "click", "sdk"]
        },
        {
          caption: "Most visitors never open live chat. Their CPU and network stay completely free while they browse and buy.",
          on: ["btn", "idle"],
          hide: ["click", "sdk"]
        },
        {
          caption: "The moment a user hovers or clicks the button (intent signal), start fetching the real widget script.",
          on: ["btn", "click"],
          hide: ["idle", "sdk"]
        },
        {
          caption: "Swap the lightweight facade for the real SDK and replay the click once ready. You kept the feature and saved 448 KB for 95% of visits.",
          on: ["click", "sdk"]
        }
      ]
    },
    gives: "Cuts 60% third-party main-thread drag down to **~10–15%**, improving INP & LCP *while keeping* attribution, support chat, and experimentation intact!",
    not: "**Partytown** is **not** a magic bullet for every script — widgets that heavily read DOM/cookies/sync layout (like chat, session replay, or client A/B editors) often break in a Web Worker!"
  },
  tables: [
    {
      at: 3,
      title: "Playbook by third-party script category",
      head: ["Category", "Typical damage", "Best fix (keeps business value!)"],
      rows: [
        ["**Dead / duplicate tags**", "`15–25%` wasted CPU", "Audit & delete immediately"],
        ["**Support chat / embeds**", "`300–600 KB` + heavy listeners", "**2 KB Facade** (load on click/hover!)"],
        ["**Ad pixels (Meta, TikTok, LinkedIn)**", "Repeated tracking JS + privacy leak", "**Server-side tagging (sGTM / CAPI)**"],
        ["**Client A/B testing**", "Anti-flicker `opacity: 0` kills LCP", "**Edge Middleware / SSR variants**"],
        ["**Heatmaps / session replay**", "Constant `MutationObserver` CPU drag", "**Sample 1–5%** + defer `lazyOnload` + consent gate"]
      ],
      note: "Notice **session replay sampling** — recording 100% of mobile shoppers melts CPUs when **2–5% sampled** gives the exact same UX insights!"
    }
  ],
  more: {
    3: {
      how: "Compare client-side 3P blast radius when moving 8 ad pixels to server-side tagging + chat facade:",
      lang: "js",
      code: "const scripts = [\n  { name: 'Dead pixel', ms: 180, after: 0 },\n  { name: 'Intercom chat', ms: 420, after: 0 }, // facade: loaded only for ~3% who click!\n  { name: '8 ad pixels', ms: 380, after: 20 },  // 1 first-party sGTM beacon!\n  { name: 'Session replay', ms: 220, after: 15 } // sampled 5% + lazyOnload\n];\nconst before = scripts.reduce((a, b) => a + b.ms, 0);\nconst after = scripts.reduce((a, b) => a + b.after, 0);\nconsole.log(`Before: ${before}ms | After: ${after}ms (${Math.round((1 - after/before)*100)}% reduction!)`);",
      out: "Before: 1200ms | After: 35ms (97% reduction!)",
      see: "Every business capability stays alive (attribution, chat, replay), while main-thread blocking drops by **97%**!"
    }
  },
  staff: [
    "**Speak business ROI, not purist dogma:** show PMs *'Session replay at 5% sample saves $20k/yr AND cuts Checkout INP by 200 ms!'* — instant executive buy-in.",
    "**Never skip GTM publish governance:** engineering can ship a perfect Lighthouse 98, and a single unreviewed GTM publish on Friday afternoon can drop it to **42**! Require Slack alerts + owners on every GTM container release.",
    "**Use `next/script` `strategy='lazyOnload'` wisely** — waits until `window.load` + idle before injecting low-priority widgets; **almost never** use `beforeInteractive`!",
    "**Don't forget CSP & security:** every 3P script executes with full JS access to your page (cookies, checkout inputs, DOM!) — fewer client scripts = **dramatically smaller supply-chain / Magecart attack surface**!"
  ],
  deeper: {
    titles: [
      "Server-side tagging (sGTM + Meta CAPI) architecture",
      "Facade pattern for Intercom, Zendesk, YouTube & Maps",
      "Why session replay should sample 2–5% (and exclude PII/checkout)",
      "Supply-chain security benefit of trimming client 3P tags"
    ],
    next: ["core-web-vitals-lcp-inp-cls", "inp-5000-filter-optimization", "security-basics"]
  },
  practice: {
    title: "3P script triage in 1 sprint",
    after: 1,
    points: [
      ["Week 1: Measure & prune", "LoAF + 3P attribution sheet; delete dead/duplicate tags immediately."],
      ["Week 2: Facade + defer", "Chat facade, `lazyOnload`, sample session replay 2–5%, consent-gate ads."],
      ["Ongoing: sGTM + budget", "Move pixels server-side, A/B to Edge, enforce owner + TTL in GTM."]
    ]
  },
  senior: {
    layers: {
      title: "Taming 60% 3P main-thread time",
      head: ["Tactic", "Effect", "Business impact"],
      rows: [
        ["Per-vendor LoAF + Blocking diff", "Proves exact culprit ms", "Creates shared truth w/ Marketing"],
        ["Delete dead/dup tags", "Instant 15–25% cut", "Zero loss"],
        ["**Facade pattern** (chat/embeds)", "0 ms for 97% of visits", "Full chat works on click"],
        ["**Edge A/B testing**", "Kills `opacity: 0` anti-flicker", "Better LCP *and* cleaner experiments"],
        ["**Server-side tagging (sGTM)**", "8 pixels → 1 beacon", "Stronger attribution + security!"],
        ["**Sampling + Governance**", "Owner, TTL, budget alert", "Stops GTM re-bloat permanently"]
      ],
      note: "Fewer client 3P scripts also slashes your **Magecart / XSS supply-chain risk** on checkout!"
    },
    groups: [
      [
        "Partytown caveat",
        [
          ["Don't promise Partytown fixes everything", "Great for fire-and-forget beacons; fragile for DOM-heavy widgets (chat, session replay, client A/B)."]
        ]
      ]
    ],
    measure: [
      "**Outcome:** third-party share drops **`60% → < 15%`** of main-thread time; monitor via LoAF RUM + GTM version alerts."
    ],
    code: {
      lang: "js",
      src: "const origMain = 1000, thirdParty = 600;\nconst after3p = 100;\nconsole.log('Before 3P share:', (thirdParty / origMain * 100) + '% | After total:', ((origMain - thirdParty + after3p) / origMain * 100) + '% of original load');",
      see: "`Before 3P share: 60% | After total: 50% of original load` — massive page-wide speedup without hurting revenue!"
    },
    add: "Senior/Staff engineers balance **performance with business needs**: start with **per-vendor LoAF attribution**, prune dead tags, deploy **chat facades**, move **A/B to Edge** and **pixels to sGTM**, **sample session replay**, highlight the **security/privacy bonus**, and institute **GTM governance (owner + TTL + budget)**."
  },
  scenario: {
    title: "60% of main-thread time belongs to scripts your team didn't write",
    text: [
      "Product leadership asks why your landing page feels sluggish on mid-range Android phones. Chrome's Performance panel shows `INP = 420 ms` — and 60% of the scripting time comes from Google Tag Manager loading a live chat widget, two heatmaps, an anti-flicker A/B snippet, and four marketing pixels.",
      "Saying 'delete GTM' is a non-starter because marketing and support rely on those tools. You need evidence per vendor, safe architecture changes, and guardrails so the budget doesn't creep back up next quarter."
    ],
    code: {
      lang: "html",
      src: "<!-- Classic main-thread killers in <head> -->\n<style>.async-hide { opacity: 0 !important; }</style> <!-- hides page for up to 4 s! -->\n<script src=\"https://vendor.example/chat-sdk.js\"></script>   <!-- 450 KB before user ever clicks Chat -->\n<script src=\"https://vendor.example/heatmap-v2.js\"></script> <!-- runs on every scroll & click -->"
    },
    asks: [
      "How do you prove exactly how much blocking time each third-party vendor adds?",
      "What is the facade pattern for chat/video widgets, and why does it cut initial JS by hundreds of KB?",
      "How do you prevent new marketing tags from sneaking back into production unnoticed?"
    ]
  },
  prereqs: ["core-web-vitals-lcp-inp-cls", "vitals", "performance-basics"],
  edge: [
    {
      q: "How do you measure a single vendor's real cost when all tags load inside one GTM container?",
      a: "Use Chrome DevTools' 3rd-party grouping and Long Animation Frames (`PerformanceObserver` for `long-animation-frame` scripts) to attribute blocking time by origin/script URL, then verify with request-blocking A/B runs (block 1 vendor at a time and compare INP/TBT)."
    },
    {
      q: "Why does an A/B testing anti-flicker snippet ruin LCP?",
      a: "It hides `document.documentElement` with `opacity: 0` while fetching experiment config over the network (often timing out at 2–4 seconds). Move experiment assignment to the edge/SSR middleware so variant HTML arrives on byte 1."
    },
    {
      q: "What if a user clicks the facade button before the real SDK finishes downloading?",
      a: "Show a subtle loading spinner inside the facade button, keep focus on it, queue the `open()` command, and auto-open the chat panel as soon as the SDK resolves — so the user never has to click twice."
    },
    {
      q: "When is Server-Side Tagging (sGTM) worth the extra infrastructure cost?",
      a: "When you have 4+ overlapping ad/analytics pixels duplicating the same `purchase`/`page_view` payload in the browser. Send one lean event to your own server endpoint and fan out server-side, cutting browser JS and improving reliability against ad blockers."
    },
    {
      q: "What governance stops GTM from doubling again in three months?",
      a: "Assign a named owner and expiry date per tag, require a performance review (LoAF/INP before vs after) for new tags, and set a CI/RUM alert when total third-party transfer size or blocking time crosses your budget."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["web.dev: Efficiently Load Third-Party JavaScript", "https://web.dev/articles/efficiently-load-third-party-javascript"],
    ["Next.js Docs: Script Optimization (`next/script`)", "https://nextjs.org/docs/app/guides/scripts"],
    ["Chrome for Developers: Long Animation Frames (LoAF) API", "https://developer.chrome.com/docs/web-platform/long-animation-frames"]
  ],
  code: `import { useState } from 'react';
import Script from 'next/script';

// 1. Facade Pattern: 2 KB fake button initially -> loads 400 KB SDK ONLY on intent!
export function SupportChatFacade() {
  const [activated, setActivated] = useState(false);

  if (!activated) {
    return (
      <button
        type="button"
        onClick={() => setActivated(true)}
        onMouseEnter={() => {/* optional preconnect */}}
        style={{ position: 'fixed', bottom: 20, right: 20 }}
      >
        Chat with us
      </button>
    );
  }

  // Real vendor SDK downloads ONLY when the user actually clicks Chat!
  return (
    <Script
      src="https://widget.example-chat.com/sdk.js"
      strategy="lazyOnload"
      onLoad={() => window.SupportChat?.open()}
    />
  );
}

// 2. Single lightweight first-party event beacon (replaces 8 client ad pixels!)
export function trackEvent(name, props) {
  const body = JSON.stringify({ name, props, ts: Date.now() });
  navigator.sendBeacon?.('/api/collect', new Blob([body], { type: 'application/json' }));
  // Server endpoint fans out server-to-server -> Meta CAPI, GA4, TikTok, etc.!
}`,
  walk: [
    "`SupportChatFacade` renders a tiny `2 KB` button on page load — **97% of shoppers who never open chat pay `0 ms` of SDK cost!**",
    "The moment someone clicks **Chat**, Next.js injects the vendor SDK and opens the widget seamlessly via `onLoad`.",
    "`trackEvent()` sends **one tiny `sendBeacon`** to your first-party `/api/collect` endpoint — server-side tagging handles fanning out to Meta/TikTok/GA4 off the user's device!",
    "Keep low-priority non-consent-blocked scripts on `strategy='lazyOnload'`, and avoid `beforeInteractive` almost always."
  ],
  blocks: {
    main: ["jsx", "Chat Facade + single first-party sGTM beacon"],
    intro: "And remember this 5-line diagnostic to spot which exact external script owns slow frames in Chromium:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Pinpoint culprit 3P scripts with LoAF PerformanceObserver",
        src: "new PerformanceObserver((list) => {\n  for (const entry of list.getEntries()) {\n    for (const s of entry.scripts ?? []) {\n      if (s.duration > 30) console.log('Slow 3P:', s.sourceURL, Math.round(s.duration) + 'ms');\n    }\n  }\n}).observe({ type: 'long-animation-frame', buffered: true });",
        notes: [
          "Gives undeniable vendor-level evidence (*'`vendor-xyz.js` blocked the main thread for 184 ms!'*) for stakeholder reviews!"
        ]
      },
      {
        lang: "js",
        title: "measuring per-origin third-party script time (LoAF summary helper)",
        src: "function summarizeScriptTime(frames, firstPartyOrigin) {\n  const byOrigin = {};\n  for (const frame of frames) {\n    for (const script of frame.scripts || []) {\n      let origin = 'inline';\n      try { origin = new URL(script.sourceURL).origin; } catch {}\n      const bucket = origin === firstPartyOrigin ? 'first-party' : origin;\n      byOrigin[bucket] = (byOrigin[bucket] || 0) + script.duration;\n    }\n  }\n  return Object.entries(byOrigin)\n    .sort((a, b) => b[1] - a[1])\n    .map(([origin, ms]) => ({ origin, ms }));\n}\n\nconst sample = [{\n  scripts: [\n    { sourceURL: 'https://shop.com/app.js', duration: 35 },\n    { sourceURL: 'https://chat.vendor.com/sdk.js', duration: 140 },\n    { sourceURL: 'https://heatmap.vendor.com/rec.js', duration: 85 },\n    { sourceURL: 'https://chat.vendor.com/sdk.js', duration: 60 },\n  ]\n}];\nconsole.log(summarizeScriptTime(sample, 'https://shop.com'));",
        out: "[\n  { origin: 'https://chat.vendor.com', ms: 200 },\n  { origin: 'https://heatmap.vendor.com', ms: 85 },\n  { origin: 'first-party', ms: 35 }\n]",
        notes: [
          "Turning vague complaints into a ranked table (`chat.vendor.com: 200 ms`) aligns engineering, marketing and leadership immediately.",
          "In real browsers, read `performance.getEntriesByType('long-animation-frame')` or subscribe with `PerformanceObserver({ type: 'long-animation-frame', buffered: true })`."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "facade", label: "Chat uses 2KB Facade? (1=yes, 0=eager)", min: 0, max: 1, value: 1 },
      { id: "sgtm", label: "Pixels moved to Server-Side? (1=yes, 0=8 client tags)", min: 0, max: 1, value: 1 },
      { id: "sampled", label: "Replay sampled 5% + lazy? (1=yes, 0=100% eager)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const chat = v.facade ? 0 : 420;
      const pixels = v.sgtm ? 20 : 380;
      const replay = v.sampled ? 15 : 220;
      const total = chat + pixels + replay;
      return `3P blocking JS per typical shopper: <b>${total} ms</b><br>
        (${v.facade ? "Chat facade: 0 ms" : "Chat eager: 420 ms"} · ${v.sgtm ? "sGTM: 20 ms" : "8 pixels: 380 ms"} · ${v.sampled ? "Replay sampled: 15 ms" : "Replay 100%: 220 ms"})`;
    }
  },
  exercises: [
    [
      "Why NOT run Intercom/Hotjar inside Partytown Web Worker?",
      "Someone suggests *'just put all 3P scripts in Partytown!'*. What's the catch?",
      "DOM & layout access.",
      "Web Workers have **no direct DOM access** — pure analytics beacons run great, while DOM-heavy chat UIs, session replay recorders, and client A/B editors often break or degrade!"
    ],
    [
      "What makes A/B anti-flicker snippets deadly to LCP?",
      "An optimization vendor asks you to add an `opacity: 0` snippet hiding `<body>` for up to `4 s` while fetching experiment config. Why push back?",
      "Effect on first paint / LCP.",
      "It literally **blanks the entire page** waiting on a 3rd-party network round-trip — destroying LCP! Assign variants in **Edge Middleware / SSR** instead."
    ],
    [
      "Give 1 security bonus of server-side tagging (sGTM)",
      "Besides performance, why does Security LOVE moving 8 client ad pixels server-side?",
      "JS execution privilege.",
      "Every client 3P script runs with **full access to cookies, DOM, and checkout inputs** — cutting client pixels sharply shrinks **Magecart / supply-chain risk** and PII exposure!"
    ]
  ],
  myths: [
    ["The only way to fix 60% third-party drag is deleting marketing tools.", "Facades, **sGTM**, **Edge A/B**, sampling, and dead-tag cleanup keep 100% of business value!"],
    ["Adding `async` or `defer` stops a third-party script from blocking INP.", "It prevents blocking HTML *parsing* — once downloaded, the script **still hogs the main thread** during interaction!"],
    ["Partytown safely runs every third-party widget in a Web Worker.", "Great for simple beacons; fragile for DOM-heavy widgets (chat, session replay, visual editors)."],
    ["Recording 100% of sessions in Hotjar/FullStory is necessary.", "**2–5% sampling** yields identical UX insight at a fraction of the CPU & vendor bill!"],
    ["Once cleaned up, GTM stays fast forever.", "Without a **Tag Registry (owner + TTL + perf budget + publish alerts)**, GTM re-bloats within months!"]
  ],
  mistakes: [
    "Picking fights with Marketing instead of bringing per-vendor LoAF ms data.",
    "Loading 400 KB chat widgets eagerly for the 97% who never click Chat.",
    "Letting client A/B anti-flicker scripts set `opacity: 0` on `<body>`.",
    "Leaving no owner, TTL, or performance budget gate on GTM publishes."
  ],
  say: "I never jump to 'delete marketing scripts' — I solve the 60% drag with attribution, architecture and governance. First I measure per-vendor main-thread cost with Chrome Performance 3rd-party grouping, Long Animation Frames and blocking diffs, translating ms into business language. Second, I delete dead and duplicate tags for an immediate zero-risk win. Third, I replace heavy idle widgets like live chat with a 2 KB facade that loads on click, move A/B testing to Edge middleware or SSR to kill anti-flicker scripts, sample session replay down to 2 to 5 percent on lazyOnload, and consolidate ad pixels behind server-side tagging so one lightweight beacon replaces eight client SDKs — which also shrinks supply-chain security risk. Finally I lock in a GTM Tag Registry with named owners, expiry dates, consent gating and regression alerts.",
  follow: [
    "Note that async and defer only stop scripts from blocking HTML parsing — once downloaded they still execute on the single main thread, which is why facades, sampling and server-side tagging deliver much larger INP wins than simply slapping defer on everything.",
    ["Why do **facades** beat `lazyOnload` for live-chat widgets?", "`lazyOnload` still downloads and executes 400 KB for all 100% of visitors; a facade pays **0 ms** for the ~97% who never open chat!"],
    ["How does **server-side tagging (sGTM)** help both speed and security?", "Replaces 8 client JS SDKs with 1 tiny first-party beacon (faster CPU) while preventing 3rd-party scripts from accessing DOM, cookies, or checkout inputs directly."],
    ["Where does **Partytown** fit — and where does it struggle?", "Works well for simple fire-and-forget analytics beacons; struggles with DOM-heavy tools like chat widgets, replay tools, and visual A/B editors."],
    ["How do you stop GTM from re-bloating next quarter?", "Require a Tag Registry (owner, purpose, TTL, KB/ms budget), consent gating, restricted publish access, and LoAF/LHCI alerts on GTM releases."]
  ],
  check: [
    ["Does adding `async`/`defer` stop a script from consuming main-thread CPU once it executes?", "**No** — it only stops blocking HTML parsing; execution still runs on the main thread."],
    ["What pattern loads a 400 KB chat widget **only when the user clicks it**?", "The **Facade pattern** (render a 2 KB placeholder button first)."]
  ],
  quiz: [
    ["Which architecture replaces 8 client ad pixels with 1 first-party endpoint call?", "**Server-side tagging (sGTM / CAPI)**."],
    ["Where should A/B experiment assignment move to eliminate `opacity: 0` anti-flicker scripts?", "**Edge Middleware / SSR**."],
    ["Which browser API names the exact external `sourceURL` blocking slow frames?", "**Long Animation Frames (LoAF)**."],
    ["What 3 fields belong in a GTM **Tag Registry**?", "Named **owner**, **business purpose / ROI**, **expiry/TTL** (plus KB/ms budget & consent category)."]
  ],
  keys: [
    "**Attribute first:** per-vendor **LoAF** + blocking diffs (facts win stakeholder alignment!).",
    "**Prune & Facade:** delete dead tags, **2 KB chat facade**, sample replay **2–5%** (`lazyOnload`).",
    "**Re-architect:** **server-side tagging (sGTM)** (faster + safer!) + **Edge/SSR A/B** (kill anti-flicker!).",
    "**Govern:** Tag Registry (owner, TTL, consent, budget alerts on every GTM publish)."
  ],
  moreKeys: [
    "`async`/`defer` still block the main thread once downloaded!",
    "Cutting client 3P tags also reduces Magecart / checkout supply-chain attack surface."
  ],
  rule: "Attribute every millisecond, facade what's rarely clicked, push pixels server-side, and put a lease on every tag.",
  portal: {
    good: [
      "Attribute per vendor (LoAF), delete dead tags, 2 KB chat facade, sample replay 2–5%, Edge A/B.",
      "Move ad pixels to server-side tagging (sGTM) + enforce GTM Tag Registry (owner, TTL, budget)."
    ],
    code: {
      lang: "jsx",
      tags: ["performance", "browser", "architecture"],
      src: "if (!activated) return <button onClick={() => setActivated(true)}>Chat</button>;\nreturn <Script src={sdkUrl} strategy=\"lazyOnload\" />;"
    }
  }
});
