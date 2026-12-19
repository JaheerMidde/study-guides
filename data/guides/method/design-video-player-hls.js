registerGuide("design-video-player-hls", {
  id: "design-video-player-hls",
  track: "method",
  order: 6,
  level: "Hard",
  title: "Design a video player and streaming UI: HLS and DASH, buffering and controls",
  concepts: ["system-design", "media", "performance", "accessibility"],
  goal: "You will be able to **design a YouTube/Netflix-grade streaming video player** — explaining **Adaptive Bitrate Streaming (HLS & DASH)**, **manifests + segmented chunks + MSE**, **buffering / ABR switching / seek latency**, **accessible custom controls & keyboard shortcuts**, **captions (WebVTT)**, **thumbnail scrub previews (sprite sheets)**, **autoplay policies**, and **playback QoE telemetry** (TTFF, rebuffer ratio)!",
  expects: "Hard/Staff multimedia frontend design question. Interviewers don't expect you to write an H.264 decoder — they want to hear **why a single 4 GB `<video src='movie.mp4'>` fails**, **how HLS/DASH + MSE swap bitrates mid-playback**, **how to tune buffer health vs memory**, **how controls/shortcuts/WebVTT work accessibly**, and **exact QoE metrics**!",
  ask: [
    "Why **can't** you just serve `<video src='movie.mp4'>` for long-form streaming on mobile?",
    "How do **HLS (`.m3u8`)** and **DASH (`.mpd`)** enable **Adaptive Bitrate Streaming (ABR)** over plain HTTP/CDN?",
    "Walk through **buffering, seeking, and quality switching** (startup speed vs rebuffer stalls!).",
    "What makes custom video player controls **accessible**, responsive, and measurable (**QoE metrics**)?"
  ],
  words: [
    ["Adaptive Bitrate Streaming (ABR)", "Splitting a video into **2–6 second segments** across multiple qualities (`360p → 720p → 1080p → 4K`) so the player seamlessly shifts quality as Wi-Fi fluctuates!"],
    ["**HLS** (`.m3u8`) vs **DASH** (`.mpd`)", "Two HTTP segment-streaming standards: **HLS** (Apple, native on Safari/iOS; playlist `.m3u8`); **DASH** (open standard, XML manifest `.mpd`, used widely with `shaka-player`/`dash.js`)."],
    ["**MSE** (Media Source Extensions)", "Browser JS API letting players like **`hls.js`** or **`shaka-player`** fetch binary segments via `fetch` and feed them cleanly into `<video>`'s buffer!"],
    ["Master vs Variant manifest", "**Master** lists available qualities/codecs/audio/subtitles. **Variant** lists the ordered URLs of each `2–6 s` video/audio chunk."],
    ["**CMAF** (fMP4)", "Unified fragmented-MP4 segment format shared by **both** HLS and DASH — cuts CDN storage & encoding cost in half!"],
    ["Keyframe / GOP alignment", "All quality renditions start each `2–6 s` chunk on an **I-frame (keyframe)** at identical timestamps so switching `720p → 1080p` is **visually seamless**!"],
    ["Buffer window (forward / back)", "Keeping e.g. `20–40 s` buffered ahead (survives subway blips!) and pruning old behind-playhead buffer (stops mobile RAM OOM!)."],
    ["**TTFF** (Time To First Frame)", "Key QoE metric: ms from clicking **Play** until video frame #1 actually paints (start ABR **low** on frame 1, then ramp up!)."],
    ["Rebuffer ratio", "`totalStallTime / totalWatchTime` — the #1 metric driving viewer rage-quits (keep `< 0.5%`!)."],
    ["**WebVTT** (`.vtt`) captions", "Standard text-track subtitle format wired via `<track kind='captions'>` — supports styling, positioning, screen readers & multilingual tracks!"],
    ["Sprite sheet thumbnails", "1 single image grid + VTT coordinates mapping timestamps (`00:01:20`) to `(x, y, w, h)` so scrubbing shows **instant preview frames** with 1 HTTP request!"],
    ["**DRM (EME)**", "Encrypted Media Extensions (`Widevine`, `FairPlay`, `PlayReady`) decrypting premium content inside secure browser CDMs — never plain JS!"]
  ],
  like: [
    "Streaming water through switchable pipe widths instead of hauling one giant tank",
    "One picture nails HLS/DASH, ABR, keyframes, and buffering!",
    [
      ["Single 4 GB MP4", "Slow start, wastes bandwidth when users leave after 20 seconds, and freezes hard when Wi-Fi dips!"],
      ["HLS / DASH segments (`4 s` chunks)", "Serving neat **4-second Lego blocks** from normal CDNs in `360p / 720p / 1080p` — switch block quality seamlessly on the very next 4-second seam!"],
      ["Starting low, ramping high", "Drop the first `360p` block in **immediately** (fast **TTFF**!) then smoothly upgrade to `1080p` once bandwidth proves steady!"]
    ]
  ],
  flow: [
    "**1. Fetch Master Manifest** (`.m3u8` / `.mpd`) -> inspect qualities, audio, WebVTT subtitles",
    "**2. Fast start (TTFF):** pick **conservative low rendition** for chunk #0 -> feed via **MSE** (`hls.js` / native Safari!)",
    "**3. ABR loop:** measure **throughput (EWMA) + buffer health** -> step quality up/down cleanly at chunk boundaries",
    "**4. Seek / Scrub:** preview from **sprite sheet**, abort pending chunks, fetch target chunk starting at keyframe!",
    "**5. Telemetry & Controls:** accessible shortcuts (`Space`, `K`, `J`/`L`, `F`, `M`, `C`) + beacon **TTFF, rebuffer ratio, errors**!"
  ],
  who: ["HLS/DASH + MSE", "CMAF aligned", "low-start ABR", "sprite scrub", "TTFF & rebuffer"],
  read: "Stream **2–6 s CMAF segments** via **HLS/DASH + MSE** (`hls.js` / native Safari), **start low for fast TTFF**, buffer `20–40 s` ahead (prune behind!), use **sprite sheets** for scrubbing, and track **TTFF + rebuffer ratio**!",
  explain: [
    "A raw `<video src='movie.mp4'>` fails badly for real streaming: browsers can't adapt quality when a shopper walks from Wi-Fi onto flaky 4G, seeking jumps slowly across byte-range guesses, and one resolution wastes huge mobile bandwidth (or stutters endlessly!). Modern streaming uses **Adaptive Bitrate (ABR)** via **HLS** (`.m3u8`, native on Safari/iOS!) or **DASH** (`.mpd`, via `shaka-player`/`dash.js`) — serving **plain HTTP `2–6 s` keyframe-aligned CMAF chunks** cached aggressively right on standard CDNs!",
    "In browsers without native HLS, **`hls.js`** fetches chunks via `fetch` and appends them into **`<video>` via Media Source Extensions (MSE)**. An **ABR controller** continuously balances **EWMA measured throughput** against **buffer health** (target `20–40 s` forward buffer; prune old behind-playhead bytes so mobile tabs never OOM!). For snappy **TTFF**, start at a conservative low bitrate (say `480p`), then ramp upward smoothly once 1–2 segments succeed. On **seek**, abort obsolete segment fetches immediately, jump to the exact chunk containing the keyframe, and show **instant hover previews** from a single **VTT sprite sheet** (1 HTTP request, not 300 thumbnails!).",
    "For the **UI & Accessibility**, build controls **on top of a single `<video>` element** using semantic `<button>`s, **`<input type='range'>` scrub slider** with ARIA timestamps, **WebVTT `<track>` captions**, **`aria-label`s**, standard keyboard shortcuts (`Space`/`K` play/pause, `←`/`→` or `J`/`L` seek, `M` mute, `F` fullscreen, `C` captions — disabled while typing in inputs!), and respect browser **autoplay policy** (only autoplay when **`muted`**!)."
  ],
  steps: [
    [
      "Clarify scope, devices, live vs VOD & DRM",
      "Key questions: *VOD or Live?*, *Safari/iOS support (needs HLS!)?*, *DRM required (`Widevine`/`FairPlay` via EME)?*, *Offline downloads?*.",
      "Live video, DRM and old devices each change the architecture, so they come first."
    ],
    [
      "Architecture: CDN Segments + Manifests + Player Adapter",
      "Encode once into **CMAF (fMP4)** keyframe-aligned `2–6 s` segments across `[360p, 480p, 720p, 1080p]` + separate audio & **WebVTT** caption tracks. Serve from edge CDN; use **native HLS on Safari** and **`hls.js` / `shaka-player` (MSE)** elsewhere — wrap behind one clean Player adapter!",
      "Short pieces in several qualities let the player change quality in the middle of a film."
    ],
    [
      "ABR & Buffer Management (TTFF vs Stalls vs RAM)",
      "Start ABR **conservative** for fast **TTFF**. Maintain **forward buffer `~20–40 s`** (longer on VOD, tiny `~2–6 s` for low-latency live!). **Prune back-buffer** (`~30 s`) so 2-hour movies never crash mobile RAM. Pause auto-prefetch slightly on `saveData`!",
      "A small buffer stops often, and a large one wastes data and memory. You choose the balance."
    ],
    [
      "Fast Seeking & Thumbnail Scrub Previews",
      "On scrub drag: update visual preview **from a single cached sprite-sheet image** (zero network spam!) and **debounce/commit the actual `video.currentTime` seek** cleanly (cancelling obsolete segment downloads via `AbortController`!).",
      "People move the slider a lot before they decide, and each step would otherwise start a download."
    ],
    [
      "Accessible Custom Controls, Captions & Autoplay Rules",
      "Semantic `<button>` controls + range slider (`aria-valuetext='2 minutes 14 seconds'`), **WebVTT captions** (`<track>`), focus rings, auto-hide controls **only on mouse idle while playing** (never hide while keyboard-focused or paused!).",
      "Respect **autoplay rules**: browsers block unmuted autoplay — start **`muted`** with a clear *'Unmute'* pill, or show a poster (`fetchpriority='high'`!) + Play button."
    ],
    [
      "Playback Resilience, Fallbacks & QoE Telemetry",
      "Retry transient segment `5xx` with jittered backoff, **step down bitrate automatically** on stall/slow chunk, fall back gracefully if a codec fails. Instrument **QoE metrics** via batched beacon: **TTFF**, **rebuffer ratio**, **avg bitrate**, **error rate**, **abandon-before-start %**!",
      "Viewers leave when the picture stops, so lower quality is better than waiting."
    ]
  ],
  detail: {
    gives: "Fast first frame, smooth zero-stall playback across changing mobile networks, CDN-friendly CMAF caching, accessible controls, and real QoE observability.",
    not: "Don't hand-roll an HLS/DASH MSE parser from scratch in production — wrap **`hls.js` / `shaka-player`** behind your own clean state/UI layer!"
  },
  tables: [
    {
      at: 2,
      title: "HLS vs DASH vs Progressive MP4",
      head: ["Format", "ABR quality switching?", "Safari / iOS native?", "CDN cacheable?", "Best for"],
      rows: [
        ["**Progressive `.mp4`**", "**No**", "Yes", "Partial (byte ranges)", "Tiny `< 10 s` clips / loops"],
        ["**HLS (`.m3u8`)**", "**Yes**", "**Yes (built in!)**", "**Yes**", "**Universal web + iOS!**"],
        ["**DASH (`.mpd`)**", "**Yes**", "No (needs MSE)", "**Yes**", "Android / Web / Widevine"],
        ["**CMAF (fMP4)**", "Shared segments!", "HLS manifest + DASH", "**1× storage!**", "**Modern dual-delivery standard**"]
      ],
      note: "With **CMAF**, you store the heavy video chunks **once** and serve tiny `.m3u8` + `.mpd` playlists pointing at the exact same segments!"
    }
  ],
  more: {
    3: {
      how: "Verify **rebuffer ratio** & simple **ABR rendition picker** (conservative safety factor `0.8`!) in Node JS:",
      lang: "js",
      code: "const renditions = [\n  { label: '360p', kbps: 800 },\n  { label: '720p', kbps: 2500 },\n  { label: '1080p', kbps: 5500 },\n];\nfunction pickQuality(measuredKbps, bufferSec, safety = 0.8) {\n  if (bufferSec < 4) return renditions[0]; // protect against imminent stall!\n  const budget = measuredKbps * safety;\n  return [...renditions].reverse().find((r) => r.kbps <= budget) ?? renditions[0];\n}\nconsole.log('4000kbps, 20s buf:', pickQuality(4000, 20).label);\nconsole.log('4000kbps, 2s buf (STALL RISK!):', pickQuality(4000, 2).label);",
      out: "4000kbps, 20s buf: 720p\n4000kbps, 2s buf (STALL RISK!): 360p",
      see: "When buffer drops critically low (`2 s`), ABR **drops straight to `360p`** to prevent a stall — even if bandwidth looks fine!"
    }
  },
  staff: [
    "**Auto-hiding controls accessibility trap:** never fade out or `display: none` video controls while a keyboard user has focus inside them, while paused, or while a screen-reader user is interacting!",
    "**Don't forget poster image LCP!** On a video landing page, the **`poster='...'` image** (or hero cover) is your **LCP element** — keep it right-sized, explicit `aspect-ratio` (zero CLS!), and `fetchpriority='high'`!",
    "**Separate video CDN memory from JS heap:** always call **`hls.destroy()` / `player.unload()`** in `useEffect` cleanup — forgotten MSE `SourceBuffer`s leak **hundreds of MB** instantly!",
    "**Picture-in-Picture & `MediaSession` API:** exposing `navigator.mediaSession.metadata` + play/pause handlers gives hardware media keys & lock-screen controls free!"
  ],
  deeper: {
    titles: [
      "Why **CMAF** halves CDN storage across HLS + DASH",
      "ABR safety factor (`0.8×`) & panic-drop when buffer `< 4 s`",
      "Sprite-sheet scrubbing (1 request vs 300 frame fetches)",
      "Releasing MSE `SourceBuffer`s on unmount (huge leak prevention!)"
    ],
    next: ["design-method", "core-web-vitals-lcp-inp-cls", "memory-leak-8hr-retail-session"]
  },
  practice: {
    title: "Video player 5-point design check",
    after: 1,
    points: [
      ["Streaming format", "CMAF segments + HLS (Safari native) + `hls.js`/Shaka (MSE elsewhere)."],
      ["Buffer & ABR", "Start low (TTFF), target `20–40 s` ahead, prune back-buffer, step down `< 4 s`."],
      ["UX & QoE", "Sprite sheet scrub, WebVTT captions, keyboard shortcuts, **TTFF + rebuffer ratio**."]
    ]
  },
  senior: {
    layers: {
      title: "Streaming video player architecture",
      head: ["Concern", "Design"],
      rows: [
        ["Format / CDN", "**CMAF** keyframe-aligned `2–6 s` chunks; HLS (`.m3u8`) + DASH (`.mpd`)"],
        ["Playback engine", "Native HLS on Safari/iOS; **`hls.js` / `shaka-player`** (MSE) elsewhere"],
        ["ABR & Buffer", "Start low (TTFF), `0.8×` bandwidth safety, panic-drop `< 4 s`, prune back-buffer"],
        ["Scrub & Captions", "**Sprite-sheet VTT** previews (1 image!); **WebVTT `<track>`** captions"],
        ["Controls & A11y", "Semantic buttons, ARIA slider, shortcuts (`Space/K/J/L/M/F/C`), keep visible on focus"],
        ["QoE metrics", "**TTFF**, **rebuffer ratio (`< 0.5%`)**, avg bitrate, start failures, seek latency"]
      ],
      note: "Always call **`player.destroy()`** on unmount to free gigabytes of buffered MSE video frames!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Safari MSE vs Native HLS", "On iOS Safari, **native `<video>` HLS** handles background audio, AirPlay & battery way better — don't force `hls.js` when `video.canPlayType('application/vnd.apple.mpegurl')` is supported!"]
        ]
      ]
    ],
    measure: [
      "**QoE SLOs:** TTFF p75 `< 1.5 s`, rebuffer ratio `< 0.5%`, abandon-before-first-frame `< 2%`."
    ],
    code: {
      lang: "js",
      src: "const totalWatchSec = 600, totalStallSec = 2.4;\nconsole.log('Rebuffer ratio:', ((totalStallSec / totalWatchSec) * 100).toFixed(2) + '%');",
      see: "`Rebuffer ratio: 0.40%` — healthy streaming experience under the `0.5%` target!"
    },
    add: "Senior/Staff engineers explain **CMAF + keyframe alignment**, wrap **`hls.js`/Shaka (native HLS on iOS!)**, design **ABR safety factor + back-buffer pruning**, use **VTT sprite sheets + WebVTT captions**, handle **autoplay/focus-safe controls/shortcuts**, and track **TTFF + rebuffer ratio**."
  },
  sources: [
    ["MDN: Media Source Extensions (MSE) API", "https://developer.mozilla.org/en-US/docs/Web/API/Media_Source_Extensions_API"],
    ["MDN: WebVTT API (Captions & Subtitles)", "https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API"],
    ["MDN: Autoplay Guide for Media", "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay"]
  ],
  code: `// Clean Player Adapter: native HLS on Safari/iOS, hls.js (MSE) elsewhere!
export function attachHlsStream(videoEl, manifestUrl, { onError } = {}) {
  // 1. iOS/Safari native HLS -> best battery, AirPlay & OS integration!
  if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
    videoEl.src = manifestUrl;
    return () => {
      videoEl.removeAttribute('src');
      videoEl.load(); // release buffered media memory!
    };
  }

  // 2. Dynamic import hls.js (only paid by browsers needing MSE!)
  let hls = null;
  let cancelled = false;

  import('hls.js').then(({ default: Hls }) => {
    if (cancelled || !Hls.isSupported()) return;
    hls = new Hls({
      startLevel: 0,              // conservative start -> fast TTFF!
      maxBufferLength: 30,        // 30s forward buffer (survives blips!)
      backBufferLength: 30,       // prune old segments -> prevent RAM OOM!
      abrEwmaDefaultEstimate: 1_500_000,
    });
    hls.loadSource(manifestUrl);
    hls.attachMedia(videoEl);
    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) onError?.(data);
    });
  });

  // 3. CRITICAL: destroy MSE SourceBuffers on unmount to free RAM!
  return () => {
    cancelled = true;
    hls?.destroy();
  };
}`,
  walk: [
    "Checks `videoEl.canPlayType('application/vnd.apple.mpegurl')` first so Safari/iOS uses **native HLS** (better battery, AirPlay & Picture-in-Picture!).",
    "Dynamically imports **`hls.js`** so Safari/non-MSE users don't download a single extra KB.",
    "`startLevel: 0` optimizes **TTFF**; `maxBufferLength: 30` cushions network dips; `backBufferLength: 30` **prunes old chunks** preventing RAM bloat on long movies!",
    "Cleanup calls **`hls?.destroy()`** (and clears native `src` + `.load()`) so buffered video memory releases immediately on unmount."
  ],
  blocks: {
    main: ["javascript", "attachHlsStream adapter (native Safari HLS + lazy hls.js MSE)"],
    intro: "Wire accessible WebVTT captions & poster LCP/CLS protection directly onto `<video>`:",
    blocks: [
      "main",
      {
        lang: "html",
        title: "Accessible <video> with poster (0 CLS) & WebVTT captions",
        src: "<video\n  poster=\"/thumb.avif\"\n  playsinline\n  preload=\"metadata\"\n  style=\"width:100%;aspect-ratio:16/9\"\n  crossorigin=\"anonymous\"\n>\n  <track kind=\"captions\" src=\"/subs-en.vtt\" srclang=\"en\" label=\"English\" default />\n</video>",
        notes: [
          "`playsinline` keeps iOS Safari from forcing fullscreen automatically; explicit `aspect-ratio: 16/9` prevents CLS!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "bw", label: "Measured bandwidth (kbps)", min: 500, max: 8000, step: 500, value: 4000 },
      { id: "buf", label: "Forward buffer (sec)", min: 1, max: 30, value: 15 }
    ],
    run: v => {
      const budget = v.bw * 0.8;
      const pick = v.buf < 4 ? "360p (PANIC DROP — protect against stall!)" : budget >= 5500 ? "1080p" : budget >= 2500 ? "720p" : "360p";
      return `Bandwidth: <b>${v.bw} kbps</b> (0.8× budget: <code>${budget.toFixed(0)} kbps</code>) · Buffer: <b>${v.buf}s</b><br>
        ABR selects: <b>${pick}</b>`;
    }
  },
  exercises: [
    [
      "Why start ABR at a **low** rendition instead of `1080p`?",
      "User has fast Wi-Fi yet hits Play on mobile. Why still start chunk #0 at `360p`/`480p`?",
      "TTFF metric.",
      "Guarantees **fast Time To First Frame (TTFF)** even if bandwidth estimate is wrong! ABR smoothly ramps to `1080p` by chunk #2."
    ],
    [
      "How do hover scrub previews avoid 300 HTTP requests?",
      "Dragging across a 60-minute video timeline shouldn't fire 300 image downloads. Solution?",
      "CSS background / sprite coordinates.",
      "Serve **1 single sprite-sheet image** (grid of tiny thumbnails) + a small **VTT cue map** mapping timestamp → `(x, y, w, h)`!"
    ],
    [
      "Why must `auto-hide` controls stay visible while keyboard-focused?",
      "A keyboard user tabs to the Captions button and pauses to read — 3 seconds later the controls vanish (`opacity: 0; pointer-events: none`). Fix?",
      "Accessibility focus rule.",
      "Suppress the auto-hide timer whenever **video is paused**, **any control has focus**, or a menu (quality/captions) is open!"
    ]
  ],
  myths: [
    ["A single `<video src='movie.mp4'>` works fine for long-form streaming.", "Wastes mobile data, slow seeking, and stalls hard when Wi-Fi dips — use **HLS/DASH ABR**!"],
    ["You should force `hls.js` on iOS Safari for consistency.", "Safari's **native HLS** has better battery, AirPlay, hardware decode, and background audio."],
    ["Buffer the entire 2-hour movie ahead of time so it never stalls.", "Crashes mobile RAM and wastes CDN bill when users quit at minute 3 — cap forward (`~30s`) AND prune back buffer!"],
    ["Unmuted `<video autoPlay>` works reliably across browsers.", "Blocked by Chrome/Safari autoplay policies — start **`muted`** (with an Unmute button) or show poster + Play!"],
    ["Forgetting `hls.destroy()` on unmount is harmless.", "Leaves live **MSE `SourceBuffer`s** and fetches pinned in memory (massive RAM leak!)."]
  ],
  mistakes: [
    "Skipping `backBufferLength` pruning (OOMs long viewing sessions!).",
    "Forgetting `hls.destroy()` in `useEffect` cleanup.",
    "Hiding video controls while keyboard focus or a captions menu is active.",
    "Omitting `aspect-ratio: 16/9` on the player container (huge CLS!)."
  ],
  say: "A single MP4 fails for real streaming because it can't adapt to fluctuating networks, wastes bandwidth and seeks poorly. I design streaming with CMAF keyframe-aligned 2 to 6 second segments served from edge CDNs using HLS and DASH manifests — native HLS on Safari/iOS for best battery and AirPlay, and lazy-loaded hls.js or shaka-player via MSE elsewhere. For fast TTFF, ABR starts conservatively low, keeps a 20 to 40 second forward buffer, uses a 0.8 bandwidth safety factor (dropping straight down if buffer dips under 4 seconds to avoid stalls), and prunes old back-buffer segments to bound RAM. Scrub previews come from a single sprite sheet plus VTT coordinates; controls stay accessible with semantic buttons, WebVTT captions, keyboard shortcuts, and focus-safe auto-hide; cleanup always calls hls.destroy(); and we track TTFF, rebuffer ratio under 0.5%, and fatal errors.",
  follow: [
    "For protected premium content I layer Encrypted Media Extensions (Widevine, FairPlay, PlayReady) over the same CMAF pipeline, and expose MediaSession metadata so hardware media keys and lock-screen controls work automatically.",
    ["Why does **CMAF** cut streaming costs roughly in half?", "HLS (`.m3u8`) and DASH (`.mpd`) playlists can both reference the **exact same fMP4 video segments**, avoiding storing duplicate encodings."],
    ["What is the #1 QoE metric predicting viewer abandonment?", "**Rebuffer ratio** (`totalStallTime / totalWatchTime`, target `< 0.5%`), alongside **TTFF**."],
    ["Why is **keyframe (GOP) alignment** required across `360p/720p/1080p`?", "So switching bitrates at any `2–6 s` segment seam decodes immediately without visual glitching or frozen frames."],
    ["How does a browser's autoplay policy affect video players?", "Unmuted autoplay is blocked; autoplay only succeeds **`muted`** (pair with a visible Unmute control) or after explicit user click."]
  ],
  check: [
    ["Which two HTTP adaptive streaming standards dominate the web?", "**HLS** (`.m3u8`, native Safari/iOS) and **DASH** (`.mpd`)."],
    ["What browser API lets `hls.js` feed fetched video chunks into a `<video>` element?", "**Media Source Extensions (MSE)**."]
  ],
  quiz: [
    ["Which segment format lets HLS and DASH share the **exact same** CDN files?", "**CMAF** (fragmented MP4 / fMP4)."],
    ["Name the two core video QoE metrics.", "**TTFF** (Time To First Frame) and **Rebuffer Ratio** (`stall / watch`)."],
    ["How do timeline hover previews show frames without firing 300 image requests?", "A single **sprite-sheet image** + VTT timestamp-to-coordinate map."],
    ["Which cleanup method frees MSE video buffers when unmounting `hls.js`?", "`hls.destroy()`."]
  ],
  keys: [
    "**CMAF (`2–6 s`) keyframe-aligned** chunks + **HLS** (Safari native) + **DASH / `hls.js` (MSE)**.",
    "ABR: **start low (TTFF)**, `0.8×` safety, panic-drop **`< 4 s` buffer**, prune **back buffer**.",
    "UX: **sprite-sheet previews**, **WebVTT captions**, keyboard shortcuts, **muted autoplay**, `16/9` **0 CLS**.",
    "Cleanup **`hls.destroy()`**; track **TTFF**, **rebuffer ratio (`< 0.5%`)**, errors."
  ],
  moreKeys: [
    "Keep auto-hide controls visible when paused, menu-open, or keyboard-focused.",
    "Use `MediaSession` API for lock-screen & hardware media keys."
  ],
  rule: "Stream aligned chunks, start fast, protect the buffer, free MSE on unmount, and track stalls relentlessly.",
  portal: {
    good: [
      "CMAF 2–6s aligned segments; native HLS (Safari/iOS) + lazy `hls.js`/Shaka (MSE elsewhere).",
      "Start low (TTFF), cap forward+back buffer, VTT sprite scrub & captions, `hls.destroy()`, track rebuffer ratio."
    ],
    code: {
      lang: "javascript",
      tags: ["system-design", "media", "performance"],
      src: "if (video.canPlayType('application/vnd.apple.mpegurl')) video.src = url;\nelse initHlsJs({ startLevel: 0, maxBufferLength: 30, backBufferLength: 30 });"
    }
  }
});
