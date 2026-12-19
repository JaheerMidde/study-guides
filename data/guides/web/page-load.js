const PARTS = [
  [
    "Scheme",
    u => u.protocol.slice(0, -1),
    "How to talk"
  ],
  [
    "Host",
    u => u.hostname,
    "Which site"
  ],
  [
    "Port",
    u => u.port || { 'https:': '443', 'http:': '80' }[u.protocol],
    "Which door on the server"
  ],
  [
    "Path",
    u => u.pathname,
    "Which page or file"
  ],
  [
    "Query",
    u => u.search || '(none)',
    "Extra details"
  ],
  [
    "Fragment",
    u => u.hash || '(none)',
    "A place on the page. Never sent"
  ]
];
const CODES = {
  "200": ["OK", "The request worked.", "Nobody", "Use the body."],
  "201": ["Created", "Something new was saved.", "Nobody", "Show it, or go to its page."],
  "204": [
    "No Content",
    "It worked and there is no body.",
    "Nobody",
    "Do not call `response.json()`, because it would fail."
  ],
  "301": [
    "Moved Permanently",
    "The address has changed for good.",
    "You, if you own the link",
    "The browser follows by itself. Update your links."
  ],
  "304": [
    "Not Modified",
    "Your saved copy is still right.",
    "Nobody",
    "Nothing. The browser uses its copy, and `fetch` normally shows you a `200`."
  ],
  "400": [
    "Bad Request",
    "The server could not understand the request.",
    "You",
    "Fix the data. Sending it again will not help."
  ],
  "401": ["Unauthorized", "The server does not know who you are.", "The user", "Ask them to sign in, then try again."],
  "403": [
    "Forbidden",
    "The server knows you and says no.",
    "Someone who can give access",
    "Explain it. Signing in again will not help."
  ],
  "404": ["Not Found", "Nothing lives at this address.", "You", "Check the link, or show a helpful page."],
  "429": ["Too Many Requests", "You asked too often.", "You", "Wait as long as `Retry-After` says, then try again."],
  "500": [
    "Internal Server Error",
    "The server’s own code broke.",
    "The server team",
    "Apologise and offer to try again. Report it."
  ],
  "503": [
    "Service Unavailable",
    "The server is overloaded or being repaired.",
    "The server team",
    "Try again with longer and longer waits, if repeating is safe."
  ]
};
const inline = rich;

registerGuide("page-load", {
  id: "page-load",
  track: "web",
  order: 1,
  level: "Easy",
  title: "How does a browser load a page?",
  concepts: ["networking", "rendering"],
  goal: "You will be able to split an address into its parts, put every step of a page load in order, and say where the time goes. The running example is a shoe shop at `shop.example`.",
  expects: "This is a common warm-up. Nobody wants a networking lecture. They want the chain in the right order, the correct names for each part, and one or two places where it can go wrong or be made faster.",
  ask: [
    "What happens, step by step, after you press Enter on an address?",
    "What are the parts of a URL?",
    "What is inside an HTTP request and response?",
    "Which steps can be skipped on a second visit?"
  ],
  words: [
    ["Client", "The side that asks. On the web this is usually a browser on a phone or laptop."],
    ["Server", "The side that answers. A computer that waits for requests and sends something back."],
    ["Browser", "A client that can turn the reply into a page you can read and click."],
    ["Protocol", "Rules both sides agree on, so each knows what the other’s messages mean."],
    ["URL", "A full web address, such as `https://shop.example/shoes`."],
    [
      "Host",
      "The name of the site inside a URL, here `shop.example`. People remember names; networks use numbers."
    ],
    ["IP address", "The number that locates a machine on a network, such as `192.0.2.10`."],
    ["DNS", "The system that looks up a host name and returns an IP address."],
    ["Port", "A number that picks one service on a machine. HTTPS uses 443 unless the URL says otherwise."],
    ["Path", "The part after the host that says which thing you want, such as `/shoes`."],
    ["Query string", "Options after `?`, written as `name=value` and joined with `&`."],
    ["Fragment", "The part after `#`. The browser uses it to jump within a page and does not send it."],
    ["TCP", "A protocol that delivers bytes complete and in order."],
    ["TLS", "Encryption around a connection. It also lets the browser check the server’s identity."],
    ["HTTP and HTTPS", "The request and reply language of the web. HTTPS is the same language sent through TLS."],
    ["Request", "What the client sends: a method such as `GET`, a path, headers and sometimes a body."],
    ["Response", "What the server sends back: a status, headers and usually a body."],
    ["Header", "A labelled detail about a message, such as `Content-Type: text/html`."],
    ["Status code", "Three digits that sum up the result: `200` fine, `404` not found, `500` server error."],
    ["DOM", "The tree of objects the browser builds from HTML."],
    ["CSSOM", "The matching tree built from CSS."]
  ],
  like: [
    "Borrowing a book from a library far away",
    "You know the library’s name and the book you want, but not where the library is.",
    [
      ["The URL", "is your request slip: which library, which shelf, which edition, and a bookmark for yourself."],
      ["DNS", "is the directory that turns the library’s name into a street address."],
      ["TCP", "is reaching the front desk and knowing they can hear you."],
      ["TLS", "is the librarian showing an official badge, then talking with you in private."],
      [
        "The request and response",
        "are handing over the slip and getting the book, or hearing “we have no such book” (404)."
      ],
      ["Rendering", "is reading it. The first page mentions maps and pictures, so you send more slips for those."]
    ]
  ],
  flow: [
    "DNS lookup",
    "Connect and secure (TCP + TLS, or QUIC)",
    "Request and receive HTML",
    "Build DOM and CSSOM",
    "Render tree → layout → paint"
  ],
  who: ["DNS resolver", "browser + server", "browser ↔ server", "browser", "browser"],
  read: "Each box needs the one before it. The first two are about reaching the server, the third is the conversation, and the last two happen on your device. Extra files repeat box three, usually on the same connection.",
  explain: [
    "You type an address. The browser first finds which computer to talk to (DNS), opens a connection to it, secures that connection, and asks for the page.",
    "As HTML arrives, the browser builds the DOM. CSS builds a second tree of styles. The two are combined, each box is given a size and position (layout), and pixels are drawn (paint).",
    "CSS blocks drawing until it has loaded. A plain `<script>` blocks HTML parsing, which is why `defer` is useful."
  ],
  steps: [
    [
      "The browser reads the URL",
      "It splits the address into named parts.",
      "Each later step needs a different part, so they must be separated first.",
      [
        ["https://", "Scheme", "how to talk"],
        ["shop.example", "Host", "who to find"],
        ["/shoes", "Path", "which page"],
        ["?size=9", "Query", "options"],
        ["#reviews", "Fragment", "stays in the browser"]
      ]
    ],
    [
      "It looks for a shortcut",
      "The browser checks what it has already saved: a fresh copy of the page, the site’s IP address, or an open connection.",
      "Each thing it already has removes a trip over the network, which is usually the slowest part. This is why a second visit feels quicker."
    ],
    [
      "DNS finds the address",
      "A resolver, often run by your internet provider, is asked for the IP address of `shop.example`. If it does not know, it asks other DNS servers until the one responsible for the name answers.",
      "Networks deliver to numbers, not names. It also lets a shop move to a new server while its name stays the same."
    ],
    [
      "A connection opens",
      "With TCP, the browser says hello, the server answers, and the browser confirms. That exchange is the handshake.",
      "After it, both sides know the other is there, and lost pieces are sent again. It costs one round trip."
    ],
    [
      "The connection is secured",
      "With TLS, the server shows a certificate for its name, the browser checks it, and both agree on keys. HTTP/3 does this and the previous step together, using QUIC.",
      "Without it, others on the network could read or change the page, or pretend to be the shop. It does not prove that the shop is honest."
    ],
    [
      "The browser sends a request",
      "It is a short message: one line saying what it wants, then headers with details. In the older text form it looks like this.",
      "The server knows nothing about you except what this message says."
    ],
    [
      "The server responds",
      "It sends a status, its own headers, a blank line and then the HTML.",
      "The status says how it went. The headers say what the content is and how long it may be saved."
    ],
    [
      "The browser builds its trees and fetches more files",
      "The first response is usually only HTML. The browser reads it from the top and builds the DOM. Each stylesheet, script or image it meets is another request, normally on the connection that is already open. CSS becomes the CSSOM.",
      "One page is really many requests, which is why fewer and smaller files help. The browser also needs both structure and style before it can decide what anything looks like."
    ],
    [
      "The page is drawn",
      "Layout works out sizes and positions, paint fills in pixels, and compositing stacks the layers.",
      "Keeping these apart lets the browser redo only what changed when you scroll or click."
    ],
    [
      "Where did the HTML come from?",
      "A static site hands out files prepared earlier. A dynamic site runs code for each request, perhaps reading a database. Many sites mix both: a prepared page with live parts.",
      "Static is fast, cheap and easy to copy around the world. Dynamic can be personal and up to date, but it costs more and can fail in more ways."
    ],
    [
      "Watch it happen",
      "Your browser records every request. These steps work in Chrome, Edge and Firefox. Safari needs its developer features turned on in settings first.",
      "Seeing it once is worth more than reading about it twice, and it is how you will find real bugs."
    ]
  ],
  detail: {
    gives: "HTTPS gives you privacy (others see scrambled bytes), integrity (changes are noticed) and identity (you reached the owner of that name).",
    not: "It does not promise that the owner is honest or that the site has no bugs. A scam site can have a valid certificate.",
    points: {
      "5": [
        "The browser says hello and lists the encryption it supports.",
        "The server chooses, and sends a certificate: a signed statement that it controls `shop.example`.",
        "The browser checks the signature, the dates and the name. If one is wrong, you see a full-page warning.",
        "Both sides work out the same secret key without ever sending it. Everything after that is encrypted."
      ],
      "11": [
        "Open any site. Press `F12`, or `Cmd` + `Option` + `I` on a Mac.",
        "Choose the Network tab, tick “Disable cache”, and reload.",
        "Click the first row. It is the HTML. Headers shows the address, method, status and both sets of headers.",
        "Open Timing to see DNS, connecting, TLS and waiting for the first byte.",
        "Look at the other rows. Each one is a file the HTML asked for, and the bars beside them are called the waterfall."
      ]
    },
    raw: {
      "6": {
        text: "GET /shoes?size=9 HTTP/1.1\nHost: shop.example\nAccept: text/html\nAccept-Language: en-GB\nCookie: basket=abc123",
        notes: [
          "The first line holds the method, the path with its query, and the version.",
          "`Host` matters because one server can run many sites.",
          "A blank line ends the headers. A `GET` normally has no body after it.",
          "`#reviews` is missing, because the browser kept it."
        ]
      },
      "7": {
        text: "HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nCache-Control: max-age=60\n\n<!doctype html>\n<title>Shoes</title> ...",
        notes: [
          "The first line says how it went.",
          "`Content-Type` tells the browser how to read the body.",
          "`Cache-Control` says this copy may be reused for 60 seconds.",
          "HTTP/2 and HTTP/3 send the same information in a compact binary form."
        ]
      }
    },
    code: {
      "8": {
        lang: "html",
        src: "<link rel=\"stylesheet\" href=\"/shop.css\">      <!-- request 2 -->\n<script src=\"/basket.js\" defer></script>      <!-- request 3 -->\n<img src=\"/boots.jpg\" alt=\"Brown boots\">      <!-- request 4 -->"
      }
    },
    bars: {
      title: "Time until the first byte, with 80 ms round trips and 200 ms of server work",
      rows: [
        [
          "First visit",
          [
            ["DNS", 80],
            ["TCP", 80],
            ["TLS", 80],
            ["Request", 80],
            ["Server", 200]
          ]
        ],
        [
          "Connection already open",
          [
            ["Request", 80],
            ["Server", 200]
          ]
        ]
      ],
      read: "The first visit takes 520 ms and the second 280 ms, with the same server and the same code. Try your own numbers in the live demo in the next section."
    },
    cards: {
      "7": {
        rows: [
          ["1xx", "Wait", "More is coming. You will rarely meet these."],
          ["2xx", "It worked", "Carry on."],
          ["3xx", "Look elsewhere", "Follow the new address, or use your saved copy."],
          ["4xx", "Problem with the request", "Change something before you try again."],
          ["5xx", "Problem on the server", "Your request may be fine. Waiting can help."]
        ],
        read: "Learn the first digit before any single code. It tells you who has to fix the problem."
      }
    },
    seq: {
      at: 5,
      lanes: ["Browser", "DNS resolver", "Web server"],
      rows: [
        ["DNS", 0, 1, "Where is shop.example?"],
        ["DNS", 1, 0, "192.0.2.10"],
        ["TCP", 0, 2, "Can we talk? (SYN)"],
        ["TCP", 2, 0, "Yes (SYN-ACK)"],
        ["TCP", 0, 2, "Good, starting (ACK)"],
        ["TLS", 0, 2, "Hello, this is what I support"],
        ["TLS", 2, 0, "My certificate and key share"],
        ["TLS", 0, 2, "Done, encrypted from now on"],
        ["HTTP", 0, 2, "GET /shoes?size=9"],
        ["HTTP", 2, 0, "200 OK and the HTML"]
      ],
      read: "Count the round trips before any HTML arrives: DNS, TCP, TLS and the request make four. Saved answers and open connections remove the first three."
    }
  },
  tables: [
    {
      at: 6,
      title: "Methods: what do you want to do?",
      head: ["Method", "Meaning", "In the shoe shop", "Body?"],
      rows: [
        ["`GET`", "Read something, change nothing", "Show size 9 shoes", "No"],
        ["`POST`", "Send data to create something or start an action", "Place an order", "Yes"],
        ["`PUT`", "Replace the whole thing", "Swap my address for this one", "Yes"],
        ["`PATCH`", "Change part of it", "Change only the postcode", "Yes"],
        ["`DELETE`", "Remove it", "Take this out of my basket", "Usually no"]
      ],
      note: "A method is **safe** when it only reads. It is **idempotent** when repeating it leaves the same result as doing it once, which is true of `GET`, `PUT` and `DELETE`. Sending `POST` twice may place two orders, so do not retry it blindly."
    },
    {
      at: 7,
      title: "Status codes worth knowing",
      head: ["Code", "Name", "In the shoe shop"],
      rows: [
        ["`200`", "OK", "Here are the shoes you asked to see."],
        ["`201`", "Created", "Your order has been placed. Common after a `POST`."],
        ["`204`", "No Content", "It is out of your basket, and there is nothing more to say."],
        ["`301`", "Moved Permanently", "`/trainers` is now `/shoes`. Remember the new address."],
        ["`302`", "Found", "Go to `/sign-in` this time, but keep using the old address."],
        ["`304`", "Not Modified", "The photo you saved is still the right one. Nothing is sent again."],
        ["`400`", "Bad Request", "Size “purple” makes no sense."],
        ["`401`", "Unauthorized", "We do not know who you are. Despite the name, it means “not signed in”."],
        ["`403`", "Forbidden", "We know who you are, but this is for staff only."],
        ["`404`", "Not Found", "We have no page at this address."],
        ["`429`", "Too Many Requests", "Slow down. A `Retry-After` header may say for how long."],
        ["`500`", "Internal Server Error", "Our code broke while handling your request."],
        ["`503`", "Service Unavailable", "We are overloaded or closed for repairs. Try again soon."]
      ],
      note: "People often mix up `401` and `403`. Signing in can fix a **401**. It will not fix a **403**."
    }
  ],
  more: {
    "1": {
      how: "Press F12 (or right-click and choose Inspect), open the Console tab, paste this and press Enter. If Chrome blocks the paste, type `allow pasting` first.",
      lang: "js",
      code: "const u = new URL('https://shop.example/shoes?size=9&colour=dark%20red#reviews');\nconsole.log(u.hostname, u.pathname);\nconsole.log(u.search);\nconsole.log(u.searchParams.get('colour'));\nconsole.log(u.hash);",
      out: "shop.example /shoes\n?size=9&colour=dark%20red\ndark red\n#reviews",
      see: "A space travels as `%20`. The browser encodes and decodes it for you.",
      trade: "Paths and queries are easy to share and bookmark, but they also end up in history and server logs. Never put a password or token there."
    },
    "2": {
      trade: "A long cache life is fast but can show old content. A short one is fresh but makes more trips. Names that change with each release give you both."
    },
    "3": {
      how: "Open a terminal and look up a real name.",
      lang: "terminal",
      code: "nslookup example.com",
      see: "One or more IP addresses. They can differ between places and over time.",
      trade: "DNS answers carry a time to live. A long one means fewer lookups, but a server move takes longer to reach everyone."
    },
    "7": {
      how: "Ask a real server for its headers only.",
      lang: "terminal",
      code: "curl -I https://example.com",
      see: "A status line first, then headers such as `content-type`. There is no body, because `-I` asks for headers only."
    }
  },
  staff: [
    "Distance dominates the first byte. A CDN, connection reuse and fewer redirects often beat code changes.",
    "Give files with a hash in their name a very long cache life, and make the HTML revalidate, so a release shows up at once.",
    "Retry only requests that are safe to repeat, with growing and slightly random delays, or you make an outage worse.",
    "Compare real users by country and network at the 75th percentile. An office laptop hides the problem."
  ],
  deeper: {
    titles: ["Where the time goes", "Saved copies", "When things fail", "Measure real people"],
    next: ["rendering-modes", "vitals", "xss"]
  },
  practice: {
    title: "How teams shorten the wait",
    after: 0,
    points: [
      [
        "Keep connections open",
        "After the handshakes, many requests can share one connection. With HTTP/1.1 each connection handles one request at a time, so browsers open several. HTTP/2 sends many at once over a single connection."
      ],
      [
        "Use HTTP/3 where you can",
        "It runs on QUIC, which sets up the connection and the encryption together. One lost packet also holds up fewer requests. Browser and server agree on the version, so you mostly just switch it on at your host or CDN."
      ],
      [
        "Connect early",
        "`<link rel=\"preconnect\" href=\"https://images.example\">` opens a connection before the first image needs it. `dns-prefetch` does only the DNS part. Use these for one or two important hosts, not for all of them."
      ],
      ["Move closer", "A CDN keeps copies near your visitors, so each round trip is shorter."],
      [
        "Remove redirects",
        "Going from `http://shop.example` to `https://shop.example` and then to `https://www.shop.example` adds two extra requests before anything useful happens. Link straight to the final address."
      ]
    ],
    waterfall: {
      title: "A page as a waterfall",
      rows: [
        [
          "index.html",
          0,
          ["DNS", 80],
          ["TCP", 80],
          ["TLS", 80],
          ["Waiting", 280],
          ["Download", 40]
        ],
        [
          "shop.css",
          560,
          ["Waiting", 100],
          ["Download", 20]
        ],
        [
          "basket.js",
          560,
          ["Waiting", 100],
          ["Download", 80]
        ],
        [
          "boots.jpg",
          560,
          ["Waiting", 100],
          ["Download", 200]
        ]
      ],
      read: "These are example numbers. Only the first row pays for DNS, TCP and TLS. The other files cannot start until the HTML has named them, so every delay in the first row moves all the rows below it."
    },
    more: {
      after: 1,
      paragraphs: [
        "The fastest request is the one you never send. With `Cache-Control: max-age=60`, the browser may reuse its copy for a minute without asking anyone.",
        "After that it can ask a small question: “I have the version with this `ETag`. Is it still right?” An `ETag` is a fingerprint of the content. If nothing changed, the server answers `304` with no body.",
        "A safe recipe has two parts. Files such as `basket.4c1d9e.js` can be kept for a year, because new content gets a new name. The HTML should be checked every time, because it holds those names."
      ],
      layers: {
        title: "Who answers first?",
        rows: [
          ["Browser cache", "On your device. Almost instant, and nothing is sent."],
          ["CDN", "A shared copy nearby. One short round trip."],
          ["Your own server", "The full journey, and code or a database may run."]
        ],
        read: "A request moves right only when the layer before it has no usable copy. Answers on the left are faster and cheaper, but they can be out of date, so match the cache time to how often the content changes."
      }
    }
  },
  senior: {
    layers: {
      title: "What can go wrong, layer by layer",
      head: ["Layer", "Often the cause", "What you see", "First check"],
      rows: [
        [
          "URL",
          "A typo, bad encoding, or private data in the query",
          "`404`, or secrets in logs and history",
          "Read the address carefully"
        ],
        [
          "DNS",
          "The name is wrong, has expired, or cannot be looked up",
          "“Site can’t be reached”, with `ERR_NAME_NOT_RESOLVED` in Chrome",
          "Run `nslookup` on the name"
        ],
        [
          "TCP",
          "The server is off, or a firewall or wrong port blocks you",
          "Refused at once, or a long wait and a timeout",
          "Try another network"
        ],
        [
          "TLS",
          "The certificate is out of date or for another name, or the device clock is wrong",
          "A full-page warning",
          "Read the certificate dates and name"
        ],
        [
          "HTTP",
          "A bad request, no permission, too many requests, or a server bug",
          "A status starting with 4 or 5",
          "Read the status, then the response body"
        ],
        [
          "Content",
          "The wrong `Content-Type`, an old cached file, or an `http` file on an `https` page",
          "Strange characters, missing styles, console errors",
          "Read the console and the headers"
        ]
      ],
      note: "Find the failing layer **before** you try to fix anything. No response at all is a network problem. A response with 4 or 5 in front is an answer, and `fetch` does not throw for it, so check `response.ok` yourself."
    },
    groups: [
      [
        "Use codes and methods honestly",
        [
          [
            "Say what happened",
            "Never send `200` with an error inside. Caches, monitoring and search engines trust the number."
          ],
          [
            "Make retries safe",
            "A payment may have gone through even if the reply was lost. Send a unique idempotency key with the `POST`, so the server can recognise a repeat. Wait longer after each try, and follow `Retry-After`."
          ],
          [
            "Never change data with `GET`",
            "Browsers may load links early and crawlers follow them. A delete link will one day be opened by a machine."
          ]
        ]
      ],
      [
        "Security and privacy on the way",
        [
          [
            "Stay on HTTPS",
            "The `Strict-Transport-Security` header tells browsers to refuse plain HTTP for your site for a set time. It cannot be taken back quickly, so start with a short time."
          ],
          [
            "Keep secrets out of the address",
            "URLs end up in history, server logs and analytics, and can reach other sites in the `Referer` header."
          ],
          [
            "Read the padlock correctly",
            "It means a private connection to that name. It says nothing about who is behind it."
          ]
        ]
      ]
    ],
    measure: [
      "**One visit:** time for DNS, connecting, TLS, first byte and download. The snippet below reads them for the page you are on.",
      "**Real visitors:** first byte and LCP at the 75th percentile, split by country and device.",
      "**Server and CDN:** the share of 5xx answers, how often the cache answers, and p95 and p99 times. An average hides the slow ones."
    ],
    code: {
      lang: "javascript",
      src: "const [n] = performance.getEntriesByType('navigation');\nconsole.table({\n  dns: n.domainLookupEnd - n.domainLookupStart,\n  connect: n.connectEnd - n.connectStart,      // includes TLS\n  waiting: n.responseStart - n.requestStart,\n  download: n.responseEnd - n.responseStart\n});",
      see: "Four times in milliseconds. Zeros for `dns` and `connect` usually mean a saved answer or an open connection."
    },
    add: "They count round trips and name the cache that could remove each one. They treat “no answer” and “a bad answer” as two different cases in code. They treat headers as part of the product, and they back up claims with numbers from real visitors."
  },
  sources: [
    ["HTTP semantics, RFC 9110", "https://www.rfc-editor.org/rfc/rfc9110.html"],
    ["TLS 1.3, RFC 8446", "https://www.rfc-editor.org/rfc/rfc8446.html"],
    [
      "MDN: How browsers work",
      "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work"
    ]
  ],
  code: "<head>\n  <link rel=\"stylesheet\" href=\"app.css\">  <!-- blocks first paint -->\n  <script src=\"app.js\" defer></script>    <!-- runs after parsing -->\n</head>",
  walk: [
    "The stylesheet is in the `head`, so the browser finds it early. It holds back the first paint, which avoids a flash of unstyled content.",
    "`defer` lets the script download while parsing continues, then runs it once the HTML has been parsed."
  ],
  blocks: {
    main: ["html", "the HTML that asks for more files"],
    intro: "The first two blocks do by hand what the browser does in steps 1 and 6: take the address apart, then write the request. Paste them into the Console together, or save them in one file and run it with Node.",
    blocks: [
      {
        lang: "javascript",
        title: "take the address apart",
        src: "const address = new URL('https://shop.example/shoes?size=9#reviews');\nconst usualPort = { 'https:': '443', 'http:': '80' };\n\nconst parts = {\n  scheme: address.protocol.slice(0, -1),\n  host: address.hostname,\n  port: address.port || usualPort[address.protocol],\n  path: address.pathname,\n  size: address.searchParams.get('size'),\n  fragment: address.hash.slice(1)\n};\nfor (const name in parts) console.log(name + ': ' + parts[name]);",
        out: "scheme: https\nhost: shop.example\nport: 443\npath: /shoes\nsize: 9\nfragment: reviews",
        notes: [
          "`new URL()` throws an error for `shop.example` on its own, because the scheme is missing. The address bar adds it for you; code does not.",
          "`address.port` is empty when the usual port is used, so we fill it in ourselves.",
          "`searchParams` also decodes the values, so you never need to split the query by hand."
        ]
      },
      {
        lang: "javascript",
        title: "write the request",
        cont: true,
        src: "const lines = [\n  'GET ' + address.pathname + address.search + ' HTTP/1.1',\n  'Host: ' + address.host,\n  'Accept: text/html'\n];\nconst request = lines.join('\\r\\n') + '\\r\\n\\r\\n';\nconsole.log(JSON.stringify(request));",
        out: "\"GET /shoes?size=9 HTTP/1.1\\r\\nHost: shop.example\\r\\nAccept: text/html\\r\\n\\r\\n\"",
        notes: [
          "The fragment is missing on purpose. It never leaves the browser.",
          "HTTP/1.1 ends each line with `\\r\\n`. The empty line at the end says “no more headers”.",
          "`JSON.stringify` is only there to make those hidden characters visible."
        ]
      },
      "main"
    ]
  },
  demo: {
    controls: [
      {
        id: "rtt",
        label: "Round-trip time (ms)",
        min: 10,
        max: 400,
        value: 80
      },
      {
        id: "server",
        label: "Server think time (ms)",
        min: 0,
        max: 1000,
        value: 200
      }
    ],
    run: v => `A simplified first visit needs 4 round trips (DNS, TCP, TLS, request): about <b>${v.rtt * 4 + v.server} ms</b> before the first byte of HTML arrives. Raise the round-trip time and see why servers close to users matter.`
  },
  demos: [
    {
      title: "Take any address apart",
      read: "Change the address and watch the request change. Nothing is sent anywhere.",
      presets: [
        "address",
        [
          ["Simple page", "https://shop.example/"],
          ["With a query", "https://shop.example/shoes?size=9#reviews"],
          ["Own port", "http://localhost:3000/cart"],
          ["Missing scheme", "shop.example/shoes"]
        ]
      ],
      controls: [
        {
          id: "address",
          label: "Address",
          text: "https://shop.example/shoes?size=9#reviews"
        }
      ],
      run: v => {
        let u;
        try { u = new URL(v.address); } catch { return '<b>Not a complete address.</b> Code needs the scheme too, such as <code>https://</code>. The address bar adds it for you.'; }
        if (!/^https?:$/.test(u.protocol)) return `<b>No web request.</b> The scheme <code>${esc(u.protocol)}</code> is not <code>http:</code> or <code>https:</code>.`;
        const local = /^(localhost|\[.*\]|[\d.]+)$/.test(u.hostname);
        const steps = [local ? `No normal DNS lookup: <code>${esc(u.hostname)}</code> is an IP address or your own machine.` : `Find the IP address of <code>${esc(u.hostname)}</code>, unless it is saved.`,
          `Open a connection to port ${esc(PARTS[2][1](u))}, unless one is open.`,
          u.protocol === 'https:' ? 'Check the certificate and switch on encryption.' : '<b>No encryption.</b> Anyone on the way can read this.',
          'Send the request below.', ...(u.hash ? [`After the page arrives, look for the element with the id in <code>${esc(u.hash)}</code>.`] : [])];
        return `<div class="scroll"><table><thead><tr><th scope="col">Part</th><th scope="col">Value</th><th scope="col">Meaning</th></tr></thead><tbody>${PARTS.map(([name, get, why]) => `<tr><th scope="row">${name}</th><td><code>${esc(get(u))}</code></td><td>${why}</td></tr>`).join('')}</tbody></table></div>
          <b>What the browser does</b><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol><b>The request, in its older text form</b><pre><code>${esc(`GET ${u.pathname}${u.search} HTTP/1.1\nHost: ${u.host}\nAccept: text/html`)}</code></pre>`;
      }
    },
    {
      title: "What does this status code mean?",
      read: "Guess who has to act before you read the answer.",
      controls: [
        {
          id: "code",
          label: "Status code",
          options: ["200", "201", "204", "301", "304", "400", "401", "403", "404", "429", "500", "503"]
        }
      ],
      run: v => {
        const [name, what, who, code] = CODES[v.code];
        return `<b>${esc(v.code)} ${esc(name)}</b><ul><li>${inline(what)}</li><li><b>Who acts:</b> ${inline(who)}</li><li><b>What your code should do:</b> ${inline(code)}</li><li><b>Does <code>fetch</code> throw?</b> No. <code>response.ok</code> is <code>${v.code === '304' ? 'true, because it sees a 200' : v.code === '301' ? 'set by the page it leads to' : v.code < 300}</code>.</li></ul>`;
      }
    }
  ],
  exercises: [
    [
      "Name every part",
      "Write down the scheme, host, port, path, query and fragment of `http://library.example:8080/books/history?page=2&sort=new#top`. Which part does the server never see?",
      "The port is written in the address this time, so you do not need the usual one.",
      "Scheme `http`, host `library.example`, port `8080`, path `/books/history`, query `page=2&sort=new`, fragment `top`. The server never sees the fragment. Paste the address into the demo above to check."
    ],
    [
      "Count the round trips",
      "One round trip takes 50 ms and the server needs 100 ms. How long until the first byte on a first visit over HTTPS? And when the connection is already open?",
      "Count DNS, TCP, TLS and the request as one round trip each.",
      "First visit: 4 × 50 + 100 = 300 ms. Connection open: 50 + 100 = 150 ms."
    ],
    [
      "Find out which layer failed",
      "In the Console of any site, run `fetch(\"/no-such-page\").then(r => console.log(r.ok, r.status))`. Then turn off your network and run it again. What is different?",
      "One of them is an answer from a server. The other is no answer at all.",
      "On most sites the first logs `false 404`: the promise worked and the status is bad. The second rejects with a `TypeError`, because nobody answered. A site with a service worker may reply even when you are offline."
    ]
  ],
  myths: [
    [
      "One page is one request.",
      "The HTML is only the first. Styles, scripts, fonts and images usually bring many more."
    ],
    [
      "The server can see everything in the address bar.",
      "The part after `#` stays in the browser. If the server needs a value, put it in the path or the query."
    ],
    [
      "A `404` means the connection is broken.",
      "It proves the opposite. You reached a server, and it answered that nothing lives at that address."
    ],
    [
      "The padlock shows that a site can be trusted.",
      "It shows that the connection is private and belongs to that name. A dishonest site can have one too."
    ],
    [
      "Use `GET` to read and `POST` for everything else, and the rest does not matter.",
      "The method tells browsers, caches and other programs what is safe to repeat. Using the wrong one leads to double orders and stale pages."
    ],
    [
      "DNS is asked again for every file.",
      "The answer is saved for a while, and an open connection needs no lookup at all."
    ],
    [
      "A faster server fixes a slow page.",
      "Only the waiting part. Distance, file size, and scripts that block the page often cost more."
    ]
  ],
  mistakes: [
    "Saying the browser waits for all the HTML before it starts working. It parses as bytes arrive.",
    "Forgetting caches: DNS, the connection and files can all be reused."
  ],
  say: "The browser resolves the domain with DNS, opens a secure connection and requests the HTML. It parses HTML into the DOM and CSS into the CSSOM, combines them into a render tree, then does layout and paint. CSS blocks rendering and plain scripts block parsing, so I load scripts with defer and keep critical CSS small.",
  follow: [
    "On a first visit, most of the wait before the HTML is round trips: one each for DNS, the connection, encryption and the request. So I look at distance and caching before code. A CDN shortens each trip, open connections skip most of them, and hashed file names let me cache assets for a long time. When something fails, I first find the layer. No response is a network problem, and a 4xx or 5xx is an answer. I check all this in the Network panel, then confirm it with data from real users.",
    [
      "What is the difference between `401` and `403`?",
      "`401` means the server does not know who you are, so signing in may help. `403` means it knows you, or does not care who you are, and still refuses. Signing in again will not help."
    ],
    [
      "What does HTTPS protect, and what does it not?",
      "It keeps the content private, shows if it was changed, and proves the name of the site. It does not prove that the owner is honest, and others on the network can often still see which site you visit."
    ],
    [
      "The page is slow only for users far away. What do you do?",
      "I compare first-byte times by country. If distance is the cause, I serve files, and HTML where possible, from a CDN. Then I remove redirects and extra hosts, because each one adds more long trips."
    ],
    [
      "Is it safe to repeat a failed request?",
      "For `GET`, `PUT` and `DELETE`, usually, because repeating them should leave the same result. For a `POST` such as a payment, only with an idempotency key, so the server can recognise the repeat."
    ]
  ],
  check: [
    [
      "Why does a `<script>` without `defer` slow the page?",
      "HTML parsing stops while the script downloads and runs."
    ],
    [
      "What is the difference between layout and paint?",
      "Layout works out sizes and positions; paint fills in pixels."
    ]
  ],
  quiz: [
    [
      "Sort these: request, certificate check, name lookup, drawing the page, connection.",
      "Name lookup, connection, certificate check, request, drawing the page. Each one needs the result of the one before it."
    ],
    [
      "For `https://shop.example:8443/bags?color=red#top`, what goes into the `Host` header?",
      "`shop.example:8443`. The port is included because it is not the usual one. The path and query go into the first line, and `#top` is not sent."
    ],
    [
      "You asked whether a saved file is still right, and the answer is `304`. What was downloaded?",
      "Only headers. There is no body, and the browser shows the copy it already has."
    ],
    [
      "`fetch` receives a `503`. Which runs: the code after `await`, or the `catch`?",
      "The code after `await`, because a response arrived. Check `response.ok` there. `catch` is for no response at all."
    ]
  ],
  keys: [
    "Address, DNS, connection, request, response, trees, pixels.",
    "CSS blocks rendering. Plain scripts block parsing.",
    "A 404 means the server answered. A DNS error means you never reached it.",
    "Round trips cost the most for people far from the server."
  ],
  moreKeys: [
    "Requests and responses share one shape: a first line, headers, a blank line and perhaps a body.",
    "HTTPS protects the connection. It says nothing about how honest the site is."
  ],
  rule: "Before you fix a web problem, find the layer that failed: name, connection, encryption, answer or content.",
  portal: {
    good: [
      "A URL has a scheme, host, optional port, path, query and fragment. The fragment stays in the browser.",
      "DNS gives an IP address. The browser then connects and sets up encryption before sending the request.",
      "A request has a method, path, headers and sometimes a body. A response has a status, headers and usually a body.",
      "Status groups: 2xx worked, 3xx look elsewhere or reuse your copy, 4xx the request was wrong, 5xx the server failed.",
      "Watch it all in the DevTools Network tab: reload, click the first row and open Timing."
    ],
    code: {
      lang: "javascript",
      tags: ["http", "url", "dns", "network"],
      src: "// Run with: node url.js\n// Which parts of an address reach the server, and which stay behind?\nconst url = new URL('https://shop.example/shoes?size=9&sort=price#reviews');\n\nconst sent = url.pathname + url.search;\nconsole.log('DNS looks up: ', url.hostname);\nconsole.log('Port:         ', url.port || (url.protocol === 'https:' ? 443 : 80));\nconsole.log('Request line: ', 'GET ' + sent + ' HTTP/1.1');\nconsole.log('Query values: ', Object.fromEntries(url.searchParams));\nconsole.log('Never sent:   ', url.hash);\n\n// Try it: add :8080 after the host, or a second size in the query."
    }
  }
});
