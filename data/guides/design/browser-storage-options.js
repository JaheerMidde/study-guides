(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('browser-storage-options', {
    schema: 3,
    id: 'browser-storage-options',
    track: 'design',
    order: 6,
    level: 'Easy',
    title: 'Cookies, localStorage, sessionStorage and IndexedDB: what goes where',
    concepts: ['browser', 'storage', 'security', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can say for each piece of data where in the browser it belongs, and what must never be stored there.',
    ask: ['How do **cookies**, **`localStorage`**, **`sessionStorage`** and **IndexedDB** differ?', 'Where do the **login**, the **theme**, a **half-written text** and **2,000 records** belong?', 'Why should a **login token** not be in `localStorage`?', 'Why can `localStorage` **slow down** a page?', 'When may the browser **delete** your data?'],
    plain: 'The browser has four places in which a page can keep something. Which one do you take for what?',
    start: {
      know: 'You can write JavaScript objects and turn them into text with `JSON.stringify`.',
      need: 'Everything in this guide lives on the **device of the user**. So the user can see it, change it and delete it. Never store there what only you may know.'
    },
    words: [
      ['Cookie', 'A small text that the browser sends along with every request.'], ['localStorage', 'Text under a name. Stays until someone deletes it.'], ['sessionStorage', 'The same, but only for this tab.'], ['IndexedDB', 'A small database in the browser.'], ['Origin', 'Protocol, host and port. Each origin has its own storage.'], ['Synchronous', 'The page waits until it is finished.'], ['Token', 'A text that proves who you are.'], ['Quota', 'How much a page may store.'],
      ['OPFS', 'A private folder for files that belongs to your origin. The user does not see it.'],
      ['Partitioned storage', 'The storage of a frame from another site is separate for each page in which it is embedded.']
    ],
    big: [
      { figure: 'four' },
      { table: { title: 'The four places', head: ['', 'How much?', 'How long?', 'Sent to the server?'], rows: [['**Cookie**', '4 KB each', 'As you set it', '**Yes, always**'], ['**localStorage**', 'about 5 MB', 'Until deleted', 'No'], ['**sessionStorage**', 'about 5 MB', 'Until the tab is closed', 'No'], ['**IndexedDB**', 'very much', 'Until deleted', 'No']] } },
      'The most important question to begin with: **does the server need it with every request?** Only then a cookie.'
    ],
    lesson: [
      {
        title: 'localStorage',
        body: [
          { word: ['localStorage', 'The simplest place.'] },
          { word: ['Origin', '`https://example.com` and `http://example.com` have separate storages.'] },
          { lines: { title: 'The three commands', lang: 'js', rows: [
            ["localStorage.setItem('theme', 'dark')", 'Save.'],
            ["localStorage.getItem('theme')", "Read: `'dark'`. If there is nothing, you get `null`."],
            ["localStorage.removeItem('theme')", 'Delete.']
          ] } },
          'It stores **only text**. You have to turn objects into text and back:',
          { play: { id: 'json', title: 'Try it: only text', wait: 100, js: "// a small copy of localStorage, so that you can try it here\nconst storage = {\n  data: {},\n  setItem(k, v) { this.data[k] = String(v); },\n  getItem(k) { return this.data[k] ?? null; }\n};\n\nconst cart = { items: ['Pen', 'Bag'] };\n\nstorage.setItem('wrong', cart);\nconsole.log(storage.getItem('wrong'));\n\nstorage.setItem('right', JSON.stringify(cart));\nconst back = JSON.parse(storage.getItem('right'));\nconsole.log(back.items[1]);\n\nstorage.setItem('count', 5);\nconsole.log(storage.getItem('count') + 1);", task: 'The last line prints 51 and not 6. Repair it with `Number(…)`.' } },
          { think: { q: 'What does `JSON.parse(localStorage.getItem(\'cart\'))` give at the very first visit?', a: '`null`, because nothing is there yet. So write a default: `?? { items: [] }`.' } }
        ]
      },
      {
        title: 'sessionStorage',
        body: [
          { word: ['sessionStorage', 'The commands are the same.'] },
          'The difference: each **tab** has its own, and it is gone when the tab is closed. It survives a reload.',
          'What is it good for? For a form with several steps, for example. If the user opens the same form in two tabs, the two do not disturb each other.',
          { demo: 0 },
          { think: { q: 'Asha chooses the dark theme. Next day it should still be dark. Which one?', a: '`localStorage`. `sessionStorage` would be empty after closing the tab.' } }
        ]
      },
      {
        title: 'Cookies and the login',
        body: [
          { word: ['Cookie', 'The browser sends it by itself with each request to this server. That is useful for one thing above all: the login.'] },
          { word: ['Token', 'Anyone who has it is logged in. So it must not fall into the wrong hands.'] },
          { lines: { title: 'A safe login cookie, sent by the server', lang: 'http', rows: [
            ['Set-Cookie: __Host-session=a8f3…;', 'The name and the secret value.'],
            ['HttpOnly;', '**JavaScript cannot read it.** The most important word.'],
            ['Secure;', 'Only over HTTPS.'],
            ['SameSite=Lax;', 'Is not sent with most requests that come from other sites.'],
            ['Path=/; Max-Age=86400', 'For the whole site, for one day.']
          ] } },
          { callout: { kind: 'warn', title: 'Why not localStorage?', paras: ['Every script on your page can read `localStorage`, also a harmful one that got in through a mistake or a bad package. It could send the token away. A cookie with `HttpOnly` cannot be read by any script.'] } },
          { think: { q: 'Then why not store everything in cookies?', a: 'They are sent with **every** request, also with those for pictures. 4 KB each time makes the page slow. And they are very small.' } }
        ]
      },
      {
        title: 'Why localStorage can be slow',
        body: [
          { word: ['Synchronous', 'While `localStorage` reads or writes, the page can do nothing else.'] },
          'With a small text you do not notice it. But if you store 2,000 records as one text, every change must turn **all** of them into text and write them again.',
          { figure: 'sync' },
          'So: `localStorage` for small things. If it becomes more than some 100 KB, take IndexedDB.',
          { think: { q: 'You save the text of a form on every key press in `localStorage`. What would be better?', a: 'Wait until the user has stopped typing for half a second (debounce). Then you write once and not at every letter.' } }
        ]
      },
      {
        title: 'IndexedDB for large things',
        body: [
          { word: ['IndexedDB', 'It stores whole objects, also files. It works beside the page and does not stop it. And you can search in it.'] },
          'The original commands are cumbersome. Nearly everybody uses the small library `idb`:',
          { code: { label: 'with idb', lang: 'js', src: "import { openDB } from 'idb';\n\nconst db = await openDB('shop', 1, {\n  upgrade(db) {\n    const store = db.createObjectStore('products', { keyPath: 'id' });\n    store.createIndex('category', 'category');\n  }\n});\n\nawait db.put('products', { id: 1, name: 'Pen', category: 'office' });\nconst pen = await db.get('products', 1);\nconst office = await db.getAllFromIndex('products', 'category', 'office');", notes: ["**`openDB('shop', 1, …)`**: name and version of the database.", "**`upgrade`** runs only when the version is new. Here you create the tables, which are called \"object stores\".", '**`createIndex`** makes the search by category fast.', '**`await`** everywhere: the page keeps working.'] } },
          { demo: 1 },
          { think: { q: 'An app should show 2,000 entries offline. Where do they go?', a: 'Into IndexedDB. Too much for `localStorage`, and you want to search in it.' } }
        ]
      },
      {
        title: 'A real file system: OPFS',
        body: [
          'Some apps work with large **files**: a video editor, a drawing program, a whole database in the browser. IndexedDB can store a file, but only as a whole. To change ten bytes in the middle of 500 MB, you would have to write everything again.',
          { word: ['OPFS', "Short for \"origin private file system\". Private means: only your origin can reach it, and it does not appear among the user's documents."] },
          { lines: { title: 'Write a file and read it', lang: 'js', rows: [
            ['const root = await navigator.storage.getDirectory();', 'The top folder of your origin. No question to the user.'],
            ["const file = await root.getFileHandle('draft.txt', { create: true });", 'Take the file, or create it.'],
            ['const writer = await file.createWritable();', 'Open it for writing.'],
            ["await writer.write('Hello');", 'Write.'],
            ['await writer.close();', 'Only now is it really saved.'],
            ['const text = await (await file.getFile()).text();', "Read it again: `'Hello'`."]
          ] } },
          'In a web worker there is an even faster way, `createSyncAccessHandle()`. With it you read and write at any place in the file. This is how SQLite, a real database, runs in the browser.',
          { table: { title: 'IndexedDB or OPFS?', head: ['You have', 'Take'], rows: [
            ['many records that you search in', 'IndexedDB'],
            ['a few pictures or PDFs', 'IndexedDB'],
            ['one large file that you change at some places', 'OPFS'],
            ['a database compiled for the browser', 'OPFS']
          ] } },
          'Do not confuse it with the function `showOpenFilePicker()`. That one opens **real** files of the user, after asking, and not every browser has it.',
          { think: { q: 'Is something in OPFS safe from being deleted?', a: 'No. The same rules as for the others apply: the user can clear it, and the browser may do so if the disk is full.' } }
        ]
      },
      {
        title: 'Nothing here is certain',
        body: [
          { word: ['Quota', 'If the storage is full, `setItem` throws an error.'] },
          'Your data can disappear or be broken at any time:',
          { list: ['The user clears the browser data.', 'In a private window, everything is gone at the end.', 'Safari deletes data from scripts if the user has not visited the page for seven days of browser use.', 'If the disk is full, the browser clears up.'] },
          'So two rules: **always use try and catch**, and important things belong **on the server**.',
          { play: { id: 'safe', title: 'Try it: reading safely', wait: 100, js: "function read(storage, key, fallback) {\n  try {\n    const text = storage.getItem(key);\n    return text === null ? fallback : JSON.parse(text);\n  } catch {\n    return fallback;\n  }\n}\n\nconst good = { getItem: () => '{\"theme\":\"dark\"}' };\nconst empty = { getItem: () => null };\nconst broken = { getItem: () => '{\"theme\":' };\nconst locked = { getItem() { throw new Error('not allowed'); } };\n\nfor (const s of [good, empty, broken, locked]) {\n  console.log(read(s, 'settings', { theme: 'light' }).theme);\n}", task: 'Remove `try` and `catch`. At which case does the program stop?' } },
          { think: { q: 'What must happen when the user logs out?', a: 'Delete everything personal: also in `localStorage`, `sessionStorage` and IndexedDB. Otherwise the next person at this computer finds it.' } }
        ]
      },
      {
        title: 'Storage in a frame from another site',
        body: [
          'Imagine a chat window from `chat.example`. It is embedded in shop A and in news page B. In the past it had **one** storage for both. So it could recognise the same person everywhere and follow them through the whole web.',
          { word: ['Partitioned storage', 'Today the browser keeps a separate storage for each pair: "`chat.example` inside shop A" and "`chat.example` inside page B". This applies to `localStorage`, IndexedDB and the Cache API.'] },
          { play: { id: 'part', title: 'Try it: one frame, two pages', task: 'What does the chat see if you open `chat.example` directly in a tab? Add this case.', js: "const storages = new Map();\nfunction storageOf(frame, page) {\n  const key = frame + ' inside ' + page;               // the pair, not only the frame\n  if (!storages.has(key)) storages.set(key, new Map());\n  return storages.get(key);\n}\n\nstorageOf('chat.example', 'shop-a.example').set('visitor', 'V-17');\nconsole.log('in shop A:', storageOf('chat.example', 'shop-a.example').get('visitor'));\nconsole.log('in page B:', storageOf('chat.example', 'page-b.example').get('visitor'));" } },
          'What does this mean for you? If you build something that others embed, do not expect that a login or a setting from your own page is there in the frame. It starts empty in each page.',
          'Cookies are handled separately: many browsers block those of frames from other sites completely. With the word `Partitioned` a cookie is also kept per page. You find it in the guide about cookies.',
          { think: { q: 'Your tests on your own page work, but in the frame of a customer the user is logged out. What do you suspect?', a: 'The frame has a storage of its own there, and the login cookie is blocked as a third-party one. Let the user log in inside the frame, or ask with the Storage Access API.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Several tabs', body: [
        'If one tab changes something in `localStorage`, the **other** tabs of the same origin get the event `storage`. With it you can, for example, log out in all tabs at the same time.'
      ] },
      { title: 'The first moment with a theme', body: [
        'If the theme is read only when React starts, the page is light for a moment and then becomes dark. So a tiny script in the head sets it before anything is drawn. Or the theme is in a cookie and the server knows it.'
      ] },
      { title: 'Cache API', body: [
        'There is a fifth place for whole answers of the server, such as HTML, CSS and pictures. A service worker uses it so that a page also works offline.'
      ] },
      { title: 'Asking not to be deleted', body: [
        'With `navigator.storage.persist()` a page can ask the browser not to clear up its data by itself. The user can still delete it.'
      ] }
    ],
    walk: [
      'The most common task: remember a setting. As a hook in React:',
      { code: { label: 'useStored.js', lang: 'jsx', src: "import { useEffect, useState } from 'react';\n\nfunction read(key, fallback) {\n  try {\n    const text = localStorage.getItem(key);\n    return text === null ? fallback : JSON.parse(text);\n  } catch {\n    return fallback;\n  }\n}\n\nexport function useStored(key, fallback) {\n  const [value, setValue] = useState(() => read(key, fallback));\n\n  useEffect(() => {\n    try {\n      localStorage.setItem(key, JSON.stringify(value));\n    } catch {\n      // full or not allowed: the page goes on without it\n    }\n  }, [key, value]);\n\n  return [value, setValue];\n}", notes: [
        '**`read`** never throws an error. If something is wrong, you get the default.',
        '**`useState(() => …)`**: reading happens only at the first render.',
        '**The effect** writes when the value changes.',
        '**`try` around `setItem`** too, because the storage can be full.'
      ] } },
      { code: { label: 'using it', lang: 'jsx', src: "const [theme, setTheme] = useStored('theme', 'light');\n\n<button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>\n  Theme: {theme}\n</button>", notes: ['It feels like `useState`, but it survives a reload.', 'With server rendering there is no `localStorage` on the server. There, read it only in an effect.'] } }
    ],
    mistakes: [
      { wrong: 'The login token in `localStorage`.', right: 'In a cookie with `HttpOnly`, `Secure` and `SameSite`.' },
      { wrong: "`setItem('cart', cart)` with an object.", right: '`JSON.stringify(cart)`. Otherwise `[object Object]` is stored.' },
      { wrong: 'Thousands of records in `localStorage`.', right: 'IndexedDB. It does not stop the page.' },
      { wrong: 'Reading without `try` and without a default.', right: 'It can be empty, broken or forbidden.' },
      { wrong: 'Deleting only the cookie at logout.', right: 'Delete all personal data in the browser.' },
      { wrong: 'Expecting that an embedded frame finds the storage of its own page.', right: 'It gets a separate storage in each page. Plan for an empty start.' }
    ],
    say: [
      'I ask four questions: does the server need it, how large is it, how long should it stay, and may a script read it?',
      'The login goes into an HttpOnly cookie, so that no script can steal it. A theme goes into localStorage, the state of one tab into sessionStorage, and many records into IndexedDB.',
      'localStorage takes only strings and is synchronous, so it blocks the main thread, so it stays small. I count on the data being gone or broken: I read with try and a default, and important things are on the server.'
    ],
    follow: [
      ['How do you store an expiry date in `localStorage`?', 'There is none. I store the time along with it, for example `{ value, until }`, and check it when reading.'],
      ['Can a service worker use `localStorage`?', 'No. There you take IndexedDB or the Cache API.'],
      ['Is a cookie with `HttpOnly` completely safe?', 'It cannot be read, but a harmful script can still send requests with it as long as the page is open. So XSS must be prevented all the same.'],
      ['What is the difference between a session cookie and one with `Max-Age`?', 'Without `Max-Age` or `Expires`, it lasts until the browser is closed. Some browsers bring it back when they restore the tabs.'],
      ['When do you take OPFS and not IndexedDB?', 'For large files that I change in places, for example video or a database in the browser. For records that I search, IndexedDB.']
    ],
    quiz: [
      ['Which place is sent with every request?', 'Cookies.'],
      ['Which one is separate for each tab?', '`sessionStorage`.'],
      ["What does `getItem` give if there is nothing?", '`null`.'],
      ['What does `HttpOnly` do?', 'JavaScript cannot read the cookie.'],
      ['Where do 2,000 searchable records go?', 'IndexedDB.'],
      ['Why `try` around `setItem`?', 'The storage can be full or not allowed.'],
      ['Can the user see files from OPFS in their folders?', 'No. It is private to the origin.']
    ],
    takeaways: [
      'Login: `HttpOnly` cookie. Setting: `localStorage`. One tab: `sessionStorage`. Much data: IndexedDB.',
      '`localStorage` stores only text and stops the page.',
      'Every script can read `localStorage`. No secrets there.',
      'Data can disappear at any time: `try` and a default.',
      'Clear up at logout.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 220', title: 'Which place?',
        desc: 'Does the server need it: cookie. Large or searchable: IndexedDB. Only this tab: sessionStorage. Otherwise localStorage.',
        caption: 'Go through the questions from top to bottom.',
        svg: `${[['Server needs it always?', 'Cookie', 'f-yellow'], ['Large, or search in it?', 'IndexedDB', 'f-purple'], ['Only for this tab?', 'sessionStorage', 'f-blue'], ['Otherwise', 'localStorage', 'f-green']].map(([q, a, c], i) => B(6, 8 + i * 54, 190, 40, 'f-grey', q) + A(`M200 ${28 + i * 54} H222`) + B(226, 8 + i * 54, 128, 40, c, a)).join('')}`
      },
      {
        id: 'sync', viewBox: '0 0 360 160', title: 'Waiting or working on',
        desc: 'localStorage: the page stops during the writing. IndexedDB: the page goes on while the database writes beside it.',
        caption: 'Red: during this time, no click reacts.',
        svg: `${T(8, 22, 'localStorage', 'd-bold')}${B(8, 32, 90, 36, 'f-green', 'page')}${B(102, 32, 150, 36, 'f-red', 'writing: waits')}${B(256, 32, 96, 36, 'f-green', 'page')}${T(8, 96, 'IndexedDB', 'd-bold')}${B(8, 106, 344, 24, 'f-green', '')}${T(180, 123, 'the page goes on', 'd-small d-mid')}${B(102, 134, 150, 24, 'f-purple', '')}${T(177, 151, 'writing beside it', 'd-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'What is still there?',
        intro: 'The same value is stored in three places. Do something, and see where it survives.',
        markup: `<div class="demo-controls"><button type="button" data-a="reload">Reload the page</button><button type="button" data-a="tab">Open a second tab</button><button type="button" data-a="close">Close the tab, open it again</button><button type="button" data-a="clear">Clear browser data</button></div><div class="demo-stage"><ul class="bs-l"></ul></div><p class="demo-readout bs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const R = { reload: [1, 1, 1, 'After a reload everything is still there.'], tab: [1, 0, 1, 'A new tab that the user opens has an empty sessionStorage of its own.'], close: [1, 0, 1, 'With the tab, sessionStorage is gone.'], clear: [0, 0, 0, 'The user can delete everything. Count on it.'] };
          function draw(k) { const r = R[k]; $('.bs-l').replaceChildren(...['localStorage', 'sessionStorage', 'cookie (Max-Age one day)'].map((n, i) => { const li = document.createElement('li'); li.textContent = n + ': ' + (r[i] ? 'there' : 'empty'); return li; })); G.put($('.bs-r'), r[3]); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => draw(b.dataset.a)); draw('reload');
        },
        read: 'A tab that you duplicate is a special case: it starts with a copy of the sessionStorage.'
      },
      {
        title: 'Where does it belong?',
        intro: 'Choose the place for each piece of data.',
        markup: `<div class="demo-stage"><b class="bw-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Cookie</button><button type="button" data-a="1">localStorage</button><button type="button" data-a="2">sessionStorage</button><button type="button" data-a="3">IndexedDB</button><button type="button" data-a="4">Not in the browser</button><button type="button" class="bw-n">Next</button></div><p class="demo-readout bw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const P = ['Cookie', 'localStorage', 'sessionStorage', 'IndexedDB', 'Not in the browser'];
          const Q = [['The login', 0, 'With HttpOnly, so that no script can read it.'], ['The theme: light or dark', 1, 'Small, not secret, and should stay.'], ['Step 2 of a form, separate for each tab', 2, 'Two tabs must not disturb each other.'], ['5,000 products for offline search', 3, 'Large and searchable.'], ['The secret key for a paid service', 4, 'The user can see everything in the browser. The key stays on the server.'], ['Photos that will be uploaded later', 3, 'IndexedDB can store files.']];
          let at = 0;
          function draw() { G.put($('.bw-q'), Q[at][0]); G.put($('.bw-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.bw-r'), (+b.dataset.a === a ? 'Right. ' : 'Better: ' + P[a] + '. ') + w); });
          $('.bw-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Give the reason aloud each time. In the interview it counts more than the name.'
      }
    ],
    prereqs: [['security-basics', 'harmful scripts and cookies'], ['async-js', 'how `await` works'], ['js-objects-arrays', 'objects and JSON']],
    related: ['auth-token-storage', 'cookies-samesite-csrf', 'xss', 'service-worker-caching-strategies', 'form-autosave-drafts-conflicts', 'same-origin-cors'],
    staff: [
      'Plan data deletion for shared devices.',
      'Test upgrades against databases made by old releases.',
      'Show which entries exist only on the device.',
      'Measure storage cost on a slow phone before you choose.'
    ],
    sources: [
      ['MDN: Storage quotas and eviction criteria', 'https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria'],
      ['web.dev: Storage for the web', 'https://web.dev/articles/storage-for-the-web'],
      ['WebKit: Updates to Storage Policy', 'https://webkit.org/blog/14403/updates-to-storage-policy/'],
      ['WebKit: Full third-party cookie blocking and more (the seven-day cap)', 'https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/'],
      ['MDN: Set-Cookie', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie'],
      ['Chrome for Developers: cookie lifetime limit of 400 days', 'https://developer.chrome.com/blog/cookie-max-age-expires'],
      ['MDN: sessionStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage'],
      ['MDN: Using IndexedDB', 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB'],
      ['HTML standard: Web storage', 'https://html.spec.whatwg.org/multipage/webstorage.html'],
      ['OWASP: HTML5 Security Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html'],
      ['MDN: Origin private file system', 'https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system']
    ],
    portal: {
      good: ['Cookie for the sign-in (`HttpOnly`, `Secure`, `SameSite`), `localStorage` for tiny values, `sessionStorage` per tab, IndexedDB for large and searchable data.', 'Web storage is synchronous and string-only. All device data can be lost: catch errors, keep a server copy, clear it at sign-out.'],
      code: { lang: 'js', tags: ['browser', 'storage'], src: "try {\n  localStorage.setItem('draft', JSON.stringify({ v: 1, data }));\n} catch {\n  // full or blocked: go on without it\n}" }
    }
  });
})();
