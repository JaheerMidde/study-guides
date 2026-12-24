(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the field, the debounced value, the request, and the list.
  const fr = (time, a, b, c, d, k) => `${T(14, 24, time, 'd-mono d-dim')}${[['the field', a], ['debounced', b], ['request', c], ['the list', d]].map(([n, v], i) => `${T(92 + i * 180, 52, n, 'd-dim d-mid')}${B(12 + i * 180, 64, 156, 64, k[i], ...v)}${i < 3 ? A(`M${168 + i * 180} 96 H${186 + i * 180}`) : ''}`).join('')}`;

  registerGuide('custom-hooks-debounce-fetch', {
    schema: 2,
    id: 'custom-hooks-debounce-fetch', track: 'react', order: 14, level: 'Medium',
    title: 'Write custom hooks: useDebouncedValue and a small, correct useFetch',
    concepts: ['react', 'hooks', 'async', 'patterns'],
    verified: '2026-12-24',
    goal: 'A seed shop has a search box. Typing "tomato" sends six requests, the list jumps about, and sometimes it ends up showing the results for "tom". By the end of this guide you will be able to write two short hooks that cure this, `useDebouncedValue` and `useFetch`. You will also know why each line is there, how one innocent-looking object can start an endless loop of requests, how to skip a request without breaking the rules of hooks, and when to throw your own hook away and use a library.',
    question: ['Write custom hooks: useDebouncedValue and a small, correct useFetch.'],
    ask: [
      'Implement `useDebouncedValue(value, delay)` cleanly in React.',
      'Implement a small, race-free `useFetch(url)` hook handling loading, error, data, and `url = null`.',
      'How do you handle `options` (like headers) inside `useFetch(url, options)` without causing an infinite re-fetch loop?',
      'When should you stop expanding a custom `useFetch` and switch to TanStack Query / SWR?'
    ],
    plain: 'Wait until the user has paused, then ask the server one question, and show only the answer to that question. Can you pack those two jobs into two functions that any component can use?',
    expects: [
      'That you know a custom hook shares **logic**, not state: each call has its own.',
      'That the timer is cleared in the **cleanup**, and you can say when that cleanup runs.',
      'That your fetch hook covers **late answers**, a **404**, and "nothing to load".',
      'That you see at once why an **inline object** in a dependency list is dangerous.',
      'That you know where a small hook **ends** and a library begins.'
    ],
    words: [
      ['Custom hook', 'A function whose name starts with `use` and which calls other hooks. It lets several components share the same behaviour.'],
      ['Debounce', 'To wait until something has been quiet for a while before reacting. A lift door does it: each new person restarts the wait.'],
      ['Throttle', 'To react at most once in a given time, for example every 200 ms, even while things keep happening.'],
      ['Delay', 'The length of the quiet time, usually 200 to 400 ms for a search box.'],
      ['Cleanup', 'The function that an effect returns. React calls it before the next run of the effect and when the component is removed.'],
      ['Dependency list', 'The array after an effect. The effect runs again when one of its entries has changed.'],
      ['`Object.is`', 'The comparison React uses for dependencies. Two objects count as equal only if they are the very same one.'],
      ['Inline object', 'An object written directly in the call, such as `{ headers: … }`. A new one is made on each render.'],
      ['Status', 'One word that says where the request is: `idle`, `loading`, `success` or `error`.'],
      ['Derived value', 'Something you calculate while rendering instead of storing it.'],
      ['Race', 'Two requests are under way, and the older one may finish last.'],
      ['`encodeURIComponent`', 'A function that makes text safe to put into an address. It turns `&` into `%26`.'],
      ['Deduplication', 'Noticing that two components want the same data, and sending one request for both.'],
      ['Cache', 'A store of earlier answers, so that the same question need not be asked again.']
    ],
    prereqs: [['useeffect-deps-cleanup', 'when an effect and its cleanup run'], ['fix-fetch-race', 'why a late answer is dangerous'], ['stale-closure-countdown', 'why each render has its own values']],
    analogy: {
      title: 'the shop assistant and the storeroom',
      paras: [
        'A customer at the counter thinks aloud: "I need to… no, tom… tomatoes." A nervous assistant runs to the storeroom after every syllable. He comes back with tobacco plants, runs off again, and puts whatever he carries on the counter, even when the customer has long since said something else. He is working very hard, and the customer sees chaos.',
        'A calm assistant waits until the customer has stopped speaking for a moment. That is `useDebouncedValue`. Then he goes once. If the customer changes their mind while he is away, he drops what he was fetching and starts on the new wish. That is `useFetch`. The two skills are separate. Waiting makes him run less often, and dropping the old errand makes sure that the counter is right. **You need both.**'
      ]
    },
    figures: [
      {
        id: 'quiet', viewBox: '0 0 720 250', title: 'Six keys, one request',
        desc: 'A time line from 0 to 900 milliseconds. Six keys are pressed, 100 milliseconds apart, from 0 to 500. Above each of the first five keys a short yellow bar shows a timer that the next key has cancelled. After the sixth key a green bar runs for the full 300 milliseconds until 800. There one request for tomato is sent.',
        caption: 'Every key cancels the previous timer. Only the **last** timer lives long enough to ring.',
        svg: `${T(12, 36, 'timers', 'd-dim')}${[0, 1, 2, 3, 4].map(i => `<rect class="f-yellow" x="${92 + i * 62}" y="${24 + i * 14}" width="58" height="9" rx="3"/>`).join('')}<rect class="f-green" x="402" y="94" width="186" height="16" rx="4"/>${T(496, 86, '300 ms of quiet', S + ' d-mid')}
          ${T(12, 144, 'keys', 'd-dim')}${['t', 'o', 'm', 'a', 't', 'o'].map((k, i) => B(79 + i * 62, 124, 28, 30, 'f-blue', [k, M])).join('')}
          ${L('M92 172 H700')}${[0, 200, 400, 600, 800].map(n => `${L(`M${92 + n * 0.62} 172 V178`)}${n === 800 ? T(580, 194, '800 ms', S + ' d-end') : T(92 + n * 0.62, 194, n, S + ' d-mid')}`).join('')}
          ${A('M588 112 V202', '-good')}${B(498, 206, 180, 34, 'f-green', ['GET ?q=tomato', M])}`
      },
      {
        id: 'chain', viewBox: '0 0 720 230', title: 'The two hooks are a chain',
        desc: 'Four boxes from left to right. The search field holds the text query. useDebouncedValue turns it into term, which changes later. The component builds the address from term, or null if it is empty. useFetch turns the address into a status, data and error. Below, the first hook is labelled fewer requests and the second is labelled the right answer.',
        caption: 'Each hook does one job and knows nothing of the other. The component only **connects** them.',
        svg: `${B(12, 40, 130, 76, 'f-blue', ['query', 'd-mono d-bold'], ['changes per key', S])}${A('M142 78 H172')}${B(178, 40, 180, 76, 'f-purple', ['useDebouncedValue', M], ['waits for a pause', S])}${A('M358 78 H388')}${B(394, 40, 120, 76, 'f-blue', ['url', 'd-mono d-bold'], ['or null', S])}${A('M514 78 H544')}${B(550, 40, 158, 76, 'f-purple', ['useFetch', M], ['status, data, error', S])}
          ${L('M268 116 V152')}${B(178, 152, 180, 52, 'f-green', 'fewer requests')}${L('M629 116 V152')}${B(550, 152, 158, 52, 'f-green', 'the right answer')}`
      },
      {
        id: 'gap', viewBox: '0 0 720 262', title: 'The one frame that lies',
        desc: 'Two rows of three renders. The address changes from tomato to basil. In the top row the hook sets loading in the effect. The first render after the change still returns the tomato result, shown in red, and only the second returns loading. In the bottom row the hook compares the stored address with the current one while rendering, so the very first render already returns loading, shown in green.',
        caption: 'An effect runs **after** the render. If you compare addresses while rendering, there is no moment with the wrong result.',
        svg: `${T(12, 24, 'loading is set in the effect', 'd-bold')}${B(12, 36, 200, 62, 'f-grey', ['url: tomato', M], ['shows tomatoes', S])}${A('M212 67 H254')}${B(260, 36, 200, 62, 'f-red', ['url: basil', M], ['shows tomatoes', 'd-bad d-small'])}${A('M460 67 H502')}${B(508, 36, 200, 62, 'f-yellow', ['url: basil', M], ['shows loading', S])}
          ${L('M12 122 H708')}${T(12, 150, 'loading is worked out while rendering', 'd-bold')}${B(12, 162, 200, 62, 'f-grey', ['url: tomato', M], ['shows tomatoes', S])}${A('M212 193 H254', '-good')}${B(260, 162, 200, 62, 'f-green', ['url: basil', M], ['shows loading', S])}${T(520, 198, 'no wrong frame', 'd-good')}
          ${T(12, 250, 'time goes from left to right, one box per render', S)}`
      },
      {
        id: 'loop', viewBox: '0 0 720 290', title: 'How an inline object starts a loop',
        desc: 'Four boxes form a circle. The component renders and creates a new options object. React compares it with the old one and Object.is says false. The effect runs and sends a request. The answer sets state, and that makes the component render again, which leads back to the first box. All arrows are red.',
        caption: 'Nothing changed, but the object is **new** each time, so the circle never ends.',
        svg: `${B(30, 30, 270, 76, 'f-blue', ['the component renders', 'd-bold'], ['{ headers } is a new object', S])}${A('M300 68 H412', '-bad')}${B(420, 30, 270, 76, 'f-red', ['Object.is: false', 'd-mono d-bold'], ['the dependency "changed"', S])}
          ${A('M555 106 V178', '-bad')}${B(420, 186, 270, 76, 'f-orange', ['the effect sends a request', 'd-bold'], ['and cancels the last one', S])}${A('M420 224 H308', '-bad')}${B(30, 186, 270, 76, 'f-orange', ['setState', 'd-mono d-bold'], ['with the answer', S])}${A('M165 186 V114', '-bad')}${T(360, 152, 'forever', 'd-bad d-bold d-mid')}`
      },
      {
        id: 'grow', viewBox: '0 0 720 262', title: 'Two calls, two of everything',
        desc: 'Left: a search box and a sidebar both call useFetch with the same address. Each has its own state and sends its own request, so the server is asked twice. Right: both call useQuery with the same key. They read one shared entry, and the server is asked once.',
        caption: 'A custom hook shares **code**. A query library also shares the **answer**.',
        svg: `${T(170, 24, 'useFetch', 'd-title d-mid')}${T(550, 24, 'useQuery', 'd-title d-mid')}${L('M360 10 V252')}
          ${B(14, 42, 150, 46, 'f-blue', 'search box')}${B(176, 42, 150, 46, 'f-blue', 'sidebar')}${A('M89 88 V112')}${A('M251 88 V112')}${B(14, 118, 150, 46, 'f-yellow', 'own state')}${B(176, 118, 150, 46, 'f-yellow', 'own state')}${A('M89 164 V194', '-bad')}${A('M251 164 V194', '-bad')}${B(14, 200, 312, 44, 'f-red', 'the server: 2 requests')}
          ${B(394, 42, 150, 46, 'f-blue', 'search box')}${B(556, 42, 150, 46, 'f-blue', 'sidebar')}${A('M469 88 V112')}${A('M631 88 V112')}${B(394, 118, 312, 46, 'f-green', ['one entry in the cache', 'd-text'])}${A('M550 164 V194', '-good')}${B(394, 200, 312, 44, 'f-green', 'the server: 1 request')}`
      }
    ],
    steppers: [{
      id: 'type', viewBox: '0 0 720 142', title: 'From the first key to the right list',
      desc: 'Seven frames showing the field, the debounced value, the request and the list. The user types tom, pauses, and a request starts. The user then goes on to tomato before the answer arrives. After a second pause the first request is cancelled and a new one starts. Its answer fills the list.',
      svg: `<g class="step-frame" data-caption="Step 1: the page has just opened. The field is empty, so the address is null, and useFetch reports idle. No request is sent.">${fr('0 ms', [['empty', 'd-dim']], [['empty', 'd-dim']], ['none'], [['a hint', 'd-dim']], ['f-grey', 'f-grey', 'f-grey', 'f-grey'])}</g>
        <g class="step-frame" data-caption="Step 2: the user types t, o, m. The field follows at once, because it shows the state query. The debounced value is still empty. A timer is running.">${fr('200 ms', [['tom', M]], [['empty', 'd-dim'], ['timer runs', S]], ['none'], [['a hint', 'd-dim']], ['f-blue', 'f-yellow', 'f-grey', 'f-grey'])}</g>
        <g class="step-frame" data-caption="Step 3: the user hesitates for 300 milliseconds. The timer rings, and the debounced value becomes tom. This gives a new address, and the first request goes out.">${fr('500 ms', [['tom', M]], [['tom', M]], [['?q=tom', M], ['waiting', S]], [['loading', 'd-dim']], ['f-blue', 'f-green', 'f-yellow', 'f-yellow'])}</g>
        <g class="step-frame" data-caption="Step 4: the user goes on typing and reaches tomato. The field shows it. The debounced value has not moved, so the request for tom is still wanted.">${fr('800 ms', [['tomato', M]], [['tom', M], ['timer runs', S]], [['?q=tom', M], ['waiting', S]], [['loading', 'd-dim']], ['f-blue', 'f-yellow', 'f-yellow', 'f-yellow'])}</g>
        <g class="step-frame" data-caption="Step 5: after another pause the debounced value becomes tomato. The address changes, so React first runs the cleanup of the old effect. The request for tom is cancelled.">${fr('1,100 ms', [['tomato', M]], [['tomato', M]], [['?q=tom', M], ['cancelled', 'd-bad d-small']], [['loading', 'd-dim']], ['f-blue', 'f-green', 'f-red', 'f-yellow'])}</g>
        <g class="step-frame" data-caption="Step 6: then the new effect runs and asks for tomato. The list keeps saying that it is loading. It never shows an answer for tom under the word tomato.">${fr('1,101 ms', [['tomato', M]], [['tomato', M]], [['?q=tomato', M], ['waiting', S]], [['loading', 'd-dim']], ['f-blue', 'f-green', 'f-yellow', 'f-yellow'])}</g>
        <g class="step-frame" data-caption="Step 7: the answer arrives and belongs to the current address. Two requests were sent for six keys, and one was cancelled. Without the two hooks there would have been six.">${fr('1,300 ms', [['tomato', M]], [['tomato', M]], [['?q=tomato', M], ['done', S]], [['14 seeds', 'd-bold']], ['f-blue', 'f-green', 'f-green', 'f-green'])}</g>`
    }],
    bigPicture: [
      'A hook of your own is nothing magical. It is a function that calls `useState`, `useEffect` and the like, and that you can call from several components. The gain is that a tricky piece of behaviour is written, tested and repaired in **one** place.',
      { figure: 'chain' },
      'Notice that there are two hooks and not one `useDebouncedSearchFetch`. A filter with a slider needs waiting but no request. A details page needs a request but no waiting. Small hooks with one job can be put together in ways that you have not thought of yet.'
    ],
    stepsIntro: ['The page is the search of `seeds.example`. The text field has the state `query`, and the server answers `GET /api/seeds?q=…`.'],
    steps: [
      {
        title: 'decide what to delay',
        body: [
          'There are two things you could slow down: the **typing** or the **request**. Never slow down the typing. If the letters appear 300 ms late, the page feels broken.',
          'So the field stays an ordinary controlled field with `value={query}`. Next to it there is a second value that follows with a delay. The field uses the quick one, and the request uses the slow one.',
          { figure: 'quiet' },
          'This is why the hook takes a **value** and returns a **value**. It is easy to read at the place where it is used: `const term = useDebouncedValue(query, 300)`.'
        ]
      },
      {
        title: 'write useDebouncedValue with a timer and a cleanup',
        body: [
          'The hook has one state, `debounced`, which starts with the value it was given. An effect starts a timer that will copy the value into the state. Its cleanup stops the timer.',
          'The cleanup does the real work. When the user types the next letter, `value` changes. React runs the cleanup of the previous effect, and the old timer is gone before it could ring. Then a new timer starts. If you leave the cleanup out, all six timers ring, one after the other. You would have a **delay**, not a debounce.',
          'The starting value matters too. With `useState(value)`, the hook returns something sensible on the very first render. If the page opens with `?q=basil` in the address, the first request goes out at once, and nobody waits 300 ms for nothing.',
          'Both `value` and `delay` belong in the dependency list. Do not leave `delay` out because it "never changes". The linter would complain, and one day somebody will make it adjustable.'
        ]
      },
      {
        title: 'describe a request with one status',
        body: [
          'Now the second hook. Many versions keep three states: `data`, `loading` and `error`. Three independent values allow combinations that make no sense, such as loading and failed at the same time.',
          { table: { title: 'The four situations of a request', head: ['`status`', 'Meaning', 'What the page shows'], rows: [['`idle`', 'There is nothing to load', 'A hint such as "Type a plant name"'], ['`loading`', 'The answer for this address is not here yet', 'A loading message'], ['`success`', '`data` belongs to this address', 'The list, or "Nothing found"'], ['`error`', 'The request failed', 'A message and a way to try again']] } },
          'One object with a `status` is always in exactly one of these situations. The page can go through them one by one, and TypeScript can check that you did not forget any.',
          '"Nothing found" is not an error and not `idle`. It is a success with an empty list. It deserves its own sentence on the page, because an empty area looks like a fault.'
        ]
      },
      {
        title: 'fetch, check, and drop late answers',
        body: [
          'The effect creates an `AbortController`, passes its signal to `fetch`, and cancels in the cleanup. After each wait it asks `signal.aborted` before it stores anything. The guide on fetch races explains this part at length. Here it is enough to remember: **no setter without a check**.',
          'Test `res.ok` and throw if it is `false`, because `fetch` does not treat a 404 as a failure.',
          { stepper: 'type' },
          'Follow frames 4 to 6 once more. Waiting alone would not have been enough. The user paused, a request went out, and then the text changed. This happens all the time, because people pause in the middle of words.'
        ]
      },
      {
        title: 'avoid the one frame that lies',
        body: [
          'Most examples begin the effect with `setState({ status: "loading" })`. It works, with one blemish. When the address changes, React first **renders** with the new address, and the effect runs afterwards. In this first render the hook still returns the old result with the status `success`.',
          { figure: 'gap' },
          'Usually it is only a flicker. But if the page shows "14 results for basil" next to a list of tomatoes, a quick screen reader or a test will catch it.',
          'The repair is to store the address **with** the answer. While rendering, compare: if `state.url` is not the current `url`, the answer is for another question, so return `loading`. No setter is needed for that. This is a derived value, and derived values cannot be out of date.'
        ]
      },
      {
        title: 'skip the request with null',
        body: [
          'An empty field should not send a request. The first idea is `if (term) useFetch(url)`. That breaks the rules of hooks: React recognises hooks by their order, so each render has to call the same ones.',
          'So the hook is always called, and you tell it through its **argument** that there is nothing to do: `useFetch(term ? url : null)`. Inside, the effect returns early, and the hook reports `idle`.',
          '`null` is a better signal than an empty string. An empty string is a valid relative address, and `fetch("")` asks for the current page. That is a strange mistake to look for.',
          'Build the address with `encodeURIComponent(term)` or `URLSearchParams`. A customer who searches for "salt & pepper squash" would otherwise send `q=salt `, and the rest would become a second parameter.'
        ]
      },
      {
        title: 'be careful with options',
        body: [
          'Sooner or later somebody needs a header and writes `useFetch(url, { headers: { "X-Shop": "uk" } })`. The honest dependency list is now `[url, options]`, and the page starts to send requests without end.',
          { figure: 'loop' },
          'The object looks the same to you, but `Object.is` asks whether it **is** the same. Each render writes a new one. The effect runs, the answer sets state, that causes a render, and the circle is closed.',
          'There are three good ways out, in this order. First, put fixed things such as headers in a function outside the component, for example `seedsApi(path, signal)`, and let the hook call it. Second, accept simple values: `useFetch(url, shopId)` with a string in the list. Third, if you must accept an object, ask the caller to keep it stable with `useMemo` or as a constant at the top of the file.',
          'What you should **not** do is leave `options` out of the list and silence the linter. Then a changed header is ignored, and that bug is quieter than the loop and lasts longer.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Before you share a hook' },
      { ordered: ['Does it do **one** job, and does its name say which?', 'Does every timer, listener and request have a cleanup?', 'Is every value that the effect uses in the dependency list?', 'What happens if a caller passes an inline object or function?', 'Is there a way to say "do nothing" without an `if` around the hook?', 'Does the first render return something sensible?'] }
    ],
    staffIntro: 'A staff-level answer adds four points: hooks share logic and not state, small interfaces last longer, the waiting time is a product decision, and there is a clear moment to switch to a library.',
    staffPoints: [
      { title: 'Two calls are two worlds', body: [
        'If the search box and a sidebar both call `useFetch("/api/seeds")`, each has its own state, its own effect and its own request. They can even show different answers, because one of them loaded a minute later.',
        { figure: 'grow' },
        'Many teams discover this only when the server team asks why each page view causes nine identical requests. A custom hook is a way to reuse **behaviour**. To share an answer you have to lift the state up, or keep it in a cache outside the components.'
      ] },
      { title: 'Keep the interface small', body: [
        'Each option you add is a promise to every caller. `useFetch(url, { retry, cacheTime, transform, onSuccess, enabled })` is a query library with fewer tests and no documentation.',
        { callout: { kind: 'staff', paras: ['Hide `useFetch` behind hooks that speak the language of the product: `useSeedSearch(term)`, `useSeed(id)`. Components then never see an address. If you replace the inside with TanStack Query later, you change five files and not two hundred.'] } }
      ] },
      { title: 'The delay is a product decision', body: [
        'A longer wait saves requests and makes the page feel slower. 300 ms is a common starting point, not a law. Measure how fast your users type and what a request costs. If the server answers in 30 ms, a shorter wait may be better. If each search costs money, a longer one or a Search button may be right.',
        'Tell the user what is going on. While `query` and `term` differ, a small "Searching…" is honest, although no request exists yet. And never announce each letter to a screen reader. Announce the number of results once it has settled.'
      ] },
      { title: 'Know when to stop', body: [
        'A short `useFetch` is fine for an internal page with three requests. Switch when the first of these wishes comes up: the same data in two places, keeping results when the user goes back, retries, refreshing in the background, endless lists, or updating a list after a change.',
        { callout: { kind: 'staff', paras: ['Each wish sounds like ten lines. Together they are a cache, and the hard part of a cache is to know when an entry is no longer valid. The React documentation itself recommends a framework or a client-side cache over fetching by hand in effects. Say this early in the interview: it shows that you see the end of the road.'] } }
      ] }
    ],
    walks: [
      { label: 'useDebouncedValue.js: the whole hook', lang: 'js',
        code: `// useDebouncedValue.js: follows a value once it has been quiet for a while
import { useEffect, useState } from 'react';

export function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}`,
        notes: [
          '`useState(value)` uses the argument only on the first render. Afterwards the state changes only when a timer rings.',
          'Each run of the effect remembers its own `value` and its own `id`. The cleanup of a run stops exactly the timer of that run.',
          'If the user types "a" and deletes it again within the delay, the timer rings and sets the value that is already there. React sees no difference, and no request is sent.',
          'When the component is removed, the cleanup runs too. No timer is left behind.'
        ] },
      { label: 'useFetch.js: small, but complete', lang: 'js',
        code: `// useFetch.js: loads one address, or nothing if it is null
import { useEffect, useState } from 'react';

const IDLE = { status: 'idle', data: null, error: null };
const LOADING = { status: 'loading', data: null, error: null };

export function useFetch(url) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (url === null) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const res = await fetch(url, { signal });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (!signal.aborted) setResult({ url, status: 'success', data, error: null });
      } catch (error) {
        if (!signal.aborted) setResult({ url, status: 'error', data: null, error });
      }
    }
    load();
    return () => controller.abort();
  }, [url]);

  if (url === null) return IDLE;
  if (result === null || result.url !== url) return LOADING;
  return result;
}`,
        notes: [
          'The state holds only **finished** results, together with the address they belong to. `idle` and `loading` are worked out in the last three lines.',
          'The effect function itself is not `async`, because an async function returns a promise and React expects a cleanup function. So `load` is a separate function inside.',
          'A cancelled request lands in `catch`. `signal.aborted` is true there, so nothing is stored and nobody sees an error.',
          '`IDLE` and `LOADING` are constants outside the hook. They are the same objects in each render, so a component may safely use the result as a dependency.',
          'If the user goes from tomato to basil and back before basil has answered, the stored tomato result is shown at once while it is loaded again. That is a kind gesture and not a cache: only one result is ever kept.'
        ] },
      { label: 'SeedSearch.jsx: the two hooks together', lang: 'jsx',
        code: `// SeedSearch.jsx: connects the field, the pause and the request
export function SeedSearch() {
  const [query, setQuery] = useState('');
  const term = useDebouncedValue(query.trim(), 300);
  const url = term ? '/api/seeds?q=' + encodeURIComponent(term) : null;
  const { status, data, error } = useFetch(url);
  const waiting = query.trim() !== term || status === 'loading';

  return (
    <section>
      <label>Search seeds
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <p role="status">
        {waiting ? 'Searching…' : status === 'success' ? data.length + ' results for ' + term : ''}
      </p>
      {status === 'error' && <p role="alert">The search failed: {error.message}</p>}
      {status === 'success' && data.length === 0 && <p>No seeds match "{term}".</p>}
      {status === 'success' && data.map(seed => <SeedRow key={seed.id} seed={seed} />)}
    </section>
  );
}`,
        notes: [
          '`query.trim()` goes into the hook, so a space at the end does not cause a new request.',
          'The address is an ordinary text. Two equal texts are equal for `Object.is`, so the effect runs only when the search really changes. No `useMemo` is needed.',
          '`waiting` covers both phases: the pause and the request. It is derived, so it can never get stuck.',
          'The number of results stands in an element with `role="status"`. A screen reader announces it when it changes, without moving the focus.'
        ] },
      { label: 'useSeeds.js: headers without the loop', lang: 'js',
        code: `// useSeeds.js: before, a new object on every render
const { data } = useFetch(url, { headers: { 'X-Shop': shopId } });

// useSeeds.js: after, the object is made inside the effect
function useSeeds(term, shopId) {
  const [result, setResult] = useState(null);
  const key = term ? shopId + '|' + term : null;

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    searchSeeds({ term, shopId, signal: controller.signal })
      .then(data => ({ status: 'success', data }), error => ({ status: 'error', error }))
      .then(r => { if (!controller.signal.aborted) setResult({ key, ...r }); });
    return () => controller.abort();
  }, [key, term, shopId]);

  if (key === null) return { status: 'idle' };
  return result?.key === key ? result : { status: 'loading' };
}`,
        notes: [
          'The hook accepts two strings. Strings are compared by their content, so the list `[key, term, shopId]` is stable.',
          '`searchSeeds` lives in the file with the API functions. It sets the header, encodes the text and checks `res.ok`. The hook deals only with time.',
          'The key contains the shop. If the user switches from the UK shop to the French one, the old result no longer fits, and the hook says `loading`.',
          'This is the point where you can feel the library coming: a key, a function and a signal are exactly what `useQuery` asks for.'
        ] }
    ],
    demos: [
      {
        title: 'Type into the seed shop',
        intro: 'Type a word such as "tomato", with a pause in the middle if you like. Each search takes 600 ms and is only simulated. Switch the wait or the cleanup off and compare the counters.',
        markup: `<div class="demo-controls"><label>Search seeds <input type="text" class="ch-q" autocomplete="off"></label><label>Wait <select class="ch-delay"><option value="0">0 ms</option><option value="150">150 ms</option><option value="300" selected>300 ms</option><option value="800">800 ms</option></select></label><label><span>Cleanup clears the timer</span><input type="checkbox" class="ch-clean" checked></label><button type="button" class="ch-auto">Type "tomato" for me</button><button type="button" class="ch-reset">Reset</button></div>
          <div class="demo-stage"><p>Debounced value: <strong class="ch-term"></strong></p><p>Keys: <strong class="ch-keys"></strong>, requests sent: <strong class="ch-sent"></strong>, cancelled: <strong class="ch-cut"></strong></p><p class="ch-list"></p></div><p class="demo-readout ch-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), seeds = ['Tomato Alicante', 'Tomato Roma', 'Tomatillo', 'Thyme', 'Basil Genovese', 'Beetroot', 'Carrot Nantes', 'Pea Kelvedon', 'Pumpkin', 'Lettuce'];
          let keys, sent, cut, term, timer, request, typing, last;
          function draw(list, note) {
            G.put($('.ch-term'), term ? '"' + term + '"' : 'empty'); G.put($('.ch-keys'), keys); G.put($('.ch-sent'), sent); G.put($('.ch-cut'), cut);
            if (list !== null) G.put($('.ch-list'), list);
            if (note) G.put($('.ch-read'), note);
          }
          function search(value) {
            if (value === term) return;
            if (request) { clearTimeout(request); request = null; cut++; }
            term = value;
            if (!term) { draw('Type a plant name.', 'The address is null, so no request is sent.'); return; }
            sent++; draw('Loading…', 'A request for "' + term + '" is under way.');
            request = setTimeout(() => { request = null; const hits = seeds.filter(s => s.toLowerCase().includes(term.toLowerCase())); draw(hits.length ? hits.join(', ') : 'No seeds match "' + term + '".', keys + (keys === 1 ? ' key, ' : ' keys, ') + sent + (sent === 1 ? ' request' : ' requests') + (cut ? ', ' + cut + ' of them cancelled.' : '.')); }, 600);
          }
          function changed() {
            const value = $('.ch-q').value.trim(), wait = Number($('.ch-delay').value);
            keys++;
            if ($('.ch-clean').checked) clearTimeout(timer);
            const round = last;
            timer = setTimeout(() => { if (round === last) search(value); }, wait); draw(null);
          }
          function reset() { last = {}; clearTimeout(timer); clearTimeout(request); clearInterval(typing); keys = sent = cut = 0; term = ''; request = null; $('.ch-q').value = ''; draw('Type a plant name.', 'Nothing has been sent yet.'); }
          $('.ch-q').addEventListener('input', changed);
          $('.ch-auto').addEventListener('click', () => { reset(); let i = 0; typing = setInterval(() => { $('.ch-q').value = 'tomato'.slice(0, ++i); changed(); if (i === 6) clearInterval(typing); }, 110); });
          $('.ch-reset').addEventListener('click', reset); ['.ch-delay', '.ch-clean'].forEach(s => $(s).addEventListener('change', reset));
          reset();
        },
        read: 'Without the cleanup there are as many requests as keys, only later. That is a delay and not a debounce.'
      },
      {
        title: 'Does this dependency start a loop?',
        intro: 'Choose what the caller passes, and what the hook writes into its dependency list. The simulation stops after 12 requests, but a browser would not.',
        markup: `<div class="demo-controls"><label>The caller passes <select class="cl-arg"><option value="inline">{ headers: { shop } } inline</option><option value="const">a constant outside the component</option><option value="string">the string shop</option></select></label><label>The hook lists <select class="cl-list"><option value="both">[url, options]</option><option value="url">[url] only</option></select></label><button type="button" class="cl-open">Open the page</button><button type="button" class="cl-shop">Switch shop from uk to fr</button></div>
          <div class="demo-stage"><ol class="cl-log"></ol></div><p class="demo-readout cl-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), fixed = { headers: { shop: 'uk' } };
          let shop = 'uk', deps = null, log = [], sentFor = null;
          const arg = () => { const k = $('.cl-arg').value; return k === 'inline' ? { headers: { shop } } : k === 'const' ? fixed : shop; };
          const shopOf = a => typeof a === 'string' ? a : a.headers.shop;
          // Renders until no effect has to run. Each answer sets state, which renders again.
          function settle() {
            let requests = 0;
            while (requests < 12) {
              const a = arg(), next = $('.cl-list').value === 'both' ? ['/api/seeds', a] : ['/api/seeds'];
              if (deps && next.every((d, i) => Object.is(d, deps[i]))) { log.push('render: nothing changed, the effect is skipped'); break; }
              deps = next; requests++; sentFor = shopOf(a); log.push('render: the effect runs, request ' + requests + ' for shop ' + sentFor);
            }
            return requests;
          }
          function show(n) {
            G.put($('.cl-log'), log.map(l => G.el('li', {}, l)));
            G.put($('.cl-read'), n >= 12 ? 'Endless loop: every render makes a new object.' : sentFor !== shop ? 'No loop, but the data is still for shop ' + sentFor + ', and the page says ' + shop + '.' : n === 0 ? 'No request was needed.' : n + (n === 1 ? ' request' : ' requests') + ', and the data fits the shop.');
          }
          function open() { shop = 'uk'; deps = null; sentFor = null; log = []; show(settle()); $('.cl-shop').disabled = false; }
          $('.cl-open').addEventListener('click', open);
          $('.cl-shop').addEventListener('click', () => { shop = 'fr'; log = ['the user switches to fr']; show(settle()); $('.cl-shop').disabled = true; });
          ['.cl-arg', '.cl-list'].forEach(s => $(s).addEventListener('change', () => { deps = null; $('.cl-shop').disabled = true; G.put($('.cl-log')); G.put($('.cl-read'), 'Press "Open the page".'); }));
          $('.cl-shop').disabled = true; G.put($('.cl-read'), 'Press "Open the page".');
        },
        read: 'Try the inline object with "[url] only". The loop is gone, and after switching the shop the page shows the wrong prices. Only the string together with the full list is right before and after the switch.'
      }
    ],
    mistakes: [
      { wrong: 'With a debounce I no longer need to cancel requests.', right: 'People pause in the middle of words. Two requests can still overlap, so `useFetch` has to drop the older one.' },
      { wrong: 'Two components that call `useFetch` with the same address share one request.', right: 'They share the code and nothing else. Each has its own state and sends its own request.' },
      { wrong: '`if (term) useFetch(url)` is a neat way to skip the request.', right: 'Hooks must be called in the same order in each render. Call it always and pass `null`.' },
      { wrong: 'I use the debounced value for the field as well, then there is only one state.', right: 'The letters would appear late. The field needs the immediate value, and only the request uses the delayed one.' },
      { wrong: 'The linter wants `options` in the list, but then it loops, so I switch the rule off.', right: 'The rule is right about the problem. Pass strings, or keep the object stable. Without the dependency the hook ignores changes.' },
      { wrong: '`useEffect(async () => { … })` is shorter.', right: 'An async function returns a promise, and React expects a cleanup function or nothing. Define the async function inside.' },
      { wrong: 'It sends one request now, so the search is finished.', right: 'Test it on a slow connection, with "&" in the text, with no results and with a failing server. Then watch in production how many requests one search causes.' }
    ],
    say: [
      'I would write two small hooks. `useDebouncedValue` keeps a second copy of a value and updates it with a timer in an effect. The cleanup clears the timer, so each key restarts the wait, and only the last value gets through. The field itself stays immediate.',
      '`useFetch` takes an address or null. The effect creates an AbortController, checks `res.ok`, and cancels in the cleanup. It checks `signal.aborted` before it stores a result. I store the address together with the result and compare while rendering. So the hook never returns the old data for a new address.',
      'If it needs headers, I do not accept an inline object as a dependency, because it is new on every render and starts an endless loop. I pass simple values and build the object inside, or keep the headers in an API function.',
      'I would stop there. As soon as two components need the same data, or we want caching, retries or refreshing, I would replace the inside with TanStack Query or SWR. If components only use hooks such as `useSeedSearch`, that change stays small.'
    ],
    follow: [
      ['Why debounce the value and not the function that sends the request?', 'A debounced function has to be the same function in every render, so it needs a ref or `useMemo`, and it may see old values. A debounced value is ordinary state, and the effect reacts to it. I would debounce a function when there is no value to follow, for example for an autosave. There I would also have to decide whether a waiting save is sent or dropped when the page closes.'],
      ['How does this compare with `useDeferredValue`?', '`useDeferredValue` helps with slow **rendering**: React shows the new text first and updates an expensive list later. It has no fixed delay and does not reduce the number of requests. For a search on the server I use the debounce. For filtering ten thousand rows in the browser I would try `useDeferredValue` first, because fast devices then do not wait for nothing.'],
      ['How do you test these hooks?', 'For the debounce I use fake timers: change the value three times, move the clock by 299 ms, expect the old value, move it one more, and expect the new one. For the fetch hook I answer requests from the test, in the wrong order, and check the result. I also test one component with both, because most mistakes are in the connection. Fake timers can make async code confusing, so I use them only where time is the subject.'],
      ['Would you add an `onSuccess` callback to `useFetch`?', 'I try to avoid it. A callback written inline is a new function on each render, so it brings back the dependency problem, and it invites people to copy the data into more state. The caller can use the returned data directly while rendering. If something must really happen once, such as a message after saving, it belongs in the event handler that started the save.'],
      ['How would you let the user try again after an error?', 'I would add a counter, `attempt`, to the state and to the dependency list, and return a `retry` function that raises it. The result has to remember the attempt as well, otherwise the old error stays on the page while it loads. It is about four lines. It is also the moment when I would ask whether we should take a library, because retries with growing waits are the next wish.']
    ],
    quiz: [
      ['A user types 8 letters with 120 ms between them. The delay is 300 ms, and there is a cleanup. How many times does the debounced value change?', 'Once, 300 ms after the last letter. Each of the first seven timers was cancelled after 120 ms.'],
      ['The same user, but the delay is 100 ms.', 'Eight times. The gap between two letters is longer than the delay, so each timer rings. A delay shorter than the typing rhythm does nothing useful.'],
      ['The page opens with `?q=basil`, and `query` starts with "basil". When does the first request go out?', 'At once, after the first render. `useState(value)` starts with "basil", so the hook does not wait for a timer.'],
      ['`useFetch(url)` has the status `success` for tomato, and the address changes to basil. Which status does the version in this guide return in the very next render?', '`loading`. The stored address is not the current one, and this is noticed while rendering, before any effect runs.'],
      ['A colleague writes `useFetch(term ? url : "")`. What happens with an empty field?', 'A request to the current page. An empty string is a valid relative address. Use `null` and test for it.'],
      ['A customer searches for "salt & vinegar", and the results are for "salt". What was forgotten?', '`encodeURIComponent`. The `&` ended the first parameter. The server received `q=salt ` and an unknown second one.'],
      ['Three components on one page call `useFetch("/api/basket")`. One of them changes the basket. What do the other two show?', 'The old basket. They do not know about each other. This is the moment for shared state or a query library.']
    ],
    takeaways: [
      'A custom hook shares behaviour, while every call keeps its own state.',
      'A debounce is a timer plus a cleanup, and without the cleanup it is only a delay.',
      'Keep the field immediate and use the delayed value only for the request.',
      'Waiting reduces the number of requests, and cancelling makes sure that the right answer wins.',
      'Store the address with the result, and work out `loading` while rendering.',
      'Skip a request by passing `null`, never by putting a hook inside an `if`.',
      'An inline object in a dependency list is new on each render and can start an endless loop.',
      'Move to a query library when the data has to be shared, cached or refreshed.'
    ],
    related: ['fix-fetch-race', 'useeffect-deps-cleanup', 'rules-of-hooks', 'tanstack-query-mfe', 'debounce-throttle-full'],
    staff: [
      'Hide `useFetch` behind hooks named after the product, so that a later move to a library touches a handful of files.',
      'Accept strings and numbers in shared hooks, and build objects inside the effect.',
      'Treat the delay as a product setting: measure typing speed, server time and cost per search.',
      'Two components with the same address are two requests. That is the signal to switch to a shared cache.'
    ],
    sources: [
      ['React Docs: Reusing Logic with Custom Hooks', 'https://react.dev/learn/reusing-logic-with-custom-hooks'],
      ['React Docs: useEffect, fetching data', 'https://react.dev/reference/react/useEffect#fetching-data-with-effects'],
      ['React Docs: useDeferredValue', 'https://react.dev/reference/react/useDeferredValue'],
      ['MDN: encodeURIComponent()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent']
    ],
    portal: {
      good: [
        '`useDebouncedValue`: state plus a timer in an effect on `[value, delay]`, with `clearTimeout` as the cleanup.',
        '`useFetch(url)`: skip on `null`, abort in the cleanup, check `res.ok` and `signal.aborted`, and store the address with the result.'
      ],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'async'], src: "useEffect(() => {\n  const id = setTimeout(() => setDebounced(value), delay);\n  return () => clearTimeout(id); // without this it is only a delay\n}, [value, delay]);" }
    }
  });
})();
