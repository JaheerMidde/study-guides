registerGuide("supply-chain-third-party-sri", {
  id: "supply-chain-third-party-sri",
  track: "security",
  order: 7,
  level: "Hard",
  title: "Supply-chain and third-party script risk: SRI, lockfiles, npm audit and sandboxing",
  concepts: ["security", "devops", "npm", "iframe"],
  goal: "You will be able to defend a frontend app against compromised npm packages and third-party scripts (Magecart) — using pinned lockfiles (`npm ci`), `--ignore-scripts`, Subresource Integrity (SRI), strict CSP, sandboxed iframes, and reachability-based `npm audit` triage. The running example is a checkout app at `pay.example/checkout`.",
  expects: "This is a practical supply-chain security filter. A weak answer says 'run `npm audit fix --force`' or tries to put SRI hashes on mutable tags like `gtm.js`. A strong candidate enforces `npm ci --ignore-scripts` with a release cooldown, explains why SRI requires `crossorigin='anonymous'` and breaks on mutable URLs, bans marketing tags from `/checkout`, and triages `npm audit` by runtime reachability.",
  ask: [
    "How do you reduce **supply-chain risk** from **npm dependencies** and **third-party scripts**?",
    "How does **Subresource Integrity (SRI)** work — and **when does SRI NOT work**?",
    "How do you handle **noisy `npm audit` alerts** without ignoring real vulnerabilities?"
  ],
  words: [
    ["Supply-chain attack", "Compromising a **dependency** (`left-pad`, `event-stream`, CDN script) to steal creds/cards from **every app using it**."],
    ["Magecart / skimming", "Attack injecting card-stealing JS into a third-party checkout script — **bypasses server security completely**."],
    ["Lockfile (`package-lock.json`)", "Records **exact resolved versions + cryptographic SHA-512 integrity hashes** of the entire transitive tree."],
    ["`npm ci` (vs `npm install`)", "CI-safe install: **fails if lockfile drifts**, deletes `node_modules`, installs exact hashed bytes — **never mutates lockfile**."],
    ["`--ignore-scripts`", "Blocks malicious **`postinstall` scripts** (the #1 way compromised npm packages steal SSH keys/tokens on dev laptops & CI)."],
    ["Typosquatting", "Publishing `lodahs` or `react-route` hoping a sleepy developer mistypes `npm install`."],
    ["Dependency pinning & cooldown", "Delaying brand-new npm releases by **3–7 days** (`minimum-release-age`) so community scanners catch fresh compromises first."],
    ["SRI (`integrity='sha384-...'`)", "Browser verifies a CDN script's **exact SHA-384 hash** before executing — requires **`crossorigin='anonymous'`**."],
    ["SRI mutable-script limit", "SRI **breaks immediately** on vendor scripts that silently update at one URL (`googletagmanager.com/gtm.js`, `stripe.js`)."],
    ["Self-hosting / pinning", "Mirroring stable third-party JS onto **your own immutable CDN** — kills CDN compromise risk & lets you use **SRI**."],
    ["Sandboxing (`iframe` / Worker)", "Isolating untrusted widgets in a **cross-origin sandboxed `<iframe>`** (or **Partytown Web Worker**) off the main origin."],
    ["Reachability triage (`npm audit`)", "Checking whether a flagged vuln is **dev-only (`build` tool)** or **actually reachable in production** — avoids blind alarm fatigue."],
    ["SBOM (Software Bill of Materials)", "A machine-readable inventory (CycloneDX/SPDX) of every direct and transitive package shipped in a build."],
    ["OIDC (OpenID Connect)", "Short-lived federated CI authentication that replaces long-lived static deploy keys or npm tokens."],
    ["CSP (Content Security Policy)", "An HTTP header restricting which script origins the browser is allowed to execute."]
  ],
  like: [
    "Sealing every ingredient crate delivered to a restaurant kitchen",
    "One poisoned spice jar contaminates every dish cooked that night.",
    [
      ["Lockfile + `npm ci`", "Weighing and checking **tamper seals (`SHA-512`)** on every crate — rejecting surprises."],
      ["`--ignore-scripts`", "Refusing to let a delivery box **automatically plug itself into the wall** (`postinstall`!) on arrival."],
      ["SRI (`sha384-...`)", "Checking the **exact wax seal** on a bottle from an outside CDN *right before pouring* (`execute`)."]
    ]
  ],
  flow: [
    "**Prevent bad deps entering:** code review every new package, check downloads/maintainers, **3–7 day release cooldown**",
    "**Safe reproducible CI installs:** commit lockfile → **`npm ci --ignore-scripts`** (allowlist *only* required native builds)",
    "**Protect runtime 3rd-party JS:** **self-host** pinned versions + **SRI (`sha384` + `crossorigin`)** + strict **nonce CSP**.",,
    "**Never trust checkout widgets:** isolate vendors in **separate-origin sandboxed `<iframe>`** (never same-origin tag manager on checkout)",
    "**Triage continuously:** **SBOM + Dependabot/Renovate + reachability-aware `npm audit`** (fix reachable prod vulns first, prune dead deps)"
  ],
  who: ["`npm ci --ignore-scripts`", "SRI (`sha384`)", "SRI fails mutable URLs", "Cooldown + self-host", "Triage by reachability"],
  read: "**Shrink dependencies**, install reproducibly with **`npm ci --ignore-scripts`**, **pin & self-host with SRI where immutable**, **sandbox untrusted widgets off-origin**, and **triage `npm audit` by real prod reachability**.",
  explain: [
    "Your frontend pulls in **hundreds of transitive npm packages** plus **marketing/analytics `<script>` tags** — **every single one runs with full origin access**. Defend both halves: **(1) Build-time (npm supply chain):** commit your lockfile, run **`npm ci`** in CI (**never** `npm install`), disable automatic lifecycle scripts (**`--ignore-scripts`** blocks 90% of `postinstall` malware stealing `.npmrc`/AWS keys), keep CI tokens **least-privilege / OIDC**, and adopt a **release cooldown** (wait 3–7 days before auto-merging brand-new patch releases so malicious takeovers get yanked first).",
    "**(2) Runtime (third-party scripts):** use **Subresource Integrity (`integrity='sha384-...' crossorigin='anonymous'`)** for **versioned immutable CDN scripts** — if a CDN gets hacked and modifies 1 byte, the browser **refuses to run it**. Know **SRI's exact limit**: it **cannot** protect mutable evergreen URLs like `gtm.js` or `analytics.js` that vendors silently update in place (your site breaks the moment they deploy). For those: **self-host pinned copies**, restrict with **strict CSP**, **keep marketing Tag Managers OFF `/checkout`**, and isolate untrusted widgets inside **cross-origin sandboxed `<iframe>`s**.",
    "**(3) Honest `npm audit` triage:** running `npm audit` blindly spits out 40 scary 'High' alerts — mostly regex DoS inside a *build-time* linter that never ships to browsers. Teams learn to ignore all 40. Triage strictly by **reachability** (prod runtime > build/CI > dev-only), **fix/upgrade/replace** real reachable vulns fast, keep an **SBOM**, and **delete unused deps** (the safest code is code you don't install)."
  ],
  steps: [
    [
      "Prune deps & vet **every new package** before `npm install`",
      "Ask: *do we really need a package for 10 lines of JS?* Check **weekly downloads, repo activity, maintainer count, and typosquatting** (`lodahs`).",
      "Zero dependency = zero supply-chain risk, zero upgrade churn, zero bundle KB."
    ],
    [
      "Lock down installs: **`npm ci --ignore-scripts`** + **cooldown**",
      "Commit lockfiles (contains **SHA-512 integrity hashes**); disable `postinstall` scripts globally by default (allowlist e.g. `esbuild` explicitly); wait **3–7 days** on Renovate/Dependabot bumps.",
      "Defeats malicious `postinstall` worms and gives the ecosystem time to catch hijacked releases."
    ],
    [
      "Protect **immutable external scripts with SRI** (`sha384`)",
      "Always pair **`integrity='sha384-...'`** with **`crossorigin='anonymous'`** — verify hashes automatically during build.",
      "Stops a compromised public CDN from silently serving tampered JavaScript."
    ],
    [
      "Handle **mutable vendor scripts** safely (self-host / keep off checkout)",
      "SRI **breaks** on mutable URLs (`gtm.js`). Self-host pinned versions when allowed, enforce **strict CSP**, and **ban marketing Tag Managers on `/checkout` & `/login`**.",
      "Stops Magecart-style credit-card skimming from a hacked marketing vendor."
    ],
    [
      "Sandbox **untrusted widgets** off your origin",
      "Load partner checkout/support/ads inside a **separate-origin sandboxed `<iframe>`** (or **Partytown Web Worker** for supported analytics).",
      "Even if the vendor gets breached, they **cannot touch your DOM, cookies, or keystrokes**."
    ],
    [
      "Triage **`npm audit` by reachability** & emit an **SBOM**",
      "Separate **prod runtime (`--omit=dev`)** vs dev/build tools; verify exploitability before upgrading wildly; generate an **SBOM** (CycloneDX/SPDX) in CI.",
      "Turns 40 ignored red alerts into 2 crisp, real, prioritized fixes."
    ]
  ],
  detail: {
    stepper: {
      at: 3,
      title: "Protecting builds from tampered packages and CDNs",
      boxes: {
        ci: ["npm ci --ignore", 0, 1],
        lock: ["Locked SHA hashes", 1, 1],
        sri: ["SRI integrity attr", 2, 0],
        box: ["Sandboxed iframe", 2, 2]
      },
      arrows: [["ci", "lock"], ["lock", "sri"], ["lock", "box"]],
      frames: [
        {
          caption: "Install from the lockfile with `--ignore-scripts` in CI where possible so postinstall malware cannot grab secrets.",
          on: ["ci"],
          hide: ["lock", "sri", "box"]
        },
        {
          caption: "The lockfile pins exact resolved versions and cryptographic integrity hashes for every transitive package.",
          on: ["ci", "lock"],
          hide: ["sri", "box"]
        },
        {
          caption: "For immutable CDN assets, add `integrity=\"sha384-...\" crossorigin=\"anonymous\"` so browsers refuse tampered files.",
          on: ["lock", "sri"],
          hide: ["box"]
        },
        {
          caption: "For mutable vendor widgets that cannot use SRI, isolate untrusted UI inside a tightly restricted sandboxed `<iframe>`.",
          on: ["lock", "box"]
        }
      ]
    },
    gives: "Dramatically smaller attack surface, tamper-proof CI installs, Magecart protection on checkout, and signal-rich vuln triage.",
    not: "Lockfiles & `npm audit` only check **known** CVEs — **`--ignore-scripts`, release cooldowns, CSP, and sandboxing** are what catch **brand-new zero-day takeovers**."
  },
  tables: [
    {
      at: 3,
      title: "Defense by third-party script type",
      head: ["Script type", "Use SRI?", "Primary defense"],
      rows: [
        ["Versioned immutable CDN file (`/lib@1.2.3.js`)", "**YES (`sha384` + `crossorigin`).**", "SRI + CSP (even better: bundle/self-host)"],
        ["Mutable evergreen tag (`gtm.js`, `pixel.js`)", "**NO (breaks on silent vendor update)**", "**Ban off `/checkout`**, strict CSP, periodic audit"],
        ["Untrusted partner / payment widget", "No", "**Separate-origin sandboxed `<iframe>`**"],
        ["Build-time npm package", "Lockfile **SHA-512**.", "**`npm ci --ignore-scripts`** + 3–7d cooldown"]
      ],
      note: "Always pair HTML **`integrity`** with **`crossorigin='anonymous'`** — browsers ignore or fail SRI on cross-origin scripts without CORS."
    }
  ],
  more: {
    6: {
      how: "Triage vulnerability alerts cleanly by **runtime reachability** instead of blindly ignoring `npm audit`:",
      lang: "js",
      code: "function triageVuln({ severity, inProdBundle, reachableFromUntrustedInput }) {\n  if (inProdBundle && reachableFromUntrustedInput && ['high', 'critical'].includes(severity)) return 'P0-FIX-NOW';\n  if (inProdBundle) return 'P1-PLAN-UPGRADE';\n  return 'P2-DEV-ONLY-TRACK';\n}\nconsole.log('prod XSS:', triageVuln({ severity: 'high', inProdBundle: true, reachableFromUntrustedInput: true }));\nconsole.log('dev ReDoS:', triageVuln({ severity: 'high', inProdBundle: false, reachableFromUntrustedInput: false }));",
      out: "prod XSS: P0-FIX-NOW\ndev ReDoS: P2-DEV-ONLY-TRACK",
      see: "Two `'high'` alerts — one is a **drop-everything P0**, the other is a **calm dev-only upgrade**.",
      trade: "Still patch dev/CI vulns promptly if they touch **untrusted PR code or CI secrets**."
    }
  },
  staff: [
    "**Failure mode: `postinstall` malware executes before your app runs.** On `pay.example/checkout`, set `ignore-scripts=true` in `.npmrc` and run `npm ci --ignore-scripts` in CI, explicitly allowlisting only required native builds (`esbuild`, `sharp`).",
    "**Trade-off: convenience vs checkout risk.** Marketing Tag Managers give growth teams agility, yet one compromised GTM account equals instant full-site XSS. Ban marketing tags from `/checkout`, `/login`, and `/settings/security`.",
    "**Under the hood: why SRI breaks mutable URLs.** If a CDN serves updated or differently compressed bytes at the same URL, the SHA-384 digest fails and the browser refuses to execute the script — reserve SRI strictly for immutable versioned artifacts.",
    "**Least-privilege CI:** replace long-lived deploy tokens with short-lived OIDC credentials and check npm provenance attestations."
  ],
  deeper: {
    titles: [
      "`npm ci --ignore-scripts` + **3–7 day release cooldown**",
      "**SRI (`sha384`)** exact mechanics & why it fails mutable tags (`gtm.js`)",
      "Why **Tag Managers must NEVER run on `/checkout`** (Magecart)",
      "**Reachability-based `npm audit` triage** + SBOM + npm provenance"
    ],
    next: ["trusted-types-dom-sinks", "security-headers-csp", "mfe-partner-remote-checkout-sandbox"]
  },
  practice: {
    title: "5-point supply-chain defense",
    after: 1,
    points: [
      ["Install less & lock tight", "Prune deps, commit lockfile, **`npm ci --ignore-scripts`**, 3–7d cooldown."],
      ["Verify external bytes", "**SRI (`sha384` + `crossorigin`)** for immutable CDN files; self-host where possible."],
      ["Contain & triage", "No GTM on `/checkout`, sandbox widgets off-origin, **reachability-based `npm audit`**."]
    ]
  },
  senior: {
    layers: {
      title: "Frontend supply-chain defense stack",
      head: ["Vector", "Defense", "Prevents"],
      rows: [
        ["Malicious `postinstall`", "**`npm ci --ignore-scripts`**", "Token/key theft on CI & laptops"],
        ["Fresh hijacked release", "**3–7 day cooldown** (Renovate/npm)", "Zero-day npm worms"],
        ["Tampered CDN file", "**SRI (`sha384` + `crossorigin`)**", "Altered external JS executing"],
        ["Mutable vendor (`gtm.js`)", "**Ban off `/checkout`** + CSP + audit", "Magecart card skimming"],
        ["Noisy `npm audit`", "Reachability triage + **SBOM**", "Alert fatigue hiding real P0s"]
      ],
      note: "Combine **least-privilege CI (OIDC)** + **npm provenance** so build integrity stays verifiable."
    },
    groups: [
      [
        "Non-obvious operational rule",
        [
          ["Always pass **`crossorigin='anonymous'`** with `integrity`", "Without `crossorigin`, browsers **cannot verify** the CORS response bytes for SRI and refuse to execute the script."]
        ]
      ]
    ],
    measure: [
      "**Track:** direct/transitive dep count, reachable prod high/crit vulns (`0` SLA), 3rd-party script count on `/checkout` (target **`0` marketing tags**), and lockfile drift."
    ],
    code: {
      lang: "html",
      src: "<script\n  src=\"https://cdn.example.com/lib@1.2.3/app.min.js\"\n  integrity=\"sha384-oqVuAfXRKap7fdgcCY5uykM6+R9GqQ8K/uxy9rx7HNQlGYl1kPzQho1wx4JwY8wC\"\n  crossorigin=\"anonymous\"\n></script>",
      see: "If **1 single byte** changes on the CDN, the browser **refuses to execute it**."
    },
    add: "Senior engineers combine **`npm ci --ignore-scripts` + 3–7d release cooldown**, explain **SRI + `crossorigin` and why it fails mutable tags (`gtm.js`)**, **ban marketing tags on `/checkout`**, **sandbox untrusted widgets in cross-origin `<iframe>`s**, **triage `npm audit` by reachability** (+ **SBOM**), and protect **CI with short-lived OIDC + provenance**."
  },
  sources: [
    ["MDN: Subresource Integrity (SRI)", "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity"],
    ["OWASP: Third-Party JavaScript Management Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.html"],
    ["OWASP: NPM Security Best Practices (lockfiles, `--ignore-scripts`)", "https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html"]
  ],
  code: `// Generate a real SRI sha384 hash in Node.js during your build!
// (Using built-in pure logic stubbed cleanly for browser/Node Console safety)
function formatSriHeader(base64Sha384) {
  return \`integrity="sha384-\${base64Sha384}" crossorigin="anonymous"\`;
}

// Verify lockfile hygiene rule in CI
function checkInstallCommand(cmd) {
  const safe = cmd.includes("npm ci") && cmd.includes("--ignore-scripts");
  return safe ? "SAFE CI INSTALL" : "UNSAFE: use 'npm ci --ignore-scripts'";
}

console.log(formatSriHeader("abc123..."));
console.log(checkInstallCommand("npm install"));
console.log(checkInstallCommand("npm ci --ignore-scripts"));`,
  walk: [
    "`integrity='sha384-...'` **must** pair with `crossorigin='anonymous'` for cross-origin CDN scripts.",
    "`npm ci --ignore-scripts` prevents lockfile drift **and** blocks malicious **`postinstall`** scripts automatically.",
    "Remember: in real Node builds use `crypto.createHash('sha384').update(bytes).digest('base64')`!",
    "Keep SRI strictly for **immutable versioned files** — never mutable vendor URLs like `gtm.js`."
  ],
  blocks: {
    main: ["js", "SRI attribute formatter + CI install check"],
    intro: "Compare the **exact `.npmrc` hardening snippet** blocking accidental `postinstall` attacks:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Hardened project .npmrc baseline",
        src: "ignore-scripts=true\nmin-release-age=7   # wait 7 days before adopting fresh npm releases (pnpm/npm equivalent)",
        notes: [
          "Explicitly allowlist *only* the 1–2 packages that genuinely require native binary postinstall (e.g. `esbuild`, `sharp`)."
        ]
      }
    ]
  },
  demo: {
    read: "Before changing asset type on `pay.example/checkout`, predict which external script can safely use SRI and which breaks if you add an `integrity` hash.",
    controls: [
      { id: "target", label: "Asset (0=mutable GTM tag, 1=versioned CDN lib, 2=partner checkout widget)", min: 0, max: 2, value: 1 },
      { id: "protected", label: "Controls enabled? (0=none, 1=hardened)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.protected) return "<b class='is-bad'>Exposed.</b> Compromised CDN or vendor tag gets full origin DOM, cookies &amp; keystrokes (Magecart risk).";
      if (v.target === 0) return "<b class='is-warn'>No SRI (mutable).</b> Ban off <code>/checkout</code> &amp; <code>/login</code>, enforce strict CSP, restrict GTM editor access.";
      if (v.target === 1) return "<b class='is-good'>SRI protected.</b> <code>sha384</code> + <code>crossorigin='anonymous'</code> blocks 1-byte CDN tampering (self-hosting is even safer).";
      return "<b class='is-good'>Sandboxed.</b> Separate-origin <code>&lt;iframe&gt;</code> keeps partner code physically off your checkout origin.";
    }
  },
  exercises: [
    [
      "Why does adding **`integrity='sha384-...'`** to **`googletagmanager.com/gtm.js`** break your site?",
      "Does Google change the file at that URL?",
      "Mutable URL.",
      "**Yes.** Vendors silently update evergreen scripts at the **same URL** — the hash instantly mismatches and the browser **blocks the script**. Use SRI only on **immutable versioned files**."
    ],
    [
      "What is the **#1 defense** against a compromised npm package stealing AWS/SSH keys during **`npm install`**?",
      "What script hook runs automatically on install?",
      "Lifecycle scripts.",
      "**`--ignore-scripts`** (`ignore-scripts=true` in `.npmrc`) paired with **`npm ci`** + **3–7 day release cooldown**."
    ],
    [
      "`npm audit` reports 30 `'high'` vulnerabilities in a React app. Do you blindly run `npm audit fix --force`?",
      "What breaks AND how should you prioritize?",
      "Reachability triage.",
      "**No** `--force` introduces **breaking major upgrades**. Separate **`prod` runtime vs `dev`/build tools**, check **reachability from untrusted input**, fix real P0s first, and delete unused deps."
    ]
  ],
  myths: [
    ["Running `npm audit fix --force` keeps dependencies safe.", "False — causes **breaking major jumps** and ignores reachability. Triage **prod vs dev** carefully."],
    ["Put SRI hashes on every external `<script>` including `gtm.js` and `stripe.js`.", "False — breaks immediately when vendors silently update mutable URLs. SRI is for **immutable versioned files only**."],
    ["`npm install` and `npm ci` are interchangeable in CI.", "False — `npm ci` **enforces exact lockfile hashes** and fails on drift; `npm install` can silently resolve newer versions."],
    ["Committed lockfiles alone stop malicious npm packages.", "False — lockfiles don't stop **malicious `postinstall` scripts** on fresh installs. Add **`--ignore-scripts` + release cooldown**."],
    ["Marketing Tag Managers are harmless on checkout pages.", "False — GTM executes arbitrary JS (**Magecart** vector). Keep **marketing tags off `/checkout` and `/login`**."]
  ],
  mistakes: [
    "Leaving `ignore-scripts=false` and auto-merging brand-new npm versions within 1 hour of release.",
    "Putting `integrity` without `crossorigin='anonymous'` on cross-origin `<script>` tags.",
    "Allowing broad marketing team access to inject arbitrary JS on `/checkout`.",
    "Shipping 50 unused dependencies (unnecessary attack surface)."
  ],
  say: "On `pay.example/checkout`, I defend both build time and runtime. At build time, I prune dependencies, commit lockfiles, run `npm ci --ignore-scripts` so malicious `postinstall` hooks cannot steal secrets, wait 3–7 days before merging new releases, and triage `npm audit` by runtime reachability rather than running `--force`. At runtime, I add `sha384` SRI with `crossorigin='anonymous'` on immutable CDN files only (never mutable tags like `gtm.js`), keep marketing Tag Managers off `/checkout` and `/login`, and sandbox untrusted partner widgets inside separate-origin `iframe`s.",
  follow: [
    "In CI I also replace long-lived deploy tokens with short-lived OIDC credentials and look for npm provenance attestations when evaluating critical packages.",
    ["Why must **`crossorigin='anonymous'`** accompany **`integrity`**?", "Without CORS opt-in, browsers can't safely hash cross-origin script responses for SRI verification."],
    ["When should you **self-host** a third-party script instead of loading from a public CDN?", "When it's **small, immutable, and license allows** — removes an external CDN compromise vector AND unlocks faster HTTP/2 reuse + SRI."],
    ["What is **typosquatting**?", "Publishing a malicious package named `lodahs` or `axois` hoping developers mistype during `npm install`."],
    ["Why is a **3–7 day release cooldown** so effective?", "Most compromised npm releases are detected and **yanked within 24–72 hours** — waiting a few days dodges fresh worms automatically."]
  ],
  check: [
    ["What breaks if you add an `integrity='sha384-...'` hash to `googletagmanager.com/gtm.js` on `pay.example/checkout`?", "Google silently updates the file at that same URL; the hash mismatches immediately and the browser refuses to execute the script."],
    ["Why should you avoid blindly running `npm audit fix --force` when 40 'High' alerts appear?", "`--force` jumps major versions that break builds and ignores reachability; triage prod runtime vulns exposed to untrusted input ahead of dev-only linter tools."]
  ],
  quiz: [
    ["What goes wrong if you pass `integrity='sha384-...'` on a cross-origin CDN script without `crossorigin='anonymous'`?", "The browser cannot inspect CORS response bytes to verify the SHA-384 digest and refuses to run the script."],
    ["How does a 3–7 day dependency release cooldown reduce supply-chain risk on `pay.example/checkout`?", "Most hijacked npm releases are detected and pulled within 24–72 hours, so waiting avoids fresh zero-day worms automatically."],
    ["Why is keeping marketing Tag Managers off `/checkout` worth the friction with analytics teams?", "GTM executes arbitrary JavaScript in full origin context — one compromised vendor account turns into Magecart card skimming."],
    ["When should you choose a sandboxed cross-origin `iframe` over CSP alone for a partner widget?", "Whenever the widget is owned by an outside vendor — a separate origin isolates your DOM, cookies, and keystrokes completely."]
  ],
  keys: [
    "**Build-time:** prune deps, **`npm ci --ignore-scripts`**, committed lockfile, **3–7d cooldown**, least-priv OIDC.",
    "**Runtime immutable JS:** **SRI (`sha384` + `crossorigin`)** — or better yet, **self-host / bundle**.",
    "**Mutable 3rd-party JS (`gtm.js`):** no SRI — **ban off `/checkout`**, strict CSP, **sandbox widgets off-origin**.",
    "**Triage smart:** **`npm audit` by reachability** (no blind `--force`), emit **SBOM**, kill dead deps."
  ],
  moreKeys: [
    "Check **npm provenance** and **typosquatting** when adding new packages.",
    "The safest dependency is the one you **didn't install**."
  ],
  rule: "Install less, ignore install scripts, pin hashes where immutable, and keep outside scripts off checkout.",
  portal: {
    good: [
      "**Build-time:** prune deps, **`npm ci --ignore-scripts`**, 3–7d cooldown, reachability-based `npm audit` + SBOM.",
      "**Runtime:** **SRI (`sha384` + `crossorigin`)** on immutable files only; keep **GTM off `/checkout`**; sandbox widgets off-origin."
    ],
    code: {
      lang: "text",
      tags: ["security", "npm", "devops"],
      src: "npm ci --ignore-scripts  # exact lockfile SHA-512, blocks malicious postinstall!"
    }
  }
});
