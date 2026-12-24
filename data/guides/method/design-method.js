(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const B = (x, y, w, h, c, ...lines) => R(x, y, w, h, c) +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // The seven phases of the 45 minutes.
  const PH = [['requirements', 0, 5, 'f-blue'], ['sketch', 5, 10, 'f-cyan'], ['state and API', 10, 17, 'f-purple'], ['loading, states', 17, 23, 'f-yellow'], ['two deep dives', 23, 35, 'f-orange'], ['quality, rollout', 35, 42, 'f-green'], ['summary', 42, 45, 'f-pink']];
  // One stepper frame: the list of phases on the left, what is on the board on the right.
  const fr = (i, title, lines) => `${PH.map(([n, a, b, k], j) => B(12, 12 + j * 36, 200, 30, j === i ? k : j < i ? 'f-grey' : 'f-none d-dash', [`${a}–${b}  ${n}`, j === i ? 'd-small d-bold' : S])).join('')}
    ${R(236, 12, 472, 246, 'f-none')}${T(256, 40, title, 'd-title')}${lines.map((l, j) => T(256, 72 + j * 26, l, s0)).join('')}`;

  registerGuide('design-method', {
    schema: 2,
    id: 'design-method', track: 'method', order: 1, level: 'Easy',
    title: 'How do you run a frontend design interview?',
    concepts: ['architecture', 'communication', 'system-design'],
    verified: '2026-12-24',
    goal: 'In a frontend design interview somebody says a sentence such as "design the page on which visitors follow a hot-air balloon festival live", and then waits. By the end of this guide you will have a plan for 45 minutes, know what to ask first, what to draw, how to talk about trade-offs, and how to finish. The interview in this guide is invented as an example, so that you can see each step with numbers.',
    question: ['How do you run a frontend design interview?'],
    ask: [
      'How do you use the **first minutes** of a frontend design interview?',
      'What must your answer **cover**, and in which order?',
      'How do you choose what to look at **deeply**?',
      'What do you do with a **hint**, a **silence**, or a question you can only answer with **"it depends"**?'
    ],
    plain: 'The question is very big and very vague. How do I walk through it so that the listener can follow, without getting lost or running out of time?',
    expects: [
      'That you **ask before you draw**, and write down what you will leave out.',
      'That you go **from the whole to the parts**, and keep an eye on the clock.',
      'That you can name **where each piece of state lives** and what a request and its answer look like.',
      'That you say the **price** of each choice aloud.',
      'That you also cover **bad networks, accessibility, security** and what happens after release.'
    ],
    words: [
      ['Requirement', 'Something the product must do, or a quality it must have.'],
      ['Out of scope', 'Things you say you will not design today.'],
      ['Component', 'A piece of the page with its own job, such as a list or a map.'],
      ['State', 'Data that can change while the page is open.'],
      ['API', 'The agreement about what the page asks the server and what comes back.'],
      ['CDN', 'Servers in many places that keep copies and answer near the user.'],
      ['Polling', 'The page asks again every few seconds.'],
      ['Push', 'The server sends news by itself over an open connection.'],
      ['Latency', 'The time something takes to arrive.'],
      ['Trade-off', 'A choice where one good thing costs another.'],
      ['Performance budget', 'A limit you set in advance, such as at most 100 KB of JavaScript.'],
      ['Deep dive', 'A part that you examine in much more detail than the rest.'],
      ['Rollout', 'Giving a new version to users, often a few at a time.'],
      ['Monitoring', 'Watching the running page to see what users really get.']
    ],
    prereqs: [['page-load', 'what happens between the address and the picture'], ['performance-basics', 'the three numbers that describe speed'], ['accessibility-basics', 'keyboard and screen reader use']],
    analogy: {
      title: 'the builder and the new house',
      paras: [
        'Somebody asks a builder: "Make me a house." A good builder does not start by choosing door handles. First the builder asks who will live there, how many rooms they need, and what the money allows. Then there is a rough plan on paper that both can point at. Only after that does anyone discuss the staircase in detail, because the staircase is the hard part.',
        'A design interview is that conversation in a short time. The interviewer is the future owner and also the one who watches how you think. Your job is to show the plan, say what you chose and what it cost, and ask which part they want to look at. A silent builder who draws a perfect house for the wrong family has failed.'
      ]
    },
    figures: [
      {
        id: 'clock', viewBox: '0 0 720 250', title: 'Forty-five minutes, to scale',
        desc: 'A time bar of 45 minutes drawn to scale. Requirements take minutes 0 to 5, a rough sketch 5 to 10, state, data model and API 10 to 17, loading and page states 17 to 23, two deep dives 23 to 35, quality and rollout 35 to 42, and the summary 42 to 45.',
        caption: 'Drawn to scale. The **deep dives** get the most time, and the first five minutes decide what they are about.',
        svg: `${PH.map(([n, a, b, k]) => R(20 + a * 15.2, 90, (b - a) * 15.2 - 2, 46, k) + T(20 + (a + b) * 7.6, 118, String(b - a), 'd-bold d-mid')).join('')}
          ${PH.map(([n, a, b], i) => { const x = 20 + (a + b) * 7.6, up = i % 2 === 0; return L(`M${x} ${up ? 90 : 136} V${up ? 66 : 160}`) + T(Math.min(Math.max(x, 62), 660), up ? 56 : 180, n, s0 + ' d-mid'); }).join('')}
          ${[0, 5, 10, 17, 23, 35, 42, 45].map(m => T(20 + m * 15.2, 214, String(m), S + ' d-mid')).join('')}${T(360, 238, 'minutes', S + ' d-mid')}${T(20, 24, 'the plan (numbers in the bars are minutes)', 'd-title')}`
      },
      {
        id: 'tree', viewBox: '0 0 720 300', title: 'Components and who owns which state',
        desc: 'A component tree. LivePage owns the feed, which holds the last snapshot, and the selected balloon. Below it are the Header with a weather banner and the age of the data, the BalloonMap, the BalloonList and the PhotoWall. The map keeps its own camera position, the list keeps its own search text, and the photo wall keeps which pages it has loaded.',
        caption: 'State shared by several parts lives at the **top**. State that only one part needs stays **inside** that part.',
        svg: `${B(230, 12, 260, 64, 'f-blue', ['LivePage', 'd-bold'], ['feed, selectedId', M])}
          ${[['Header', 'banner, age', 'nothing own', 'f-grey'], ['BalloonMap', 'markers', 'camera', 'f-purple'], ['BalloonList', 'rows', 'search text', 'f-purple'], ['PhotoWall', 'pictures', 'loaded pages', 'f-purple']].map(([n, a, b, k], i) => `${A(`M360 76 L${90 + i * 180} 136`)}${B(12 + i * 180, 140, 156, 74, k, [n, 'd-bold'], [a, S])}${B(12 + i * 180, 222, 156, 34, 'f-yellow', ['state: ' + b, s0])}`).join('')}
          ${T(360, 286, 'clicking a marker or a row sets selectedId in LivePage', S + ' d-mid')}`
      },
      {
        id: 'flow', viewBox: '0 0 720 220', title: 'Where the positions come from',
        desc: 'Forty balloons each report their position every 5 seconds, 8 reports per second in total, to the festival server. The server builds one snapshot every 5 seconds. A CDN keeps it for 5 seconds. Twenty thousand phones ask the CDN every 5 seconds, 4,000 requests per second. The server is asked rarely.',
        caption: 'Everybody gets the **same file**, so one copy at the edge can serve thousands.',
        svg: `${B(12, 70, 140, 70, 'f-green', ['40 balloons', 'd-bold'], ['8 reports/s', S])}${A('M152 105 H190', '-good')}
          ${B(196, 70, 150, 70, 'f-blue', ['server', 'd-bold'], ['1 snapshot / 5 s', S])}${A('M346 105 H384', '-good')}
          ${B(390, 70, 130, 70, 'f-yellow', ['CDN', 'd-bold'], ['keeps 5 s', S])}
          ${A('M564 105 H526', '')}${B(570, 70, 138, 70, 'f-purple', ['20,000 phones', 'd-bold'], ['every 5 s', S])}
          ${T(546, 56, '4,000 requests/s', s0 + ' d-mid')}${T(271, 176, '807 bytes gzip per snapshot, 40 balloons', S + ' d-mid')}${T(271, 200, 'few requests here', 'd-small d-good d-mid')}`
      },
      {
        id: 'age', viewBox: '0 0 720 200', title: 'How old can a dot on the map be?',
        desc: 'Three blocks of 5 seconds, drawn to scale. A balloon report can be up to 5 seconds old when the snapshot is built. The CDN can hold the snapshot for up to 5 seconds. The phone can wait up to 5 seconds before it asks again. Together the age on screen is at most about 15 seconds, without counting network time.',
        caption: '**5 + 5 + 5 = 15 seconds** in the worst case, plus the time on the network.',
        svg: `${[['report is up to 5 s old', 'f-green'], ['copy in the CDN, up to 5 s', 'f-yellow'], ['wait for next poll, up to 5 s', 'f-purple']].map(([n, k], i) => R(20 + i * 225, 60, 222, 44, k) + T(131 + i * 225, 87, n, s0 + ' d-mid')).join('')}
          ${[0, 5, 10, 15].map(t => T(20 + t * 45, 128, t + ' s', S + ' d-mid')).join('')}${L('M20 140 H695')}${T(360, 170, 'age of the position on the screen (worst case)', S + ' d-mid')}${T(360, 30, 'balloon → snapshot → CDN → phone', 'd-title d-mid')}`
      },
      {
        id: 'states', viewBox: '0 0 720 240', title: 'The states of the page',
        desc: 'The page starts in loading. When data arrive it is live. If the data are 16 to 60 seconds old it is late, and older than 60 seconds it is old. With no data ever and a failed request it shows an error with a retry button. A weather hold and before the first flight are part of the data, not errors.',
        caption: 'A weather hold is **news**, not an error. Old data must **say** that they are old.',
        svg: `${B(12, 80, 120, 52, 'f-grey', ['loading', 'd-bold'])}${A('M132 106 H176', '-good')}${B(182, 80, 140, 52, 'f-green', ['live', 'd-bold'], ['15 s or less', S])}${A('M322 106 H366')}${B(372, 80, 140, 52, 'f-yellow', ['late', 'd-bold'], ['16 to 60 s', S])}${A('M512 106 H556')}${B(562, 80, 146, 52, 'f-red', ['old', 'd-bold'], ['over 60 s', S])}
          ${A('M72 132 V180 H176', '-bad')}${B(182, 156, 200, 52, 'f-red', ['error, retry button', 'd-bold'], ['never got data', S])}
          ${B(400, 156, 308, 52, 'f-blue', ['inside the data:', 'd-bold'], ['before, hold, flying, over', S])}${T(360, 40, 'what the visitor sees, decided by what the page knows', 'd-title d-mid')}`
      }
    ],
    steppers: [{
      id: 'board', viewBox: '0 0 720 270', title: 'The board grows with the clock',
      desc: 'Seven frames, one per phase of the invented interview. The list of phases is on the left, and on the right is what the candidate writes on the board in that phase, from requirements through to the summary.',
      svg: `<g class="step-frame" data-caption="Step 1: minutes 0 to 5. Ask who uses the page, on what, and for what. Write down the numbers and what is out of scope.">${fr(0, 'Requirements', ['visitors on phones, outdoors, weak network', 'do: see balloons on map or list, weather, photos', 'numbers: 40 balloons, 20,000 visitors at peak', 'fresh enough: 15 seconds', 'out: tickets, uploads by visitors, chat'])}</g>
        <g class="step-frame" data-caption="Step 2: minutes 5 to 10. Draw the page and name the parts. A rough sketch is enough, the interviewer can point at it.">${fr(1, 'Sketch', ['header: festival name, weather banner, age', 'map (lazy) and list, side by side or tabs', 'photo wall below', 'tap a marker or a row: details of one balloon'])}</g>
        <g class="step-frame" data-caption="Step 3: minutes 10 to 17. Say where state lives, what one balloon looks like, and write one request with its response.">${fr(2, 'State, data, API', ['LivePage: feed, selectedId', 'balloon: id, name, lat, lon, alt, state', 'GET /api/v1/live, every 5 s', '200 with the snapshot, or 304 if unchanged'])}</g>
        <g class="step-frame" data-caption="Step 4: minutes 17 to 23. Say what is rendered first and what waits, then list the states of the page.">${fr(3, 'Loading and states', ['server renders header and list', 'map code and photos load afterwards', 'states: loading, empty, error, offline, old', 'weather hold is a state of the festival'])}</g>
        <g class="step-frame" data-caption="Step 5: minutes 23 to 35. Offer two deep dives and let the interviewer choose. Here: the live map, and the weak network.">${fr(4, 'Two deep dives', ['A. 40 markers that move without jumps', 'B. weak network: retry, back off, age label', 'each: options, my choice, its price'])}</g>
        <g class="step-frame" data-caption="Step 6: minutes 35 to 42. Cover the qualities and life after release briefly, each with one concrete measure.">${fr(5, 'Quality and rollout', ['budget, accessibility, security, languages', 'tests, monitoring, feature flag', 'static fallback page if the live data fail'])}</g>
        <g class="step-frame" data-caption="Step 7: minutes 42 to 45. Close with the choices, their prices, and what you would do next.">${fr(6, 'Summary', ['polling a cached snapshot, not push', 'price: up to about 15 s old', 'risk: many phones at once, weak signal', 'next: push, if fresher is needed'])}</g>`
    }],
    bigPicture: [
      'You cannot know the right answer, because there is none. There is a clear way through: **agree on the problem, draw the whole, then go deep where the risk is**.',
      { figure: 'clock' },
      'The times are a starting point, not a law. If the interviewer is happy with the sketch after three minutes, move on. Say out loud where you are: "I have used seven minutes, I would now talk about data."'
    ],
    stepsIntro: ['The invented question: "**Design the page on which visitors follow a hot-air balloon festival live.**" The visitors want to see the balloons on a map or in a list, to know whether flying is on hold because of the weather, and to look at photos. The words and numbers below are one example of how a candidate could answer.'],
    steps: [
      {
        title: 'agree on the problem first',
        body: [
          'Spend about five minutes asking. Good questions change the design. "Which colour is the button?" does not. "Do visitors use this outdoors on phones?" does, because then the network is weak and the screen is small.',
          { table: { title: 'Questions, and why each one matters', head: ['Ask', 'Example answer', 'What it changes'], rows: [['Who uses it, on what?', 'visitors, on phones outdoors', 'small first load, big touch targets'], ['What do they mainly do?', 'find a balloon, see the weather', 'list and banner first'], ['How many?', '40 balloons, 20,000 at peak', 'how updates are sent'], ['How fresh?', '15 seconds is fine', 'polling is enough'], ['What is left out?', 'tickets, uploads, chat', 'you have time for the rest']], note: 'If the interviewer says "you decide", decide and say why, then go on.' } },
          'Write the requirements on the board as two short lists. **Functional** ones are actions: see positions, search, read the weather state, browse photos. **Quality** ones are limits: usable on a weak phone network, readable in sunlight, no more than 15 seconds old.',
          'Then say what you will not do. It is not a sign of weakness. It shows that you know the difference between the main job and the rest.',
          { stepper: 'board' }
        ]
      },
      {
        title: 'draw the whole before the parts',
        body: [
          'Sketch the screen with boxes: a header with the weather banner, a map, a list, photos below. On a phone the map and the list are two tabs, or the list sits under a small map.',
          'Say the main path: a visitor opens the page, sees whether balloons are flying, finds the one they want, taps it. This path tells you what must appear first.',
          'Now turn the boxes into components, and say which one **owns** each piece of state. A good rule is: put state in the lowest component that can reach everyone who needs it.',
          { figure: 'tree' },
          'The map and the list both need to know which balloon is selected, so `selectedId` sits in `LivePage`. The camera of the map is nobody else\'s business, so it stays in the map.',
          'Make the list do real work: it is also the way to use the page without a map.'
        ]
      },
      {
        title: 'describe the data and one real request',
        body: [
          'Say what one balloon looks like: an id, a name, latitude, longitude, height in metres and whether it is waiting, flying or landed. Add the state of the festival: before the first flight, flying, on hold, over. Then give the whole answer a sequence number and the time it was made.',
          'The API can be very small: `GET /api/v1/live` returns one **snapshot** of everything. The walk below shows a real request and response. An interviewer can argue with something concrete.',
          'Now decide how news reaches the phones. A rough sum helps. Each balloon reports every 5 seconds, so 40 balloons make 8 reports a second. If the server pushed every report to 20,000 phones, it would send 160,000 messages a second.',
          'If each phone instead asks every 5 seconds, that is 4,000 requests a second, and they all ask for the same file. A CDN can answer them.',
          { figure: 'flow' },
          '"I choose polling a cached snapshot, because everyone gets the same data, 15 seconds is fresh enough, and plain HTTP caching works. The price is extra requests when nothing changes, and data that can be some seconds old."'
        ]
      },
      {
        title: 'say what loads first, and every state',
        body: [
          'First the visitor needs the banner and the list. The server can render those into the HTML, using the latest snapshot, so the first screen is useful before much JavaScript runs. The map library is large in most projects, so load it afterwards. Photos load lazily as the visitor scrolls, in small sizes.',
          'A design without its bad moments is half a design. Go through the states aloud.',
          { table: { title: 'States of the page', head: ['State', 'What the visitor sees'], rows: [['Loading', 'the list frame with grey rows'], ['Empty', '"First take-off at 06:00"'], ['Error', 'a short message and a retry button'], ['Offline', 'the last data, plus "no connection"'], ['Old data', '"updated 2 minutes ago"']], note: 'A weather hold is not on this list: the server sends it as a state of the festival, and the banner shows it.' } },
          { figure: 'states' },
          'Offline and old are different. A phone can be online and still get an old copy. So judge freshness by the **time of the data**, not only by whether the browser says it is online. `navigator.onLine` is only a hint.'
        ]
      },
      {
        title: 'choose two deep dives and name the trade-offs',
        body: [
          'Offer two or three subjects and let the interviewer choose: "I could go into the live map, into weak networks, or into the photo wall. Which interests you?" If they do not mind, take the riskiest.',
          '**Deep dive A, the live map.** Forty markers are few, so drawing them is not the hard part. The hard parts are jumps between positions and the cost of redrawing. You could move each marker smoothly from the old place to the new one over a few seconds, or jump. "I choose to animate with CSS transforms, because movement is easier to follow. The price is that the marker shows where the balloon was, a moment ago, and I turn the animation off when the visitor prefers reduced motion."',
          '**Deep dive B, the weak network.** When a request fails, wait longer each time (5, 10, 20 seconds, at most 60), and add some randomness so that thousands of phones do not all return in the same second. Stop asking when the page is hidden. Keep the last good snapshot and show its age. Ignore an answer with a smaller sequence number than the one you already have.',
          { figure: 'age' },
          'Show the sum for staleness: a report can be 5 seconds old, the CDN copy 5 more, and the phone waits up to 5 more. If they ask for 3 seconds, say what must change: shorter times, or push, and more cost.'
        ]
      },
      {
        title: 'cover the qualities and life after release',
        body: [
          'Now go quickly through the rest, one concrete measure each. Do not read a checklist. Say what you would actually do.',
          '**Performance.** Set a budget for a weak phone: the largest thing on the first screen appears within 2.5 seconds, a tap reacts within 200 ms, and the layout shifts very little (a score of 0.1 or less). These are the usual "good" limits. Add your own, for example 100 KB of compressed JavaScript before the map.',
          '**Accessibility.** The list is the text alternative to the map and can be used with the keyboard. Announce a new weather hold to screen readers, but not every position. Let the visitor pause the movement, and do not use colour alone to show a state.',
          '**Security.** Names and captions come from organisers: show them as text, never as HTML. Send a Content Security Policy. Publish no positions after landing if they point to a field where a person could be found.',
          '**Languages.** Format times with `Intl.DateTimeFormat` in the time zone of the festival, offer metres or feet, keep the strings separate, and leave room for longer text.',
          '**Testing, monitoring, rollout.** Test the freshness logic with a fake clock, and test the page with a cut network. In production, watch the three speed numbers, the age of the data on real phones and the error rate. Release behind a feature flag, run a load test before the festival, and keep a static page ready if the live data fail.'
        ]
      },
      {
        title: 'handle hints, silence and "it depends", then sum up',
        body: [
          'A **hint** is help, not an accusation. "What if thousands open it at once?" Take it: "Good point, that is the CDN question." Then change the design and say what changed.',
          '**Silence** is often thinking. You may say "Give me a moment to think", and then say your options aloud. If the interviewer is silent, ask which way to go.',
          '**"It depends"** is only a start. Finish it: "It depends on how fresh it must be. At 15 seconds I poll. At 1 second I would push."',
          'If you do not know a technology, say what you know and how you would find out. Do not invent.',
          'End with three things: what you chose and why, the biggest risk, and what you would do next with more time. A short end is better than one more feature.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'If time runs short' },
      'Say it, and choose. "I have six minutes left. I would rather cover failures than the photo wall." Cutting on purpose looks calm. Rushing through everything looks lost.'
    ],
    staffIntro: 'A senior answer covers the same ground, and adds judgement: what is risky, what it costs, who runs it, and what can wait.',
    staffPoints: [
      { title: 'Start from the biggest risk', body: [
        'On festival day the number of visitors can jump at once, for example when the first balloons lift off. A senior candidate asks early what happens then, and names the plan: cached snapshot, static fallback, a switch that turns off the map.'
      ] },
      { title: 'Count the cost', body: [
        'One snapshot of 40 balloons was 3,608 bytes, or 807 bytes compressed with gzip, when built from made-up data. At 4,000 answers a second this is about 3.2 MB a second of bodies, without headers. A phone that stays on the page for an hour downloads about 0.6 MB of bodies.',
        'Such a sum shows that the data are small and the number of requests is the thing to plan for.'
      ] },
      { title: 'Do not trust the clock of the phone', body: [
        'The age of the data is the time now minus the time in the snapshot. A phone whose clock is two minutes ahead would call fresh data old. A careful design takes the server time from the response and measures the age with a counter that never jumps, such as `performance.now()`.'
      ] },
      { title: 'Say who does what, and in which order', body: [
        'Say what ships first: list, banner and error states. The map comes second and the photos third. If two teams work on it, the snapshot format is the contract between them, and it needs a version in the path.',
        'Say what you would not build yet, and what would make you build it: push, if visitors complain that dots jump.'
      ] }
    ],
    walks: [
      { label: 'notes.txt: the page of notes after five minutes', lang: 'text',
        code: `FOLLOW THE BALLOONS (invented example)

USERS     visitors on phones, outdoors, weak network
DOES      see balloons on a map or a list
          know if flying is on hold
          look at photos
NUMBERS   40 balloons, each reports every 5 s
          20,000 visitors at peak
          fresh enough: at most 15 s old
OUT       tickets, photo upload by visitors, chat
QUALITY   first screen useful on a weak network
          works with keyboard and screen reader
OPEN      how long is a festival day? keep old data?`,
        notes: [
          'Plain words and numbers. A page like this is visible to both of you all the time, so you can point at it later.',
          '`OUT` is as important as `DOES`. It stops the interviewer expecting what you did not plan.',
          '`OPEN` holds questions you did not ask yet. Come back to them when they matter.'
        ] },
      { label: 'the API contract: one request and its answer', lang: 'http',
        code: `GET /api/v1/live HTTP/1.1
Host: festival.example
If-None-Match: "s-1042"

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=0, s-maxage=5
ETag: "s-1043"

{
  "seq": 1043,
  "at": "2027-08-14T05:12:05Z",
  "festival": { "state": "flying" },
  "balloons": [
    { "id": "b07", "name": "Kettle",
      "lat": 51.44501, "lon": -2.58337,
      "alt": 156, "state": "flying" }
  ]
}

During a hold, "festival" reads:
  { "state": "hold", "reason": "wind",
    "next": "2027-08-14T07:00:00Z" }`,
        notes: [
          '`s-maxage=5` lets shared caches such as a CDN reuse the answer for 5 seconds. `max-age=0` makes the browser check again each time.',
          '`If-None-Match` sends the version the phone already has. If nothing changed, the answer is `304 Not Modified` with no body.',
          'The example shows one balloon of the 40. `seq` grows with every snapshot, so the page can drop an older one.',
          'Times are in UTC. The page shows them in the time zone of the festival.'
        ] },
      { label: 'state.ts: the state model', lang: 'ts',
        code: `// state.ts: what the page knows, and how old it is
export type BalloonState = 'waiting' | 'flying' | 'landed';
export interface Balloon {
  id: string; name: string; lat: number; lon: number;
  alt: number;               // metres
  state: BalloonState;
}
export type Festival =
  | { state: 'before' | 'flying' | 'over' }
  | { state: 'hold'; reason: 'wind' | 'rain'; next: string };
export interface Snapshot {
  seq: number; at: string;   // at: ISO time, UTC
  festival: Festival; balloons: Balloon[];
}
export type Feed =
  | { status: 'loading' }
  | { status: 'ready'; snapshot: Snapshot; failures: number }
  | { status: 'failed'; message: string };   // never got any data

export type Event =
  | { type: 'received'; snapshot: Snapshot }
  | { type: 'request failed'; message: string };

export function reduce(feed: Feed, event: Event): Feed {
  if (event.type === 'received') {
    const stale = feed.status === 'ready' && event.snapshot.seq < feed.snapshot.seq;
    if (stale) return { ...feed, failures: 0 };
    return { status: 'ready', snapshot: event.snapshot, failures: 0 };
  }
  if (feed.status === 'ready') return { ...feed, failures: feed.failures + 1 };
  return { status: 'failed', message: event.message };
}

export function freshness(at: string, now: number): 'live' | 'late' | 'old' {
  const seconds = (now - Date.parse(at)) / 1000;
  if (seconds <= 15) return 'live';
  return seconds <= 60 ? 'late' : 'old';
}

export function delay(failures: number, random = Math.random()): number {
  const base = Math.min(5000 * 2 ** failures, 60000);
  return base / 2 + random * (base / 2);     // spread the phones out
}`,
        notes: [
          'The types make wrong states impossible: a page cannot be "loading" and hold a snapshot at once. `failed` means no data at all.',
          'A failed request after success keeps the old data and only counts. The label then tells their age. A late answer with an older `seq` is ignored. `freshness` takes `now` as a parameter, so the caller can pass a corrected time.',
          '`delay` gives a value between half and the whole of the base, so phones that failed together come back at different moments.',
          'This file passed `tsc --strict` with TypeScript 7.1.2, and a small script with sample events ran as expected in Node 26.'
        ] },
      { label: 'outline.txt: what to say, in order', lang: 'text',
        code: `"Before I design, a few questions..."            (0-5)
"Here is the screen, and the parts of it."       (5-10)
"State lives here. One balloon looks like this.
 The page asks GET /api/v1/live."                (10-17)
"First the banner and list. Then map, photos.
 Here are the states."                           (17-23)
"Two areas are risky. Shall I take the map
 or the weak network first?"                     (23-35)
"Now accessibility, security, monitoring."       (35-42)
"I chose polling because ... The price is ...
 Next I would ..."                               (42-45)`,
        notes: [
          'These are signposts, not a script to recite. They tell the listener where you are.',
          'Saying the time out loud once or twice shows that you are leading the session.',
          'Leave room for interruptions. If the interviewer takes you elsewhere, follow, and come back to your plan afterwards.'
        ] }
    ],
    demos: [
      {
        title: 'Plan your minutes',
        intro: 'Choose the length of the interview and how many deep dives you want. The planner shows the minutes for each phase.',
        markup: `<div class="demo-controls"><label>Length <select class="tp-len"><option value="45">45 minutes</option><option value="60">60 minutes</option></select></label><label>Deep dives <select class="tp-dives"><option value="1">1</option><option value="2" selected>2</option><option value="3">3</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Phase</th><th scope="col">From</th><th scope="col">Minutes</th></tr></thead><tbody class="tp-rows"></tbody></table></div><p class="demo-readout tp-read" aria-live="polite"></p>`,
        css: '.tp-rows td{text-align:right}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const plans = { 45: [5, 5, 7, 6, 12, 7, 3], 60: [7, 6, 9, 8, 18, 8, 4] };
          const names = ['requirements', 'sketch', 'state and API', 'loading and states', 'deep dives', 'quality and rollout', 'summary'];
          function show() {
            const len = $('.tp-len').value, n = Number($('.tp-dives').value); let at = 0;
            const rows = plans[len].map((m, i) => { const r = G.el('tr', {}, G.el('th', { scope: 'row' }, names[i]), G.el('td', {}, String(at)), G.el('td', {}, String(m))); at += m; return r; });
            G.put($('.tp-rows'), rows);
            const each = plans[len][4] / n;
            G.put($('.tp-read'), 'Total ' + at + ' minutes. Each deep dive gets ' + each + ' minutes.' + (each < 5 ? ' That is too short to show much: take fewer.' : ''));
          }
          $('.tp-len').addEventListener('change', show); $('.tp-dives').addEventListener('change', show);
          show();
        },
        read: 'With 45 minutes and 3 deep dives each gets 4 minutes, and the planner warns you. With 60 minutes the same three get 6 minutes each.'
      },
      {
        title: 'Poll or push? A small load calculator',
        intro: 'Each balloon reports every 5 seconds. Choose how the news reaches the visitors and see the load. Sizes: one snapshot of 40 balloons is taken as 807 bytes (gzip), one balloon alone as 83 bytes. Headers are not counted.',
        markup: `<div class="demo-controls"><label>Balloons <select class="lc-b"><option>10</option><option selected>40</option><option>100</option></select></label><label>Visitors <select class="lc-v"><option value="1000">1,000</option><option value="20000" selected>20,000</option><option value="200000">200,000</option></select></label><label>Every <select class="lc-s"><option value="2">2 s</option><option value="5" selected>5 s</option><option value="15">15 s</option></select></label><label>Way <select class="lc-w"><option value="poll">poll a cached snapshot</option><option value="each">push each report</option><option value="batch">push a snapshot</option></select></label></div>
          <div class="demo-stage"><p class="lc-out"></p></div><p class="demo-readout lc-read" aria-live="polite"></p>`,
        css: '.lc-out{font-size:1.1em;font-weight:700;margin:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const fmt = n => Math.round(n).toLocaleString('en-GB');
          function show() {
            const b = Number($('.lc-b').value), v = Number($('.lc-v').value), s = Number($('.lc-s').value), w = $('.lc-w').value;
            const rate = w === 'each' ? b / 5 * v : v / s, size = w === 'each' ? 83 : 807 * b / 40;
            const mb = rate * size / 1e6;
            G.put($('.lc-out'), fmt(rate) + (w === 'poll' ? ' requests' : ' messages') + ' per second, ' + (mb < 10 ? mb.toFixed(1) : fmt(mb)) + ' MB per second');
            G.put($('.lc-read'), w === 'poll' ? 'The server itself sees only a few requests if the CDN keeps the answer.' : 'The server, or a push service, must hold ' + fmt(v) + ' open connections.' + (w === 'each' ? ' The interval choice does not matter here.' : ''));
          }
          root.querySelectorAll('select').forEach(x => x.addEventListener('change', show));
          show();
        },
        read: 'With 40 balloons, 20,000 visitors and 5 seconds, polling gives 4,000 requests a second and about 3.2 MB a second. Pushing each report gives 160,000 messages a second and about 13 MB a second. Sizes for other balloon counts are scaled from the 40, so they are estimates.'
      }
    ],
    mistakes: [
      { wrong: 'I start drawing boxes as soon as I hear the question.', right: 'Ask about users, actions, numbers and what is out of scope first. The answers change the design.' },
      { wrong: 'I know a great real-time library, so I design around WebSockets.', right: 'Start from how fresh the data must be. For 15 seconds, a cached snapshot and polling are simpler.' },
      { wrong: 'I explain every corner of the system to show how much I know.', right: 'Draw the whole quickly, then spend the time on one or two risky parts.' },
      { wrong: 'The API is obvious, I do not need to write it.', right: 'Write one request and one response. It shows names, errors, caching and versions.' },
      { wrong: 'The happy path is the design. Errors are details for later.', right: 'Say what the page shows when it is loading, empty, failed, offline and old.' },
      { wrong: 'A hint means I have failed.', right: 'A hint is help. Accept it, change the design, and say what changed.' },
      { wrong: 'I say "it depends" and stop.', right: 'Say what it depends on, pick a value, and give the choice for it.' }
    ],
    say: [
      'Before I design, may I ask a few things? Who uses this and on what device, what they mainly do, how many of them there are, how fresh the data must be, and what we leave out today. I will write the answers where we both see them.',
      'Here is a rough screen and the main parts. The selected balloon is shared, so it lives at the top, and the map camera stays in the map. The page asks one endpoint for a snapshot and shows its age.',
      'I choose polling a cached snapshot over push, because everyone gets the same data and 15 seconds is fresh enough. The price is some extra requests and delay. If you need it faster, I would push.',
      'The risks are many visitors at once and weak signal. My next step would be a load test and a static fallback page. Which part should I go deeper into?'
    ],
    follow: [
      ['What if the interviewer changes the question in the middle?', 'Say what stays and what changes. "Visitors can now send photos too: the list and the live data stay, but I need upload, moderation and a queue for a weak network." Keep going from the board you have.'],
      ['How do you choose which parts to go deep in?', 'Take the parts that can fail and that are special to this product. A login screen is ordinary. A live map for thousands of outdoor phones is not. Offer two and let the interviewer pick.'],
      ['Should you name specific libraries?', 'You may name one as an example, and say what property you need from it. "A map library that can move many markers without rebuilding them." If you have not used it, say so.'],
      ['What if you have no idea how to estimate a number?', 'Say an assumption and go on: "Let me assume 20,000 visitors at peak. If it is ten times more, I will say what changes." A stated guess is better than none.'],
      ['How much code should you write?', 'Usually little. A type or a request is often useful, because it is precise. A whole component takes too long, unless the interviewer asks for it.']
    ],
    quiz: [
      ['The interviewer says "design it" and nothing more. What do you do first?', 'Ask about users, devices, main actions and numbers, and say what you will leave out.'],
      ['Which component should hold `selectedId`, and why?', 'The page component, because both the map and the list need it.'],
      ['40 balloons report every 5 seconds to 20,000 visitors. How many messages per second if every report is pushed to everyone?', '40 ÷ 5 = 8 reports a second, times 20,000 = 160,000 messages a second.'],
      ['Why can a phone that is online still show an old position?', 'The CDN may hold a copy, the report may be old, or requests may be failing. Show the age of the data.'],
      ['The interviewer is silent after your sketch. What now?', 'Ask which part they would like to see in depth, or offer two options.'],
      ['Is a weather hold an error state of the page?', 'No. It is news sent by the server, part of the festival state. The page shows a banner.'],
      ['You have five minutes left and no word on accessibility. What do you do?', 'Say the list is the alternative to the map, the keyboard works, and the hold is announced. Then sum up.']
    ],
    takeaways: [
      'Ask first: users, devices, actions, numbers, and what is out of scope.',
      'Draw the whole screen before any part.',
      'Say where each piece of state lives, and write one real request and response.',
      'Do a rough sum before you choose how data travels.',
      'Cover loading, empty, error, offline and old states.',
      'Pick two deep dives, and say the price of each choice.',
      'Mention accessibility, security, languages, tests, monitoring and rollout with one concrete measure each.',
      'End with your choices, the biggest risk and the next step.'
    ],
    related: ['design-realtime-dashboard', 'design-offline-first-app', 'design-autocomplete-e2e', 'realtime-polling-sse-ws', 'http-caching-etag'],
    staff: [
      'Name the biggest risk early and the plan for it.',
      'Use rough sums to rule choices in or out.',
      'Do not rely on the clock of the phone to judge how old data are.',
      'Say what ships first and what would make you build the rest.'
    ],
    sources: [
      ['web.dev: Web Vitals and their thresholds', 'https://web.dev/articles/vitals'],
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['MDN: Conditional requests', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests'],
      ['MDN: Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'],
      ['MDN: Navigator.onLine', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine'],
      ['W3C: Understanding Pause, Stop, Hide', 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html'],
      ['W3C: Understanding Status Messages', 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html'],
      ['MDN: Intl.DateTimeFormat', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat']
    ],
    portal: {
      good: [
        'Ask first, sketch the whole, give one real request, then go deep in one or two risky parts and state each trade-off.',
        'Cover states, accessibility, security, testing and rollout, and end with choices, risks and next steps.'
      ],
      code: { lang: 'text', tags: ['architecture', 'communication'], src: "0-5    requirements, out of scope\n5-10   sketch and components\n10-17  state, data model, API\n17-23  loading and states\n23-35  two deep dives\n35-42  quality and rollout\n42-45  summary" }
    }
  });
})();
