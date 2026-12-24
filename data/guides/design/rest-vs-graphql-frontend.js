(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the browser on the left, the server on the right, a running count below.
  const fr = (head, br, sv, ask, ans, count, k = 'd-dim') => `${T(360, 20, head, 'd-bold d-mid')}${T(105, 48, 'browser', 'd-dim d-mid')}${T(615, 48, 'server', 'd-dim d-mid')}
    ${B(12, 58, 186, 100, br[0], ...br[1])}${B(522, 58, 186, 100, sv[0], ...sv[1])}${ask ? A('M204 88 H514') + T(360, 80, ask, M + ' d-mid') : ''}${ans ? A('M516 132 H206', '-good') + T(360, 124, ans, M + ' d-mid') : ''}${T(360, 188, count, k + ' d-mid')}`;

  registerGuide('rest-vs-graphql-frontend', {
    schema: 2,
    id: 'rest-vs-graphql-frontend', track: 'design', order: 7, level: 'Easy',
    title: 'REST vs GraphQL from the frontend point of view',
    concepts: ['api', 'architecture', 'caching', 'performance'],
    verified: '2026-12-24',
    goal: 'The costume store of a theatre wants one screen: every costume, the play it belongs to, and who has borrowed it. You can build it with REST or with GraphQL, and both work. By the end of this guide you will be able to show the requests and answers of both, count what they cost, say how each one handles errors, caching, types and change, and choose for a given team without taking a side.',
    question: ['REST vs GraphQL from the frontend point of view.'],
    ask: [
      'What are **REST** and **GraphQL** in plain words?',
      'What are **over-fetching** and **under-fetching**, and how can each style solve them?',
      'How do **errors** differ, and what does a status of `200` tell you?',
      'Why is **caching** different, and what can be done about it?'
    ],
    plain: 'A screen needs some facts from a server. Who decides which facts travel: the server, which offers fixed addresses, or the screen, which writes down what it wants? And what does each choice cost later?',
    expects: [
      'That you compare **trade-offs** and do not name one winner.',
      'That you can show a **REST fix** for over-fetching, not only a GraphQL one.',
      'That you check the `errors` list of GraphQL, not only the HTTP status.',
      'That you can explain why a plain GraphQL `POST` misses the **HTTP cache**.',
      'That you know the **server costs** of flexible queries.'
    ],
    words: [
      ['API', 'The set of requests that a server understands, and the answers it gives.'],
      ['REST', 'A style of API built on addresses for things, such as `/plays/p1`, and on the HTTP methods such as `GET` and `POST`.'],
      ['GraphQL', 'A language for asking: the client writes down which fields it wants, usually sent to one address.'],
      ['Endpoint', 'One address that the server answers, together with its method.'],
      ['Over-fetching', 'Receiving fields that the screen does not use.'],
      ['Under-fetching', 'One answer is not enough, so the screen has to ask again.'],
      ['Round trip', 'One journey to the server and back. Requests that wait for each other add up round trips.'],
      ['Schema', 'The written list of all types and fields that the API offers.'],
      ['Query', 'In GraphQL, a request that only reads.'],
      ['Mutation', 'In GraphQL, a request that changes something.'],
      ['Resolver', 'A server function that produces the value of one field.'],
      ['BFF (backend for frontend)', 'A small server layer that builds answers for one particular app or screen.'],
      ['Normalised cache', 'A client-side store that keeps each object once, under its type and id.'],
      ['Persisted document', 'A query stored on the server beforehand, so that the client sends only its short id.']
    ],
    prereqs: [['http-caching-etag', 'what `ETag`, `304` and `Cache-Control` do'], ['frontend-api-client', 'how a frontend calls a server and reads the answer'], ['async-js', '`fetch`, promises and `await`']],
    analogy: {
      title: 'the wardrobe keeper',
      paras: [
        'You are dressing a show and you ask the wardrobe keeper for information. One keeper has **ready-made sheets**: a sheet of all costumes, a card for each play, a card for each actor. You ask for a sheet by its name. It is quick to hand out, and copies of a sheet can lie around for the next person. But a sheet shows everything on it, and to learn who has a gown you may need a second card.',
        'The other keeper takes a **written order**: "for every costume give me name, size, play title and borrower name." You get exactly that, in one go. But now the keeper has to read each order, find the pieces, and refuse orders that would empty the whole store. And a sheet made for your order is of little use to the next person. The first keeper is REST, the second is GraphQL.'
      ]
    },
    figures: [
      {
        id: 'shapes', viewBox: '0 0 720 250', title: 'Many addresses, or one address and a question',
        desc: 'Left, REST: three separate addresses, costumes, plays with an id and people with an id, each giving a fixed shape. Right, GraphQL: one address, graphql, that receives a written query with the wanted fields: costume name and size, play title and borrower name.',
        caption: 'In REST the **server** fixes the shape behind each address. In GraphQL the **client** writes the shape into the request.',
        svg: `${T(175, 24, 'REST', 'd-title d-mid')}${T(540, 24, 'GraphQL', 'd-title d-mid')}${L('M356 10 V240', ' d-dash')}
          ${[['GET /costumes', 'all fields of 12 costumes'], ['GET /plays/p1', 'all fields of one play'], ['GET /people/u1', 'all fields of one person']].map(([a, b], i) => B(16, 40 + i * 66, 320, 54, 'f-blue', [a, 'd-mono'], [b, S])).join('')}
          ${B(380, 40, 324, 40, 'f-purple', ['POST /graphql', 'd-mono'])}${A('M542 82 V98')}${R(380, 102, 324, 130, 'f-grey')}${['costumes {', '  name  size', '  play { title }', '  borrower { name }', '}'].map((s, i) => T(398 + (i && i < 4 ? 20 : 0), 126 + i * 23, s.trim(), 'd-mono')).join('')}`
      },
      {
        id: 'waterfall', viewBox: '0 0 720 270', title: 'Three waves against one',
        desc: 'A time line to scale from 0 to 304 milliseconds, with 100 milliseconds of added delay per request and at most six connections. Plain REST needs three waves: first the list of costumes until 101 ms, then six of the seven detail requests until about 203 ms, then the seventh until 304 ms. GraphQL answers in one request, at 101 ms. A screen endpoint of the REST server answers at 102 ms.',
        caption: 'Drawn to scale. Requests that **wait for each other** cost time, not their number alone.',
        svg: `${[0, 100, 200, 300].map(v => `${L(`M${150 + v * 1.75} 36 V224`, ' d-dash')}${T(150 + v * 1.75, 28, v + ' ms', S + ' d-mid')}`).join('')}
          ${T(12, 62, 'plain REST', 'd-bold')}${R(150, 46, 177, 22, 'f-blue')}${T(238, 62, '/costumes', s0 + ' d-mid')}${R(327, 74, 178, 22, 'f-cyan')}${T(416, 90, '6 requests at once', s0 + ' d-mid')}${R(505, 102, 177, 22, 'f-yellow')}${T(593, 118, 'the 7th waits', s0 + ' d-mid')}
          ${T(12, 172, 'GraphQL', 'd-bold')}${R(150, 156, 177, 22, 'f-purple')}${T(238, 172, '1 request', s0 + ' d-mid')}${T(12, 210, 'screen endpoint', 'd-bold')}${R(150, 194, 179, 22, 'f-green')}${T(238, 210, '1 request', s0 + ' d-mid')}
          ${T(360, 254, 'medians: 304, 101 and 102 ms', S + ' d-mid')}`
      },
      {
        id: 'bytes', viewBox: '0 0 720 300', title: 'Bytes of the answer bodies',
        desc: 'Bars drawn to scale. Without compression: plain REST 5,836 bytes in eight answers, REST with fields and include 1,207, a screen endpoint 1,024, GraphQL 1,219. With gzip compression: plain REST 1,880, fields and include 342, screen endpoint 326, GraphQL 349.',
        caption: 'The big gap is between **everything** and **only what the screen shows**. REST can close it too. Compression shrinks it but does not remove it.',
        svg: `${T(12, 20, 'body bytes, uncompressed', 'd-title')}${[['plain REST (8)', 5836, 'f-blue'], ['fields + include', 1207, 'f-green'], ['screen endpoint', 1024, 'f-green'], ['GraphQL', 1219, 'f-purple']].map(([n, v, c], i) => { const y = 32 + i * 28, w = +(v * 0.078).toFixed(1); return `${T(12, y + 15, n, s0)}${R(160, y, w, 18, c)}${T(168 + w, y + 14, v.toLocaleString('en-GB'), s0)}`; }).join('')}
          ${T(12, 172, 'body bytes, gzip', 'd-title')}${[['plain REST (8)', 1880, 'f-blue'], ['fields + include', 342, 'f-green'], ['screen endpoint', 326, 'f-green'], ['GraphQL', 349, 'f-purple']].map(([n, v, c], i) => { const y = 184 + i * 28, w = +(v * 0.078).toFixed(1); return `${T(12, y + 15, n, s0)}${R(160, y, w, 18, c)}${T(168 + w, y + 14, v.toLocaleString('en-GB'), s0)}`; }).join('')}`
      },
      {
        id: 'reads', viewBox: '0 0 720 210', title: 'Database reads behind one query',
        desc: 'Without batching, one query for 12 costumes makes 20 reads: 1 for the list, 12 for plays and 7 for borrowers. With batching it makes 3 reads: one for the costumes, one for all plays at once and one for all people at once.',
        caption: 'One request from the browser can still be **20 questions** to the database. Batching makes it **3**.',
        svg: `${T(12, 24, 'without batching: 20 reads', 'd-title')}${R(20, 40, 28, 28, 'f-blue')}${Array.from({ length: 12 }, (_, i) => R(58 + i * 32, 40, 28, 28, 'f-red')).join('')}${Array.from({ length: 7 }, (_, i) => R(452 + i * 32, 40, 28, 28, 'f-orange')).join('')}
          ${T(34, 86, 'list', S + ' d-mid')}${T(248, 86, '12 × one play', S + ' d-mid')}${T(562, 86, '7 × one person', S + ' d-mid')}
          ${T(12, 128, 'with batching: 3 reads', 'd-title')}${B(20, 140, 120, 36, 'f-blue', ['the list', s0])}${B(156, 140, 180, 36, 'f-red', ['all 3 plays', s0])}${B(352, 140, 180, 36, 'f-orange', ['all 4 people', s0])}${T(360, 200, 'the answer to the browser is the same in both', S + ' d-mid')}`
      },
      {
        id: 'caches', viewBox: '0 0 720 270', title: 'Two ways to remember an answer',
        desc: 'Left, an HTTP cache stores whole answers under their address, for example slash costumes and slash screens slash costume-list. The same borrower can sit in several copies. Right, a normalised cache cuts an answer into objects stored once under type and id, such as Costume colon c04 and Person colon u3, and both screens read from these.',
        caption: 'An HTTP cache knows **addresses**. A normalised cache knows **objects**.',
        svg: `${T(175, 22, 'HTTP cache: by address', 'd-title d-mid')}${T(540, 22, 'normalised cache: by id', 'd-title d-mid')}${L('M356 10 V260', ' d-dash')}
          ${B(16, 44, 320, 62, 'f-blue', ['GET /costumes', 'd-mono'], ['a whole answer, borrower inside', S])}${B(16, 118, 320, 62, 'f-blue', ['GET /screens/costume-list', 'd-mono'], ['another copy of the same facts', S])}${T(176, 214, 'works in browser and CDN', 'd-good d-mid')}${T(176, 236, 'a change leaves copies behind', 'd-warn d-mid')}
          ${B(380, 44, 150, 40, 'f-grey', ['list screen', s0])}${B(556, 44, 150, 40, 'f-grey', ['loan desk', s0])}${A('M455 86 L495 118')}${A('M631 86 L591 118')}${B(430, 122, 226, 40, 'f-green', ['Costume:c04', 'd-mono'])}${B(430, 170, 226, 40, 'f-green', ['Person:u3', 'd-mono'])}${T(540, 236, 'one change, every screen', 'd-good d-mid')}${T(540, 256, 'needs ids and setup', 'd-warn d-mid')}`
      }
    ],
    steppers: [{
      id: 'load', viewBox: '0 0 720 200', title: 'One screen, loaded in two ways',
      desc: 'Seven frames with the browser on the left and the server on the right. Frames 1 to 4 show plain REST: the list of costumes, then three play requests and four people requests, eight requests in all. Frames 5 to 7 show GraphQL: one POST with a query, three database reads on the server, and one answer of 1,219 bytes.',
      svg: `<g class="step-frame" data-caption="Step 1: plain REST. The browser asks for the list of costumes. It knows only this one address so far.">${fr('plain REST', ['f-blue', [['wants the', s0], ['costume list', s0]]], ['f-grey', [['12 costumes', s0]]], 'GET /costumes', '', 'requests: 1')}</g>
        <g class="step-frame" data-caption="Step 2: the answer has 4,579 bytes and every field of every costume. It holds play ids and borrower ids, but no titles and no names.">${fr('plain REST', ['f-yellow', [['has ids only', s0], ['p1, u4, ...', M]]], ['f-grey', [['sent all fields', s0]]], '', '200 · 4,579 bytes', 'requests: 1 · still no names', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: only now does the browser know which plays and people to ask for. It sends three play requests and four people requests. That is the second wave, and with six connections one request waits for a third.">${fr('plain REST', ['f-blue', [['asks again', s0]]], ['f-grey', [['3 plays', s0], ['4 people', s0]]], 'GET /plays/p1 ... /people/u4', '', 'requests: 1 + 7 = 8', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: all answers are in. The browser joins them itself and draws the screen. In the lab this took 304 ms with 100 ms of delay per request.">${fr('plain REST', ['f-green', [['joins and', s0], ['draws', s0]]], ['f-grey', [['done', s0]]], '', '7 × 200', '8 requests · 5,836 body bytes · 304 ms')}</g>
        <g class="step-frame" data-caption="Step 5: GraphQL. The browser sends one query that names the fields of the screen, including the play title and the borrower name.">${fr('GraphQL', ['f-purple', [['writes what', s0], ['it needs', s0]]], ['f-grey', [['reads the query', s0]]], 'POST /graphql  { costumes ... }', '', 'requests: 1')}</g>
        <g class="step-frame" data-caption="Step 6: the server does the joining now. With batching it reads the costumes, then all plays at once, then all people at once: three reads.">${fr('GraphQL', ['f-grey', [['waits', S]]], ['f-orange', [['3 reads', 'd-bold'], ['costumes, plays,', S], ['people', S]]], '', '', 'the joining has moved to the server', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: one answer in the shape of the question, 1,219 bytes, after 101 ms. A REST endpoint made for this screen reaches the same result.">${fr('GraphQL', ['f-green', [['draws', s0]]], ['f-grey', [['done', s0]]], '', '200 · 1,219 bytes', '1 request · 1,219 body bytes · 101 ms', 'd-good')}</g>`
    }],
    bigPicture: [
      'Both REST and GraphQL usually travel over HTTP and carry JSON. The difference is **who chooses the shape of the answer**.',
      { figure: 'shapes' },
      '**REST** is a style, not a product. Each thing has an address, and you act on it with HTTP methods: `GET` reads, `POST` creates, `PATCH` changes, `DELETE` removes. The answer has whatever fields the server chose. **GraphQL** is a specified query language with a schema. The client sends a document that names fields, and the answer has the same shape as the document.'
    ],
    stepsIntro: ['The theatre keeps 12 costumes from three plays: *Twelfth Night*, *The Tempest* and *Macbeth*. Seven are borrowed, by four people: Ines, Tomasz, Farida and Owen. The screen shows each costume with its size, its play and its borrower. A small Node server offers the same data both ways, and every byte count and answer below comes from running it.'],
    steps: [
      {
        title: 'build the screen with plain REST',
        body: [
          'The server has three kinds of address. `GET /costumes` gives the list, `GET /plays/p1` gives one play, and `GET /people/u1` gives one person. A costume in the list looks like this: its id, name, size, colour, material, `playId`, `borrowerId`, condition, care notes, photo address, shelf, purchase date, price and time of the last change.',
          { stepper: 'load' },
          'The screen needs four of these facts. All the others travel anyway: that is **over-fetching**. And the list has `"playId":"p1"` but no title, so the browser must ask again: that is **under-fetching**. Both happen here at once.',
          'The browser asks for each play and each person only once, so there are 1 + 3 + 4 = **8 requests**. A careless version that asks once per row would send 1 + 12 + 7 = 20.'
        ]
      },
      {
        title: 'count what it costs',
        body: [
          'Numbers beat opinions. The server ran in Node 26 on the same computer as the client, and each request got 100 ms of added delay, so that waiting becomes visible. The client used at most six connections, as a browser does for one host with HTTP/1.1.',
          { figure: 'waterfall' },
          'With HTTP/2 or HTTP/3 the seven detail requests can travel together, so there would be two waves instead of three. The second wave cannot go away, because the browser cannot ask for a play before it knows the id.',
          { figure: 'bytes' },
          { table: { title: 'The same screen, four ways (100 ms delay)', head: ['Way', 'Requests', 'Body bytes', 'With headers', 'Gzip body'], rows: [['Plain REST', '8', '5,836', '7,565', '1,880'], ['REST with `fields` and `include`', '1', '1,207', '1,424', '342'], ['Screen endpoint (BFF)', '1', '1,024', '1,241', '326'], ['GraphQL', '1', '1,219', '1,408', '349']], note: 'Only the answers are counted, not the requests. The sizes belong to this small example and are not a rule.' } },
          'Compression reduces the difference in bytes a great deal. It cannot reduce the waiting of the second wave.'
        ]
      },
      {
        title: 'give REST its own answers',
        body: [
          'GraphQL is not the only way out. REST teams have used three tools for years, and you should name them.',
          'A **fields parameter** lets the client ask for less: `/costumes?fields=id,name,size`. An **include parameter** puts related objects into the same answer: `&include=play,borrower`. Together they gave 1,207 bytes in one request. These parameters are a convention of the API, not part of HTTP, so each API has to build and document them.',
          'A **backend for frontend** is an endpoint made for one screen, here `GET /screens/costume-list`. It returns exactly the rows of the screen, in 1,024 bytes. The price: each new screen may need a new endpoint, and somebody has to write it, test it and remove it later.',
          { callout: { kind: 'staff', paras: ['The honest question is who does the work when a screen changes. With a screen endpoint, a backend change is needed for one more field. With GraphQL, the frontend adds the field itself, if the schema already offers it. If the same team owns both sides, this matters less.'] } }
        ]
      },
      {
        title: 'ask with GraphQL: query, variables, mutation',
        body: [
          'The GraphQL request is a `POST` with a JSON body. Its `query` property holds the text below, and `variables` holds the values.',
          'A **variable** such as `$size` keeps the text fixed while the value changes. Never glue user input into the query text. A **fragment** is a named group of fields. A component can declare its own fields this way.',
          'Changes are **mutations**. To lend the sailor shirt to Farida, the screen sends `lendCostume(input: { costumeId: "c04", personId: "u3" })` and asks for the fields it wants back. In REST the same action might be `PUT /costumes/c04/loan` with `{"personId":"u3"}`.',
          'The `lendCostume` answer in the lab was `{"problem":null,"costume":{"id":"c04","borrower":{"name":"Farida"}}}`. A second attempt on a borrowed gown returned `"problem":"Already borrowed by Ines."`. An expected refusal is part of the data, so the screen can show it next to the form.'
        ]
      },
      {
        title: 'read errors correctly',
        body: [
          'In REST the **status code** carries the news: `200` for success, `404` when there is nothing, `401` or `403` for access, `500` for a server fault. A good API also sends a body that explains, for example with the `application/problem+json` media type.',
          'A GraphQL answer can carry **data and errors together**. When the people service was switched off in the lab, the query still succeeded in part: each `borrower` was `null`, an `errors` array listed one entry per failed field with its `path`, and the status was **200**. So `if (!res.ok)` is not enough.',
          'There is a second trap. A field marked non-null (`Play!`) may not be `null`. When it fails, the `null` moves up to the parent. With the plays table switched off, `play` failed, so the costume had to be `null`, but the list is `[Costume!]!`, so the whole `data` became `null`. One broken field emptied the screen.',
          { table: { title: 'What the status code says', head: ['Case', 'Lab server', 'Comment'], rows: [['Query with a syntax mistake', '400', 'Nothing was run'], ['Unknown field', '422', 'Failed validation'], ['Variable missing', '422', 'Request error'], ['One field failed', '200', '`data` plus `errors`'], ['Mutation sent with `GET`', '405', 'With `Allow: POST`']], note: 'These follow the current draft of GraphQL over HTTP, which the server was written to follow.' } },
          { callout: { kind: 'version', paras: ['**GraphQL over HTTP** is still a working draft. It asks for the media type `application/graphql-response+json`, recommends `422` for validation failures, and suggests a new status `294` for partial success (the lab kept `200`; clients must treat an unknown `294` as `200`).', 'Libraries differ. The package `graphql-http` 1.23.3 answered an unknown field with `400` for the new media type and with `200` for plain `application/json`. Check what your own server does.'] } }
        ]
      },
      {
        title: 'understand the two caches',
        body: [
          'An **HTTP cache** (in the browser or in a CDN) stores an answer under its method and address. So `GET /costumes` with an `ETag` can be checked cheaply: the lab answered the second request with `304` and an empty body.',
          'A GraphQL `POST` looks to that cache like any other `POST` to `/graphql`. A stored answer to a `POST` is not used to answer a later `POST`, so each query goes to your server. (RFC 10008, June 2026, defines a `QUERY` method whose answers may be cached; check support before relying on it.)',
          'The usual remedy is a **persisted document**. At build time the query is registered with the server, and the client sends only its id over `GET`. In the lab the address was 93 characters long, the answer carried an `ETag`, and the repeat request got `304`. If only registered documents are accepted, they are called **trusted documents**, and nobody can send a query of their own.',
          { figure: 'caches' },
          'The second cache lives in the client. Apollo Client, for example, stores each object under `__typename:id`, such as `Costume:c04`. When the mutation returns the new borrower with its id, every screen that shows this costume updates. It does not add a new item to a list by itself. Libraries such as TanStack Query instead store each answer under a **query key**, which is simpler: after a change you mark the affected keys as stale and fetch them again. REST and GraphQL apps can both use it.'
        ]
      },
      {
        title: 'protect the server',
        body: [
          'The freedom of GraphQL is work for the server. The browser sends **one** request, but the server runs a resolver for every field it was asked for.',
          { figure: 'reads' },
          'This is the **N+1 problem**: one read for a list, then one more read per row. The cure is **batching**. A loader collects all ids asked for in one moment and reads them together. In the lab the count fell from 20 to 3. As a frontend developer you cannot fix it in the browser, but you can notice a slow list and ask about it.',
          'A query can also be too big: deeply nested, or with the same field under many names. The defences are a maximum **depth**, a limit on breadth and aliases, a required page size on lists, and a **cost** budget. Trusted documents are stronger still for your own apps. REST needs rate limits too, but each REST endpoint has a known shape.',
          'Long lists need **pagination** in both. GraphQL often uses the connection pattern with `first` and `after`; REST uses `?cursor=` or `?page=`. The neighbour guide *Offset vs cursor pagination, and which one a feed needs* (design/offset-vs-cursor-pagination) explains which to choose.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Uploads, versions and types' },
      '**File uploads.** A photo of a costume is binary data. In REST you send it as `multipart/form-data` or as the raw body. GraphQL has no built-in upload. There is a community convention, the multipart request specification, but the official site advises a **signed upload URL** instead: a mutation returns a short-lived address, the browser sends the file straight to storage, and a second mutation records it.',
      '**Change over time.** GraphQL encourages one evolving schema: add fields freely, and mark old ones `@deprecated(reason: "Use shelf.")`. Tools can show it, but the field keeps working until you remove it, and only usage logs tell you when that is safe. REST can add fields in the same way, or publish `/v2` for a breaking change. HTTP has headers for this: `Deprecation` (RFC 9745) and `Sunset` (RFC 8594).',
      '**Typed clients.** Both can give you TypeScript types, so this is not a GraphQL-only gift. From an OpenAPI description, `openapi-typescript` 7.13 generated `borrowerId: string | null`. From the schema and the query, GraphQL Code Generator produced a type for exactly the fields asked, so reading `colour`, which was not asked for, failed to compile, and so did reading `borrower.name` without a null check. The difference is that the GraphQL types follow each query, and the OpenAPI types follow each endpoint. Each is only as true as its source.',
      { h3: 'Two other answers, in short' },
      '**tRPC** lets a TypeScript client call server functions and takes the types straight from the server code, without a schema file or a generation step. It suits one team that writes both ends in TypeScript. A mobile app in another language cannot use those types.',
      '**React Server Components** read the data on the server while building the page, so that screen needs no public API for reading. An app for phones, a partner or a later client still needs one.'
    ],
    staffIntro: 'A senior answer goes beyond the request format: who owns the contract, what you measure, how to move, and when to mix.',
    staffPoints: [
      { title: 'The schema is a shared product', body: [
        'A GraphQL schema is used by every team that asks questions of it. Who may add a field? Who reviews names? Who removes old ones? Without answers it grows into a pile.',
        'REST has the same questions per endpoint. Decide ownership by domain, review changes, and check in the build that no query in use breaks.'
      ] },
      { title: 'Decide from measurements', body: [
        'Count requests, waves, bytes and time for your own slowest screen. If the screen needs one request and a cache, GraphQL adds little. If many screens stitch five answers together, the case is real.',
        { callout: { kind: 'staff', paras: ['Measure on a slow connection too. On a fast office network two waves are hard to see, and a phone in a train shows them clearly.'] } }
      ] },
      { title: 'Operate it, not just build it', body: [
        'With one address, logs that show only `POST /graphql 200` tell you nothing. Give every operation a name, such as `CostumeList`, log it, and count errors by field. Mask internal messages before they reach the client: the lab returned "people service is down", which a public API should not repeat.',
        'Authorisation belongs in the code behind the resolvers, checked per object, not only at the door.'
      ] },
      { title: 'Mixing is normal', body: [
        'A common shape: a GraphQL layer in front of several REST services, uploads through signed URLs, and public pages on plain cached `GET` endpoints. Or REST everywhere with one screen endpoint where it hurts.',
        'Move one screen first and compare. A rewrite of the whole API at once risks much and proves little.'
      ] }
    ],
    walks: [
      { label: 'client.js: the query and a careful answer reader', lang: 'js',
        code: `// client.js: ask for one screen, and read errors as well as data
const LIST = \`query CostumeList($size: Size) {
  costumes(size: $size) { id ...CostumeRow }
}
fragment CostumeRow on Costume {
  name
  size
  play { title }
  borrower { name }
}\`;

export async function graphql(url, query, variables) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/graphql-response+json, application/json;q=0.9'
    },
    body: JSON.stringify({ query, variables })
  });
  if (!res.headers.get('content-type')?.includes('json')) throw new Error('HTTP ' + res.status);
  const body = await res.json();
  if (body.data == null) throw new Error(body.errors?.[0]?.message ?? 'HTTP ' + res.status);
  return { data: body.data, errors: body.errors ?? [] };
}

export const loadList = url => graphql(url, LIST, { size: 'S' });`,
        notes: [
          '`LIST` is a fixed text. The size travels in `variables`, so the same text serves every size and could be registered as a persisted document.',
          'The `Accept` header names the GraphQL media type first and plain JSON as a fallback, as the draft specification advises when you do not know the server.',
          'A proxy can answer with an HTML page, hence the content type check. No `data` means nothing can be drawn, so the function throws. Data with errors is returned, and the screen decides: show the rows and say that borrower names are missing. For `S` it returns three costumes: c03, c06 and c11.'
        ] },
      { label: 'schema.graphql: the contract', lang: 'graphql',
        code: `# schema.graphql (shortened): types, a query and a mutation
type Costume {
  id: ID!
  name: String!
  size: Size!
  shelf: String!
  play: Play!
  "null when the costume is on the shelf"
  borrower: Person
  storageShelf: String @deprecated(reason: "Use shelf.")
}
enum Size { S M L }
type Play { id: ID! title: String! }
type Person { id: ID! name: String! }

type Query { costumes(size: Size): [Costume!]! }

input LendInput { costumeId: ID! personId: ID! }
type LendPayload { costume: Costume problem: String }
type Mutation { lendCostume(input: LendInput!): LendPayload! }`,
        notes: [
          '`!` means "never null". `borrower` has no `!` because a costume may be on the shelf, and because the people service may fail without taking the row with it.',
          'Choose nullability with care: it is the decision about how far a failure spreads.',
          '`LendPayload` carries both the changed costume and a `problem` text, so an expected refusal is data, not an exception.'
        ] },
      { label: 'resolvers.js: batching with a loader', lang: 'js',
        code: `// resolvers.js: one loader per request turns 20 reads into 3
import DataLoader from 'dataloader';

export function makeContext(db) {
  const plays = new DataLoader(async ids => db.plays([...ids]));
  const people = new DataLoader(async ids => db.people([...ids]));
  return { db, play: id => plays.load(id), person: id => people.load(id) };
}

export const resolvers = {
  Query: {
    costumes: (_, { size }, ctx) =>
      ctx.db.costumes().filter(c => !size || c.size === size)
  },
  Costume: {
    play: (costume, _, ctx) => ctx.play(costume.playId),
    borrower: (costume, _, ctx) =>
      costume.borrowerId ? ctx.person(costume.borrowerId) : null
  }
};`,
        notes: [
          'A resolver receives the parent object, the arguments and a context shared by one request.',
          '`load` does not read at once. It collects the ids asked for in the same turn and then calls the batch function once. The batch function must return results in the order of the ids.',
          'A new loader is made **for each request**. A loader kept for the whole process would also keep its cache, and could show one user the data of another.',
          'This is the core of the server in the lab; the wiring to HTTP and to the schema is left out here.'
        ] },
      { label: 'rest.js: fields, include and a screen endpoint', lang: 'js',
        code: `// rest.js: the REST ways to send less, and to join on the server
const pick = (obj, names) =>
  Object.fromEntries(names.filter(n => n in obj).map(n => [n, obj[n]]));

export function costumeList(url, { costumes, plays, people }) {
  const fields = url.searchParams.get('fields')?.split(',');
  const include = url.searchParams.get('include')?.split(',') ?? [];
  return {
    items: costumes.map(c => {
      const out = fields ? pick(c, fields) : { ...c };
      if (include.includes('play')) out.play = pick(plays[c.playId], ['title']);
      if (include.includes('borrower')) {
        out.borrower = c.borrowerId ? pick(people[c.borrowerId], ['name']) : null;
      }
      return out;
    })
  };
}

export const screenList = ({ costumes, plays, people }) => ({
  items: costumes.map(c => ({
    id: c.id, name: c.name, size: c.size,
    play: plays[c.playId].title,
    borrower: c.borrowerId ? people[c.borrowerId].name : null
  }))
});`,
        notes: [
          'Note that `include` adds only the title and the name. A public API must also decide which fields a caller is **allowed** to ask for, such as a phone number.',
          '`pick` copies only properties that exist. `screenList` is short and clear, but serves one screen.',
          'Each distinct address is its own cache entry: `?fields=id,name` and `?fields=name,id` count as two.'
        ] }
    ],
    demos: [
      {
        title: 'Order the fields yourself',
        intro: 'Tick the fields for the costume screen. The query text and the size of the answer are worked out from the 12 costumes of the story.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="rg-name" checked> name</label><label><input type="checkbox" class="rg-size" checked> size</label><label><input type="checkbox" class="rg-play" checked> play title</label><label><input type="checkbox" class="rg-borrower" checked> borrower name</label></div>
          <div class="demo-stage"><div class="rg-query" role="region" aria-label="The query"></div></div><p class="demo-readout rg-read" aria-live="polite"></p>`,
        css: '.rg-query{white-space:pre-wrap;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const plays = ['Twelfth Night', 'The Tempest', 'Macbeth'];
          const rows = [['Yellow stockings', 'M', 0, 'Owen'], ['Steward coat', 'L', 0, 'Tomasz'], ['Countess gown', 'S', 0, 'Ines'], ['Sailor shirt', 'M', 0, null], ['Magician cloak', 'L', 1, 'Tomasz'], ['Spirit tunic', 'S', 1, 'Farida'], ['Island rags', 'M', 1, null], ['Royal doublet', 'M', 1, null], ['Witch shawl', 'M', 2, 'Farida'], ['King armour', 'L', 2, null], ['Night gown', 'S', 2, 'Ines'], ['Porter apron', 'L', 2, null]];
          function draw() {
            const on = k => $('.rg-' + k).checked;
            const lines = ['id'];
            if (on('name')) lines.push('name');
            if (on('size')) lines.push('size');
            if (on('play')) lines.push('play { title }');
            if (on('borrower')) lines.push('borrower { name }');
            G.put($('.rg-query'), 'query {\n  costumes {\n    ' + lines.join('\n    ') + '\n  }\n}');
            const costumes = rows.map((r, i) => {
              const o = { id: 'c' + String(i + 1).padStart(2, '0') };
              if (on('name')) o.name = r[0];
              if (on('size')) o.size = r[1];
              if (on('play')) o.play = { title: plays[r[2]] };
              if (on('borrower')) o.borrower = r[3] ? { name: r[3] } : null;
              return o;
            });
            const n = JSON.stringify({ data: { costumes } }).length;
            G.put($('.rg-read'), 'Answer body: ' + n.toLocaleString('en-GB') + ' bytes. The plain GET /costumes answer is 4,579 bytes, before any play or person is fetched.');
          }
          root.querySelectorAll('input').forEach(i => i.addEventListener('change', draw));
          draw();
        },
        read: 'With all four ticked the answer is 1,219 bytes, the number in the table. Untick the borrower to see how much one related object costs. The demo computes the JSON here in the page and sends nothing.'
      },
      {
        title: 'Lend the sailor shirt',
        intro: 'Two screens have already loaded their data. Choose how the client remembers answers, then lend the shirt to Farida with a mutation.',
        markup: `<div class="demo-controls"><label>Client cache <select class="lc-kind"><option value="keep">by query key, nothing marked stale</option><option value="refetch">by query key, both queries fetched again</option><option value="norm">normalised by type and id</option></select></label><button type="button" class="lc-lend">Lend to Farida</button><button type="button" class="lc-reset">Reset</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Screen</th><th scope="col">Sailor shirt is with</th></tr></thead><tbody><tr><th scope="row">Costume list</th><td class="lc-a"></td></tr><tr><th scope="row">Loan desk</th><td class="lc-b"></td></tr></tbody></table></div><p class="demo-readout lc-read" aria-live="polite"></p>`,
        css: '.lc-a.is-old,.lc-b.is-old{color:#f87171;font-weight:700}:root[data-theme="light"] .lc-a.is-old,:root[data-theme="light"] .lc-b.is-old{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let lent = false;
          function show(text) {
            const kind = $('.lc-kind').value, old = lent && kind === 'keep';
            for (const c of ['.lc-a', '.lc-b']) {
              const el = $(c);
              G.put(el, !lent ? 'nobody' : old ? 'nobody (out of date)' : 'Farida');
              el.classList.toggle('is-old', old);
            }
            G.put($('.lc-read'), text);
          }
          $('.lc-lend').addEventListener('click', () => {
            if (lent) return show('The shirt is already lent. Press Reset.');
            lent = true;
            const k = $('.lc-kind').value;
            show(k === 'keep' ? '1 request (the mutation). Both screens still show the stored answers.' : k === 'refetch' ? '3 requests: the mutation and two queries again. Both screens are right.' : '1 request. The answer carried Costume c04 and its borrower, so both screens updated.');
          });
          const reset = () => { lent = false; show('Both screens have loaded. Lend the shirt.'); };
          $('.lc-reset').addEventListener('click', reset);
          $('.lc-kind').addEventListener('change', reset);
          reset();
        },
        read: 'This is a model of the idea, not a real library. A real normalised cache updates a list only if the returned objects carry ids that it already holds, and a new item in a list still needs your own update.'
      }
    ],
    mistakes: [
      { wrong: 'GraphQL is faster than REST.', right: 'It can save round trips and bytes for screens that join many things. One simple cached `GET` is often faster. Measure the screen.' },
      { wrong: 'The response is `200`, so everything worked.', right: 'A GraphQL answer can hold `errors` next to `data`. Read both.' },
      { wrong: 'REST always over-fetches.', right: 'Field and include parameters or a screen endpoint send only what is needed.' },
      { wrong: 'GraphQL cannot be cached.', right: 'A `POST` misses the HTTP cache, but persisted documents over `GET` can use it, and client libraries have caches of their own.' },
      { wrong: 'Only GraphQL gives types.', right: 'OpenAPI code generation gives types for REST too.' },
      { wrong: 'One request from the browser means little work on the server.', right: 'Resolvers can make many reads. Batch them and limit query cost.' },
      { wrong: 'Make every field non-null, it is cleaner.', right: 'A failing non-null field empties its parent. Let fields that can fail be nullable.' }
    ],
    say: [
      'I would start from the screen. REST gives each thing an address and lets the server choose the fields. GraphQL has a schema, and the client writes a query with the fields it wants. For a screen that joins costumes, plays and borrowers, plain REST causes over-fetching and a second wave of requests.',
      'REST can fix that with field and include parameters or a backend for the frontend. GraphQL fixes it by design, but moves the work to the server, so I would batch resolvers to avoid N+1 reads and limit depth and cost.',
      'The trade-offs I would name are errors, because GraphQL can return 200 with partial data, and caching, because a POST is not reused by the HTTP cache, so I would use persisted documents over GET. Both can give typed clients.',
      'I would choose by team and product: many different clients and nested screens favour GraphQL; public, cacheable or file-heavy APIs and small teams favour REST. Mixing is fine.'
    ],
    follow: [
      ['A public API for unknown partners: which would you take?', 'I would lean to REST. Partners know HTTP, caching and rate limits per address are easy, and I cannot register their queries in advance. GraphQL can work for public APIs too, as some large ones show, but then cost limits become essential and I accept that work.'],
      ['How do you stop a client from sending a very expensive query?', 'For our own apps, trusted documents: only registered operations run. Otherwise a maximum depth, a limit on aliases and lists, a cost score per field with a budget, and time limits. No single one of these is enough.'],
      ['Your screen shows a list with errors in one column. What do you do?', 'I show the rows that arrived, mark the column as unavailable, and offer to try again. I log the error path. If the failing data is essential, I show an error state for the whole screen instead.'],
      ['Who should own the GraphQL schema?', 'The teams that own the data, with a small shared set of naming rules and a review step. The gateway team, if there is one, runs the platform and does not write every field.'],
      ['How do you remove a field safely?', 'Mark it deprecated with a reason, watch which operations still use it, tell their owners, and remove it when usage is zero. Old mobile apps can keep calling for a long time, so I check versions in the logs.']
    ],
    quiz: [
      ['The list answer has `playId` but no title, so the browser asks again. What is this called?', 'Under-fetching. The answer had too little, so another round trip is needed. It also had unused fields, which is over-fetching.'],
      ['Why is it 8 requests in plain REST and not 20?', 'Because the client asks for each distinct play and person once: 1 list, 3 plays, 4 people. Asking once per row would give 1 + 12 + 7.'],
      ['A query returns status 200 and `data.costumes[0].borrower` is `null`. Is the costume free?', 'Not necessarily. Check `errors` for an entry with a `path` to that field. A failure also shows as `null`.'],
      ['`play: Play!` fails for one costume in `[Costume!]!`. What does the client get?', 'No list at all: the `null` moves up through the non-null costume and list, so `data` is `null`.'],
      ['Why does `POST /graphql` miss the CDN?', 'A cache does not answer a later `POST` from a stored `POST` answer. A persisted document sent with `GET` has an address that can be cached, if the headers allow it.'],
      ['A list query makes 20 database reads for 12 rows. Where is the fix?', 'In the server. A per-request loader reads all plays together and all people together, giving 3 reads.'],
      ['Which gives a type that lacks `colour` when the screen did not ask for it?', 'GraphQL code generation, because it types each operation. OpenAPI types describe the whole answer of an endpoint.']
    ],
    takeaways: [
      'REST fixes the answer shape per address; GraphQL lets the client write it.',
      'Over-fetching wastes bytes; under-fetching wastes round trips, which compression cannot save.',
      'REST has its own remedies: field and include parameters and a backend for the frontend.',
      'A GraphQL answer can hold data and errors together, so read both.',
      'Nullability decides how far a failure spreads.',
      'HTTP caches know addresses; normalised caches know objects.',
      'Flexible queries need batching and cost limits on the server.',
      'Choose by screens, clients and team, and mixing both is normal.'
    ],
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
      ['React: Server Components', 'https://react.dev/reference/rsc/server-components']
    ],
    portal: {
      good: [
        'REST fixes shapes per address and uses HTTP caching and status codes; GraphQL lets the client choose fields, at the price of server cost control and care with caching.',
        'Read `errors` as well as the status, batch resolvers, and use persisted documents over `GET` when caching matters.'
      ],
      code: { lang: 'js', tags: ['api', 'graphql', 'errors'], src: "const body = await res.json();\nif (body.data == null) throw new Error(body.errors?.[0]?.message ?? 'HTTP ' + res.status);\nreturn { data: body.data, errors: body.errors ?? [] };" }
    }
  });
})();
