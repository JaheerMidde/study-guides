(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the field, four places that can answer, and how far the question got.
  const fr = (text, reach, where, time, note, k = 'd-dim') => `${B(14, 14, 170, 40, 'f-yellow', [text, 'd-mono d-bold'])}${['memory', 'edge', 'server', 'index'].map((n, i) => `${i ? A(`M${206 + i * 128 - 20} 34 H${206 + i * 128 - 2}`) : A('M184 34 H204')}${B(206 + i * 128, 14, 104, 40, i === where ? 'f-green' : i < reach ? 'f-blue' : 'f-none', [n, i < reach || i === where ? R : S])}`).join('')}${T(99, 86, 'time after the key', S + ' d-mid')}${B(34, 96, 130, 36, 'f-grey', [time, 'd-mono d-bold'])}${T(450, 118, note, k + ' d-small d-mid')}`;

  registerGuide('design-autocomplete-e2e', {
    schema: 2,
    id: 'design-autocomplete-e2e', track: 'method', order: 2, level: 'Hard',
    title: 'Design an autocomplete service end to end: client, API, ranking and caching',
    concepts: ['system-design', 'performance', 'caching', 'accessibility'],
    verified: '2026-12-25',
    goal: 'The seed shop Thistlewood sells 100,000 kinds of seeds. Whoever types "tom" wants to see tomatoes before the next letter. At first, Matteo asked the database with each letter, and one question took 12 ms of calculation. Then he put everything into the cache, and a name that had to disappear was still there a quarter of an hour later. By the end of this guide you will be able to design suggestions from the field to the ranking, say with numbers where each question ends, and know what each cache costs you.',
    question: ['Design the suggestions for the search of a large shop: ten million visitors a day. They appear while typing, they are in a sensible order, and they are quick everywhere in the world.'],
    ask: [
      'How many questions per second arrive, and how do you keep **most of them** away from the server?',
      'How does one find the best eight of 100,000 names in a **thousandth** of a millisecond?',
      'Where does the **order** come from, and why does it get worse by itself?',
      'What may be in the shared **cache**, and how does something wrong get out again?'
    ],
    plain: 'While somebody types a few letters, the right words should appear below. How do you do this for millions of people at once, quickly and without revealing anything about them?',
    expects: [
      'That you agree on **numbers** first: people, letters, answer time.',
      'That the client asks rarely: wait, remember, filter by itself.',
      'That the best results per beginning are calculated **in advance**.',
      'That the shared answer is the **same for everybody**, and private things stay on the device.',
      'That the search still works when the suggestions are **gone**.'
    ],
    words: [
      ['Suggestion', 'A word that is offered while one is still typing.'],
      ['Beginning', 'The letters typed so far. Often called a prefix.'],
      ['p95', '95 of 100 answers are at least this quick.'],
      ['Edge', 'Servers of a CDN close to the visitor. They keep copies of answers.'],
      ['Origin', 'Our own server, behind the edge.'],
      ['Hit rate', 'How many questions a cache can answer by itself.'],
      ['`s-maxage`', 'How long shared caches may keep an answer, in seconds.'],
      ['`stale-while-revalidate`', 'For this long, the old answer may still be given while a new one is being fetched.'],
      ['Folding', 'Small letters, no accents, single spaces. Then different spellings become one.'],
      ['Index', 'A table that was calculated in advance: beginning to results.'],
      ['Trie', 'A tree of letters. Our index is the same in a flat form.'],
      ['Ranking', 'The order of the results.'],
      ['Feedback loop', 'What is on top gets clicked, and what gets clicked is on top.'],
      ['Purge', 'Telling the edge to forget an answer at once.']
    ],
    prereqs: [['autocomplete-build', 'the field itself, with keys and roles'], ['design-method', 'how such a conversation runs'], ['concurrency-promise-pool', 'requests that overtake each other']],
    analogy: {
      title: 'the counter of the seed shop',
      paras: [
        'In the old shop, a customer says "To ...", and Ulla already has a drawer in her hand. She did not go through 100,000 bags for it. On each drawer stands a beginning, and in it lie the eight kinds that are asked for most often. In the evening, when nobody is there, she sorts the drawers anew, by what was sold that day.',
        'Most questions do not even get to her. A list with the most frequent answers hangs at the entrance. And whoever has just asked still remembers what she said. Only if somebody wants something rare does she walk to the drawers. What **this** customer bought last time is not on the list at the entrance, of course. It is on the slip in their own pocket.'
      ]
    },
    figures: [
      {
        id: 'funnel', viewBox: '0 0 720 236', title: 'Where the questions end: 100,000 searches, simulated',
        desc: '630,630 keys are pressed. After waiting 120 milliseconds, 363,175 questions are left. 6,073 of them are answered by the device itself. 310,161 are answered by the edge. 46,941 reach our server, 7 percent of the keys.',
        caption: 'A simulation with invented people, not a measurement of a real shop. But the **shape** is always like this.',
        svg: `${[['keys pressed', 630630, 'f-grey'], ['asked, after 120 ms without a key', 363175, 'f-blue'], ['leave the device', 357102, 'f-blue'], ['reach our server', 46941, 'f-green']].map(([n, v, k], i) => `${T(14, 42 + i * 50, n, R)}<rect class="${k}" x="250" y="${20 + i * 50}" width="${v / 630630 * 380}" height="34" rx="6"/>${T(258 + v / 630630 * 380, 42 + i * 50, v.toLocaleString('en-GB'), 'd-bold d-small')}`).join('')}${T(360, 226, 'the edge keeps each answer for 5 minutes, 200 searches per second', S + ' d-mid')}`
      },
      {
        id: 'drawers', viewBox: '0 0 720 208', title: 'The drawers: for each beginning, the best ones',
        desc: 'The seeds are gone through in the order of their popularity: Cherry tomato, Tomatillo, Yellow tomato. Each one is put under all its beginnings, also those of later words. Under tom lie Cherry tomato, Tomatillo, Yellow tomato. The best is on top by itself.',
        caption: 'If the **most popular** ones are put in first, no list ever has to be sorted.',
        svg: `${T(110, 24, 'most popular first', 'd-bold d-small d-mid')}${['1. Cherry tomato', '2. Tomatillo', '3. Yellow tomato'].map((t, i) => B(14, 38 + i * 48, 192, 38, 'f-grey', [t, R])).join('')}${[57, 105, 153].map(y => A(`M206 ${y} H268`)).join('')}${T(420, 24, 'beginnings', 'd-bold d-small d-mid')}${[['c, ch, che, ...', 't, to, tom, ...'], ['t, to, tom, ...', ''], ['y, ye, yel, ...', 't, to, tom, ...']].map(([a, b], i) => `${B(272, 38 + i * 48, 142, 38, a[0] === 't' ? 'f-blue' : 'f-none', [a, M])}${b ? B(420, 38 + i * 48, 142, 38, 'f-blue', [b, M]) : ''}`).join('')}${B(592, 38, 114, 134, 'f-green', ["'tom'", 'd-mono d-bold'], ['Cherry t.', S], ['Tomatillo', S], ['Yellow t.', S])}${A('M562 105 H588', '-good')}${T(360, 198, 'found by the second word as well: "cherry tom..."', S + ' d-mid')}`
      },
      {
        id: 'waiting', viewBox: '0 0 720 206', title: 'How long should the client wait?',
        desc: 'Without waiting: 564,149 questions, and people type 5.3 letters until they find it. With 120 milliseconds: 363,175 questions and 5.8 letters. With 200 milliseconds: 212,931 questions and 7.0 letters.',
        caption: 'Waiting saves questions, but it costs **letters**. With 200 ms, suggestions come too late to be of use.',
        svg: `${T(260, 22, 'questions for 100,000 searches', 'd-bold d-small d-mid')}${T(610, 22, 'letters typed', 'd-bold d-small d-mid')}${[['0 ms', 564149, '5.3', 'f-red', 'f-green'], ['120 ms', 363175, '5.8', 'f-green', 'f-green'], ['200 ms', 212931, '7.0', 'f-green', 'f-red']].map(([w, q, l, a, b], i) => `${T(14, 62 + i * 52, w, 'd-mono d-small')}<rect class="${a}" x="90" y="${40 + i * 52}" width="${q / 564149 * 330}" height="36" rx="6"/>${T(100 + q / 564149 * 330, 63 + i * 52, q.toLocaleString('en-GB'), R)}${B(560, 40 + i * 52, 100, 36, b, [l, 'd-mono d-bold'])}`).join('')}`
      },
      {
        id: 'loop', viewBox: '0 0 720 200', title: 'Eight seeds that are all wanted equally often',
        desc: 'If the list is ordered by clicks, one of them has 25 percent of all clicks after 20,000 searches, the last ones 9. If clicks far down count more, all of them have 12 or 13 percent.',
        caption: 'Nobody prefers the first one. It was on top by **chance**, and that is why it stayed there.',
        svg: `${[['ordered by clicks', [25, 15, 12, 11, 10, 10, 9, 9], 14, 'f-red'], ['corrected by the place', [13, 13, 13, 13, 13, 12, 12, 12], 376, 'f-green']].map(([t, v, x, k]) => `${T(x + 160, 22, t, 'd-bold d-small d-mid')}${v.map((n, i) => `<rect class="${i ? 'f-grey' : k}" x="${x + i * 41}" y="${166 - n * 5}" width="34" height="${n * 5}" rx="4"/>${T(x + 17 + i * 41, 158 - n * 5, n, S + ' d-mid')}`).join('')}`).join('')}${T(360, 190, 'percent of the clicks', S + ' d-mid')}`
      },
      {
        id: 'gone', viewBox: '0 0 720 196', title: 'A wrong name has to disappear. How long does it take?',
        desc: 'Blocked on the server at once. The edge may keep it for 300 seconds and give out the old answer for another 600. After that, the browser keeps it for 60. Together 960 seconds, 16 minutes. With a purge at the edge only the 60 seconds of the browser are left.',
        caption: 'Each number in `Cache-Control` is also a promise about how long a **mistake** stays visible.',
        svg: `${T(14, 48, 'only blocked', 'd-bold d-small')}${B(130, 24, 180, 42, 'f-orange', ['edge: 300 s', R])}${B(312, 24, 330, 42, 'f-red', ['edge, old answer: 600 s', R])}${B(644, 24, 62, 42, 'f-blue', ['60 s', R])}${T(418, 88, '16 minutes', 'd-bad d-small d-mid')}${T(14, 138, 'and purged', 'd-bold d-small')}${B(130, 114, 62, 42, 'f-blue', ['60 s', R])}${T(208, 140, 'only the browsers of those who have just seen it', S)}${T(418, 184, 'from the moment it is blocked', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'tom', viewBox: '0 0 720 146', title: 'One customer, seven moments',
      desc: 'Seven frames with the field, the four places memory, edge, server and index, and the time after the key. 1: t, 90 ms later the next letter, nobody is asked. 2: to, the edge answers, 140 ms. 3: win red, the server and the index answer, 220 ms. 4: the answer is complete. 5: win red t is filtered from memory, 0 ms. 6: back to win red, from memory. 7: the server does not answer, Enter still searches.',
      svg: `<g class="step-frame" data-caption="Step 1: a t. The next letter comes after 90 ms already, so nobody is asked. The best question is the one that is never sent.">${fr('t', 0, -1, '90 ms', 'the next key was quicker')}</g>
        <g class="step-frame" data-caption="Step 2: to, and then a small pause. After 120 ms the question is sent. Somebody else has asked for to in the last five minutes, so the edge answers.">${fr('to', 1, 1, '140 ms', '120 waiting + 20 to the edge', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: win red is rare. The edge does not know it and asks our server. That one looks into the index, which takes no time worth mentioning. The way there and back takes the longest.">${fr('win red', 3, 3, '220 ms', '120 + 100 to the server and back')}</g>
        <g class="step-frame" data-caption="Step 4: the answer says complete: true. There are only five seeds that fit, and all of them are here. This one word saves many questions.">${fr('win red', 0, 0, '220 ms', 'five hits, and that is all', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: one more letter. What fits win red t must be among the five. So the device filters them itself. No waiting, no question.">${fr('win red t', 0, 0, '0 ms', 'filtered from what is there', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: a typing mistake, and back. The device still remembers win red.">${fr('win red', 0, 0, '0 ms', 'remembered', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: now the server does not answer. The list stays empty, there is no red message. She presses Enter, and the search opens as always.">${fr('tansy', 3, -1, '-', 'no suggestions, but the search works', 'd-warn')}</g>`
    }],
    bigPicture: [
      'Suggestions are a help, not the search itself. This sentence decides nearly everything. A help has to be quick, or it is of no use. It may be a few minutes old. And if it is missing, nobody may be stopped by it. So we may keep copies everywhere, and we may leave things out.',
      { figure: 'funnel' },
      'The design is a series of sieves. The device asks only when somebody pauses. What it knows already, it does not ask again. What others have asked not long ago is answered by the edge. The little that is left gets to our server, and there the answer lies ready in a table. In this simulation, seven of a hundred keys arrive there.'
    ],
    stepsIntro: ['Matteo looks after the search at Thistlewood, Ulla knows the seeds. The numbers come from two sources. The index with 100,000 names was built and measured with Node 24. The people are simulated: 100,000 searches, with typical pauses between the keys and with typing mistakes. Client and server have five tests, one of them over real HTTP.'],
    steps: [
      {
        title: 'agree on numbers first',
        body: [
          'Ten million visitors, three searches each, six letters per search. That is 180 million keys a day, so 2,083 per second on average. In the evening it is five times as much: about **10,000** per second. Do this calculation out loud. It takes thirty seconds and shows that one server that calculates for 12 ms per question would not be enough.',
          'How quick is quick? People feel an answer up to about 100 ms as immediate. But one has to say what is being counted. If the client waits for 120 ms, no server in the world can keep to "100 ms after the key". So agree: 100 ms **after the question was sent**, for 95 of 100.',
          'Ask the most important question at the end: are the suggestions the same for everybody? If yes, they can be cached for everybody. This changes the whole design.'
        ]
      },
      {
        title: 'the client: ask rarely',
        body: [
          { figure: 'waiting' },
          'Four rules, in this order. Wait until nobody has pressed a key for 120 ms. Remember what was answered for a minute. Break off old questions, and never show an answer to an old question. And the fourth, which is rarely known: if the server says "that is **all** there is", filter by yourself.',
          'The simulation shows why nobody should wait too long. With 200 ms, four out of ten questions are saved once more. But people have typed the whole word by then, and the suggestions come too late.',
          { stepper: 'tom' }
        ]
      },
      {
        title: 'the interface: one address, one answer',
        body: [
          '`GET /suggest?q=tom&lang=en` gives `{ items, complete }`. No cookie, no name, no "for you". Then the address decides alone what comes back, and each cache in between can help.',
          'So the client folds the text **before** asking: small letters, no accents, single spaces. Otherwise "Tom", "tom " and "TOM" are three addresses, and the edge fetches the same thing three times.',
          'What this person searched for last also belongs into the list. But it comes from their own device and is put on top there. Never mix it into the shared answer. If it lands in the cache of the edge, a stranger sees it.'
        ]
      },
      {
        title: 'the index: calculate in advance',
        body: [
          { figure: 'drawers' },
          'Going through all 100,000 names took **11.75 ms** per question. Looking it up in the finished table took **0.0002**. The table contains 22,436 beginnings with the best eight for each, needs about 4 MB, and was built in 0.6 seconds.',
          'In books this is called a trie with the best results in each node. A `Map` from beginnings to results does the same and is easier to understand. For a hundred million names it no longer fits into one memory. Then one divides it by the first letters.',
          'What it cannot do: typing mistakes. "tomatoe" finds nothing. For this there are search engines with fuzzy matching, which take 10 to 30 ms. Ask them only when the table finds nothing.'
        ]
      },
      {
        title: 'the order: count, but carefully',
        body: [
          'The simplest good order is: what was clicked most often in the last few weeks. Old clicks count less, so that Christmas trees disappear in January. This is calculated at night or each hour, in a job of its own. A new table is made, and then it is exchanged as a whole. Nobody counts while somebody is typing.',
          { figure: 'loop' },
          'And there is a trap in it. What is on top gets clicked because it is on top. In the simulation, eight seeds were wanted equally often, and yet one of them ended up with 25 % of the clicks. If one lets clicks further down count more, all have the same again. Without such a correction, a good new kind never has a chance.'
        ]
      },
      {
        title: 'the caches, and the way back',
        body: [
          '`public, max-age=60, s-maxage=300, stale-while-revalidate=600`. The browser keeps it for a minute, the edge for five. After that, the edge may give out the old answer for ten more minutes while it fetches a new one. Nobody ever waits.',
          { figure: 'gone' },
          'Now somebody\'s private name stands among the suggestions, or an insult. It is blocked on the server within a second. But the edge still gives it out for up to 15 minutes, and a browser for one more. So blocking needs **two** steps: the list on the server and a purge at the edge. Try this out before it is needed.',
          { callout: { kind: 'warn', paras: ['Suggestions come from what people have typed. Among it are names, addresses, illnesses. Take over a search only if many **different** people have typed it, for instance twenty. Count people and not searches, or somebody can type their own name twenty times.'] } }
        ]
      },
      {
        title: 'if it fails, nobody notices',
        body: [
          'No answer means: no list. There is no red message and no spinning wheel. Enter always opens the search with exactly what was typed. That is the test: switch the suggestions off, and buy a bag of seeds.',
          '`stale-if-error=86400` helps in addition: if our server is down, the edge may give out old answers for a day. For suggestions that is much better than none.',
          'The field itself is a combobox, with arrow keys, and the focus stays in the field. The number of results is announced, but not with each letter. That is a guide of its own, `autocomplete-build`.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview you have 45 minutes for this. A good division: 5 for the numbers, 10 for the drawing from the field to the index, 10 for the client, 10 for index and order, 5 for caches with blocking, 5 for failure and measuring. Whoever begins with the trie often loses 20 minutes in it, and nobody has heard that most questions never get there.',
      'And measure what counts. Not only the answer time, but: how many letters do people type until they choose something? How often is one of the first three taken? How often does the list stay empty? If the answers become faster and people type just as much, the speed was not the problem.'
    ],
    staffIntro: 'A staff-level answer adds four points: many languages, personal suggestions, what it costs, and how to exchange a table without fear.',
    staffPoints: [
      { title: 'Many countries and languages', body: [
        'Each language has a table of its own, because beginnings and popularity are different. The language belongs into the address, not into a header, or the edge mixes them up.',
        'Folding is not the same everywhere either. In German one may search for "Möhre" with "mohre" and with "moehre". In Turkish, "I" and "ı" are different letters. Japanese is written with an input method, and the text in between must not be sent. If somebody in the team speaks the language, ask them, and do not guess.'
      ] },
      { title: 'Personal, and still from the cache', body: [
        'The wish "show gardeners other things than farmers" comes up for sure. If each person gets their own answer, the edge is useless, and instead of 7 % nearly everything reaches the server.',
        { callout: { kind: 'staff', paras: ['The way out: the shared answer contains more than is shown, for instance twenty instead of eight, with a category for each. The device sorts them by what it knows about this person. So the private part stays private, and the shared part stays shared. Only if that is not enough does one build groups, and then few and large ones.'] } }
      ] },
      { title: 'What does it cost?', body: [
        '180 million keys a day become about 100 million questions to the edge, and 13 million to our own server, if one takes over the shares of the simulation. An answer has about 300 bytes, so 30 GB a day. That is little. The expensive part is not the traffic. It is the people who look after the order and the block list.'
      ] },
      { title: 'Exchange the table without fear', body: [
        'A new table is a new file, and the servers load it beside the old one and then switch over. If something is wrong, one switches back within seconds. Before this, a program compares the two: for the 1,000 most frequent beginnings, how many of the first three have changed? If it is more than a fifth, a person has a look first. An empty log or a wrong filter shows up this way before a customer sees it.'
      ] }
    ],
    walks: [
      { label: 'index.js: beginnings and the best ones', lang: 'js',
        code: `// index.js: for each beginning, the best eight, calculated in advance
export const fold = text => text.normalize('NFKD').replace(/\\p{M}/gu, '').toLowerCase().trim().replace(/\\s+/g, ' ');

export function buildIndex(items, { best = 8, longest = 12 } = {}) {
  const index = new Map();                                        // beginning -> numbers of the items
  const byRank = items.map((item, i) => [i, item.score]).sort((a, b) => b[1] - a[1]);
  for (const [i] of byRank) {                                     // the best first, so each list is in order by itself
    const words = fold(items[i].name).split(' ');
    const seen = new Set();
    for (let w = 0; w < words.length; w++) {                      // "cherry tomato" is also found with "tom"
      const from = words.slice(w).join(' ');
      for (let n = 1; n <= Math.min(longest, from.length); n++) seen.add(from.slice(0, n));
    }
    for (const start of seen) {
      const list = index.get(start);
      if (!list) index.set(start, [i]);
      else if (list.length < best) list.push(i);
      else list.more = true;                                      // there would be more: the answer is not complete
    }
  }
  return {
    size: index.size,
    find(query) {
      const q = fold(query).slice(0, longest);
      const list = index.get(q) ?? [];
      return { items: list.map(i => items[i].name), complete: !list.more };
    }
  };
}`,
        notes: [
          'The order comes about by itself, because the most popular are put in first. A list that is full takes no more.',
          '`more` remembers that something was left out. From this comes `complete`, and with it the client saves its questions.'
        ] },
      { label: 'client.js: the four rules', lang: 'js',
        code: `// client.js: ask as rarely as possible, and never show an answer to an old question
import { fold } from './index.js';

const fits = (name, q) => \` \${fold(name)}\`.includes(\` \${q}\`);       // the same rule as in the index

export function createSuggest({ load, wait = 120, keep = 60_000, most = 100, now = Date.now }) {
  const known = new Map();                                          // query -> { items, complete, at }
  let timer;
  let control;

  function here(q) {
    const fresh = key => { const k = known.get(key); return k && now() - k.at < keep ? k : null; };
    const hit = fresh(q);
    if (hit) return hit.items;
    for (let n = q.length - 1; n > 0; n--) {                        // "tom" had only five: "toma" is among them
      const shorter = fresh(q.slice(0, n));
      if (shorter?.complete) return shorter.items.filter(name => fits(name, q));
    }
    return null;
  }

  return function ask(text, show) {
    clearTimeout(timer);
    control?.abort();
    const q = fold(text);
    if (q === '') return show([]);
    const items = here(q);
    if (items) return show(items);                                  // at once, without waiting
    timer = setTimeout(async () => {
      const mine = control = new AbortController();
      try {
        const answer = await load(q, mine.signal);
        known.delete(q);
        known.set(q, { ...answer, at: now() });
        if (known.size > most) known.delete(known.keys().next().value);
        if (!mine.signal.aborted) show(answer.items);
      } catch {
        if (!mine.signal.aborted) show(null);                       // no suggestions. Searching still works
      }
    }, wait);
  };
}`,
        notes: [
          'An answer that comes too late is not shown, but it is remembered. It is right after all, only nobody is asking for it at the moment.',
          '`fits` has to follow the same rule as the index. If the server finds things that the client filters out, words flash up and disappear.',
          'With `null`, the page knows: something went wrong. With `[]` it knows: there is nothing. Only in the second case may it say "No suggestions".'
        ] },
      { label: 'server.js: the same for everybody', lang: 'js',
        code: `// server.js: one public answer for everybody. No cookie, no name, nothing private
import { buildIndex, fold } from './index.js';

export function createHandler(items, blocked = new Set()) {
  const index = buildIndex(items, { best: 12 });                    // four in reserve, in case some are blocked
  return function handle(request, response) {
    const url = new URL(request.url, 'http://localhost');
    const q = fold(url.searchParams.get('q') ?? '');
    const found = index.find(q);
    const names = found.items.filter(name => !blocked.has(name));
    response.setHeader('Content-Type', 'application/json');
    response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600, stale-if-error=86400');
    response.end(JSON.stringify({ items: names.slice(0, 8), complete: found.complete && names.length <= 8 }));
  };
}`,
        notes: [
          'The list in the index has twelve entries, although eight are shown. If one is blocked, the next one moves up at once, without a new table.',
          'In the test over HTTP, the blocked name was gone with the next question. That is true only for our server. The edge knows nothing of it.'
        ] },
      { label: 'what was measured and simulated', lang: 'text',
        code: `the index, 100,000 names, Node 24
  building it                 0.6 s     22,436 beginnings, about 4 MB
  one question, all names    11.75 ms
  one question, the table     0.0002 ms

100,000 simulated searches, answers live at the edge for 300 s
  waits    keys       asked      device    edge       our server   letters
  0 ms     568,179    564,149    17,185    479,642    67,322       5.3
  120 ms   630,630    363,175     6,073    310,161    46,941       5.8
  200 ms   750,842    212,931     1,697    178,886    32,348       7.0

the same with 120 ms, but answers live for only 10 s
  120 ms   630,921    363,417     6,213    241,093    116,111      5.8`,
        notes: [
          'Whether the edge keeps answers for 10 or 300 seconds decides whether 116,111 or 46,941 questions get through.',
          'The people in it are invented: pauses of 60 to 300 ms, 4 % typing mistakes, a few names wanted very often and many rarely. Take the shape from it, not the numbers.'
        ] }
    ],
    demos: [
      {
        title: 'Who answers?',
        intro: 'Type slowly and quickly, delete letters, type on. Below you see which place has answered. The edge and the server are only pretended, with 20 and 100 ms.',
        markup: `<div class="demo-controls"><label>Search for seeds <input type="text" class="ac-in" autocomplete="off" spellcheck="false"></label><label>Wait <input type="range" class="ac-wait" min="0" max="400" step="20" value="120"> <span class="ac-ms"></span></label><label><input type="checkbox" class="ac-down"> the server is down</label></div>
          <div class="demo-stage"><ul class="ac-list" aria-label="Suggestions"></ul><p class="ac-count"></p></div><p class="demo-readout ac-read" aria-live="polite"></p>`,
        css: '.demo-stage:has(.ac-list){min-height:250px}.ac-list{list-style:none;margin:0;padding:0;min-height:190px}.ac-list li{padding:4px 8px;border-bottom:1px solid var(--line)}.ac-count{font-family:ui-monospace,monospace;font-size:14px}',
        js(root, G) {
          const $ = s => root.querySelector(s), a = 'golden wild giant early purple'.split(' '), p = 'tomato potato carrot bean pea lettuce spinach onion radish turnip pumpkin poppy thyme tansy tulip sunflower'.split(' '), names = [...p.map(n => n[0].toUpperCase() + n.slice(1)), ...a.flatMap((x, i) => p.filter((_, j) => (i + j) % 2 === 0).map(n => x[0].toUpperCase() + x.slice(1) + ' ' + n))];
          const fold = t => t.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/\s+/g, ' '), fits = (n, q) => (' ' + fold(n)).includes(' ' + q), index = new Map(); for (const n of names) { const w = fold(n).split(' '), seen = new Set(); w.forEach((_, i) => { const r = w.slice(i).join(' '); for (let k = 1; k <= Math.min(12, r.length); k++) seen.add(r.slice(0, k)); }); for (const b of seen) { const l = index.get(b); if (!l) index.set(b, [n]); else if (l.length < 6) l.push(n); else l.more = true; } }
          const known = new Map(), edge = new Set(['t', 'to', 'p', 'po', 'c', 's']), count = { keys: 0, device: 0, edge: 0, server: 0 }; let timer, turn = 0;
          const say = t => G.put($('.ac-read'), t), paint = l => G.put($('.ac-list'), l.map(n => G.el('li', {}, n))), counts = () => G.put($('.ac-count'), `keys ${count.keys} | device ${count.device} | edge ${count.edge} | server ${count.server}`);
          function here(q) { if (known.has(q)) return [known.get(q).items, 'remembered']; for (let n = q.length - 1; n > 0; n--) { const k = known.get(q.slice(0, n)); if (k && k.complete) return [k.items.filter(x => fits(x, q)), `filtered from "${q.slice(0, n)}"`]; } return null; }
          $('.ac-in').addEventListener('input', () => {
            clearTimeout(timer); const mine = ++turn, q = fold($('.ac-in').value), wait = +$('.ac-wait').value; count.keys++; if (!q) { paint([]); counts(); return say('Nothing typed, nobody asked.'); }
            const h = here(q); if (h) { count.device++; paint(h[0]); counts(); return say(`0 ms: the device itself, ${h[1]}.`); } counts();
            timer = setTimeout(() => { const near = edge.has(q), time = near ? 20 : 100; if (near) count.edge++; else count.server++; counts(); setTimeout(() => { if (!near && $('.ac-down').checked) { if (mine === turn) { paint([]); say('No answer from the server. No suggestions, but Enter would still search.'); } return; } const l = index.get(q.slice(0, 12)) || []; known.set(q, { items: [...l], complete: !l.more }); edge.add(q); if (mine !== turn) return; paint(l); say(`${wait + time} ms: ${near ? 'the edge' : 'our server'}, ${l.length ? l.length + (l.more ? ' of many' : ', and that is all') : 'nothing found'}.`); }, time); }, wait);
          });
          $('.ac-wait').addEventListener('input', () => G.put($('.ac-ms'), $('.ac-wait').value + ' ms')); G.put($('.ac-ms'), '120 ms'); counts(); say('Try "tom" and then "toma".');
        },
        read: 'Type "wild t", wait, and then go on: everything after that comes from the device. Set the waiting to 0 and look at how many questions are sent.'
      },
      {
        title: 'Load, and how long a mistake lives',
        intro: 'Set your own shop. The shares are those of the simulation.',
        markup: `<div class="demo-controls"><label>Visitors a day, millions <input type="range" class="lo-v" min="1" max="50" value="10"></label><label>Letters per search <input type="range" class="lo-l" min="3" max="12" value="6"></label><label>s-maxage <select class="lo-s"><option value="10">10 s</option><option value="300" selected>300 s</option><option value="3600">3,600 s</option></select></label><label>stale-while-revalidate <select class="lo-w"><option value="0">none</option><option value="600" selected>600 s</option><option value="86400">86,400 s</option></select></label><label><input type="checkbox" class="lo-p"> purge the edge when blocking</label></div>
          <div class="demo-stage"><dl class="lo-out"></dl></div><p class="demo-readout lo-read" aria-live="polite"></p>`,
        css: '.lo-out{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;margin:0}.lo-out dd{margin:0;font-family:ui-monospace,monospace;font-weight:600}',
        js(root, G) {
          const $ = s => root.querySelector(s), f = n => Math.round(n).toLocaleString('en-GB'), span = s => s < 120 ? `${s} seconds` : s < 7200 ? `${Math.round(s / 60)} minutes` : `${Math.round(s / 3600)} hours`;
          function show() { const keys = +$('.lo-v').value * 1e6 * 3 * +$('.lo-l').value / 86400 * 5, live = +$('.lo-s').value, share = { 10: .184, 300: .074, 3600: .074 }[live], bad = 60 + ($('.lo-p').checked ? 0 : live + +$('.lo-w').value); G.put($('.lo-out'), [['keys per second, evening', f(keys)], ['asked at the edge', f(keys * .566)], ['reach our server', (live === 3600 ? 'less than ' : 'about ') + f(keys * share)], ['a blocked name is visible for up to', span(bad)]].flatMap(([a, b]) => [G.el('dt', {}, a), G.el('dd', {}, b)])); G.put($('.lo-read'), bad > 3600 ? 'Few questions for the server, but a mistake stays for a very long time.' : bad <= 60 ? 'Only browsers that have just seen it still show it for a minute.' : 'Would this be all right for an insulting suggestion?'); }
          for (const c of ['.lo-v', '.lo-l']) $(c).addEventListener('input', show); for (const c of ['.lo-s', '.lo-w', '.lo-p']) $(c).addEventListener('change', show); show();
        },
        read: 'Three searches per visitor, and five times the average in the evening. For 3,600 seconds nothing was simulated, so it only says "less than".'
      }
    ],
    mistakes: [
      { wrong: 'Asking the database with each letter.', right: 'Going through all names took 12 ms. Calculate the best ones per beginning in advance.' },
      { wrong: 'Promising 100 ms after the key.', right: 'With 120 ms of waiting that is impossible. Say from when you count.' },
      { wrong: 'Waiting 300 ms to save questions.', right: 'Then people have finished typing. Around 120 is a good beginning.' },
      { wrong: 'Personal things in the shared answer.', right: 'They end up at the edge and with strangers. Add them on the device.' },
      { wrong: 'Ordering simply by clicks.', right: 'What is on top stays on top. Correct it by the place.' },
      { wrong: 'Blocking a name only on the server.', right: 'The edge still gives it out for up to 15 minutes. Purge it as well.' },
      { wrong: 'An error message when suggestions fail.', right: 'Show nothing. The search has to work without them.' }
    ],
    say: [
      'I begin with numbers. Ten million visitors, three searches with six letters each, that is about 2,000 keys per second on average and 10,000 in the evening. I would like 100 ms for 95 of 100 answers, counted from when the question is sent. And I ask whether the suggestions are the same for everybody, because then they can be cached.',
      'The design is a series of sieves. The client waits for about 120 ms, remembers answers for a minute, breaks off old questions, and filters by itself if the server has said that this is all. Then comes the edge with five minutes. In a simulation, 7 % of the keys were left for our own server.',
      'There, the answer lies ready in a table: for each beginning, the best eight. It is calculated anew each hour from clicks, older ones count less, and clicks further down count more. Otherwise, what is on top stays on top. Searches are only taken over if many different people have typed them.',
      'Nothing private is in the shared answer. A person\'s own last searches are added on the device. If a name has to disappear, it is blocked on the server and purged at the edge. And if the suggestions fail, the list stays empty, and Enter still searches.'
    ],
    follow: [
      ['How do you deal with typing mistakes?', 'In two stages. First the table, since most of what is typed is right. If it finds nothing or hardly anything, I ask a search engine that allows one or two wrong letters. This takes longer, but it is rare. Frequent mistakes can also be put directly into the table: if many people type "tomatoe" and then choose "tomato", that is a pair which can be learned.'],
      ['How do trends get in quickly, for example when a seed is on television?', 'The large table is made each hour. Beside it I keep a small one with what has risen steeply in the last few minutes, counted from a stream of events. Both are mixed when answering, with a limit, so that at most one or two places come from the small one. It needs the same rules against abuse, or a group of people can put anything at the top.'],
      ['Would you use WebSockets instead of requests?', 'Rather not. It saves the small overhead of each request, but the edge can no longer answer, and that was the largest sieve. An open connection for each visitor costs memory on the server, and reconnecting has to be built. With HTTP/2 or 3, a request costs very little anyway. For a chat it is different, since there the server has something to say.'],
      ['How do you test the order before customers see it?', 'With old searches. I know what people chose in the end, and can calculate at which place the new order would have shown it, and after how many letters. If that looks good, five percent of the visitors get the new table for a week. I compare the letters typed and how often something was chosen, but also whether they bought anything, since a tempting order is not always a useful one.'],
      ['What would you leave out in a first version?', 'Everything behind the edge that is not necessary. A shop with 5,000 products can send the whole list as a file, about 100 KB compressed, and search on the device. Then there is no server, no waiting, and it works offline. I would say that in the interview too. The design with sieves pays off only if the list is too large or changes too often.']
    ],
    quiz: [
      ['Ten million visitors, three searches, six letters. How many keys per second on average?', 'About 2,083: 180 million divided by 86,400 seconds.'],
      ['What does the client do if the answer to "win red" was complete and somebody types "win red t"?', 'It filters the five results by itself, without a question.'],
      ['Why is the text folded before asking and not only on the server?', 'So that the address is the same, and the edge has one copy instead of three.'],
      ['Why does no list in the index have to be sorted?', 'The most popular names are put in first.'],
      ['Eight seeds are wanted equally often. Why is one of them clicked twice as much?', 'It was on top by chance, and what is on top gets clicked.'],
      ['`s-maxage=300, stale-while-revalidate=600`, `max-age=60`. How long can a mistake stay visible?', '960 seconds, so 16 minutes. With a purge, 60 seconds.'],
      ['The server for suggestions is down. What does the visitor notice?', 'The list stays empty. Everything else works.']
    ],
    takeaways: [
      'Numbers first, and say from when you count.',
      'The best question is the one that is never sent.',
      'Around 120 ms of waiting, not 300.',
      '"That is all there is" lets the device filter by itself.',
      'The best ones per beginning are calculated in advance.',
      'Clicks need a correction by the place.',
      'One shared answer, private things on the device.',
      'Blocking means: server and edge.'
    ],
    related: ['autocomplete-build', 'design-method', 'command-palette-cmd-k', 'cancellation-abort-backpressure', 'concurrency-promise-pool'],
    staff: [
      'One table for each language, and the language in the address.',
      'Send twenty, let the device sort them for the person.',
      'Compare the new table with the old one before switching.',
      'For a small shop: send the whole list.'
    ],
    sources: [
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['RFC 5861: stale-while-revalidate and stale-if-error', 'https://www.rfc-editor.org/rfc/rfc5861'],
      ['MDN: AbortController', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController'],
      ['MDN: String.normalize()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize'],
      ['W3C APG: Combobox Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/'],
      ['Nielsen Norman Group: Response times, the three limits', 'https://www.nngroup.com/articles/response-times-3-important-limits/'],
      ['Cloudflare: Purge cache', 'https://developers.cloudflare.com/cache/how-to/purge-cache/']
    ],
    portal: {
      good: [
        'A row of sieves: wait ~120 ms, client memory, local filtering when the answer is `complete`, CDN on one public folded address, then a precomputed beginning-to-best-8 table (0.0002 ms against 12 ms for a scan). In a simulation 7 % of the keys reached the origin.',
        'Order from decayed clicks corrected by position, rebuilt offline and swapped as a whole; only searches typed by many different people. Private history is merged on the device. Blocking a name needs the server list and a CDN purge, or it lives for `s-maxage` + SWR.'
      ],
      code: { lang: 'js', tags: ['system design', 'autocomplete', 'caching', 'index'], src: "// most popular first, so every list is in order by itself\nfor (const item of items.toSorted((a, b) => b.score - a.score)) {\n  for (const start of beginnings(item.name)) {         // also of later words\n    const list = index.get(start);\n    if (!list) index.set(start, [item]);\n    else if (list.length < 8) list.push(item);\n    else list.more = true;                             // answer: complete = !list.more\n  }\n}\n// Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600" }
    }
  });
})();
