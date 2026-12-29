(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('rest-vs-graphql-frontend', {
    schema: 3,
    id: 'rest-vs-graphql-frontend',
    track: 'design',
    order: 7,
    level: 'Easy',
    title: 'REST vs GraphQL from the frontend point of view',
    concepts: ['api', 'architecture', 'caching', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain both ways to ask a server for data, show the same screen with each, and say when you would choose which.',
    ask: ['What are **REST** and **GraphQL** in simple words?', 'What are **over-fetching** and **under-fetching**?', 'How do **errors** differ, and what does a status of `200` tell you?', 'Why is **caching** different?', 'When would you choose which one?'],
    plain: 'Your page needs data from a server. Who decides which fields come back: the server or your page?',
    start: {
      know: 'You load data with `fetch` and know JSON.',
      need: 'Both ways use the same tools underneath: HTTP and JSON. So GraphQL is not a new network. It is a different **agreement** on how to ask.'
    },
    words: [
      ['API', 'The agreed way in which programs talk to each other.'], ['REST', 'Each thing has an address. The server decides what the answer looks like.'], ['Endpoint', 'One address of an API.'], ['GraphQL', 'One address. The client writes which fields it wants.'], ['Schema', 'The list of everything one can ask for, with types.'], ['Query', 'A question that only reads.'], ['Mutation', 'A question that changes something.'], ['Over-fetching', 'More data comes than you need.'], ['Under-fetching', 'Too little comes, so you must ask again.'], ['Resolver', 'The function on the server that fetches one field.'],
      ['Fragment', 'A named piece of a query that you can use again.']
    ],
    big: [
      { figure: 'two' },
      { table: { title: 'Compared', head: ['', 'REST', 'GraphQL'], rows: [['Addresses', 'Many: `/products/7`', 'One: `/graphql`'], ['Who chooses the fields?', 'The server', 'The client'], ['Reading', '`GET`', 'A query, usually by `POST`'], ['Error', 'In the status: 404, 500', 'In the body: `errors`'], ['Cache of the browser', 'Works by itself', 'Not by itself']] } }
    ],
    lesson: [
      {
        title: 'REST',
        body: [
          { word: ['API', 'In our case: which addresses are there, and what do they answer?'] },
          { word: ['REST', 'Things have addresses, and the HTTP method says what should happen.'] },
          { word: ['Endpoint', '`/products/7` is one.'] },
          { table: { title: 'One address, several methods', head: ['Request', 'Meaning'], rows: [['`GET /products`', 'Give me all products'], ['`GET /products/7`', 'Give me product 7'], ['`POST /products`', 'Create a new one'], ['`PATCH /products/7`', 'Change something in product 7'], ['`DELETE /products/7`', 'Delete product 7']] } },
          { think: { q: 'What is the advantage of clear addresses?', a: 'The browser and the CDN can store answers by address. And in the Network tab you see at once what was asked.' } }
        ]
      },
      {
        title: 'Too much and too little',
        body: [
          'We build a screen: the name of a product, and the names of the people who reviewed it. With simple REST:',
          { code: { label: 'three rounds', lang: 'js', src: "const product = await get('/products/7');              // name, but also 30 other fields\nconst reviews = await get('/products/7/reviews');     // contains only the id of the person\nconst people = await Promise.all(\n  reviews.map(r => get('/users/' + r.userId))        // one request for each person\n);" } },
          { word: ['Over-fetching', 'Of the 30 fields, we need one.'] },
          { word: ['Under-fetching', 'The names are missing in the reviews. So a second and a third round is necessary.'] },
          'Under-fetching is usually the worse one: each round costs a whole trip to the server. On a phone, that can be 200 ms each.',
          { demo: 0 },
          { think: { q: 'Must REST always be like this?', a: 'No. The server can offer `?fields=name`, or an endpoint of its own for this screen that returns everything together. Then REST needs only one round too.' } }
        ]
      },
      {
        title: 'GraphQL',
        body: [
          { word: ['GraphQL', 'You write down the shape that you want. The answer has exactly this shape.'] },
          { word: ['Query', 'It looks like JSON without values:'] },
          { lines: { title: 'One question for the whole screen', lang: 'graphql', rows: [
            ['query Product($id: ID!) {', 'A name for the query, and a variable. `!` means: must be there.'],
            ['  product(id: $id) {', 'Give me the product with this id.'],
            ['    name', 'Of it, only the name.'],
            ['    reviews { text user { name } }', 'And for each review the text and the name of the person.'],
            ['  }', 'The end of the product.'],
            ['}', 'The end of the query.']
          ] } },
          { word: ['Schema', 'It says which fields exist. From it, tools can make TypeScript types, so that your editor knows each field.'] },
          { word: ['Mutation', 'For changes. It starts with `mutation` instead of `query`.'] },
          'And how is it sent? With the normal `fetch`:',
          { code: { label: 'sending', lang: 'js', src: "const res = await fetch('/graphql', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ query, variables: { id: '7' } })\n});\nconst { data, errors } = await res.json();" } },
          { think: { q: 'Tomorrow the screen also needs the price. What do you change with GraphQL?', a: 'You add the word `price` to the query. The server does not need to be changed if the field is in the schema.' } }
        ]
      },
      {
        title: 'Fragments: each part says what it needs',
        body: [
          'A page has a header, a price box and a list of reviews. Each part needs other fields of the same product. If one large query stands at the top, it soon contains fields that nobody uses any more.',
          { word: ['Fragment', 'It belongs to a **type** and lists fields. A query can put it in with three dots.'] },
          { lines: { title: 'One fragment per component', lang: 'graphql', rows: [
            ['fragment PriceBox on Product {', 'The name, and the type for which it is meant.'],
            ['  price', 'The price box needs these two fields.'],
            ['  currency', 'They stand in the same file as the component.'],
            ['}', 'The end of the fragment.'],
            ['query Page($id: ID!) {', 'The one query of the page.'],
            ['  product(id: $id) {', 'Fetch the product.'],
            ['    name', 'What the page itself needs.'],
            ['    ...PriceBox', 'And everything that the price box says it needs.'],
            ['  }', 'The end of the product.'],
            ['}', 'One request, although several parts have asked.']
          ] } },
          'The advantage: if the price box suddenly needs the old price, you change **one** file. Nobody has to look for the query of the page. And if you delete the box, its fields disappear too.',
          'There is a second kind for lists with different things. A search finds products and people:',
          { code: { label: 'an inline fragment', lang: 'graphql', src: "search(text: \"pen\") {\n  __typename\n  ... on Product { name price }\n  ... on User { name city }\n}", notes: ['**`__typename`** says for each hit what it is. With it, your code decides which component to show.'] } },
          { think: { q: 'Two fragments both ask for `name`. Does the server send it twice?', a: 'No. The fields are put together. `name` appears once in the answer.' } }
        ]
      },
      {
        title: 'Errors',
        body: [
          'With REST you look at the status: 200 is good, 404 not found, 500 server error.',
          'With GraphQL, the status can be **200 although something went wrong**. Often a part is even there and another part is missing:',
          { code: { label: 'half an answer', lang: 'json', src: '{\n  "data": {\n    "product": { "name": "Pen", "reviews": null }\n  },\n  "errors": [\n    { "message": "Reviews are not available", "path": ["product", "reviews"] }\n  ]\n}', notes: ['**`path`** says which part is missing.'] } },
          { play: { id: 'err', title: 'Try it: read an answer', wait: 100, js: "function read(body) {\n  if (body.data == null) throw new Error(body.errors?.[0]?.message ?? 'Unknown error');\n  return { data: body.data, problems: body.errors ?? [] };\n}\n\nconst half = {\n  data: { product: { name: 'Pen', reviews: null } },\n  errors: [{ message: 'Reviews are not available', path: ['product', 'reviews'] }]\n};\n\nconst { data, problems } = read(half);\nconsole.log(data.product.name);\nconsole.log(data.product.reviews ?? 'no reviews at the moment');\nconsole.log(problems.length, 'problem at', problems[0].path.join('.'));\n\ntry { read({ errors: [{ message: 'Not logged in' }] }); }\ncatch (e) { console.log(e.message); }", task: 'Change `reviews: null` to a list with one review, and delete `errors`. What is printed now?' } },
          { think: { q: 'The reviews are missing, but the product is there. What do you show?', a: 'The product, and in place of the reviews a short message with "Try again". The half that is there is useful.' } }
        ]
      },
      {
        title: 'Changing an API without breaking anything',
        body: [
          'Your page is in the browsers of many people, also an old version that was opened yesterday. So the server cannot simply rename a field. REST and GraphQL solve this differently.',
          { table: { title: 'Two ways to change', head: ['', 'REST', 'GraphQL'], rows: [
            ['Add a field', 'no problem, old pages ignore it', 'no problem, nobody gets it without asking'],
            ['Remove or rename a field', 'a new version: `/v2/products`', 'mark the old field with `@deprecated`, add the new one'],
            ['Who still uses the old field?', 'hard to say', 'the server sees it in the queries'],
            ['The price', 'two versions to look after', 'a schema that slowly grows']
          ] } },
          { code: { label: 'a field that is on its way out', lang: 'graphql', src: "type Product {\n  price: Float @deprecated(reason: \"Use priceInCents\")\n  priceInCents: Int!\n}", notes: ['The editor crosses `price` out. After some months the server counts whether anybody still asks for it. Only then is it removed.'] } },
          'The rule for both: **adding is safe, removing is not**. Even a new value in a list can break something, for example a new order status "on hold" that your `switch` does not know. So always write a `default` case.',
          { think: { q: 'The server makes a field that was always there optional: it can now be `null`. Is that a harmless change?', a: 'Not for the page. `product.name.length` crashes at `null`. For answers, "may be missing now" is a breaking change.' } }
        ]
      },
      {
        title: 'Caching',
        body: [
          'With REST, the browser stores an answer under its address. This works by itself with `Cache-Control`.',
          'With GraphQL, all questions go to the same address, by `POST`. Browsers and CDNs do not store that. So a library in the browser takes over, such as Apollo Client, urql or Relay.',
          { figure: 'norm' },
          'Such a library remembers **each thing once**, under its type and id. If you change the price of product 7, it changes everywhere on the page.',
          'If the server needs a CDN: queries can be registered in advance under a short name and be called by `GET`. This is called **persisted queries**.',
          { think: { q: 'A public page with news, read by millions, always the same. REST or GraphQL?', a: 'REST fits very well: a simple `GET` that every CDN can store.' } }
        ]
      },
      {
        title: 'What it costs, and choosing',
        body: [
          { word: ['Resolver', 'On the server, somebody has to fetch each field. The work does not disappear, it moves.'] },
          'Two dangers on the server that you should be able to name:',
          { list: ['**Many small reads:** 50 reviews can lead to 50 database questions for the names. The server has to collect them into one.', '**Questions that are too large:** a client could nest endlessly. So the server needs a limit.'] },
          { table: { title: 'When which one?', head: ['Situation', 'Leaning towards'], rows: [['Many different screens and apps, deeply nested data', 'GraphQL'], ['Simple data, small team', 'REST'], ['Public, should be cached well', 'REST'], ['Files, pictures', 'REST'], ['One Next.js app with its own server', 'Often neither: Server Components read the data directly']] } },
          { demo: 1 },
          { think: { q: 'Can you have both in one company?', a: 'Yes, that is common. For example, GraphQL for the apps, and REST for files and for partners.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Backend for frontend', body: [
        'With REST you can build a small server of your own between page and services. It collects what one screen needs. So you get one round without GraphQL. The short form is BFF.'
      ] },
      { title: 'Types for REST', body: [
        'GraphQL has types from the beginning. For REST, there is OpenAPI: a description from which you can also make TypeScript types. So this is not a reason for GraphQL alone.'
      ] },
      { title: 'tRPC', body: [
        'If page and server are both written in TypeScript in one project, tRPC is a third way: you call a function on the server, and the types are there by themselves.'
      ] },
      { title: 'Fields that may be missing', body: [
        'If a field with `!` fails, GraphQL makes the whole object around it empty. So fields that can fail should be allowed to be `null`.'
      ] }
    ],
    walk: [
      'The same component twice. First with REST:',
      { code: { label: 'REST with TanStack Query', lang: 'jsx', src: "function Product({ id }) {\n  const { data, error } = useQuery({\n    queryKey: ['product', id],\n    queryFn: async () => {\n      const res = await fetch('/api/products/' + id + '?include=reviews.user');\n      if (!res.ok) throw new Error('Status ' + res.status);\n      return res.json();\n    }\n  });\n\n  if (error) return <p role=\"alert\">Could not be loaded.</p>;\n  if (!data) return <p>Loading…</p>;\n  return <h1>{data.name}</h1>;\n}", notes: ['**`?include=…`** is an agreement with this server. It saves the additional rounds.', '**`res.ok`**: with REST the status tells you whether it worked.'] } },
      'And with GraphQL:',
      { code: { label: 'GraphQL with Apollo Client', lang: 'jsx', src: "const PRODUCT = gql`\n  query Product($id: ID!) {\n    product(id: $id) {\n      id\n      name\n      reviews { id text user { id name } }\n    }\n  }\n`;\n\nfunction Product({ id }) {\n  const { data, error } = useQuery(PRODUCT, { variables: { id } });\n\n  if (error) return <p role=\"alert\">Could not be loaded.</p>;\n  if (!data) return <p>Loading…</p>;\n  return <h1>{data.product.name}</h1>;\n}", notes: ['**The query is beside the component.** You see at once what it needs.', '**`id` everywhere**, because the library uses it to recognise things.'] } },
      'You see: for the component, hardly anything changes. The difference is in the question.'
    ],
    mistakes: [
      { wrong: 'GraphQL is always faster.', right: 'It saves rounds in nested screens. A simple cached `GET` is often faster.' },
      { wrong: 'Status 200 means that everything worked.', right: 'With GraphQL, always look at `errors` too.' },
      { wrong: 'REST always loads too much.', right: 'Not with chosen fields or an endpoint for the screen.' },
      { wrong: 'GraphQL cannot be cached.', right: 'Not by the browser itself, but by the library, and with persisted queries also in a CDN.' },
      { wrong: 'GraphQL replaces the database.', right: 'It is only the way of asking. Behind it, the server still fetches the data.' },
      { wrong: 'One large query at the top of the page with the fields of all components.', right: 'A fragment beside each component. So unused fields disappear with the component.' }
    ],
    say: [
      'With REST each thing has an address, and the server decides what is in the answer. With GraphQL there is one address, and the client writes which fields it wants.',
      'REST can lead to over-fetching, or to under-fetching with more round trips. GraphQL solves this with one query. In exchange, errors are in the body even at 200, and the cache of the browser does not work by itself.',
      'For many different clients and nested screens I lean towards GraphQL. For simple, public and easily cached data, REST. Often one well-made REST endpoint for the screen is enough.'
    ],
    follow: [
      ['What is the N+1 problem?', 'One question for the list, and then one more for each entry. In GraphQL it often arises on the server. A collector such as DataLoader makes one question out of it.'],
      ['Would you use GraphQL for a public API?', 'Rather REST: partners know it, and it is easier to limit and to cache.'],
      ['How do you upload a file with GraphQL?', 'Usually not at all. I upload the file by normal HTTP and send only its address in the mutation.'],
      ['How do you update the page after a mutation?', 'If the answer contains the id and the changed fields, the library updates everything by itself. For new entries in a list I have to help.'],
      ['What are fragments for?', 'Each component names the fields it needs. The page puts the fragments together into one query, so there is still only one request.'],
      ['How do you change a GraphQL API?', 'I add the new field, mark the old one with `@deprecated`, watch who still asks for it, and remove it later. A new version of the whole API is not usual.']
    ],
    quiz: [
      ['Who decides about the fields with GraphQL?', 'The client.'],
      ['What is under-fetching?', 'The answer is not enough, so another round is needed.'],
      ['Where do you find errors with GraphQL?', 'In `errors` in the body.'],
      ['Why does the browser cache not help with GraphQL by itself?', 'The questions go by `POST` to one address.'],
      ['What does a resolver do?', 'It fetches the value of one field on the server.'],
      ['What do you choose for a public page that is the same for everybody?', 'REST, because a CDN can store it easily.'],
      ['What does `... on Product` mean in a query?', 'These fields only if the thing is a product.']
    ],
    takeaways: [
      'REST: many addresses, the server decides. GraphQL: one address, the client decides.',
      'Rounds cost more than bytes.',
      'With GraphQL, read `errors` although the status is 200.',
      'REST uses the browser cache. GraphQL needs a library.',
      'Choose by screens, clients and team. Both together is fine.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 220', title: 'Two ways of asking',
        desc: 'REST: the page asks three addresses. GraphQL: the page asks one address with a list of fields.',
        caption: 'Left the server decides about the form of the answer, right the page does.',
        svg: `${T(86, 18, 'REST', 'd-bold d-mid')}${T(274, 18, 'GraphQL', 'd-bold d-mid')}${B(30, 28, 112, 40, 'f-grey', 'page')}${B(218, 28, 112, 40, 'f-grey', 'page')}${['/products/7', '/reviews', '/users/3'].map((t, i) => B(6 + i * 0, 100 + i * 40, 160, 32, 'f-blue', t)).join('')}${A('M86 72 V96')}${A('M274 72 V96')}${B(194, 100, 160, 32, 'f-purple', '/graphql')}${B(194, 140, 160, 72, 'f-green', 'name, reviews,', 'names of the people')}`
      },
      {
        id: 'norm', viewBox: '0 0 360 180', title: 'Each thing is stored once',
        desc: 'The list and the detail page both point to Product:7 in the store. If its price changes, both show the new one.',
        caption: 'One change, and every place on the page is right.',
        svg: `${B(6, 20, 120, 50, 'f-grey', 'list')}${B(6, 108, 120, 50, 'f-grey', 'detail page')}${B(210, 58, 144, 64, 'f-green', 'Product:7', 'Pen, price 12')}${A('M130 45 L206 78')}${A('M130 133 L206 102')}`
      }
    ],
    demos: [
      {
        title: 'How long does the screen take?',
        intro: 'Product, reviews and the names of the people. Choose the way and the length of a trip.',
        markup: `<div class="demo-controls"><label>Way <select class="rg-w"><option value="3">simple REST</option><option value="1r">REST with include</option><option value="1g">GraphQL</option></select></label><label>One trip <input type="range" class="rg-t" min="20" max="300" step="20" value="200"> <span class="rg-v"></span></label></div><div class="demo-stage"><p>Rounds one after the other: <b class="rg-n"></b></p><p>Waiting time: <b class="rg-ms"></b> ms</p></div><p class="demo-readout rg-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = $('.rg-w').value, t = +$('.rg-t').value, n = w === '3' ? 3 : 1; $('.rg-v').textContent = t + ' ms'; G.put($('.rg-n'), n); G.put($('.rg-ms'), n * t); G.put($('.rg-r'), w === '3' ? 'Product, then reviews, then people. Each step needs the one before.' : w === '1r' ? 'The server sends everything together. REST can do this if it is built for it.' : 'One question names everything. The server collects it.'); }
          $('.rg-w').addEventListener('change', draw); $('.rg-t').addEventListener('input', draw); draw();
        },
        read: 'We count only the trips. In fact, the product and its reviews could also be asked at the same time, then it would be two rounds.'
      },
      {
        title: 'What would you choose?',
        intro: 'There is often more than one answer. The reason counts.',
        markup: `<div class="demo-stage"><b class="rc-q"></b></div><div class="demo-controls"><button type="button" data-a="REST">REST</button><button type="button" data-a="GraphQL">GraphQL</button><button type="button" class="rc-n">Next</button></div><p class="demo-readout rc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['A phone app, a website and a TV app show the same data in very different ways', 'GraphQL', 'Each one asks exactly for its fields.'], ['Upload and download of files', 'REST', 'Files fit normal HTTP.'], ['A to-do app by two people', 'REST', 'Few kinds of data. GraphQL would only be more work.'], ['A dashboard with 12 nested areas that change every week', 'GraphQL', 'New fields without a new endpoint.'], ['Weather data for unknown partners', 'REST', 'Everybody knows it, and it is easy to cache.']];
          let at = 0;
          function draw() { G.put($('.rc-q'), Q[at][0]); G.put($('.rc-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.rc-r'), (b.dataset.a === a ? 'I would lean the same way. ' : 'Possible, but I lean towards ' + a + '. ') + w); });
          $('.rc-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Never say "X is better". Say: "In this situation X, because …"'
      }
    ],
    prereqs: [['async-js', '`fetch` and `await`'], ['js-objects-arrays', 'objects and JSON'], ['http-caching-etag', 'how answers are stored']],
    related: ['offset-vs-cursor-pagination', 'frontend-api-client', 'http-caching-etag', 'news-feed-client-data-layer', 'realtime-polling-sse-ws'],
    staff: [
      'Treat the schema or API description as a product with owners and review.',
      'Name every operation and log errors per field.',
      'Allow only registered documents in first-party apps.',
      'Move one screen first and compare measurements.'
    ],
    sources: [
      ['GraphQL over HTTP (working draft)', 'https://http-spec.graphql.org/draft/'],
      ['graphql.org: Serving over HTTP', 'https://graphql.org/learn/serving-over-http/'],
      ['graphql.org: Caching', 'https://graphql.org/learn/caching/'],
      ['graphql.org: Security', 'https://graphql.org/learn/security/'],
      ['graphql.org: File uploads', 'https://graphql.org/learn/file-uploads/'],
      ['graphql.org: Schema design and versioning', 'https://graphql.org/learn/schema-design/'],
      ['RFC 9110: HTTP Semantics', 'https://www.rfc-editor.org/rfc/rfc9110'],
      ['RFC 10008: The HTTP QUERY Method', 'https://www.rfc-editor.org/rfc/rfc10008'],
      ['RFC 9745: The Deprecation header', 'https://www.rfc-editor.org/rfc/rfc9745'],
      ['RFC 8594: The Sunset header', 'https://www.rfc-editor.org/rfc/rfc8594'],
      ['Apollo Client: caching overview', 'https://www.apollographql.com/docs/react/caching/overview'],
      ['DataLoader', 'https://github.com/graphql/dataloader'],
      ['openapi-typescript', 'https://openapi-ts.dev/introduction'],
      ['GraphQL Code Generator', 'https://the-guild.dev/graphql/codegen/docs/getting-started'],
      ['tRPC documentation', 'https://trpc.io/docs'],
      ['React: Server Components', 'https://react.dev/reference/rsc/server-components'],
      ['GraphQL: Queries, fragments', 'https://graphql.org/learn/queries/']
    ],
    portal: { good: ['REST fixes shapes per address and uses HTTP caching and status codes; GraphQL lets the client choose fields, at the price of server cost control and care with caching.', 'Read `errors` as well as the status, batch resolvers, and use persisted documents over `GET` when caching matters.'], code: { lang: 'js', tags: ['api', 'graphql', 'errors'], src: 'const body = await res.json();\nif (body.data == null) throw new Error(body.errors?.[0]?.message ?? \'HTTP \' + res.status);\nreturn { data: body.data, errors: body.errors ?? [] };' } },
  });
})();
