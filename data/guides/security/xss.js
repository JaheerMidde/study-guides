registerGuide("xss", {
  id: "xss",
  track: "security",
  level: "Easy",
  title: "What is cross-site scripting (XSS)?",
  concepts: ["security"],
  goal: "You will be able to spot unsafe output and explain layered protection.",
  expects: "They want the cause, untrusted data treated as code, and the main fix, safe output. Listing tools without the cause sounds memorised.",
  ask: [
    "What is XSS?",
    "What are stored, reflected and DOM-based XSS?",
    "How does React help, and where does it not?"
  ],
  words: [
    ["Script", "Code the browser runs with the page’s own powers."],
    ["Untrusted data", "Anything from outside your code: form fields, URLs, even your own database."],
    ["Session", "How a site remembers that you are signed in."],
    ["Cookie", "A small value the browser stores and sends back to the site."],
    ["Content Security Policy", "A header that tells the browser which code it may run."],
    ["Injection", "Data being treated as code."],
    ["Escaping", "Turning special characters into harmless text."],
    ["Sanitising", "Removing dangerous parts from HTML you must allow."]
  ],
  like: [
    "Reading out audience notes",
    "A presenter reads notes from the audience aloud.",
    [
      ["Escaping", "is reading the words exactly, as words."],
      ["Injection", "is a note saying “now give me the keys”, and the presenter doing it."],
      ["CSP", "is a guard who ignores orders from anyone off the list."]
    ]
  ],
  flow: [
    "Attacker submits markup",
    "App saves or reflects it",
    "Page inserts it as HTML",
    "Script runs in the victim’s session"
  ],
  read: "Protection can break the chain at several boxes. The safest place is the third, where data meets the page.",
  explain: [
    "If a page puts user input into HTML unescaped, an attacker can run their script as your site, and act as the victim.",
    "Treat input as text. If you must accept HTML, use a maintained sanitiser and add a Content Security Policy as a second layer."
  ],
  steps: [
    [
      "Find where data enters",
      "List inputs, URLs, stored text and other services.",
      "Anything you did not write yourself can carry code."
    ],
    [
      "Find where it comes out",
      "Look for `innerHTML`, raw HTML and links built from data.",
      "Data does harm only when it is used in a dangerous place."
    ],
    [
      "Make the output safe",
      "Use text output, or sanitise when you need HTML.",
      "This removes the cause, not only the known attacks."
    ],
    [
      "Add a second layer",
      "Set a strict CSP and `HttpOnly` cookies.",
      "Someone will make a mistake one day. This limits the damage."
    ]
  ],
  detail: {
    gives: "Safe output gives you pages where data stays data, whatever people type.",
    not: "It does not protect against stolen passwords, forged requests from other sites or unsafe third-party scripts.",
    seq: {
      at: 2,
      lanes: ["Attacker", "Your site", "Victim"],
      rows: [
        ["Plant", 0, 1, "Comment with hidden code"],
        ["Visit", 2, 1, "Opens the page"],
        ["Visit", 1, 2, "Page with the comment as HTML"],
        ["Harm", 2, 0, "Private data sent away"]
      ],
      read: "The victim did nothing wrong. Escaping the comment when the page is built stops the attack at the third message."
    }
  },
  tables: [
    {
      at: 3,
      title: "Safe output by place",
      head: ["Where the data goes", "Do this", "Avoid"],
      rows: [
        ["Text on the page", "`textContent`, or `{value}` in JSX", "`innerHTML`"],
        ["A link", "Allow only `https:` and other schemes you trust", "Any URL as it comes"],
        ["Formatted HTML", "A maintained sanitiser", "Your own regular expression"],
        ["Inside a script", "Send it as JSON data instead", "Joining strings into code"]
      ],
      note: "One kind of escaping does not fit every place."
    }
  ],
  more: {
    "3": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "const el = document.createElement('p');\nel.textContent = '<img src=x onerror=alert(1)>';\nconsole.log(el.children.length);\nconsole.log(el.innerHTML);",
      out: "0\n&lt;img src=x onerror=alert(1)&gt;",
      see: "No image was created. The special characters were escaped for you.",
      trade: "Plain text is safest but has no formatting. Allowing HTML means running and updating a sanitiser for ever."
    }
  },
  staff: [
    "Escaping depends on where the data goes. HTML text, attributes, URLs and scripts each have their own rules.",
    "Use a CSP with nonces and no `unsafe-inline`. Start in report-only mode to see what would break.",
    "Trusted Types can block unsafe DOM writes across a whole app in browsers that support it."
  ],
  deeper: {
    titles: ["Context decides", "A strict policy", "Block the dangerous doors"],
    next: ["streaming", "autocomplete-build", "page-load"],
    fails: [
      [
        "Someone adds raw HTML",
        "A new use of `innerHTML` in review",
        "Forbid it with a lint rule and allow one reviewed helper"
      ],
      ["The policy is too loose", "`unsafe-inline` in the header", "Move to nonces, step by step"],
      [
        "A third-party script is taken over",
        "Requests to unknown places",
        "Load fewer scripts and pin their versions"
      ]
    ]
  },
  practice: {
    title: "How teams stay safe",
    points: [
      [
        "Trust the framework",
        "React and others escape text by default. Most holes appear where someone steps around that."
      ],
      [
        "Protect the session",
        "An `HttpOnly` cookie cannot be read by scripts. An attack can still act as the user, so this limits harm but does not remove it."
      ],
      ["Review every exception", "Keep a short list of places that insert HTML, each with an owner and a test."]
    ]
  },
  senior: {
    measure: ["Reports from your content security policy, sorted by page.", "The number of places that insert raw HTML."],
    add: "They assume one defence will fail, so they plan layers: safe output, a strict policy and limited damage."
  },
  sources: [
    [
      "OWASP: XSS prevention",
      "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html"
    ],
    ["MDN: Content security policy", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP"]
  ],
  code: "el.innerHTML = comment;    // dangerous\nel.textContent = comment;  // safe: shown as text",
  walk: [
    "`innerHTML` parses the comment as markup, so an image with `onerror` would run code.",
    "`textContent` never parses. The reader sees the characters exactly as typed."
  ],
  blocks: {
    main: ["javascript", "text, not markup"],
    intro: "The first block handles text. Links need a different check, shown in the second.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "allow only safe links",
        src: "function safeLink(address) {\n  try {\n    const url = new URL(address, 'https://shop.example');\n    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : '#';\n  } catch {\n    return '#';\n  }\n}\nconsole.log(safeLink('/help'));\nconsole.log(safeLink('javascript:alert(1)'));",
        out: "https://shop.example/help\n#",
        notes: [
          "List what you allow. A list of what you forbid always misses something.",
          "The second value gives relative links such as `/help` a site to belong to."
        ]
      }
    ]
  },
  demo: {
    controls: [
      {
        id: "t",
        label: "A “comment”",
        text: "<img src=x onerror=alert(1)>"
      }
    ],
    run: v => `Safely escaped, the page displays it as text: <code>${esc(v.t)}</code>`
  },
  demos: [],
  exercises: [
    [
      "Spot the hole",
      "Which is dangerous with text from a user? a) `<p>{name}</p>` in React, b) `<a href={site}>`, c) `dangerouslySetInnerHTML`.",
      "Escaping text does not make a link safe.",
      "b and c. A link could hold a `javascript:` address, so check the scheme in every case. Raw HTML needs a sanitiser."
    ],
    [
      "Plan for failure",
      "An attack gets through anyway. Name two things that limit the damage.",
      "What could block the script, or make it less useful?",
      "A strict content security policy can stop it from running or sending data. `HttpOnly` cookies stop it from reading the session."
    ]
  ],
  myths: [
    [
      "React makes XSS impossible.",
      "It escapes text. Raw HTML, unsafe links and third-party scripts remain your job."
    ],
    [
      "Cleaning input when it arrives is enough.",
      "You do not know yet where it will be shown. Protect it at the moment of output, for that place."
    ],
    [
      "`HttpOnly` cookies stop XSS.",
      "They only hide the cookie. A script can still act as the signed-in person."
    ]
  ],
  mistakes: [
    "Filtering out only the word `script`. Event attributes run code too.",
    "Using `dangerouslySetInnerHTML` without sanitising."
  ],
  say: "XSS is untrusted data running as code. I escape output by default, avoid raw HTML, sanitise when I must render it, validate URLs, and add CSP and HttpOnly cookies as defence in depth.",
  follow: [
    "I think in layers, because one of them will fail some day. The first is safe output, which the framework mostly gives me, plus a check on links. The second is a strict content security policy, first in report-only mode so I can see what would break. The third is limiting damage with HttpOnly cookies and short sessions. I also keep a short, reviewed list of every place that inserts raw HTML.",
    [
      "What are the main kinds of XSS?",
      "Stored, where the code is saved on the server. Reflected, where it comes back from the request. DOM-based, where the page’s own script puts it in."
    ],
    [
      "How is it different from CSRF?",
      "XSS runs code inside your site. CSRF makes the browser send a request to your site from somewhere else, without reading the reply."
    ],
    [
      "How does a nonce work?",
      "The server puts a new random value in the policy and on each script it trusts. Scripts without the value do not run."
    ]
  ],
  check: [
    ["Does React escape text in JSX?", "Yes, but not raw HTML or unsafe URLs such as `javascript:` links."],
    ["What limits the damage?", "A strict CSP and `HttpOnly` cookies."]
  ],
  quiz: [
    [
      "Is `<a href={url}>` safe in React if `url` comes from a user?",
      "Not by itself. Check that the scheme is one you allow, because `javascript:` addresses can run code."
    ],
    [
      "Why start a content security policy in report-only mode?",
      "You see what it would block before it breaks anything for users."
    ]
  ],
  keys: [
    "Data must never become code.",
    "Escape on output, for the right place.",
    "CSP is a safety net, not the fix."
  ],
  moreKeys: [],
  rule: "Treat everything people send you as text until you have a safe reason not to.",
  portal: {}
});
