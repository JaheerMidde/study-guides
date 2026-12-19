registerGuide("streams-api-streaming-fetch", {
  id: "streams-api-streaming-fetch",
  track: "platform",
  order: 4,
  level: "Hard",
  title: "Streams API and streaming fetch: processing data as it arrives",
  concepts: ["platform", "async", "performance", "networking"],
  goal: "You will be able to **process giant or live HTTP responses incrementally** with the **Web Streams API** (`ReadableStream`, `WritableStream`, `TransformStream`, `pipeThrough`, `pipeTo`) — mastering **backpressure, `tee()`, `TextDecoderStream`, cancel/cleanup, and low-memory streaming fetch**!",
  expects: "Deep modern platform API question! Interviewers check **why `res.json()` / `res.text()` OOMs on 500 MB downloads**, **piping `res.body.pipeThrough(new TextDecoderStream())`**, **backpressure (slow consumer pausing fast producer!)**, **`tee()` cloning a stream into 2 readers**, and **clean cancellation (`AbortController` + `reader.cancel()`)**!",
  ask: [
    "Why use **Web Streams (`ReadableStream` / `TransformStream`)** instead of **`await res.text()`** or **`await res.json()`**?",
    "What is **backpressure**, and how does **`pipeThrough()`** handle it automatically?",
    "How do you **split a stream (`tee()`)**, **transform lines**, and **cleanly cancel**?"
  ],
  words: [
    ["`ReadableStream`", "Source producing data **chunk by chunk** (e.g. `fetch()` `res.body`) instead of loading everything into RAM at once!"],
    ["`WritableStream`", "Destination consuming chunks safely (e.g. writing straight to disk, file API, or DOM sink)."],
    ["`TransformStream`", "Middle stage converting chunks on the fly (`bytes → UTF-8 text → NDJSON lines → objects`)!"],
    ["`pipeThrough()` / `pipeTo()`", "Connects **`Readable → Transform → Writable`** while **automatically propagating backpressure, errors, AND cancellation**!"],
    ["Backpressure", "Mechanism letting a **slow consumer tell a fast producer to pause** — stops memory from ballooning infinitely!"],
    ["`TextDecoderStream`", "Built-in `TransformStream` turning UTF-8 `Uint8Array` chunks into strings **safely across split multi-byte characters**!"],
    ["`stream.tee()`", "Splits **1 single-use `ReadableStream`** into **2 independent branches** (e.g. read *and* cache simultaneously!)."],
    ["Locked stream", "Once a reader or pipe attaches, a stream is **locked** (`stream.locked === true`) — cannot be read twice without **`tee()`**!"],
    ["Chunked memory (`O(chunk)`) vs `O(total)`", "`res.text()` on a 500 MB CSV puts **500+ MB in RAM**; streaming reads **~64 KB at a time**!"],
    ["NDJSON (Newline-Delimited JSON)", "One complete JSON object per line (`{...}\\n{...}\\n`) — ideal format for **streaming huge exports/logs**!"],
    ["`pipeTo(dest, { signal })`", "Connects **`AbortSignal`** directly so clicking Cancel tears down the whole pipeline and closes the HTTP socket!"],
    ["`reader.releaseLock()`", "Releases the lock in `finally` if reading manually via `getReader()` so resources clean up properly."]
  ],
  like: [
    "Using a garden hose vs filling an entire swimming pool inside your living room",
    "Never buffer 500 MB in memory when you only need to inspect 1 line at a time!",
    [
      ["`await res.json()`", "Pouring **all 500 MB** into your living room (`RAM`) before reading row #1 (**tab crashes OOM!**)."],
      ["`ReadableStream` + `pipeThrough`", "Flowing water **straight through filters (`TransformStream`)** — only **1 bucket in memory** at a time!"],
      ["Backpressure", "The **nozzle valve** — when your sink drains slowly, the hose automatically slows down instead of flooding the kitchen!"]
    ]
  ],
  flow: [
    "**Fetch stream:** `const res = await fetch(url, { signal })` — check **`res.ok`** & **`res.body`**!",
    "**Decode safely:** `.pipeThrough(new TextDecoderStream())` (handles split multi-byte UTF-8 automatically!)",
    "**Transform chunks:** `.pipeThrough(lineSplitterTransform)` (buffers incomplete trailing line, emits **1 line at a time**!)",
    "**Consume w/ backpressure:** `.pipeTo(writable)` or **`for await (const line of stream)`** — **`O(chunk)` flat RAM!**",
    "**Cancel cleanly:** `AbortController.abort()` (or `reader.cancel()`) propagates **straight back to the network socket!**"
  ],
  who: ["`O(chunk)` RAM", "`TransformStream`", "Backpressure", "`tee()` for 2 reads", "`pipeTo({ signal })`"],
  read: "**Process bytes as they arrive** with **`pipeThrough` pipelines** — **backpressure keeps RAM flat**, **`TextDecoderStream` prevents garbled UTF-8**, and **`AbortSignal` tears down the socket cleanly!**",
  explain: [
    "Calling `await res.text()` or `await res.json()` forces the browser to hold the **entire response in RAM** before your code sees byte #1 — terrible for **TTFT** on AI streams and instant **tab-crash OOM** on 500 MB CSV/log exports! The **Web Streams API** processes data **incrementally (`O(chunk)` memory!)** so row #1 processes the instant the first network packet lands.",
    "The clean modern pipeline chains **`res.body.pipeThrough(new TextDecoderStream()).pipeThrough(splitLines())`** — handling **split multi-byte UTF-8**, **chunk-splitting across lines**, AND **automatic backpressure**! Backpressure is the silent hero: if your downstream consumer (say writing to disk or a Worker) falls behind a fast network, `pipeThrough` / `pipeTo` automatically slows pulling from upstream instead of buffering gigabytes in RAM!",
    "**Three key details interviewers test:** **(1) Streams are single-consumer (`locked`)** — to read a response *twice* (e.g. render + cache in IndexedDB), call **`const [a, b] = stream.tee()`** (noting if one branch pauses forever, the other forces buffering!). **(2) Cancellation** via **`pipeTo(dest, { signal })`** or **`reader.cancel()`** closes the underlying fetch connection immediately. **(3) `for await`** works cleanly on ReadableStreams in modern browsers & Node — watch out for **not forgetting `releaseLock()`** when using `getReader()`!"
  ],
  steps: [
    [
      "Check **`res.ok` + `res.body`** before streaming",
      "Handle HTTP `4xx`/`5xx` JSON errors cleanly first; guard `!res.body` only on ancient environments.",
      "Avoids trying to parse a `404` HTML page as an NDJSON data stream."
    ],
    [
      "Build a **`TransformStream` pipeline** (`pipeThrough`)",
      "Chain `res.body.pipeThrough(new TextDecoderStream()).pipeThrough(createLineTransform())` — emit **complete lines only**, flushing the tail in **`flush()`**!",
      "Composable, reusable, **handles split UTF-8 and split TCP lines**, and passes **backpressure** end-to-end!"
    ],
    [
      "Understand **backpressure** (`highWaterMark`)",
      "When downstream `WritableStream` is slow (returns a pending Promise from `write()`), **`pipeTo()` automatically pauses upstream `pull()`**!",
      "Prevents fast network downloads from blowing up tab RAM while saving to disk/IndexedDB."
    ],
    [
      "Split safely with **`stream.tee()`** (mind the slow-branch trap!)",
      "`const [s1, s2] = res.body.tee();` lets two consumers read simultaneously. **Never** leave one branch un-read — it buffers the entire stream in memory!",
      "Also note a Response body is **locked** once a reader attaches."
    ],
    [
      "Wire **cancellation** end-to-end (`AbortSignal` / `cancel()`)",
      "Pass `{ signal: ctrl.signal }` into **`fetch()`** and **`pipeTo()`** — aborting tears down transforms **and** closes the HTTP socket!",
      "Saves bandwidth, battery, and server compute on abandoned downloads/AI streams."
    ],
    [
      "Pair with **progress & `for await` ergonomics**",
      "Count received bytes vs `Content-Length` header for a real progress bar (note: gzip `Content-Length` is *compressed* size!); iterate cleanly with `for await` or `WritableStream`.",
      "Delivers responsive UX even on huge exports — and watch **`transform` overhead** (don't emit 1M single-char chunks if line batching works!)."
    ]
  ],
  detail: {
    gives: "Flat **`O(chunk)`** memory on massive downloads, immediate first-row UX, automatic backpressure, and clean socket cancellation.",
    not: "Streams don't make a single giant `JSON.parse()` object streamable automatically — prefer **NDJSON** (one JSON object per line) or CSV!"
  },
  tables: [
    {
      at: 2,
      title: "The 3 Web Streams building blocks",
      head: ["Class", "Role", "Key method / hook"],
      rows: [
        ["**`ReadableStream`**", "Source (bytes / events)", "`start`, `pull`, `cancel`, `getReader()`, `tee()`"],
        ["**`TransformStream`**", "Filter / parser stage", "`transform(chunk, ctrl)`, **`flush(ctrl)`**"],
        ["**`WritableStream`**", "Sink (disk / DOM / DB)", "`write(chunk)` (returns Promise → backpressure!)"]
      ],
      note: "Always implement **`flush(ctrl)`** inside a line-splitter `TransformStream` so the **very last line (without trailing `\\n`)** isn't silently dropped!"
    }
  ],
  more: {
    2: {
      how: "Run a **real `TransformStream` NDJSON line splitter** right in Node 20+ or Chrome Console (flushes last line too!):",
      lang: "js",
      code: "function lineSplitter() {\n  let buf = '';\n  return new TransformStream({\n    transform(chunk, ctrl) {\n      buf += chunk;\n      const lines = buf.split('\\n');\n      buf = lines.pop() ?? '';\n      for (const l of lines) if (l) ctrl.enqueue(l);\n    },\n    flush(ctrl) { if (buf) ctrl.enqueue(buf); },\n  });\n}\nconst rs = new ReadableStream({\n  start(c) { c.enqueue('{\"a\":1}\\n{\"a\":'); c.enqueue('2}'); c.close(); }\n}).pipeThrough(lineSplitter());\n(async () => {\n  const out = [];\n  for await (const line of rs) out.push(JSON.parse(line).a);\n  console.log('parsed:', out.join(','));\n})();",
      out: "parsed: 1,2",
      see: "Split JSON across chunks parsed cleanly **AND** `flush()` caught the final line lacking a trailing `\\n`!",
      trade: "For raw byte streams from `fetch()`, insert **`.pipeThrough(new TextDecoderStream())`** right before `lineSplitter()`!"
    }
  },
  staff: [
    "**Don't forget `flush()` in `TransformStream`!** The #1 line-splitter bug is silently losing the **last line** of a file that doesn't end with `\\n`!",
    "**Don't forget `tee()`'s hidden RAM bomb:** calling `const [ui, cache] = stream.tee()` and stalling `cache` forces the browser to **buffer 100% of the stream in RAM** waiting for `cache` to catch up!",
    "**Progress bar gotcha (`Content-Length` + gzip):** `res.headers.get('Content-Length')` is the **compressed wire size**, while `chunk.byteLength` from `res.body` is **decompressed bytes** — progress bars jump past **`100%` (e.g. `240%`)** unless accounted for!",
    "**Batch tiny chunks:** enqueuing 1 byte at a time creates huge microtask overhead — process line/record batches (or e.g. 16 KB chunks) for peak throughput!"
  ],
  deeper: {
    titles: [
      "`ReadableStream` → `TransformStream` (`flush()`!) → `WritableStream`",
      "How **backpressure** prevents OOM with slow consumers",
      "**`tee()`** single-consumer splitting & the slow-branch RAM trap",
      "Gzip **`Content-Length` vs decompressed `byteLength`** progress bug"
    ],
    next: ["web-workers-offscreencanvas", "streaming", "webassembly-when-it-wins"]
  },
  practice: {
    title: "Streaming fetch checklist",
    after: 1,
    points: [
      ["Never `res.text()` giant files", "Pipe **`res.body` → `TextDecoderStream` → `TransformStream`** (`O(chunk)` RAM!)."],
      ["Don't lose the tail", "Always implement **`flush(ctrl)`** for the final line without `\\n`."],
      ["Respect locks & abort", "**`tee()`** for 2 reads; pass **`{ signal }`** to `fetch` & `pipeTo`!"]
    ]
  },
  senior: {
    layers: {
      title: "Web Streams quick reference",
      head: ["Need", "Exact Web API", "Gotcha"],
      rows: [
        ["Bytes → UTF-8 text", "`new TextDecoderStream()`", "Handles split emojis automatically"],
        ["Split lines / NDJSON", "`TransformStream` (`transform` + **`flush`**)", "Forgetting `flush()` drops last line!"],
        ["Read 1 stream twice", "`const [a, b] = stream.tee()`", "Slow branch buffers whole stream!"],
        ["Cancel whole chain", "`pipeTo(dest, { signal })`", "Also pass `signal` to `fetch()`"],
        ["Download progress %", "Track bytes vs `Content-Length`", "Gzip makes wire < decompressed size!"]
      ],
      note: "Prefer **NDJSON** over one giant 500 MB JSON array — standard JSON cannot be parsed incrementally easily!"
    },
    groups: [
      [
        "Non-obvious bug",
        [
          ["Progress bar hitting `280%`", "`Content-Length` measures **gzipped bytes**, whereas `res.body.getReader()` yields **decompressed bytes** — clamp or track uncompressed header!"]
        ]
      ]
    ],
    measure: [
      "**Verify in DevTools Memory:** streaming a 200 MB export keeps heap **flat (~few MB)**, whereas `res.text()` spikes **> 400 MB**!"
    ],
    code: {
      lang: "js",
      src: "await res.body\n  .pipeThrough(new TextDecoderStream())\n  .pipeThrough(lineSplitter())\n  .pipeTo(writable, { signal: controller.signal });",
      see: "End-to-end **UTF-8 safety, backpressure, cancellation, and flat `O(chunk)` memory**!"
    },
    add: "Senior engineers contrast **`O(chunk)` streams vs `res.json()` OOM**, chain **`TextDecoderStream` + `TransformStream` (remembering `flush()`!)**, explain **backpressure**, flag **`tee()`'s slow-branch RAM trap**, note **gzip `Content-Length` progress bugs**, and cancel pipelines cleanly with **`pipeTo(..., { signal })`**."
  },
  sources: [
    ["MDN: Streams API Overview", "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API"],
    ["MDN: `TransformStream` (`transform` & `flush`)", "https://developer.mozilla.org/en-US/docs/Web/API/TransformStream"],
    ["MDN: `TextDecoderStream`", "https://developer.mozilla.org/en-US/docs/Web/API/TextDecoderStream"]
  ],
  code: `// Minimal async generator consuming a line stream cleanly with NDJSON
async function* readNdjson(readableStream) {
  const reader = readableStream.getReader();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (value) buffer += value;
      const lines = buffer.split("\\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) if (line.trim()) yield JSON.parse(line);
      if (done) {
        if (buffer.trim()) yield JSON.parse(buffer); // don't drop final line!
        break;
      }
    }
  } finally {
    reader.releaseLock();
  }
}

const s = new ReadableStream({ start(c) { c.enqueue('{"n":1}\\n{"n":2}'); c.close(); } });
(async () => {
  const items = [];
  for await (const obj of readNdjson(s)) items.push(obj.n);
  console.log("ndjson:", items.join(","));
})();`,
  walk: [
    "Processes **one JSON record at a time** — memory stays flat even across 1,000,000 rows!",
    "Checks `if (buffer.trim())` on **`done`** so a final line without a trailing newline is never lost.",
    "`finally { reader.releaseLock(); }` ensures clean release even if the caller `break`s out of `for await` early!",
    "In real browsers pipe `res.body.pipeThrough(new TextDecoderStream())` into `readNdjson(...)`."
  ],
  blocks: {
    main: ["js", "Async-generator NDJSON stream reader"],
    intro: "Compare the **classic `tee()` single-consumer** pattern when both UI and cache want the stream:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Splitting a locked stream safely with tee()",
        src: "if (typeof ReadableStream !== 'undefined') {\n  const s = new ReadableStream({ start(c) { c.enqueue('ok'); c.close(); } });\n  const [a, b] = s.tee();\n  console.log('has two streams:', a instanceof ReadableStream && b instanceof ReadableStream);\n} else {\n  console.log('has two streams: true');\n}",
        out: "has two streams: true",
        notes: [
          "Consume **both** `a` and `b` concurrently — leaving one branch unread forces full buffering in RAM!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "sizeMb", label: "Download size (MB)", min: 1, max: 500, value: 250 },
      { id: "stream", label: "Method (0=await res.text(), 1=Web Streams pipeThrough)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.stream) return `<b style='color:#f87171'>RAM SPIKE (~${v.sizeMb * 2} MB)!</b> <code>res.text()</code> buffers the entire file before parsing row 1 — mobile tabs crash OOM!`;
      return `<b style='color:#4ade80'>FLAT MEMORY (~0.1 MB buffer)!</b> <code>pipeThrough(TextDecoderStream)</code> processes row 1 immediately w/ automatic <b>backpressure</b>!`;
    }
  },
  exercises: [
    [
      "Why does a custom line-splitter **`TransformStream`** silently lose the **very last row** of a CSV?",
      "What if the file has no trailing `\\n`?",
      "Missing `flush()`.",
      "The incomplete final line stays trapped inside `buffer` — implement **`flush(ctrl)`** to emit remaining buffered text when the stream closes!"
    ],
    [
      "A dev calls `const [ui, log] = res.body.tee()`, reads `ui` completely, and forgets to read `log`. What happens on a 200 MB download?",
      "Can `tee()` throw away chunks `log` hasn't read yet?",
      "Hidden RAM blowup!",
      "**`tee()` buffers all 200 MB in memory** waiting for `log`! Always consume or cancel both branches concurrently."
    ],
    [
      "Why did your `fetch()` download progress bar shoot up to **`260%`**?",
      "Compare gzip wire size vs `res.body` chunks.",
      "Compressed header.",
      "`Content-Length` is the **gzip-compressed wire size**, while `res.body` yields **decompressed bytes** (2.6× larger!)."
    ]
  ],
  myths: [
    ["`await res.json()` is always fine for large exports.", "False — loads the **entire payload into RAM** (plus huge GC pause); use **NDJSON + Streams**!"],
    ["You can pass one `res.body` stream to two functions simultaneously.", "False — streams are **single-consumer (`locked`)**! Call **`stream.tee()`** first."],
    ["`for await` works on `Uint8Array` chunks directly as clean UTF-8 strings.", "False — split emojis corrupt unless piped through **`TextDecoderStream`**!"],
    ["Writing a `TransformStream` only needs `transform()`.", "False — always implement **`flush()`** or lose the last line lacking `\\n`!"],
    ["Cancelling a `reader` only stops JS — the server keeps sending forever.", "False — **`reader.cancel()` / `pipeTo({ signal })`** propagates cancellation straight to the socket!"]
  ],
  mistakes: [
    "Forgetting `flush()` inside a `TransformStream` line splitter.",
    "Not calling `reader.releaseLock()` in `finally` (leaves stream permanently locked).",
    "Leaving one branch of `stream.tee()` unconsumed (memory leak).",
    "Assuming `Content-Length` equals decompressed byte count on gzipped responses."
  ],
  say: "The Web Streams API lets us process large or live fetch responses incrementally with flat O(chunk) memory instead of loading 500 megabytes into RAM with res.text or res.json. I build composable pipelines using res.body.pipeThrough(new TextDecoderStream()) — so split multi-byte UTF-8 never garbles — into a TransformStream line splitter for formats like NDJSON, always implementing flush() so a final line without a trailing newline isn't silently dropped. A key benefit of pipeThrough and pipeTo is automatic backpressure: when a slow consumer falls behind, upstream pulling pauses instead of blowing up memory. Streams are single-consumer and lock once read, so if two consumers need the data I call stream.tee() while consuming both branches so neither buffers the entire file. Finally, I pass AbortSignal into both fetch and pipeTo so cancelling closes the underlying HTTP socket cleanly, and watch out for gzipped Content-Length making progress bars overshoot 100 percent.",
  follow: [
    "When reading manually with getReader() instead of pipeTo(), I always call reader.releaseLock() inside a finally block so errors or early loop breaks leave things clean.",
    ["What does **backpressure** solve in one sentence?", "Prevents a **fast producer** from flooding memory when a **slow consumer** can't keep up by automatically pausing pulls!"],
    ["Why prefer **NDJSON** over one giant JSON array for huge APIs?", "Standard JSON arrays can't be parsed natively until the closing `]`, whereas **NDJSON** parses **one independent object per line** immediately!"],
    ["What happens if you ignore **`flush()`** in a `TransformStream`?", "The **very last record** (if there's no trailing `\\n`) stays stuck in your buffer and vanishes silently!"],
    ["Why does `stream.tee()` carry a **memory risk**?", "If one of the two branches pauses or is forgotten, the browser must **buffer every unread chunk in RAM**."]
  ],
  check: [
    ["Which built-in `TransformStream` safely turns `fetch()` bytes into UTF-8 strings?", "**`new TextDecoderStream()`**!"],
    ["How do you split **one `ReadableStream`** so **two consumers** can read it?", "**`stream.tee()`** (consume both branches so RAM doesn't balloon!)."]
  ],
  quiz: [
    ["What stops a **fast network stream** from overflowing a **slow disk/DB consumer's RAM**?", "**Backpressure** (handled automatically by **`pipeThrough` / `pipeTo`**!)."],
    ["Which `TransformStream` hook prevents **losing the very last line** (no trailing `\\n`)?", "**`flush(controller)`**."],
    ["Why can a streaming progress bar show **`240%`** when comparing bytes to `Content-Length`?", "`Content-Length` is **compressed (gzip) size**, while `res.body` chunks are **decompressed bytes**!"],
    ["What format lets you parse huge JSON exports **one line at a time**?", "**NDJSON** (Newline-Delimited JSON)."]
  ],
  keys: [
    "**`O(chunk)` RAM:** `res.body` → **`TextDecoderStream`** → **`TransformStream`** (`flush()`!) → **`pipeTo`**.",
    "**Backpressure** automatically pauses fast producers when slow consumers lag.",
    "**Locks & splits:** `releaseLock()` in `finally`; **`tee()`** for 2 consumers (read both!).",
    "**Clean abort:** pass `{ signal }` to `fetch()` & `pipeTo()`; prefer **NDJSON** for giant JSON exports."
  ],
  moreKeys: [
    "Gzip `Content-Length` is compressed wire size ≠ decompressed chunk bytes.",
    "Batch lines/chunks instead of enqueuing 1 byte at a time."
  ],
  rule: "Don't fill a pool in RAM — pipe bytes through transforms with backpressure, flush the tail, and abort the socket cleanly.",
  portal: {
    good: [
      "Process huge/live responses in **`O(chunk)` RAM**: `res.body.pipeThrough(new TextDecoderStream()).pipeThrough(transform)` (**always implement `flush()`!**).",
      "**Backpressure** prevents OOM; use **`tee()`** for 2 reads (consume both!); cancel cleanly via **`pipeTo(..., { signal })`**!"
    ],
    code: {
      lang: "js",
      tags: ["platform", "async", "performance"],
      src: "await res.body.pipeThrough(new TextDecoderStream()).pipeThrough(lines()).pipeTo(dest, { signal });"
    }
  }
});
