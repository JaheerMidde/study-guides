registerGuide("mfe-cross-device-upgrade-flow", {
  id: "mfe-cross-device-upgrade-flow",
  track: "design",
  order: 36,
  level: "Hard",
  title: "Preserve a device-upgrade flow across phone, laptop, and in-store tablet",
  concepts: ["architecture", "state", "security", "ux"],
  goal: "You will be able to design a **seamless cross-device omnichannel device-upgrade workflow** across **phone, laptop, and shared in-store tablet** — **server-persisted versioned workflow state machine (never `localStorage`!), short-lived QR/code handoff, idempotent step reservations (`Idempotency-Key`), optimistic concurrency (`409`), real-time stale-device detection (SSE), and shared-tablet auto-wipe + kiosk security**!",
  expects: "Capstone Staff system-design scenario! Interviewers watch for **why the flow MUST live server-side as a resumable state machine** (not browser storage!), **handling price/inventory drift when resuming 2 days later** (re-validate before final submit!), **QR/short-code handoff without leaking long-lived auth tokens**, **preventing double-submission from phone + tablet**, and **shared in-store tablet privacy & instant session wipe**!",
  ask: [
    "A customer starts a **phone trade-in & upgrade** on mobile, continues on **laptop**, and finishes on a **shared in-store tablet**. How do you design that flow?",
    "What happens if the **device price, stock, or trade-in quote expires** between laptop and store?",
    "How do you handle **two devices editing the same flow** and **privacy on a shared in-store tablet**?"
  ],
  words: [
    ["Server-owned workflow state", "Single canonical **`upgrade_sessions/:id`** record on the backend (DB) — **browser storage is only a tiny UI cache!**"],
    ["Explicit state machine", "Finite steps (`SELECT_PLAN → TRADE_IN → CREDIT_CHECK → RESERVE → SIGN → COMPLETE`) enforcing **server-validated transitions**!"],
    ["Resume / Handoff (`QR` / short code)", "High-entropy **short-lived, single-use** handoff token (`expires in 5 min`) linking an in-store tablet to the customer's session — **never embed raw auth JWTs in QR URLs!**"],
    ["Quote expiry & re-validation", "Comparing `priceVersion` / `quoteExpiresAt` on resume & checkout — showing transparent **'Price changed / Offer expired — re-confirm'**!"],
    ["Inventory hold / reservation", "Time-boxed **soft hold** (e.g. `15 min` TTL) when stepping into store pickup so the chosen phone isn't sold out from under the customer!"],
    ["Optimistic concurrency (`version`)", "Every step mutation sends `expectedVersion` (`If-Match`) → concurrent edit from phone + tablet returns **`409 Conflict`** (*'Updated on another device — reload!'*)!"],
    ["Live handoff sync (SSE)", "Optional lightweight SSE / push letting **phone show `'Finished in store!'`** immediately when the store rep taps Complete!"],
    ["Idempotent final submit", "Sending a unique **`Idempotency-Key`** tied to the `upgradeSessionId` so tapping *Confirm* on both phone and tablet **charges & ships ONCE**!"],
    ["Shared-tablet privacy (kiosk)", "**Zero persistent `localStorage` / IndexedDB / autocomplete**, **short inactivity timeout (`2 min`)**, explicit **`End Session` wipe** of cookies/memory/DOM!"],
    ["Sensitive step re-auth (step-up)", "Re-verifying customer identity (SMS OTP / ID check / passkey) before **credit check, eSIM swap, or final signature** on an in-store tablet!"],
    ["Offline store resilience", "Clear step status (*'Saved at Step 3 — Trade-In'*) so dropped store Wi-Fi recovers cleanly without losing earlier answers."],
    ["Audit log & compliance", "Recording `{ actor: 'customer'|'rep', deviceType, step, timestamp, version }` for telecom fraud & dispute protection!"]
  ],
  like: [
    "Picking up the exact same boarding pass folder at the app, kiosk, and gate desk",
    "The form doesn't live in your pocket phone — it lives at the airline counter!",
    [
      ["Server state machine", "The **single live folder** stored in the vault — phone, laptop, and tablet all look at **that exact same folder**!"],
      ["Single-use QR handoff", "A **5-minute boarding claim code** — lets the store tablet pull up your folder **without handing over your main password**!"],
      ["Shared-tablet auto-wipe", "**Shredding the desk screen** automatically 2 minutes after you walk away so the next shopper sees **zero personal info**!"]
    ]
  ],
  flow: [
    "**Phone starts flow:** `POST /upgrades` creates **server-side state machine** (`id`, `step`, `version: 1`, `quoteExpiresAt`, `data`)",
    "**Laptop resumes:** authenticates → reads **`GET /upgrades/:id`** → edits step (`PATCH` w/ **`If-Match: v1`** → `v2`!)",
    "**In-store tablet handoff:** customer scans **single-use 5-min QR code** (NOT a long-lived JWT!) → **rep/customer step-up verifies** for credit/signing!",
    "**Re-validate before commit:** verify **stock, plan price, & trade-in quote** still valid; handle **`409` concurrent edits** cleanly!",
    "**Commit ONCE + wipe tablet:** **`POST /commit` w/ `Idempotency-Key`** → SSE updates phone `'Complete!'` → **auto-wipe tablet (`2 min` idle / End)!**"
  ],
  who: ["Server state machine", "5-min single-use QR", "Re-validate quotes", "`If-Match` + idemp.", "Wipe store tablet"],
  read: "**Put the workflow on the server as a versioned state machine**, hand off via **short-lived single-use codes**, **re-validate quotes & commit idempotently**, and **treat shared store tablets as hostile/ephemeral**!",
  explain: [
    "**Rule #1:** `localStorage` and React state **cannot cross devices**! The entire upgrade flow must live on the backend as an **explicit, versioned state machine** (`SELECT_DEVICE → PLAN → TRADE_IN → CREDIT_CHECK → RESERVE → SIGN → COMPLETE`). Every device — phone, laptop, in-store tablet — is just a **thin UI projection** reading `GET /upgrades/:id` and advancing steps via `PATCH` with **`If-Match: version`** (preventing silent clobbering if the customer leaves their laptop open while the store rep edits!).",
    "**Make the cross-device handoff secure and smooth:** when walking into the store, the phone requests a **short-lived, single-use handoff code / QR** (expires in `5 min`, bound to *only* that `upgradeSessionId` with **read-limited scope**!). **Never** encode a long-lived session JWT inside a QR URL (logs, shoulder-surfing, screenshots!). Before sensitive steps (**credit check, ID/signature, payment**), require **step-up verification** (OTP / in-person rep verification). And **always re-validate stale business facts on resume & before final submit**: a trade-in quote or promo price from 2 days ago may have expired — show a clear **diff** (*'Trade-in changed $350 → $320 — Re-confirm'*)!",
    "**Finish safely on a shared tablet:** tie the final **`POST /upgrades/:id/commit`** to an **idempotency key** so double-tapping *Complete* on phone + tablet **only executes one upgrade & one charge**! Push live SSE confirmation back to the phone. Finally, treat the **in-store tablet as ephemeral/shared**: **zero `localStorage`/IndexedDB**, `autocomplete='off'`, **2-minute idle auto-wipe**, and an explicit **'Finish & Clear'** button wiping memory, cookies, and DOM!"
  ],
  steps: [
    [
      "Model the flow as a **server-side versioned state machine**",
      "Backend stores `{ id, step, version, data, quoteExpiresAt, reservationId, audit[] }` and enforces valid transitions (**never trust client jumping to `COMPLETE`!**).",
      "Phone, laptop, and store tablet always see the **single canonical truth**!"
    ],
    [
      "Save **step-by-step** with **`If-Match: version`** (`409` guard)",
      "Every step edit sends `expectedVersion`. Concurrent edit from another device returns **`409 Conflict`** prompting a clean refresh/merge — **zero lost edits**!",
      "Stops laptop left open in a tab from overwriting the store rep's trade-in inspection!"
    ],
    [
      "Implement **short-lived, single-use QR / code handoff**",
      "Phone generates an opaque 6-digit code / QR (`TTL = 5 min`, **single-use**, **scoped ONLY to viewing that flow**). **Never embed raw auth tokens in URLs!**",
      "Protects customer accounts even if someone photographs or intercepts the QR code."
    ],
    [
      "Re-validate **price, promos, inventory & trade-in quotes** on resume",
      "Show exact expiration timers (`Quote valid for 24h`) and a **clear diff confirmation** if price/stock changed — place a **time-boxed hold** at store pickup.",
      "Eliminates angry surprise charges at the store counter!"
    ],
    [
      "Require **step-up auth** & **idempotent final commit**",
      "Gate credit check / contract signing on fresh **OTP / passkey / ID check**; send **`Idempotency-Key: upgrade-{id}-commit`** on final submit so **phone + tablet can't double-upgrade**!",
      "Broadcast completion via SSE so the phone immediately flips to *'Upgrade Complete!'*."
    ],
    [
      "Harden the **shared in-store tablet** (kiosk privacy hygiene!)",
      "**No `localStorage` / IndexedDB / browser autofill (`autocomplete='off'`)**, disable back-history caching (`Cache-Control: no-store`), **`2 min` idle wipe + `Clear Session`**, and clear auth cookies on exit.",
      "Guarantees the **next shopper in line sees ZERO SSN, address, or credit info**!"
    ]
  ],
  detail: {
    gives: "Seamless omnichannel resume, zero double-upgrades, transparent price/quote re-validation, and strong shared-tablet privacy.",
    not: "Don't store **SSNs or raw credit-check data** in the general `upgrade_sessions` blob — tokenize/vault PII separately with strict retention TTL!"
  },
  tables: [
    {
      at: 3,
      title: "Security & privacy rules per device type",
      head: ["Device", "Session model", "Storage policy", "Sensitive step rule"],
      rows: [
        ["**Customer Phone**", "Normal `HttpOnly` session", "Minimal cached UI pref", "Biometric / OTP step-up"],
        ["**Personal Laptop**", "Normal `HttpOnly` session", "Minimal cached UI pref", "OTP / passkey step-up"],
        ["**In-Store Shared Tablet**", "**Ephemeral session (`2m` idle wipe!)**", "**ZERO disk storage, `no-store`, no autofill!**", "**Mandatory OTP + rep ID check**"]
      ],
      note: "Record **`{ actor, deviceType, step, ts }`** in an audit log for dispute & fraud compliance!"
    }
  ],
  more: {
    2: {
      how: "Test the **server-side optimistic concurrency + idempotent commit** state machine:",
      lang: "js",
      code: "function applyStep(session, expectedVersion, nextStep, patch) {\n  if (session.committed) return { status: 409, reason: 'already_committed' };\n  if (session.version !== expectedVersion) return { status: 409, reason: 'stale_device_version' };\n  return {\n    status: 200,\n    session: { ...session, step: nextStep, version: session.version + 1, data: { ...session.data, ...patch } }\n  };\n}\nconst s = { step: 'PLAN', version: 2, committed: false, data: { plan: 'max' } };\nconsole.log('laptop stale v1:', applyStep(s, 1, 'TRADE_IN', {}));\nconsole.log('tablet fresh v2:', applyStep(s, 2, 'TRADE_IN', { model: 'iPhone15' }).status);",
      out: "laptop stale v1: { status: 409, reason: 'stale_device_version' }\ntablet fresh v2: 200",
      see: "Stale laptop (`v1`) gets **`409 Conflict`** immediately — **never** overwriting the store tablet's fresh **`v2`** inspection!",
      trade: "On `409`, UI refetches `GET /upgrades/:id` and shows a friendly *'Updated on your tablet — synced!'* banner."
    }
  },
  staff: [
    "**`Cache-Control: no-store` on store-tablet pages!** Otherwise pressing **Back** on the shared tablet after logout can show the previous customer's name/address straight out of **`bfcache`**!",
    "**Don't forget `rep` vs `customer` permissions!** Store reps need to inspect trade-in condition & apply approved promos, **without** seeing the customer's full SSN or banking credentials!",
    "**Handle partial telecom failures (sagas!):** charging the card succeeded, eSIM provisioning timed out — model **`COMMIT_PENDING` / async fulfillment** with clear status & retry instead of leaving the customer guessing!",
    "**Accessibility & store reality:** store Wi-Fi fluctuates and reps switch hands fast — show clear **persistent Step progress**, big touch targets, and instant **'Resume later — SMS link'**!"
  ],
  deeper: {
    titles: [
      "Server-side **state machine + `If-Match` optimistic concurrency**",
      "Short-lived **single-use QR handoff** (zero raw JWTs in URLs!)",
      "Handling **expired quotes, inventory holds & async eSIM sagas**",
      "Shared **in-store tablet hardening** (`no-store`, `bfcache`, `2m` wipe)"
    ],
    next: ["mfe-auth-bff-step-up", "form-autosave-drafts-conflicts", "frontend-api-client"]
  },
  practice: {
    title: "Cross-device upgrade blueprint",
    after: 1,
    points: [
      ["Server owns the flow", "Versioned state machine + **`If-Match`** (`409` on concurrent edits!)."],
      ["Safe handoff & quotes", "**5-min single-use QR** (no JWT!), re-validate **price/stock/trade-in** on resume!"],
      ["Commit once & wipe", "**`Idempotency-Key`** commit + SSE sync + **`no-store` `2m` auto-wipe** on tablet!"]
    ]
  },
  senior: {
    layers: {
      title: "Omnichannel upgrade architecture",
      head: ["Concern", "Design", "Prevents"],
      rows: [
        ["Persistence", "Server state machine (`version`, `step`)", "Lost progress across devices"],
        ["Concurrency", "`If-Match: version` → `409`", "Laptop tab wiping tablet edits"],
        ["Handoff", "Single-use **5-min QR / code** (no JWT!)", "Account takeover via QR photo"],
        ["Stale facts", "Quote expiry + diff confirm + soft hold", "Surprise counter prices / OOS"],
        ["Commit safety", "**`Idempotency-Key`** + async saga", "Double-charged / double-shipped"],
        ["Store tablet", "`no-store`, no disk storage, **`2m` wipe**, OTP", "Next shopper seeing PII / `bfcache`"]
      ],
      note: "Keep **`Cache-Control: no-store`** on shared kiosk/tablet pages so **Back** never exposes prior customer PII via **`bfcache`**!"
    },
    groups: [
      [
        "Non-obvious privacy bug",
        [
          ["Pressing **Back** on the store tablet", "Even after logging out, **`bfcache`** can flash the previous customer's address & phone number — **`Cache-Control: no-store`** + full wipe blocks it!"]
        ]
      ]
    ],
    measure: [
      "**Track:** cross-device resume completion %, **`409` conflict rate**, expired-quote re-confirm drop-off, tablet idle-wipe count, and duplicate-commit blocks (`Idempotency-Key`)."
    ],
    code: {
      lang: "text",
      src: "POST /upgrades/:id/handoff   -> { code: '849-201', expiresIn: 300, singleUse: true }\nPOST /upgrades/:id/commit    Idempotency-Key: upgrade-42-commit   // charges & ships ONCE!",
      see: "Single-use 5-min handoff + idempotent final commit across **phone, laptop, and tablet**!"
    },
    add: "Senior engineers place **all workflow state server-side as a versioned state machine**, use **short-lived single-use QR handoffs (no JWTs!)**, guard concurrent edits with **`If-Match` / `409`**, **re-validate quotes/stock with transparent diffs & holds**, require **step-up OTP + idempotent commit + async sagas**, and harden **shared in-store tablets (`no-store` vs `bfcache`, no autofill, `2m` auto-wipe)**."
  },
  sources: [
    ["MDN: Conditional HTTP requests (`If-Match` / `409` / `412`)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests"],
    ["web.dev: Back/Forward Cache (`Cache-Control: no-store` for sensitive pages)", "https://web.dev/articles/bfcache"],
    ["OWASP: Session Management Cheat Sheet (shared/kiosk timeouts)", "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"]
  ],
  code: `// Minimal handoff token generator + quote-drift validator
function checkQuoteOnResume(session, liveQuote, nowMs) {
  const expired = nowMs > session.quoteExpiresAt;
  const priceChanged = liveQuote.totalCents !== session.quotedTotalCents;
  const tradeInChanged = liveQuote.tradeInCents !== session.tradeInCents;
  return {
    canProceedDirectly: !expired && !priceChanged && !tradeInChanged,
    expired,
    priceChanged,
    tradeInChanged,
    needsReconfirm: expired || priceChanged || tradeInChanged,
  };
}

console.log(checkQuoteOnResume(
  { quoteExpiresAt: 1000, quotedTotalCents: 69900, tradeInCents: 35000 },
  { totalCents: 69900, tradeInCents: 32000 },
  2000
));`,
  walk: [
    "Whenever a customer resumes a flow on laptop or tablet, the server compares the **saved quote** against **live pricing & trade-in**.",
    "Any expiry or price drift sets **`needsReconfirm: true`** — showing an honest before/after summary instead of surprise billing!",
    "Combine with a **time-boxed inventory hold** when entering pickup/checkout and an **`Idempotency-Key`** on final commit.",
    "And audit every transition (`actor`, `deviceType`, `step`, `version`, `ts`) for compliance!"
  ],
  blocks: {
    main: ["js", "Quote-expiry & price-drift validator on resume"],
    intro: "Compare the **6-step explicit workflow state machine** enforced by the server:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Server-enforced upgrade state machine (no client step-skipping!)",
        src: "SELECT_DEVICE -> SELECT_PLAN -> TRADE_IN -> CREDIT_CHECK -> RESERVE -> SIGN -> COMMIT_PENDING -> COMPLETE\n                                                  ^                                    ^\n                                            (step-up OTP)                     (Idempotency-Key + Saga)",
        notes: [
          "The server rejects illegal jumps (e.g. calling `/commit` before `SIGN` completes)!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "device", label: "Active device (0=phone, 1=laptop, 2=in-store tablet)", min: 0, max: 2, value: 2 },
      { id: "drift", label: "Quote expired / price changed? (0=no, 1=yes)", min: 0, max: 1, value: 1 },
      { id: "conflict", label: "Edited elsewhere concurrently? (0=no, 1=yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.conflict) return "<b style='color:#f87171'>409 CONFLICT:</b> Refetches server state machine + shows <code>'Updated on another device — synced!'</code> (0 lost edits!).";
      const quote = v.drift ? "⚠️ <b>Quote drifted</b> → shows before/after diff &amp; asks customer to <b>Re-confirm</b>!" : "✅ Quote &amp; inventory hold valid!";
      const tablet = v.device === 2 ? "<br>🔒 <b>Shared tablet rules:</b> <code>Cache-Control: no-store</code>, zero disk storage, OTP step-up, <b>2-min idle wipe!</b>" : "";
      return `<b style='color:#4ade80'>SERVER STATE SYNCED:</b> ${quote}${tablet}`;
    }
  },
  exercises: [
    [
      "Why shouldn't the QR code on the customer's phone contain their **main auth JWT**?",
      "Who can see or capture a QR code displayed in a store?",
      "Shoulder-surfing / logs.",
      "Anyone glancing, photographing, or logging the URL gains **full account access**! Use a **single-use, 5-minute opaque handoff code** scoped *only* to resuming that upgrade session."
    ],
    [
      "A customer logs out of the **shared in-store tablet** — yet pressing **Back** shows their address and phone number. Why?",
      "What browser cache keeps old rendered pages alive?",
      "`bfcache`!",
      "Without **`Cache-Control: no-store`**, browsers restore the snapshot from **`bfcache`**! Serve shared-tablet pages with **`no-store`**, `autocomplete='off'`, and full state wipe."
    ],
    [
      "The customer accidentally taps **Confirm Upgrade** on both phone and store tablet at the same second. How do you guarantee 1 phone & 1 charge?",
      "What header deduplicates final commits?",
      "Idempotency.",
      "Attach **`Idempotency-Key: upgrade-{id}-commit`** on `/commit` — server locks and processes the commit **exactly once**!"
    ]
  ],
  myths: [
    ["Store the upgrade wizard in `localStorage` and sync later.", "False — **`localStorage` cannot cross devices** and leaks PII on shared tablets! Store **server-side**."],
    ["Embed a long-lived session token inside the QR handoff URL.", "False — leaks in photos/logs/shoulder-surfing! Use a **single-use, 5-min scoped handoff code**."],
    ["Trust the 2-day-old trade-in quote without re-checking on resume.", "False — prices/stock/quotes expire! **Re-validate and show a diff** before commit."],
    ["Client logout clears everything on a shared in-store tablet.", "False — **`bfcache`** and **autofill** expose prior PII unless you set **`Cache-Control: no-store`** and `autocomplete='off'`!"],
    ["Last-write-wins is fine between phone, laptop, and store tablet.", "False — silently overwrites store inspection edits! Use **`If-Match` / `409 Conflict`**."]
  ],
  mistakes: [
    "Allowing clients to jump straight to `COMPLETE` without server state-machine checks.",
    "Storing SSNs/sensitive credit info in general workflow JSON blobs.",
    "No `2-minute` inactivity auto-wipe on shared in-store tablets.",
    "Missing async fulfillment state (`COMMIT_PENDING`) for flaky telecom/eSIM provisioning."
  ],
  say: "Because localStorage cannot cross devices and leaks PII on shared kiosks, I keep the entire upgrade workflow server-side as an explicit, versioned state machine — from device selection through trade-in, credit check, reservation, signing, and commit — with every transition enforced on the backend and logged for audit. Phone, laptop, and store tablet are thin projections sending expectedVersion via If-Match so concurrent edits return 409 Conflict instead of silently overwriting each other. To hand off in-store, the phone mints a single-use, 5-minute opaque QR code scoped strictly to that flow — never embedding a long-lived auth JWT in a URL. On resume and before commit, the server re-validates price, stock, and trade-in quote expiry, displaying a clear diff if anything changed and placing a time-boxed inventory hold. Sensitive steps like credit checks or signing require step-up OTP verification, final commit uses an Idempotency-Key plus async saga states like COMMIT_PENDING so phone and tablet can't double-charge, and SSE updates the phone live. Finally, the shared tablet runs zero disk storage, autocomplete='off', Cache-Control: no-store to stop bfcache Back-button leaks, and a 2-minute idle auto-wipe.",
  follow: [
    "I also separate raw PII like SSNs out of the general workflow JSON into a tightly scoped vault with strict retention, and limit store-rep permissions to inspection and approved promos.",
    ["Why **`Cache-Control: no-store`** specifically on the **shared in-store tablet**?", "Blocks browsers from caching sensitive pages in **`bfcache`**, preventing the next shopper from pressing **Back** and viewing personal info!"],
    ["How do you handle **payment succeeding while eSIM activation times out**?", "Model **`COMMIT_PENDING`** as an explicit state with **async saga retries** + clear status on the phone rather than failing or double-charging!"],
    ["Why **single-use 5-min QR code**?", "Limits exposure if photographed, overheard, or left on screen — and can't be replayed after the store tablet redeems it."],
    ["What keeps **phone + tablet** in sync right when the rep clicks Complete?", "A lightweight **SSE / push notification** updates the customer's phone screen immediately to `'Upgrade Complete!'`."]
  ],
  check: [
    ["Where must the **upgrade workflow state** live to seamlessly span phone, laptop, and store tablet?", "**Server-side** as an explicit **versioned state machine** (never `localStorage`!)."],
    ["What header stops the **Back button on a shared store tablet** from flashing the previous customer's PII?", "**`Cache-Control: no-store`** (prevents **`bfcache`** snapshot restoration!) + zero disk storage + `2m` idle wipe!"]
  ],
  quiz: [
    ["Should a QR handoff URL contain the customer's **raw auth JWT**?", "**No** — use a **single-use, 5-min opaque handoff code** scoped strictly to that flow!"],
    ["What HTTP mechanism prevents a stale laptop tab from **overwriting store tablet edits**?", "**`If-Match: version`** → **`409 Conflict`**!"],
    ["What stops simultaneous Confirm taps on **phone and tablet** from double-charging?", "**`Idempotency-Key`** tied to the upgrade session commit!"],
    ["What should happen when a **2-day-old trade-in quote** expires before store pickup?", "**Re-validate server-side**, show the **before/after diff**, and ask the customer to **re-confirm**."]
  ],
  keys: [
    "**Server-owned versioned state machine** (`If-Match` / `409`) — clients are thin views!",
    "**Safe handoff:** **5-min single-use QR** (no JWT!), **step-up OTP** for credit/signing.",
    "**Business correctness:** quote **re-validation + diff**, soft **inventory hold**, **`Idempotency-Key`** commit + async saga.",
    "**Shared tablet security:** zero disk storage, `autocomplete='off'`, **`Cache-Control: no-store`** (blocks `bfcache`!), **`2m` auto-wipe**!"
  ],
  moreKeys: [
    "Audit every transition (`actor`, `deviceType`, `step`, `version`, `ts`).",
    "Vault sensitive PII (SSN/credit) separately from general upgrade session state."
  ],
  rule: "Put the journey on the server, hand off with single-use codes, commit once idempotently, and wipe shared tablets down to zero.",
  portal: {
    good: [
      "**Server-side versioned state machine** + `If-Match` (`409`), **5-min single-use QR** handoff (no JWT!), quote re-validation + soft hold.",
      "**`Idempotency-Key`** commit + async saga; shared tablet **`Cache-Control: no-store`**, zero disk storage, OTP step-up, **`2m` auto-wipe**."
    ],
    code: {
      lang: "text",
      tags: ["architecture", "security", "state"],
      src: "POST /upgrades/:id/handoff -> 5-min single-use code (no JWT!)\nPOST /upgrades/:id/commit  Idempotency-Key: upgrade-42-commit"
    }
  }
});
