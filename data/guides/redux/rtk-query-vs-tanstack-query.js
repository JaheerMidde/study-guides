(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: Radko's screen, the cache, the server, what is travelling, a note.
  const fr = (screen, k1, cache, k2, server, way, note) => `${B(12, 14, 200, 72, k1, ['screen', S], [screen, 'd-bold'])}${B(260, 14, 200, 72, k2, ['cache', S], [cache, 'd-bold'])}${B(508, 14, 200, 72, gr, ['server', S], [server, 'd-bold'])}<path class="d-line" d="M212 50 H260"/>${way === 0 ? '<path class="d-line d-dash" d="M460 50 H508"/>' : A(way > 0 ? 'M464 50 H502' : 'M504 50 H466')}${T(484, 104, way === 0 ? '' : way > 0 ? (way === 2 ? 'POST book' : 'GET bakes') : 'answer', S + ' d-mid')}${T(12, 136, note)}`;

  registerGuide('rtk-query-vs-tanstack-query', {
    schema: 2,
    id: 'rtk-query-vs-tanstack-query', track: 'redux', order: 4, level: 'Medium',
    title: 'RTK Query versus TanStack Query: server state versus client state',
    concepts: ['redux', 'data fetching', 'caching', 'server state'],
    verified: '2026-12-26',
    goal: 'In a village there is a wood oven that belongs to everybody. Whoever wants to bake books a place for their loaves. Vesna and Radko are both looking at the same page, and on one of the two screens there is one place left that has long been gone. By the end of this guide you will know why such data is different from an open menu, what a query library takes off your hands, how RTK Query and TanStack Query behave in the same seven situations, and how to choose between them without a matter of taste.',
    question: ['What is the difference between server state and client state, and how do RTK Query and TanStack Query deal with it?'],
    ask: [
      'What does such a library do that `fetch` in `useEffect` does **not** do?',
      'When does each of them ask the server **again** by itself?',
      'How does the list get up to date after a **booking**?',
      'How do you show something at once and take it **back** if it goes wrong?',
      'Which one would you take, and **why**?'
    ],
    plain: 'What belongs to the server, you only have as a copy, and copies get old. Both libraries look after the copy: they share it, know its age and fetch a new one. They differ in how impatient they are, and in whether Redux is there.',
    expects: [
      'First the question: **who owns** the data?',
      'Sharing, showing the old one first, removing what nobody uses, trying again.',
      'The different defaults: TanStack Query considers everything old at once, RTK Query keeps it until something says otherwise.',
      'Keys here, tags there, for the same purpose.',
      'That neither is a cache by object: the same loaf can lie in two lists.',
      'A choice by what is already in the project.'
    ],
    words: [
      ['Server state', 'Belongs to the server. You have a copy, and others change the original.'],
      ['Client state', 'Belongs to your page: which menu is open, what is being typed.'],
      ['Cache', 'Where the copies lie.'],
      ['Stale', 'May be old. You may show it, but should ask again.'],
      ['Query', 'A question that only reads.'],
      ['Mutation', 'A request that changes something.'],
      ['Query key', 'The name of a copy in TanStack Query, for example `["bakes"]`.'],
      ['Tag', 'A label on copies in RTK Query, for example `"Bakes"`.'],
      ['Invalidate', 'Declaring a copy old. If somebody is looking at it, it is fetched at once.'],
      ['Endpoint', 'One description of a request in RTK Query. A hook comes out of it.'],
      ['staleTime', 'How long a copy counts as fresh in TanStack Query. By default 0.'],
      ['gcTime', 'How long an unused copy is kept there. By default 5 minutes.'],
      ['keepUnusedDataFor', 'The same in RTK Query. By default 60 seconds.'],
      ['Optimistic', 'Showing the expected result before the server has answered.']
    ],
    prereqs: [
      ['redux-toolkit', 'the slice, the thunk and the store'],
      ['async-js', 'promises and waiting'],
      ['fix-fetch-race', 'what goes wrong with fetch by hand']
    ],
    analogy: {
      title: 'the milk and the spoons',
      paras: [
        'In your kitchen there are spoons and milk. The spoons belong to you. If there are six in the drawer, there will be six tomorrow, and you need nobody to tell you. The milk comes from the cow, and what you have is a bottle from yesterday. It gets old, all by itself, while you do nothing. So one does not keep it in the drawer, but somewhere that knows about time: with a date on it, and with a habit of buying new.',
        'Two people now run this fridge. One smells the milk **each time** the door opens, and goes to the shop at the slightest doubt. The other trusts it until somebody says: "The milk is off." Both are sensible. It only becomes bad if you put milk into the drawer with the spoons, and wonder on Thursday.'
      ]
    },
    figures: [
      {
        id: 'owner', viewBox: '0 0 720 226', title: 'Who owns it?',
        desc: 'Two columns. Server state: free places in the oven, bookings, names. Others change it, it gets old, needs waiting and can fail. It belongs in a query library. Client state: which bake is selected, is the menu open, how many loaves are being typed. Only you change it, it is there at once. It belongs in useState or a slice.',
        caption: 'This one question sorts most of what is called "global state". Often hardly anything is left on the right.',
        svg: `${B(12, 12, 340, 130, bl)}${T(182, 36, 'belongs to the server', 'd-bold d-mid')}${['free places in the oven', 'who has booked', 'others change it, it gets old,', 'it takes time and can fail'].map((s, i) => T(182, 62 + i * 21, s, (i > 1 ? S : 'd-small') + ' d-mid')).join('')}
          ${B(368, 12, 340, 130, ye)}${T(538, 36, 'belongs to your page', 'd-bold d-mid')}${['which bake is selected', 'the number that is being typed', 'only you change it,', 'and it is there at once'].map((s, i) => T(538, 62 + i * 21, s, (i > 1 ? S : 'd-small') + ' d-mid')).join('')}${A('M182 148 V168')}${A('M538 148 V168')}${B(12, 174, 340, 40, gr, ['RTK Query or TanStack Query', 'd-bold'])}${B(368, 174, 340, 40, gr, ['useState, or a small store', 'd-bold'])}`
      },
      {
        id: 'seven', viewBox: '0 0 720 268', title: 'The same page twice, as both come out of the box',
        desc: 'Table with requests to the server. Three components: 1 and 1. Away for ten seconds and back: 2 and 1. Back to the tab: 2 and 1. Line broken for a minute: 4 and 1. Booking: 3 and 3. Away for two minutes, still something to show: yes and no.',
        caption: 'Measured with TanStack Query 5.108.10 and Redux Toolkit 2.17.0 against an invented server. Each line can be changed with **one** setting.',
        svg: `${T(12, 22, 'requests to the server', S)}${T(500, 22, 'TanStack', 'd-bold d-mid')}${T(640, 22, 'RTK Query', 'd-bold d-mid')}${[['three components at the same time', '1', '1'], ['away for 10 seconds and back', '2', '1'], ['back to the tab', '2', '1'], ['the line is broken for one minute', '4', '1'], ['a booking, with the list afterwards', '3', '3'], ['away for 2 minutes: something to show at once?', 'yes', 'no']].map(([t, a, b], i) => `<path class="d-line" d="M12 ${34 + i * 38} H708"/>` + T(12, 59 + i * 38, t, 'd-small') + B(440, 40 + i * 38, 120, 27, a !== b ? ye : gr, [a, 'd-bold']) + B(580, 40 + i * 38, 120, 27, a !== b ? bl : gr, [b, 'd-bold'])).join('')}`
      },
      {
        id: 'after', viewBox: '0 0 720 214', title: 'After a booking: key or tag?',
        desc: 'Above TanStack Query: useMutation, onSettled calls invalidateQueries with the key bakes; all copies whose key begins with bakes become old. Below RTK Query: the mutation says invalidatesTags Bakes, the query says providesTags Bakes; the library connects the two.',
        caption: 'On the left you say **which** copies. On the right both sides only name a label, and the library finds the rest.',
        svg: `${T(12, 22, 'TanStack Query', 'd-bold')}${B(12, 32, 200, 46, bl, ['useMutation', M], ['onSettled', S])}${A('M218 55 H248')}${B(254, 32, 270, 46, ye, ['invalidateQueries({', M], ['queryKey: ["bakes"] })', M])}${A('M530 55 H560')}${B(566, 32, 142, 46, ok, ['["bakes"]', M], ['["bakes", "b1"]', M])}<path class="d-line d-dash" d="M12 98 H708"/>
          ${T(12, 124, 'RTK Query', 'd-bold')}${B(12, 134, 270, 46, bl, ['book: build.mutation', M], ['invalidatesTags: ["Bakes"]', M])}${A('M288 157 H318')}${B(324, 138, 72, 38, ye, ['Bakes', 'd-bold'])}${A('M402 157 H432')}${B(438, 134, 270, 46, ok, ['bakes: build.query', M], ['providesTags: ["Bakes"]', M])}${T(12, 206, 'whoever is on the screen is fetched at once, the others when they are next needed', S)}`
      },
      {
        id: 'size', viewBox: '0 0 720 178', title: 'What comes with it?',
        desc: 'Measured sizes minified with gzip, without React: TanStack Query 10.5 kilobytes. Redux Toolkit with React-Redux 10.3. The same with RTK Query 33.1.',
        caption: 'If Redux is already there, RTK Query costs about **23 kB** more, and TanStack Query about 10. That alone should not decide it, but it surprises many.',
        svg: `${[['TanStack Query', 10.5, ye], ['Redux Toolkit + React-Redux', 10.3, gr], ['the same + RTK Query', 33.1, bl]].map(([t, n, f], i) => T(12, 36 + i * 46, t, 'd-small') + B(230, 14 + i * 46, n * 12, 34, f) + T(240 + n * 12, 37 + i * 46, n.toFixed(1) + ' kB', 'd-small')).join('')}${T(12, 168, 'gzip, thousand bytes, without React, esbuild 0.28.2', S)}`
      },
      {
        id: 'choose', viewBox: '0 0 720 226', title: 'Three questions to a choice',
        desc: 'First: does the server data come through a framework that loads it itself? Then perhaps neither. Second: is Redux Toolkit already in the project and stays? Yes: RTK Query. No: TanStack Query. Third: do you need offline, Suspense or another framework than React? Leans towards TanStack Query.',
        caption: 'Both are good. **Two of them** in the same project is the only really bad answer.',
        svg: `${B(12, 12, 330, 46, gr, ['Does the framework already load it?', 'd-small'])}${A('M348 35 H392')}${T(362, 26, 'yes', S)}${B(398, 12, 310, 46, no, ['perhaps you need neither', 'd-small'])}${A('M177 62 V82')}${T(188, 78, 'no', S)}${B(12, 88, 330, 46, gr, ['Is Redux Toolkit here, and does it stay?', 'd-small'])}${A('M348 111 H392')}${T(362, 102, 'yes', S)}${B(398, 88, 310, 46, bl, ['RTK Query', 'd-bold'])}${A('M177 138 V158')}${T(188, 154, 'no', S)}${B(12, 164, 330, 46, ye, ['TanStack Query', 'd-bold'])}${T(362, 184, 'also if you need offline or Suspense,', 'd-small')}${T(362, 204, 'or a second framework beside React', 'd-small')}`
      }
    ],
    steppers: [{
      id: 'book', viewBox: '0 0 720 150', title: 'Radko books two loaves, and somebody else was quicker',
      desc: 'Seven frames with three boxes: screen, cache and server. The list is loaded with 4 free places. In the meantime Vesna books 3, so the server has 1. Radko books 2, the screen shows 2 at once. The server refuses. The cache goes back to 4 and asks anew. Now 1 is there, which is the truth.',
      svg: `<g class="step-frame" data-caption="Step 1: the page opens. The cache has nothing, so it asks the server.">${fr('waiting', gr, 'empty', gr, '4 free', 1, 'Three components may ask, and only one request goes out.')}</g>
        <g class="step-frame" data-caption="Step 2: the answer lies in the cache, and all three show it.">${fr('4 free', ok, '4 free', ok, '4 free', -1, 'From now on it is a copy, and it is getting older.')}</g>
        <g class="step-frame" data-caption="Step 3: Vesna books three places on another phone. Radko's page knows nothing about it.">${fr('4 free', bad, '4 free', bad, '1 free', 0, 'This is no mistake in the program. This is what server state is like.')}</g>
        <g class="step-frame" data-caption="Step 4: Radko books two. The page shows the expected result at once.">${fr('2 free', ye, '2 free, as hoped', ye, '1 free', 2, 'The old value, 4, is kept, in case it goes wrong.')}</g>
        <g class="step-frame" data-caption="Step 5: the server refuses, because only one is free. The server has the last word.">${fr('2 free', ye, '2 free, as hoped', ye, '1 free', -1, 'Never check only on the page. Two people are always possible.')}</g>
        <g class="step-frame" data-caption="Step 6: back to the kept value, and at the same time it is declared old.">${fr('4 free', bad, '4 free, old', bad, '1 free', 1, 'The 4 is wrong too! That is why it has to be asked again.')}</g>
        <g class="step-frame" data-caption="Step 7: now the truth is there. Radko sees: one place, and a sentence about what happened.">${fr('1 free', ok, '1 free', ok, '1 free', -1, 'Without the message, a number simply jumps back and forth.')}</g>`
    }],
    bigPicture: [
      'For years, everything went into one store: the open menu, the shopping basket and the list from the server. The menu worked well. For the list, one wrote a loading flag, an error, a "last loaded at", and when the page felt old, somebody pressed F5. The mistake was not Redux. The mistake was treating a copy like a possession.',
      { figure: 'owner' },
      'A query library is a place for copies. If you only write `fetch` in `useEffect`, you have to look after all of this yourself: two components ask twice, an old answer overwrites a new one, after going back everything loads from the beginning, and nobody notices that the data is an hour old.',
      'RTK Query and TanStack Query solve the same problem. So do not learn two libraries, but one problem and two habits.'
    ],
    stepsIntro: [
      'We build the page for the oven with both and count what the server gets to hear. The differences are small and important.'
    ],
    steps: [
      {
        title: 'sort by owner',
        body: [
          'Go through your state, and ask of each thing: if I close the page and open it on another phone, should it be the same? The free places: yes, so they belong to the server. The open menu: no.',
          'The tricky one is what lies in between: a half-filled form for a booking. It begins with server data and then belongs to you. So copy it **once** into the form, and do not write it back into the cache with every letter.',
          'After this sorting, it is often surprising how little is left for Redux.'
        ]
      },
      {
        title: 'describe the question',
        body: [
          'In TanStack Query a key and a function: `useQuery({ queryKey: ["bakes"], queryFn })`. The key is the name of the copy. Everything on which the answer depends belongs in it: `["bakes", day]`. If you forget the day, Tuesday shows the places of Monday.',
          'In RTK Query you write all requests in **one** place, with `createApi`. The hook `useBakesQuery()` comes out of it by itself, and with TypeScript its types too. The name of the copy is made of the endpoint and its argument, so it cannot be forgotten.',
          'Three components, one request: this was so with both.'
        ]
      },
      {
        title: 'know how impatient each of them is',
        body: [
          { figure: 'seven' },
          'TanStack Query considers each copy old **at once**, because `staleTime` is 0. It shows the old one immediately and asks behind the scenes: when a component appears, when you come back to the tab, when the line is there again. In our count that made 2 requests in place of 1.',
          'RTK Query keeps the copy until a tag declares it old or until nobody has used it for 60 seconds. It asks again on focus only if you want it to: `refetchOnFocus: true`, and `setupListeners` for the store.',
          'Neither is wrong. For the free places in an oven, impatience is good. For a list of countries it is a waste. So set it for **each** question, and do not leave it to chance.'
        ]
      },
      {
        title: 'change something, and say what has become old',
        body: [
          { figure: 'after' },
          'After the booking, the list is wrong. Do not repair it by hand, but declare it old. Then it is fetched again, and the server is right. With both we counted: list, booking, list again.',
          'With keys, the beginning is enough: `["bakes"]` also hits `["bakes", "b1"]`. With tags you can be more exact: `{ type: "Bakes", id }` for a single one.',
          'And remember what **neither** does: they do not know that bake b1 in the list is the same as bake b1 on its own page. If you want this, you need a cache by object, as in Apollo Client, or you invalidate both.'
        ]
      },
      {
        title: 'show it at once, and be able to go back',
        body: [
          { stepper: 'book' },
          'The recipe is the same: stop what is on its way, keep the old value, write the hoped-for value, and in case of an error put the old one back. In **any** case, ask again afterwards.',
          'In RTK Query `updateQueryData` notes the change, and `patch.undo()` takes back exactly this one. In TanStack Query you keep the whole old list. If two bookings run at the same time, this difference matters: the whole list also takes back the change of the other.',
          'Only do it where a refusal is rare and harmless. With money, a short "Sending" is more honest.'
        ]
      },
      {
        title: 'plan for the broken line',
        body: [
          'TanStack Query tries three more times by itself, after 1, 2 and 4 seconds. Until then, `isError` stays false. In our test the server was asked 4 times in one minute. This is pleasant on a train and confusing in a test: there, set `retry: false`.',
          'RTK Query tries **once** and reports the error. If you want more, wrap the base query in `retry` and say how often.',
          'With both: if an old copy is there and only the new question fails, show the old one with a hint. An error page in place of data that was good a minute ago helps nobody.'
        ]
      },
      {
        title: 'choose by what is there',
        body: [
          { figure: 'choose' },
          'If Redux Toolkit is in the project, RTK Query fits: the same store, the same DevTools, and slices can listen to its actions. If there is no Redux, do not bring it in because of this.',
          { figure: 'size' },
          'TanStack Query leans towards more special cases: Suspense, storing what was changed offline, and other frameworks than React. RTK Query leans towards order: all requests in one place, and from an OpenAPI description it can write them for you.',
          'And if your framework loads the data on the server, for example with Server Components, ask first whether you still need one of them at all. Often only for what changes while somebody is watching.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The same wish in both languages' },
      { table: { title: 'A small dictionary', head: ['You want', 'TanStack Query', 'RTK Query'], rows: [['fresh for 1 minute', '`staleTime: 60_000`', '`refetchOnMountOrArgChange: 60`'], ['keep it longer', '`gcTime` (5 minutes)', '`keepUnusedDataFor` (60 seconds)'], ['ask on focus', 'on by itself', '`refetchOnFocus: true` + `setupListeners`'], ['ask every 10 seconds', '`refetchInterval: 10_000`', '`pollingInterval: 10_000`'], ['only when an id is there', '`enabled: !!id`', '`skip: !id`'], ['only a part of it', '`select`', '`selectFromResult`'], ['load beforehand', '`prefetchQuery`', '`usePrefetch`']], note: 'TanStack Query counts in milliseconds, RTK Query in seconds with refetchOnMountOrArgChange and keepUnusedDataFor. One easily falls over this.' } },
      { callout: { kind: 'staff', paras: ['Interviewers like to ask: "Then why not put the result into a slice, so that everybody has it?" Because you would have two copies, and only one of them is looked after. The hook already is the shared place: call it in each component that needs the data, and there will still be only one request.'] } }
    ],
    staffIntro: 'For a whole company, the library is the smaller question. The bigger ones are: who decides how old something may be, and who notices if it is too old?',
    staffPoints: [
      { title: 'Let the age be decided by those who know it', body: [
        'How old may the number of free places be? No developer can know this. Ask the people behind it: "If somebody sees a place that has been gone for thirty seconds, what happens?" With the oven: a short disappointment. With medicine in a hospital store: something else. Write the answers in one table, with an age for each kind of data, and put it into the code as named constants. Then nobody has to guess, and one sees at once who has never been asked.'
      ] },
      { title: 'Keep the keys and tags in one place', body: [
        'The most common mistake in big projects is a key that is spelt `"bake"` in one place and `"bakes"` in another. Nothing breaks, only a list is not refreshed. With `queryOptions` in TanStack Query, key and function are described together and imported everywhere. RTK Query forces you to it with `createApi`, and that is its best argument in a big team. Whichever you take: no component should write a key by hand.'
      ] },
      { title: 'Move over without a big bang', body: [
        'An old project with 60 thunks does not become a new one in one weekend. Take the list that causes the most complaints about old data. Move this one, count the requests and the lines before and after, and show it. Then each new page uses the library, and old ones follow when somebody touches them anyway. Beware of a phase in which the same data lies in both. For each kind of data there must be a day on which the old copy goes.'
      ] },
      { title: 'Look at the server too', body: [
        'A library that asks at each return to the tab is friendly to one person. With 200,000 people at nine in the morning, it is a wave. We had 2 requests where 1 would have been enough. So before switching on, multiply: people, tabs, returns. And look whether the server can answer "nothing has changed" cheaply, with an ETag. The best frontend cache saves nothing if the expensive question behind it is asked anyway.'
      ] }
    ],
    walks: [
      { label: 'with-tanstack.jsx: the page with TanStack Query', lang: 'jsx',
        code: `import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient, queryOptions } from '@tanstack/react-query';

export const bakesQuery = server => queryOptions({ queryKey: ['bakes'], queryFn: () => server.bakes() });

export function useBakes(server) { return useQuery(bakesQuery(server)); }

export function useBook(server) {
  const client = useQueryClient(), key = ['bakes'];
  return useMutation({
    mutationFn: booking => server.book(booking),
    async onMutate({ id, loaves }) {                                        // show it at once
      await client.cancelQueries({ queryKey: key });                      // an old answer must not overwrite it
      const before = client.getQueryData(key);
      client.setQueryData(key, list => list?.map(b => b.id === id ? { ...b, free: b.free - loaves } : b));
      return { before };
    },
    onError: (_error, _booking, kept) => client.setQueryData(key, kept.before),
    onSettled: () => client.invalidateQueries({ queryKey: key }),         // in any case: ask the server
  });
}

export function setup() {
  const client = new QueryClient();
  return { client, Wrap: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> };
}`,
        notes: [
          '`cancelQueries` is the line that is always forgotten. Without it, an answer already on its way overwrites the hoped-for number.',
          '`queryOptions` holds key and function together, so nobody has to spell the key twice.'
        ] },
      { label: 'with-rtk.jsx: the same page with RTK Query', lang: 'jsx',
        code: `import { configureStore } from '@reduxjs/toolkit';
import { createApi, setupListeners } from '@reduxjs/toolkit/query/react';
import { Provider } from 'react-redux';

export function setup(server) {
  const api = createApi({
    baseQuery: async call => { try { return { data: await call(server) }; } catch (e) { return { error: { message: e.message } }; } },
    tagTypes: ['Bakes'],
    endpoints: build => ({
      bakes: build.query({ query: () => s => s.bakes(), providesTags: ['Bakes'] }),
      book: build.mutation({
        query: booking => s => s.book(booking),
        invalidatesTags: ['Bakes'],                                       // this has become old
        async onQueryStarted({ id, loaves }, { dispatch, queryFulfilled }) { // show it at once
          const patch = dispatch(api.util.updateQueryData('bakes', undefined, list => { list.find(b => b.id === id).free -= loaves; }));
          try { await queryFulfilled; } catch { patch.undo(); }
        },
      }),
    }),
  });
  const store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: d => d().concat(api.middleware) });
  setupListeners(store.dispatch);
  return { api, store, Wrap: ({ children }) => <Provider store={store}>{children}</Provider> };
}`,
        notes: [
          'The change is written as in a slice, because Immer is at work here too.',
          'In a real project, `baseQuery` is mostly `fetchBaseQuery({ baseUrl })`. Ours talks to the invented server.',
          '`api.reducer` **and** `api.middleware` have to be in the store. Without the middleware nothing is ever refreshed or tidied up.'
        ] },
      { label: 'server.js: an oven with a memory for questions', lang: 'js',
        code: `// An invented server that counts who asks for what.
export function makeServer() {
  const bakes = [{ id: 'b1', name: 'Dawn', free: 4 }, { id: 'b2', name: 'Noon', free: 1 }];
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const s = {
    log: [], broken: false,
    async bakes() { s.log.push('GET bakes'); await wait(50); if (s.broken) throw new Error('no line'); return structuredClone(bakes); },
    async book({ id, loaves }) {
      s.log.push('POST book'); await wait(50);
      const b = bakes.find(x => x.id === id);
      if (b.free < loaves) throw new Error('full');
      b.free -= loaves; return structuredClone(b);
    },
    count: () => s.log.length,
  };
  return s;
}`,
        notes: [
          'It checks the places itself. The page can only hope.',
          '`log` is our measuring device: what does a server really get to hear?'
        ] },
      { label: 'What the server heard', lang: 'text',
        code: `                                               TanStack    RTK
three components at the same time                     1      1
away for 10 seconds and back                          2      1
away for 2 minutes: shown at once?                  yes     no
back to the tab                                       2      1
the line is broken, for one minute                    4      1
a booking: list, booking, list again                  3      3
refused: list requests afterwards                     1      1`,
        notes: [
          'Third line: after two minutes, RTK Query had already tidied up, and the page began with "waiting".',
          'Last line: RTK Query also asks again after a refused mutation. This is good, as step 6 in the picture shows.',
          'All with the settings that they come with.'
        ] },
      { label: 'compare.test.jsx: seven situations, twice', lang: 'jsx',
        code: `// @vitest-environment jsdom
import { test, expect, vi, beforeEach, afterEach, afterAll, describe } from 'vitest';
import { writeFileSync } from 'node:fs';
import { render, screen, cleanup, act } from '@testing-library/react';
import { makeServer } from './server.js';
import * as tq from './with-tanstack.jsx';
import * as rtk from './with-rtk.jsx';

const table = {}; const put = (what, who, n) => { (table[what] ??= {})[who] = n; };
beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: false }); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
afterAll(() => writeFileSync('query/table.txt', Object.entries(table).map(([k, v]) => k.padEnd(46) + String(v.TanStack).padStart(9) + String(v.RTK).padStart(7)).join('\\n') + '\\n'));
const pass = ms => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

const kits = {
  TanStack(server) {
    const { Wrap, client } = tq.setup();
    return { Wrap, useBakes: () => { const { data, isError } = tq.useBakes(server); return { data, isError }; }, useBook: () => { const m = tq.useBook(server); return b => m.mutate(b); }, client };
  },
  RTK(server) {
    const { Wrap, api, store } = rtk.setup(server);
    return { Wrap, useBakes: () => { const { data, isError } = api.useBakesQuery(); return { data, isError }; }, useBook: () => { const [book] = api.useBookMutation(); return book; }, store };
  },
};

describe.each(Object.keys(kits))('%s', who => {
  let server, kit, List, Book;
  beforeEach(() => {
    server = makeServer(); kit = kits[who](server);
    List = () => { const { data, isError } = kit.useBakes(); return <p>{isError ? 'error' : data ? data.map(b => \`\${b.name} \${b.free}\`).join(', ') : 'waiting'}</p>; };
    Book = ({ id, loaves }) => { const book = kit.useBook(); return <button onClick={() => book({ id, loaves })}>book</button>; };
  });
  const show = (ui) => render(<kit.Wrap>{ui}</kit.Wrap>);

  test('three components at the same time', async () => {
    show(<><List /><List /><List /></>); await pass(100); expect(screen.getAllByText('Dawn 4, Noon 1')).toHaveLength(3);
    put('three components at the same time', who, server.count()); expect(server.count()).toBe(1);
  });
  test('away for ten seconds and back', async () => {
    const v = show(<List />); await pass(100); v.rerender(<kit.Wrap><i /></kit.Wrap>); await pass(10000);
    v.rerender(<kit.Wrap><List /></kit.Wrap>); const atOnce = !!screen.queryByText('Dawn 4, Noon 1'); await pass(100);
    expect(atOnce).toBe(true); put('away for 10 seconds and back', who, server.count());
  });
  test('away for two minutes and back: is there still something to show?', async () => {
    const v = show(<List />); await pass(100); v.rerender(<kit.Wrap><i /></kit.Wrap>); await pass(120000);
    v.rerender(<kit.Wrap><List /></kit.Wrap>); put('away for 2 minutes: shown at once?', who, screen.queryByText('Dawn 4, Noon 1') ? 'yes' : 'no');
  });
  test('the window gets the focus again', async () => {
    show(<List />); await pass(100); await act(async () => { window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('visibilitychange')); }); await pass(100);
    put('back to the tab', who, server.count());
  });
  test('the line is broken', async () => {
    server.broken = true; show(<List />); await pass(60000); expect(screen.getByText('error')).toBeTruthy(); put('the line is broken, for one minute', who, server.count());
  });
  test('booking: shown at once, then asked again', async () => {
    show(<><List /><Book id="b1" loaves={2} /></>); await pass(100); await act(async () => { screen.getByRole('button').click(); await vi.advanceTimersByTimeAsync(20); });
    expect(screen.getByText('Dawn 2, Noon 1')).toBeTruthy(); await pass(200); expect(server.log).toEqual(['GET bakes', 'POST book', 'GET bakes']); put('a booking: list, booking, list again', who, server.count());
    expect(screen.getByText('Dawn 2, Noon 1')).toBeTruthy();
  });
  test('booking refused: the number goes back', async () => {
    show(<><List /><Book id="b2" loaves={3} /></>); await pass(100); await act(async () => { screen.getByRole('button').click(); await vi.advanceTimersByTimeAsync(20); });
    expect(screen.getByText('Dawn 4, Noon -2')).toBeTruthy(); await pass(300); expect(screen.getByText('Dawn 4, Noon 1')).toBeTruthy();
    put('refused: list requests afterwards', who, server.log.filter(l => l.startsWith('GET')).length - 1);
  });
});`,
        notes: [
          'All 14 passed with Vitest 5.1.2 and React 19.3.1 in jsdom. The clock is an artificial one, so two minutes take no time.',
          'After the tap we wait 20 milliseconds: Redux Toolkit bundles these messages until the next frame.'
        ] }
    ],
    demos: [
      {
        title: 'Two fridges, one oven',
        intro: 'Both sides show the free places of the same bake. Let time pass, let Vesna book elsewhere, leave the page and come back.',
        markup: `<div class="demo-controls"><button type="button" class="fz-vesna">Vesna books 1 elsewhere</button><button type="button" class="fz-tab">Leave the tab and come back</button><button type="button" class="fz-page">Other page, 10 seconds, back</button><button type="button" class="fz-long">Other page, 2 minutes, back</button><button type="button" class="fz-book">Book 1 here</button><button type="button" class="fz-reset">Start again</button></div>
          <div class="demo-stage fz-two"></div><p class="demo-readout fz-read" aria-live="polite"></p>`,
        css: '.fz-two{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}.fz-side{border:1px solid #8791a7;border-left-width:6px;border-radius:8px;padding:8px 12px}.fz-side.fz-true{border-left-color:#34d399}.fz-side.fz-old{border-left-color:#f87171}:root[data-theme="light"] .fz-side.fz-true{border-left-color:#047857}:root[data-theme="light"] .fz-side.fz-old{border-left-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s); let truth, side;
          const kinds = [['TanStack Query', { focus: true, mount: true, keep: 300 }], ['RTK Query', { focus: false, mount: false, keep: 60 }]];
          const load = s => { s.copy = truth; s.asked++; };
          function draw(words) {
            G.put($('.fz-two'), ...side.map(s => G.el('div', { class: 'fz-side ' + (s.copy === truth ? 'fz-true' : 'fz-old') }, G.el('b', {}, s.name), G.el('p', {}, 'Shows ' + s.copy + ' free. ' + (s.copy === truth ? 'True.' : 'In truth it is ' + truth + '.')), G.el('p', {}, 'Requests: ' + s.asked + (s.waited ? ', waiting seen: ' + s.waited : '')))));
            G.put($('.fz-read'), words);
          }
          const reset = () => { truth = 6; side = kinds.map(([name, set]) => ({ name, set, asked: 0, waited: 0, copy: null })); side.forEach(load); draw('Both have asked once. The oven has 6 free places.'); };
          const back = (sec, words) => { side.forEach(s => { if (sec > s.set.keep) { s.waited++; load(s); } else if (s.set.mount) load(s); }); draw(words); };
          $('.fz-vesna').addEventListener('click', () => { if (!truth) { draw('The oven is full.'); return; } truth--; draw('Vesna has booked. Neither page can know it.'); });
          $('.fz-tab').addEventListener('click', () => { side.forEach(s => { if (s.set.focus) load(s); }); draw('Back in the tab: only TanStack Query asked by itself.'); });
          $('.fz-page').addEventListener('click', () => back(10, 'After 10 seconds both show their copy at once. TanStack Query asks behind it, RTK Query trusts it.'));
          $('.fz-long').addEventListener('click', () => back(120, 'After 2 minutes RTK Query had thrown its copy away. It had to show "waiting", and is up to date now.'));
          $('.fz-book').addEventListener('click', () => { side.forEach(s => { s.asked++; }); if (!truth) { side.forEach(load); draw('Refused, the oven is full. Both asked for the list again.'); return; } truth--; side.forEach(load); draw('Booked, and the list declared old. Both sides are now true, each with two more requests.'); });
          $('.fz-reset').addEventListener('click', reset); reset();
        },
        read: 'Let Vesna book and then try the ways of coming back. A simplification: both sides belong to one person, and a booking counts once. The behaviour is that of the settings they come with.'
      },
      {
        title: 'Who owns it?',
        intro: 'Sort eight things from the page of the oven. Where do they belong?',
        markup: `<div class="demo-stage"><div class="ow-rows"></div></div><p class="demo-readout ow-read" aria-live="polite"></p>`,
        css: '.ow-rows{display:grid;gap:6px}.ow-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;border:1px solid #8791a7;border-radius:8px;padding:5px 10px}.ow-row small{grid-column:1/-1}.ow-row.ow-yes{border-color:#34d399}.ow-row.ow-no{border-color:#f87171}:root[data-theme="light"] .ow-row.ow-yes{border-color:#047857}:root[data-theme="light"] .ow-row.ow-no{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const T = [['The free places of a bake', 's', 'Others change it while you look.'], ['Which day is selected in the calendar', 'u', 'The address bar, so that one can send the link.'], ['Is the menu open?', 'c', 'Nobody else is interested in it.'], ['The name of the signed-in person', 's', 'Can be changed on another device.'], ['The number of loaves that is just being typed', 'c', 'Yours, until you press "Book".'], ['The list of my bookings', 's', 'The server knows it, you have a copy.'], ['"3 places are still free in all"', 'd', 'Do not store it, calculate it.'], ['Light or dark', 'c', 'Yours, and kept in localStorage.']];
          const O = [['', 'choose'], ['s', 'query library'], ['c', 'useState or store'], ['u', 'address bar'], ['d', 'calculate it']];
          const rows = T.map(([t, right, why]) => { const sel = G.el('select', { 'aria-label': 'Where does it belong: ' + t }, ...O.map(([v, w]) => G.el('option', { value: v }, w))), note = G.el('small', {}), row = G.el('div', { class: 'ow-row' }, G.el('span', {}, t), sel, note); sel.addEventListener('change', () => { row.classList.toggle('ow-yes', sel.value === right); row.classList.toggle('ow-no', !!sel.value && sel.value !== right); G.put(note, !sel.value ? '' : sel.value === right ? why : 'Not quite. Would it have to be the same on another phone?'); tell(); }); return { row, sel, right }; });
          function tell() { const done = rows.filter(r => r.sel.value).length, good = rows.filter(r => r.sel.value === r.right).length; G.put($('.ow-read'), done + ' of 8 sorted, ' + good + ' of them fitting.' + (good === 8 ? ' Only three of eight are left for useState or a store.' : '')); }
          G.put($('.ow-rows'), ...rows.map(r => r.row)); tell();
        },
        read: 'Three of the eight belong to the server, and one of them must not be stored at all.'
      }
    ],
    mistakes: [
      { wrong: 'Copying the answer of the query into a slice.', right: 'Call the hook wherever it is needed.' },
      { wrong: '["bakes"] as a key, although the day changes the answer.', right: '["bakes", day]' },
      { wrong: 'Wondering why it loads "all the time".', right: 'staleTime is 0 by default. Choose one for each question.' },
      { wrong: 'Forgetting api.middleware in the store.', right: 'Both, the reducer and the middleware.' },
      { wrong: 'Repairing the list by hand after a change.', right: 'Declare it old, and let the server answer.' },
      { wrong: 'Optimistic, without a way back.', right: 'Keep the old value, and ask again in any case.' },
      { wrong: 'Both libraries in one project.', right: 'One, and say why.' }
    ],
    say: [
      'I first ask who owns the data. What belongs to the server I only have as a copy, and it gets old. For this I take a query library. What belongs to the page goes into useState or a small store.',
      'Both share a request, show the old copy first and tidy up. TanStack Query considers a copy old at once and asks when a component mounts and on focus. RTK Query keeps it until a tag declares it old.',
      'After a change I do not repair the list, but invalidate it: by key in TanStack Query, by tag in RTK Query.',
      'If Redux Toolkit is there and stays, I take RTK Query. Otherwise TanStack Query. Never both.'
    ],
    follow: [
      ['What is the difference between staleTime and gcTime?', 'staleTime says how long I trust a copy without asking again. gcTime says how long I keep it when nobody is looking at it any more. A copy can be old and still be there: then it is shown at once and renewed behind the scenes. This is exactly the good case. So gcTime is normally the bigger one. If you confuse them and set only gcTime, it asks each time as before, and you wonder why nothing has improved.'],
      ['How do you load something before it is needed?', 'If somebody moves the pointer over a link or the focus lands on it, I start the question with prefetchQuery or usePrefetch. When the click comes, the answer is often already there. In TanStack Query I set a staleTime for it, otherwise it is asked once more when the page opens. I would not do it for everything in the list, but only for what is very probably clicked, because each question costs data and a bit of server.'],
      ['How does this go together with server rendering?', 'The server asks the question beforehand, packs the cache into the page, and the browser unpacks it: dehydrate and HydrationBoundary in TanStack Query, extractRehydrationInfo in RTK Query. Two things are important. For each request on the server there has to be a cache of its own, otherwise one person sees the data of another. And a staleTime above 0, otherwise the browser immediately asks everything again. With Server Components I would first check whether the page needs a client cache at all.'],
      ['What about lists that go on and on?', 'Both can do it. TanStack Query has useInfiniteQuery, and RTK Query has infinite queries since Redux Toolkit 2.6. The difficulty is the same: after a change, all the pages loaded so far have to be asked again, and that can be many. So I limit how many pages stay in the memory, with maxPages, and for a single like I would rather change the entry in the cache than fetch twenty pages.'],
      ['Would you write such a cache yourself?', 'As an exercise, yes: a Map from the key to the promise and the time already gives sharing and age. In a product, no. The difficult part is what comes afterwards: late answers, stopping, unused copies, focus, trying again, two tabs. I would only do it if the size of the bundle were really decisive and I needed just one of the abilities. And then I would write down which ones are missing, so that nobody expects them.']
    ],
    quiz: [
      ['Which question separates server state from client state?', 'Who owns it? Would it have to be the same on another device?'],
      ['You go to another page and come back after 10 seconds. Which one asks the server?', 'TanStack Query, because staleTime is 0. RTK Query shows its copy without asking.'],
      ['And after 2 minutes?', 'RTK Query has thrown the copy away after 60 seconds and has to load. TanStack Query shows the copy at once and renews it.'],
      ['How does RTK Query know which list has become old after a booking?', 'The mutation names a tag in invalidatesTags, and the query names the same in providesTags.'],
      ['Why cancelQueries before an optimistic change?', 'So that an answer already on its way does not overwrite the hoped-for value.'],
      ['The optimistic change is refused. Why is going back not enough?', 'Because the old value may be wrong too. In the example 4, although only 1 was free.'],
      ['Why should the answer not go into a slice?', 'Then there are two copies, and only one is refreshed.']
    ],
    takeaways: [
      'First ask: who owns it?',
      'Copies get old without a mistake.',
      'TanStack asks early, RTK Query trusts longer.',
      'Set the age for each question.',
      'Do not repair, invalidate.',
      'After hoping, always ask again.',
      'The hook is the shared place.',
      'One library, not two.'
    ],
    related: ['redux-toolkit', 'choosing-state-management', 'fix-fetch-race', 'tanstack-query-mfe', 'news-feed-client-data-layer'],
    staff: [
      'Have the age decided by those who know the consequences.',
      'No component writes a key by hand.',
      'For each kind of data, a day on which the old copy goes.',
      'Multiply before you ask on each focus.'
    ],
    sources: [
      ['TanStack Query: Important defaults', 'https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults'],
      ['TanStack Query: Optimistic updates', 'https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates'],
      ['TanStack Query: Comparison', 'https://tanstack.com/query/latest/docs/framework/react/comparison'],
      ['Redux Toolkit: RTK Query overview', 'https://redux-toolkit.js.org/rtk-query/overview'],
      ['Redux Toolkit: Cache behaviour', 'https://redux-toolkit.js.org/rtk-query/usage/cache-behavior'],
      ['Redux Toolkit: Automated re-fetching', 'https://redux-toolkit.js.org/rtk-query/usage/automated-refetching'],
      ['Redux Toolkit: Comparison with other tools', 'https://redux-toolkit.js.org/rtk-query/comparison']
    ],
    portal: {
      good: [
        'Server state = a copy that others change; client state = yours. Both libraries share requests, show the old copy first and tidy up. Defaults: TanStack staleTime 0 (asks on mount, focus, reconnect; 3 retries; keeps unused 5 min), RTK Query keeps until a tag invalidates (60 s unused, no focus refetch, no retry).',
        'After a change: invalidate (key prefix / tag), do not patch by hand. Optimistic: cancel, keep old, write hoped-for, undo on error, always refetch. Never copy the answer into a slice. Redux Toolkit already there → RTK Query, otherwise TanStack Query, never both.'
      ],
      code: { lang: 'jsx', tags: ['server state', 'caching', 'redux'], src: "// TanStack Query\nconst bakes = queryOptions({ queryKey: ['bakes'], queryFn: getBakes, staleTime: 30_000 });\nconst { data } = useQuery(bakes);\nconst book = useMutation({\n  mutationFn: postBooking,\n  async onMutate({ id, loaves }) {\n    await client.cancelQueries({ queryKey: ['bakes'] });\n    const before = client.getQueryData(['bakes']);\n    client.setQueryData(['bakes'], l => l?.map(b => b.id === id ? { ...b, free: b.free - loaves } : b));\n    return { before };\n  },\n  onError: (_e, _v, kept) => client.setQueryData(['bakes'], kept.before),\n  onSettled: () => client.invalidateQueries({ queryKey: ['bakes'] }),\n});\n\n// RTK Query\nconst api = createApi({\n  baseQuery: fetchBaseQuery({ baseUrl: '/api' }), tagTypes: ['Bakes'],\n  endpoints: b => ({\n    bakes: b.query({ query: () => 'bakes', providesTags: ['Bakes'] }),\n    book: b.mutation({\n      query: body => ({ url: 'book', method: 'POST', body }), invalidatesTags: ['Bakes'],\n      async onQueryStarted({ id, loaves }, { dispatch, queryFulfilled }) {\n        const patch = dispatch(api.util.updateQueryData('bakes', undefined, l => { l.find(x => x.id === id).free -= loaves; }));\n        try { await queryFulfilled; } catch { patch.undo(); }\n      } }),\n  }),\n});   // store: reducer: { [api.reducerPath]: api.reducer }, middleware: d => d().concat(api.middleware)" }
    }
  });
})();
