registerGuide("ai-latency-cost-a11y-eval", {
  id: "ai-latency-cost-a11y-eval",
  track: "ai",
  order: 6,
  level: "Hard",
  title: "Making AI features fast, affordable, accessible and trustworthy: latency, cost, a11y and evaluation",
  concepts: ["ai", "performance", "accessibility", "observability"],
  goal: "You will be able to **ship production AI features that stay fast, cheap, accessible, and measurably trustworthy** — optimizing **TTFT & model routing + prompt caching + semantic/exact caching**, **screen-reader-safe streaming a11y**, **trust UX (citations, uncertainty, feedback)**, and **offline eval sets + online telemetry (no vibe-checking!)**!",
  expects: "Senior/Staff AI-product capstone question! Interviewers listen for **balanced production craft across all 4 pillars**: **(1) Speed** (streaming TTFT, optimistic states, model tiering), **(2) Cost** (`max_tokens`, prompt caching, abort upstream, rate limits), **(3) A11y** (calm `aria-live`, keyboard nav, contrast, focus!), and **(4) Trust & Evals** (golden eval dataset, LLM-as-judge caveats, citations, thumbs up/down + retry rate!)!",
  ask: [
    "How do you make an AI feature **fast and affordable** in production?",
    "How do you make a **streaming AI interface accessible** to screen-reader and keyboard users?",
    "How do you **evaluate** whether a prompt or model change actually **improved quality** (beyond 'looks good to me')?"
  ],
  words: [
    ["TTFT & TPS", "**TTFT** (Time to First Token — perceived start speed) and **TPS** (Tokens Per Second — reading comfort speed)."],
    ["Model routing (tiering)", "Sending simple intents (classify, summarize, extract) to a **cheap fast model** (`10×` cheaper!), reserving flagship models for hard reasoning!"],
    ["Prompt caching", "Provider-side caching of repeated long prefixes (`system` prompt + docs) — cuts **input cost & TTFT by 50–90%**!"],
    ["Semantic / exact cache", "Caching deterministic queries (e.g., *'Return policy?'*) via normalized key or embedding similarity (**respecting user permissions!**)."],
    ["Output cap & slim prompts", "Trimming bloated few-shot examples & setting `max_tokens` — output tokens cost **3–5× more** than input!"],
    ["Cancel-on-abort billing", "Forwarding browser Stop/close signals straight to the upstream model SDK so you stop paying for unread tokens."],
    ["Accessible streaming (`aria-live`)", "Never dump every token into `aria-live='polite'`! Announce **'Generating response…'** once, then **'Response ready'** (plus clear `aria-busy` & Skip/Stop focus!)."],
    ["Trust UX & citations", "Inline clickable **source citations** (RAG), visible **AI-generated label**, easy **Copy / Edit / Regenerate**, honest **uncertainty / Undo**."],
    ["Golden eval dataset", "Curated set of **50–500 real user inputs + expected criteria / edge cases** run in CI on every prompt or model change!"],
    ["LLM-as-a-judge", "Using a strong model + strict rubric to grade eval outputs at scale — **calibrate regularly against human labels**!"],
    ["Online quality signals", "Real user behavior metrics: **thumbs up/down**, **edit/copy rate**, **immediate Regenerate rate**, **Stop/abandon rate**, and **task completion**!"],
    ["Regression gate (no vibe-check)", "Blocking prompt/model swaps in CI if eval score drops or **p95 TTFT / cost-per-task** blows budget!"]
  ],
  like: [
    "Running a busy restaurant kitchen: fast ticket time, right-sized portions, clear menus, and taste tests",
    "Never let a chef swap recipes silently in production based on one quick bite!",
    [
      ["Model routing + prompt cache", "Using the **fast prep cook** for salads (**cheap, instant**) and saving the **head chef** for the signature steak!"],
      ["Calm `aria-live` a11y", "Saying *'Your order started'* and *'Your order is ready'* — **not** shouting every carrot chop aloud!"],
      ["Golden eval set", "A **standard 100-dish taste test** before switching suppliers — beats guessing on 2 random plates!"]
    ]
  ],
  flow: [
    "**Fast:** stream for **low TTFT**, **route simple tasks to small models**, **prompt-cache static prefixes**, **prefetch/skeleton** UI",
    "**Affordable:** cap **`max_tokens`**, trim chat history, **rate-limit**, **cancel upstream on Stop**, **exact/RAG cache** (permission-scoped!)",
    "**Accessible:** calm **start/done `aria-live`**, **`aria-busy`**, keyboard **Stop/Copy/Focus**, `prefers-reduced-motion` (no twitchy cursors!)",
    "**Trustworthy & Evaluated:** inline **citations**, honest **AI disclaimer + human edit**, **golden eval set in CI**, online **copy / regen / thumbs** telemetry!"
  ],
  who: ["TTFT + Model tiering", "Prompt cache", "Calm `aria-live`", "Citations + Edit", "Golden eval set"],
  read: "**Route cheap models first, cache static prefixes, cancel aborted streams, keep screen-reader updates calm, show sources, and NEVER ship prompt changes on vibe-checks!**",
  explain: [
    "**Fast & Affordable go hand in hand:** every extra token costs **both latency AND money** (and output tokens cost **3–5× more** than input!). Hit **TTFT** first with streaming + **model routing** (send routing, summaries, & JSON extraction to a tiny fast model — cutting cost/latency **10×**!). Add **prompt caching** for long static system prompts/docs (up to 90% cheaper input tokens!), **trim/summarize long chat history**, cap **`max_tokens`**, enforce **per-user budgets/rate limits**, and **cancel upstream on Stop/navigate**! (**Cache safety note:** never share cached AI answers across tenants/users with different permissions!)",
    "**Accessible AI UI:** streaming breaks naive screen readers if you slap `aria-live='polite'` onto a fast token container — VoiceOver/NVDA will endlessly interrupt itself! Instead: set **`aria-busy='true'`** on the thread, announce **`'Generating response…'`** once in a visually-hidden status region, announce **`'Response complete'`** when done (so users navigate cleanly to the full message!), keep **Stop** keyboard-reachable and **focus-safe** (when Stop disappears, don't strand focus!), and disable blinking/pulsing cursors under **`prefers-reduced-motion`**.",
    "**Trustworthy & Evaluated (no vibe-checks!):** users trust AI when they can **verify and override** it — attach **clickable RAG citations**, label AI content clearly, make **Edit / Regenerate / Undo** effortless, and express uncertainty honestly. Behind the scenes, replace *'I tried 3 prompts and it looked good!'* with a **golden eval dataset (50–500 real + adversarial prompts)** scored automatically in CI (deterministic checks + calibrated LLM-as-judge) paired with **online metrics**: **Copy/Accept rate, immediate Regenerate rate, Stop/abandon rate, and thumbs up/down**!"
  ],
  steps: [
    [
      "Speed up **perceived & real latency** (`TTFT` + routing)",
      "Stream tokens immediately; **route simple/high-volume tasks to small fast models**; use **prompt caching** on long static prefixes; show instant optimistic user bubble.",
      "Often cuts **latency 3–5×** and **cost 5–15×** simultaneously!"
    ],
    [
      "Cap **cost & blast radius** rigorously",
      "Set **`max_tokens`**, trim/summarize chat history, enforce **per-user rate/spend limits**, **abort upstream** on Stop/unmount, and use **exact caching** *only* for non-private public answers.",
      "Prevents runaway `O(N^2)` chats, bot abuse, and surprise end-of-month API bills."
    ],
    [
      "Build **calm, screen-reader-friendly streaming a11y**",
      "Use a separate `sr-only` `role='status'` announcing **Start** and **Done** (NOT every token!), keep **Stop/Copy/Retry** semantic `<button>`s with clear `aria-label`s, restore focus cleanly when streaming ends, honor **`prefers-reduced-motion`**.",
      "Makes streaming chat usable instead of chaotic for VoiceOver/NVDA & keyboard users!"
    ],
    [
      "Design **trust UX** so users stay in control",
      "Inline **source citations** (verify against real docs!), honest **'AI-generated — double-check critical details'**, **one-click Edit / Accept / Reject / Undo**, and graceful fallback when unsure (`'I don't have enough context'`).",
      "Turns opaque magic into a reliable tool people actually trust in high-stakes work."
    ],
    [
      "Replace vibe-checking with a **golden eval suite** in CI",
      "Curate **50–500 real + edge + prompt-injection cases**; run deterministic checks (valid JSON, citations present, latency, cost) + **human-calibrated LLM-as-judge** on every prompt/model PR.",
      "Catches silent prompt regressions (e.g., fixing tone broke JSON schema on 15% of inputs!)."
    ],
    [
      "Monitor **online quality, latency & cost together**",
      "Track **`p50`/`p95` TTFT**, **cost per successful task**, **thumbs up/down**, **Copy/Accept %**, **immediate Regenerate %**, and **hallucination/safety reports**.",
      "A sharp jump in **immediate Regenerate %** flags bad model quality even when zero users click thumbs-down!"
    ]
  ],
  detail: {
    gives: "Sub-second TTFT, predictable unit economics, genuinely accessible streaming, and measurable quality across prompt/model upgrades.",
    not: "**LLM-as-a-judge** is biased (prefers longer answers / its own style!) — always **calibrate against real human spot-checks**!"
  },
  tables: [
    {
      at: 6,
      title: "The 4 production AI pillars & metrics",
      head: ["Pillar", "Top lever", "Key metric"],
      rows: [
        ["**Speed**", "Stream + **model routing** + prompt caching", "**`p95` TTFT** (`< 600–1200ms`)"],
        ["**Cost**", "Small models, `max_tokens`, trim history, abort upstream", "**Cost per successful task**"],
        ["**Accessibility**", "Calm start/done `aria-live`, focus return, `reduced-motion`", "Keyboard/SR flow audit pass"],
        ["**Trust & Quality**", "Citations, golden evals, Undo/Edit, online feedback", "**Eval pass %, Accept %, Regen %**"]
      ],
      note: "**Cost per *successful* task** beats cost per call — a dirt-cheap model users retry 4× costs **more** AND hurts UX!"
    }
  ],
  more: {
    5: {
      how: "Compare **online quality signals** — notice implicit feedback catches far more than thumbs-down alone!",
      lang: "js",
      code: "function summarizeQuality({ total, copied, regenerated, thumbsDown, errors }) {\n  return {\n    acceptRate: Math.round((copied / total) * 100) + '%',\n    regenRate: Math.round((regenerated / total) * 100) + '%',\n    explicitNeg: Math.round((thumbsDown / total) * 100) + '%',\n    errorRate: Math.round((errors / total) * 100) + '%',\n  };\n}\nconsole.log(summarizeQuality({ total: 200, copied: 112, regenerated: 48, thumbsDown: 6, errors: 2 }));",
      out: "{ acceptRate: '56%', regenRate: '24%', explicitNeg: '3%', errorRate: '1%' }",
      see: "Only **3%** clicked thumbs-down, yet **24% immediately regenerated** — implicit signals catch silent quality drops **8× faster!**",
      trade: "Remember copy/accept rates also vary by task (Q&A vs code generation) — compare **relative to your baseline**!"
    }
  },
  staff: [
    "**Don't forget permission-scoped caches!** If you cache RAG/AI answers across users, **include tenant/ACL scope inside the cache key** — or User B receives a cached answer summarized from User A's private doc!",
    "**Don't measure `$/token` alone — measure `$/successful task`!** Switching to a cheaper model that halves accuracy and doubles retries **destroys trust AND raises total cost**!",
    "**Beware LLM-as-a-judge verbosity bias:** automated model judges systematically give higher scores to **longer, more confident-sounding** answers even when inaccurate! Pair with deterministic checks + periodic human review!",
    "**Zero focus traps when `Stop` turns into `Send`:** if keyboard focus sits on the **`Stop`** button when the reply completes and `Stop` unmounts, move/keep focus safely on **`Send`** (or `Copy`) so focus isn't lost to `<body>`!"
  ],
  deeper: {
    titles: [
      "**Model routing + prompt caching** vs permission-scoped answer caches",
      "**Calm screen-reader streaming** (start/done `role='status'`, focus preservation!)",
      "**Implicit quality signals** (`Regenerate %`, `Accept/Copy %` vs thumbs-down)",
      "**Golden eval suites** & calibrating **LLM-as-a-judge verbosity bias**"
    ],
    next: ["ai-feature-basics-frontend", "streaming", "structured-output-tool-calls-gen-ui"]
  },
  practice: {
    title: "Production AI launch checklist",
    after: 1,
    points: [
      ["Fast & cheap", "Stream **TTFT**, **small-model routing**, **prompt caching**, `max_tokens`, **abort upstream**."],
      ["Accessible", "Calm **Start / Done `aria-live`** (NOT per token!), preserve focus when Stop ends, `reduced-motion`."],
      ["Trustworthy", "**Citations + Undo**, **50–500 golden evals** in CI, track **Accept % & Regen %**!"]
    ]
  },
  senior: {
    layers: {
      title: "Production AI quality gates",
      head: ["Gate", "Runs where", "Prevents"],
      rows: [
        ["**Unit/Schema eval**", "CI (PR)", "Broken JSON, missing citations, injection"],
        ["**Golden eval (50–500 cases)**", "CI (prompt/model PRs)", "Silent vibe-check regressions"],
        ["**Human calibration**", "Weekly sample", "LLM-as-judge verbosity/style bias"],
        ["**Canary online telemetry**", "Prod (`TTFT`, `Regen %`, `$/task`)", "Real-user cost/quality spikes"]
      ],
      note: "Always scope **semantic/answer caches by tenant & user ACL** to prevent cross-user data leaks!"
    },
    groups: [
      [
        "Non-obvious a11y bug",
        [
          ["Focus stranded when `Stop` unmounts", "Keyboard user clicks `Stop` → stream finishes → `Stop` swaps to `Send` → **focus vanishes to `<body>`** unless kept on the persistent button wrapper!"]
        ]
      ]
    ],
    measure: [
      "**Track:** `p95` **TTFT**, **cost per *successful* task**, **eval pass %**, **Accept/Copy %**, **immediate Regenerate %**, and SR/keyboard pass."
    ],
    code: {
      lang: "html",
      src: "<div role=\"status\" aria-live=\"polite\" class=\"sr-only\">\n  {status === 'streaming' ? 'Generating response…' : status === 'complete' ? 'Response complete.' : ''}\n</div>",
      see: "Screen readers hear **calm start/done updates** — never shouted token-by-token spam!"
    },
    add: "Senior engineers balance **speed (`TTFT`, routing, prompt caching)**, **cost (`max_tokens`, upstream abort, `$/successful task`, ACL-safe caching)**, **a11y (calm start/done `aria-live`, focus preservation when `Stop` ends, `reduced-motion`)**, and **trust/evals (citations, golden eval sets, LLM-judge bias calibration, implicit `Regen %` telemetry)**."
  },
  sources: [
    ["OpenAI / Anthropic Docs: Evaluation Best Practices & Prompt Caching", "https://platform.openai.com/docs/guides/evals"],
    ["W3C WAI-ARIA: `aria-live` & Status Messages", "https://www.w3.org/WAI/ARIA/apg/patterns/alert/"],
    ["Google PAIR: People + AI Guidebook (Trust, Citations & Feedback)", "https://pair.withgoogle.com/guidebook/"]
  ],
  code: `// Model-router & eval-gate helper (right-size cost + prevent vibe-check regressions!)
function routeModel(task) {
  if (["classify", "summarize_short", "extract_json"].includes(task)) {
    return { tier: "small-fast", estCostMultiplier: 1 };
  }
  return { tier: "flagship-reasoning", estCostMultiplier: 10 };
}

function canShipPromptChange({ baselinePass, candidatePass, p95TtftMs, budgetMs = 1500 }) {
  if (candidatePass < baselinePass) return "BLOCK: quality regression";
  if (p95TtftMs > budgetMs) return "BLOCK: TTFT budget exceeded";
  return "ALLOW: canary rollout";
}

console.log(routeModel("classify"));
console.log(canShipPromptChange({ baselinePass: 0.88, candidatePass: 0.84, p95TtftMs: 900 }));`,
  walk: [
    "`routeModel` cuts cost & latency **10×** on simple high-volume tasks while keeping flagship models for hard reasoning.",
    "`canShipPromptChange` blocks prompt/model PRs that regress **golden eval pass rate** or blow **p95 TTFT budget**.",
    "Always pair automated grading with **periodic human calibration** and **online implicit signals (`Regen %`, `Accept %`)**!",
    "Keep user-scoped **ACL/tenant keys** on any shared semantic/answer cache."
  ],
  blocks: {
    main: ["js", "Model router + CI eval regression gate"],
    intro: "And remember the **exact `aria-live` pattern** keeping screen readers calm during streaming:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Accessible streaming status vs noisy token-spam anti-pattern",
        src: "BAD:  <div aria-live=\"polite\">{streamingTokens}</div>   # interrupts 30x/sec!\nGOOD: <div role=\"status\" class=\"sr-only\">Generating... / Response complete.</div>\n      <article aria-busy={isStreaming}>{streamingTokens}</article>",
        notes: [
          "Also keep **focus stable** when `Stop` switches back to `Send`!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "routing", label: "Model routing + prompt cache? (0=flagship all, 1=routed+cached)", min: 0, max: 1, value: 1 },
      { id: "evals", label: "CI golden evals? (0=vibe-check, 1=50-500 cases)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const cost = v.routing ? "<b style='color:#4ade80'>~6–10× cheaper &amp; faster TTFT</b> (small models + cached prefixes!)" : "<b style='color:#f87171'>10× pricier &amp; slower</b> (flagship model for simple tags!)";
      const qual = v.evals ? "<b style='color:#4ade80'>Measurable quality</b> (eval gate + human-calibrated judge + Regen %)" : "<b style='color:#fbbf24'>Vibe-check risk!</b> Silent regressions slip straight to prod!";
      return `Cost/Speed: ${cost}<br>Quality: ${qual}`;
    }
  },
  exercises: [
    [
      "Why shouldn't you wrap a streaming chat reply directly in **`aria-live='polite'`**?",
      "What does VoiceOver/NVDA do every time text mutates?",
      "Constant interruption.",
      "It **re-announces or interrupts constantly** on every token burst! Instead announce **`'Generating…'`** and **`'Response complete'`** once via a separate `sr-only` **`role='status'`**!"
    ],
    [
      "Only **2%** of users click thumbs-down after a prompt update — does that mean quality didn't drop?",
      "What *implicit* user signals move much faster?",
      "Regenerate / Accept %.",
      "**No!** Almost nobody clicks thumbs-down — watch **immediate `Regenerate %`**, **Copy/Accept %**, and **Stop/abandon rate**!"
    ],
    [
      "What **security bug** hides inside adding a **shared semantic cache** for RAG/AI answers?",
      "What if User A has access to private HR docs and User B doesn't?",
      "Cross-user leak!",
      "A cache hit can return **User A's private summary to User B**! Always include **tenant/ACL permission scope** in the cache key (or only cache public docs)."
    ]
  ],
  myths: [
    ["Ship the flagship largest model for every single AI task.", "False — **model routing** sends simple tasks to small fast models for **10× lower cost & latency**!"],
    ["Measure efficiency solely by `$/token`.", "False — measure **`$/successful task`** (cheap retries cost more and frustrate users!)."],
    ["Testing 3 prompts manually ('looks good!') is enough before swapping models.", "False — run a **50–500 case golden eval suite** in CI before every prompt/model change!"],
    ["LLM-as-a-judge is completely unbiased.", "False — systematically favors **longer, wordier answers**! Calibrate regularly against **human labels**."],
    ["Wrap streaming text in `aria-live='polite'` for full accessibility.", "False — creates chaotic speech spam; announce **Start & Done** calmly instead!"]
  ],
  mistakes: [
    "Leaving Stop button un-focused or losing keyboard focus when Stop transforms into Send.",
    "Sharing semantic AI caches across users with different document permissions.",
    "Forgetting blinking-cursor checks under `prefers-reduced-motion`.",
    "Ignoring implicit feedback (`Regenerate %`, `Accept %`, `Stop %`)."
  ],
  say: "To make AI features fast, affordable, accessible, and trustworthy in production, I manage four pillars together. For speed and cost, I stream for fast time-to-first-token, route simple tasks like classification or extraction to small fast models that are up to 10x cheaper, enable prompt caching on static system prefixes, cap max_tokens, trim long histories, forward browser aborts upstream, and scope any shared answer cache strictly by tenant and ACL permissions — measuring cost per successful task rather than just cost per token. For accessibility, I never wrap rapid token bursts in aria-live; instead I announce start and completion calmly via a separate sr-only role='status' region, keep Stop and Copy keyboard-reachable without stranding focus when streaming ends, and honor prefers-reduced-motion. For trust and quality, I surface inline source citations, clear AI labels, and easy Edit or Undo controls — and replace vibe-checking with a 50-to-500-case golden eval suite in CI calibrated against human labels, monitored online via implicit signals like immediate Regenerate rate and Copy/Accept rate alongside thumbs-down.",
  follow: [
    "And when calibrating automated LLM-as-a-judge graders, I watch specifically for verbosity bias — models tend to reward longer, more confident-sounding replies even when a concise answer is more accurate.",
    ["Why **implicit signals** (`Regen %`, `Copy %`) beat thumbs-down alone?", "Most users rarely click explicit feedback buttons — a jump in **immediate Regenerate %** detects degraded quality **5–10× sooner**!"],
    ["How do you prevent **losing keyboard focus** when `Stop` switches to `Send`?", "Keep focus inside the **persistent submit/stop button container** or restore focus deliberately when streaming concludes."],
    ["What is **prompt caching**?", "Provider caches the computed KV-state of a repeated long prefix (like system prompt + docs), slashing **input cost & TTFT by 50–90%**!"],
    ["Why include **tenant/ACL** in any shared AI answer cache?", "Prevents leaking a private summarized answer from User A's permissions straight to unauthorized User B!"]
  ],
  check: [
    ["Should you evaluate **cost per token** or **cost per *successful* task**?", "**Cost per *successful* task** (a cheap model retried 4× costs more and hurts UX!)."],
    ["How should **`aria-live`** announce a **streaming AI reply**?", "Announce **start** (`'Generating…'`) and **done** (`'Response complete'`) **once** — NOT every single token!"]
  ],
  quiz: [
    ["Name **2 techniques** cutting both AI **latency AND cost** dramatically.", "**Model routing** (small models for easy tasks) and **prompt caching** (static prefixes)!"],
    ["What replaces **vibe-checking** when changing prompts or models?", "A **golden eval dataset (50–500 cases)** run in CI (+ online `Regen %` / `Accept %` telemetry!)."],
    ["What bias commonly affects **LLM-as-a-judge** graders?", "**Verbosity bias** (preferring longer, confident-sounding replies — calibrate against humans!)."],
    ["Why must **shared AI caches** include **tenant/ACL scope**?", "Prevents leaking **User A's private docs** into **User B's cached answer**!"]
  ],
  keys: [
    "**Fast & affordable:** stream **TTFT**, **model routing**, **prompt caching**, `max_tokens`, **abort upstream**, **`$/successful task`**.",
    "**Accessible streaming:** calm **Start/Done `role='status'`**, preserve focus on Stop→Send, `prefers-reduced-motion`.",
    "**Trust UX:** **source citations**, clear AI label, honest uncertainty, **Edit / Regenerate / Undo**.",
    "**No vibe-checks:** **golden eval set** in CI, calibrated LLM-judge, track **`Accept %` & `Regen %`**!"
  ],
  moreKeys: [
    "Include **tenant/ACL** in any shared RAG or semantic answer cache key.",
    "Track **p95 TTFT** alongside error rate and eval pass rate."
  ],
  rule: "Use the smallest model that passes your evals, announce streaming calmly, show sources, and measure what users actually accept.",
  portal: {
    good: [
      "**Fast & cheap:** stream TTFT, **model routing**, **prompt caching**, `max_tokens`, upstream abort, **`$/successful task`**.",
      "**A11y & trust:** calm **Start/Done `aria-live`**, citations, **50–500 golden evals** in CI, track **`Accept %` & `Regen %`**!"
    ],
    code: {
      lang: "html",
      tags: ["ai", "performance", "accessibility"],
      src: "<div role=\"status\" aria-live=\"polite\" class=\"sr-only\">{statusLabel}</div>"
    }
  }
});
