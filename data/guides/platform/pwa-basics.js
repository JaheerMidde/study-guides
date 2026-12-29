(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('pwa-basics', {
    schema: 3,
    id: 'pwa-basics',
    track: 'platform',
    order: 7,
    level: 'Medium',
    title: 'Progressive web apps: manifest, install, offline and push notifications',
    concepts: ['browser-apis', 'offline', 'service-workers', 'pwa'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what makes a website installable, write a web app manifest, add a simple offline fallback with a service worker, and describe how web push notifications work and where their limits are.',
    ask: ['What is a **progressive web app**, and what does it add to a website?', 'What goes into a **web app manifest**?', 'What does the service worker do for offline use?', 'How do **push notifications** reach a closed web app?'],
    plain: 'Our shop wants an "app" on the phone home screen, offline pages and order updates, but not two native apps. Can the website do that?',
    start: {
      know: 'You know HTTPS, caching and what a service worker is in general.',
      need: 'A PWA is not a new technology. It is a **normal website plus three additions**: a manifest file that describes the app, a service worker that can answer requests, and permission-based features such as push.'
    },
    words: [
      ['Progressive web app', 'A website that can be installed, opens in its own window, can work offline and can use features such as push.'],
      ['Web app manifest', 'A JSON file that tells the browser the app\'s name, icons, start page, colours and window style.'],
      ['Installable', 'The browser offers to put the site on the home screen or in the app list.'],
      ['Service worker', 'A script that runs apart from the page and can answer the page\'s network requests, even offline.'],
      ['Web push', 'Messages that a server sends through the browser\'s push service, shown as notifications even when the app is closed.'],
      ['Subscription', 'The address and keys a browser gives you, so your server can send pushes to that one browser.']
    ],
    big: [
      { figure: 'layers' },
      { word: ['Progressive web app', '**Progressive** means each part is an extra. Browsers that cannot install or push still get a working website.'] }
    ],
    lesson: [
      {
        title: 'The manifest',
        body: [
          { word: ['Web app manifest', 'Link it in the `<head>` with `<link rel="manifest" href="/manifest.webmanifest">`. It describes how the installed app looks and starts.'] },
          { code: { label: 'manifest.webmanifest', lang: 'json', src: "{\n  \"name\": \"Shop Pro\",\n  \"short_name\": \"Shop\",\n  \"start_url\": \"/?source=pwa\",\n  \"display\": \"standalone\",\n  \"background_color\": \"#ffffff\",\n  \"theme_color\": \"#1f6feb\",\n  \"icons\": [\n    { \"src\": \"/icons/192.png\", \"sizes\": \"192x192\", \"type\": \"image/png\" },\n    { \"src\": \"/icons/512.png\", \"sizes\": \"512x512\", \"type\": \"image/png\" },\n    { \"src\": \"/icons/maskable.png\", \"sizes\": \"512x512\", \"type\": \"image/png\", \"purpose\": \"maskable\" }\n  ]\n}", notes: ['**`short_name`** is shown under the icon, where space is small.', '**`display: standalone`** opens the app in its own window, without the address bar.', 'A **maskable** icon has extra space around the logo, so phones can crop it into a circle or a square safely.'] } },
          { think: { q: 'Why does `start_url` have `?source=pwa`?', a: 'So analytics can tell how many visits come from the installed app. The page itself ignores it.' } }
        ]
      },
      {
        title: 'When a site can be installed',
        body: [
          { word: ['Installable', 'Each browser has its own rules. In Chrome, the site needs HTTPS, a manifest with a name, a 192px and a 512px icon, a `start_url` and a `display` mode such as `standalone`, and the user must have used the page for a short time.'] },
          'Chrome then fires `beforeinstallprompt`. You can keep that event and show your own "Install app" button at a good moment, instead of the browser\'s banner.',
          { code: { label: 'install-button.js', lang: 'js', src: "let deferred;\nwindow.addEventListener('beforeinstallprompt', e => {\n  e.preventDefault();          // keep it for later\n  deferred = e;\n  installButton.hidden = false;\n});\n\ninstallButton.addEventListener('click', async () => {\n  installButton.hidden = true;\n  deferred.prompt();\n  const { outcome } = await deferred.userChoice;   // 'accepted' or 'dismissed'\n  deferred = null;\n});", notes: ['The event can be used once. After the user answers, wait for the next one.', 'Safari does not fire this event. On iPhone, people install with Share, then "Add to Home Screen", so explain that in your own text.'] } },
          { think: { q: 'When is a good moment to show the install button?', a: 'After the user has done something useful, such as finishing an order, not on the first page view.' } }
        ]
      },
      {
        title: 'Offline with a service worker',
        body: [
          { word: ['Service worker', 'It sits between the page and the network. In its `fetch` event it can answer from a cache, from the network, or with a fallback page.'] },
          'Chrome no longer needs a service worker just to install. You need one for offline pages and for push.',
          { code: { label: 'sw.js: a simple offline fallback', lang: 'js', src: "const CACHE = 'shell-v3';\n\nself.addEventListener('install', e => {\n  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/offline.html', '/styles.css', '/icons/192.png'])));\n});\n\nself.addEventListener('activate', e => {\n  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));\n});\n\nself.addEventListener('fetch', e => {\n  if (e.request.mode !== 'navigate') return;               // only pages\n  e.respondWith(fetch(e.request).catch(() => caches.match('/offline.html')));\n});", notes: ['**`install`** stores the offline page. **`activate`** deletes caches of old versions.', 'For pages, try the network first, and show the offline page only when that fails. Other requests go on as normal.'] } },
          { play: { id: 'strategy', title: 'Try it: network first with a fallback', task: 'Set `online` to false. Then remove `/offline.html` from the cache. What does the user see?', js: "const cache = new Map([['/offline.html', 'You are offline. Your cart is saved.']]);\nlet online = true;\n\nasync function network(url) {\n  if (!online) throw new Error('no connection');\n  return 'fresh page for ' + url;\n}\n\nasync function handle(url) {\n  try { return await network(url); }\n  catch { return cache.get('/offline.html') ?? 'browser error page'; }\n}\n\nhandle('/orders').then(console.log);" } },
          { think: { q: 'You change `sw.js`. Why do some users keep the old version for a while?', a: 'A new worker waits until every tab of the old one is closed. Bump the cache name, and consider showing a "new version, reload" message.' } }
        ]
      },
      {
        title: 'Push notifications',
        body: [
          { word: ['Web push', 'Your server does not talk to the phone directly. It sends an encrypted message to the push service of the browser\'s maker, which delivers it to the device. The service worker wakes up and shows the notification.'] },
          { word: ['Subscription', 'After the user allows notifications, `registration.pushManager.subscribe()` returns an endpoint URL and keys. Store it on your server for this user.'] },
          { stepper: 'push' },
          { list: ['Ask for permission **after** the user wants something, such as "tell me when my order ships". A prompt on page load is usually blocked or refused.', 'On iPhone and iPad, web push works only for a web app that was added to the Home Screen.', 'Every push must show a notification. Silent tracking pushes are not allowed.'] },
          { think: { q: 'A user turns notifications off in the browser settings. What happens to your stored subscription?', a: 'It stops working. The push service answers your server with an error such as 410 Gone, and you should delete that subscription.' } }
        ]
      },
      {
        title: 'PWA or native app?',
        body: [
          { table: { title: 'A rough guide', head: ['Need', 'PWA', 'Native'], rows: [['one code base for web and phone', 'yes', 'no'], ['update without app store review', 'yes', 'no'], ['offline pages and caching', 'yes', 'yes'], ['push notifications', 'yes, with limits on iOS', 'yes'], ['deep device access, such as Bluetooth on iPhone', 'often not', 'yes'], ['found in app stores', 'possible with wrappers', 'yes']] } },
          { play: { id: 'check', title: 'Try it: check a manifest', task: 'Remove the 512px icon. Then change `display` to "browser". What is missing?', js: "const manifest = {\n  name: 'Shop Pro', short_name: 'Shop', start_url: '/', display: 'standalone',\n  icons: [{ sizes: '192x192' }, { sizes: '512x512' }]\n};\n\nconst problems = [];\nif (!manifest.name && !manifest.short_name) problems.push('a name');\nif (!manifest.start_url) problems.push('start_url');\nif (!['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].includes(manifest.display)) problems.push('an app display mode');\nfor (const size of ['192x192', '512x512']) if (!manifest.icons.some(i => i.sizes === size)) problems.push('an icon of ' + size);\nconsole.log(problems.length ? 'missing: ' + problems.join(', ') : 'looks installable in Chrome');" } },
          { think: { q: 'A team wants "an app" mainly for push about orders. Is a PWA enough?', a: 'Often yes on Android and desktop. On iPhone it only works after the user adds the app to the Home Screen, so many teams also keep email or SMS for important updates.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Workbox', body: [
        'Workbox is a library that writes common service worker strategies for you, such as "cache first for images" and "network first for pages", and handles cache versions.'
      ] },
      { title: 'App-like details', body: [
        'Check `matchMedia(\'(display-mode: standalone)\')` to style the installed app, add `shortcuts` to the manifest for long-press menus, and use the Badging API to show an unread count on the icon where it is supported.'
      ] }
    ],
    walk: [
      'The client side of push, step by step:',
      { code: { label: 'subscribe.js', lang: 'js', src: "async function enableOrderUpdates() {\n  const permission = await Notification.requestPermission();\n  if (permission !== 'granted') return;\n  const reg = await navigator.serviceWorker.ready;\n  const sub = await reg.pushManager.subscribe({\n    userVisibleOnly: true,\n    applicationServerKey: PUBLIC_VAPID_KEY,\n  });\n  await fetch('/api/push-subscriptions', { method: 'POST', body: JSON.stringify(sub) });\n}\n\n// in sw.js\nself.addEventListener('push', e => {\n  const data = e.data.json();\n  e.waitUntil(self.registration.showNotification(data.title, { body: data.body, data: { url: data.url } }));\n});\nself.addEventListener('notificationclick', e => {\n  e.notification.close();\n  e.waitUntil(clients.openWindow(e.notification.data.url));\n});", notes: ['Call `enableOrderUpdates` from a button click, so the permission prompt has a clear reason.', '**`applicationServerKey`** is your public VAPID key. The matching private key signs pushes on your server.', '**`notificationclick`** opens the page the message is about.'] } }
    ],
    mistakes: [
      { wrong: 'Asking for notification permission on page load.', right: 'Ask after the user asks for updates, from a button.' },
      { wrong: 'Only one icon size in the manifest.', right: 'Give 192px and 512px icons, plus a maskable one.' },
      { wrong: 'Caching every page forever in the service worker.', right: 'Network first for pages, versioned caches, and delete old ones in activate.' },
      { wrong: 'Expecting push on iPhone from the normal Safari tab.', right: 'It works only after the user adds the app to the Home Screen.' },
      { wrong: 'Keeping dead subscriptions.', right: 'Delete them when the push service answers 404 or 410.' }
    ],
    say: [
      'A PWA is a normal website plus a web app manifest, a service worker and optional features like push. The manifest gives the name, icons, start_url and display mode, which, with HTTPS, make it installable. In Chrome I can catch beforeinstallprompt and show my own install button.',
      'The service worker answers requests: I precache an offline page on install, delete old caches on activate, and for navigations try the network first and fall back to the offline page.',
      'For push, the user grants permission, pushManager.subscribe gives an endpoint and keys that my server stores, and the server sends through the browser\'s push service, which wakes the service worker to show a notification. On iOS that only works for apps added to the Home Screen.'
    ],
    follow: [
      ['Does Chrome still need a service worker to install a PWA?', 'Not just to install. It is still needed for offline support and push.'],
      ['What is a VAPID key?', 'A key pair that identifies your server to the push service. The public key goes into subscribe, the private key signs your messages.'],
      ['How do you detect that the app runs installed?', '`matchMedia(\'(display-mode: standalone)\').matches`.'],
      ['How do you update a PWA?', 'Deploy new files and a changed service worker. The new worker takes over when old tabs close, or earlier with skipWaiting if that is safe.']
    ],
    quiz: [
      ['What file describes name and icons?', 'The web app manifest.'],
      ['Which icon sizes does Chrome want?', '192px and 512px.'],
      ['Which display value opens the app without an address bar?', '`standalone`.'],
      ['Which event lets you show your own install button?', '`beforeinstallprompt`.'],
      ['Who delivers a push message to the device?', 'The browser maker\'s push service.'],
      ['When does web push work on iPhone?', 'Only for apps added to the Home Screen.']
    ],
    takeaways: [
      'A PWA is a website plus manifest, service worker and optional push.',
      'The manifest needs a name, start_url, display and 192px and 512px icons.',
      'Network first for pages, with an offline fallback from the cache.',
      'Ask for push permission only when the user wants updates.',
      'On iOS, push needs the app on the Home Screen.'
    ],
    figures: [
      {
        id: 'layers', viewBox: '0 0 360 160', title: 'A website plus three additions',
        desc: 'The base is a normal website over HTTPS. On top: a manifest for install, a service worker for offline, and push for notifications.',
        caption: 'Each layer is optional. The website works without them.',
        svg: `${B(10, 110, 340, 40, 'f-grey', 'website over HTTPS')}${B(10, 20, 105, 80, 'f-blue', 'manifest', 'install, icons')}${B(127, 20, 105, 80, 'f-green', 'service worker', 'offline')}${B(244, 20, 106, 80, 'f-yellow', 'push', 'notifications')}`
      }
    ],
    steppers: [
      {
        id: 'push', viewBox: '0 0 360 130', title: 'How a push reaches a closed app',
        desc: 'The browser subscribes and gives an endpoint to your server. Your server sends a message to the push service. The push service wakes the service worker on the device, which shows a notification.',
        svg: frames([
          ['The user taps "Notify me". The browser subscribes, and your page sends the endpoint to your server.', `${B(20, 30, 140, 64, 'f-blue', 'browser', 'subscribe()')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-grey', 'your server', 'stores endpoint')}`],
          ['The order ships. Your server sends an encrypted message to the endpoint, which belongs to the push service.', `${B(20, 30, 140, 64, 'f-grey', 'your server', 'send')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-yellow', 'push service', 'of the browser')}`],
          ['The push service delivers it to the device. The service worker wakes up, even if no tab is open, and shows a notification.', `${B(20, 30, 140, 64, 'f-yellow', 'push service')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-green', 'service worker', 'showNotification')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['service-worker-caching-strategies', 'service worker caching'], ['http-caching-etag', 'HTTP caching']],
    related: ['design-offline-first-app', 'notification-bell-realtime-tabs', 'browser-storage-options', 'canvas-svg-basics'],
    staff: [
      'Decide up front which features must also work without install or push.',
      'Version caches and plan how users see an update.',
      'Treat notification permission as a product decision, with a clear moment to ask.'
    ],
    sources: [
      ['web.dev: Install criteria', 'https://web.dev/articles/install-criteria'],
      ['MDN: Web app manifests', 'https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest'],
      ['MDN: Push API', 'https://developer.mozilla.org/en-US/docs/Web/API/Push_API'],
      ['WebKit: Web Push for Web Apps on iOS and iPadOS', 'https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/'],
      ['Chrome for Developers: Workbox', 'https://developer.chrome.com/docs/workbox']
    ],
    portal: {
      good: ['A PWA is a website plus manifest (name, icons 192 and 512, start_url, display), service worker (offline fallback, versioned caches) and optional push. Chrome fires beforeinstallprompt for a custom install button.', 'Push: permission from a user action, pushManager.subscribe gives endpoint and keys, server sends via the push service, the service worker shows the notification. iOS needs Home Screen install.'],
      code: { lang: 'json', tags: ['pwa', 'manifest'], src: '{ "name": "Shop Pro", "short_name": "Shop", "start_url": "/",\n  "display": "standalone",\n  "icons": [{ "src": "/192.png", "sizes": "192x192" }, { "src": "/512.png", "sizes": "512x512" }] }' }
    }
  });
})();
