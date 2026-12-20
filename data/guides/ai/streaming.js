registerGuide("streaming", {
  id: "streaming",
  track: "ai",
  order: 2,
  level: "Medium",
  title: "How do you stream a model’s reply into the page?",
  concepts: ["ai", "async", "networking", "security"],
  goal: "You will be able to **stream an LLM reply smoothly into the DOM token by token** — using **`fetch()` + `ReadableStream` + `TextDecoder({ stream: true })`**, handling **split UTF-8 & SSE chunk boundaries**, **cancelling upstream via `AbortController`**, **throttling renders (`rAF`)**, **keeping partial text on mid-stream errors**, and **rendering safely**!",
  expects: "Must-know AI frontend implementation question! Interviewers watch for **why `fetch` + `ReadableStream` beats native `EventSource` (`POST` + custom headers + `AbortController`!)**, **buffering incomplete SSE lines across chunks**, **`TextDecoder` `{ stream: true }` for split multi-byte UTF-8 emojis**, **propagating client abort upstream to stop billing**, and **keeping partial answers on error**!",
  ask: [
    "How do you **stream a model's reply** into a web page in real time?",
    "What **subtle chunk-splitting bugs** happen when reading `response.body.getReader()`?",
    "Why use **`fetch()` streaming** instead of **`EventSource`**, and how does **Stop** work?"
  ],
  words: [
    ["`ReadableStream` + `getReader()`", "Web Streams API letting you read HTTP response **bytes as they arrive** chunk by chunk!"],
    ["`TextDecoder` **`{ stream: true }`**", "Decodes UTF-8 bytes safely — holds **half an emoji / CJK byte sequence** until the next chunk arrives (prevents `�` garbling!)."],
    ["Chunk boundary ≠ message boundary", "A single TCP chunk can hold **half of an SSE line** or **3 JSON lines stuck together** — **always buffer until `\\n\\n` / `\\n`!**"],
    ["SSE framing (`data: ...`)", "Simple text-stream format (`data: {\"text\":\"Hi\"}\\n\\n` ending with `[DONE]`) parsed line-by-line from the buffer."],
    ["`fetch()` vs `EventSource`", "`EventSource` is **`GET`-only** & has **no custom `Authorization` headers**. **`fetch()`** handles `POST` prompt bodies, auth headers & `AbortController`!"],
    ["`AbortController` (Stop button)", "Cancels the browser stream **AND** closes the connection so the **server aborts the upstream LLM call** (stops billing!)."],
    ["Render batching (`rAF` / `50ms`)", "Buffering fast 100-token/sec bursts and flushing once per **`requestAnimationFrame` (~16ms)** so React & markdown parsing don't stutter!"],
    ["TTFT (Time to First Token)", "Time from clicking Send to seeing the **very first token** — reason #1 we stream instead of buffering!"],
    ["Partial preservation", "If the stream dies at 60%, **keep the partial text** + show a calm inline **Retry / Error** banner — **never wipe it blank!**"],
    ["Clean `res.ok` check first", "If your server returns **`429` or `500` JSON** before streaming starts, handle it *before* calling `getReader()`!"],
    ["Terminal states", "Explicit finite states: **`idle → streaming → done | stopped | error`** (never ambiguous boolean soup!)."],
    ["`aria-live` restraint", "Do **NOT** wrap a 100-token/s streaming message in raw `aria-live='polite'` (screams every word!) — announce *start* and *done* calmly!"]
  ],
  like: [
    "Live closed-captions on a broadcast instead of emailing a transcript tomorrow",
    "Never wait 15 seconds staring at a spinning wheel when the first sentence is ready in 400 ms!",
    [
      ["`TextDecoder({ stream: true })`", "Holding the **first half of a split emoji** until the second half arrives in the next truck!"],
      ["Line buffer (`\\n\\n`)", "Pasting torn strips of ticker-tape back together before reading each complete message!"],
      ["`AbortController` → upstream cancel", "Hanging up the phone so the **consultant stops talking** and stops billing you by the minute!"]
    ]
  ],
  flow: [
    "**POST `/api/chat`** with `{ signal: controller.signal }` (checks **`res.ok`** for `429`/`500` first!)",
    "**Read bytes:** `reader.read()` loop → **`decoder.decode(value, { stream: true })`** (no `�` broken emojis!)",
    "**Parse lines safely:** append to **`buffer`**, split on **`\\n\\n`** / **`\\n`**, keep trailing **incomplete fragment** for next chunk!",
    "**Batch UI updates:** flush accumulated delta on **`requestAnimationFrame`** (or ~30–50ms) → smooth 60 fps!",
    "**Finish cleanly:** handle **`done`**, **`stopped` (`AbortError`!)**, **`error`** — **keep partial text!** + **cancel upstream!**"
  ],
  who: ["`fetch` + `getReader()`", "`{ stream: true }`", "Buffer split lines", "Batch w/ `rAF`", "Keep partial text"],
  read: "Use **`fetch()` + `ReadableStream`**, decode with **`{ stream: true }`**, **buffer incomplete lines**, **batch renders**, **forward aborts upstream**, and **always preserve partial text**!",
  explain: [
    "Streaming doesn't make the *total* reply finish faster — it cuts **perceived wait (TTFT)** from 12 seconds down to **`~400 ms`**, and lets users click **Stop** early when the answer heads in the wrong direction. Use **`fetch()` + `res.body.getReader()`** (NOT native `EventSource`, which is `GET`-only and blocks custom `Authorization` headers!). First check **`if (!res.ok)`** so a `429`/`500` JSON error is handled cleanly before reading a stream.",
    "**Two classic streaming bugs break naive demos:** **(1) Split multi-byte UTF-8** — an emoji (`🚀` = 4 bytes) or CJK char can split across two TCP chunks; calling `decoder.decode(chunk)` without **`{ stream: true }`** corrupts it into `�`! **(2) Split SSE/NDJSON frames** — a chunk can arrive as `'data: {\"t\":\"hel'` with the closing brace in the *next* chunk! Always keep a **`buffer` string**, split on `\\n`, keep the **incomplete last piece** (`lines.pop()`) in `buffer`, and only `JSON.parse()` complete lines!",
    "**Finish like a pro:** fast models emit 100+ tokens/sec — calling React `setState` + re-parsing full markdown on every token tanks **INP/frame rate**! Accumulate text in a ref and flush to UI once per **`requestAnimationFrame` (~16–50ms)**. When the user hits **Stop**, call `controller.abort()`, **ignore `AbortError`**, **keep partial text**, and ensure your **server listens to `req.signal` / `close` to cancel the upstream LLM API** so billing stops immediately!"
  ],
  steps: [
    [
      "Use **`fetch()` `POST` + `AbortController`** (skip `EventSource`)",
      "Pass `{ method: 'POST', body, signal: ctrl.signal }`; check **`if (!res.ok)`** (handle `429`/`500`!) before touching `res.body`.",
      "`fetch()` supports `POST` JSON bodies, custom headers, and clean abort — `EventSource` cannot!"
    ],
    [
      "Decode bytes with **`new TextDecoder()` + `{ stream: true }`**",
      "Inside the `while (true)` `reader.read()` loop, call **`decoder.decode(value, { stream: true })`** — and flush remaining bytes with `decoder.decode()` at `done`!",
      "Guarantees multi-byte emojis (`🚀`) and non-Latin characters never corrupt into `�`!"
    ],
    [
      "Buffer **incomplete SSE / NDJSON lines** across chunks",
      "Append decoded text to `buffer`, split on `'\\n'`, keep the trailing fragment (`buffer = lines.pop() ?? ''`), then parse only complete `data: ` lines.",
      "Eliminates random `SyntaxError: Unexpected end of JSON input` crashes on slow mobile networks!"
    ],
    [
      "Throttle React / Markdown updates (`rAF` or `30–50ms`)",
      "Append token deltas into a mutable buffer ref; commit to React state at most once per animation frame (or 30–50ms).",
      "Stops heavy markdown parsing from freezing the Stop button at 150 tokens/sec!"
    ],
    [
      "Wire **Stop** end-to-end (`Browser → Server → Model`)",
      "On Stop click: `controller.abort()`. In `catch`: if `err.name === 'AbortError'`, transition cleanly to **`'stopped'`** (no red error!). Server aborts upstream LLM SDK!",
      "Prevents wasting real money generating 2,000 unwanted tokens after the user closed the tab or clicked Stop!"
    ],
    [
      "Preserve **partial text** & handle **accessible announcements**",
      "On mid-stream error or stop, **keep everything already streamed** + show inline *Retry / Continue*. Announce `'Generating…'` and `'Response complete'` calmly instead of spamming every token into `aria-live`!",
      "Half a useful answer beats a wiped blank bubble every single time!"
    ]
  ],
  detail: {
    gives: "Sub-second TTFT, silky 60 fps streaming, zero garbled emojis or JSON split crashes, and clean cancellation saving API spend.",
    not: "Streaming does **NOT** reduce total generation time or eliminate hallucinations — and **always sanitise streamed markdown**!",
    seq: {
      at: 5,
      lanes: ["Browser", "Your server", "Model"],
      rows: [
        ["Ask", 0, 1, "Question, no key"],
        ["Ask", 1, 2, "Question with the key"],
        ["Stream", 2, 1, "“The”"],
        ["Stream", 1, 0, "“The”"],
        ["Stream", 2, 1, "“ answer is…”"],
        ["Stream", 1, 0, "“ answer is…”"],
        ["Stop", 0, 1, "Connection closed"],
        ["Stop", 1, 2, "Cancel"]
      ],
      read: "Your server passes pieces along as they come. When the browser leaves, your server should cancel too, or you keep paying for text nobody reads."
    }
  },
  tables: [
    {
      at: 1,
      title: "Why `fetch()` + `ReadableStream` wins over `EventSource` for AI",
      head: ["Capability", "Native `EventSource`", "**`fetch()` + `ReadableStream`**"],
      rows: [
        ["HTTP method", "`GET` only (tiny URL limit!)", "**`POST` (full prompt JSON!)**"],
        ["Custom `Authorization` headers", "**No ❌**", "**Yes ✅**"],
        ["Explicit Stop (`AbortController`)", "Manual `.close()`", "**Clean `AbortController`**"],
        ["Handle `429`/`500` JSON body", "Opaque `onerror`", "**Full `res.status` + JSON!**"],
        ["Auto-reconnect on drop", "Built-in (`Last-Event-ID`)", "Manual (usually desired — **don't auto-rerun billable prompt!**)"]
      ],
      note: "Auto-reconnecting a **`POST /api/chat`** silently would **double-bill and re-run the prompt** — another reason **`fetch()`** wins!"
    }
  ],
  more: {
    3: {
      how: "Test this **chunk-safe line buffer parser** proving split JSON lines never crash:",
      lang: "js",
      code: "function createLineParser(onData) {\n  let buffer = '';\n  return chunk => {\n    buffer += chunk;\n    const lines = buffer.split('\\n');\n    buffer = lines.pop() ?? ''; // keep incomplete tail!\n    for (const line of lines) {\n      if (line.startsWith('data: ') && line !== 'data: [DONE]') {\n        onData(JSON.parse(line.slice(6)));\n      }\n    }\n  };\n}\nconst got = [];\nconst feed = createLineParser(d => got.push(d.t));\nfeed('data: {\"t\":\"Hel'); // split mid-JSON!\nfeed('lo\"}\\ndata: {\"t\":\"!\"}\\ndata: [DONE]\\n');\nconsole.log(got.join(''));",
      out: "Hello!",
      see: "The incomplete first chunk stayed buffered safely until the closing `\"}\\n` arrived — **zero JSON crashes!**",
      trade: "Wrap `JSON.parse` in `try/catch` in production so a malformed proxy frame degrades cleanly."
    }
  },
  staff: [
    "**Server-side proxy MUST disable response buffering!** Nginx (`X-Accel-Buffering: no`), compression proxies (gzip), and CDNs love buffering responses until 4 KB/EOF — making your 'stream' dump all at once at the end! Send `Content-Type: text/event-stream`, `Cache-Control: no-cache, no-transform`, and `X-Accel-Buffering: no`!",
    "**Don't forget `reader.releaseLock()` / `finally` cleanup** and unmounting abort — navigating away mid-stream should immediately abort and save billing!",
    "**Never auto-retry a mid-stream failure blindly!** Unlike a safe `GET`, re-running a half-finished prompt burns double tokens and changes the answer mid-read — keep partial text and offer an explicit **Retry** button!",
    "**Use `transform` / `requestAnimationFrame` batching** so re-parsing markdown on a 2,000-word reply doesn't peg CPU at 100% and make the **Stop** button unresponsive!"
  ],
  deeper: {
    titles: [
      "`TextDecoder({ stream: true })` & split multi-byte UTF-8 emojis",
      "Proxy buffering traps (`X-Accel-Buffering: no`, `no-transform`)",
      "Propagating **`AbortController`** from browser → server → model SDK",
      "Batching fast token bursts with **`requestAnimationFrame`**"
    ],
    next: ["ai-feature-basics-frontend", "ai-chat-ui-state-scroll", "rendering-model-output-safely"]
  },
  practice: {
    title: "Streaming checklist",
    after: 1,
    points: [
      ["`fetch()` + `AbortController`", "Check `res.ok`, use `POST`, cancel **upstream** on Stop."],
      ["Chunk-safe decoding", "**`decoder.decode(v, { stream: true })`** + line **buffer (`lines.pop()`)**."],
      ["Smooth & resilient", "Batch via **`rAF`**, **keep partial text** on stop/error, `X-Accel-Buffering: no`!"]
    ]
  },
  senior: {
    layers: {
      title: "Streaming pipeline & failure modes",
      head: ["Bug", "Cause", "Exact fix"],
      rows: [
        ["`�` garbled emojis", "Multi-byte UTF-8 split across chunks", "**`decoder.decode(v, { stream: true })`**"],
        ["Random `JSON.parse` crash", "SSE line split mid-packet", "**`buffer += chunk; buffer = lines.pop()`**"],
        ["Reply dumps all at once", "Nginx/CDN buffering stream", "`Cache-Control: no-transform` + **`X-Accel-Buffering: no`**"],
        ["Stop button freezes / bills", "Unbatched renders or no server abort", "**`rAF` batch** + server cancels upstream on `close`"],
        ["Blank bubble on error", "Resetting text in `catch`", "**Keep partial text** + inline Retry!"]
      ],
      note: "Do **NOT** wrap rapid streaming text directly in `aria-live='polite'` — announce calmly at start/end!"
    },
    groups: [
      [
        "Non-obvious infra trap",
        [
          ["Proxy / gzip buffering", "Your React code can be spotless, yet **Nginx or Cloudflare gzip** buffers chunks until the stream finishes! Always set **`no-transform` + `X-Accel-Buffering: no`**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** **TTFT** (`p50`/`p95`), mid-stream abort/error rate, **main-thread long tasks during streaming**, and upstream token cancellation rate."
    ],
    code: {
      lang: "js",
      src: "const decoder = new TextDecoder();\nwhile (true) {\n  const { value, done } = await reader.read();\n  if (done) { processText(decoder.decode()); break; }\n  processText(decoder.decode(value, { stream: true }));\n}",
      see: "`{ stream: true }` + final flush `decoder.decode()` prevents broken emojis and lost trailing bytes!"
    },
    add: "Senior engineers pick **`fetch()` + `ReadableStream` over `EventSource`** (noting auto-reconnect would double-bill!), handle **UTF-8 `{ stream: true }` & SSE line buffering**, **batch UI updates w/ `rAF`**, catch **Nginx/gzip `X-Accel-Buffering: no`**, **cancel upstream on Stop**, **keep partial text**, and **avoid screaming `aria-live` per token**."
  },
  sources: [
    ["MDN: Using Readable Streams (`getReader`)", "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams"],
    ["MDN: `TextDecoder.decode()` (`{ stream: true }`)", "https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder/decode"],
    ["MDN: `AbortController`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"]
  ],
  code: `// Chunk-safe SSE stream reader skeleton (works in browsers & Node 20+!)
async function consumeSseStream(stream, onDelta) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split("\\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (line.startsWith("data: ") && line !== "data: [DONE]") {
          onDelta(JSON.parse(line.slice(6)).t);
        }
      }
      if (done) break;
    }
  } finally {
    reader.releaseLock();
  }
}

const enc = new TextEncoder();
const fake = new ReadableStream({
  start(c) {
    c.enqueue(enc.encode('data: {"t":"Hi '));
    c.enqueue(enc.encode('there!"}\\ndata: [DONE]\\n'));
    c.close();
  },
});
let out = "";
consumeSseStream(fake, t => { out += t; }).then(() => console.log("streamed:", out));`,
  walk: [
    "`decoder.decode(value, { stream: true })` preserves split multi-byte UTF-8 characters (emojis, accented/CJK text).",
    "`buffer = lines.pop() ?? ''` holds incomplete lines across TCP chunks until the next `\\n` arrives.",
    "`finally { reader.releaseLock(); }` cleans up cleanly on completion, error, or abort.",
    "Pair with **`AbortController`** passed to `fetch()` + **`rAF` render batching** in React!"
  ],
  blocks: {
    main: ["js", "Chunk-safe SSE ReadableStream consumer"],
    intro: "And remember the **exact 3 server response headers** that prevent proxy buffering:",
    blocks: [
      "main",
      {
        lang: "http",
        title: "Headers required so proxies stream immediately instead of buffering",
        src: "Content-Type: text/event-stream; charset=utf-8\nCache-Control: no-cache, no-transform\nX-Accel-Buffering: no",
        notes: [
          "`no-transform` stops CDNs/gzip from holding small chunks waiting for a compression block!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "streamUtf", label: "TextDecoder { stream: true }? (0=off, 1=on)", min: 0, max: 1, value: 1 },
      { id: "buffered", label: "Line buffer across chunks? (0=parse raw chunk, 1=buffered)", min: 0, max: 1, value: 1 },
      { id: "stop", label: "User hits Stop? (0=complete, 1=aborted at 40%)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (!v.streamUtf) return "<b style='color:#f87171'>GARBLED EMOJIS (<code>�</code>)!</b> Split 4-byte UTF-8 characters corrupted — always pass <code>{ stream: true }</code>!";
      if (!v.buffered) return "<b style='color:#f87171'>JSON SYNTAX ERROR!</b> TCP chunk split mid-line — always buffer until <code>\\n</code>!";
      return v.stop
        ? "<b style='color:#fbbf24'>STOPPED CLEANLY:</b> Partial text <b>preserved</b>, <code>AbortError</code> ignored, upstream LLM call cancelled (no wasted billing!)!"
        : "<b style='color:#4ade80'>SILKY 60 FPS STREAM:</b> Fast TTFT, zero garbled text, <code>rAF</code>-batched renders, clean terminal state!";
    }
  },
  exercises: [
    [
      "Why does **`new TextDecoder().decode(chunk)`** (with no options) occasionally output **`�`** inside streamed emojis?",
      "How many bytes is an emoji in UTF-8?",
      "Split multi-byte char.",
      "Emojis take **4 bytes** — a TCP chunk boundary can split them in half! Passing **`{ stream: true }`** tells `TextDecoder` to hold trailing incomplete bytes for the next chunk."
    ],
    [
      "Everything looks streamed in localhost, yet in production **the entire reply appears all at once after 10 seconds**. What's the usual culprit?",
      "What sits between your Node server and the user's browser?",
      "Proxy buffering!",
      "**Nginx / CDN / gzip buffering**! Set **`Cache-Control: no-cache, no-transform`** and **`X-Accel-Buffering: no`**."
    ],
    [
      "Why is **`fetch()`** better than **`EventSource`** for LLM chat streaming?",
      "Name 3 things `EventSource` lacks or gets wrong.",
      "POST, headers, auto-retry.",
      "`EventSource` is **`GET`-only**, forbids **custom `Authorization` headers**, and **auto-reconnects** (which could silently **double-bill** a `POST` prompt!)."
    ]
  ],
  myths: [
    ["Streaming makes the model generate the full answer faster.", "False — same total generation time; it drastically cuts **perceived wait (TTFT)** and lets users Stop early!"],
    ["Each `reader.read()` chunk equals exactly one JSON event or token.", "False — TCP splits/coalesces arbitrarily! Always **buffer until newline**."],
    ["Clicking Stop only needs to stop appending text in React.", "False — **abort the fetch AND cancel the upstream model call** on the server or you keep paying for tokens!"],
    ["Wrap the streaming message in `aria-live='polite'` so screen readers read every token.", "False — interrupts constantly! Announce calmly at **start** and **completion**."],
    ["Erase partial streamed text when a mid-stream error happens.", "False — **keep the partial answer** and offer inline Retry/Continue!"]
  ],
  mistakes: [
    "Forgetting `if (!res.ok)` before calling `res.body.getReader()`.",
    "Calling `setState` + full markdown re-parse on every single token (freezes Stop button!).",
    "Not ignoring `err.name === 'AbortError'` when the user clicks Stop.",
    "Forgetting to set `X-Accel-Buffering: no` behind Nginx."
  ],
  say: "To stream a model's reply into the page cleanly, I use fetch with POST and ReadableStream rather than native EventSource, because EventSource is GET-only, blocks custom headers, and auto-reconnects in ways that could double-bill a prompt. After checking res.ok so 429 or 500 JSON errors surface properly, I read chunks with getReader(), decode with TextDecoder passing stream: true so split multi-byte emojis never garble, and buffer incoming text until full newline boundaries before parsing SSE data lines — because TCP chunks never align with JSON messages. On the server side I disable proxy buffering with Cache-Control: no-transform and X-Accel-Buffering: no. To keep the UI smooth at high token rates I accumulate deltas in a ref and flush to React once per requestAnimationFrame, and when the user clicks Stop I trigger AbortController, ignore AbortError, keep the partial answer, and propagate the abort upstream on the server so billing stops immediately. Finally, I announce start and completion calmly for screen readers rather than spamming every token into aria-live.",
  follow: [
    "And if a user navigates away mid-stream, I run the same AbortController cleanup inside unmount so background fetches never leak state updates or spend tokens nobody sees.",
    ["Why call **`decoder.decode()`** one final time when **`done === true`**?", "Flushes any remaining buffered bytes at the end of the stream so no final character gets lost."],
    ["How do you handle a **`429 Rate Limit`** when streaming?", "Check **`if (!res.ok)`** *before* `getReader()`, parse `Retry-After` / JSON message, and render a friendly retry notice."],
    ["Should you **auto-retry** a prompt that failed 60% through streaming?", "**No!** Keep the partial reply and let the user explicitly click **Retry** (avoiding surprise double billing & conflicting answers)."],
    ["What if a fast stream makes the **Stop button laggy**?", "Batch UI renders via **`rAF` / `30–50ms`** (and memoize completed blocks!) so heavy markdown parsing stops starving clicks!"]
  ],
  check: [
    ["What option prevents **`TextDecoder`** from corrupting split emojis across TCP chunks?", "**`{ stream: true }`** (plus a final `decoder.decode()` at `done`!)."],
    ["Why shouldn't a **mid-stream error** wipe out already-received text?", "Half an answer is still useful — **preserve partial text** and offer an inline **Retry**!"]
  ],
  quiz: [
    ["Which server header stops **Nginx** from buffering your SSE stream?", "**`X-Accel-Buffering: no`** (plus `Cache-Control: no-cache, no-transform`!)."],
    ["Why does **`fetch()`** beat **`EventSource`** for LLM chat prompts?", "Supports **`POST` bodies, custom headers, `res.ok` checks, and `AbortController`** (no accidental double-bill auto-reconnect!)."],
    ["What stops fast **100-token/s bursts** from freezing React markdown rendering?", "Batching deltas into a ref and flushing via **`requestAnimationFrame`** (or `30–50ms`)."],
    ["Why must **Stop** also cancel the **upstream model call** on your server?", "Otherwise the model keeps generating and **billing you** for tokens nobody reads!"]
  ],
  keys: [
    "**`fetch()` + `ReadableStream` > `EventSource`** (`POST`, headers, `res.ok`, `AbortController`, no double-bill!).",
    "**Chunk-safe parsing:** **`TextDecoder({ stream: true })`** + **line buffer (`lines.pop()`)**.",
    "**Smooth & cheap:** **`rAF` batching**, **`X-Accel-Buffering: no`**, **cancel upstream on Stop**!",
    "**Resilient UX:** explicit states (`streaming|done|stopped|error`), **keep partial text**, calm `aria-live`!"
  ],
  moreKeys: [
    "Always call `reader.releaseLock()` in `finally`.",
    "Never blindly auto-retry a half-finished billable prompt."
  ],
  rule: "Stream with `fetch`, decode with `{ stream: true }`, buffer partial lines, batch renders, and cancel upstream when the user stops.",
  portal: {
    good: [
      "Use **`fetch()` + `getReader()`** (not `EventSource`), **`TextDecoder({ stream: true })`**, line buffer (`lines.pop()`), **`X-Accel-Buffering: no`**.",
      "Batch renders via **`rAF`**, cancel **upstream** on Stop (`AbortController`), **keep partial text** on error/stop, calm `aria-live`."
    ],
    code: {
      lang: "js",
      tags: ["ai", "async", "networking"],
      src: "buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });\nconst lines = buffer.split('\\n'); buffer = lines.pop() ?? '';"
    }
  }
});
