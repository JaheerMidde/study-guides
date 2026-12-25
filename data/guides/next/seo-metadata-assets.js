(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', D = 'd-bold';
  // One stepper frame: who asks on the left, the site on the right, the request and the answer between them.
  const fr = (who, k1, site, k2, ask, answer, note, good = '') => `${B(12, 40, 190, 110, k1, ...who)}${B(470, 40, 238, 110, k2, ...site)}
    ${ask ? T(336, 62, ask, M + ' d-mid') + A('M206 74 H462') : ''}${answer ? A('M466 118 H210', good) + T(336, 140, answer, M + ' d-mid') : ''}${T(360, 184, note, 'd-dim d-mid')}`;

  registerGuide('seo-metadata-assets', {
    schema: 2,
    id: 'seo-metadata-assets', track: 'next', order: 6, level: 'Medium',
    title: 'SEO, metadata and assets in Next.js: metadata API, images, fonts and scripts',
    concepts: ['nextjs', 'seo', 'metadata', 'next/image', 'next/font', 'next/script', 'core web vitals'],
    verified: '2026-12-25',
    goal: 'A workshop repairs and sells accordions, and each instrument has a page of its own. The pages look right in the browser. Still, a link shared in a chat shows no picture, and an old offer that was "blocked" can still be found. By the end of this guide you will know how Next.js builds the head of a page from several files, who reads which line, what search engines treat as a rule and what as a hint, what the components for images, fonts and scripts really write into the HTML, and how to prove all this with a build and a short script.',
    question: ['How do you handle SEO, metadata and assets in Next.js?'],
    ask: [
      'How does Next.js **merge** the metadata of a layout and a page, and what is replaced as a whole?',
      'What is the difference between **`noindex`** and a **`Disallow`** in `robots.txt`?',
      'Which visitors get **streamed metadata**, and which wait for the head?',
      'What do **`next/image`**, **`next/font`** and **`next/script`** really send to the browser?'
    ],
    plain: 'Machines read our pages as well as people: search engines, chat apps, and the browser itself before it draws anything. How do we tell each of them the right thing, and how do we check that it has arrived?',
    expects: [
      'That you know that metadata is merged **shallowly**, so a nested object such as `openGraph` is replaced.',
      'That you never use `robots.txt` to **hide** a page.',
      'That you can say what an **unknown address** answers, with its status code.',
      'That you separate what Google **documents** from what people repeat.',
      'That you check the **HTML of a production build**, not only the screen.'
    ],
    words: [
      ['Metadata', 'Statements about a page in its `<head>`, such as title and description.'],
      ['Crawler', 'A program that fetches pages and follows their links. Googlebot is the crawler of Google.'],
      ['Index', 'The collection of pages that a search engine has stored and can show as results.'],
      ['Title template', 'A pattern in a layout, such as `%s | Bellows Yard`. The title of the page takes the place of `%s`.'],
      ['Canonical address', 'The address that you want in the results when the same content has several.'],
      ['`metadataBase`', 'The beginning that Next.js puts in front of relative addresses in the metadata.'],
      ['Open Graph', '`<meta>` tags from which chat apps and social networks draw a preview of a link.'],
      ['`robots.txt`', 'A file with rules about which addresses a crawler may **fetch**.'],
      ['`noindex`', 'A rule on the page itself, or in its response header, that it must not appear in results.'],
      ['Sitemap', 'A list of the addresses that you want to be found.'],
      ['Soft 404', 'A page that says "not found" to people and answers with status 200 to machines.'],
      ['Structured data (JSON-LD)', 'A description of the page in a fixed vocabulary, written as JSON in a `<script>` element.'],
      ['HTML-limited bot', 'In Next.js, a program that reads the first HTML and runs no JavaScript.'],
      ['Subset', 'A part of a font file with the characters of some languages, for example `latin`.']
    ],
    prereqs: [['nextjs-from-zero', 'layouts, pages, and what is prepared at build time'], ['semantic-html-landmarks', 'the headings and landmarks of the visible page'], ['core-web-vitals-lcp-inp-cls', 'the three numbers that images, fonts and scripts can spoil']],
    analogy: {
      title: 'the label inside the case',
      paras: [
        'An accordion in a shop has a front that people look at, and a case with a label. The label says what is inside, who sells it, and where it belongs. The postman, the insurer and the museum read only the label, and each of them reads another line of it.',
        'The visible page is the instrument, and the `<head>` is the label. A chat app reads the lines about the picture. A search engine reads the title, the canonical address and the rule about the index. The browser reads which photo to fetch first. If you write "do not list this" on the label and then lock the door, the writer of the catalogue never sees the note. That is the classic mistake with `robots.txt`.'
      ]
    },
    figures: [
      {
        id: 'readers', viewBox: '0 0 720 256', title: 'One head, three readers',
        desc: 'On the left the head of the page for the accordion Marlena 96, in three groups. Title, description, canonical and robots are read by the search engine. The og tags for title and image are read by the chat app. The preload of the photo, the stylesheet and the viewport are read by the browser.',
        caption: 'If one reader is served badly, the page still **looks** right. That is why nobody notices.',
        svg: `${B(12, 12, 430, 232, 'f-grey')}${T(28, 36, '&lt;head&gt; of /instruments/marlena-96', 'd-mono')}
          ${[['title, description', 'canonical, robots', 'f-blue', 'search engine', 'what is it, where does it belong?'], ['og:title, og:image', 'og:site_name', 'f-purple', 'chat app', 'what does the preview show?'], ['preload of the photo', 'stylesheet, viewport', 'f-green', 'browser', 'what do I fetch first?']].map(([a, b, k, w, q], i) => { const y = 52 + i * 63; return `${B(28, y, 398, 54, k, [a, 'd-mono'], [b, 'd-mono'])}${A(`M430 ${y + 27} H476`)}${T(486, y + 23, w, D)}${T(486, y + 43, q, S)}`; }).join('')}`
      },
      {
        id: 'merge', viewBox: '0 0 720 262', title: 'Merged on the first level only',
        desc: 'The layout has a title template, a description and an openGraph object with siteName, type and locale. The page has a title and an openGraph object with only a title. In the result the title is filled into the template and the description of the layout stays. The openGraph object is the one of the page. siteName, type and locale are gone.',
        caption: 'Whoever writes `openGraph` last owns **all** of it. The values of the layout are not filled in.',
        svg: `${['app/layout.tsx', 'page.tsx', 'result'].map((h, i) => T(120 + i * 240, 24, h, D + ' d-mid')).join('')}
          ${B(12, 38, 216, 46, 'f-blue', ['%s | Bellows Yard', 'd-mono'])}${B(252, 38, 216, 46, 'f-yellow', ['Repairs', 'd-mono'])}${B(492, 38, 216, 46, 'f-green', ['Repairs | Bellows Yard', 'd-mono'])}
          ${B(12, 96, 216, 46, 'f-blue', ['We repair and sell ...', 'd-mono'])}${B(252, 96, 216, 46, 'f-none', ['no description', S])}${B(492, 96, 216, 46, 'f-green', ['We repair and sell ...', 'd-mono'])}
          ${B(12, 154, 216, 78, 'f-blue', ['openGraph', D], ['siteName, type, locale', M])}${B(252, 154, 216, 78, 'f-yellow', ['openGraph', D], ['title', M])}${B(492, 154, 216, 78, 'f-red', ['openGraph', D], ['title', M])}
          ${[61, 119, 193].map(y => A(`M470 ${y} H486`, y === 193 ? '-bad' : '-good')).join('')}${T(600, 252, 'siteName, type, locale are gone', 'd-bad d-small d-mid')}`
      },
      {
        id: 'stream', viewBox: '0 0 720 214', title: 'The same address, two kinds of visitor',
        desc: 'A time line from 0 to 1,100 milliseconds for the search page, whose metadata takes one second. Chrome and Googlebot get the first HTML after about 5 milliseconds and the title after about 1,015 milliseconds, in the body. Twitterbot and Bingbot get nothing until about 1,015 milliseconds, and then the title is in the head.',
        caption: 'People get something to see at once. Programs that read **only the head** get a complete head, and wait for it.',
        svg: `${L('M172 176 H700')}${[0, 250, 500, 750, 1000].map(t => { const x = 172 + t * 0.48; return L(`M${x} 170 V182`) + T(x, 200, t.toLocaleString('en-GB') + ' ms', S + ' d-mid'); }).join('')}
          ${T(12, 62, 'Chrome,', D)}${T(12, 80, 'Googlebot', D)}${B(174, 46, 482, 42, 'f-green', ['heading and "Searching" are visible', 'd-small'])}<rect class="f-yellow" x="657" y="40" width="8" height="54"/>${T(708, 30, 'title in the body', 'd-warn d-small d-end')}
          ${T(12, 132, 'Twitterbot,', D)}${T(12, 150, 'Bingbot', D)}${B(172, 116, 484, 42, 'f-grey', ['no byte yet', S])}<rect class="f-green" x="657" y="110" width="8" height="54"/>${T(708, 108, 'title in the head', 'd-good d-small d-end')}`
      },
      {
        id: 'doors', viewBox: '0 0 720 268', title: 'A locked door hides the note',
        desc: 'Above: robots.txt allows the fetch, the crawler gets the page, reads noindex, and the page is dropped from the results. Below: robots.txt forbids the fetch. The crawler never sees the page nor its noindex. If other sites link to the address, it can still be listed, without a description.',
        caption: '`Disallow` says "do not **fetch**". `noindex` says "do not **list**", and it must be fetched to be read.',
        svg: `${T(12, 24, 'noindex, and the crawler may fetch', 'd-good d-bold')}
          ${B(12, 38, 130, 62, 'f-blue', ['Googlebot', D])}${A('M146 69 H172', '-good')}${B(180, 38, 150, 62, 'f-green', ['robots.txt', 'd-mono'], ['Allow', S])}${A('M334 69 H360', '-good')}${B(368, 38, 150, 62, 'f-yellow', ['the page', 'd-text'], ['reads noindex', S])}${A('M522 69 H548', '-good')}${B(556, 38, 152, 62, 'f-green', ['not listed', D])}
          ${L('M12 124 H708', ' d-dash')}${T(12, 152, 'noindex, and the crawler may not fetch', 'd-bad d-bold')}
          ${B(12, 166, 130, 62, 'f-blue', ['Googlebot', D])}${A('M146 197 H172', '-bad')}${B(180, 166, 150, 62, 'f-red', ['robots.txt', 'd-mono'], ['Disallow', S])}${B(368, 166, 150, 62, 'f-none', ['the page', 'd-dim'], ['nobody reads it', S])}${A('M255 230 V250 H632 V234', '-bad')}${B(556, 166, 152, 62, 'f-red', ['can be listed', D], ['if others link to it', S])}${T(440, 244, 'the address alone', S + ' d-mid')}`
      },
      {
        id: 'bytes', viewBox: '0 0 720 244', title: 'One photo, many files',
        desc: 'Bars with the real sizes of one test photo. The original JPEG with 2,400 pixels has 293 kilobytes. As WebP with quality 75: 75 kilobytes at 2,400 pixels, 34 at 1,080, 26 at 828, 24 at 750 and 11 at 384 pixels.',
        caption: '`next/image` offers a list, and the **browser** picks from it. `sizes` tells it how wide the photo will be.',
        svg: `${[['original JPEG, 2,400 px', 293, 'f-red'], ['WebP, 2,400 px', 75, 'f-orange'], ['WebP, 1,080 px', 34, 'f-green'], ['WebP, 828 px', 26, 'f-green'], ['WebP, 750 px', 24, 'f-green'], ['WebP, 384 px', 11, 'f-green']].map(([n, kb, k], i) => { const y = 12 + i * 38; return `${T(12, y + 20, n, 'd-text')}<rect class="${k}" x="210" y="${y}" width="${kb * 1.5}" height="28" rx="4"/>${T(220 + kb * 1.5, y + 19, kb + ' KB', 'd-text')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 720 200', title: 'The page for Marlena 96, from the build to the search result',
      desc: 'Seven frames. The build asks the stock service and writes the head into the HTML. Ambra shares the link, and the chat app fetches the page and then the picture. Googlebot fetches robots.txt, the page and the photo, and meets the same page under a second address with the same canonical. An unknown address answers with noindex.',
      svg: `<g class="step-frame" data-caption="Step 1: npm run build. Next.js asks the stock service for the instrument. The metadata and the page need the same answer, and one request serves both.">${fr([['npm run build', D]], 'f-grey', [['stock service', D], ['Marlena 96, 1,450 euros', S]], 'f-purple', '/instruments/marlena-96', 'one answer for both', 'one request for each instrument, not one for the page and one for the head')}</g>
        <g class="step-frame" data-caption="Step 2: the build writes finished HTML. Title, description, canonical address and the tags for shared links are in the head before anybody has asked.">${fr([['npm run build', D]], 'f-grey', [['marlena-96.html', 'd-mono'], ['head complete', S]], 'f-green', 'title, canonical, og:image', '', 'prerendered pages have their metadata in the head for every visitor')}</g>
        <g class="step-frame" data-caption="Step 3: Ambra sends the link to a customer. The chat app fetches the page and reads only the head. It runs no JavaScript.">${fr([['chat app', D], ['reads the head', S]], 'f-purple', [['marlena-96', 'd-mono'], ['og:title, og:image', S]], 'f-green', 'GET the page', '200', 'nobody has opened the page yet', '-good')}</g>
        <g class="step-frame" data-caption="Step 4: og:image is a complete address, so the chat app can fetch the picture. Next.js draws it from opengraph-image.tsx, 1,200 by 630 pixels.">${fr([['chat app', D], ['draws a preview', S]], 'f-purple', [['opengraph-image', 'd-mono'], ['1,200 x 630', S]], 'f-green', 'GET the picture', '200, image/png', 'without metadataBase this address would begin with http://localhost:3000', '-good')}</g>
        <g class="step-frame" data-caption="Step 5: Googlebot asks for robots.txt first. The address of the instrument is not forbidden, so it may fetch the page. The same file names the sitemap.">${fr([['Googlebot', D]], 'f-blue', [['robots.txt', 'd-mono'], ['Disallow: /api/', S]], 'f-green', 'GET /robots.txt', 'you may fetch this', 'the sitemap lists five addresses', '-good')}</g>
        <g class="step-frame" data-caption="Step 6: a newsletter links to the same page with an addition in the address. The content is identical, and the canonical link points to the clean address. For Google this is a strong hint, not an order.">${fr([['Googlebot', D]], 'f-blue', [['the same page', D], ['canonical: clean address', S]], 'f-yellow', '?from=newsletter', '200', 'two addresses, one wish which of them to list', '-good')}</g>
        <g class="step-frame" data-caption="Step 7: an address that never existed. The first answer already carries noindex, although its status is 200. So the empty page does not get into the results.">${fr([['Googlebot', D]], 'f-blue', [['no such instrument', D], ['noindex', S]], 'f-red', '/instruments/fern-3', '200 + noindex', 'when asked again, the same address answered 404')}</g>`
    }],
    bigPicture: [
      'Most mistakes in this field are invisible. The page on the screen is fine, and a line in the head is wrong. Three readers use that head, and none of them reports a bug.',
      { figure: 'readers' },
      'So one habit matters more than any setting: **read the HTML that the server sends**.',
      'The site is `bellows.example`. Ambra repairs the instruments, Ludo builds the site. There is a page for repairs, a search page, and one page each for three instruments: Marlena 96, Pocket Wren and Black Fern. A separate stock service knows them.'
    ],
    stepsIntro: ['Everything below was run as a production build of **Next.js 16.5.3** with React 19.3.1, and with Chrome 159. The settings are those of a new project, so `cacheComponents` is on. What Google does was not measured. It is taken from its documentation.'],
    steps: [
      {
        title: 'write the shared part once, and know how it is merged',
        body: [
          'A layout or page can export a constant `metadata`, or a function `generateMetadata` when the values depend on data. Next.js begins at the root layout and goes down to the page.',
          'The title has a comfortable rule of its own. The layout gives a template, `%s | Bellows Yard`, and a default for pages without a title. The template applies to the segments **below**, not to the segment it stands in. `title: { absolute: "..." }` ignores it.',
          { figure: 'merge' },
          'Everything else is merged **shallowly**. If a page writes `openGraph`, the whole `openGraph` of the layout is gone. On the repairs page, three tags had disappeared from the HTML without any warning. The remedy is a shared object that each page spreads into its own.',
          'What a page does **not** write is inherited, and that can be worse. If the layout contains `alternates: { canonical: "/" }`, every page without its own canonical declares that the home page is the real one.'
        ]
      },
      {
        title: 'make addresses complete, and ask for data once',
        body: [
          'Chat apps need complete addresses. With `metadataBase` in the root layout you write `/instruments/marlena-96`, and Next.js puts `https://bellows.example` in front of it.',
          'Without it, the build printed a warning, `metadataBase property in metadata export is not set`, and wrote `http://localhost:3000/...` as the address of the picture. The canonical link stayed relative, without a warning.',
          'The page and its metadata need the same instrument. That costs one request, not two: `fetch` with the same address is shared during one render, and so is a function with `"use cache"`. In our build the stock service was asked five times: once for each instrument, and twice for the list, which `generateStaticParams` and the sitemap both need. A database client has no such protection. In a test, a plain function ran **twice** per visit, and once after it was wrapped in `cache` from React.',
          'Google calls the canonical link a strong signal, and says that it may still choose another page. A redirect is a strong signal as well, and a place in the sitemap a weak one. So let all of them name the same address.'
        ]
      },
      {
        title: 'know who waits for streamed metadata',
        body: [
          'The pages of the instruments are finished at build time, so their head is complete for everybody. The title of the search page depends on the request. To make the effect visible, its `generateMetadata` was slowed down to one second.',
          { figure: 'stream' },
          'A browser got the heading after a few milliseconds. The title came a second later, in the **body**, and until then `document.title` was empty. Googlebot got the same stream, because it runs JavaScript and looks at the finished page. The Next.js team states that it has verified this.',
          'Programs on a list of names, such as Twitterbot, Slackbot, WhatsApp and Bingbot, waited for the full second and got the title in the head. The setting `htmlLimitedBots` **replaces** this list and does not add to it. `Chrome-Lighthouse` is on it too, so a Lighthouse run does not see the stream that your visitors get.'
        ]
      },
      {
        title: 'keep apart: do not fetch, do not list',
        body: [
          'Ambra wanted an old offer to disappear and added `Disallow: /offers/` to `robots.txt`. Weeks later its address is still in the results.',
          { figure: 'doors' },
          'Google writes plainly: a page that is blocked by `robots.txt` can still be indexed if other pages link to it, and a `noindex` on it is never seen. To remove a page, allow the fetch and set `robots: { index: false }`. For a PDF, which has no head, send the header `X-Robots-Tag: noindex`. Something secret needs a login.',
          'Do not forbid `/_next/` either. Scripts, styles, fonts and resized photos live there, and Google cannot use files that it may not fetch.',
          '`app/robots.ts` and `app/sitemap.ts` create the two files. `lastModified` should be the true date of a real change, because Google uses it only if it is reliable. It ignores `priority` and `changeFrequency`, although Next.js has fields for both.'
        ]
      },
      {
        title: 'answer unknown addresses honestly',
        body: [
          'Google does not index addresses that answer 4xx. If an error page answers 200, it may be treated as a **soft 404**. In Next.js you call `notFound()`, but the status depends on whether the response has already begun.',
          { table: { title: 'What an unknown instrument answered', head: ['Setup', 'First visit', 'Later'], rows: [['`cacheComponents`, page not known at build', '200 with `noindex`', '404'], ['The same, asked by Twitterbot', '404', '404'], ['Older model, no `loading.tsx`', '404', '404'], ['Older model, with `loading.tsx`', '200 with `noindex`', '200 with `noindex`'], ['`proxy.ts` asks the stock service first', '404', '404']], note: 'Next.js 16.5.3 with `next start` and cached data. Without the cache the status stays 200, says the documentation.' } },
          { stepper: 'journey' },
          'The status is the very first line of a response. Once a finished shell or a loading text has been sent, it can no longer become 404. Next.js then adds a `noindex`, and this keeps the page out of the results all the same.',
          'For search this is enough. If another tool needs a real 404, check the address in `proxy.ts`, with one quick question to the data.'
        ]
      },
      {
        title: 'describe the instrument for machines, safely',
        body: [
          'A person sees "€1,450". A machine sees text. Structured data says it in the vocabulary of schema.org: this is a `Product`, and its `Offer` has the price 1,450 euros. It can make a page suitable for a richer result. Google says clearly that it does **not guarantee** one, and that the marked facts must also be visible on the page.',
          'In React, JSON goes into a `<script>` element through `dangerouslySetInnerHTML`. But `JSON.stringify` does not change the character `<`. A description that contains `</script><script>alert(1)</script>` would end our element and start a new one. `security/xss` explains the attack.',
          'The remedy is one `replace`: write each `<` as `\\u003c`. For the HTML parser it is no longer a tag, and `JSON.parse` returned the original text.',
          'Use a normal `<script>` element and not `next/script`, because nothing is executed.'
        ]
      },
      {
        title: 'look at what the asset components write',
        body: [
          '`react/lcp-38s-nextjs-pdp` shows how the largest picture gets fast. Here the question is what comes **out**. `next/image` writes a normal `<img>` with `width`, `height`, `loading="lazy"`, `decoding="async"` and a list of addresses under `/_next/image`.',
          { figure: 'bytes' },
          'Without `sizes`, a picture with a fixed width gets two entries, `1x` and `2x`. With `sizes`, it gets a list by width. On a window of 1,440 pixels with a photo of half that width, Chrome took the file for 750, and on a phone of 390 pixels with double density the one for 828.',
          'For the most important picture, version 16 replaced `priority`. Use `loading="eager"` with `fetchPriority="high"`: React then wrote a `preload` into the head by itself. `preload` as a property does this too, but sets no priority.',
          { table: { title: 'Settings of images that surprise people', head: ['Setting', 'Default in 16', 'What was seen'], rows: [['`qualities`', '`[75]`', 'An address with `q=90` answers 400. The property `quality={80}` was changed to 75'], ['`remotePatterns`', 'none', 'In development an error, "hostname ... is not configured". The build did not complain'], ['`formats`', 'WebP', 'AVIF at 750 px: 19 KB instead of 24 KB, but slower to create'], ['`placeholder="blur"`', 'off', 'For an imported file the small preview is made for you. Otherwise supply `blurDataURL`']], note: 'Sizes for one generated test photo.' } },
          '`next/font` works at **build** time. It downloaded three files for the font Fraunces and wrote the `@font-face` rules. Only the subset `latin`, 36 KB, is preloaded, here through a `Link` response header. The other two are fetched if a character needs them, such as the "ł" in a Polish name. Fraunces is a **variable** font, so one file holds all weights from 100 to 900. A second font, `Fraunces Fallback`, is really Times New Roman with `size-adjust: 115.45%`, so the text takes nearly the same space before the font arrives.',
          '`next/script` decides **when**. In the test, `beforeInteractive` ran first, then `afterInteractive` (the default), and `lazyOnload` last, when the browser was idle. `beforeInteractive` belongs in the root layout. All three do the full amount of work, and `react/tame-third-party-scripts` shows what helps against that.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What is documented, and what is folklore' },
      { table: { title: 'Claims that you will hear', head: ['Claim', 'What Google writes'], rows: [['"A title may have 60 characters"', 'There is no limit. Long titles are cut in the display, to fit the device'], ['"The description improves the ranking"', 'It may be used as the text under the result, if it fits better than the page'], ['"Use the keywords tag"', 'Google Search does not use it'], ['"Duplicate pages are punished"', 'It is inefficient, but no violation of the spam policies'], ['"A perfect Lighthouse score brings us to the top"', 'Core Web Vitals are used in ranking. But good values guarantee no place']], note: 'Read in December 2026.' } }
    ],
    staffIntro: 'A staff-level answer adds four points: tested metadata, one source for the address, a protected test environment, and calm about ranking.',
    staffPoints: [
      { title: 'Let the sitemap drive the test', body: [
        'The sitemap is a list of promises: these pages exist and may be listed. A script can check each of them against a production build. When three mistakes were built in on purpose, ours reported nine lines.',
        { callout: { kind: 'staff', paras: ['I would run it for every pull request, because metadata breaks through changes that look unrelated, such as a new layout.'] } }
      ] },
      { title: 'One place for the public address', body: [
        'The address of the site appears in `metadataBase`, the sitemap, `robots.txt` and the structured data. Keep it in one file. If it comes from an environment variable, remember that prerendered pages contain the value of the **build**. If the same build is moved from test to production, it carries the wrong address along.'
      ] },
      { title: 'Keep test environments out of the index', body: [
        'Protect a copy of the site with a login. If that is not possible, send `X-Robots-Tag: noindex` for every response there.',
        { callout: { kind: 'warn', paras: ['The expensive accident is a `noindex` that travels from the test environment to production. So the test must fail if a page in the sitemap says `noindex`. Ours does.'] } }
      ] },
      { title: 'Promise findability, not a place', body: [
        'Which place a page gets is decided by things that no framework controls. I would offer numbers that we can influence: pages in the index, valid structured data, and Core Web Vitals from real visits.',
        { callout: { kind: 'version', paras: ['Checked with Next.js 16.5.3. Streamed metadata exists since 15.2. The default for `qualities` and the end of `priority` came with 16.'] } }
      ] }
    ],
    walks: [
      { label: 'app/layout.tsx: the shared label', lang: 'tsx', code: `// app/layout.tsx: what is the same on every page
import type { Metadata } from 'next';
import { Fraunces } from 'next/font/google';
import { openGraph, site } from '@/lib/site';

const fraunces = Fraunces({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'Bellows Yard, accordion workshop', template: '%s | Bellows Yard' },
  description: 'We repair and sell accordions and concertinas.',
  openGraph
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-GB" className={fraunces.className}>
      <body>{children}</body>
    </html>
  );
}`,
        notes: [
          '`metadataBase` completes every relative address in the metadata of the pages below.',
          'With a `template`, a `default` is required. Here it is the title of the home page.',
          '`openGraph` comes from `lib/site.ts`, where it is an object with `siteName`, `type` and `locale`. The pages import the same object.',
          'There is no `canonical` here. In a layout it would be inherited by every page that forgets its own.',
          'Fraunces is a variable font, so no `weight` is needed. `display` is `swap` by default.'
        ] },
      { label: 'app/instruments/[slug]/page.tsx: one head for each instrument', lang: 'tsx', code: `// app/instruments/[slug]/page.tsx: one page and one head for each instrument
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getInstrument, getInstruments } from '@/lib/instruments';
import { jsonLd } from '@/lib/json-ld';
import { openGraph } from '@/lib/site';
import css from './photo.module.css';

type Props = PageProps<'/instruments/[slug]'>;

export async function generateStaticParams() {
  return (await getInstruments()).map(item => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getInstrument((await params).slug);
  if (!item) return {};
  const url = \`/instruments/\${item.slug}\`;
  return {
    title: item.name,
    description: item.summary,
    alternates: { canonical: url },
    openGraph: { ...openGraph, title: item.name, description: item.summary, url }
  };
}

export default async function InstrumentPage({ params }: Props) {
  const item = await getInstrument((await params).slug);
  if (!item) notFound();
  return (
    <main>
      <h1>{item.name}</h1>
      <Image src={item.photo} alt={\`\${item.kind} \${item.name}, front view\`}
        width={item.width} height={item.height} className={css.photo}
        sizes="(max-width: 768px) 100vw, 50vw" loading="eager" fetchPriority="high" />
      <p>{item.summary}</p>
      <p>{item.sold ? 'Sold' : \`€\${item.price}\`}</p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(item) }} />
    </main>
  );
}`,
        notes: [
          '`getInstrument` has `"use cache"` in its first line. Metadata and page both call it, and share one answer.',
          'For an unknown slug the metadata is empty, and the page calls `notFound()`. Next.js adds the `noindex`.',
          '`{ ...openGraph, ... }` brings back what the shallow merge would throw away. The picture comes from the file `opengraph-image.tsx` in the same folder, without being named here.',
          '`sizes` and the CSS must say the same thing. The class `photo` makes the picture full width up to 768 pixels and half as wide above that.'
        ] },
      { label: 'three files: structured data, robots.txt and the sitemap', lang: 'ts', code: `// lib/json-ld.ts: structured data for one instrument, safe inside a script element
import type { Instrument } from './instruments';
import { site } from './site';

export function jsonLd(item: Instrument): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.name,
    description: item.summary,
    image: site + item.photo,
    offers: {
      '@type': 'Offer',
      price: item.price,
      priceCurrency: 'EUR',
      availability: 'https://schema.org/' + (item.sold ? 'SoldOut' : 'InStock'),
      itemCondition: 'https://schema.org/UsedCondition'
    }
  };
  return JSON.stringify(data).replace(/</g, '\\\\u003c');
}

// app/robots.ts: what crawlers may fetch
import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: site + '/sitemap.xml'
  };
}

// app/sitemap.ts: the pages that should be found
import type { MetadataRoute } from 'next';
import { getInstruments } from '@/lib/instruments';
import { site } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const list = await getInstruments();
  return [
    { url: site },
    { url: site + '/repairs' },
    ...list.map(item => ({ url: \`\${site}/instruments/\${item.slug}\`, lastModified: item.changed }))
  ];
}`,
        notes: [
          'Three files, shown one after the other. Next.js knows the names of the last two.',
          'In `jsonLd`, the `replace` is the protection. In the source there are two backslashes, and in the HTML there is `\\u003c`.',
          '`robots.ts` does not list secret folders, because everybody can read this file.',
          'The sitemap uses the date from the stock service, not the time of the build.'
        ] },
      { label: 'check-seo.mjs: read the pages as a machine does', lang: 'js', code: `// check-seo.mjs: node check-seo.mjs http://localhost:3000
const base = process.argv[2], site = 'https://bellows.example';
const problems = [], titles = new Map();
const one = (html, re) => html.match(re)?.[1];

const xml = await (await fetch(base + '/sitemap.xml')).text();
const urls = [...xml.matchAll(/<loc>([^<]*)<\\/loc>/g)].map(m => m[1]);
if (!urls.length) problems.push('the sitemap is empty');

for (const url of urls) {
  const say = text => problems.push(\`\${url}: \${text}\`);
  const res = await fetch(url.replace(site, base), { redirect: 'manual' });
  const head = (await res.text()).split('</head>')[0];
  if (res.status !== 200) { say('status ' + res.status); continue; }

  const title = one(head, /<title>([^<]*)/);
  if (!title) say('no title in the head');
  else if (titles.has(title)) say('same title as ' + titles.get(title));
  titles.set(title, url);

  const canonical = one(head, /<link rel="canonical" href="([^"]*)"/);
  if (canonical !== url) say('canonical is ' + canonical);
  if (/<meta name="robots" content="[^"]*noindex/.test(head)) say('noindex, but in the sitemap');
  const image = one(head, /<meta property="og:image" content="([^"]*)"/);
  if (image && !image.startsWith(site)) say('og:image is ' + image);
}

const wrong = await fetch(base + '/instruments/no-such-' + Date.now());
if (wrong.status !== 404 && !/<meta name="robots" content="noindex/.test(await wrong.text())) problems.push('an unknown instrument looks like a real page');

console.log(problems.length ? problems.join('\\n') : \`\${urls.length} addresses checked, no problem\`);
process.exitCode = problems.length ? 1 : 0;

/* without metadataBase, with canonical: '/' in the layout,
   and a repairs page without title and canonical:
https://bellows.example: canonical is /
https://bellows.example/repairs: same title as https://bellows.example
https://bellows.example/repairs: canonical is /
https://bellows.example/instruments/marlena-96: canonical is /instruments/marlena-96
https://bellows.example/instruments/marlena-96: og:image is http://localhost:3000/...
(and the same two lines for the other two instruments)

after the repair:
5 addresses checked, no problem */`,
        notes: [
          'Run `npm run build` and `npm start`, then this script. It needs no packages, and it ends with code 1 if something is wrong, so a pipeline stops.',
          'It cuts the HTML at `</head>`. A title that arrives later in the body counts as missing.',
          'The sitemap contains public addresses. The script replaces the beginning, so that it asks the local server.',
          'By hand, use `curl -s http://localhost:3000/repairs`. Add `-A Twitterbot/1.0` to see what a preview program gets.'
        ] }
    ],
    demos: [
      {
        title: 'What is left after the merge?',
        intro: 'The layout is the one from the walkthrough. Choose what the page for Marlena 96 writes, and read the tags that come out.',
        markup: `<div class="demo-controls"><label>Title of the page <select class="sm-title"><option value="string">'Marlena 96'</option><option value="absolute">{ absolute: 'Marlena 96' }</option><option value="none">not set</option></select></label><label>openGraph of the page <select class="sm-og"><option value="none">not set</option><option value="title">{ title: 'Marlena, 1962' }</option><option value="spread">{ ...openGraph, title: 'Marlena, 1962' }</option></select></label><label class="sm-check"><input type="checkbox" class="sm-base" checked> metadataBase in the layout</label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Tag</th><th scope="col">Content</th></tr></thead><tbody class="sm-rows"></tbody></table></div><p class="demo-readout sm-read" aria-live="polite"></p>`,
        css: '.demo-controls .sm-check{flex-direction:row;align-items:center}.sm-rows td{font-family:ui-monospace,monospace;overflow-wrap:anywhere}.sm-rows .is-gone{color:#f87171;font-weight:700}:root[data-theme="light"] .sm-rows .is-gone{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), shared = { site_name: 'Bellows Yard', type: 'website', locale: 'en_GB' };
          function draw() {
            const t = $('.sm-title').value, o = $('.sm-og').value, base = $('.sm-base').checked;
            const title = t === 'string' ? 'Marlena 96 | Bellows Yard' : t === 'absolute' ? 'Marlena 96' : 'Bellows Yard, accordion workshop';
            const og = o === 'none' ? shared : o === 'title' ? {} : shared, path = '/instruments/marlena-96';
            const rows = [['title', title], ['canonical', (base ? 'https:' + '//bellows.example' : '') + path, !base], ['og:title', o === 'none' ? title : 'Marlena, 1962'], ...['site_name', 'type', 'locale'].map(k => ['og:' + k, og[k] || 'missing', !og[k]])];
            G.put($('.sm-rows'), rows.map(([k, v, bad]) => G.el('tr', {}, G.el('th', { scope: 'row' }, k), G.el('td', { class: bad ? 'is-gone' : null }, v))));
            const say = [];
            if (o === 'title') say.push('The page has replaced the whole openGraph object. Three tags of the layout are missing.');
            if (!base) say.push('The canonical address has stayed relative.');
            if (t === 'none') say.push('The page shows the default title, like every other page that forgets its own.');
            G.put($('.sm-read'), say.length ? say.join(' ') : 'Complete.');
          }
          root.querySelectorAll('select, input').forEach(x => x.addEventListener('change', draw)); draw();
        },
        read: 'Choose the `openGraph` with only a title, and three tags are lost. Spread the shared object, and they are back. The demo repeats the rules in plain JavaScript. Its 18 combinations were compared with the HTML of a real build.'
      },
      {
        title: 'Can this page appear in the results?',
        intro: 'An old offer should not be listed. Set the rules, and see what a crawler that follows the documentation of Google can know.',
        markup: `<div class="demo-controls"><label class="sm-check"><input type="checkbox" class="sr-dis" checked> Disallow in robots.txt</label><label class="sm-check"><input type="checkbox" class="sr-no" checked> noindex on the page</label><label class="sm-check"><input type="checkbox" class="sr-link" checked> Other sites link to it</label><label>Status <select class="sr-status"><option>200</option><option>404</option></select></label></div>
          <div class="demo-stage"><ol class="sr-log"></ol></div><p class="demo-readout sr-read" aria-live="polite"></p>`,
        css: '.demo-controls .sm-check{flex-direction:row;align-items:center}.sr-log{margin:0;padding-left:1.4em}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = s => $(s).checked;
          function draw() {
            const log = []; let end;
            if (on('.sr-dis')) {
              log.push('robots.txt says: do not fetch. The crawler does not ask for the page.', 'It learns neither the status nor whether there is a noindex.');
              log.push(on('.sr-link') ? 'Links on other sites tell it that the address exists.' : 'No link from another site points to the address.');
              end = on('.sr-link') ? 'It can appear: the address alone, without a description from the page.' : 'It will hardly be found. But the first link from outside can change this.';
            } else {
              log.push('robots.txt allows it. The crawler fetches the page.', 'The status is ' + $('.sr-status').value + '.');
              if ($('.sr-status').value === '404') end = 'It does not appear. Addresses with 4xx are not indexed.';
              else if (on('.sr-no')) { log.push('It reads noindex.'); end = 'It does not appear. This is the right way to remove a page that must stay online.'; }
              else { log.push('It finds no rule against listing.'); end = 'It can appear, with title and text. There is no guarantee that it does.'; }
            }
            G.put($('.sr-log'), log.map(x => G.el('li', {}, x))); G.put($('.sr-read'), end);
          }
          root.querySelectorAll('select, input').forEach(x => x.addEventListener('change', draw)); draw();
        },
        read: 'At the start both locks are set, and the address can still appear. Remove the `Disallow`, and the `noindex` begins to work. The demo follows the rules that Google documents.'
      }
    ],
    mistakes: [
      { wrong: 'I set `openGraph.title` in the page, and the rest comes from the layout.', right: 'The merge is shallow. The page replaces the whole object. Spread a shared object into it.' },
      { wrong: 'The page is blocked in `robots.txt`, so it cannot be found.', right: '`Disallow` forbids fetching, not listing. Allow the fetch and set `noindex`, or use a login.' },
      { wrong: 'I put the canonical link into the root layout, so every page has one.', right: 'Then every page without its own names the home page. Write it in each page.' },
      { wrong: 'The preview works on my computer, so `og:image` is right.', right: 'Without `metadataBase` it points to `localhost`. Read the HTML of the build.' },
      { wrong: '`notFound()` always sends status 404.', right: 'Not if the response has already begun. Then it is 200 with `noindex`, which is enough for search but not for every tool.' },
      { wrong: 'It is only JSON, so `JSON.stringify` is safe in a `<script>`.', right: 'A `</script>` inside a text ends the element. Replace `<` with `\\u003c`.' },
      { wrong: 'All tags are there, so the SEO is finished.', right: 'The next change can break them. Check them in the pipeline, and look at Search Console after the release.' }
    ],
    say: [
      'The head has three readers: search engines, preview programs, and the browser. In the App Router, a layout exports the shared metadata with a title template and metadataBase, and dynamic pages use generateMetadata with the same cached function as the page, so the data is fetched once.',
      'The merge is shallow. If a page sets openGraph, it replaces the whole object, so I spread a shared one. I set the canonical in each page and never in the layout. Request-time metadata is streamed to browsers and Googlebot, while simple preview programs wait for a complete head.',
      'For the index, I separate fetching from listing. Disallow only stops the fetch, and then a noindex is never seen. Unknown addresses call notFound. If the response has already begun, the status is 200 with a noindex, and if I need a real 404, I check in the proxy.',
      'For assets, next/image needs honest sizes and eager loading for one main picture, next/font hosts the files, and next/script only moves the work. I prove it with a script that walks through the sitemap of a production build and checks status, title, canonical and picture.'
    ],
    follow: [
      ['Does Google run JavaScript, and is a client-rendered page good enough?', 'Google renders pages with status 200 in a headless Chromium, perhaps later than the first fetch. So it can work. But Google itself calls server rendering a great idea, because it is faster and because not all bots run JavaScript. And a preview in a chat would stay empty.'],
      ['An instrument is sold. Do you delete its page?', 'Not at once, because others link to it. I mark it as sold, on the screen and in the structured data. If it has to go and there is a true successor, I redirect with 308. If there is none, 404 or 410 is honest.'],
      ['When do you use `X-Robots-Tag` rather than the metadata?', 'For everything that has no head, such as PDFs and pictures, and for rules that apply to a whole area, such as a test environment. In Next.js, `headers()` in the configuration does this. The rule comes before the first byte of HTML and does not depend on streaming.'],
      ['Why not simply switch AVIF on?', 'In our test a file had 19 KB instead of 24. But each one takes longer to create, and with several formats the server stores several versions of each photo. For few photos and many visitors that is a good trade. With thousands of rarely seen photos, I would measure first.'],
      ['How do you handle several languages?', 'Each language has its own address. Each page lists all versions with `alternates.languages`, itself included. Its canonical link points to **itself**, and not to the English page. Otherwise the translations would say that they do not want to be listed.']
    ],
    quiz: [
      ['The layout sets `robots: { index: true, follow: true }`. A page sets `robots: { index: false }`. Is `follow: true` still there?', 'No. `robots` is an object, and the page replaces it as a whole. The result is only `noindex`.'],
      ['Two instruments have the same title in the search results: the name of the workshop. What do you check first?', 'Whether the page sets a title at all. Otherwise the default of the layout appears everywhere.'],
      ['In Chrome you see the right title in the tab, and a chat app shows none. The program is not on the list of Next.js. What happened?', 'The metadata was streamed into the body. Let the page be prerendered, or add the program to `htmlLimitedBots` together with the default list.'],
      ['You set `noindex` and `Disallow` for the same page, "to be safe". Is it safer?', 'No, it is weaker. The crawler may not fetch the page, so it never reads the `noindex`.'],
      ['`<Image width={300} height={200}>` without `sizes`. How many entries does `srcset` have?', 'Two: `1x` and `2x`. That is right for a fixed width.'],
      ['The sitemap says that all pages changed today, every day. What is the harm?', 'Google uses the date only if it is reliably true. You lose a useful hint.'],
      ['A tag manager was moved from `afterInteractive` to `lazyOnload`. Is it cheaper now?', 'No, only later. The browser does the same work, but after the start of the page.']
    ],
    takeaways: [
      'Read the HTML of a production build, because the screen does not show mistakes in the head.',
      'Metadata is merged shallowly: a nested object of the page replaces the one of the layout.',
      'Set `metadataBase` in the root layout and the canonical address in each page.',
      'Browsers and Googlebot get streamed metadata. Simple preview programs wait for a complete head.',
      '`Disallow` stops fetching, and `noindex` stops listing. Together they defeat each other.',
      'An unknown address needs a 404, or at least a `noindex`.',
      'Escape `<` in JSON-LD, and describe only what visitors can see.',
      'Canonical links and sitemaps are hints, and nothing guarantees a place in the results.'
    ],
    related: ['lcp-38s-nextjs-pdp', 'cls-regression-nextjs-catalog', 'tame-third-party-scripts', 'nextjs-from-zero', 'xss'],
    staff: [
      'Walk through the sitemap in the pipeline and check status, title, canonical and picture of each page.',
      'Keep the public address in one file, and remember that prerendered pages contain the value of the build.',
      'Protect test environments with a login, and fail the test if `noindex` reaches a page of the sitemap.',
      'Promise pages that can be found and understood, and never a ranking.'
    ],
    sources: [
      ['Next.js Docs: generateMetadata, merging and streaming', 'https://nextjs.org/docs/app/api-reference/functions/generate-metadata'],
      ['Next.js Docs: loading.js, status codes', 'https://nextjs.org/docs/app/api-reference/file-conventions/loading'],
      ['Next.js Docs: Image component', 'https://nextjs.org/docs/app/api-reference/components/image'],
      ['Next.js Docs: Font module', 'https://nextjs.org/docs/app/api-reference/components/font'],
      ['Next.js Docs: JSON-LD', 'https://nextjs.org/docs/app/guides/json-ld'],
      ['Google Search Central: Block indexing with noindex', 'https://developers.google.com/search/docs/crawling-indexing/block-indexing'],
      ['Google Search Central: Specify a canonical URL', 'https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls'],
      ['Google Search Central: Understanding page experience', 'https://developers.google.com/search/docs/appearance/page-experience'],
      ['Google Search Central: SEO starter guide', 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide']
    ],
    portal: {
      good: [
        'Metadata from layout to page is merged shallowly, so spread a shared `openGraph` object. `metadataBase` completes addresses, and the canonical belongs in each page.',
        '`Disallow` stops fetching, `noindex` stops listing. Check status, title, canonical and picture of every page in the sitemap against a production build.'
      ],
      code: { lang: 'tsx', tags: ['nextjs', 'seo', 'metadata'], src: "export async function generateMetadata({ params }: Props): Promise<Metadata> {\n  const item = await getInstrument((await params).slug);\n  if (!item) return {};\n  const url = `/instruments/${item.slug}`;\n  return {\n    title: item.name,\n    description: item.summary,\n    alternates: { canonical: url },\n    openGraph: { ...openGraph, title: item.name, description: item.summary, url }\n  };\n}" }
    }
  });
})();
