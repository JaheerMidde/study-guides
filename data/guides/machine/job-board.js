(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('job-board', {
    schema: 3,
    id: 'job-board',
    track: 'machine',
    order: 36,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Build a job board: load ids first, then the details in pages',
    concepts: ['react', 'data fetching', 'pagination', 'race conditions', 'machine coding'],
    build: { time: '40 min', needs: ['Load the list of ids, then six jobs at a time', '"Load more" adds the next six', 'Loading, error with a new try, and an end', 'No duplicates, also with quick clicking or after leaving the page'], hints: ['There are two kinds of requests: one for all ids, and one per job. Load the ids once.', '`Promise.all(ids.slice(from, from + 6).map(getJob))` loads one page and keeps the order.', 'Derive the next position from the number of loaded jobs, and ignore answers after the component has gone.'] },
    goal: 'After this guide you can load data in two steps, page by page, and handle every state in between without duplicates.',
    ask: ['Why does the server give **ids** first and not the jobs?', 'How do you load six details **at the same time**, and in the right order?', 'What if **one of six** requests fails?', 'What happens at a **double click** on "Load more"?'],
    plain: 'The public interface of Hacker News gives a list of five hundred job numbers. For each number, you have to ask again to get the title. This is a popular interview task, because everything about asynchronous code occurs in it in a small space.',
    start: {
      know: 'You know `fetch`, `Promise.all`, `useEffect` and the four states of a request.',
      need: 'Do not begin with the button. Write one function that loads **one page**, and test it. The first page and "Load more" are then the same call.'
    },
    words: [
      ['Endpoint', 'An address of the server for one kind of request.'], ['N+1 requests', 'One request for a list and then one more for each entry.'], ['Page', 'A part of the list that is loaded at once, here six entries.'], ['Promise.all', 'Waits for all promises and keeps the order of the list. It fails as soon as one fails.'], ['Promise.allSettled', 'Waits for all and says for each one whether it worked.'], ['AbortController', 'Cancels requests, for example when the component is removed.'], ['In flight', 'A request that was sent and has no answer yet.'],
      ['Concurrency limit', 'At most so many requests at the same time.'],
      ['Skeleton', 'Grey shapes in the size of the content, as long as it is loading.']
    ],
    big: [
      { figure: 'requests' },
      { word: ['Endpoint', 'We have two: `GET /ids` returns `[101, 102, …]`, and `GET /job/101` returns `{ id, title, by, url }`.'] },
      { word: ['N+1 requests', 'With 500 jobs these would be 501 requests. That is why we load only the six that can be seen.'] }
    ],
    lesson: [
      {
        title: 'Load one page',
        body: [
        { word: ['Page', '`ids.slice(from, from + SIZE)` cuts out the next ids. If fewer are left, `slice` simply returns fewer.'] },
        { word: ['Promise.all', 'All six requests start at the same time, so the page takes as long as the slowest one.'] },
        { play: { id: 'page', title: 'Try it: six at once', wait: 900, task: 'Load them one after another with `await` in a loop. How long does it take then?', js: 'const ids = [101, 102, 103, 104, 105, 106, 107, 108];\nconst getJob = id => new Promise(r => setTimeout(r, 20 + (id % 3) * 30, { id, title: \'Job \' + id }));\nconst loadPage = from => Promise.all(ids.slice(from, from + 6).map(getJob));\n\n(async () => {\n  const start = Date.now();\n  const first = await loadPage(0);\n  console.log(first.map(j => j.id), Date.now() - start < 150 ? \'at the same time\' : \'one after another\');\n  console.log((await loadPage(6)).map(j => j.id));\n  console.log((await loadPage(12)).length);\n})();' } },
        { think: { q: 'The answers arrive in a different order. Why is the result still sorted?', a: '`Promise.all` puts each value at the place of its promise in the list, whenever it arrives. If you wrote `jobs.push(job)` in each `then` instead, the order would be that of the network, and different each time.' } }
        ]
      },
      {
        title: 'Not too many requests at once',
        body: [
          'Six requests at the same time are fine. What if a page has 50 entries? Then 50 requests start at once. Over HTTP/1.1 the browser opens only six connections per host, the others wait. Over HTTP/2 all of them go out together, and the server has to answer 50 requests at the same moment.',
          { word: ['Concurrency limit', '"At most six at a time. As soon as one is finished, the next one starts." This is quicker than waiting for groups of six, because nobody waits for the slowest of a group.'] },
          { play: { id: 'limit', title: 'Try it: a small pool', task: 'Set the limit to 1 and then to 9. How long does it take?', js: "async function pool(items, limit, work) {\n  const results = new Array(items.length);\n  let next = 0;\n  async function worker() {                               // one of `limit` workers\n    while (next < items.length) {\n      const i = next++;                                   // take the next number. Nobody can come in between here.\n      results[i] = await work(items[i]);\n    }\n  }\n  await Promise.all(Array.from({ length: limit }, worker));\n  return results;                                         // in the order of the items, not of the answers\n}\nlet running = 0, most = 0;\nconst load = ms => { running++; most = Math.max(most, running); return new Promise(r => setTimeout(() => { running--; r(ms); }, ms)); };\nconst times = [90, 20, 20, 20, 60, 20, 20, 20, 30];\n(async () => {\n  const t = Date.now();\n  console.log(await pool(times, 3, load));\n  console.log('at most', most, 'at the same time, about', Math.round((Date.now() - t) / 10) * 10, 'ms');\n})();" } },
          'Look at `next++`. Two workers never get the same number, because JavaScript runs this line in one piece. Only at `await` does another one get its turn.',
          'In the interview, `Promise.all` for six jobs is right. Say in one sentence what you would do with fifty. You need not write it unless they ask.',
          { think: { q: 'Why a pool and not `Promise.all` in groups of three?', a: 'With groups everybody waits for the slowest of the group. In a pool a free worker takes the next one at once.' } }
        ]
      },
      {
        title: 'State',
        body: [
        { table: { title: 'Little state', head: ['Value', 'Stored?', 'Why'], rows: [['`ids`', 'yes', 'loaded once'], ['`jobs`', 'yes', 'the loaded details'], ['`status`', 'yes', 'loading, idle or failed'], ['page number', 'no', '`jobs.length` says where to go on'], ['is there more?', 'no', '`jobs.length < ids.length`']] } },
        { think: { q: 'What goes wrong if you store the page number as well?', a: 'After a failed request, the number has perhaps been increased already, and a page is skipped. Or it is increased twice by a double click. If the position follows from the loaded jobs, it always fits.' } }
        ]
      },
      {
        title: 'The first load',
        body: [
        { word: ['AbortController', 'If somebody leaves the page while loading, the answers are of no use to anybody. The cleanup cancels them.'] },
        { word: ['In flight', 'In development, StrictMode runs the effect twice. Without a cleanup, two loads would be in flight, and the first six jobs would appear twice.'] },
        { lines: { title: 'ids, then the first page', lang: 'jsx', rows: [
          ['useEffect(() => {', 'Once, when the component appears.'],
          ['  const controller = new AbortController();', 'One switch for all requests of this effect.'],
          ['  start(controller.signal);', 'Loads the ids, then the first page.'],
          ['  return () => controller.abort();', 'Cancel everything. An aborted request rejects with an `AbortError`, which we ignore.'],
          ['}, []);', 'No dependencies.']
        ] } },
        { think: { q: 'Why is the first page loaded in the same function as the ids, and not in a second effect on `ids`?', a: 'Chains of effects are hard to follow: one sets a state, which starts the next effect. One async function with two steps reads from top to bottom and has one place for the errors.' } }
        ]
      },
      {
        title: 'What do people see while they wait?',
        body: [
          'Loading takes 300 milliseconds, or perhaps 3 seconds. What do you show in that time?',
          { table: { title: 'Three ways', head: ['Way', 'When?'], rows: [
            ['nothing', 'under about 200 ms. A flash of a spinner disturbs more than it helps.'],
            ['a spinner', 'if one does not know what is coming'],
            ['grey shapes', 'if one knows the shape, as with our cards']
          ] } },
          { word: ['Skeleton', 'Grey boxes in the shape of the cards. One sees at once what is coming, and nothing jumps when the content arrives. This only works if they have the **same height** as the real cards.'] },
          { lines: { title: 'Loading for everybody', lang: 'jsx', rows: [
            ["<ul aria-busy={status === 'loading'}>", 'Tells a screen reader that something is still happening here.'],
            ['  {jobs.map(job => <JobCard key={job.id} job={job} />)}', 'The loaded ones stay, also when more are being loaded.'],
            ["  {status === 'loading' && Array.from({ length: SIZE }, (_, i) => (", 'As many placeholders as are coming.'],
            ["    <li key={'wait' + i} className=\"skeleton\" aria-hidden=\"true\" />", 'Only for the eyes. A screen reader should not read out six empty entries.'],
            ['  ))}', "The end of `{status === 'loading' && Array.from({ leng …`."],
            ['</ul>', 'The end of the list.'],
            ["<p role=\"status\">{status === 'loading' ? 'Loading jobs …' : `${jobs.length} of ${ids.length} jobs`}</p>", 'The same information as a sentence. It is read out when it changes.']
          ] } },
          'The last line is worth a lot. After "Load more" someone with a screen reader hears "12 of 48 jobs". Without it nothing seems to happen at all.',
          'And where does the focus go? It stays on the button, which has moved down. This is right: another press loads more. Only if the button disappears at the end does the focus need a new place. Give it to the first of the new jobs.',
          { think: { q: 'Why do the placeholders come **below** the loaded jobs and not instead of them?', a: 'The person is just reading. If the list disappeared, their place would be lost.' } }
        ]
      },
      {
        title: 'Load more, without duplicates',
        body: [
        'Two quick clicks both see the same `jobs.length`. So both would load the same page.',
        { play: { id: 'double', title: 'Try it: a double click', wait: 500, task: 'Remove the line with `if (busy) return`. What is in the list then?', js: 'let jobs = [1, 2], busy = false;\nconst loadPage = from => new Promise(r => setTimeout(r, 30, [from + 1, from + 2]));\nasync function more() {\n  if (busy) return;\n  busy = true;\n  const next = await loadPage(jobs.length);\n  jobs = [...jobs, ...next];\n  busy = false;\n}\nmore(); more();\nsetTimeout(() => console.log(jobs), 100);' } },
        { think: { q: 'Is it enough to disable the button while loading?', a: 'Nearly always, because React renders after a click before the next one arrives. But `disabled` throws the focus away, and a list that loads by scrolling has no button. A check in the function always protects. In React, the variable belongs in a ref, because state keeps the old value within the same render.' } }
        ]
      },
      {
        title: 'When something fails',
        body: [
        { word: ['Promise.allSettled', 'With `Promise.all`, one broken job makes the whole page fail. With `allSettled`, five appear and one is missing.'] },
        { stepper: 'fail' },
        { ordered: ['**The ids fail:** nothing can be shown. A message and "Try again" for everything.', '**A page fails:** the loaded jobs stay. The message stands below them, and the button becomes "Try again".', '**One job is missing:** show the others. The interface also returns `null` for deleted jobs, so filter them out.'] },
        { think: { q: 'If we filter out missing jobs, `jobs.length` no longer fits the position. What do you do?', a: 'Store the position itself: `loaded` = number of ids that were asked for. Or keep a placeholder in the list, for example `{ id, missing: true }`, and skip it while rendering. The second way keeps `jobs.length` as the only truth.' } }
        ]
      },
      {
        title: 'Loading while scrolling, or a button?',
        body: [
          '"Can it load more automatically when I scroll?" This question nearly always comes. It is quickly added, because `loadMore` already has a guard:',
          { lines: { title: 'A guard at the end of the list', lang: 'jsx', rows: [
            ['const end = useRef(null);', 'An empty element behind the last job.'],
            ['useEffect(() => {', 'Runs again when `loadMore` changes.'],
            ['  const observer = new IntersectionObserver(([entry]) => {', 'Calls us when the element comes into view.'],
            ['    if (entry.isIntersecting) loadMore();', 'The guard in `loadMore` prevents double loading.'],
            ["  }, { rootMargin: '300px' });", 'Already 300 pixels beforehand, so that nobody has to wait.'],
            ['  observer.observe(end.current);', 'Watch this element.'],
            ['  return () => observer.disconnect();', 'Tidy up.'],
            ['}, [loadMore]);', '`loadMore` must be stable, otherwise a new observer is made at each render.']
          ] } },
          'But is it better? It depends on what people want to do here:',
          { table: { title: 'Button or by itself?', head: ['', 'Button', 'Automatic while scrolling'], rows: [
            ['searching and comparing', 'better: there is an end, and you find your place again', 'easy to lose your place'],
            ['browsing for fun', 'annoying', 'good'],
            ['a footer with contact details', 'can be reached', 'keeps moving away'],
            ['keyboard and screen reader', 'a clear stop', 'hard to leave the list']
          ] } },
          'For a job board the button is the better choice. Say so, and give the reason with the footer. A mixture works too: load three pages automatically, then show a button.',
          'If the whole list is longer than a few hundred entries, the page becomes slow, because everything stays in the DOM. Then only draw the visible rows, or use real pages with addresses, `?page=3`. These can also be shared.',
          { think: { q: 'The observer calls once, loads, and then nothing comes any more, although the end is still visible. Why?', a: 'It only reports **changes**. If the new entries do not push the element out of view, it stays visible and nothing changes. So after loading, check again whether there is room, or observe anew.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Reducing the number of requests', body: [
        'Six requests per page are fine over HTTP/2, which sends them over one connection. Better would be one endpoint for several ids: `/jobs?ids=101,102`. If you may talk to the backend, ask for it. That is a good remark in an interview: the best solution is not always in the frontend.'
      ] },
      { title: 'With TanStack Query', body: [
        '`useInfiniteQuery` does the pages, the states, the cancelling and the repetition. Six `useQueries` cache each job separately, so that the detail page can use it. In an interview, write it by hand once and then say which library you would take.'
      ] },
      { title: 'Going back', body: [
        'Somebody opens job 40, reads and goes back. If the list starts again with six jobs, the position is lost. Keep the loaded jobs in a cache outside the component, or write the number of loaded ones into the address: `?count=42`.'
      ] },
      { title: 'New jobs at the top', body: [
        'With a fixed list of ids, nothing moves while somebody reads. This is the advantage of loading the ids first. With page numbers from the server, a new entry would push the last job of page 1 onto page 2, and it would appear twice.'
      ] }
    ],
    walk: [
      'The complete board. The two functions of the interface come in as props, so that it can be tested without a network:',
      { code: { label: 'JobBoard.jsx', lang: 'jsx', src: 'const SIZE = 6;\n\nfunction JobBoard({ getIds, getJob }) {\n  const [ids, setIds] = useState([]);\n  const [jobs, setJobs] = useState([]);\n  const [status, setStatus] = useState(\'loading\');\n  const busy = useRef(false);\n  const signal = useRef(null);\n\n  async function load(knownIds, from) {\n    if (busy.current) return;\n    busy.current = true;\n    const mySignal = signal.current;\n    setStatus(\'loading\');\n    try {\n      const all = knownIds ?? await getIds(mySignal);\n      const results = await Promise.allSettled(\n        all.slice(from, from + SIZE).map(id => getJob(id, mySignal))\n      );\n      if (mySignal.aborted) return;\n      if (results.length > 0 && results.every(r => r.status === \'rejected\')) throw results[0].reason;\n      const page = results.map((r, i) => r.value ?? { id: all[from + i], missing: true });\n      setIds(all);\n      setJobs(old => [...old, ...page]);\n      setStatus(\'idle\');\n    } catch {\n      if (!mySignal.aborted) setStatus(\'failed\');\n    } finally {\n      if (mySignal === signal.current) busy.current = false;\n    }\n  }\n\n  useEffect(() => {\n    const controller = new AbortController();\n    signal.current = controller.signal;\n    busy.current = false;\n    load(null, 0);\n    return () => controller.abort();\n  }, []);\n\n  const more = () => load(ids.length ? ids : null, jobs.length);\n  const finished = status === \'idle\' && jobs.length >= ids.length;\n\n  return (\n    <section aria-busy={status === \'loading\'}>\n      <h2>Jobs</h2>\n      <ul>\n        {jobs.filter(job => !job.missing).map(job => (\n          <li key={job.id}><a href={job.url}>{job.title}</a> <small>by {job.by}</small></li>\n        ))}\n      </ul>\n      <p role="status">\n        {status === \'loading\' && \'Loading…\'}\n        {status === \'failed\' && \'The jobs could not be loaded.\'}\n        {finished && (ids.length ? \'These are all jobs.\' : \'There are no jobs at the moment.\')}\n      </p>\n      {!finished && (\n        <button type="button" aria-disabled={status === \'loading\'} onClick={more}>\n          {status === \'failed\' ? \'Try again\' : \'Load more\'}\n        </button>\n      )}\n    </section>\n  );\n}', notes: ['**One `load` for everything:** first page, further pages, and trying again after an error.', '**`busy` is a ref**, because two clicks in the same render must see the change at once.', '**`mySignal`** belongs to this call. After an unmount or the second run of StrictMode, it is aborted, and the answer is ignored.', '**All six failed:** this is treated as a network error. Single failures become `missing`.', '**`r.value ?? …`** also catches jobs for which the server returns `null`.'] } }
    ],
    mistakes: [
      { wrong: 'Loading all 500 details.', right: 'Only the page that is needed.' },
      { wrong: '`await` for each job in a loop.', right: 'Start all of the page together, then wait.' },
      { wrong: 'Storing page number, "has more" and jobs.', right: 'Derive the first two from the jobs and the ids.' },
      { wrong: 'Replacing the list by an error message.', right: 'Keep what is loaded, and show the message below.' },
      { wrong: 'An effect without a cleanup.', right: 'Abort the requests, or StrictMode shows duplicates.' },
      { wrong: 'Fifty requests at the same time with `Promise.all`.', right: 'Limit them with a small pool, or ask for one address that gives several jobs.' }
    ],
    say: [
      'There are two endpoints, so I load the ids once and then the details page by page. One function loads a page, and the first load, load more and retry all use it.',
      'I fetch the six details in parallel. Promise.allSettled keeps the order and lets one broken job fail without losing the other five.',
      'The position is derived from the number of loaded jobs. A ref guards against double clicks, and an AbortController cancels everything on unmount.',
      'On an error the loaded jobs stay, and the button becomes a retry.'
    ],
    follow: [
      ['Why does your guard use a ref and not the state `status`?', 'Within one render, `status` is a constant. If two clicks come before the next render, both see "idle". A ref changes immediately.'],
      ['How would you show placeholders while loading?', 'I render as many skeleton rows as will come: `Math.min(SIZE, ids.length - jobs.length)`. They have the height of a real row, so nothing jumps. That keeps the CLS, the layout shift value, at zero.'],
      ['How do you test it?', 'With pretended functions: `getJob` rejects for one id, or resolves with a delay. Then I check the number and order of the rows, the texts for the states, and that a double click calls `getJob` only six times.'],
      ['How would you load by scrolling?', 'An `IntersectionObserver` on an element at the end calls the same `more`. After an error I would not go on automatically, only with the button.'],
      ['How do you limit the number of requests at the same time?', 'A pool: some workers, each takes the next number from a common counter until none is left. The results are stored by their position.'],
      ['Would you load automatically when scrolling?', 'Not for a job board: people compare and want to reach the footer. If so, with `IntersectionObserver` and the same guard, and with a button after some pages.']
    ],
    quiz: [
      ['How many requests does the first page need?', 'Seven: one for the ids and six for the details.'],
      ['Does `Promise.all` sort by arrival?', 'No. It keeps the order of the list.'],
      ['Where does the next page begin?', 'At `jobs.length`.'],
      ['Why is `busy` a ref?', 'It must change at once, without waiting for a render.'],
      ['What happens to the loaded jobs after an error?', 'They stay.'],
      ['What does an `IntersectionObserver` report: a state or a change?', 'A change. If the element stays visible, no new call comes.']
    ],
    takeaways: [
      'One function for one page.',
      'Together, not one after another.',
      'Position from the loaded data.',
      'Guard with a ref, cancel in the cleanup.',
      'Keep what is there when something fails.'
    ],
    figures: [
      { id: 'requests', viewBox: '0 0 360 170', title: 'Two steps, then page by page', desc: 'First ids, then six jobs in parallel, later six more after a click.', caption: 'The width shows the time. The six details run at the same time.',
        svg: `${B(4, 6, 80, 30, 'f-yellow', 'ids')}${[70, 96, 60, 84, 110, 74].map((w, i) => `<rect class="f-blue" x="90" y="${6 + i * 24}" width="${w}" height="18" rx="4"/>`).join('')}${T(145, 164, 'jobs 1 to 6', 'd-dim d-small d-mid')}${A('M206 72 H232')}${T(219, 62, 'click', 'd-dim d-small d-mid')}${[80, 60, 100, 70, 90, 64].map((w, i) => `<rect class="f-green" x="240" y="${6 + i * 24}" width="${w}" height="18" rx="4"/>`).join('')}${T(294, 164, 'jobs 7 to 12', 'd-dim d-small d-mid')}` }
    ],
    steppers: [
      { id: 'fail', viewBox: '0 0 360 120', title: 'Job 103 does not answer', desc: 'With Promise.all all are lost. With allSettled five are shown.',
        svg: frames([[[1, 1, 0, 1, 1, 1], 'f-grey', 'Six requests. The one for 103 fails.'], [[0, 0, 0, 0, 0, 0], 'f-red', 'Promise.all rejects. The five good answers are lost for the page.'], [[2, 2, 0, 2, 2, 2], 'f-green', 'Promise.allSettled reports each one separately. Five jobs appear, and one is left out.']].map(([l, c, t]) => [t, l.map((v, i) => B(6 + i * 59, 36, 54, 44, v === 2 ? 'f-green' : v ? 'f-grey' : 'f-red', String(101 + i))).join('')])) }
    ],
    demos: [],
    prereqs: [['promise-combinators', '`all` and `allSettled`'], ['fix-fetch-race', 'cancelling old requests'], ['pagination-ellipsis', 'pages of a list']],
    related: ['infinite-scroll-feed', 'fix-fetch-race', 'promise-combinators', 'offset-vs-cursor-pagination', 'concurrency-promise-pool'],
    staff: ['Suggest one endpoint for several ids. It is the better solution.', 'Say which failures are shown to people and which are only reported.', 'Mention the cache for going back.'],
    sources: [
      ['Hacker News API on GitHub', 'https://github.com/HackerNews/API'],
      ['MDN: Promise.allSettled()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled'],
      ['MDN: AbortController', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController'],
      ['React: StrictMode', 'https://react.dev/reference/react/StrictMode']
    ],
    portal: { good: ['Load the ids once, then six details at a time in parallel. One `load(ids, from)` serves the first page, "Load more" and the retry; the position is `jobs.length`.', '`Promise.allSettled` keeps the order and survives one broken job. Guard double clicks with a ref, abort in the cleanup, and keep loaded jobs after an error.'], code: { lang: 'jsx', tags: ['react', 'fetching', 'machine coding'], src: 'async function load(ids, from) {\n  if (busy.current) return;\n  busy.current = true;\n  try {\n    const results = await Promise.allSettled(ids.slice(from, from + 6).map(getJob));\n    const page = results.map((r, i) => r.value ?? { id: ids[from + i], missing: true });\n    setJobs(old => [...old, ...page]);\n  } finally { busy.current = false; }\n}\nconst more = () => load(ids, jobs.length);\nconst finished = jobs.length >= ids.length;' } }
  });
})();
