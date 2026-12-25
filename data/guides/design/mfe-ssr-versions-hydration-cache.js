(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: live version, the kept page, and the visitor.
  const fr = (live, page, pc, vis, vc, line, k = 'd-dim') => `${B(14, 24, 200, 60, 'f-blue', ['comments, live', 'd-bold d-small'], [live, M])}${B(260, 24, 200, 60, pc, ['page in the store', 'd-bold d-small'], [page, M])}${A('M460 54 H502')}${B(506, 24, 200, 60, vc, ['visitor', 'd-bold d-small'], [vis, S])}${T(360, 122, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-ssr-versions-hydration-cache', {
    schema: 2,
    id: 'mfe-ssr-versions-hydration-cache', track: 'design', order: 30, level: 'Hard',
    title: 'Server-side rendering with federated remotes: versions, hydration, and cache invalidation',
    concepts: ['microfrontends', 'ssr', 'caching', 'performance'],
    verified: '2026-12-25',
    goal: 'The Marrowfield Courier is a small online newspaper. When Mill Lane was flooded, Philomena wrote a long comment under the article. Then the text field was suddenly empty. No crash, no message. The server had sent a page with version 41 of the comments, and the browser had continued it with version 42. By the end of this guide you will be able to draw pages from several independent parts on the server, keep them for hours, and still be sure that server and browser always mean the same version.',
    question: ['A page consists of parts by several teams. The server draws them so that the page is there quickly. Finished pages are kept. Then one team releases a new version. How do you make sure that nothing falls apart?'],
    ask: [
      'The HTML comes from version 41, the script from version 42. What does React do **really**?',
      'A page lies in the cache for a day. Which files must **still** exist?',
      'One part is released. Which pages do you throw away?',
      'Why does the server need more and more **memory** after each release?'
    ],
    plain: 'A page is put together on the server from pieces by several teams, and kept for a while. How do you keep the HTML and the program in the browser at the same version when the teams release at any time?',
    expects: [
      'That you know that a mismatch does not crash, but **loses** something.',
      'That each page carries a **plan** with it: which part in which version.',
      'That old files live **longer** than the oldest page.',
      'That a release marks pages as old instead of throwing them away.',
      'That personal things have no place in a page that is kept.'
    ],
    words: [
      ['SSR', 'Server-side rendering: the server sends finished HTML instead of an empty page.'],
      ['Hydration', 'React takes over the HTML that is there and connects the buttons, without drawing it anew.'],
      ['Mismatch', 'What the browser would draw is different from what the server has sent.'],
      ['Plan', 'In this guide: the list of the parts of a page with their exact versions. Also called manifest.'],
      ['Snapshot', 'A copy that does not change any more, whatever happens to the original.'],
      ['Label', 'A word that a kept page carries, so that one can find it: `part:comments`. CDNs call it a cache tag.'],
      ['Stale-while-revalidate', 'Show the old one, and make a new one in the background.'],
      ['CDN', 'Servers all over the world that keep copies of your pages.'],
      ['Fragment', 'A piece of HTML for one part, drawn by its team.'],
      ['Retention', 'How long old files stay available.'],
      ['`identifierPrefix`', 'A setting in React with which `useId` gets a prefix, so that two parts do not make the same ids.']
    ],
    prereqs: [['app-router-rendering', 'how a page gets drawn on the server'], ['mfe-fault-isolation-degradation', 'slow and broken parts'], ['mfe-react-version-skew', 'one React for all']],
    analogy: {
      title: 'the wardrobe and its instructions',
      paras: [
        'You buy a wardrobe that has already been half assembled. In the box lies a sheet: "Continue at step 9". If it is the sheet for this wardrobe, you are finished in five minutes. If in the meantime a new model has come out and somebody has put **its** sheet in, then step 9 does not fit. A clever person notices this, takes everything apart and begins again. That works. Only what you had already put into the drawers is on the floor.',
        'So the right sheet belongs **in the box**, and not on a website where the newest one is always shown. And as long as boxes with the old model are standing in shops, the old screws have to be available.'
      ]
    },
    figures: [
      {
        id: 'mix', viewBox: '0 0 720 212', title: 'What React does if the versions do not fit',
        desc: 'Three cases. Text differs: React throws away the HTML and draws anew, up to the next Suspense, or the whole page. The typed text is gone. Only an attribute differs: React leaves the old attribute in place and says nothing in production. The same version: everything is kept.',
        caption: 'Tried out with React 19.3. The middle case is the nastier one: the link leads to the rules of **last year**, and nobody hears about it.',
        svg: `${[['same version', '41 and 41', 'f-green', ['HTML is taken over', 'the typed text stays'], ''], ['only an attribute differs', '41 and 43', 'f-yellow', ['the old link stays', 'no error message'], ''], ['text differs', '41 and 42', 'f-red', ['drawn anew', 'the typed text is gone'], '']].map(([a, v, c, [x, y]], i) => `${B(14 + i * 236, 16, 220, 62, 'f-grey', [a, 'd-bold d-small'], [v, M])}${A(`M${124 + i * 236} 78 V104`)}${B(14 + i * 236, 108, 220, 72, c, [x, R], [y, R])}`).join('')}${T(360, 204, 'HTML from the server, then the script in the browser', S + ' d-mid')}`
      },
      {
        id: 'plan', viewBox: '0 0 720 214', title: 'The plan travels with the page',
        desc: 'The server asks once which versions are live, and draws with them. The plan with comments v41 and weather v8 is written into the HTML. The browser reads it from there and loads exactly these files. It does not ask what is live now.',
        caption: 'Wrong would be the dashed way: the browser asks for the **newest** version. Between the two questions there can be a release, or a whole day in the cache.',
        svg: `${B(14, 20, 180, 60, 'f-grey', ['what is live?', 'd-bold d-small'], ['asked once per page', S])}${A('M194 50 H236')}${B(240, 20, 216, 104, 'f-blue', ['the page', 'd-bold d-small'], ['HTML', R], ['plan: comments v41', M], ['weather v8', M])}${A('M456 72 H500', '-good')}${B(504, 20, 202, 104, 'f-green', ['browser', 'd-bold d-small'], ['loads /comments/v41/', M], ['and /weather/v8/', M])}${L('M104 80 V170 H605 V128', 'd-line d-dash')}${T(360, 192, 'not this way: comments is at v42 by now', 'd-bad d-small d-mid')}`
      },
      {
        id: 'keep', viewBox: '0 0 720 196', title: 'How long version 41 is needed',
        desc: 'A time line in hours. Version 42 comes at hour 0. Pages with 41 can lie in the cache up to hour 24. Somebody opens one of them and leaves the tab open until hour 48. Only then may the files of 41 be deleted.',
        caption: 'The rule: time in the cache **plus** time in an open tab, counted from the release of the next version. Storage is cheap, so better too long.',
        svg: `${L('M40 150 H700')}${[[40, '0 h'], [260, '24 h'], [480, '48 h']].map(([x, t]) => `${L(`M${x} 144 V156`)}${T(x, 174, t, S + ' d-mid')}`).join('')}<rect class="f-yellow" x="40" y="30" width="220" height="34" rx="4"/>${T(150, 52, 'pages with v41 in the cache', R + ' d-mid')}<rect class="f-blue" x="260" y="70" width="220" height="34" rx="4"/>${T(370, 92, 'open tabs with v41', R + ' d-mid')}<rect class="f-grey" x="480" y="110" width="200" height="30" rx="4"/>${T(580, 130, 'now it may go', R + ' d-mid')}${T(44, 20, 'v42 is released', 'd-bold d-small')}`
      },
      {
        id: 'purge', viewBox: '0 0 720 208', title: 'Throw away, or mark as old',
        desc: 'After a release. Left: all pages with this part are thrown away. All visitors wait, and the server draws everything at once. Right: pages are marked. Each visitor gets the old one at once, in the background at most four are drawn at a time.',
        caption: 'The old page is not **wrong**: with its plan and the old files it works completely. It is only from yesterday.',
        svg: `${B(14, 14, 338, 180, 'f-red', ['throw away', 'd-bold d-small'], ['40 pages gone', R], ['40 visitors wait in a queue', R], ['the last one ten times as long', R], ['with 100,000 pages: outage', S])}${B(368, 14, 338, 180, 'f-green', ['mark as old', 'd-bold d-small'], ['40 pages remain, labelled "old"', R], ['nobody waits', R], ['four at a time are drawn anew', R], ['if that fails, the old one stays', S])}`
      },
      {
        id: 'memory', viewBox: '0 0 720 182', title: 'Each version stays in memory',
        desc: 'Memory of a server that loads a new version of a small part with import: 7 megabytes after the first, 30 after 10, 68 after 25, 132 after 50.',
        caption: 'Measured with a part of about 2.6 MB. `import()` never gives a module back, even if nobody needs it any more.',
        svg: `${[[1, 7], [10, 30], [25, 68], [50, 132]].map(([v, mb], i) => `${T(150, 34 + i * 38, `after ${v} ${v === 1 ? 'version' : 'versions'}`, R + ' d-end')}<rect class="${mb > 60 ? 'f-red' : 'f-blue'}" x="166" y="${18 + i * 38}" width="${mb * 3.4}" height="24" rx="4"/>${T(176 + mb * 3.4, 35 + i * 38, `${mb} MB`, 'd-bold d-small')}`).join('')}${T(166, 176, 'and this is one small part out of ten', S)}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 134', title: 'A page, a release, and Philomena',
      desc: 'Seven frames with the live version of the comments, the page in the store and the visitor. 1: page drawn with v41. 2: release of v42, page marked as old. 3: Philomena gets the old page at once, with plan v41. 4: her browser loads v41, everything fits. 5: page drawn anew with v42 in the background. 6: next visitor gets v42. 7: two days later v41 is deleted.',
      svg: `<g class="step-frame" data-caption="Step 1: the article about the flood is drawn for the first time. The page contains the HTML and the plan: comments v41. It gets labels: part:comments and article:flood.">${fr('v41', 'v41, plan v41', 'f-green', 'nobody yet', 'f-grey', 'drawn once, for everybody')}</g>
        <g class="step-frame" data-caption="Step 2: the comments team releases v42. The page is not thrown away. It is only marked as old.">${fr('v42', 'v41, old', 'f-yellow', 'nobody yet', 'f-grey', 'markOld part:comments')}</g>
        <g class="step-frame" data-caption="Step 3: Philomena opens the article. The old page comes at once, without waiting. At the same moment, a new one is ordered in the background.">${fr('v42', 'v41, old', 'f-yellow', 'gets HTML of v41', 'f-blue', 'old, but complete and quick', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: the browser reads the plan in the page. It says v41, so it loads v41, although v42 is live. HTML and script fit. The comment that has already been typed stays where it is.">${fr('v42', 'v41, old', 'f-yellow', 'script v41: fits', 'f-green', 'the plan counts, not what is live', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: meanwhile the new page is finished. Four pages at a time are drawn in this way, so the server hardly notices the release.">${fr('v42', 'v42, plan v42', 'f-green', 'is still writing', 'f-green', 'exchanged in the store, not on the screen')}</g>
        <g class="step-frame" data-caption="Step 6: the next visitor gets v42 with a plan for v42. For a while, both versions are in use at the same time. That is normal and nothing to be afraid of.">${fr('v42', 'v42, plan v42', 'f-green', 'script v42: fits', 'f-green', 'two visitors, two versions, both right', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: two days later. No page in the cache and no usual tab can still need v41. Now its files may be deleted, and not a minute earlier.">${fr('v42', 'v42, plan v42', 'f-green', 'v41 is deleted', 'f-grey', '24 hours of cache plus 24 hours of tab')}</g>`
    }],
    bigPicture: [
      'If a page is drawn on the server, it is made **twice**: once as HTML on the server, once as a program in the browser that continues there. Both have to have the same idea of what is on it. With one app this is easy, since both come from the same build. With parts by several teams, there is a moment at which everything can change: between the two.',
      { figure: 'mix' },
      'And if the page is kept, this moment is not milliseconds long but hours. That is the whole difficulty. The rest of this guide consists of one idea, the plan in the page, and three consequences: old files stay, pages carry labels, and the memory needs an eye on it.'
    ],
    stepsIntro: ['Aurelio looks after the shell and the page store, Leocadia after the comments. What React does with different versions was tried out with React 19.3 in an imitated browser. The plan and the page store have eight tests. The memory was measured in Node 24. A real CDN was not involved; its labels are described from the documentation of such services.'],
    steps: [
      {
        title: 'know what a mismatch costs',
        body: [
          'In many texts it says that the page crashes. That is no longer true. If the text is different, React 19 throws the HTML away and draws everything anew, **up to the next `Suspense`**. Without one, that is the whole page. Afterwards everything works. But what somebody has typed in the meantime is gone, the picture flickers, and the time that the server had saved is lost.',
          'If only an attribute differs, it is worse in a quiet way. React **leaves the old one**. In the test, a link to the rules of 2025 remained in the page, although the script had 2026 in it. While developing there is a message. In production there is nothing, not even in `onRecoverableError`.',
          'So: a `Suspense` around each part, so that at most this one is drawn anew. And `onRecoverableError` sends a report, with the plan. This number should be zero.'
        ]
      },
      {
        title: 'one plan per page',
        body: [
          { figure: 'plan' },
          'At the beginning of each page, the server asks **once** which versions are live, and makes a frozen copy of the answer. It draws with it, and writes it into the page. The browser loads exactly what is written there.',
          'Even better: the plan does not contain what should have been drawn, but what **was** drawn. During a release, several servers are running, half of them still with the old version. If each part says with its HTML "this was v41", then the plan is always right.',
          { callout: { kind: 'warn', paras: ['Whatever is written into a `<script>` in the page has to be made safe. If somebody writes `</script><script>` into a comment, then otherwise your script ends there and theirs begins. It is enough to replace each `<` with `\\u003c`. The JSON is still the same after reading. `JSON.stringify` alone does **not** do this.'] } }
        ]
      },
      {
        title: 'data and ids do not get in each other\'s way',
        body: [
          'Besides the plan, the page contains the data with which it was drawn: the comments as they were. The browser has to continue with **these** and not with fresh ones, or there is a mismatch again. New comments are fetched afterwards. Each part has its own field in it, `data.comments`, `data.weather`, so nobody overwrites anybody.',
          'If the parts are roots of their own, `useId` begins at the same number in each of them. Then there are two fields with the same id, and the label of one belongs to the other. `identifierPrefix: \'comments-\'` on both sides, server and browser, prevents this.',
          'Time of day, random numbers and `navigator.language` are the classics. What only the browser knows is only shown after hydration.'
        ]
      },
      {
        title: 'old files live longer than the oldest page',
        body: [
          { figure: 'keep' },
          'A page that was drawn at 10 o\'clock and is kept for a day asks for `/parts/comments/v41/client.js` tomorrow at 9:59. If the file has been deleted, the page looks fine, and no button works.',
          'So files are only deleted if the next version has been live for longer than cache time plus tab time. How long do people leave a tab open? Your numbers know. If in doubt, a week. A version of the comments has 40 KB. That is not the place to save.',
          'And `stale-if-error` counts too: if a CDN may show old pages during an outage, then they can be much older than you think.'
        ]
      },
      {
        title: 'labels, and marking instead of throwing away',
        body: [
          { stepper: 'life' },
          'Each finished page says what is in it: `part:comments`, `part:weather`, `article:flood`. If the article is corrected, one page is drawn anew. If the comments are released, all those that contain them. Large CDNs can do this; the header is called `Cache-Tag` or `Surrogate-Key` there.',
          { figure: 'purge' },
          'Thrown away means that the next visitor waits. With 40 pages, a page that takes 10 ms took 102 ms for the last one in the queue, because only four may be drawn at once. With 100,000 articles, that is the moment at which the server gives up. And it hits you at **each** release by any team.',
          'Marked as old means that the visitor gets the old page. It is complete: its plan names v41, and the files of v41 are still there. In the background it is exchanged.'
        ]
      },
      {
        title: 'nothing personal in a kept page',
        body: [
          '"Good evening, Philomena" must not be in a page that others get too. This sounds obvious, and yet it happens: one part reads a cookie on the server, and the page is kept all the same. So the rule is turned round: the server that draws pages for the store **gets no cookies at all**. Then no part can read any by mistake.',
          'The name, the bell with the number, "your comment is being checked": the browser fetches these afterwards from its own request with `Cache-Control: private, no-store`. Reserve the space, so that nothing jumps.',
          'If a page is personal through and through, it is not kept. Then the plan is still needed, but the labels are not.'
        ]
      },
      {
        title: 'where does the code of the parts run?',
        body: [
          { figure: 'memory' },
          'If the shell loads the parts into its own Node process, then each release adds something that never goes away. `import()` keeps every module until the process ends. In the measurement, 50 versions of a small part grew from 7 to 132 MB. In addition, an error in one part can take the whole server down.',
          'There are three ways. Restart the processes with each release, one after the other; that is simple and enough for a few releases a day. Or load each version in a worker and end it later: in the measurement, the memory remained at 75 instead of 261 MB in total. Or, and I find this the clearest, each team runs **its own** little server that returns HTML for its part. The shell only puts text together.',
          { table: { title: 'What was measured', head: ['Case', 'Result'], rows: [
            ['HTML v41, script v41', 'Typed text stays'],
            ['HTML v41, script v42, no `Suspense`', 'Whole page drawn anew, text gone'],
            ['The same, with `Suspense`', 'Only this part drawn anew, text gone'],
            ['Only a link differs', 'The old link stays, no error'],
            ['50 versions in one process', '7 MB become 132 MB'],
            ['40 pages thrown away', 'Last visitor waits 102 ms'],
            ['40 pages marked as old', 'Nobody waits, 4 at a time']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, put the sentence with the plan at the beginning: "Each page carries the exact versions with it, and the browser loads these and not the newest." From it, the rest follows in one line: so old files have to stay, so an old page is no mistake, so marking is enough.',
      'And ask whether server rendering is needed for each part at all. The article and the headline: yes. The comments, far down, which change every minute? Perhaps an empty place with the right height is enough, and the browser draws them when somebody scrolls there. Then this part has no hydration, and no mismatch either.'
    ],
    staffIntro: 'A staff-level answer adds four things: going back to an old version, changing pages without loading anew, when pieces are kept instead of pages, and how one notices all this.',
    staffPoints: [
      { title: 'Going back is a release too', body: [
        'If v42 is bad, v41 becomes live again. Pages with v42 are now "old" and are marked. Because of the plan, no page gets mixed up. But if v42 is not only ugly but **harmful**, then marking is not enough, for the pages would still be shown once. For that case, there has to be a second button that really throws away. It may hurt, and it should be pressed rarely.',
        { callout: { kind: 'staff', paras: ['Practise both buttons, and write beside them when to press which one. At three in the morning, nobody can work out whether a broken comment field justifies having 100,000 pages drawn at once.'] } }
      ] },
      { title: 'Changing pages in the browser', body: [
        'If the reader goes on to the next article without loading a new page, does the plan still hold? I keep it for as long as the page lives. If the next article came with v42, two versions of the same part would be in memory, with two states. When the server answers with a different plan, I make a real page change out of the next click. Hardly anybody notices, and the old version dies out by itself.'
      ] },
      { title: 'Keeping pieces instead of pages', body: [
        'If ten parts by ten teams are on each page and each is released daily, then every page is old all the time. Then it is better to keep the **pieces**: the CDN has the HTML of the comments, of the weather, of the header, and puts them together. A release only makes one piece old. The plan is then put together from the pieces as well. It costs a bit of time per page, and one needs a place that does it, at the edge or in the shell.'
      ] },
      { title: 'Notice it before the readers do', body: [
        'Three numbers: recovered mismatches per 1,000 pages, by part and version. Files that were asked for and not there any more. Age of the pages that were delivered. And a test in the pipeline that opens a page from **yesterday\'s** store with today\'s files. It has found more than all the unit tests together, because it is the only one that really sees two versions at once.'
      ] }
    ],
    walks: [
      { label: 'plan.js: the plan, safe in the page, and when files may go', lang: 'js',
        code: `// One plan per page: which version of each part. Server and browser use the same one.
export function parsePlan(live) {
  return Object.freeze(Object.fromEntries(live.map(p =>
    [p.name, Object.freeze({ version: p.version, client: \`/parts/\${p.name}/\${p.version}/client.js\` })])));
}

// < must not appear in it, or "</script>" in a comment ends our script.
export const inScript = value =>
  JSON.stringify(value).replace(/[<\\u2028\\u2029]/g, c => \`\\\\u\${c.charCodeAt(0).toString(16).padStart(4, '0')}\`);

export function document({ plan, body, data }) {
  return \`<!doctype html><div id="page">\${body}</div>
<script type="application/json" id="plan">\${inScript(plan)}</script>
<script type="application/json" id="data">\${inScript(data)}</script>
<script type="module" src="/shell/start.js"></script>\`;
}

// Which versions may be deleted from the file server?
export function mayGo(versions, { now, htmlMaxAge, tabTime }) {
  return versions
    .filter(v => v.replacedAt !== undefined && now - v.replacedAt > htmlMaxAge + tabTime)
    .map(v => \`\${v.name}/\${v.version}\`);
}`,
        notes: [
          '`inScript` turns `<` into `\\u003c`. In the test, a comment with `</script><script>` stayed a comment.',
          '`type="application/json"` is not run. The browser reads it with `JSON.parse(el.textContent)`.',
          'In `mayGo` there was first `v.replacedAt && ...`. The test with the time 0 noticed that this is also "false".'
        ] },
      { label: 'pages.js: the store with labels', lang: 'js',
        code: `// Finished pages, with labels. A release marks pages as old, it does not throw them away.
export function makePages({ draw, atOnce = 4, now = Date.now, maxAge = 60 * 60_000 }) {
  const pages = new Map(), queue = new Map();
  let running = 0;

  function next() {
    while (running < atOnce && queue.size) {
      const [url, job] = queue.entries().next().value;
      queue.delete(url);
      running++;
      job.run().finally(() => { running--; next(); });
    }
  }
  function renew(url) {                                       // one drawing per page at a time
    const page = pages.get(url);
    if (page?.busy) return page.busy;
    const busy = new Promise((ok, no) => queue.set(url, {
      run: () => draw(url).then(({ html, labels }) => {
        pages.set(url, { html, labels: new Set(labels), at: now(), old: false });
        ok(html);
      }).catch(error => { if (page) page.busy = null; else pages.delete(url); no(error); }),
    }));
    if (page) page.busy = busy; else pages.set(url, { busy });
    next();
    return busy;
  }

  return {
    async get(url) {
      const page = pages.get(url);
      if (!page?.html) return renew(url);                     // the first one has to wait
      if (page.old || now() - page.at > maxAge) renew(url).catch(() => {});
      return page.html;                                       // everybody else gets something at once
    },
    markOld(label) {
      let n = 0;
      for (const p of pages.values()) if (p.labels?.has(label)) { p.old = true; n++; }
      return n;
    },
    drop(label) { for (const [url, p] of pages) if (p.labels?.has(label)) pages.delete(url); },
  };
}`,
        notes: [
          '`get` has three cases: nothing there, then wait. Old, then show it and draw anew. Fresh, then show it.',
          'Fifty visitors of a new page lead to **one** drawing. And if it fails, the next one may try.',
          'A CDN can do most of this. The code shows what to look for in its settings: marking, labels, and one request at a time.'
        ] },
      { label: 'start.js in the shell: continue with the plan', lang: 'jsx',
        code: `import { hydrateRoot } from 'react-dom/client';
import { Suspense, lazy } from 'react';

const read = id => JSON.parse(document.getElementById(id).textContent);
const plan = read('plan'), data = read('data');

const Comments = lazy(() => import(plan.comments.client));     // v41, as in the HTML

hydrateRoot(document.getElementById('page'),
  <Suspense fallback={null}><Comments {...data.comments} /></Suspense>,
  {
    identifierPrefix: 'courier-',                              // the same as on the server
    onRecoverableError: error => navigator.sendBeacon('/report',
      JSON.stringify({ message: error.message, plan })),
  });`,
        notes: [
          'While `lazy` is loading, React leaves the HTML of the server in place. The `fallback` is not shown during hydration.',
          'This file was not run in this form. The behaviour of `hydrateRoot` was tested with components that were already loaded.'
        ] },
      { label: 'what React and Node really did', lang: 'text',
        code: `React 19.3, HTML from one version, script from another
a comment was typed before hydration

HTML 41, script 41                  typed text stays
HTML 41, script 42 (text differs)   whole page new, typed text gone
  the same inside of Suspense       headline stays, this part new,
                                    typed text gone
HTML 41, script 43 (link differs)   typed text stays
                                    link still /rules-2025, no error

"Hydration failed because the server rendered text didn't match
 the client. As a result this tree will be regenerated on the client."

Node 24, import() of new versions of one part, heap in use
   1: 7 MB     10: 30 MB     25: 68 MB     50: 132 MB
whole process after 50:   one process 261 MB,  a worker each 75 MB`,
        notes: ['The part in the memory test holds a table with 20,000 rows. A real part with its libraries is easily as large.'] }
    ],
    demos: [
      {
        title: 'Which script continues the page?',
        intro: 'A page was drawn with version 41. Type something in the field, then let the browser take over, with or without a plan.',
        markup: `<div class="demo-controls"><label>Released since then <select class="hy-v"><option value="42">42: other headline</option><option value="43">43: only another link</option><option value="41">nothing, still 41</option></select></label><label><input type="checkbox" class="hy-p"> the page contains its plan</label><button type="button" class="hy-go">The script arrives</button><button type="button" class="hy-new">Load the page again</button></div>
          <div class="demo-stage"><div class="hy-page"></div></div><p class="demo-readout hy-read" aria-live="polite"></p>`,
        css: '.hy-page{display:grid;gap:8px;border:1px solid var(--line);border-radius:8px;padding:12px}.hy-page textarea{width:100%;box-sizing:border-box}.hy-page strong{font-size:17px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let area, head, link, btn, done = false;
          const V = { 41: ['Comments (2)', 'rules 2025'], 42: ['2 comments', 'rules 2026'], 43: ['Comments (2)', 'rules 2026'] };
          function draw(v, text = '') { head = G.el('strong', {}, V[v][0]); area = G.el('textarea', { rows: 2, 'aria-label': 'Your comment' }); area.value = text; link = G.el('span', {}, `Link: ${V[v][1]}`); btn = G.el('span', {}, 'Button: does nothing yet'); G.put($('.hy-page'), [head, area, link, btn]); }
          function fresh() { done = false; draw(41, 'The water stood up to the second step ...'); G.put($('.hy-read'), 'The HTML is there, the script is not. One can already type.'); }
          $('.hy-go').addEventListener('click', () => { if (done) return G.put($('.hy-read'), 'The script has already taken over. Load the page again.'); done = true; const v = $('.hy-p').checked ? '41' : $('.hy-v').value; if (v === '42') draw(42); G.put(btn, 'Button: works'); G.put($('.hy-read'), v === '42' ? 'The headline did not fit. React has drawn everything anew, and the text is gone.' : v === '43' ? 'Looks fine. But the link still leads to the rules of 2025, and nobody reports it.' : $('.hy-v').value === '41' ? 'The same version. The text has stayed.' : `The plan says 41, so 41 was loaded, although ${$('.hy-v').value} is live. The text has stayed.`); });
          $('.hy-new').addEventListener('click', fresh); $('.hy-v').addEventListener('change', fresh); $('.hy-p').addEventListener('change', fresh); fresh();
        },
        read: 'Three releases, with and without a plan. Only in one column does nobody lose anything.'
      },
      {
        title: 'A release with 40 kept pages',
        intro: 'All 40 pages contain the comments. Release a new version, and choose what happens to the pages.',
        markup: `<div class="demo-controls"><button type="button" class="pg-old">Release, mark as old</button><button type="button" class="pg-drop">Release, throw away</button><button type="button" class="pg-step">40 visitors come</button></div>
          <div class="demo-stage"><div class="pg-grid" role="img" aria-label="The state of the 40 pages"></div></div><p class="demo-readout pg-read" aria-live="polite"></p>`,
        css: '.pg-grid{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}.pg-grid i{height:18px;border-radius:3px;background:#16a34a}.pg-grid .pg-o{background:#d97706}.pg-grid .pg-e{background:transparent;border:1px dashed var(--line)}',
        js(root, G) {
          const $ = s => root.querySelector(s); let state = Array(40).fill('new'), version = 41;
          const show = t => { G.put($('.pg-grid'), state.map(s => G.el('i', { class: s === 'old' ? 'pg-o' : s === 'gone' ? 'pg-e' : '' }))); G.put($('.pg-read'), t); };
          $('.pg-old').addEventListener('click', () => { version++; state = state.map(s => s === 'gone' ? 'gone' : 'old'); show(`Version ${version} is live. The pages are all still there, but from yesterday.`); });
          $('.pg-drop').addEventListener('click', () => { version++; state = state.map(() => 'gone'); show(`Version ${version} is live. The store is empty.`); });
          $('.pg-step').addEventListener('click', () => { const gone = state.filter(s => s === 'gone').length, old = state.filter(s => s === 'old').length; state = state.map(() => 'new'); show(gone ? `${gone} visitors had to wait. Four pages at a time, 10 ms each: the last one waited ${Math.ceil(gone / 4) * 10} ms.` : old ? `Nobody waited. ${old} visitors saw version ${version - 1}, and in the background everything was drawn with ${version}.` : 'Everything was fresh. Nobody waited.'); });
          show('40 pages are kept, all with version 41.');
        },
        read: 'Green is fresh, orange is old but usable, empty has to be drawn first. Now imagine 100,000 instead of 40.'
      }
    ],
    mistakes: [
      { wrong: 'The browser asks for the newest version.', right: 'It loads what is in the plan of the page. The newest one comes with the next page.' },
      { wrong: '"A mismatch crashes, so we would notice it."', right: 'React repairs it quietly, and typed text is gone. Wrong attributes even remain.' },
      { wrong: 'Deleting the old files when releasing.', right: 'Kept pages and open tabs still need them. Cache time plus tab time.' },
      { wrong: 'Throwing away all pages at each release.', right: 'Mark them as old, and draw a few at a time.' },
      { wrong: '`JSON.stringify` straight into a `<script>`.', right: 'Replace `<` by `\\u003c`. Otherwise a comment can end your script.' },
      { wrong: 'Reading a cookie while drawing a page that is kept.', right: 'The next one gets the name of the first one. No cookies for this server.' },
      { wrong: 'Loading new versions into the same process, week after week.', right: 'Modules stay in memory forever. Restart, workers, or a server per part.' }
    ],
    say: [
      'Each page that the server draws carries a plan with it: the exact version of each remote with which it was drawn. The browser hydrates with exactly these files and never asks for the newest. So HTML and script always fit, also if the page has been in the cache for a day.',
      'If they do not fit, React does not crash. It discards the HTML up to the next Suspense boundary and draws anew, and whatever was typed is lost. If only an attribute differs, it stays wrong without a message. So each remote gets its own boundary, and I report recoverable errors with the plan.',
      'It follows that old files have to stay: cache time plus the time for which people leave a tab open. And that a release does not have to throw pages away. They carry labels, are marked as old, are still shown and renewed in the background, only a few at a time.',
      'Pages that are kept contain nothing personal, and the server that draws them gets no cookies. And I would not load the code of the remotes into one long-lived Node process, since modules are never released from memory. A small rendering service per team is the cleaner cut.'
    ],
    follow: [
      ['How do Next.js or React Server Components handle this?', 'Within one app, Next.js solves it with a build id: page and files come from the same build, and with the setting `deploymentId` an old page asks for the files of its own release. This is the same idea as the plan, only with a single number. Between several apps, it ends. With server components there is less to hydrate, since they send no script at all. What remains has to fit just as exactly, and the ids of their modules only exist in their own build.'],
      ['Is `suppressHydrationWarning` a solution?', 'For a single place that is bound to differ, such as "3 minutes ago", yes. It says: leave what is there, I know. It only works one level deep. As a remedy against different versions it is a bad idea, because it silences exactly the message that you need, and does not repair anything.'],
      ['How long should a page be kept?', 'As long as it may be wrong. For an article from last year, a day, since a correction marks it as old at once. For the front page a minute. If the labels work reliably, one can choose long times, and the time is only the safety net for a label that somebody has forgotten. If you do not trust the labels yet, choose short times and watch how often old things are complained about.'],
      ['What if a part is too slow on the server?', 'Then it gets a time limit, and the page goes out without it. In the plan, it then says that this part was **not** drawn, so that the browser does not hydrate it, but draws it itself. And careful with keeping: a page without comments, because the service hung for a second, must not remain in the store for a day. I give such pages a very short time or do not keep them at all.'],
      ['Do we have to keep the data in the page as well? It doubles the size.', 'For what is hydrated, yes, because the browser has to come to the same result. But often one can hydrate less. The article itself has no buttons, so it needs neither script nor data. Only the comment field and the like get a small island. If a list is long, send the first ten with data, and load the rest when somebody wants to see it. Measure it: with many pages, the data is larger than the picture at the top.']
    ],
    quiz: [
      ['HTML from v41, script from v42, the headline differs. What does React 19 do?', 'It discards the HTML up to the next `Suspense` and draws anew. Typed text is lost.'],
      ['Only the address of a link differs. What is in the page in the end?', 'The old one from the server. In production without any message.'],
      ['Where does the browser learn which version to load?', 'From the plan in the page itself.'],
      ['Pages are kept for 24 hours, tabs stay open for up to 24. When may v41 go?', '48 hours after v42 was released, at the earliest.'],
      ['Why is marking as old not dishonest towards the visitor?', 'The old page is complete and works. It is only from the version before.'],
      ['Which character has to be replaced in JSON inside of a `<script>`?', '`<`, otherwise `</script>` in the data ends the script.'],
      ['50 releases later, the server uses 125 MB more. Why?', '`import()` never releases a module.']
    ],
    takeaways: [
      'Each page carries its plan with it.',
      'The browser loads the plan, not the newest.',
      'A mismatch does not crash, it loses something.',
      'Wrong attributes stay, without a word.',
      'Old files live longer than the oldest page.',
      'Mark as old instead of throwing away.',
      'Nothing personal in kept pages.',
      'Modules never leave the memory.'
    ],
    related: ['mfe-remote-entry-contracts', 'mfe-fault-isolation-degradation', 'mfe-cut-lcp-pdp', 'mfe-independent-deploys-canaries', 'app-router-rendering'],
    staff: [
      'Two buttons: mark as old, and really throw away.',
      'The plan holds for as long as the page lives.',
      'Many parts, many releases: keep pieces, not pages.',
      'Test yesterday\'s page with today\'s files.'
    ],
    sources: [
      ['React: hydrateRoot, and what happens with a mismatch', 'https://react.dev/reference/react-dom/client/hydrateRoot'],
      ['React: useId and identifierPrefix', 'https://react.dev/reference/react/useId'],
      ['React: Suspense', 'https://react.dev/reference/react/Suspense'],
      ['MDN: Cache-Control, stale-while-revalidate', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['Cloudflare: purge cache by cache tags', 'https://developers.cloudflare.com/cache/how-to/purge-cache/purge-by-tags/'],
      ['Fastly: soft purges', 'https://www.fastly.com/documentation/guides/full-site-delivery/purging/soft-purges/'],
      ['Node.js: ES modules', 'https://nodejs.org/api/esm.html']
    ],
    portal: {
      good: [
        'Each HTML response embeds a **plan** with the exact remote versions it was rendered with; the browser hydrates those, never the newest. React 19 on a mismatch re-renders up to the next `Suspense` (typed text lost), and differing **attributes silently stay** as the server sent them. Escape `<` in inline JSON.',
        'Keep old files for HTML cache time plus open-tab time. Tag pages (`part:comments`) and soft-purge: serve old, redraw a few at a time (hard purge: the last of 40 waited 10 times as long). `import()` never frees modules: 50 versions took 7 MB to 132 MB, so restart, use workers, or a render service per team.'
      ],
      code: { lang: 'js', tags: ['SSR', 'hydration', 'cache tags', 'microfrontends'], src: "// server: ask once, freeze, draw with it, write it into the page\nconst plan = Object.freeze({ comments: { version: 'v41', client: '/parts/comments/v41/client.js' } });\nconst inScript = v => JSON.stringify(v).replace(/</g, '\\\\u003c');\nhtml += `<script type=\"application/json\" id=\"plan\">${inScript(plan)}</script>`;\n\n// browser: continue with exactly these versions\nconst plan = JSON.parse(document.getElementById('plan').textContent);\nconst Comments = lazy(() => import(plan.comments.client));\nhydrateRoot(page, <Suspense><Comments {...data.comments} /></Suspense>, {\n  onRecoverableError: e => navigator.sendBeacon('/report', JSON.stringify({ m: e.message, plan })),\n});" }
    }
  });
})();
