(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Bars on a scale of 0 to 5 seconds, 105 units per second, starting at x = 140.
  const X = ms => 140 + ms * 0.105;
  const bar = (y, a, b, c, t = '') => `<rect class="${c}" x="${X(a)}" y="${y}" width="${Math.max((b - a) * 0.105, 3)}" height="20" rx="3"/>${t ? T(X(a) + (b - a) * 0.0525, y + 15, t, R + ' d-mid') : ''}`;
  // Stepper frame: the four pieces of the time until the main picture, and when the order button works.
  const fr = (name, ttfb, delay, load, render, buy, line, k = 'd-dim') => { const a = ttfb, b = a + delay, c = b + load, e = c + render; return `${T(14, 45, name, 'd-bold d-small')}${bar(60, 0, a, 'f-grey')}${bar(60, a, b, 'f-red')}${bar(60, b, c, 'f-blue')}${bar(60, c, e, 'f-yellow')}${T(X(e) + 8, 75, `${(e / 1000).toFixed(1)} s`, 'd-bold d-small')}${T(14, 75, 'picture', R)}${T(14, 107, 'button works', R)}${L(`M${X(buy)} 90 V112`)}${T(X(buy) + 6, 107, `${(buy / 1000).toFixed(1)} s`, R)}${T(360, 142, line, k + ' d-small d-mid')}`; };

  registerGuide('mfe-cut-lcp-pdp', {
    schema: 2,
    id: 'mfe-cut-lcp-pdp', track: 'design', order: 31, level: 'Hard',
    title: 'Cut LCP on a PDP composed of four federated remotes',
    concepts: ['microfrontends', 'performance', 'cwv', 'architecture'],
    verified: '2026-12-25',
    goal: 'Thaddeus sells telescopes. The page for the Nightjar 90 consists of four parts by four teams, and on a phone it took five seconds until the picture of the telescope was there. Each team had made its own part quick and was proud of it. By the end of this guide you will be able to find out in which of four pieces the time gets lost, bring five seconds down to a little over one in the right order, and prevent it from slowly growing back.',
    question: ['A product page is put together from four parts that are loaded at run time: header, gallery, order box, reviews. The largest picture is only there after about five seconds. How do you proceed, and how do you make sure that it stays quick?'],
    ask: [
      'What are the **four pieces** of the time until the largest picture?',
      'Why is a page made of remotes slow in a way that no single team **sees**?',
      'Which change comes **first**, and which is hardly worth it?',
      'What do you **pay** for making the picture more important?'
    ],
    plain: 'A shop page takes too long until the main picture appears. How do you find out why, what do you change first, and how do you keep it that way when several teams work on the page?',
    expects: [
      'That you **measure and split** first, before you change something.',
      'That you find the **chain** of files, each of which only names the next.',
      'That the main picture stands in the **first piece** of HTML.',
      'That you know what your change makes **slower**.',
      'That a program and real visitors keep watch **afterwards**.'
    ],
    words: [
      ['LCP', 'Largest Contentful Paint: when the largest thing in the visible area is there. Good is up to 2.5 seconds, for three out of four visits.'],
      ['TTFB', 'Time to first byte: until the first byte of the page arrives.'],
      ['Load delay', 'The time in which the picture could already have been loaded, but the browser does not know about it yet.'],
      ['Load time', 'From the request for the picture to its last byte.'],
      ['Render delay', 'The picture is there, but something prevents it from being shown.'],
      ['Preload scanner', 'Part of the browser that looks through the HTML for files in advance.'],
      ['`fetchpriority`', 'A note on a picture: load this before (or after) the others.'],
      ['Main thread', 'The one line in which scripts run and the page is drawn.'],
      ['Round trip', 'The time for a question to the server and back. With a phone easily 150 ms.'],
      ['Budget', 'An agreed upper limit, here for kilobytes per part.'],
      ['PDP', 'Product detail page.']
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what is measured and what is good'], ['mfe-ssr-versions-hydration-cache', 'pages from the server with a plan'], ['mfe-remote-entry-contracts', 'how a remote is loaded']],
    analogy: {
      title: 'six phone calls for one picture',
      paras: [
        'You would like to see a photo of a telescope. You ring the shop. They say: "Ask the office." The office says: "Ask the warehouse." The warehouse gives you the number of the photographer. The photographer says: "Which telescope? Ask the shop for the number." In the end, somebody puts the photo in the post. Each of them answered **quickly**. All the same, it took all afternoon.',
        'If one now buys a faster van for the post, it helps a little. What really helps is that the shop puts the photo into the first envelope. No single person in this chain could have noticed, since each of them only saw their own phone call.'
      ]
    },
    figures: [
      {
        id: 'chain', viewBox: '0 0 720 226', title: 'The chain, as it was found',
        desc: 'On a time scale of 5 seconds: HTML until 1.05, shell script until about 1.9, plan 2.0, gallery start file 2.2, gallery 2.9, product data 3.3, picture 3.5 to 5.0. Each begins when the one before has finished.',
        caption: 'No bar is terribly long. But each only learns from the one before that it is **needed**. The picture begins after 3.5 seconds.',
        svg: `${[['HTML', 0, 1050, 'f-grey'], ['shell.js', 1050, 2020, 'f-yellow'], ['plan', 2020, 2180, 'f-red'], ['gallery entry', 2180, 2370, 'f-red'], ['gallery', 2370, 3140, 'f-yellow'], ['product data', 3140, 3459, 'f-red'], ['picture', 3459, 5010, 'f-blue']].map(([n, a, b, c], i) => `${T(130, 27 + i * 25, n, R + ' d-end')}${bar(12 + i * 25, a, b, c)}`).join('')}${L('M140 192 H700')}${[0, 1, 2, 3, 4, 5].map(s => T(X(s * 1000), 210, `${s} s`, S + ' d-mid')).join('')}`
      },
      {
        id: 'pieces', viewBox: '0 0 720 190', title: 'The four pieces',
        desc: 'The time is divided into: first byte 1.0 seconds, load delay 2.5 seconds, load time 1.55 seconds, render delay 0. Below, as a comparison, how it should be distributed: about 40 percent, under 10, about 40, under 10.',
        caption: 'Half of the time went into **waiting to find out** that there is a picture. No smaller picture and no faster script would have helped there.',
        svg: `${T(14, 26, 'calculated: 5.0 s', 'd-bold d-small')}${bar(36, 0, 1000, 'f-grey', 'first byte')}${bar(36, 1000, 3459, 'f-red', 'load delay 2.5 s')}${bar(36, 3459, 5010, 'f-blue', 'load time 1.6 s')}${T(14, 106, 'how it should be, roughly', 'd-bold d-small')}${bar(116, 0, 1900, 'f-grey', 'about 40 %')}${bar(116, 1900, 2350, 'f-red')}${bar(116, 2350, 4250, 'f-blue', 'about 40 %')}${bar(116, 4250, 4700, 'f-yellow')}${T(X(2125), 158, 'delay under 10 %', S + ' d-mid')}${T(X(4475), 158, 'render under 10 %', S + ' d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 224', title: 'In the right order',
        desc: 'Bars: as found 5.0 seconds, picture in the HTML 3.8, and marked as important 2.6, smaller 2.0, same host 1.6, reviews later 1.6, page from the store 1.3. For comparison: only a smaller picture 4.4, only half the script time 5.0.',
        caption: 'Calculated for a phone with a slow connection. The last two lines show what comes out if one starts with what one **likes doing**.',
        svg: `${[['as found', 5010, 'f-red'], ['picture in the HTML', 3791, 'f-yellow'], ['+ important', 2602, 'f-yellow'], ['+ AVIF, right size', 2001, 'f-green'], ['+ same host', 1627, 'f-green'], ['+ page from the store', 1257, 'f-green']].map(([n, t, c], i) => `${T(168, 25 + i * 25, n, R + ' d-end')}<rect class="${c}" x="180" y="${10 + i * 25}" width="${t * 0.09}" height="20" rx="3"/>${T(188 + t * 0.09, 25 + i * 25, `${(t / 1000).toFixed(1)} s`, 'd-bold d-small')}`).join('')}${L('M14 168 H706')}${[['only a smaller picture', 4409], ['only half the script', 4960]].map(([n, t], i) => `${T(168, 190 + i * 25, n, R + ' d-end')}<rect class="f-grey" x="180" y="${175 + i * 25}" width="${t * 0.09}" height="20" rx="3"/>${T(188 + t * 0.09, 190 + i * 25, `${(t / 1000).toFixed(1)} s`, 'd-bold d-small')}`).join('')}`
      },
      {
        id: 'first', viewBox: '0 0 720 200', title: 'In the first piece of HTML, or later',
        desc: 'Left: the picture stands directly in the page, React writes a preload into the head after 0 milliseconds. Middle: the picture is inside of a Suspense that waits for data, it comes 121 milliseconds later and is hidden until a script shows it. Right: 14 small pictures that are not lazy, all are preloaded and compete.',
        caption: 'Tried out with React 19.3. It helps by itself, if you let it, and it also helps the **wrong** pictures.',
        svg: `${B(14, 14, 224, 172, 'f-green', ['directly in the page', 'd-bold d-small'], ['React adds a preload', R], ['in the head by itself', R], ['found at once', S])}${B(248, 14, 224, 172, 'f-red', ['inside of Suspense', 'd-bold d-small'], ['comes with the data', R], ['hidden, until a script', R], ['shows it', R])}${B(482, 14, 224, 172, 'f-yellow', ['14 small pictures', 'd-bold d-small'], ['all of them preloaded', R], ['they take from the big one', R], ['loading="lazy" helps', M])}`
      },
      {
        id: 'after', viewBox: '0 0 720 196', title: 'What loads now, and when',
        desc: 'New time scale. HTML from the store until 0.68. The picture from 0.68 to 1.18. CSS in between. The scripts for shell, gallery and order box after that. Reviews only when somebody scrolls there.',
        caption: 'The chain is gone. The page names all that is needed **by itself**, and what is not needed does not come at all.',
        svg: `${[['HTML', 0, 681, 'f-grey'], ['CSS', 681, 906, 'f-yellow'], ['picture', 681, 1181, 'f-blue'], ['shell, gallery, order', 1181, 2849, 'f-yellow']].map(([n, a, b, c], i) => `${T(130, 30 + i * 30, n, R + ' d-end')}${bar(15 + i * 30, a, b, c)}`).join('')}${T(130, 150, 'reviews', R + ' d-end')}${T(X(3000), 150, 'when somebody scrolls there', S)}${L('M140 162 H700')}${[0, 1, 2, 3, 4, 5].map(s => T(X(s * 1000), 180, `${s} s`, S + ' d-mid')).join('')}`
      }
    ],
    steppers: [{
      id: 'rescue', viewBox: '0 0 720 154', title: 'From 5.0 to 1.3 seconds',
      desc: 'Seven frames with the four pieces and the time at which the order button works. 1: as found 5.0, button 3.1. 2: picture in the HTML 3.8, button 3.1. 3: important 2.6, button 4.0. 4: AVIF 2.0, button 3.4. 5: same host 1.6, button 3.4. 6: reviews later 1.6, button 3.2. 7: page from the store 1.3, button 2.8.',
      svg: `<g class="step-frame" data-caption="Step 1: as found. Grey is the wait for the first byte, red the time in which the browser does not know about the picture, blue its download. The red piece is the longest.">${fr('as found', 1000, 2459, 1551, 0, 3069, 'half of it is not knowing', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 2: the picture is written directly into the HTML of the server. The red piece is gone. But now the picture shares the line with all the scripts, and so its download takes longer.">${fr('picture in the HTML', 1000, 51, 2740, 0, 3069, 'found at once, but in a traffic jam')}</g>
        <g class="step-frame" data-caption="Step 3: fetchpriority high. The picture goes first. Below 3 seconds, great! But look at the button: the scripts have to wait now, and it only works after 4 seconds. That is the price.">${fr('and important', 1000, 51, 1551, 0, 4020, 'the button pays for it: 1 second later', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: AVIF, and in the size that the phone really needs. 70 instead of 190 kilobytes. That helps both, since the line is free again sooner.">${fr('AVIF, right size', 1000, 51, 950, 0, 3419, 'good for the picture and for the button', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the pictures come from the same address as the page. So the browser does not have to open a second connection, which costs three round trips. A little yellow appears: now the CSS is the last thing one waits for.">${fr('same host', 1000, 51, 500, 76, 3419, 'one connection less', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the reviews are only loaded when somebody scrolls to them. The picture does not notice this at all. The button works earlier, and whoever does not scroll saves 126 kilobytes.">${fr('reviews later', 1000, 51, 500, 76, 3219, 'nothing for the picture, something for the button')}</g>
        <g class="step-frame" data-caption="Step 7: the finished page lies in the store of the CDN. The server no longer thinks for 400 milliseconds. Now everything moves forward.">${fr('page from the store', 630, 51, 500, 76, 2849, '1.3 instead of 5.0 seconds', 'd-good')}</g>`
    }],
    bigPicture: [
      'A page made of remotes has a particular weakness. Each part is loaded by its own small start file, and nobody has the whole in view. The shell learns from the plan where the gallery is. The gallery learns from its start file where its code is. The code asks for the product. And only the product knows what the picture is called. Six files, each of them small, each of them quick.',
      { figure: 'chain' },
      'Each round trip on a phone costs perhaps 150 milliseconds, however small the file is. So it is not the kilobytes that make such pages slow, but the **steps**. And this is why a team that only measures its own part never finds it.'
    ],
    stepsIntro: ['Marisol looks after the gallery, Thaddeus wants to sell telescopes. The times in this guide are **calculated**, with the small program that you see below: 150 ms per round trip, 200 KB per second, one main thread. It is much simpler than a browser, but it can be checked, and there are seven tests for it and for the other two programs. What React writes into the HTML was really tried out. For your own page, measure with a real browser and with real visitors.'],
    steps: [
      {
        title: 'split the time first',
        body: [
          { figure: 'pieces' },
          'The five seconds consist of four pieces: until the first byte, until the picture is **asked for**, until it has arrived, until it is visible. As a rule of thumb, web.dev gives about 40 per cent each for the first byte and for the download, and under 10 for each of the two pieces in between.',
          'On the telescope page, the second piece had 49 per cent. This decides everything that follows. Somebody had already suggested halving the scripts: that would have brought 0.05 seconds. A better picture alone: 0.6.',
          { figure: 'order' },
          'And look at which element it is. On some phones it is not the picture at all, but a long headline or a cookie notice.'
        ]
      },
      {
        title: 'the picture belongs in the first piece of HTML',
        body: [
          { figure: 'first' },
          'The server knows which telescope is being looked at. So it can write the `<img>` into the page itself. The preload scanner finds it before a single script has arrived. React 19 even adds a `<link rel="preload">` in the head without being asked.',
          'But only if the picture is in the **first** piece. In the test, the same picture inside of a `Suspense` came 121 milliseconds later, together with its data, and in a hidden box that a script has to make visible. So: no `Suspense` above the main picture. No picture as a CSS background, no picture that is only put in by a carousel.',
          'For us this means that the gallery has to be drawn on the server, or at least its first picture. If the gallery team cannot do that yet, the shell writes this one picture, and the gallery takes over later.'
        ]
      },
      {
        title: 'tell the browser what matters',
        body: [
          'From the browser\'s point of view, a picture is less important than a script at first. That is why step 2 only brought a little over a second: the picture was found, but was waiting in line. `fetchpriority="high"` changes that.',
          { stepper: 'rescue' },
          'Look at the button in step 3. If one thing goes first, another goes later. Whoever only watches LCP celebrates here, and the people who want to order have to wait a second longer. So always keep an eye on **both** numbers.',
          'And it only works for **one** picture. If everything is important, nothing is. In the test, React also preloaded 14 small gallery pictures, because they were not `lazy`. They then compete with the big one. So: `loading="lazy"` for all others, never for the first.'
        ]
      },
      {
        title: 'the right size, by the shortest way',
        body: [
          '190 KB for a screen that is 400 points wide. With `srcset` and a correct `sizes`, the phone chooses the right file, and with AVIF or WebP it becomes smaller again. Here: 70 KB. A wrong `sizes` is worse than none, since the browser believes it.',
          'The second half of this step is less well known: **where** does the picture come from? A new address means looking up the name, opening a connection, agreeing on encryption. That is about three round trips before the first byte. If the CDN also delivers the pictures under the address of the page (`/img/...`), this disappears. If that is not possible, `<link rel="preconnect">` helps, for one or two addresses at most.'
        ]
      },
      {
        title: 'break up the chain for the rest, too',
        body: [
          'The scripts also stand in a chain. The plan is already in the page, if you do it as in the guide on server rendering. So the page can name the files of the gallery and the order box itself, with `<link rel="modulepreload">`. Then they are loaded side by side and not one after the other.',
          'And what is not visible comes later. The reviews are far down. They are drawn on the server or get an empty place of the right height, and their code is only loaded when somebody comes close (`IntersectionObserver` with some distance). That did not help the picture in the calculation. It helped the button by 0.2 seconds, and it saved data for all those who never scroll there.'
        ]
      },
      {
        title: 'shorten the first byte last',
        body: [
          { figure: 'after' },
          'The first byte is part of every number, and yet it comes last here, because it is often the most work: a page store, labels, a CDN. If your first byte takes two seconds, it comes first, of course. The split decides, not this list.',
          'What is personal is fetched afterwards. Then the page is the same for all and can be kept. If the server has to think all the same, it can send an answer in advance with status `103 Early Hints`: "you are going to need this picture". Whether your CDN and your browsers support this has to be tested. It is not in the calculation.'
        ]
      },
      {
        title: 'make sure that it stays that way',
        body: [
          'Three guards. The first is a check in the pipeline: is there exactly one main picture in the first piece of HTML, is it important, not lazy, does it have a size, and does no other one compete? It takes milliseconds and finds the most common step backwards: somebody has put a `Suspense` around the gallery.',
          'The second is a budget for each part, in kilobytes at the start: gallery 45, order box 40, header 25, reviews **zero**. Whoever needs more has to talk to the owner of the page, and not to the build tool.',
          'The third is real visitors. The browser tells us the largest element. We send the four pieces, and to which part it belonged, in which version. So the message is no longer "the page has become slower", but "since gallery v12, the load delay is 600 ms longer on phones". This goes to **one** team.',
          { table: { title: 'Which piece is too long, and what helps', head: ['Piece', 'Typical cause', 'What helps'], rows: [
            ['First byte', 'Server thinks, redirects', 'Keep pages, fewer redirects'],
            ['Load delay', 'Picture only known through scripts', '`<img>` in the first HTML'],
            ['Load time', 'Too large, in a queue, foreign host', 'Size, `fetchpriority`, same host'],
            ['Render delay', 'CSS, script is running, hidden box', 'Less in the head, no `Suspense` above it']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, do not begin with a list of tricks. Begin with: "I would split the time into four pieces and look at which is the longest." Then draw the chain with its six steps. This shows that you have understood why **this** page is slow, and not just pages in general. After that, each trick has its place.',
      'And say when it is enough. 2.5 seconds for three out of four visits is the usual mark. From 1.6 to 1.3 seconds may be a week of work, and the button that only works after 2.8 seconds is by now the greater nuisance. Then the next question is: does this page need four remotes at all?'
    ],
    staffIntro: 'A staff-level answer adds four things: who the page belongs to, how one proves that it was worth it, why numbers from the lab and from the field differ, and what third parties do.',
    staffPoints: [
      { title: 'Four parts, but one owner for the whole', body: [
        'The chain belonged to nobody. Each team had good numbers, and the page was slow. So somebody has to own the **page**: the first piece of HTML, the order in which things are loaded, the budgets. This person may say "no, not in the first piece". Without this role, everything from this guide comes back within half a year.',
        { callout: { kind: 'staff', paras: ['Give the budget with a give and take: a team may ask for 10 KB more if it says who gives up 10. That sounds strict. In practice it leads to somebody finding a library that nobody needs any more.'] } }
      ] },
      { title: 'Was it worth it?', body: [
        'Do not claim that each 100 milliseconds bring one per cent more sales, because you have read that somewhere. Release the quick page for half of the visitors, for two weeks, and compare orders. Perhaps it is a lot, perhaps nothing. If it is nothing, that is a valuable result too: then your time is better spent on the button.'
      ] },
      { title: 'Lab and field do not agree', body: [
        'In the lab, one phone and one connection, always the same. Good for finding out **why**. In the field, everything: old phones, trains, pages from the store, pages opened in the background. Good for knowing **whether**. If the field is slower, look at which visitors make up the slowest quarter. Often they have something in common, such as a country without a CDN server or a link with three redirects from an advertisement.'
      ] },
      { title: 'Scripts from outside', body: [
        'The tag manager is a fifth part, without a team and without a budget. It loads what somebody in marketing clicked together on a Friday. Give it a budget as well, load it after the main picture, and once a quarter have somebody say what each entry is still good for. What nobody can explain is switched off. That is usually the cheapest second of the year.'
      ] }
    ],
    walks: [
      { label: 'the page on the server', lang: 'jsx',
        code: `export function ProductPage({ product, plan }) {
  return (
    <main>
      <Header />

      {/* the first piece: no Suspense above the main picture */}
      <div data-part="gallery">
        <img data-hero alt={product.name} width="800" height="600"
          src={\`/img/\${product.id}-800.avif\`}
          srcSet={\`/img/\${product.id}-400.avif 400w, /img/\${product.id}-800.avif 800w\`}
          sizes="(width < 700px) 100vw, 50vw"
          fetchPriority="high" />
        {product.more.map(p => <img key={p.id} src={p.small} alt="" loading="lazy" width="80" height="60" />)}
      </div>

      <OrderForm product={product} />          {/* plain HTML form, works at once */}
      {[plan.gallery, plan.order].map(p => <link key={p.client} rel="modulepreload" href={p.client} />)}

      <section data-part="reviews" style={{ minHeight: 480 }}>
        <Suspense fallback={null}><Reviews id={product.id} /></Suspense>
      </section>
    </main>
  );
}`,
        notes: [
          'The form is a real `<form>`. So one can order even if the scripts take three seconds. That takes away part of the price from step 3.',
          'React moves `<link rel="modulepreload">` into the head by itself.',
          'The page as a whole was not run. The behaviour of the pictures was tested with the same attributes.'
        ] },
      { label: 'heroCheck.js: in the pipeline', lang: 'js',
        code: `// In the pipeline: is the main picture in the very first piece of HTML, and is it important?
import { JSDOM } from 'jsdom';

export function heroProblems(firstPiece, { thumbsAllowed = 0 } = {}) {
  const { document } = new JSDOM(firstPiece).window, bad = [];
  const heroes = document.querySelectorAll('img[data-hero]');
  if (heroes.length !== 1) return [\`\${heroes.length} main pictures in the first piece of HTML\`];

  const [hero] = heroes;
  if (hero.closest('[hidden], template')) bad.push('it waits for a script to become visible');
  if (hero.loading === 'lazy' || hero.getAttribute('loading') === 'lazy') bad.push('it is lazy');
  if (hero.getAttribute('fetchpriority') !== 'high') bad.push('it is not marked as important');
  if (!hero.getAttribute('width') || !hero.getAttribute('height')) bad.push('it has no size');
  if (hero.srcset && !hero.sizes) bad.push('srcset without sizes');

  const others = [...document.querySelectorAll('link[rel=preload][as=image]')]
    .filter(l => (l.getAttribute('imagesrcset') || l.getAttribute('href')) !==
      (hero.getAttribute('srcset') || hero.getAttribute('src')));
  if (others.length > thumbsAllowed) bad.push(\`\${others.length} other pictures are loaded in advance\`);
  return bad;
}`,
        notes: [
          '`firstPiece` is the first piece that the server sends, not the whole answer. This is how the check finds a `Suspense` around the picture.',
          'In the test it was given real output from React, seven cases, good and bad ones.'
        ] },
      { label: 'field.js: from real visitors', lang: 'js',
        code: `// In the page of real visitors: how long, which part, and where did the time go?
export function explain(entry, nav, resources, plan) {
  const start = nav.activationStart ?? 0, at = t => Math.max(0, t - start);
  const file = resources.find(r => r.name === entry.url);
  const ttfb = at(nav.responseStart);
  const asked = Math.max(ttfb, file ? at(file.requestStart || file.startTime) : 0);
  const loaded = Math.max(asked, file ? at(file.responseEnd) : 0);
  const shown = Math.max(loaded, at(entry.startTime));
  const part = entry.element?.closest('[data-part]')?.dataset.part ?? 'page';
  return {
    part, version: plan[part]?.version,
    ttfb, delay: asked - ttfb, load: loaded - asked, render: shown - loaded, total: shown,
  };
}

export function watchLcp(send, plan) {
  let last;
  const watch = new PerformanceObserver(list => { last = list.getEntries().at(-1); });
  watch.observe({ type: 'largest-contentful-paint', buffered: true });
  addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || !last) return;
    send(explain(last, performance.getEntriesByType('navigation')[0],
      performance.getEntriesByType('resource'), plan));
    last = null;                                         // once per page
  });
}`,
        notes: [
          '`activationStart` counts if the page was prepared in the background. Otherwise a page that was there at once looks slow.',
          'If the picture comes from another host without `Timing-Allow-Origin`, `requestStart` is 0. Then `startTime` has to do.',
          'The library `web-vitals` does this and more, with its `attribution` build. What is special here is the part and its version.'
        ] },
      { label: 'waterfall.js: the calculation behind the numbers', lang: 'js',
        code: `// A rough browser: when is what found, loaded, run? Time in ms, sizes in KB.
export function timeline(files, { rtt = 150, kbPerSecond = 200, ownHost = 'own' } = {}) {
  const list = files.map(f => ({ host: ownHost, prio: 1, run: 0, wait: 0, left: f.kb, ...f }));
  const by = Object.fromEntries(list.map(f => [f.id, f])), connected = {};
  const known = f => f.done !== undefined && (!f.run || f.ran !== undefined);
  let thread = 0;                                      // the main thread is busy until then

  for (let t = 0; list.some(f => !known(f)) && t < 60_000; t++) {
    for (const f of list) {
      if (f.found === undefined && (!f.after || known(by[f.after]))) {
        f.found = t;
        connected[f.host] ??= t + 3 * rtt;             // DNS, TCP, TLS
        f.first = Math.max(t, connected[f.host]) + rtt + f.wait;        // first byte
      }
    }
    const open = list.filter(f => f.done === undefined && t >= f.first);
    const top = Math.max(...open.map(f => f.prio)), now = open.filter(f => f.prio === top);
    for (const f of now) {                             // the most important ones share the line
      f.left -= kbPerSecond / 1000 / now.length;
      if (f.left <= 0) {
        f.done = t + 1;
        if (f.run) { thread = Math.max(thread, f.done) + f.run; f.end = thread; }
      }
    }
    for (const f of list) if (f.end !== undefined && f.ran === undefined && t + 1 >= f.end) f.ran = f.end;
  }
  return by;
}

export function lcp(by, hero = 'hero', needs = ['css']) {
  const { found, first, done } = by[hero], ttfb = by.html.first;
  let paint = Math.max(done, ...needs.map(id => by[id]?.done ?? 0));
  for (const f of Object.values(by).filter(f => f.run).sort((a, b) => a.end - b.end)) {
    if (paint > f.end - f.run && paint < f.end) paint = f.end;          // a script is running
  }
  return { ttfb, delay: found - ttfb, load: done - found, render: paint - done, total: paint };
}`,
        notes: [
          'Each file names the one from which one learns about it (`after`). That is the whole trick: so one sees chains.',
          'What is missing: that small files start slowly, that browsers share the line less strictly, that phones differ in speed. So use it to compare, and not to predict.'
        ] },
      { label: 'what came out', lang: 'text',
        code: `150 ms round trip, 200 KB/s           picture   button works
as found                                5.0 s      3.1 s
  picture in the HTML                   3.8 s      3.1 s
  + fetchpriority high                  2.6 s      4.0 s
  + 70 instead of 190 KB                2.0 s      3.4 s
  + from the same host                  1.6 s      3.4 s
  + reviews later                       1.6 s      3.2 s
  + page from the store                 1.3 s      2.8 s

instead: only a smaller picture         4.4 s      3.1 s
instead: only half the script time      5.0 s      3.0 s

React 19.3, first piece of HTML
  <img>                      <link rel="preload" as="image"> in the head
  <img loading="lazy">       no preload
  inside of Suspense         121 ms later, in <div hidden>
  14 small ones, not lazy    all 14 preloaded as well`,
        notes: ['The Suspense waited for data for 120 milliseconds in this test. With you, it is as long as your slowest request.'] }
    ],
    demos: [
      {
        title: 'Rescue the page',
        intro: 'Switch improvements on and off. The calculation of the guide runs here in the page and draws what is loaded when.',
        markup: `<div class="demo-controls"><label><input type="checkbox" value="html"> picture in the HTML</label><label><input type="checkbox" value="prio"> fetchpriority high</label><label><input type="checkbox" value="small"> 70 instead of 190 KB</label><label><input type="checkbox" value="host"> same host</label><label><input type="checkbox" value="later"> reviews later</label><label><input type="checkbox" value="store"> page from the store</label><label><input type="checkbox" value="half"> half the script time</label></div>
          <div class="demo-stage"><svg class="wf-svg" viewBox="0 0 700 270" role="img" aria-labelledby="pdp-load-t pdp-load-d"><title id="pdp-load-t">What is loaded when</title><desc id="pdp-load-d">One bar per file on a scale of up to 5.5 seconds. The main picture is blue.</desc><g class="wf-g"></g></svg></div><p class="demo-readout wf-read" aria-live="polite"></p>`,
        css: '.wf-svg{width:100%;height:auto}.wf-svg text{font-size:12px;fill:var(--text,currentColor)}.wf-svg .wf-a{fill:#94a3b8}.wf-svg .wf-b{fill:#d97706}.wf-svg .wf-h{fill:#2563eb}.wf-svg line{stroke:#16a34a;stroke-width:2}',
        js(root, G) {
          const $ = s => root.querySelector(s), NS = 'http://www.w3.org/2000/svg', el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; return e; };
          function run(files) { const list = files.map(f => ({ host: 'own', prio: 3, run: 0, wait: 0, left: f.kb, ...f })), by = Object.fromEntries(list.map(f => [f.id, f])), conn = {}, known = f => f.done !== undefined && (!f.run || f.ran !== undefined); let thread = 0;
            for (let t = 0; list.some(f => !known(f)) && t < 20000; t++) { for (const f of list) if (f.found === undefined && (!f.after || known(by[f.after]))) { f.found = t; conn[f.host] ??= t + 450; f.first = Math.max(t, conn[f.host]) + 150 + f.wait; } const open = list.filter(f => f.done === undefined && t >= f.first), top = Math.max(...open.map(f => f.prio)), now = open.filter(f => f.prio === top); for (const f of now) { f.left -= 0.2 / now.length; if (f.left <= 0) { f.done = t + 1; if (f.run) { thread = Math.max(thread, f.done) + f.run; f.end = thread; } } } for (const f of list) if (f.end !== undefined && f.ran === undefined && t + 1 >= f.end) f.ran = f.end; } return by; }
          function show() { const on = v => root.querySelector(`input[value=${v}]`).checked, h = on('half') ? 0.5 : 1, files = [{ id: 'html', kb: 10, wait: on('store') ? 30 : 400, prio: 5 }, { id: 'css', kb: 15, after: 'html', prio: 4 }, { id: 'shell', kb: 95, run: 180, after: 'html' }, { id: 'plan', kb: 1, after: 'shell' }, { id: 'gallery entry', kb: 6, run: 10, after: 'plan' }, { id: 'order entry', kb: 6, run: 10, after: 'plan' }, ...(on('later') ? [] : [{ id: 'reviews entry', kb: 6, run: 10, after: 'plan' }]), { id: 'gallery', kb: 40, run: 60 * h, after: 'gallery entry' }, { id: 'order', kb: 35, run: 50 * h, after: 'order entry' }, ...(on('later') ? [] : [{ id: 'reviews', kb: 120, run: 150 * h, after: 'reviews entry' }]), { id: 'product', kb: 3, wait: 150, after: 'gallery' }, { id: 'picture', kb: on('small') ? 70 : 190, host: on('host') ? 'own' : 'img', prio: on('prio') ? 4.5 : 1, after: on('html') ? 'html' : 'product' }];
            const by = run(files), pic = by.picture; let paint = Math.max(pic.done, by.css.done); for (const f of Object.values(by).filter(f => f.run).sort((a, b) => a.end - b.end)) if (paint > f.end - f.run && paint < f.end) paint = f.end; const x = t => 110 + t * 0.105;
            $('.wf-g').replaceChildren(...files.flatMap((f, i) => [el('text', { x: 104, y: 16 + i * 21, 'text-anchor': 'end' }, f.id), el('rect', { x: x(by[f.id].found), y: 5 + i * 21, width: Math.max(2, (by[f.id].done - by[f.id].found) * 0.105), height: 14, rx: 2, class: f.id === 'picture' ? 'wf-h' : f.run ? 'wf-b' : 'wf-a' })]), el('line', { x1: x(paint), x2: x(paint), y1: 0, y2: 258 }), el('text', { x: x(paint) - 5, y: 268, 'text-anchor': 'end' }, `picture ${(paint / 1000).toFixed(1)} s`));
            const parts = [['first byte', by.html.first], ['load delay', pic.found - by.html.first], ['load time', pic.done - pic.found], ['render delay', paint - pic.done]], worst = parts.reduce((a, b) => b[1] > a[1] ? b : a); G.put($('.wf-read'), `Picture after ${(paint / 1000).toFixed(1)} s, the order button works after ${(by.order.ran / 1000).toFixed(1)} s. Longest piece: ${worst[0]}, ${(worst[1] / 1000).toFixed(1)} s.`); }
          for (const i of root.querySelectorAll('input')) i.addEventListener('change', show); show();
        },
        read: 'Always work on the longest piece. And try fetchpriority without having the picture in the HTML: why does it hardly help?'
      },
      {
        title: 'Four pieces, one diagnosis',
        intro: 'Set the times that your visitors report. Which piece stands out, and what would you do first?',
        markup: `<div class="demo-controls dg-c"><label>First byte <input type="range" class="dg-a" min="100" max="3000" step="100" value="600"></label><label>Load delay <input type="range" class="dg-b" min="0" max="3000" step="100" value="1900"></label><label>Load time <input type="range" class="dg-l" min="100" max="3000" step="100" value="700"></label><label>Render delay <input type="range" class="dg-r" min="0" max="3000" step="100" value="100"></label></div>
          <div class="demo-stage"><div class="dg-bar" role="img" aria-label="The four pieces as a bar"></div></div><p class="demo-readout dg-read" aria-live="polite"></p>`,
        css: '.dg-bar{display:flex;height:34px;border-radius:6px;overflow:hidden}.dg-bar i{display:block}.dg-c{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))}',
        js(root, G) {
          const $ = s => root.querySelector(s), P = [['.dg-a', 'first byte', 0.4, '#94a3b8', 'Keep finished pages, look for redirects.'], ['.dg-b', 'load delay', 0.1, '#dc2626', 'The picture has to stand in the first piece of HTML.'], ['.dg-l', 'load time', 0.4, '#2563eb', 'Right size, AVIF, fetchpriority, same host.'], ['.dg-r', 'render delay', 0.1, '#d97706', 'What is in the head? Is it hidden? Is a script running?']];
          function show() { const v = P.map(p => +$(p[0]).value), sum = v.reduce((a, b) => a + b), over = v.map((x, i) => x - P[i][2] * 2500), w = over.indexOf(Math.max(...over)); G.put($('.dg-bar'), v.map((x, i) => { const e = G.el('i', {}); e.style.width = `${x / sum * 100}%`; e.style.background = P[i][3]; return e; })); G.put($('.dg-read'), `${(sum / 1000).toFixed(1)} s in total. ${sum <= 2500 ? 'That is good. Look at something else.' : `Begin with the ${P[w][1]} (${v[w]} ms). ${P[w][4]}`}`); }
          for (const p of P) $(p[0]).addEventListener('input', show); show();
        },
        read: 'Compared with 2.5 seconds, divided roughly into 40, 10, 40 and 10 per cent. This is a rule of thumb and no law.'
      }
    ],
    mistakes: [
      { wrong: 'Beginning with `React.memo` and smaller scripts.', right: 'Split first. Here, half the script time would have brought 0.05 seconds.' },
      { wrong: 'Loading the main picture with `loading="lazy"`, like all the others.', right: 'It has to be asked for at once. All others may be lazy.' },
      { wrong: 'A `Suspense` around the gallery.', right: 'Then the picture is not in the first piece, and hidden until a script runs.' },
      { wrong: '`fetchpriority="high"` for everything that is visible.', right: 'If everything is important, nothing is. One picture.' },
      { wrong: 'Only looking at LCP.', right: 'In step 3, the button worked a second later. Watch both.' },
      { wrong: 'Each team measures its own part.', right: 'The chain is between the parts. Somebody has to own the page.' },
      { wrong: 'Being finished when it is quick.', right: 'A check for the first piece, a budget per part, and numbers from the field per version.' }
    ],
    say: [
      'I would split the time into four: first byte, load delay, load time, render delay. On a page made of remotes, the load delay is usually the largest, because the picture is only known at the end of a chain: shell, plan, entry file, code, product data. Each step costs a round trip.',
      'So the first change is to put the main picture straight into the first piece of HTML from the server, not inside a Suspense, not lazy, with `fetchpriority="high"`. Then its size: AVIF, `srcset`, a correct `sizes`, and from the same host so that there is no second connection.',
      'I would watch when the page can be used at the same time. If the picture goes first, the scripts come later. A smaller picture, `modulepreload` for the parts that are needed, and reviews that are only loaded when scrolling bring this back. And the order form works as plain HTML before that.',
      'To keep it, there is a check for the first piece of HTML in the pipeline, a budget in kilobytes per remote, and measurement of real visitors, with the four pieces, the part and its version. And one person owns the page as a whole.'
    ],
    follow: [
      ['Would it not be easier to get rid of the remotes?', 'For the speed, yes. One app with folders per team has no chain, one common React, one build that knows all the files. The remotes are there so that teams can release by themselves. If this page is only changed once a week, I would really propose building the four parts in as packages. If they release several times a day, then server rendering with a plan is the way to have both, and it is work.'],
      ['The largest element is a text and not a picture. What then?', 'Then there is no load delay and no load time, apart from the font. The time is made up of the first byte and the render delay. What helps is a small head: CSS that is really needed, no script that blocks, and `font-display: swap` or a font that is loaded in advance. If the text only comes from a script, the same applies as for the picture: it belongs in the HTML.'],
      ['How do you handle a carousel at the top?', 'The first slide is in the HTML and looks like a normal picture, important and with a fixed size. The others are `lazy` or get `fetchpriority="low"`, so that they do not compete. The script for swiping comes later and takes over what is there. If the first slide depends on the visitor, for instance a personal offer, then decide it on the server, or show the same first one to everybody.'],
      ['What about visitors who come from another page of the shop?', 'For them, one can prepare the page: when the mouse is over the telescope in the list, or the finger touches it, the browser may already load it in the background, with Speculation Rules. Then the picture is there at once. The measurement knows this through `activationStart`. Do not do it for each link in a long list, because the data is on the bill of your visitors.'],
      ['The lab says 1.8 seconds, real visitors 3.4. Who is right?', 'The visitors. The lab is one phone on one line. In the field, I would look at the slowest quarter: which country, which device, which way to the page? Then I look at the four pieces there. If the first byte is long, it is often redirects or a missing CDN. If the load time is long, it is weak connections, so smaller pictures. Then I try to reproduce this in the lab, with these settings, and only then do I change something.']
    ],
    quiz: [
      ['Which four pieces make up LCP?', 'First byte, load delay, load time, render delay.'],
      ['The load delay is 2.5 seconds. Does a smaller picture help?', 'Hardly. The browser does not know about the picture during this time.'],
      ['Why does a second host for pictures cost so much?', 'Name, connection, encryption: about three round trips before the first byte.'],
      ['`fetchpriority="high"` made LCP better by a second. What got worse?', 'The scripts came later, and so the button worked later.'],
      ['Why should the main picture not be inside of a `Suspense`?', 'It then comes with a later piece, and in a hidden box.'],
      ['14 small gallery pictures without `lazy`. What does React 19 do on the server?', 'It preloads all of them, and they compete with the main one.'],
      ['Why does the measurement send part and version along?', 'So that the message reaches the one team whose release it was.']
    ],
    takeaways: [
      'Split first: four pieces, find the longest.',
      'Not kilobytes, but steps make remotes slow.',
      'The main picture is in the first piece of HTML.',
      'One picture is important, all others are lazy.',
      'Right size, same host.',
      'Always watch the button as well.',
      'A check, a budget, and real visitors.',
      'One person owns the whole page.'
    ],
    related: ['mfe-ssr-versions-hydration-cache', 'mfe-observability-team-attribution', 'mfe-fault-isolation-degradation', 'mfe-concurrent-ab-experiments', 'core-web-vitals-lcp-inp-cls'],
    staff: [
      'One owner for the page, not only for the parts.',
      'Budgets by swapping: 10 KB more, 10 KB less.',
      'Prove the benefit with half of the visitors.',
      'The tag manager gets a budget too.'
    ],
    sources: [
      ['web.dev: how to improve Largest Contentful Paint', 'https://web.dev/articles/optimize-lcp'],
      ['web.dev: Fetch Priority API', 'https://web.dev/articles/fetch-priority'],
      ['MDN: LargestContentfulPaint', 'https://developer.mozilla.org/en-US/docs/Web/API/LargestContentfulPaint'],
      ['MDN: rel=modulepreload', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/modulepreload'],
      ['MDN: 103 Early Hints', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/103'],
      ['React: Suspense and streaming', 'https://react.dev/reference/react/Suspense'],
      ['web-vitals: the library with attribution', 'https://github.com/GoogleChrome/web-vitals']
    ],
    portal: {
      good: [
        'Split LCP: TTFB, load delay, load time, render delay. Remotes make the **load delay** huge (shell, plan, entry, chunk, data, picture: one round trip each). Calculated on a slow line: 5.0 s; hero `<img>` in the first HTML 3.8; `fetchpriority=high` 2.6; 70 KB AVIF 2.0; same host 1.6; cached HTML 1.3. Halving script time alone: 0.05 s.',
        'Watch the trade-off: priority for the picture made the order button work 1 s later. React 19 preloads every non-lazy image and hides a hero inside `Suspense`. Guard it: a CI check on the first HTML chunk, KB budgets per remote (reviews 0 at start), field data with part and version.'
      ],
      code: { lang: 'js', tags: ['LCP', 'fetchpriority', 'RUM', 'microfrontends'], src: "function explain(entry, nav, resources, plan) {          // the four pieces of LCP\n  const at = t => Math.max(0, t - (nav.activationStart ?? 0));\n  const file = resources.find(r => r.name === entry.url);\n  const ttfb = at(nav.responseStart);\n  const asked = Math.max(ttfb, file ? at(file.requestStart || file.startTime) : 0);\n  const loaded = Math.max(asked, file ? at(file.responseEnd) : 0);\n  const shown = Math.max(loaded, at(entry.startTime));\n  const part = entry.element?.closest('[data-part]')?.dataset.part ?? 'page';\n  return { part, version: plan[part]?.version, ttfb,\n    delay: asked - ttfb, load: loaded - asked, render: shown - loaded, total: shown };\n}" }
    }
  });
})();
