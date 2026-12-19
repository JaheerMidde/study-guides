registerGuide("streaming", {
  id: "streaming",
  track: "ai",
  level: "Medium",
  title: "How do you stream a model’s reply into the page?",
  concepts: ["async", "networking", "security"],
  goal: "You will be able to show a model’s reply as it arrives, safely, with a way to stop it.",
  expects: "They want the full path, browser to your server to model, and the awkward parts: stop, errors halfway, and unsafe output.",
  ask: ["Why stream at all?", "How do you stop a reply?", "How do you show formatted output safely?"],
  words: [
    ["Model", "A program that writes text one piece at a time from what came before."],
    ["Prompt", "The text you send to the model."],
    ["API key", "A secret that identifies and bills your app. It must stay on the server."],
    ["Chunk", "One piece of a response. It can end in the middle of a word."],
    ["Decode", "Turning bytes into text."],
    ["Token", "A small piece of text a model produces."],
    ["Stream", "Data that arrives in pieces over one response."]
  ],
  like: [
    "Live subtitles",
    "You read along while the speaker is still talking.",
    [
      ["Streaming", "is words appearing as they are spoken."],
      ["Not streaming", "is a transcript sent after the speech."],
      ["Your server", "is the interpreter in the middle, who holds the pass to the event."]
    ]
  ],
  flow: [
    "Send prompt to your server",
    "Server calls the model and streams",
    "Browser reads chunks",
    "Append text; allow stop"
  ],
  read: "Text flows through the last two boxes many times for each question.",
  explain: [
    "Waiting for a whole answer feels slow. Streaming shows words as they are produced.",
    "Read the response body in chunks, decode them, and append. Offer a Stop button, and handle a stream that breaks halfway."
  ],
  steps: [
    [
      "Send it through your server",
      "The browser calls your endpoint, and your server calls the model.",
      "The key stays secret, and you can set limits."
    ],
    [
      "Read pieces as they come",
      "Take chunks from the body and decode them.",
      "The reader starts within moments, not after the full answer."
    ],
    [
      "Show it safely",
      "Add text as text, or sanitise formatted output.",
      "A model can repeat harmful markup that it was given."
    ],
    [
      "Handle the ending",
      "Cover done, stopped and failed. Keep the partial text.",
      "Half an answer is still useful. A blank screen is not."
    ]
  ],
  detail: {
    gives: "Something to read almost at once, and the chance to stop early.",
    not: "It does not make the full answer finish sooner, and it does not make the answer correct.",
    seq: {
      at: 2,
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
      at: 4,
      title: "Every way it can end",
      head: ["What happened", "What to show"],
      rows: [
        ["It finished", "The full answer, with copy and retry"],
        ["The person stopped it", "The partial answer, marked as stopped"],
        ["The connection dropped", "The partial answer and a retry button"],
        ["Too many requests", "A clear message with when to try again"],
        ["Nothing came back", "A short apology, not an empty box"]
      ],
      note: "Design these before the happy path. They are what people remember."
    }
  ],
  more: {
    "2": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "const bytes = new TextEncoder().encode('Hi 👋');\nconst parts = [bytes.slice(0, 5), bytes.slice(5)]; // cuts the emoji in half\nconsole.log(parts.map(p => new TextDecoder().decode(p)).join('') === 'Hi 👋');\nconst d = new TextDecoder();\nconsole.log(parts.map(p => d.decode(p, { stream: true })).join('') === 'Hi 👋');",
      out: "false\ntrue",
      see: "Network chunks can split a character. A streaming decoder waits for the rest.",
      trade: "Streaming feels faster, but errors can come after text is already on screen, so plan for half an answer."
    }
  },
  staff: [
    "Group updates per animation frame. Rendering on every token can jam the main thread.",
    "Half-finished Markdown is normal while streaming. Use a parser that copes, and sanitise the result.",
    "Watch time to first token, stop rate and cost per conversation, and limit use per person."
  ],
  deeper: {
    titles: ["Smooth updates", "Half-finished formatting", "Watch the numbers"],
    next: ["xss", "event-loop", "rendering-modes"],
    fails: [
      ["A proxy collects the stream", "All the text arrives at once", "Turn off buffering on that route"],
      ["The page scrolls by itself", "People cannot read earlier text", "Follow only when they are at the bottom"],
      ["The answer is wrong", "Confident but false text", "Show sources and make it easy to report"]
    ]
  },
  practice: {
    title: "How teams build it",
    points: [
      [
        "Keep the key on the server",
        "Anything sent to the browser can be copied. Your server should make the call."
      ],
      [
        "Announce calmly",
        "Screen readers should not hear every token. Announce the start and the end, or whole sentences."
      ],
      ["Save as you go", "Store the partial answer, so a reload does not lose it."]
    ]
  },
  senior: {
    measure: ["Time to first token, and time to the full answer.", "How often people stop, retry or lose the connection."],
    add: "They design for stopping, failing and wrong answers from the start, and they know what each conversation costs."
  },
  sources: [
    [
      "MDN: Using readable streams",
      "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams"
    ]
  ],
  code: "const res = await fetch('/chat', { method: 'POST', body, signal });\nif (!res.ok) throw new Error('Chat failed');\nconst reader = res.body\n  .pipeThrough(new TextDecoderStream()).getReader();\nfor (;;) {\n  const { value, done } = await reader.read();\n  if (done) break;\n  out.textContent += value;\n}",
  walk: [
    "`signal` lets a Stop button abort the request.",
    "`TextDecoderStream` joins characters that were split between chunks.",
    "The loop adds each piece with `textContent`, so nothing is parsed as HTML."
  ],
  blocks: {
    main: ["javascript", "read the stream"],
    intro: "The first block needs a server. The second imitates one, so you can watch the text grow.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "watch it grow",
        src: "async function* answer() {\n  for (const piece of ['Boots', ' are in', ' aisle 4.']) yield piece;\n}\n(async () => {\n  let text = '';\n  for await (const piece of answer()) {\n    text += piece;\n    console.log(text);\n  }\n})();",
        out: "Boots\nBoots are in\nBoots are in aisle 4.",
        notes: [
          "`async function*` hands out values one at a time, like a stream.",
          "Keep the whole text so far, so you can always redraw it correctly."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "len",
        label: "Answer length (tokens)",
        min: 50,
        max: 2000,
        step: 50,
        value: 500
      },
      {
        id: "rate",
        label: "Tokens per second",
        min: 10,
        max: 200,
        step: 10,
        value: 50
      }
    ],
    run: v => `Without streaming the user sees nothing for <b>${(v.len / v.rate).toFixed(1)} s</b>. With streaming, reading can start as soon as the first tokens arrive.`
  },
  demos: [],
  exercises: [
    [
      "Split a character",
      "Why can decoding each chunk on its own turn “é” into strange symbols?",
      "How many bytes does “é” use in UTF-8?",
      "It uses two bytes, and a chunk can end between them. `TextDecoderStream` keeps the first byte until the second arrives."
    ],
    [
      "Design the stop",
      "A reader presses Stop halfway. What happens in the page and on the server?",
      "Both sides must hear about it.",
      "The page aborts the request, keeps the partial text and marks it as stopped. The server notices and cancels the call to the model, so you stop paying."
    ]
  ],
  myths: [
    [
      "Streaming makes the answer arrive sooner.",
      "The first words arrive sooner. The full answer takes about as long."
    ],
    [
      "Each chunk holds one word.",
      "Chunks can end anywhere, even inside a character. Decode and join them properly."
    ],
    [
      "The model’s answer is safe to insert as HTML.",
      "Treat it like text from a stranger. Escape it, or sanitise the formatted version."
    ]
  ],
  mistakes: [
    "Putting the API key in browser code.",
    "Rendering model output as raw HTML.",
    "Forcing auto-scroll while the user is reading above."
  ],
  say: "The browser posts to my server, which holds the key and streams the model reply. I read chunks from the body, append safely, support stop with AbortController, keep partial text on errors, and announce updates politely to screen readers.",
  follow: [
    "The ending needs as much care as the streaming. An answer can finish, be stopped, lose its connection or hit a limit, and each case needs its own message. I keep the partial text in every case. I also group the updates once per frame, so a fast answer does not freeze the page. And I show the text as unverified, because a model can be wrong and sound sure.",
    [
      "Server-sent events or `fetch`?",
      "`EventSource` is simple and reconnects by itself, but it only sends `GET` requests. A chat usually needs a `POST`, so I read the stream from `fetch`."
    ],
    [
      "How do you render Markdown that is only half there?",
      "Render the whole text so far each time with a parser that accepts open blocks, and sanitise the result."
    ],
    [
      "How do you keep costs down?",
      "Limit length and use per person on the server, cancel when the reader leaves, and reuse answers where that is safe."
    ]
  ],
  check: [
    ["Why go through your own server?", "To keep the key secret and apply limits."],
    ["How do you stop a reply?", "Abort the fetch with `AbortController`, and cancel on the server too."]
  ],
  quiz: [
    [
      "Which number gets better with streaming, and which does not?",
      "Time to the first words gets better. Time to the full answer stays about the same."
    ],
    [
      "The connection drops halfway. What do you show?",
      "The text so far, a clear note that it is incomplete, and a way to try again."
    ]
  ],
  keys: ["The key stays on your server.", "Always offer Stop.", "Treat model output as untrusted."],
  moreKeys: [],
  rule: "Plan how it stops and how it fails before you plan how it looks.",
  portal: {}
});
