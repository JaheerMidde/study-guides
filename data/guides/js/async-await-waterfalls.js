(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('async-await-waterfalls', {
    schema: 3,
    id: 'async-await-waterfalls',
    track: 'js',
    order: 12,
    level: 'Medium',
    title: 'async/await: accidental waterfalls, parallel work, and error handling that does not swallow failures',
    concepts: ['javascript', 'async', 'promises', 'errors'],
    verified: '2026-12-29',
    goal: 'After this guide you see at a glance when requests wait for each other without need, and you handle errors so that none disappears.',
    ask: ['How does an accidental **waterfall** arise, and how do you remove it if some requests **do** depend on each other?', 'Why does `forEach` with an `async` function not wait?', 'What is the difference between **`return`** and **`return await`** inside `try`?', 'How do you handle errors without **swallowing** them?'],
    plain: 'Your page loads four things, one after the other. Each takes half a second. Must the user really wait for two seconds?',
    start: {
      know: 'You can write `await fetch(…)` and know `Promise.all`.',
      need: 'Before each `await`, ask one question: **does the next line need this value?** If not, you are waiting for nothing.'
    },
    words: [
      ['Waterfall', 'Requests that run one after the other, like steps.'], ['Dependent', 'Needs the result of another request.'], ['Independent', 'Needs nothing from the others.'], ['Chain', 'Several dependent steps in a function of their own.'], ['Floating promise', 'A promise that nobody waits for.'], ['Swallow', 'To catch an error and tell nobody about it.'], ['Rethrow', 'To pass a caught error on.'], ['cause', 'The place in an error where the original error stands.'],
      ['for await', 'A loop that waits for each value before it takes the next one.'],
      ['Async iterable', 'Something that hands out its values one by one, each a little later.']
    ],
    big: [
      { figure: 'fall' },
      'The best possible time is not zero, but the **longest chain** of things that really depend on each other. Everything else can run beside it.'
    ],
    lesson: [
      {
        title: 'How the waterfall arises',
        body: [
          { word: ['Waterfall', 'The name comes from the picture in the Network tab: the bars form stairs.'] },
          { word: ['Independent', 'Products and news have nothing to do with each other.'] },
          { play: { id: 'fall', title: 'Try it: one after the other, or together', wait: 700, js: "const load = (name, ms) => new Promise(done => setTimeout(() => done(name), ms));\nconst round = ms => Math.floor(ms / 50) * 50;\n\nasync function oneAfterAnother() {\n  const start = performance.now();\n  const products = await load('products', 150);\n  const news = await load('news', 150);\n  console.log(products, news, 'about', round(performance.now() - start), 'ms');\n}\n\nasync function together() {\n  const start = performance.now();\n  const [products, news] = await Promise.all([\n    load('products', 150),\n    load('news', 150)\n  ]);\n  console.log(products, news, 'about', round(performance.now() - start), 'ms');\n}\n\noneAfterAnother().then(together);", task: 'Add a third request with 100 ms to both. How do the two times change?' } },
          '`await` does not start anything. The **call** starts the request. `await` only stops the function until the value is there. In the first version, the second call comes only when the first answer has arrived.',
          { think: { q: 'Does this code have a waterfall? `const a = await load(1); const b = await load(a.next);`', a: 'Yes, but a necessary one. The second request needs `a`. You cannot remove it in the browser.' } }
        ]
      },
      {
        title: 'Mixed: draw before you write',
        body: [
          { word: ['Dependent', 'The page needs an order, and then the customer of this order. The customer depends on the order.'] },
          'And in addition news, which depend on nothing. Draw arrows first:',
          { figure: 'needs' },
          { word: ['Chain', 'What belongs together gets a small function of its own.'] },
          { code: { label: 'chains side by side', lang: 'js', src: "async function orderWithCustomer(id) {\n  const order = await getJson('/api/orders/' + id);\n  const customer = await getJson('/api/customers/' + order.customerId);\n  return { order, customer };\n}\n\nconst [{ order, customer }, news] = await Promise.all([\n  orderWithCustomer(42),\n  getJson('/api/news')\n]);", notes: ['Inside the function, one waits for the other. **Outside**, both run side by side.'] } },
          { demo: 0 },
          { think: { q: 'Why is this worse: `const [order, news] = await Promise.all([…]); const customer = await …`?', a: 'Then the customer also waits for the news, although it does not need them. If the news are slow, everything is slow.' } }
        ]
      },
      {
        title: 'Lists: map, for…of, never forEach',
        body: [
          { play: { id: 'each', title: 'Try it: forEach does not wait', wait: 400, js: "const save = name => new Promise(done => setTimeout(() => { console.log('saved', name); done(); }, 50));\nconst names = ['Asha', 'Ravi'];\n\nasync function wrong() {\n  names.forEach(async name => { await save(name); });\n  console.log('finished? (forEach)');\n}\n\nasync function right() {\n  await Promise.all(names.map(name => save(name)));\n  console.log('finished! (map)');\n}\n\nasync function main() {\n  await wrong();\n  await new Promise(r => setTimeout(r, 100));\n  await right();\n}\n\nmain();", task: 'Write a third version with `for (const name of names) await save(name)`. What is different there?' } },
          { word: ['Floating promise', '`forEach` ignores what the function returns. So nobody waits for the promises, and nobody hears their errors.'] },
          { table: { title: 'Which loop?', head: ['Situation', 'Take'], rows: [['Entries are independent', '`await Promise.all(list.map(…))`'], ['Each step needs the one before, or the order matters', '`for (const x of list) await …`'], ['Very many entries', 'With a limit, for example 5 at a time'], ['With `async`', '**Never** `forEach`']] } },
          { think: { q: 'Is `await` in a loop always a mistake?', a: 'No. If page 2 needs the mark from page 1, it is exactly right. It is a mistake only if the rounds are independent.' } }
        ]
      },
      {
        title: 'Values that arrive one by one: for await',
        body: [
          'Sometimes you do not know in advance how many answers there will be. A list comes in pages: page 1 tells you whether there is a page 2. Or a long answer arrives in pieces.',
          { word: ['Async iterable', 'It hands out values one after the other, and each may take time. You create one with `async function*`.'] },
          { word: ['for await', '`for await (const x of source)` gets a value, waits for it, runs the body, and only then asks for the next one.'] },
          { play: { id: 'pages', title: 'Try it: all pages', wait: 600, task: 'Run it. Then stop after the first page with `break`. How many pages are loaded now?', js: "const pages = {\n  1: { items: ['a', 'b'], next: 2 },\n  2: { items: ['c'], next: 3 },\n  3: { items: ['d'], next: null }\n};\nconst load = n => new Promise(done => setTimeout(() => {\n  console.log('loaded page', n);\n  done(pages[n]);\n}, 50));\n\nasync function* allPages() {\n  let n = 1;\n  while (n) {\n    const page = await load(n);\n    yield page.items;\n    n = page.next;\n  }\n}\n\nasync function main() {\n  for await (const items of allPages()) {\n    console.log('show', items.join(' '));\n  }\n}\nmain();" } },
          '**What do the new signs mean?** `function*` is a generator: a function that can pause. `yield` hands out a value and pauses there. The loop asks for more, and the function goes on after the `yield`. With `async` in front, it may also use `await`.',
          'The advantage: the loading and the showing are separate, and nothing is loaded that nobody asks for. With `break`, the remaining pages are never requested.',
          '**Careful:** `for await` works one by one. For a list of independent requests that you already have, it is the wrong tool. If one of them fails while the loop is waiting for another, nobody is listening. Use `Promise.all` there.',
          { think: { q: 'Page 2 needs the mark from page 1. Is this loop a waterfall that you should remove?', a: 'It is a waterfall, but a necessary one. You could only remove it if the server accepted page numbers, because then you could ask for several pages at once.' } }
        ]
      },
      {
        title: 'Catching errors where they arise',
        body: [
          'A `try` catches only errors that happen while the function is still **inside**. That is the reason for a tiny but famous difference:',
          { play: { id: 'ret', title: 'Try it: return or return await', wait: 100, js: "const broken = () => Promise.reject(new Error('server down'));\n\nasync function without() {\n  try {\n    return broken();\n  } catch {\n    return 'caught inside';\n  }\n}\n\nasync function withAwait() {\n  try {\n    return await broken();\n  } catch {\n    return 'caught inside';\n  }\n}\n\nwithout().catch(e => 'NOT caught inside: ' + e.message).then(console.log);\nwithAwait().then(console.log);", task: 'Say in one sentence why the first `catch` hears nothing.' } },
          'Without `await`, the function hands the promise out and is finished. It fails only later, and by then nobody is in the `try` any more.',
          { think: { q: 'Must you always write `return await`?', a: 'Inside `try` yes. Outside, it makes no difference to the result.' } }
        ]
      },
      {
        title: 'Do not swallow anything',
        body: [
          { word: ['Swallow', 'The worst line in an app: `catch { return []; }`. The user sees "No orders", although the server is broken.'] },
          'A `catch` may do three things. Doing nothing is not one of them:',
          { table: { title: 'Three good reasons for a catch', head: ['What', 'Example'], rows: [['**Repair**', 'Optional part: return `null`, show the gap, note the error'], ['**Translate**', 'Throw a clearer error, with the original one inside'], ['**Tell the user**', 'Quite at the top: "Could not be loaded. Try again?"']] } },
          { word: ['Rethrow', 'If you cannot do any of this here, pass it on: `throw error`. Or do not catch it at all.'] },
          { word: ['cause', 'So the original error is not lost when you translate it:'] },
          { lines: { title: 'Translate an error', lang: 'js', rows: [
            ["throw new Error('Order 42 could not be loaded', { cause: error })", 'The new text says what it was about. In `cause` stands why.']
          ] } },
          { think: { q: 'Where does the `catch` belong: in `getJson`, or in the page?', a: 'Where somebody can **decide**. `getJson` does not know whether the news are important. The page knows.' } }
        ]
      },
      {
        title: 'Finding it, and preventing it',
        body: [
          'Open the Network tab, reload, and look at the **left edges** of the bars:',
          { list: ['All begin at the same place: good.', 'Each begins where the one before ends: a waterfall. For each step ask whether it is necessary.'] },
          'In a review, look for two `await` lines directly below each other. Does the second use the value of the first?',
          { demo: 1 },
          'ESLint helps with floating promises: the rule `no-floating-promises` of typescript-eslint reports each promise that nobody waits for.',
          { think: { q: 'In React, a component loads the user, and its child loads the orders of this user. Where is the waterfall?', a: 'The child appears only when the parent is finished, so the second request starts late. If the child needs only the id that is already known, load both at the same time higher up.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Starting early and awaiting later', body: [
        '`const p = load(); … await p;` also avoids a waterfall. But if `p` fails while you are still waiting for something else, nobody is listening, and it counts as "unhandled". So hand it over to `Promise.all` at once.'
      ] },
      { title: 'await outside of a function', body: [
        { word: ['Top-level await', 'In a module you may write `await` directly in the file: `const config = await loadConfig();`.'] },
        'It is practical for settings that everything needs. But all files that import this module wait until it is finished. So one slow request can delay the start of the whole program. And two such files can form a waterfall that you see nowhere in the code.',
        'It does not work in normal scripts and not in CommonJS. A file with it cannot be loaded with `require`.'
      ] },
      { title: 'finally', body: [
        '`finally` is for tidying up, for example removing "Loading…". Never write `return` there: it would replace every error and every result.'
      ] },
      { title: 'Shorten the chain itself', body: [
        'If three steps really depend on each other, the browser cannot do anything. But the server can: one address that returns everything together. There, the ways are short.'
      ] },
      { title: 'Testing for a waterfall', body: [
        'Replace `fetch` with a function that never answers. Then call your code and count how many requests were started. If it is one instead of three, there is a waterfall.'
      ] }
    ],
    walk: [
      'All ideas together. The page needs an order with its customer, and wants news as an extra:',
      { play: { id: 'page', title: 'Load a page', wait: 500, js: "const answer = (value, ms) => new Promise(done => setTimeout(() => done(value), ms));\nconst api = {\n  order: id => answer({ id, customerId: 7 }, 60),\n  customer: id => answer({ id, name: 'Asha' }, 60),\n  news: () => new Promise((_, no) => setTimeout(() => no(new Error('news are offline')), 30))\n};\n\nasync function orderWithCustomer(id) {\n  try {\n    const order = await api.order(id);\n    const customer = await api.customer(order.customerId);\n    return { order, customer };\n  } catch (error) {\n    throw new Error('Order ' + id + ' could not be loaded', { cause: error });\n  }\n}\n\nasync function newsOrNothing() {\n  try {\n    return await api.news();\n  } catch (error) {\n    console.log('note:', error.message);\n    return null;\n  }\n}\n\nasync function loadPage(id) {\n  const [{ order, customer }, news] = await Promise.all([\n    orderWithCustomer(id),\n    newsOrNothing()\n  ]);\n  console.log('Order', order.id, 'by', customer.name);\n  console.log(news ? news.length + ' news' : 'News are not available');\n}\n\nloadPage(42).catch(error => console.log(error.message, '| because:', error.cause?.message));", task: 'Let `api.customer` fail: `() => Promise.reject(new Error(\'404\'))`. Which message appears, and where does the reason come from?' } },
      { lines: { title: 'Who does what', lang: 'js', rows: [
        ['orderWithCustomer', 'A chain. Translates the error, because it knows which order it was.'],
        ['newsOrNothing', 'Optional. Repairs: notes the error and returns `null`.'],
        ['loadPage', 'Runs both side by side.'],
        ['.catch at the very end', 'Tells the user.']
      ] } }
    ],
    mistakes: [
      { wrong: '`await` starts the request.', right: 'The call starts it. `await` only waits.' },
      { wrong: 'There is a `Promise.all`, so there is no waterfall.', right: 'Look whether something waits for a stranger afterwards.' },
      { wrong: '`list.forEach(async …)`', right: '`Promise.all(list.map(…))`, or `for…of`.' },
      { wrong: '`return promise` inside `try`.', right: '`return await promise`, otherwise `catch` hears nothing.' },
      { wrong: '`catch { return []; }`', right: 'Then a failure looks like "no entries". Show the gap and note the error.' },
      { wrong: '`for await` over a list of requests that have already started.', right: 'If one fails early, nobody hears it. Use `Promise.all`.' }
    ],
    say: [
      'A waterfall arises when I wait for something that the next line does not need. I draw what depends on what. Dependent steps become a small function, and Promise.all runs these functions side by side.',
      'For lists I take map with Promise.all, or for…of if the order matters. Never forEach with async, because it throws the promises away.',
      'Inside try I write return await. A catch repairs, translates with cause, or tells the user. It never says nothing. I check the result by the left edges in the Network tab.'
    ],
    follow: [
      ['Should one failure cancel the other requests?', 'If the page cannot do without it, yes, with an `AbortController`. If the parts are independent, no.'],
      ['Is `return await` slower?', 'No, not measurably in modern engines. Inside `try` it is even necessary.'],
      ['How do you avoid the waterfall in Next.js?', 'Start the requests in the Server Component together, and put slow parts into `Suspense`, so that they do not hold up the rest.'],
      ['What happens to an error in a floating promise?', 'It becomes an "unhandled rejection". In the browser you see it in the console, in Node.js the program ends.'],
      ['When do you use `for await`?', 'When values arrive one by one, for example pages of a list or pieces of a long answer. With `break` I stop, and the rest is not loaded.'],
      ['What is the danger of `await` at the top level of a module?', 'Every file that imports it must wait. A slow request there delays the start of the program.']
    ],
    quiz: [
      ['What starts a request: the call or `await`?', 'The call.'],
      ['Three independent requests of 200, 300 and 500 ms. What is the best time?', '500 ms.'],
      ['Why not `forEach` with `async`?', 'It does not wait, and errors are lost.'],
      ['What must you write in `try` when returning a promise?', '`return await`.'],
      ['Which three things may a `catch` do?', 'Repair, translate, tell the user.'],
      ['Where do you see a waterfall?', 'In the Network tab, at the left edges.'],
      ['What does `yield` do?', 'It hands out a value and pauses the function until the next one is asked for.'],
      ['Where is `await` allowed outside of a function?', 'At the top level of an ES module.']
    ],
    takeaways: [
      'Before each `await`: does the next line need it?',
      'Chains into small functions, then side by side.',
      '`map` + `Promise.all` or `for…of`, never `forEach`.',
      '`return await` in `try`.',
      'A `catch` never says nothing.',
      '`for await` is for values that arrive one by one, not for requests that already run.'
    ],
    figures: [
      {
        id: 'fall', viewBox: '0 0 360 220', title: 'Stairs or side by side',
        desc: 'Above: three requests one after the other, together 900 ms. Below: all three begin at the same time, finished after 300 ms.',
        caption: 'The same work. Only the left edges are different.',
        svg: `${T(8, 18, 'one after the other: 900 ms', 'd-bold')}${B(8, 26, 110, 24, 'f-red', '')}${B(122, 52, 110, 24, 'f-red', '')}${B(236, 78, 110, 24, 'f-red', '')}${T(8, 134, 'side by side: 300 ms', 'd-bold')}${B(8, 142, 110, 22, 'f-green', '')}${B(8, 166, 110, 22, 'f-green', '')}${B(8, 190, 110, 22, 'f-green', '')}`
      },
      {
        id: 'needs', viewBox: '0 0 360 160', title: 'Who needs whom?',
        desc: 'Order leads to customer. News stand alone. Both lead to the page.',
        caption: 'Arrows only where something is really needed.',
        svg: `${B(6, 16, 88, 46, 'f-blue', 'order')}${A('M98 39 H122')}${B(126, 16, 100, 46, 'f-blue', 'customer')}${A('M230 44 L262 66')}${B(6, 98, 88, 46, 'f-yellow', 'news')}${A('M98 121 L262 92')}${B(266, 54, 88, 50, 'f-green', 'page')}`
      }
    ],
    demos: [
      {
        title: 'Plan the requests',
        intro: 'Order 200 ms, customer 200 ms (needs the order), news: you set the time.',
        markup: `<div class="demo-controls"><label>News take <input type="range" class="wf-n" min="100" max="800" step="50" value="300"> <span class="wf-v"></span></label><label>Plan <select class="wf-p"><option value="0">all one after the other</option><option value="1">order and news together, then customer</option><option value="2">chain beside news</option></select></label></div><div class="demo-stage"><p>Finished after <b class="wf-t"></b> ms</p></div><p class="demo-readout wf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.wf-n').value, p = +$('.wf-p').value, t = [400 + n, Math.max(200, n) + 200, Math.max(400, n)]; $('.wf-v').textContent = n + ' ms'; G.put($('.wf-t'), t[p]); G.put($('.wf-r'), p === 0 ? 'Everybody waits for everybody.' : p === 1 ? (n > 200 ? 'The customer waits for the news without needing them: ' + (t[1] - t[2]) + ' ms lost.' : 'Good only by chance, because the news are quick.') : 'The best possible: the longest chain decides.'); }
          $('.wf-n').addEventListener('input', draw); $('.wf-p').addEventListener('change', draw); draw();
        },
        read: 'Set the news to 100 ms. Then plan 2 and plan 3 are equally fast. This is why nobody notices the mistake during development.'
      },
      {
        title: 'Find the mistake',
        intro: 'What is wrong here?',
        markup: `<div class="demo-stage"><div class="fm-q"></div></div><div class="demo-controls"><button type="button" data-a="0">Waterfall</button><button type="button" data-a="1">Error is lost</button><button type="button" data-a="2">All right</button><button type="button" class="fm-n">Next</button></div><p class="demo-readout fm-r" aria-live="polite"></p>`,
        css: '.fm-q{white-space:pre-wrap;font-family:ui-monospace,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s), K = ['a waterfall', 'an error is lost', 'all right'];
          const Q = [['const user = await getUser();\nconst news = await getNews();', 0, 'News do not need the user.'], ['const user = await getUser();\nconst cart = await getCart(user.id);', 2, 'The cart needs the id of the user.'], ['try { return save(data); }\ncatch (e) { showError(e); }', 1, 'return await is missing, so showError never runs.'], ['list.forEach(async x => { await send(x); });', 1, 'Nobody waits, and nobody hears a failure.'], ['try { return await getOrders(); }\ncatch { return []; }', 1, 'A broken server looks like "no orders".'], ['await Promise.all(list.map(send));', 2, 'Side by side, and a failure is passed on.']];
          let at = 0;
          function draw() { G.put($('.fm-q'), Q[at][0]); G.put($('.fm-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.fm-r'), (+b.dataset.a === a ? 'Right. ' : 'No: ' + K[a] + '. ') + w); });
          $('.fm-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'These six pieces of code appear in nearly every code review.'
      }
    ],
    prereqs: [['async-js', 'promises and `await`'], ['promise-combinators', '`all` and `allSettled`'], ['devtools', 'the Network tab']],
    related: ['promise-combinators', 'async-errors-boundaries', 'gssp-to-app-router', 'lcp-38s-nextjs-pdp', 'event-loop'],
    staff: [
      'Give optional parts a time limit or let them come later: a hanging extra must not hold up the page.',
      'Count the requests: at the same time is not free for browser, server and database.',
      'Use lint rules for floating promises and a test with silent requests for waterfalls.',
      'Check that your logger writes message, stack and cause, and not `{}`.'
    ],
    sources: [
      ['MDN: async function', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function'],
      ['MDN: await', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await'],
      ['MDN: Error: cause', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause'],
      ['ESLint: no-return-await (deprecated)', 'https://eslint.org/docs/latest/rules/no-return-await'],
      ['typescript-eslint: no-misused-promises', 'https://typescript-eslint.io/rules/no-misused-promises/'],
      ['typescript-eslint: no-floating-promises', 'https://typescript-eslint.io/rules/no-floating-promises/'],
      ['Chrome DevTools: Network features reference', 'https://developer.chrome.com/docs/devtools/network/reference'],
      ['MDN: for await...of', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of']
    ],
    portal: {
      good: ['Before each `await`: does the next line need this value? Put dependent requests into a chain of their own and run it beside the others with `Promise.all`.', 'Inside `try` write `return await`, never `return` from `finally`, and let each `catch` repair, translate with `cause`, or pass on.'],
      code: { lang: 'js', tags: ['javascript', 'async', 'errors'], src: "const orderWithCustomer = async id => {\n  const order = await getJson(`/api/orders/${id}`);\n  const customer = await getJson(`/api/customers/${order.customerId}`);\n  return { order, customer };\n};\nconst [{ order, customer }, news] = await Promise.all([\n  orderWithCustomer(id),\n  getJson('/api/news')\n]);" }
    }
  });
})();
