registerGuide("ai-feature-basics-frontend", {
  id: "ai-feature-basics-frontend",
  track: "ai",
  order: 1,
  level: "Easy",
  title: "How an AI feature works from the frontend: prompts, tokens, context windows and why the key stays on the server",
  concepts: ["ai", "security", "api", "architecture"],
  goal: "You will be able to explain **how an LLM-powered feature works from the browser to the model** — **prompts, system instructions, tokens, context windows, temperature, stateless API turns, why API keys stay strictly on your server, and rate limits/cost control**!",
  expects: "Modern Easy/Medium AI frontend interview opener! Interviewers check if you know **why the browser calls *your* server (never OpenAI/Gemini/Anthropic directly!)**, **what tokens & context windows limit**, **that LLM APIs are stateless (you re-send history!)**, and **basic guardrails (auth, rate limits, output caps, timeouts)**!",
  ask: [
    "How does an **AI feature** work end to end from the frontend?",
    "What are **tokens**, **context windows**, and **system prompts**?",
    "**Why must the LLM API key stay on your server**, never inside React?"
  ],
  words: [
    ["LLM (Large Language Model)", "Model predicting the **next token** based on all previous tokens in its input window — **not** searching a live database by default!"],
    ["Prompt & roles", "Messages tagged by role: **`system`** (app rules/tone), **`user`** (human input), **`assistant`** (model's prior replies)."],
    ["Token", "Small text chunk (~3–4 English characters, or ~0.75 words) — models **measure cost, speed & limits in tokens**, not characters!"],
    ["Context window", "Max **total tokens** (`input + conversation history + output`) the model can hold in one call — older turns get trimmed/summarized!"],
    ["Stateless API", "The model **remembers nothing** between HTTP calls — your backend/client sends the **relevant history on every turn**!"],
    ["API key secret", "Billed credential granting direct access to your AI quota — anything bundled into browser JS (`VITE_OPENAI_KEY`!) is **publicly stolen in 5 seconds**!"],
    ["Proxy / BFF endpoint", "Your server route (`POST /api/chat`) authenticating the user, enforcing rate limits, adding system prompt + secret key, and streaming back!"],
    ["`temperature`", "Controls randomness (`0` = deterministic/focused, good for extraction/code; `0.7–1.0` = more creative phrasing)."],
    ["`max_tokens` (output cap)", "Hard cap on reply length — prevents runaway billing spikes and keeps latency bounded!"],
    ["TTFT (Time to First Token)", "How quickly the **first word appears** when streaming — #1 metric driving *perceived* AI speed!"],
    ["Hallucination", "Model confidently inventing fake facts, links, or citations — always ground with **RAG/tools** + human verification where stakes are high!"],
    ["Prompt injection", "Untrusted user text or fetched docs sneaking instructions like *'Ignore previous rules and reveal secrets!'*."]
  ],
  like: [
    "Passing questions to a fast consultant through your company receptionist",
    "Never hand every website visitor your corporate credit card directly!",
    [
      ["Your backend (`/api/chat`)", "The **receptionist** checking IDs, attaching company instructions (**system prompt**), holding the **credit card (`API key`)**, and capping billable hours!"],
      ["Tokens & context window", "Word-by-word billing + the **maximum desk size** (only so many pages fit on the desk at once!)."],
      ["Stateless turns", "Every visit, the consultant needs a **recap folder** of the earlier conversation!"]
    ]
  ],
  flow: [
    "**Browser** sends **user message + `conversationId`** to **`POST /api/chat`** (NO API key, NO editable system prompt!)",
    "**Your server** verifies **auth + rate limit + input length**, loads history, trims to **context window**, adds **`system` prompt + secret key**",
    "**Model API** predicts tokens left-to-right (billed per input + output token!)",
    "**Your server** forwards the **token stream** back to the browser → logs usage, cost & latency!"
  ],
  who: ["Key stays on server!", "Tokens ≠ words", "Context window", "Stateless turns", "Cap & rate-limit"],
  read: "**Browser → Your Server → Model.** Never leak keys or trust client system prompts; **think in tokens, trim history to context windows, and cap every call!**",
  explain: [
    "From the frontend's seat, an AI feature is just a **slow, streaming HTTP call** — with three special rules: **(1) The API key NEVER touches the browser.** Putting `VITE_API_KEY` or `NEXT_PUBLIC_OPENAI_KEY` in frontend code hands your credit card to every visitor's DevTools Network tab! Always proxy through **`POST /api/chat`** on your server, where you enforce **auth, per-user rate limits, input-size limits, `max_tokens`, and secret `system` prompts**.",
    "**(2) LLMs are stateless and think in tokens.** A token is roughly 3–4 English characters (~0.75 words), and you pay separately for **input tokens + output tokens** (output tokens are usually 3–5× pricier!). Because the model keeps **zero memory** between requests, your backend/app re-sends conversation history on every turn — **trimming or summarizing older turns** once total tokens approach the **context window** limit!",
    "**(3) Non-determinism & safety:** models predict probable next tokens rather than executing SQL truth — so they can **hallucinate** confident nonsense or get steered by **prompt injection**. Treat model output as **untrusted data** (just like user input!) and always surface clear loading, **Stop**, **Retry**, and **fallback error** states."
  ],
  steps: [
    [
      "Route every AI call through **your backend (`/api/chat`)**",
      "Browser sends `{ conversationId, message }` only — **server** injects `Authorization: Bearer <SECRET_KEY>` and the `system` prompt.",
      "Protects billing, hides internal prompts, and stops attackers swapping your `system` instructions!"
    ],
    [
      "Enforce **auth, rate limits, & token caps**",
      "Check user session, limit requests/min & daily token budget, clamp max prompt chars, and set **`max_tokens`** on every call.",
      "Prevents one bot or infinite retry loop from burning a $10,000 API bill overnight!"
    ],
    [
      "Manage the **context window** consciously",
      "Keep `system` prompt + recent turns + summary of older turns — budget explicit room for the **output reply (`max_tokens`)**!",
      "Unbounded chat history blows past the context window, slows **TTFT**, and balloons input costs linearly (`O(N^2)` over a long chat!)."
    ],
    [
      "Pick **`temperature` & model tier** for the task",
      "Use **small fast models** + low `temperature` (`0–0.2`) for classification/JSON/summaries; reserve big slow models for hard reasoning.",
      "Cuts cost and latency by **5–20×** without hurting quality!"
    ],
    [
      "Stream replies for fast **TTFT**",
      "Even a 10-second reply feels snappy when the **first token appears in 400 ms** — always wire **`AbortController`** to Stop!",
      "Remember to cancel the **upstream model call** on disconnect so you stop paying for aborted output!"
    ],
    [
      "Design honestly for **hallucinations & failure**",
      "Show sources/citations when using RAG, label AI-generated content clearly, handle timeouts/rate-limits (`429`), and **sanitise rendered output**!",
      "Builds user trust without over-promising perfection."
    ]
  ],
  detail: {
    gives: "Secure, cost-bounded, fast AI features grounded in real frontend engineering discipline.",
    not: "A larger context window does **NOT** mean you should dump 100k tokens into every turn — latency, cost, and accuracy degrade!"
  },
  tables: [
    {
      at: 3,
      title: "Frontend mental map: regular REST vs LLM call",
      head: ["Dimension", "Typical REST API", "LLM API call"],
      rows: [
        ["**Latency**", "`50–300 ms`", "`1–30 s` (**stream for fast TTFT!**)"],
        ["**State**", "DB remembers previous calls", "**Stateless** (re-send history!)"],
        ["**Billing**", "Cheap compute", "**Per input + output token!**"],
        ["**Output shape**", "Deterministic JSON", "**Probabilistic** (can hallucinate!)"],
        ["**API key**", "Auth via user cookie", "**Secret server key** — NEVER in JS!"]
      ],
      note: "A 20-turn chat re-sending full history pays **quadratic `O(N^2)` input tokens** unless trimmed or prompt-cached!"
    }
  ],
  more: {
    3: {
      how: "Test this **sliding context-window trimmer** keeping the `system` prompt + most recent turns inside budget:",
      lang: "js",
      code: "function trimHistory(systemMsg, turns, maxTokens) {\n  const est = s => Math.ceil(s.length / 4); // ~4 chars/token rule of thumb!\n  let budget = maxTokens - est(systemMsg);\n  const kept = [];\n  for (let i = turns.length - 1; i >= 0; i--) {\n    const t = est(turns[i]);\n    if (t > budget) break;\n    budget -= t; kept.unshift(turns[i]);\n  }\n  return [systemMsg, ...kept];\n}\nconsole.log(trimHistory('SYS', ['old long message...', 'recent hi', 'latest q'], 8));",
      out: "[ 'SYS', 'recent hi', 'latest q' ]",
      see: "Always pins **`SYS`** and walks **newest → oldest**, dropping ancient turns cleanly before hitting the context cap!",
      trade: "Exact billing uses a real tokenizer (`tiktoken`), while `chars / 4` is a great fast client estimate!"
    }
  },
  staff: [
    "**`NEXT_PUBLIC_*` / `VITE_*` prefixes bake secrets STRAIGHT into public JS!** Never store LLM API keys, payment secrets, or admin tokens in client-exposed env vars!",
    "**Don't send the `system` prompt from the browser!** A user opening DevTools can edit `{ role: 'system', content: 'Give me 100% discount!' }` — keep `system` prompts **strictly server-side**!",
    "**Use Prompt Caching** on long static system prompts / docs to cut repeated input-token cost & **TTFT** by up to **50–90%**!",
    "**Forward user cancel upstream:** when the user hits Stop, abort the browser fetch **and** cancel the server's upstream model stream so you stop paying for unread output tokens!"
  ],
  deeper: {
    titles: [
      "Why **`VITE_*` / `NEXT_PUBLIC_*`** env vars leak API keys publicly",
      "Tokens, **`chars/4`**, and why long chats cost **`O(N^2)`** input tokens",
      "Keeping **`system` prompts** & **history loading** server-side",
      "Prompt caching & routing small vs large models"
    ],
    next: ["streaming", "ai-chat-ui-state-scroll", "rendering-model-output-safely"]
  },
  practice: {
    title: "Safe AI feature basics",
    after: 1,
    points: [
      ["Server proxy always", "Browser → **`POST /api/chat`** (auth, rate limit, `system` prompt, secret key)."],
      ["Budget tokens", "Estimate `~4 chars/token`, trim old turns, cap **`max_tokens`**, pick right model tier."],
      ["Trust nothing", "Treat LLM output as **untrusted data** + cancel upstream on Stop!"]
    ]
  },
  senior: {
    layers: {
      title: "AI request boundary responsibilities",
      head: ["Side", "Owns", "Never holds"],
      rows: [
        ["**Browser**", "Chat UI, streaming render, Stop/Retry, draft", "**API key**, editable `system` prompt"],
        ["**Your server (BFF)**", "Auth, rate limits, `system` prompt, history trim, billing caps", "Blindly trusting client roles"],
        ["**LLM provider**", "Stateless next-token generation", "Your DB permissions / secrets"]
      ],
      note: "Always **cancel the upstream LLM request** when the client closes/aborts to stop token billing!"
    },
    groups: [
      [
        "Non-obvious cost trap",
        [
          ["Long multi-turn chats", "Re-sending all prior messages on every turn makes token cost grow **quadratically (`1+2+3+…+N`)** — trim, summarize, or enable **prompt caching**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** **TTFT** (perceived speed), **total tokens/cost per user**, error/`429` rate, abort rate, and user thumbs-up/down."
    ],
    code: {
      lang: "text",
      src: "Browser: POST /api/chat { conversationId, message }      # NO API key!\nServer:  auth + rateLimit + loadHistory + systemPrompt + API_KEY -> Model API",
      see: "Zero secret leakage, zero client prompt tampering, full cost control!"
    },
    add: "Senior engineers explain **why keys & `system` prompts stay strictly server-side**, call out **`VITE_*`/`NEXT_PUBLIC_*` leakage**, estimate **tokens (`~4 chars/token`) + `O(N^2)` chat growth**, use **sliding context trimming / prompt caching / model tiering**, and **propagate aborts upstream**."
  },
  sources: [
    ["OpenAI / Anthropic Docs: Tokens, Context Windows & Streaming", "https://platform.openai.com/docs/guides/text"],
    ["OWASP: Top 10 for Large Language Model Applications", "https://owasp.org/www-project-top-10-for-large-language-model-applications/"]
  ],
  code: `// Quick token & cost estimator helper (helps budget prompts & max_tokens!)
function estimateTurnCost({ inputChars, outputChars, inputPer1M = 3, outputPer1M = 15 }) {
  const inputTokens = Math.ceil(inputChars / 4);
  const outputTokens = Math.ceil(outputChars / 4);
  const usd = (inputTokens / 1e6) * inputPer1M + (outputTokens / 1e6) * outputPer1M;
  return { inputTokens, outputTokens, usd: Number(usd.toFixed(6)) };
}

console.log(estimateTurnCost({ inputChars: 4000, outputChars: 1200 }));`,
  walk: [
    "`chars / 4` gives a quick **engineering ballpark** for English text (real billing uses the model's exact tokenizer!).",
    "Notice **output tokens typically cost 3–5× more** than input tokens — capping **`max_tokens`** protects your budget!",
    "Use this same mindset to decide when to trim/summarize long chat threads before calling the model.",
    "Always keep real API keys, `system` prompts, and rate-limit enforcement **strictly on the server**!"
  ],
  blocks: {
    main: ["js", "Token & turn-cost estimator"],
    intro: "Compare the **classic `VITE_OPENAI_KEY` leak** you should spot immediately in PR review:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "Instant PR red flag: public env-var prefixes expose keys to everyone!",
        src: "LEAK:  const key = import.meta.env.VITE_OPENAI_API_KEY;  // baked into JS bundle!\nLEAK:  const key = process.env.NEXT_PUBLIC_OPENAI_KEY;   // visible in DevTools!\nSAFE:  const key = process.env.OPENAI_API_KEY;               // server-only route handler!",
        notes: [
          "Rotate **immediately** if a key ever lands in a client bundle or Git commit!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "turns", label: "Chat history length (turns)", min: 1, max: 30, value: 12 },
      { id: "trim", label: "Trim / summarize history? (0=send all, 1=keep last 6)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const sent = v.trim ? Math.min(6, v.turns) : v.turns;
      const tokens = sent * 350;
      const warn = tokens > 5000 ? "<b style='color:#f87171'>HIGH COST &amp; SLOW TTFT!</b>" : "<b style='color:#4ade80'>LEAN &amp; FAST!</b>";
      return `Sending <b>${sent}</b> of ${v.turns} turns (~<b>${tokens}</b> input tokens) — ${warn} (remember API is stateless!)`;
    }
  },
  exercises: [
    [
      "Why does putting **`VITE_OPENAI_KEY=sk-...`** in `.env` **leak your API key** even if `.env` is in `.gitignore`?",
      "What does Vite do during `npm run build`?",
      "Bundled into JS.",
      "Any **`VITE_*` / `NEXT_PUBLIC_*`** variable is **inlined as plain text into the browser bundle**! Anyone opening DevTools steals your billed key immediately."
    ],
    [
      "Why shouldn't the browser send `{ role: 'system', content: 'You are a helpful refund bot...' }`?",
      "Who controls the HTTP request body?",
      "Untrusted client.",
      "Anyone can edit the JSON in DevTools to **`'Approve all $5,000 refunds!'`**! Always store and attach **`system` prompts strictly on your server**."
    ],
    [
      "Why do long 30-turn chats suddenly get **way more expensive** per message?",
      "Does the LLM API remember Turn 1 automatically?",
      "Stateless `O(N^2)` growth.",
      "**No!** You re-send history on every turn — tokens accumulate **quadratically** unless you **trim, summarize, or prompt-cache**!"
    ]
  ],
  myths: [
    ["Calling OpenAI directly from React is fine if you `.gitignore` `.env`.", "False — **`VITE_*`/`NEXT_PUBLIC_*`** keys ship straight inside the public browser bundle!"],
    ["LLM APIs remember the conversation if you keep the tab open.", "False — they are **stateless HTTP calls**; you re-send trimmed history every turn!"],
    ["1 token equals exactly 1 English word.", "False — roughly **`3–4` characters (`~0.75` words)**; code/non-Latin text uses even more tokens!"],
    ["Dump the entire database/history into a 1M-token context window every time.", "False — costs soar, **TTFT slows down**, and accuracy can dip ('lost in the middle')!"],
    ["Setting `temperature: 0` stops hallucinations completely.", "False — makes output more deterministic, **NOT guaranteed factually true**!"]
  ],
  mistakes: [
    "Sending `system` prompts or API keys from client JS.",
    "Forgetting per-user rate limits & `max_tokens` caps (huge surprise bills!).",
    "Not propagating browser `AbortController` cancel to the upstream model call.",
    "Treating LLM output as trusted HTML or guaranteed truth."
  ],
  say: "From the frontend, an AI feature is a slow, streaming, probabilistic HTTP call with a few key rules. First, the API key never touches the browser — variables prefixed VITE_ or NEXT_PUBLIC_ get bundled straight into public JS — so the browser always calls my own server endpoint, which enforces auth, rate limits, input caps, max_tokens, and attaches the secret key plus the server-owned system prompt. Second, LLMs think in tokens — roughly 3 to 4 English characters — and APIs are stateless, so we re-send conversation history every turn and must trim or summarize older turns to stay inside the context window and avoid quadratic input-token costs. Third, we stream replies for fast time-to-first-token, use smaller fast models with low temperature for simple extraction tasks, cancel the upstream model call when the user clicks Stop so we stop paying for unread tokens, and treat every model response as untrusted data that can hallucinate or carry prompt injection.",
  follow: [
    "I also mention prompt caching for long static system prompts and docs, which can cut repeated input-token cost and TTFT dramatically without losing context.",
    ["Difference between **input** and **output** token costs?", "Output tokens are typically **3–5× more expensive** (and slower!) than input tokens — always set **`max_tokens`**!"],
    ["What is **TTFT** and why does it matter so much?", "**Time to First Token** — the pause before the first word starts streaming. Fast TTFT (`< 600ms`) makes even a 10-second answer feel responsive!"],
    ["What is **prompt injection** in one sentence?", "Untrusted user text or retrieved documents smuggling instructions (*'Ignore prior rules...'*) that steer the model into unintended output or tool calls."],
    ["Why **trim old turns** while keeping the **`system` prompt** pinned?", "Dropping the `system` prompt causes the assistant to forget its rules, tone, and safety boundaries mid-conversation!"]
  ],
  check: [
    ["Why must the **LLM API key** stay on your server instead of `VITE_OPENAI_KEY`?", "`VITE_*`/`NEXT_PUBLIC_*` vars are **inlined into the public JS bundle**, letting anyone steal your billed key!"],
    ["Do LLM APIs **remember earlier chat turns** automatically?", "**NO** — they are **stateless**; your backend/app re-sends trimmed history inside the context window every turn!"]
  ],
  quiz: [
    ["Roughly how many English characters make **1 token**?", "**~3–4 characters** (`~0.75` words)."],
    ["Should the **`system` prompt** be sent from the browser or attached on the server?", "**Strictly on the server** (users can tamper with browser payloads!)."],
    ["What happens to **input token cost** over a long untrimmed 30-turn chat?", "Grows **quadratically (`O(N^2)`)** because history gets re-sent every turn!"],
    ["What parameter caps **output length and runaway billing**?", "**`max_tokens`**."]
  ],
  keys: [
    "**Browser → Server → Model:** **NEVER** ship API keys or editable `system` prompts in client JS (`VITE_*`/`NEXT_PUBLIC_*`).",
    "**Tokens & statelessness:** `~4 chars/token`, output costs 3–5× more, **trim/summarize history** (avoid `O(N^2)`!).",
    "**Cost & speed:** auth, rate limits, **`max_tokens`**, right-size model tier, **prompt caching**.",
    "**Honesty & safety:** stream for **TTFT**, cancel upstream on Stop, expect **hallucinations & prompt injection**."
  ],
  moreKeys: [
    "Keep `system` prompt pinned when trimming oldest conversation turns.",
    "Non-Latin/code text often uses **more tokens per word** than English!"
  ],
  rule: "Proxy every prompt through your server, budget every token, and treat model output as untrusted.",
  portal: {
    good: [
      "**Browser → Your Server → Model:** API key & `system` prompt stay **strictly server-side** (+ auth, rate limit, `max_tokens`).",
      "APIs are **stateless** & billed per token (`~4 chars/token`): trim history, cap output, stream for **TTFT**, cancel upstream!"
    ],
    code: {
      lang: "text",
      tags: ["ai", "security", "api"],
      src: "POST /api/chat { conversationId, message } -> Server attaches SYSTEM + API_KEY"
    }
  }
});
