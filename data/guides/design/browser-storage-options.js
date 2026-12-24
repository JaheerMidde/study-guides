(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the screen, the browser's storage, and the server.
  const fr = (a, b, c, note, k = 'd-dim', arrows = '') => `${T(110, 22, 'Devi\'s screen', 'd-bold d-mid')}${T(360, 22, 'on the phone', 'd-bold d-mid')}${T(610, 22, 'the server', 'd-bold d-mid')}
    ${B(12, 36, 196, 96, a[0], ...a[1])}${B(262, 36, 196, 96, b[0], ...b[1])}${B(512, 36, 196, 96, c[0], ...c[1])}${arrows}${T(360, 176, note, k + ' d-mid')}`;

  registerGuide('browser-storage-options', {
    schema: 2,
    id: 'browser-storage-options', track: 'design', order: 6, level: 'Easy',
    title: 'Cookies, localStorage, sessionStorage and IndexedDB: what goes where',
    concepts: ['browser', 'storage', 'security', 'architecture'],
    verified: '2026-12-24',
    goal: 'Devi keeps a reading diary in a web app: books, pages per day, notes and photos of the covers. Devi writes in it on a train where the signal keeps dropping. Something has to stay on the phone, and there are several places to put it. By the end of this guide you will be able to choose the right one for each kind of data, say what can read it and how long it lives, handle a full or broken store, and clean up at sign-out.',
    question: ['Cookies, localStorage, sessionStorage and IndexedDB: what goes where.'],
    ask: [
      'How do **cookies**, **`localStorage`**, **`sessionStorage`** and **IndexedDB** differ?',
      'Where do the **sign-in**, the **theme**, a **half-written note**, **2,000 entries** and **photos** belong?',
      'Why should a **session token** not be in `localStorage`?',
      'Why can `localStorage` **slow down** a page?',
      'When can the browser **delete** your data, and what do you do at **sign-out**?'
    ],
    plain: 'My app has to remember things on the device. Which box do I put each thing in, who can open the box, and will it still be there tomorrow?',
    expects: [
      'That you choose by **who needs it**, **how big** it is and **how long** it must live.',
      'That you know which stores are **synchronous** and why that matters.',
      'That you can explain `HttpOnly`, `Secure`, `SameSite` and `__Host-`.',
      'That you treat stored data as **something that can be lost or broken**.',
      'That you say what happens at **sign-out** and that sync is the **server\'s** job.'
    ],
    words: [
      ['Cookie', 'A small named value that the browser keeps and sends to the server with later requests.'],
      ['`localStorage`', 'A small store of strings per origin that stays until it is removed.'],
      ['`sessionStorage`', 'The same kind of store, but for one tab only, until the tab is closed.'],
      ['IndexedDB', 'A database in the browser for many records, files and searches.'],
      ['Origin', 'Scheme, host and port together. Storage is separated by origin.'],
      ['Synchronous', 'The code waits for the call to finish. Nothing else in the page runs meanwhile.'],
      ['Main thread', 'The one queue that runs your scripts and also answers taps and draws the screen.'],
      ['Worker', 'A script that runs beside the page, off the main thread. A service worker can also answer requests.'],
      ['Transaction', 'A group of database changes that all happen or none do.'],
      ['Index', 'A second sort order that lets you find records by another field.'],
      ['Quota', 'The most an origin may store.'],
      ['Eviction', 'The browser deleting stored data on its own, to make space or to protect privacy.'],
      ['Token', 'A secret string that proves who you are.'],
      ['Sync', 'Sending changes to a server so that other devices can get them.']
    ],
    prereqs: [['security-basics', 'what a cookie flag and injected script are'], ['async-js', 'how promises and `await` work']],
    analogy: {
      title: 'the places you keep things on a journey',
      paras: [
        'A traveller keeps things in different places. The **ticket** is in the pocket by the hand, shown to the conductor at every check: that is the cookie, which goes to the server with every request. A **sticky note** on the book cover holds the current page: that is `localStorage`, small and quick to reach, but everyone who has the book can read it. A note on the **back of the hand** is gone when you wash, and each hand has its own: that is `sessionStorage`, for one tab.',
        'The **suitcase** holds the heavy, sorted things, and opening it takes a moment: that is IndexedDB. And the hotel can throw the suitcase out if it is left for a long time: that is eviction. So anything you cannot lose must also be kept at home, which for an app is the server.'
      ]
    },
    figures: [
      {
        id: 'who', viewBox: '0 0 720 300', title: 'Who can read each store',
        desc: 'A grid. Cookies with HttpOnly are read by the server, not by page scripts. Cookies without it are read by the server and by page scripts, not by workers through document.cookie. localStorage and sessionStorage are read by page scripts only, not by workers. IndexedDB is read by page scripts and by workers. None of the last three is sent to the server.',
        caption: 'Only cookies travel to the server **by themselves**. Everything else must be sent by your code.',
        svg: `${T(360, 24, 'server', 'd-dim d-mid')}${T(490, 24, 'page script', 'd-dim d-mid')}${T(630, 24, 'workers', 'd-dim d-mid')}${[['cookie with HttpOnly', 'yes', 'no', 'no'], ['cookie without it', 'yes', 'yes', 'no'], ['localStorage, sessionStorage', 'no', 'yes', 'no'], ['IndexedDB', 'no', 'yes', 'yes']].map(([a, ...v], i) => { const y = 40 + i * 62; return `${B(12, y, 270, 48, 'f-blue', [a, s0])}${v.map((x, j) => B(312 + j * 135, y, 96, 48, x === 'yes' ? 'f-green' : 'f-grey', [x, 'd-bold'])).join('')}`; }).join('')}`
      },
      {
        id: 'cookie', viewBox: '0 0 720 190', title: 'What the cookie header costs',
        desc: 'Two bars drawn to the same scale. The session cookie and the theme cookie together make a header line of 69 bytes. Adding a 2,000-character draft as a cookie makes it 2,077 bytes, about thirty times more, on every request.',
        caption: 'Over 40 requests that is **2,760 bytes** against **83,080 bytes** of uploading, for data the server never wanted.',
        svg: `${T(12, 28, 'session + theme', 'd-text')}<rect class="f-green" x="12" y="40" width="21.3" height="32" rx="4"/>${T(46, 62, '69 bytes', 'd-good')}${T(12, 108, 'with a 2,000-character draft cookie added', 'd-text')}<rect class="f-red" x="12" y="120" width="641" height="32" rx="4"/>${T(12, 176, '2,077 bytes, on every request to this site', 'd-bad')}`
      },
      {
        id: 'block', viewBox: '0 0 720 220', title: 'Writing to localStorage holds up the page',
        desc: 'A time axis of 34 milliseconds, drawn to scale. A frame lasts 16.7 milliseconds. Writing 508 kilobytes with localStorage took 2.8 milliseconds. Writing 4.1 megabytes took 29 milliseconds, longer than one frame and a half. Times were measured on a laptop with the processor slowed six times.',
        caption: 'While `setItem` runs, **nothing else** runs. At 4.1 MB, one save costs more than a whole frame.',
        svg: `${L('M160 40 V190 M697 40 V190', ' d-dash')}${T(160, 28, '0 ms', 'd-dim d-small d-mid')}${T(694, 28, '34 ms', 'd-dim d-small d-mid')}${L('M424 40 V190', ' d-dash')}${T(424, 28, '16.7 ms: one frame', 'd-warn d-small d-mid')}${T(12, 80, '508 kB', 'd-bold')}<rect class="f-green" x="160" y="62" width="44" height="30" rx="4"/>${T(216, 82, '2.8 ms', 'd-good')}${T(12, 150, '4.1 MB', 'd-bold')}<rect class="f-red" x="160" y="132" width="458" height="30" rx="4"/>${T(628, 152, '29 ms', 'd-bad')}`
      },
      {
        id: 'idb', viewBox: '0 0 720 262', title: 'Inside the diary database',
        desc: 'The database called diary, version 2, has two object stores. entries holds one object per day, found by its id, with an index on the date. covers holds one picture file per book, found by the book number. A transaction groups changes to the stores.',
        caption: 'One record per thing, not one big string: a change writes **only that record**.',
        svg: `${B(12, 12, 696, 36, 'f-grey', ['database "diary", version 2', 'd-bold'])}${B(12, 62, 342, 34, 'f-blue', ['object store: entries', 'd-bold'])}${B(12, 102, 342, 36, 'f-grey', ['id 1: book 4, 2026-03-02, 23 pages', M])}${B(12, 142, 342, 36, 'f-grey', ['id 2: book 4, 2026-03-03, 11 pages', M])}${B(12, 190, 342, 56, 'f-yellow', ['index byDate', 'd-text'], ['find by date without reading all', S])}${B(366, 62, 342, 34, 'f-purple', ['object store: covers', 'd-bold'])}${B(366, 102, 342, 36, 'f-grey', ['key 4: Blob, image/jpeg, 150 kB', M])}${B(366, 142, 342, 36, 'f-grey', ['key 7: Blob, image/jpeg, 150 kB', M])}`
      },
      {
        id: 'evict', viewBox: '0 0 720 250', title: 'Who may delete your data, and when',
        desc: 'Three boxes. Any browser, when space runs low: deletes whole origins that are not persistent, least recently used first. Safari with tracking prevention: after seven days of browser use without interaction, deletes script-created data. The person: can clear site data at any time, whatever you asked for.',
        caption: 'Persistent storage protects against the first case. **Nothing** protects against the person.',
        svg: `${[['space runs low', 'least recently used origin first', 'persistent data is skipped', 'f-orange'], ['Safari, seven days unused', 'script-written data is deleted', 'server-set cookies stay', 'f-red'], ['the person clears it', 'all of it can go', 'at any time', 'f-purple']].map(([a, b, c, k], i) => { const y = 14 + i * 78; return `${B(12, y, 250, 62, k, [a, 'd-bold'])}${A(`M262 ${y + 31} H290`)}${B(296, y, 412, 62, 'f-grey', [b, s0], [c, S])}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'note', viewBox: '0 0 720 200', title: 'A note written on the train',
      desc: 'Seven frames with the screen, the phone storage and the server. Devi types a note while there is no signal. It is saved as a draft in localStorage. Devi closes the app and opens it again, and the draft is back. Pressing Save writes the entry to IndexedDB and removes the draft. When the signal returns, the entry is sent to the server, which confirms, and the entry is marked as synced.',
      svg: `<g class="step-frame" data-caption="Step 1: the train enters a tunnel and there is no signal. Devi starts a note about chapter twelve.">${fr(['f-blue', [['typing a note', 'd-text']]], ['f-grey', [['nothing yet', S]]], ['f-grey', [['out of reach', S]]], 'no signal', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 2: after a short pause in typing, the app writes the draft into localStorage. It is small, and it survives closing the app.">${fr(['f-blue', [['typing a note', 'd-text']]], ['f-yellow', [['localStorage', 'd-bold'], ['draft of the note', S]]], ['f-grey', [['out of reach', S]]], 'save the draft after a pause', 'd-dim', A('M208 84 H254'))}</g>
        <g class="step-frame" data-caption="Step 3: the phone closes the app in the background. Later Devi opens it again, and the draft is read back into the text box.">${fr(['f-blue', [['text is back', 'd-text']]], ['f-yellow', [['localStorage', 'd-bold'], ['draft of the note', S]]], ['f-grey', [['out of reach', S]]], 'load the draft on start', 'd-dim', A('M262 84 H216'))}</g>
        <g class="step-frame" data-caption="Step 4: Devi presses Save. The entry goes into IndexedDB, marked as not yet sent, and only then is the draft removed.">${fr(['f-blue', [['presses Save', 'd-text']]], ['f-green', [['IndexedDB', 'd-bold'], ['entry, synced: false', M]]], ['f-grey', [['out of reach', S]]], 'write first, then delete the draft', 'd-dim', A('M208 84 H254', '-good'))}</g>
        <g class="step-frame" data-caption="Step 5: the signal returns. The app sends every entry that is still marked as not sent.">${fr(['f-blue', [['reads on', 'd-text']]], ['f-green', [['IndexedDB', 'd-bold'], ['entry, synced: false', M]]], ['f-blue', [['receives it', 'd-text']]], 'POST /api/entries', 'd-mono', A('M458 84 H504'))}</g>
        <g class="step-frame" data-caption="Step 6: the server saves the entry and says so. Now another device of Devi can fetch it.">${fr(['f-blue', [['reads on', 'd-text']]], ['f-green', [['IndexedDB', 'd-bold'], ['entry, synced: false', M]]], ['f-green', [['saved', 'd-bold'], ['201 Created', M]]], 'the server is now the second copy', 'd-good', A('M512 84 H466', '-good'))}</g>
        <g class="step-frame" data-caption="Step 7: only after the answer does the app mark the entry as synced. If the signal had dropped before, it would simply be sent again.">${fr(['f-green', [['all saved', 'd-text']]], ['f-green', [['IndexedDB', 'd-bold'], ['entry, synced: true', M]]], ['f-green', [['has a copy', 'd-text']]], 'mark after the confirmation', 'd-good')}</g>`
    }],
    bigPicture: [
      'A browser offers several boxes to keep things in. They differ in four questions: **who can read it**, **how long it lives**, **how much fits**, and whether using it **stops the page** while it works.',
      { figure: 'who' },
      'None of them is a safe vault. Data can be deleted by the person, by the browser, or damaged by an old version of your own app. So treat the device copy as a **helper**, and keep what matters on the server.'
    ],
    stepsIntro: ['The app lives at `diary.example`. Devi has 2,000 entries and 40 books with cover photos of about 150 kB each. All times were measured in Chrome 159 on a laptop; "slowed" means the processor was slowed six times to imitate a modest phone.'],
    steps: [
      {
        title: 'meet the four boxes',
        body: [
          { table: { title: 'The stores side by side', head: ['', 'cookie', '`localStorage`', '`sessionStorage`', 'IndexedDB'], rows: [['lives', 'until expiry, or browser close', 'until removed or evicted', 'until the tab closes', 'until removed or evicted'], ['size', 'about 4 kB each', 'about 5 MiB', 'about 5 MiB', 'large, by disk'], ['calls', 'sync from script', 'sync', 'sync', 'async'], ['holds', 'strings', 'strings', 'strings', 'objects, files']], note: 'Limits are per origin, except cookies, which follow domain and path rules.' } },
          '**Cookies** are the oldest box. The server usually sets one, and the browser adds it to later requests to the same site without any code of yours. A cookie without `Expires` or `Max-Age` is a **session cookie**: it goes when the browser closes, although a browser that restores your tabs may bring it back. **`localStorage`** and **`sessionStorage`** are two lists of names and values that your script reads at once. **IndexedDB** is a real database with its own upgrade rules.',
          'Figure and table say the same in two ways. One detail: `document.cookie` does not exist in workers. Some browsers offer a service worker the Cookie Store API instead, and no script can see an `HttpOnly` cookie through either.',
          'Storage is separated by **origin**, so `diary.example` cannot see the boxes of `news.example`. A page inside an iframe from another site gets its own **partition** in current browsers: the same widget embedded on two sites does not share a box.',
          'A `sessionStorage` box belongs to one tab, and each origin has its own inside that tab. A reload keeps it. A new tab typed in by hand starts empty. A tab opened from your page with an `opener` starts with a **copy**, after which the two go their own ways. In Chrome this was seen with `window.open`; browsers also copy it when a tab is duplicated.'
        ]
      },
      {
        title: 'choose by need',
        body: [
          'Ask four questions. Does the **server** need it on each request? Is it small or large? Should it survive closing the tab? Must you **search** it?',
          { table: { title: 'Devi\'s diary, piece by piece', head: ['Data', 'Where', 'Why'], rows: [['sign-in', 'cookie, `HttpOnly`', 'the server needs it, scripts must not read it'], ['theme', '`localStorage`', 'tiny, public, needed at once'], ['half-written note', '`localStorage`', 'small, must survive closing'], ['2,000 entries', 'IndexedDB', 'many records, searched by date'], ['cover photos', 'IndexedDB', 'files, about 6 MB in all'], ['app files for offline', 'Cache API', 'requests and responses'], ['scroll position in one tab', '`sessionStorage`', 'belongs to that tab only']] } },
          'Take the theme. It is tiny, nobody minds if it is read, and the page wants it before anything is drawn, so a quick synchronous read is a good thing here. Take the 2,000 entries. There are many of them, the app shows one month at a time, and it must find them by date. Reading them all from one string, for a single month, would waste time and memory every time. Take the half-written note: it is small, it belongs to this device until it is saved, and losing it would annoy Devi more than losing the theme.',
          'The 40 covers show why size matters. They are about 6 MB as files. As text (base64) they would grow by a third to about 8 MB, far more than the 5 MiB of `localStorage`.'
        ]
      },
      {
        title: 'handle cookies with care',
        body: [
          'A cookie is set by the server with `Set-Cookie`, or by script with `document.cookie`. For a sign-in, use this form: `__Host-session=…; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000` (30 days).',
          'Each part of that line has one job. The name and value come first. `Path=/` means every address of the site, and `Max-Age` counts seconds from now.',
          '**`HttpOnly`** hides it from scripts. **`Secure`** sends it only over HTTPS. **`SameSite=Lax`** keeps it off most requests from other sites. The **`__Host-`** name makes the browser insist on `Secure`, `Path=/` and no `Domain`, so a neighbouring subdomain cannot overwrite it. Chrome refused a `__Host-` cookie that had no `Path=/`, refused one of more than 4096 bytes, and cut a very long `Max-Age` to 400 days.',
          { figure: 'cookie' },
          'Every matching request carries the cookie, images and scripts included. HTTP/2 and HTTP/3 compress headers, so repeats cost less than the figure suggests, but the first request and older connections pay in full.'
        ]
      },
      {
        title: 'keep tokens out of script',
        body: [
          'A session token in `localStorage` can be read by **any** script in your page, including one that somebody injected. It could copy the token and use it later from another computer.',
          'An `HttpOnly` cookie cannot be read by script. That does **not** end the problem. An injected script can still call your API while the page is open, and the cookie goes along. So `HttpOnly` limits theft, while the real fix is to stop injection.',
          'The token should also be short-lived on the server, and it should be possible to cancel it there. A sign-out that only deletes the cookie on one device leaves a copied token working. That is why the sign-out in this guide calls the server first.',
          'Cookies also bring CSRF, because the browser adds them by itself. Use `SameSite` and a token or an `Origin` check on requests that change something.'
        ]
      },
      {
        title: 'use web storage gently',
        body: [
          'The calls are simple: `setItem`, `getItem`, `removeItem`. Both web stores keep **strings only**. An object is turned into `[object Object]`, and a file into `[object Blob]`. Use `JSON.stringify` and `JSON.parse`, knowing that `JSON` loses things such as dates, which come back as text.',
          'The calls are also **synchronous**.',
          { figure: 'block' },
          'With `localStorage`, adding one entry to a list means writing the **whole list** again. That is why 2,000 entries do not belong there.',
          'Writing can fail. A full store throws `QuotaExceededError` (in Chrome 159 the limit was 5,242,880 characters, name and value together). If the person blocks storage, even naming `localStorage` can throw. Old data may be broken or from an older version. So wrap every access, keep a version number, and fall back to a default.',
          'Keep values small and self-contained. Two tabs can read and write the same key, and the browser does not promise a lock around several calls. So code that reads a number, adds one and writes it back can lose a count when two tabs run it at once. IndexedDB transactions are the tool for such changes.',
          'To hear about changes from **other** tabs of the same origin, listen for the `storage` event. The tab that wrote does not get it.'
        ]
      },
      {
        title: 'put the big things in IndexedDB',
        body: [
          { figure: 'idb' },
          'IndexedDB stores objects, `Blob`s and dates as they are, using the **structured clone** algorithm. Its calls are asynchronous, so the page can still respond while the disk works.',
          'You create **object stores** and **indexes** only inside an upgrade, which runs when you open the database with a higher version number. Every change is in a **transaction**: all of it happens, or none.',
          'A transaction closes by itself once no request is waiting. So do not `await` anything else, such as a `fetch`, in the middle. In the test, a write attempted after a `setTimeout` failed. Also close the connection on `versionchange`, or an old tab blocks the new version.',
          'For Devi a single entry is one record, so a change to today\'s pages writes one small object. The index makes "all entries in March" fast, because the database walks the index instead of every record. For bulk work, one transaction holding many writes is much faster than one transaction per write, and it also fails as a whole.',
          'The **Cache API** keeps request and response pairs, used mostly by service workers so the app opens without signal. The **origin private file system** (OPFS) gives your origin its own files, useful for large binary data.'
        ]
      },
      {
        title: 'plan for loss, sign-out and sync',
        body: [
          { figure: 'evict' },
          'Data is **best effort** unless you ask for persistence. Current limits, from the documentation: Chrome lets one origin use up to 60% of the disk; Firefox the smaller of 10% of the disk or 10 GiB per site; Safari up to about 60% in a browser app. Safari also deletes script-created data when there was no interaction with the site for seven days of Safari use, if tracking prevention is on. Home Screen web apps have their own count of days.',
          'Eviction works per **origin** and takes everything at once: database, caches and web storage together. It does not pick old entries for you. When the disk is tight, the origins not used for the longest time go first.',
          '`navigator.storage.estimate()` tells you usage and an estimate of quota; it is not free space. Chrome 159 reported exactly the usage plus 10 GiB. `navigator.storage.persist()` asks to keep the data; Firefox asks the person, Chrome and Safari decide themselves. In the headless Chrome test the answer was no.',
          'At **sign-out**, tell the server to end the session, then remove your keys, delete the database and cached answers, and tell other tabs. If there are entries that are not yet sent, warn before you delete them. Private browsing usually forgets everything when it ends.',
          '**Sync** between devices is the server\'s job: each device sends its changes and asks for others. The browser only queues them. Give each entry an id made on the device, such as `crypto.randomUUID()`, so that sending it twice does not create two copies.'
        ]
      }
    ],
    stepsAfter: [
      { stepper: 'note' },
      'Note the order in the frames: **write before you delete**, and **mark as sent only after the answer**. If the phone dies in between, nothing is lost, only repeated. The server should therefore accept the same entry twice without making two.'
    ],
    staffIntro: 'A staff-level answer adds four points: privacy on shared devices, safety of schema changes, how to treat eviction as normal, and which library to use.',
    staffPoints: [
      { title: 'A shared device is the normal case', body: [
        'Nothing in these boxes is secret from somebody who can use the browser profile: they can read and change it. A library computer or a family tablet keeps your boxes after you close the page. Offer a clear sign-out that removes the data, and consider not storing private notes at all on a device the person marks as shared.',
        'A server header, `Clear-Site-Data`, can ask the browser to empty cookies and storage at sign-out. Check its support for your browsers and keep the script cleanup as well.'
      ] },
      { title: 'Old data outlives new code', body: [
        'A person may open the app after six months with data written by a version you no longer remember. Upgrade steps in IndexedDB should run one after the other, using `oldVersion`, and each should be tested with a database made by an old release.',
        { callout: { kind: 'warn', paras: ['A broken upgrade can leave the person unable to open the app. Keep an escape route: catch the error, offer to reload from the server, and do not delete unsent entries without asking.'] } }
      ] },
      { title: 'Design as if it will vanish', body: [
        'Treat local data as a cache with a queue on top. On start, check whether the database is there; if not, download again. Show which entries are only on this device. Measure how often the data is missing in real use before you promise offline safety.'
      ] },
      { title: 'Choose a wrapper', body: [
        'Raw IndexedDB is wordy. A small wrapper of your own, like the one below, is fine for a few stores. Libraries such as `idb` or `Dexie` add more. Whatever you use, keep the rule: no unrelated `await` inside a transaction.'
      ] }
    ],
    walks: [
      { label: 'db.js: entries and covers in IndexedDB', lang: 'js',
        code: `// db.js: a small promise wrapper around the diary database
export function openDiary() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('diary', 2);
    request.onupgradeneeded = event => {
      const db = request.result;
      if (event.oldVersion < 1) db.createObjectStore('entries', { keyPath: 'id' });
      if (event.oldVersion < 2) {
        request.transaction.objectStore('entries').createIndex('byDate', 'date');
        db.createObjectStore('covers');               // key given when saving
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();          // let a newer tab upgrade
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  });
}

// resolves only when the whole transaction is committed
const committed = tx => new Promise((resolve, reject) => {
  tx.oncomplete = () => resolve();
  tx.onabort = () => reject(tx.error);
});

export async function saveEntry(db, entry) {
  const tx = db.transaction('entries', 'readwrite');
  tx.objectStore('entries').put(entry);
  await committed(tx);
}

export async function saveCover(db, bookId, blob) {
  const tx = db.transaction('covers', 'readwrite');
  tx.objectStore('covers').put(blob, bookId);         // a Blob, not a string
  await committed(tx);
}

export async function entriesBetween(db, from, to) {
  const tx = db.transaction('entries');
  const request = tx.objectStore('entries').index('byDate')
    .getAll(IDBKeyRange.bound(from, to));
  await committed(tx);
  return request.result;
}`,
        notes: [
          'The `upgradeneeded` steps check `oldVersion`, so a new device runs both and an old one only the missing one.',
          '`committed` waits for the **transaction**, not the single request. Only then is the data saved.',
          'A cover is stored as a `Blob`, with the book number as the key. In the test, 150,000 bytes came back as a `Blob` of the same size.',
          'With 2,000 entries, reading one month through the index gave 31 records. Slowed, saving one entry took about 3 ms.'
        ] },
      { label: 'prefs.js: theme and draft, with defaults', lang: 'js',
        code: `// prefs.js: the theme and the half-written note, in localStorage
const VERSION = 1;

export function load(key, fallback) {
  try {                                   // even naming localStorage can throw
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const saved = JSON.parse(raw);
    return saved?.v === VERSION ? saved.data : fallback;
  } catch {
    return fallback;            // blocked storage or a broken value
  }
}

export function save(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ v: VERSION, data }));
    return true;
  } catch {
    return false;               // full or blocked: tell the reader
  }
}

// another tab of the same origin changed the theme
export function followTheme(apply) {
  addEventListener('storage', event => {
    if (event.key === 'diary:theme') apply(load('diary:theme', 'light'));
  });
}`,
        notes: [
          'Both functions have the whole access inside `try`, because reading the property itself can throw.',
          'The stored value carries a version. A broken string or an old version gives the default instead of a crash.',
          '`save` returns `false` so the app can say "not saved". For a draft, call it after a short pause in typing, and also when the page is hidden.'
        ] },
      { label: 'signout.js: leave nothing behind', lang: 'js',
        code: `// signout.js: leave nothing of the reader on a shared device
export async function signOut({ unsynced, confirmLoss }) {
  if (unsynced > 0 && !(await confirmLoss(unsynced))) return false;

  await fetch('/api/sign-out', { method: 'POST' });   // the server ends the session

  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('diary:')) localStorage.removeItem(key);
  }
  sessionStorage.clear();
  await new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase('diary');
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
  });
  for (const name of await caches.keys()) {
    if (name.startsWith('diary-api-')) await caches.delete(name);
  }
  const others = new BroadcastChannel('diary');
  others.postMessage('signed-out');                   // other tabs reload
  others.close();
  return true;
}`,
        notes: [
          'It asks first if something is still unsent. Deleting is final.',
          'It removes only keys that start with `diary:`, so other things on the same origin stay.',
          'The `deleteDatabase` call waits if another tab still holds a connection. The `versionchange` handler in `db.js` closes it.',
          'Other tabs listen to the channel and reload to the sign-in screen. Run in Chrome, a refused confirmation left the data alone, and a confirmed one emptied it.'
        ] },
      { label: 'space.js: how much room, and may it stay?', lang: 'js',
        code: `// space.js: how much room is there, and may the data stay?
export async function checkSpace() {
  if (!navigator.storage?.estimate) return null;      // very old browser
  const { usage, quota } = await navigator.storage.estimate();
  return { usedMB: usage / 1e6, quotaMB: quota / 1e6 };
}

export async function askToKeep() {
  if (!navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();                 // the browser may say no
}`,
        notes: [
          'Both functions check that the feature exists first.',
          '`persist()` is a request, not a promise of keeping. Call it after the person has done something that shows that the data matters, such as saving a first entry.'
        ] }
    ],
    demos: [
      {
        title: 'Two tabs, two boxes',
        intro: 'This is a model of the rules, not your real storage. Write a page number in one tab, then open, duplicate or close tabs and watch where each value lives.',
        markup: `<div class="demo-controls"><label>Page number <input class="tb-val" type="number" value="212" min="1" max="999"></label><button type="button" class="tb-write">Save in active tab</button></div>
          <div class="demo-controls"><button type="button" class="tb-new">Open new tab</button><button type="button" class="tb-dup">Duplicate active tab</button><button type="button" class="tb-reload">Reload active tab</button><button type="button" class="tb-close">Close active tab</button></div>
          <div class="demo-controls"><label>Active tab <select class="tb-tab"></select></label></div>
          <div class="demo-stage"><p>localStorage (all tabs): <strong class="tb-local"></strong></p><ul class="tb-list"></ul></div><p class="demo-readout tb-read" aria-live="polite"></p>`,
        css: '.tb-list{margin:0;padding-left:1.4em}',
        js(root, G) {
          const $ = s => root.querySelector(s); let tabs = [{ id: 1, s: '' }], next = 2, local = '', active = 1;
          const now = () => tabs.find(t => t.id === active);
          function draw(text) {
            G.put($('.tb-tab'), tabs.map(t => G.el('option', { value: String(t.id) }, 'tab ' + t.id))); $('.tb-tab').value = String(active);
            G.put($('.tb-local'), local || 'empty');
            G.put($('.tb-list'), tabs.map(t => G.el('li', {}, 'tab ' + t.id + (t.id === active ? ' (active)' : '') + ': sessionStorage ' + (t.s || 'empty'))));
            G.put($('.tb-read'), text);
          }
          $('.tb-write').addEventListener('click', () => { const v = $('.tb-val').value; if (!v) return draw('Type a number first.'); local = v; now().s = v; draw('Tab ' + active + ' wrote ' + v + ' to both stores.' + (tabs.length > 1 ? ' The other tabs get a storage event for localStorage.' : '')); });
          $('.tb-new').addEventListener('click', () => { tabs.push({ id: next, s: '' }); active = next++; draw('A new tab: its sessionStorage is empty, localStorage is shared.'); });
          $('.tb-dup').addEventListener('click', () => { const s = now().s; tabs.push({ id: next, s }); active = next++; draw('A copy of the tab: sessionStorage starts with the same value and then goes its own way.'); });
          $('.tb-reload').addEventListener('click', () => draw('Reload: both stores keep their values.'));
          $('.tb-close').addEventListener('click', () => { if (tabs.length === 1) return draw('The demo keeps one tab open.'); const gone = active; tabs = tabs.filter(t => t.id !== gone); active = tabs[0].id; draw('Tab ' + gone + ' is closed and its sessionStorage is gone. localStorage stays.'); });
          $('.tb-tab').addEventListener('change', e => { active = Number(e.target.value); draw('You are in tab ' + active + '.'); });
          draw('One tab is open.');
        },
        read: 'Save 212, duplicate the tab, save 240 in the copy, then switch back. The first tab still says 212 in sessionStorage, while localStorage shows 240 for everyone.'
      },
      {
        title: 'What does a cookie cost?',
        intro: 'Set how long an extra cookie is and how many requests a visit makes. The session and theme cookies are always there.',
        markup: `<div class="demo-controls"><label>Extra cookie value, characters <select class="ck-size"><option value="0">none</option><option value="200">200</option><option value="2000">2,000</option><option value="4000">4,000</option></select></label><label>Requests per visit <select class="ck-req"><option value="10">10</option><option value="40" selected>40</option><option value="100">100</option></select></label></div>
          <div class="demo-stage"><p>Header line: <strong class="ck-line"></strong></p></div><p class="demo-readout ck-read" aria-live="polite"></p>`,
        css: '.ck-line{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), token = 'k9fQ2mXv7Lr4TzB8cNw1HsYe6UaJd3Po';
          function run() {
            const size = Number($('.ck-size').value), req = Number($('.ck-req').value);
            const value = '__Host-session=' + token + '; theme=dark' + (size ? '; draft=' + 'a'.repeat(size) : '');
            const bytes = ('Cookie: ' + value + '\r\n').length;
            G.put($('.ck-line'), 'Cookie: __Host-session=…; theme=dark' + (size ? '; draft=(' + size.toLocaleString('en-GB') + ' characters)' : ''));
            G.put($('.ck-read'), bytes.toLocaleString('en-GB') + ' bytes on each request, ' + (bytes * req).toLocaleString('en-GB') + ' bytes for ' + req + ' requests, before any compression.');
          }
          root.querySelectorAll('select').forEach(c => c.addEventListener('change', run)); run();
        },
        read: 'The count is for plain HTTP/1.1 text. HTTP/2 and HTTP/3 compress headers, so real numbers are often lower, but the server still has to receive and read the value.'
      }
    ],
    mistakes: [
      { wrong: 'I keep the login token in `localStorage`, so it is easy to add to requests.', right: 'Any script in the page can read it. Use an `HttpOnly` cookie and protect it against CSRF.' },
      { wrong: 'I store the objects directly in `localStorage`.', right: 'It stores strings: you get `[object Object]`. Use `JSON`, or IndexedDB.' },
      { wrong: '`localStorage` is fine for thousands of records.', right: 'It is synchronous and rewrites everything on each change. Use IndexedDB.' },
      { wrong: 'What I wrote is still there tomorrow.', right: 'Private modes, clearing, a full disk and Safari\'s seven days can remove it. Keep a server copy.' },
      { wrong: 'Cookies are a handy place for preferences.', right: 'Each one goes with every matching request. Keep them small and few.' },
      { wrong: 'Sign-out only needs to delete the cookie.', right: 'Entries, photos, cached answers and drafts stay on the device until you delete them.' },
      { wrong: '`sessionStorage` is shared by all my tabs until the browser closes.', right: 'Each tab has its own, and it ends when the tab is closed.' }
    ],
    say: [
      'I choose by who needs the data, how big it is, how long it must live, and whether the call blocks.',
      'The sign-in goes in a cookie with HttpOnly, Secure, SameSite and a __Host- name, because the server needs it and scripts must not read it. A theme or a small draft goes in localStorage, and one tab\'s state in sessionStorage.',
      'Entries, photos and anything searched go in IndexedDB, asynchronous and structured, with app files in the Cache API for offline use. Web storage is synchronous and string-only, so it stays small.',
      'I treat all of it as best effort: handle quota and broken values, ask for persistence where it matters, sync to the server, and clean everything at sign-out after warning about unsent changes.'
    ],
    follow: [
      ['Is `localStorage` available in a service worker?', 'No. Web storage is not available in workers. Use IndexedDB or the Cache API there. `document.cookie` does not exist in workers either.'],
      ['How much can IndexedDB hold?', 'It depends on browser and disk. Chrome allows an origin up to 60% of the disk, Firefox the smaller of 10% or 10 GiB per site without persistence, Safari about 60% in browser apps. Do not plan to reach it: handle `QuotaExceededError` and check `estimate()`.'],
      ['Does `persist()` protect against Safari\'s seven-day rule?', 'The documents used here do not say so plainly, so I would not rely on it. Safari\'s own notes exempt Home Screen web apps, which count their own days of use. Keep a server copy either way.'],
      ['Two tabs edit the same note. What then?', 'Last write wins in storage, which can lose text. Listen for the `storage` event or a `BroadcastChannel` to warn, or give each tab its own draft key. For server sync, send a version number so that the server can detect the conflict.'],
      ['How do you move old data when the shape changes?', 'In IndexedDB, raise the version and migrate in `upgradeneeded`, one step per version. In web storage, store a version with the value and convert or discard it on load.']
    ],
    quiz: [
      ['The theme must be known on the first paint by a server-rendered page. Where?', 'A cookie, because the server reads it. A script reading `localStorage` can only set it after the HTML arrives.'],
      ['You write `localStorage.setItem(\'b\', blob)`. What is stored?', 'The text `[object Blob]`. The picture is lost.'],
      ['Devi opens a book in a new tab from the address bar. Is the `sessionStorage` there?', 'No, it starts empty. A tab opened by your page with an opener, or a duplicate, starts with a copy.'],
      ['Which tab gets the `storage` event?', 'Every other tab of the same origin, not the one that wrote.'],
      ['Inside a transaction you `await fetch(...)` and then `put`. What happens?', 'The transaction has closed by then, and the write fails. Fetch first, then open the transaction.'],
      ['A cookie holds 2,000 characters and a page makes 40 requests. How much is uploaded, roughly?', 'About 83 kB with the other cookies, before compression.'],
      ['At sign-out two entries have not been sent. What should the app do?', 'Say so and ask before deleting them, or send them first.']
    ],
    takeaways: [
      'Choose by reader, size, lifetime and blocking.',
      'Sign-in: `HttpOnly`, `Secure`, `SameSite`, `__Host-` cookie.',
      '`localStorage` and `sessionStorage` are small, string-only and synchronous.',
      '`sessionStorage` is per tab; a duplicate starts with a copy.',
      'IndexedDB is for many records and files; keep transactions short.',
      'Catch errors on every storage access and version your data.',
      'Browsers may delete data: keep what matters on the server.',
      'At sign-out, remove everything and warn about unsent changes.'
    ],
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
      ['OWASP: HTML5 Security Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html']
    ],
    portal: {
      good: [
        'Cookie for the sign-in (`HttpOnly`, `Secure`, `SameSite`), `localStorage` for tiny values, `sessionStorage` per tab, IndexedDB for large and searchable data.',
        'Web storage is synchronous and string-only. All device data can be lost: catch errors, keep a server copy, clear it at sign-out.'
      ],
      code: { lang: 'js', tags: ['browser', 'storage'], src: "try {\n  localStorage.setItem('diary:draft', JSON.stringify({ v: 1, data }));\n} catch {\n  // full or blocked: tell the reader\n}" }
    }
  });
})();
