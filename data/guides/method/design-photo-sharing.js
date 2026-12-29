(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-photo-sharing', {
    schema: 3,
    id: 'design-photo-sharing',
    track: 'method',
    order: 13,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Design a photo sharing site: upload, feed and a grid of pictures',
    concepts: ['system design', 'images', 'upload', 'infinite scroll', 'performance'],
    goal: 'After this guide you can design a site whose content is pictures: a feed that does not jump, an upload that survives bad reception, and a grid of 1,000 photos.',
    ask: ['How does a feed of pictures stay **still** while loading?', 'What happens between "Choose photo" and "Published"?', 'In which **sizes** is a photo stored, and who decides which one is loaded?', 'How do likes stay **right** if three places show the same photo?'],
    plain: 'A person scrolls through photos of friends on the bus, gives some hearts and uploads a picture of 12 megabytes, while the reception is coming and going. Pictures are large, many, and everything should feel light. How do you design this?',
    start: {
      know: 'You know the plan for a design interview, `srcset`, the IntersectionObserver, and pages with a cursor.',
      need: 'In most designs, JavaScript is the heaviest part. Here it is the pictures: about 95 per cent of the bytes. So nearly each decision is a decision about pictures: which size, when, and from where.'
    },
    words: [
      ['Aspect ratio', 'Width divided by height, for example 4:5. With it, the browser knows the height before the picture has loaded.'], ['Rendition', 'A copy of a picture in a certain size and format.'], ['Blur placeholder', 'A tiny, blurred version that is shown until the picture is there.'], ['Presigned URL', 'An address that allows an upload directly to the storage for a few minutes.'], ['Resumable upload', 'An upload in parts that continues after an interruption.'], ['Normalised store', 'Each thing is stored once under its id, and lists contain only ids.'], ['Decoding', 'Turning a compressed file into pixels. Costs time and much memory.'], ['EXIF', 'Data that a camera writes into the file, such as time, direction and place.']
    ],
    big: [
      { figure: 'parts' },
      { table: { title: 'What does one photo weigh?', head: ['Version', 'Size', 'Bytes'], rows: [['original from the phone', '4000 × 5000', '12 MB'], ['feed on a phone', '1080 × 1350, AVIF', 'about 150 KB'], ['tile in the grid', '320 × 320, AVIF', 'about 15 KB'], ['blur placeholder', '20 × 25', 'about 30 bytes as text']] } }
    ],
    lesson: [
      { title: 'Ask, and set the limits', body: [
        { ordered: ['What can one do? **Feed, profile with grid, upload, like, comment.**', 'Which devices? **Mostly phones, many with slow connections.**', 'How large? **Photos up to 20 MB, one to ten per post.**', 'Not today: **video, messages, search, advertising.**'] },
        { think: { q: 'Which two goals would you write down as numbers?', a: '"The first photo is visible within 2.5 seconds" (LCP) and "nothing jumps while loading" (CLS below 0.1). A third one is useful for this product: at most 2 megabytes for the first ten posts, because many people pay for their data.' } }
      ] },
      { title: 'Pictures in the right size', body: [
        { word: ['Rendition', 'After the upload, the server makes several: 320, 640, 1080 and 2048 pixels wide, each as AVIF and as JPEG. The original stays in the archive.'] },
        { word: ['Aspect ratio', 'Width and height come with the data of the post. So the place is reserved from the first moment.'] },
        { play: { id: 'pick', title: 'Try it: which file does the browser take?', task: 'A phone is 390 pixels wide and has 3 device pixels per CSS pixel. Which file does it take for the full width, and which for a third?', js: 'const widths = [320, 640, 1080, 2048];\nfunction pick(cssWidth, pixelRatio) {\n  const needed = cssWidth * pixelRatio;\n  return widths.find(w => w >= needed) ?? widths.at(-1);\n}\nconsole.log(\'phone, full width\', 390 * 3, pick(390, 3));\nconsole.log(\'phone, grid of 3 \', 130 * 3, pick(130, 3));\nconsole.log(\'laptop, 470 wide \', 470 * 2, pick(470, 2));' } },
        'The browser does this by itself if `srcset` and `sizes` are right. Real browsers may also take a smaller file, for example when saving data. The first line shows a weakness: 1170 is just above 1080, so the phone loads four times as much. An additional size of 1280 saves most of it.',
        { think: { q: 'Is a sharpness of three device pixels per CSS pixel worth it for photos?', a: 'Hardly. With photos, nearly nobody sees a difference above two, but the file has more than twice as many pixels. Many sites therefore limit it: `sizes` is written as if the picture were narrower. This is a good example of a decision that you should name together with its price.' } }
      ] },
      { title: 'The feed', body: [
        { ordered: ['The first page of five posts comes with the HTML. The first photo has priority, the others are lazy.', 'When the end comes within two screens, load the next page with a cursor.', 'Each post reserves its place through `aspect-ratio`, and shows the blur placeholder.', 'After 50 posts, take those far above out of the DOM, and keep their height.'] },
        { word: ['Blur placeholder', 'About 30 bytes, directly in the JSON of the post. It needs no request of its own.'] },
        { word: ['Decoding', 'A photo of 1080 × 1350 needs 4 bytes per pixel, so nearly 6 megabytes of memory. A hundred of them are 600 megabytes. This is why the DOM must not grow for ever.'] },
        { stepper: 'scroll' },
        { think: { q: 'The person opens a photo and goes back. How is the feed at the same place again?', a: 'The loaded pages stay in the cache of requests, and the heights are known from the aspect ratios. So the page is as high as before, and the browser can restore the scroll position. If the photo opens as a dialog with its own URL, the feed never leaves at all.' } }
      ] },
      { title: 'Deep dive: the upload', body: [
        { word: ['EXIF', 'The file from the phone contains the place where the photo was taken. Remove it before publishing, or people unknowingly publish their address.'] },
        { word: ['Presigned URL', 'The browser asks our server for permission and then sends the file directly to the storage. Our servers never touch 12 megabytes.'] },
        { word: ['Resumable upload', 'In parts of 1 megabyte. After an interruption, the browser asks which parts have arrived, and sends only the rest.'] },
        { play: { id: 'upload', title: 'Try it: an upload with a break', wait: 700, task: 'Make the connection break three times. After how many tries should it stop, and what does the person see?', js: 'const parts = [\'a\', \'b\', \'c\', \'d\'], stored = new Set();\nlet breaks = 1;\nasync function send(i) {\n  if (i === 2 && breaks-- > 0) throw new Error(\'offline\');\n  stored.add(i);\n}\nasync function upload() {\n  for (let attempt = 1; attempt <= 3; attempt++) {\n    const missing = parts.map((_, i) => i).filter(i => !stored.has(i));   // ask what is missing\n    console.log(\'attempt\', attempt, \'missing\', missing);\n    try { for (const i of missing) await send(i); return \'finished\'; }\n    catch (error) { console.log(error.message, \'at\', Math.round(stored.size / parts.length * 100) + \'%\'); }\n  }\n  return \'waiting for your tap\';\n}\nupload().then(console.log);' } },
        { ordered: ['**Choose:** show a preview at once with `URL.createObjectURL(file)`.', '**Prepare:** shrink to 2048 pixels in a worker. 12 megabytes become about 1.', '**Send:** already while the text is being written.', '**Publish:** a short request with the ids of the photos and the text.', '**Process:** the server makes the renditions. Until then, only the author sees the post, with their own preview.'] },
        { think: { q: 'Why does the upload start before "Publish" is pressed?', a: 'Because writing a text takes twenty seconds, and in that time the photo has arrived. "Publish" then feels instant. The price: photos are uploaded that are never published. The storage deletes them after a day. Shrinking in the browser saves data too, but loses the original.' } }
      ] },
      { title: 'Data: each photo once', body: [
        { word: ['Normalised store', 'Feed, profile and detail view show the same photo. If each had its own copy, a heart in one view would be missing in the other.'] },
        { play: { id: 'like', title: 'Try it: one like, three places', task: 'Let the server refuse the like. What do all three places show afterwards?', js: 'const posts = { p1: { likes: 7, mine: false }, p2: { likes: 0, mine: false } };\nconst lists = { feed: [\'p2\', \'p1\'], profile: [\'p1\'], open: \'p1\' };\nfunction setLike(id, mine) {\n  const post = posts[id];\n  if (post.mine === mine) return;                       // pressing twice changes nothing\n  posts[id] = { mine, likes: post.likes + (mine ? 1 : -1) };\n}\nconst show = () => console.log(\'feed\', lists.feed.map(id => posts[id].likes), \'profile\', posts[lists.profile[0]].likes, \'open\', posts[lists.open].likes);\nshow(); setLike(\'p1\', true); setLike(\'p1\', true); show();' } },
        'The heart is optimistic. The request says `PUT /likes/p1` or `DELETE /likes/p1`, never "switch". Then it can be repeated without harm.',
        { think: { q: 'Somebody taps the heart five times quickly. What do you send?', a: 'Only the last state. Each tap changes the page at once. The request waits 300 milliseconds and then sends what is shown. If a request is already running, wait for it and then compare: is the wish still the same as what the server knows? If so, send nothing.' } }
      ] },
      { title: 'Quality', body: [
        { ordered: ['**Alt texts:** offer a field for a description when uploading. Suggest one if there is a model for it, and let the person confirm it.', '**Double tap for a like** is an extra. The heart is a real button with a name and `aria-pressed`.', '**Safety:** the server checks the type by the content of the file and not by its name, and stores photos on a domain of their own.', '**Private accounts:** addresses of photos carry a signature that expires. Otherwise anybody with the link can see them.', '**Measuring:** LCP of the feed, share of finished uploads, bytes per visit.'] },
        { think: { q: 'How should the CDN cache photos?', a: 'For a year and `immutable`, because a photo under a certain address never changes. If somebody edits it, it gets a new address. When a photo is deleted, it must also disappear from the CDN: delete by tag, and do not wait until the time is over.' } }
      ] }
    ],
    deeper: [
      { title: 'A grid with different heights', body: [
        'A square grid is simple CSS Grid with `object-fit: cover`. A "masonry" layout, in which photos keep their shape, needs a calculation: put each photo into the column that is shortest so far. Since the ratios are known, it can be done before loading. Keep the order in the HTML the same as the order in which people read.'
      ] },
      { title: 'Showing on arrival', body: [
        '`img.decode()` returns a promise that resolves when the picture is ready to be shown. Then the change from the placeholder to the photo costs no frame. `decoding="async"` on lazy pictures does something similar without JavaScript.'
      ] },
      { title: 'Without a connection', body: [
        'A service worker can keep the last 50 photos and the first page of the feed. Uploads wait in IndexedDB and start again when the page is open and the network is back. Background Sync would do it with a closed page too, but does not exist in Safari.'
      ] },
      { title: 'Which posts come first?', body: [
        'The order is made by the server, and the page only shows it. But the page delivers the signals: which post was visible for longer than a second? Collect them with an IntersectionObserver and send them in groups with `sendBeacon`. Say openly that this is a form of tracking, and that it needs consent in some countries.'
      ] }
    ],
    walk: [
      'One post in the feed. Nearly everything important stands in the attributes of the picture:',
      { code: { label: 'Post.jsx', lang: 'jsx', src: 'function Post({ id, first }) {\n  const post = usePost(id);                                  // from the normalised store\n  const url = w => post.base + \'/\' + w + \'.avif\';\n  return (\n    <article aria-labelledby={\'by-\' + id}>\n      <h2 id={\'by-\' + id}><a href={\'/u/\' + post.user}>{post.user}</a></h2>\n      <img\n        src={url(1080)}\n        srcSet={[320, 640, 1080, 1280, 2048].map(w => url(w) + \' \' + w + \'w\').join(\', \')}\n        sizes="(min-width: 40rem) 470px, 100vw"\n        width={post.width} height={post.height}\n        loading={first ? \'eager\' : \'lazy\'}\n        fetchPriority={first ? \'high\' : \'auto\'}\n        decoding="async"\n        alt={post.alt || \'Photo by \' + post.user}\n        style={{ width: \'100%\', height: \'auto\', backgroundImage: \'url(\' + post.blur + \')\', backgroundSize: \'cover\' }}\n      />\n      <button type="button" aria-pressed={post.mine} aria-label="Like" onClick={() => toggleLike(id)}>\n        {post.mine ? \'♥\' : \'♡\'} {post.likes}\n      </button>\n    </article>\n  );\n}', notes: ['**`width` and `height`** are the numbers of the original. The browser needs only their ratio. So nothing jumps.', '**Only the first post** is loaded with priority. All others wait until they come near.', '**`sizes`** says how wide the picture will be, before the CSS has been loaded.', '**The post gets only its id.** So a like renders this post in every list and not the whole feed.'] } }
    ],
    mistakes: [
      { wrong: 'One size for all devices.', right: 'Several renditions, `srcset` and `sizes`.' },
      { wrong: 'Pictures without width and height.', right: 'Send the ratio with the data and reserve the place.' },
      { wrong: 'The upload runs through your own application server.', right: 'Directly to the storage with a presigned URL, in parts.' },
      { wrong: 'A copy of the post in every list.', right: 'One store by id, lists of ids.' },
      { wrong: 'A request that switches the like.', right: 'A request that says the wanted state.' }
    ],
    say: [
      'In this product, images are about 95 per cent of the bytes, so I design around them: several renditions, srcset and sizes, AVIF, a blur placeholder in the JSON, and the aspect ratio so nothing shifts.',
      'The feed is cursor-paginated. The first image has high priority, the rest load lazily, and posts far outside the viewport leave the DOM, because decoded images need a lot of memory.',
      'The upload resizes in a worker, goes straight to storage through a presigned URL in resumable chunks, and starts while the user is still writing the caption. We strip the location data.',
      'Posts live once in a normalised store, so an optimistic like updates the feed, the profile and the detail view together. The request sets a state instead of toggling it.'
    ],
    follow: [
      ['How would you add video?', 'Only the video in the middle of the window plays, without sound. A poster picture comes first. The video is cut into segments and served in several qualities with HLS. At most two players exist at a time.'],
      ['How do you handle ten photos in one post?', 'Load the first one, and the second as soon as the post is visible. The strip is a scroll container with `scroll-snap`, so swiping needs no JavaScript. Buttons and "3 of 10" make it usable without a touch.'],
      ['How do you stop people from uploading forbidden content?', 'That is decided on the server: a check after the upload, before others see it. The page needs a state "is being checked", and a clear message with a way to object.'],
      ['What do you do first if LCP is bad?', 'I look at which part takes the time: server, start of loading, transfer, or rendering. Often the first picture is lazy, or its address is only known after JavaScript has run. Both can be repaired in minutes.']
    ],
    quiz: [
      ['Which part of the page weighs the most here?', 'The pictures.'],
      ['How does the browser know the height before loading?', 'From width and height, that is the aspect ratio.'],
      ['Why does the upload not run through your server?', 'It would have to pass on large files. The storage can take them directly.'],
      ['What does `sizes` tell the browser?', 'How wide the picture will be shown.'],
      ['Why does a like send the wanted state?', 'So that a repeated request does no harm.'],
      ['Which hidden data must be removed from a photo?', 'The EXIF data, above all the place.']
    ],
    takeaways: [
      'Design around the pictures.',
      'The right size, a reserved place, late loading.',
      'Upload early, in parts, directly to the storage.',
      'Each post once, lists of ids.',
      'Remove the place from the file.'
    ],
    figures: [
      { id: 'parts', viewBox: '0 0 360 170', title: 'Two ways: in and out', desc: 'Upload: phone, storage, processing. Reading: CDN to the feed, API for the data.', caption: 'The heavy files never touch the application server. It handles only small JSON.',
        svg: `${B(4, 60, 84, 50, 'f-yellow', 'browser')}${A('M90 74 L126 34')}${T(94, 34, 'parts', 'd-dim d-small d-mid')}${B(130, 8, 92, 44, 'f-blue', 'storage')}${A('M224 30 H258')}${B(262, 8, 94, 44, 'f-purple', 'sizes', '320 to 2048')}${A('M309 54 V114')}${B(262, 118, 94, 44, 'f-green', 'CDN')}${A('M260 140 H92 V114')}${T(176, 158, 'photos', 'd-dim d-small d-mid')}${B(130, 64, 92, 42, 'f-grey', 'API', 'JSON')}${A('M126 85 H92')}` }
    ],
    steppers: [
      { id: 'scroll', viewBox: '0 0 360 170', title: 'Scrolling through the feed', desc: 'Visible sharp, near loading, far placeholder, passed ones removed.',
        svg: frames([[0, 'The window shows post 1. It is sharp. Post 2 is near and is already being loaded. The others show only the blur.'], [1, 'Scrolled: post 2 is visible, and post 3 begins to load.'], [2, 'Post 3 is visible. Now the end is less than two screens away: the next page is requested.'], [3, 'Post 1 is far above. Its picture leaves the DOM, and an empty box of the same height stays.']].map(([n, t]) => [t, `${[1, 2, 3, 4, 5].map((p, i) => B(8 + i * 70, 40, 62, 84, i === n ? 'f-green' : i === n + 1 ? 'f-yellow' : i < n - 1 ? 'f-grey d-dash' : i < n ? 'f-green' : 'f-grey', String(p), i === n ? 'visible' : i === n + 1 ? 'loading' : i < n - 1 ? 'empty' : i < n ? '' : 'blur')).join('')}<rect class="d-box" fill="none" x="${4 + n * 70}" y="30" width="70" height="104" rx="8"/>`])) }
    ],
    demos: [],
    prereqs: [['design-method', 'the order of a design interview'], ['responsive-product-image-gallery', '`srcset` and `sizes`'], ['infinite-scroll-feed', 'loading more'], ['file-uploader', 'sending files with progress'], ['feed', 'the data of a feed']],
    related: ['feed', 'news-feed-client-data-layer', 'responsive-product-image-gallery', 'file-uploader', 'image-carousel', 'infinite-scroll-feed'],
    staff: ['Calculate the traffic: photos × size × visits. Then argue with money for AVIF.', 'Name what happens with deleted photos and with copies in caches.', 'Make a first version: one photo, JPEG in three sizes, upload in one piece.'],
    sources: [
      ['MDN: Responsive images', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images'],
      ['web.dev: Optimise Cumulative Layout Shift', 'https://web.dev/articles/optimize-cls'],
      ['AWS: Uploading objects with presigned URLs', 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html']
    ],
    portal: { good: ['Images dominate: several renditions with `srcset` and `sizes`, AVIF, ratio and blur placeholder in the JSON, first image eager with high priority, the rest lazy, far posts out of the DOM, immutable CDN caching.', 'Upload: resize in a worker, strip EXIF, presigned URL, resumable parts, start before "Publish". Posts live once in a normalised store; a like is optimistic and sends the wanted state.'], code: { lang: 'jsx', tags: ['system design', 'images'], src: '<img\n  src={url(1080)}\n  srcSet={[320, 640, 1080, 1280, 2048].map(w => url(w) + \' \' + w + \'w\').join(\', \')}\n  sizes="(min-width: 40rem) 470px, 100vw"\n  width={post.width} height={post.height}          // reserves the place\n  loading={first ? \'eager\' : \'lazy\'}\n  fetchPriority={first ? \'high\' : \'auto\'}\n  alt={post.alt}\n/>' } }
  });
})();
