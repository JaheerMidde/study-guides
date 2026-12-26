(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: the page, the notes in the bag, the way, the book at the other side.
  const fr = (what, page, notes, way, book, note, wk = '') => `${T(12, 20, what, 'd-warn')}${T(12, 48, 'page', 'd-dim')}${B(12, 56, 130, 56, 'f-grey', [page, 'd-small'])}
    ${T(176, 48, 'bag', 'd-dim')}${B(176, 56, 210, 56, notes.length ? 'f-yellow' : 'f-none d-dash', [notes.length ? notes.join(', ') : 'empty', notes.length ? M : S])}${way ? A('M390 84 H528', wk) + T(459, 74, way, S + ' d-mid') : ''}
    ${T(532, 48, 'collected', 'd-dim')}${B(532, 56, 176, 56, book.length ? 'f-green' : 'f-none d-dash', [book.length ? book.join(', ') : 'nothing yet', book.length ? M : S])}${T(12, 152, note)}`;

  registerGuide('analytics-client-batching-beacon', {
    schema: 2,
    id: 'analytics-client-batching-beacon', track: 'design', order: 20, level: 'Medium',
    title: 'Design a lightweight analytics client: batching, delivery on page exit, consent',
    concepts: ['architecture', 'performance', 'privacy', 'reliability'],
    verified: '2026-12-25',
    goal: 'A glass workshop offers evening courses. Many people begin to book, and few finish. Runa counts the steps on the page, and the numbers say that most people stop at step 2. So the workshop makes step 2 easier, for a whole month, and nothing changes. The people had stopped at step 3. By the end of this guide you will be able to design the small client that would have shown it: it collects, sends rarely, hands over the last note when the page goes away, asks before it counts, and never disturbs the page.',
    question: ['Design a lightweight analytics client.'],
    ask: [
      'The page calls **`track(\'booking step\', { step: 3 })`**. What happens then, and when does something go over the network?',
      'Somebody closes the tab right after the **last step**. How does this note still arrive?',
      'What do you do **before** the person has agreed, and after a no?',
      'The answer of the server is lost, or the network is gone for an hour. What happens to the notes?'
    ],
    plain: 'The page counts a few things so that it can become better: which step of a booking people reach. It asks first. It writes down no names and nothing that you type. And you do not notice it, neither in the speed nor when you leave.',
    expects: [
      'That you see which notes get lost: always the **last** ones, and these are the important ones.',
      'That you collect and send in **batches**, by number and by time.',
      'That you know the right moment for the end: the page becomes **hidden**, and not `unload`.',
      'That there is a **list** of what may be written down, and that nothing leaves before a yes.',
      'That a repeated note counts once, and that a failure never reaches the page.'
    ],
    words: [
      ['Event', 'One note: what happened, with a few details.'],
      ['Batch', 'Several notes in one request.'],
      ['`sendBeacon`', 'Hands a small letter to the browser, which delivers it even if the page is gone.'],
      ['`keepalive`', 'An option of `fetch` with the same effect.'],
      ['`visibilitychange`', 'The event when a page is hidden or shown again.'],
      ['`pagehide`', 'The event when a page is left, also when it is kept for Back.'],
      ['bfcache', 'The browser keeps a whole page for the Back button.'],
      ['At least once', 'A note arrives, perhaps twice. The receiver removes doubles.'],
      ['Consent', 'The clear yes of a person, before something is stored or sent.'],
      ['Personal data', 'Everything that belongs to a person: a mail address, but also an id that recognises them.'],
      ['Allow list', 'Only what is on it gets through.'],
      ['Sampling', 'To count only one of ten visits, and multiply.'],
      ['INP', 'How long the page needs to answer a tap.'],
      ['Ad blocker', 'A program that stops requests to known counters.']
    ],
    prereqs: [
      ['frontend-observability', 'measuring errors and speed; here we count what people do'],
      ['frontend-api-client', 'limits, repeating, and answers that are lost'],
      ['form-autosave-drafts-conflicts', 'collecting, and the moment when a page is hidden']
    ],
    analogy: {
      title: 'the post bag at the door',
      paras: [
        'In the workshop, a helper stands at the door and makes small **notes**: "somebody asked for the price", "somebody left at the coat rack". They do not run to the office with each note. The notes go into a **post bag**, and the bag goes to the office every ten minutes, or when it is full. That is quiet, and nobody is disturbed.',
        'But in the evening the workshop closes at a different time each day. If the helper goes home and leaves the bag at the door, the last notes are gone. Not any notes: exactly those about how the evening **ended**. So the rule is: when the light goes out, the bag is handed over, whatever is in it. And there are two more rules. No names on the notes. And if a guest says "Please do not write about me", the notes about this guest go into the stove, and there are no new ones.'
      ]
    },
    figures: [
      {
        id: 'last', viewBox: '0 0 720 210', title: 'Always the last ones are missing',
        desc: 'A visit with nine notes. The first four go out after ten seconds, the next three after twenty. The last two were still in the bag when the page was closed. A simulation of 20,000 visits: 15 percent of all notes are lost, but 69 percent of the last notes of a visit.',
        caption: 'Simulated with notes every 5 seconds and a delivery every 10. **"Only 15 percent"** hides that it is nearly always the end.',
        svg: `${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => B(12 + i * 62 + (i > 3 ? 14 : 0) + (i > 6 ? 14 : 0), 24, 54, 40, i < 7 ? 'f-green' : 'f-red', [String(n), 'd-bold'])).join('')}${T(134, 88, 'sent after 10 s', 'd-good d-mid d-small')}${T(362, 88, 'sent after 20 s', 'd-good d-mid d-small')}${T(540, 88, 'still in the bag', 'd-bad d-mid d-small')}${A('M632 44 H664', '-bad')}${T(690, 49, 'closed', 'd-bad d-mid d-small')}
          ${T(12, 138, 'lost of all notes', 'd-bold')}${B(210, 118, 72, 30, 'f-yellow', ['15 %', 'd-small'])}${T(12, 184, 'lost of all last notes', 'd-bold')}${B(210, 164, 331, 30, 'f-red', ['69 %', 'd-small'])}`
      },
      {
        id: 'way', viewBox: '0 0 720 208', title: 'From the page to the book',
        desc: 'track goes through the allow list into a bag of at most 300 notes. Three things empty the bag: 20 notes, 10 seconds, or the page is hidden. The first two use fetch, which tells whether it worked. The third uses sendBeacon. The collector removes doubles by id.',
        caption: '`track` is quick, because it only puts a note into a list. Everything slow happens later.',
        svg: `${B(12, 70, 86, 50, 'f-grey', ['track', M])}${A('M100 95 H122')}${B(126, 70, 104, 50, 'f-red', ['allow list', 'd-small'], ['and consent', S])}${A('M232 95 H254')}${B(258, 60, 100, 70, 'f-yellow', ['bag', 'd-bold'], ['at most 300', S])}${A('M360 78 L412 44')}${A('M360 95 H412')}${A('M360 112 L412 148')}
          ${B(416, 24, 130, 40, 'f-blue', ['20 notes: fetch', 'd-small'])}${B(416, 75, 130, 40, 'f-blue', ['10 s: fetch', 'd-small'])}${B(416, 126, 130, 40, 'f-green', ['hidden: beacon', 'd-small'])}${A('M548 44 L590 80')}${A('M548 95 H590')}${A('M548 146 L590 110')}${B(594, 66, 114, 58, 'f-green', ['collector', 'd-bold'], ['doubles out', S])}${T(308, 192, 'after a failed fetch the notes stay in the bag', S + ' d-mid')}`
      },
      {
        id: 'exit', viewBox: '0 0 720 220', title: 'Which event is the end?',
        desc: 'Five ways to leave: a link, closing the tab, changing to another app on a phone, the phone ends the page later, and Back to another page. For visibilitychange to hidden: all of them. For pagehide: a link, close, Back, but not changing the app. For unload: not reliable on phones, and it switches off the quick Back.',
        caption: 'Listen to **hidden**, and to `pagehide` as a second net. Never to `unload`.',
        svg: `${T(12, 30, 'the person …', 'd-dim')}${['hidden', 'pagehide', 'unload'].map((t, i) => T(400 + i * 125, 30, t, 'd-mono d-bold d-mid')).join('')}${[['follows a link', 1, 1, 0], ['closes the tab', 1, 1, 0], ['changes to another app', 1, 2, 2], ['… and the phone ends the page', 1, 2, 2]].map(([t, ...v], r) => `${T(12, 68 + r * 42, t)}${v.map((x, i) => B(350 + i * 125, 48 + r * 42, 100, 30, ['f-yellow', 'f-green', 'f-red'][x], [['not always', 'yes', 'no'][x], 'd-small'])).join('')}`).join('')}`
      },
      {
        id: 'allow', viewBox: '0 0 720 200', title: 'The list decides, not the caller',
        desc: 'A call track booking step with step 3, persons 2, mail and note text. The list allows step as a number and persons as a number. The mail and the text are not on the list and are never written.',
        caption: 'Do not search for forbidden things. Write down only what is **allowed**.',
        svg: `${B(12, 16, 240, 168, 'f-grey')}${T(28, 42, "track('booking step', {", M)}${['step: 3,', 'persons: 2,', "mail: 'runa@…',", "wish: 'my birthday'"].map((t, i) => T(48, 70 + i * 26, t, M)).join('')}${T(28, 174, '})', M)}${A('M256 100 H306')}${B(310, 56, 150, 88, 'f-yellow', ['on the list', 'd-bold'], ['step: number', M], ['persons: number', M])}${A('M464 100 H512', '-good')}
          ${B(516, 56, 192, 88, 'f-green', ['in the bag', 'd-bold'], ['step: 3', M], ['persons: 2', M])}${T(612, 172, 'the rest was never written', S + ' d-mid')}`
      },
      {
        id: 'age', viewBox: '0 0 720 192', title: 'Send the age, not the time',
        desc: 'The clock of a visitor is two hours wrong. A note with a time of day arrives as 16:02 although it was 14:02. With the age, the note says 8 seconds old, the server received it at 14:02:10, so it happened at 14:02:02.',
        caption: 'The time of the visitor may be wrong. The **time between** two moments on one device is right.',
        svg: `${T(12, 46, 'with a time', 'd-bold')}${B(140, 24, 210, 36, 'f-red', ['"it was 16:02"', 'd-small'])}${A('M352 42 H396')}${B(400, 24, 308, 36, 'f-red', ['two hours in the future', 'd-small'])}${T(12, 116, 'with an age', 'd-bold')}${B(140, 94, 210, 36, 'f-green', ['"8 seconds ago"', 'd-small'])}${A('M352 112 H396')}${B(400, 94, 308, 36, 'f-green', ['14:02:10 minus 8 s = 14:02:02', M])}${T(12, 176, 'performance.now() goes on evenly, also when somebody sets the clock.', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'visit', viewBox: '0 0 720 166', title: 'One visit to the glass workshop',
      desc: 'Seven frames with the page, the bag, the way and what was collected. Notes wait for the decision, a yes lets them go, a batch is sent after ten seconds, the answer is lost, the same notes go again and are counted once, step three is written, and the page is hidden and hands over the last note.',
      svg: `<g class="step-frame" data-caption="Step 1: somebody opens the page. The question about counting is still open. The note stays in memory, without an id for the person.">${fr('no decision yet', 'the course', ['seen'], '', [], 'Nothing is stored on the device, and nothing is sent.')}</g>
        <g class="step-frame" data-caption="Step 2: the person says yes. The visit gets a number that lives only as long as this page. Step 1 of the booking is written.">${fr('a yes', 'step 1', ['seen', '1'], '', [], 'After a no, the bag would be emptied here.')}</g>
        <g class="step-frame" data-caption="Step 3: ten seconds have passed. Both notes go out in one request.">${fr('after ten seconds', 'step 1', ['seen', '1'], 'fetch', ['seen', '1'], 'They stay in the bag until the answer is there.')}</g>
        <g class="step-frame" data-caption="Step 4: the answer is lost. The notes stay in the bag. Step 2 joins them. The next attempt waits twice as long.">${fr('the answer is lost', 'step 2', ['seen', '1', '2'], 'x', ['seen', '1'], 'Did they arrive? We do not know, so we keep them.', '-bad')}</g>
        <g class="step-frame" data-caption="Step 5: all three go out. The collector knows two of the ids already and adds only the new one.">${fr('sent again', 'step 2', [], 'fetch', ['seen', '1', '2'], 'At least once on the way, exactly once in the book.', '-good')}</g>
        <g class="step-frame" data-caption="Step 6: step 3 asks for the size of the apron. The person looks at it and does not know it.">${fr('step 3', 'step 3', ['3'], '', ['seen', '1', '2'], 'This is the note that Runa needs.')}</g>
        <g class="step-frame" data-caption="Step 7: the person changes to another app and never comes back. The page becomes hidden, and the bag is handed to the browser.">${fr('hidden', 'gone', [], 'beacon', ['seen', '1', '2', '3'], 'Now it is visible: they stop at step 3.', '-good')}</g>`
    }],
    bigPicture: [
      'The first version of most counters is one line: `fetch` for each event. It works, and it has three problems. It sends forty requests in a visit. It loses the note that was written just before the end. And it writes down whatever a colleague puts into it, some day also a mail address.',
      { figure: 'last' },
      'Look at the second bar. This is what misled Runa. Nobody noticed that notes were missing, because the total looked good. But the missing ones were always about the **end** of a visit, and the end was the question.',
      'So the design has three parts: collect, deliver, and restrain. The guide on observability is about errors and speed. The way of delivery is the same, and one client can do both, but the questions about people belong here.'
    ],
    stepsIntro: [
      'We build the client from the inside to the outside: first the note, then the bag, then the door.'
    ],
    steps: [
      {
        title: 'begin with the question, not with the data',
        body: [
          'Before you count, ask what somebody wants to **decide**. "At which step do people stop?" needs one event with a number. "Which course is looked at?" needs another one. If nobody can say what they would do with a number, do not collect it. It costs traffic, storage and trust.',
          { figure: 'allow' },
          'So all events stand in **one file**: name, allowed details, kind of value. The client writes down only what is in the list. If a colleague sends a mail address by mistake, it is not removed. It was never written.',
          'The opposite way, searching for everything that looks like a mail address, fails with the first name in a text field. And do not forget the address of the page: `/booking?mail=…` is a detail too. Send a name such as `course`, not the address.'
        ]
      },
      {
        title: 'put notes into a bag',
        body: [
          { figure: 'way' },
          '`track` does three small things: check the list, put a note with an id and a time into an array, and plan the next delivery. This takes much less than a millisecond, and it must, because it is often called in the same moment in which somebody taps something.',
          'The bag is emptied when there are **20** notes, or **10** seconds after the first one. Both limits are needed. With the number alone, a quiet visit would never send anything. With the time alone, a wild one would send too much at once.',
          'And the whole of `track` stands in a `try`. A counter that breaks the booking is worse than no counter.'
        ]
      },
      {
        title: 'hand the bag over at the end',
        body: [
          { figure: 'exit' },
          'When does a visit end? On a phone nobody closes a page. They change to another app, and an hour later the phone ends the page to save memory, **without** telling it. The last thing the page hears is that it becomes hidden. So this is the moment, although the person may come back.',
          'A normal request is often stopped when the page goes away. `navigator.sendBeacon` hands the letter to the browser, and the browser delivers it by itself. `fetch` with `keepalive` does the same, and can carry headers. Both have a limit of 64 KB for everything that is on the way together. So the client makes parts, and looks at the answer of `sendBeacon`: `false` means that the browser did not take it, and then the notes stay in the bag.',
          'Never use `unload` for this. It often does not come on phones, and a page that listens to it cannot be kept for the Back button. You would make the whole site slower, for a counter.'
        ]
      },
      {
        title: 'expect that it goes wrong',
        body: [
          { stepper: 'visit' },
          'A note leaves the bag only when the server has said yes. If the answer is lost, it goes out again. So a note may arrive twice, and the collector removes doubles by the **id**, which was made when the note was written. "At least once on the way, once in the book."',
          'If there is no network, the client waits longer each time, 20 seconds, 40, up to 5 minutes. The bag holds at most 300 notes. When it is full, the **oldest** one goes. In our test with 1,000 notes and no network, 300 arrived later, and the client also reported the number 700: so many are missing. This one number is worth a lot. A gap that you know about does not mislead you.',
          'Should the notes be stored on the device, to survive a reload? For a counter: no. It is more to explain and to delete, for a few percent more notes.'
        ]
      },
      {
        title: 'ask first',
        body: [
          'In many countries, storing an id on the device or counting people needs a clear yes. The rules differ, and somebody with legal knowledge must decide. But the client must be **able** to follow each decision. It knows three states: open, yes, no.',
          'While the question is open, notes stay in memory, without an id for the person. After a yes, the visit gets a number, and the bag goes out. After a no, the bag is emptied and `track` does nothing. A yes can be taken back at any time, and later a new yes gives a **new** number, so nobody can connect the two visits.',
          'In the design above, the number lives only as long as the page. It answers "at which step do people stop" very well. "How many come back after a week?" needs an id that stays, and that is a much bigger question to people. Ask whether the answer is worth it.'
        ]
      },
      {
        title: 'make the numbers right',
        body: [
          { figure: 'age' },
          'The clock of a visitor can be wrong, by minutes or by years. So the client sends how **old** each note is, and the server calculates the time. `performance.now()` is made for this: it runs evenly and does not know what day it is.',
          'Who is missing? People with an ad blocker, people who said no, robots that are counted although they are not people. A third of all visits may be invisible. For the question "at which step" this is not bad, as long as they behave similarly. For "how many bookings have we had" it is useless. Count bookings on the server, where they happen.',
          'And decide **where** a thing is counted before you count it. "Step 3 seen" when the step is drawn, or when it is on the screen? Write the sentence into the file with the events. Two teams with two meanings are the most frequent reason for strange numbers.'
        ]
      },
      {
        title: 'be a quiet guest',
        body: [
          'The script loads after everything else, with `defer` or later, and is a few kilobytes. If it does not load at all, `track` still exists, because the page brings a tiny one that only collects.',
          'Requests get `priority: "low"`, so they do not compete with photos. Send to your **own** address, `/t`, and pass it on from there. This saves a connection to another site, and it avoids a trap: a beacon with JSON as its type to another origin needs a question beforehand (a preflight), and there is no time for this at the end. As plain text it goes without one.',
          'And measure the counter itself. How many kilobytes, how long is the longest call, how many requests in a visit? It would be strange if the thing that watches the speed were the reason for it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Beacon or fetch?' },
      { table: { title: 'Both outlive the page', head: ['', '`sendBeacon`', '`fetch` with `keepalive`'], rows: [['Tells you', 'whether the browser took it', 'also whether the server got it'], ['Headers, methods', '`POST` only, no own headers', 'as you like'], ['Limit', '64 KB on the way together', 'the same'], ['Take it for', 'the last delivery', 'all others, so that you can repeat']] } },
      'There is a third one in Chrome, `fetchLater`: you leave a letter with the browser and can still change it, and it goes out when the page ends. In December 2026 not all browsers have it. When it is there, it makes the last delivery much simpler.'
    ],
    staffIntro: 'A senior answer adds four things: who owns the events, counting fewer visits, what to do with the raw notes, and whether to build this at all.',
    staffPoints: [
      { title: 'Events are a contract', body: [
        'After two years there are `booking_step`, `bookingStep` and `step-booking`, and nobody dares to delete one. So treat the file with the events like an interface: a change needs a review, each event has an owner and a sentence that says when it is sent, and a check in the pipeline compares the calls with the file. When an event is not read by any chart for three months, it goes.'
      ] },
      { title: 'Count one of ten', body: [
        'With a million visits in a day, you do not need all of them to see that people stop at step 3. Decide once for each **visit** and not for each event, or the ways through the booking get holes. Send the share along, so that the server can multiply. Rare things such as finished bookings are counted always. The decision must be made before the first note.',
        { callout: { kind: 'staff', paras: ['Ten percent of a million is still 100,000 visits. The question is never "how many do we have?" but "how small a difference do we need to see?"'] } }
      ] },
      { title: 'Raw notes are a burden', body: [
        'Each note that you keep must be protected, found when a person asks for it, and deleted in time. So keep raw notes for some weeks, and sums for years: "On 12 June, 412 visits reached step 3." Cut the network address at the edge before anything is stored. What was never stored cannot be stolen.'
      ] },
      { title: 'Build or buy?', body: [
        'The client here has less than 100 lines, and that is the small part. The expensive ones are the store, the charts and the people who look at them. So most teams buy or host a ready system. Then put your own thin `track` in front of it, with the list and the consent. The page never talks to the bought script directly, and you can change it in a week. Look at its size, at where the data goes, and at whether it writes down more than you ask for.'
      ] }
    ],
    walks: [
      { label: 'events.js: what we may write down', lang: 'js',
        code: `// events.js: the whole list of what we may write down
export const EVENTS = {
  'page seen': { page: 'string' },
  'booking step': { step: 'number', persons: 'number' },
  'booking done': { persons: 'number', apron: 'boolean' },
};

export function clean(name, props = {}) {                  // only what is on the list, everything else is not written
  const allowed = EVENTS[name];
  if (!allowed) return null;
  return Object.fromEntries(Object.entries(allowed).filter(([key, type]) => typeof props[key] === type).map(([key]) => [key, props[key]]));
}`,
        notes: ['A value of the wrong kind is left out as well: `persons: \'4\'` is a text and not a number. With TypeScript, wrong calls are red in the editor already.'] },
      { label: 'tracker.js: collect and hand over', lang: 'js',
        code: `// tracker.js: write down, collect, hand over. It never throws and never makes anybody wait
import { clean } from './events.js';

const LIMIT = 60_000;                                      // the browser takes 64 KB for requests that outlive the page
const bytes = text => new TextEncoder().encode(text).length;

export function createTracker({ post, beacon, size = 20, wait = 10_000, most = 300, newId = () => crypto.randomUUID() }) {
  let answer = 'open', visit = null;                       // 'open', 'yes' or 'no': what the person has decided
  let notes = [], lost = 0, timer = null, busy = false, fails = 0;

  function pack(list) {                                    // ages instead of times: the clock of the visitor may be wrong
    const now = performance.now();
    return JSON.stringify({ visit, lost, notes: list.map(({ at, ...note }) => ({ ...note, age: Math.round(now - at) })) });
  }
  function part() {                                        // as many as fit into one request
    let list = notes.slice(0, 200);
    while (list.length > 1 && bytes(pack(list)) > LIMIT) list = list.slice(0, Math.ceil(list.length / 2));
    return list;
  }
  function plan() {
    if (answer !== 'yes' || busy || !notes.length) return;
    if (notes.length >= size && !fails) return void flush();
    timer ??= setTimeout(flush, Math.min(wait * 2 ** fails, 300_000));
  }

  async function flush() {
    clearTimeout(timer); timer = null;
    if (answer !== 'yes' || busy || !notes.length) return;
    busy = true;
    const list = part(), told = lost;
    try {
      await post(pack(list));
      notes = notes.filter(note => !list.includes(note));  // only now they are gone
      [lost, fails] = [lost - told, 0];
    } catch { fails++; }
    busy = false;
    plan();
  }

  return {
    track(name, props) {
      try {
        const known = clean(name, props);
        if (answer === 'no' || !known) return;
        notes.push({ id: newId(), name, props: known, at: performance.now() });
        if (notes.length > most) { notes.shift(); lost++; }
        plan();
      } catch { /* a counter must never break the page */ }
    },
    decide(yes) {
      answer = yes ? 'yes' : 'no';
      if (yes) { visit ??= newId(); plan(); }
      else { [notes, visit, lost] = [[], null, 0]; clearTimeout(timer); timer = null; }
    },
    leave() {                                              // the page is hidden: hand over everything, now
      while (answer === 'yes' && notes.length) {
        const list = part();
        if (!beacon(pack(list))) return;                   // the browser is full: keep them, perhaps the page comes back
        notes = notes.filter(note => !list.includes(note)); lost = 0;
      }
    },
  };
}`,
        notes: [
          'If a `fetch` is on the way when the page is hidden, its notes go out a second time with the beacon. That is on purpose: we do not know whether the first one arrives.',
          '`part` makes a request smaller until it fits, by counting bytes and not letters. An "ä" has two bytes.',
          '`lost` counts notes that fell out of a full bag. The number travels with the next delivery.'
        ] },
      { label: 'start.js: the browser around it', lang: 'js',
        code: `// start.js: the browser around it
import { createTracker } from './tracker.js';

export const tracker = createTracker({
  async post(body) {
    const response = await fetch('/t', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true, priority: 'low' });
    if (!response.ok) throw new Error(\`status \${response.status}\`);
  },
  beacon: body => navigator.sendBeacon('/t', body),        // a plain text for the browser, JSON for us
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') tracker.leave(); });
addEventListener('pagehide', () => tracker.leave());       // a second net, for older browsers`,
        notes: [
          'If both events come, the second one finds an empty bag.',
          'Say in one place what `/t` means, and give it a rate limit. Everybody can send to it, so never trust these numbers for money.'
        ] },
      { label: 'collect.js: the same note twice is one', lang: 'js',
        code: `// collect.js: the other side. The same note twice is one note
export function createCollector({ now = Date.now } = {}) {
  const seen = new Map();
  let lost = 0;
  return {
    seen, get lost() { return lost; },
    take(body) {
      const { visit, notes, lost: gone } = JSON.parse(body), arrived = now();
      let fresh = 0;
      for (const { id, name, props, age } of notes) {
        if (seen.has(id)) continue;
        seen.set(id, { visit, name, props, at: arrived - age }); fresh++;
      }
      if (fresh) lost += gone;                             // a repeated letter does not count twice
    },
  };
}`,
        notes: ['Here the ids stay in memory. In a real store, a unique key on the id does the same, for as long as repeated notes can arrive.'] },
      { label: 'last.mjs: which notes are lost?', lang: 'js',
        code: `// last.mjs: which notes are lost if nobody sends them at the end?
const VISITS = 20_000, WAIT = 10_000, SIZE = 20;
let all = 0, lost = 0, lastLost = 0;
for (let i = 0; i < VISITS; i++) {
  const steps = 1 + Math.floor(-Math.log(1 - Math.random()) * 8);       // about 8 notes in a visit
  let time = 0, waiting = 0, first = 0;
  for (let n = 0; n < steps; n++) {
    time += -Math.log(1 - Math.random()) * 5000;                         // one every 5 seconds
    if (waiting && time - first >= WAIT) waiting = 0;                    // was sent in the meantime
    if (!waiting) first = time;
    if (++waiting === SIZE) waiting = 0;
  }
  if (waiting && -Math.log(1 - Math.random()) * 5000 >= first + WAIT - time) waiting = 0;   // stayed a little longer
  all += steps; lost += waiting; lastLost += waiting > 0;
}
console.log(\`lost without a last delivery: \${(lost / all * 100).toFixed(0)} % of all notes, but \${(lastLost / VISITS * 100).toFixed(0)} % of the last ones\`);`,
        notes: [
          'One run printed `lost without a last delivery: 15 % of all notes, but 69 % of the last ones`. The pattern of the visits is invented; put in yours.',
          'With one delivery for each event, the loss is smaller, but the last request is still often stopped by the browser.'
        ] },
      { label: 'track.test.js: end, loss, consent', lang: 'js',
        code: `// track.test.js
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createCollector } from './collect.js';
import { clean } from './events.js';
import { createTracker } from './tracker.js';

let sent, beacons, bad, full, collector, tracker;
const make = options => createTracker({
  post: async body => { sent.push(JSON.parse(body)); if (bad !== 'offline') collector.take(body); if (bad) throw new Error(bad); },
  beacon: body => { if (full) return false; beacons.push(body); collector.take(body); return true; }, ...options,
});
beforeEach(() => { vi.useFakeTimers(); [sent, beacons, bad, full] = [[], [], null, false]; collector = createCollector(); tracker = make(); });
afterEach(() => vi.useRealTimers());
const wait = ms => vi.advanceTimersByTimeAsync(ms);
const step = n => tracker.track('booking step', { step: n, persons: 2 });
const steps = () => [...collector.seen.values()].map(note => note.props.step);

describe('collecting', () => {
  test('after ten seconds, or when twenty are together', async () => {
    tracker.decide(true);
    step(1); step(2); await wait(9999); expect(sent).toHaveLength(0);
    await wait(1); expect(sent[0].notes).toHaveLength(2);
    for (let i = 0; i < 20; i++) step(i);
    await wait(0); expect(sent[1].notes).toHaveLength(20);
  });

  test('only what is on the list is written down', () => {
    expect(clean('booking step', { step: 2, persons: '4', mail: 'runa@example.org' })).toEqual({ step: 2 });
    expect(clean('mouse moved', { x: 1 })).toBe(null);
  });

  test('the age, not the time of the visitor', async () => {
    tracker.decide(true);
    step(1); await wait(4000); step(2); await wait(6000);
    expect(sent[0].notes.map(note => note.age)).toEqual([10_000, 6000]);
  });
});

describe('delivery', () => {
  test('hidden: everything goes at once', async () => {
    tracker.decide(true);
    step(1); step(2); tracker.leave(); tracker.leave();
    expect([beacons.length, steps()]).toEqual([1, [1, 2]]);
    await wait(20_000); expect(sent).toHaveLength(0);
  });

  test('more than one letter if there is too much for one', () => {
    tracker = make({ most: 2000 }); tracker.decide(true);
    for (let i = 0; i < 150; i++) tracker.track('page seen', { page: 'ä'.repeat(500) });
    tracker.leave();
    expect(beacons.length).toBeGreaterThan(2);
    expect(Math.max(...beacons.map(body => new TextEncoder().encode(body).length))).toBeLessThan(64_000);
    expect(collector.seen.size).toBe(150);
  });

  test('the browser takes no more: the notes stay', () => {
    tracker.decide(true); full = true; step(1); tracker.leave();
    full = false; tracker.leave();
    expect(steps()).toEqual([1]);
  });

  test('the answer is lost: sent again, counted once', async () => {
    tracker.decide(true); bad = 'answer lost';
    step(1); await wait(10_000); bad = null; await wait(20_000);
    expect([sent.length, steps()]).toEqual([2, [1]]);
  });

  test('offline for long: bounded, slower and slower, and honest about what is missing', async () => {
    tracker.decide(true); bad = 'offline';
    for (let i = 0; i < 1000; i++) { step(i); await wait(1000); }
    expect(sent.length).toBeLessThan(10);
    bad = null; await wait(600_000);
    expect([collector.seen.size, collector.lost]).toEqual([300, 700]);
  });
});

describe('the decision of the person', () => {
  test('nothing leaves before a yes, and nothing is left after a no', async () => {
    step(1); await wait(60_000); tracker.leave();
    expect([sent.length, beacons.length]).toEqual([0, 0]);
    tracker.decide(false); step(2); tracker.decide(true); step(3); await wait(10_000);
    expect(steps()).toEqual([3]);
  });

  test('a yes that is taken back gives a new visit the next time', async () => {
    tracker.decide(true); step(1); await wait(10_000);
    tracker.decide(false); tracker.decide(true); step(2); await wait(10_000);
    expect(sent[0].visit).not.toBe(sent[1].visit);
  });
});

test('it never throws, whatever it is given', () => {
  tracker = make({ newId: () => { throw new Error('no crypto here'); } });
  for (const strange of [undefined, null, 7, Symbol('x')]) expect(() => tracker.track(strange, null)).not.toThrow();
  expect(() => tracker.track('booking step', { step: 1 })).not.toThrow();
});`,
        notes: [
          'These 11 tests passed with Vitest 5.1.2 and jsdom 31.3.0, with artificial time.',
          'Whether a real phone delivers the beacon when the app is changed was not tested here. Try it: open the page, switch the app, and look into the log of the server.'
        ] }
    ],
    demos: [
      {
        title: 'Where do they stop?',
        intro: 'You are a visitor. Go through the steps and leave at any point. Then look at what Runa sees, with and without the last delivery.',
        markup: `<div class="demo-controls"><button type="button" class="an-next">Next step</button><button type="button" class="an-hide">Change to another app</button><button type="button" class="an-many">1,000 other visitors</button><label class="an-check"><input type="checkbox" class="an-last" checked> hand over the bag when hidden</label></div>
          <div class="demo-stage"><p class="an-bag"></p><div class="an-bars"></div></div><p class="demo-readout an-read" aria-live="polite"></p>`,
        css: '.an-check{flex-direction:row!important;align-items:center;gap:6px!important}.an-bag{font-family:ui-monospace,monospace;font-size:.95em}.an-bars{display:grid;gap:8px}.an-row{display:grid;grid-template-columns:150px 1fr;gap:10px;align-items:center}.an-bar{background:#4f46e5;color:#fff;border-radius:6px;padding:4px 8px;min-width:52px;box-sizing:border-box;font-size:.85em}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['1, date', '2, persons', '3, apron size', '4, pay']; let step, bag, sent, stops, timer;
          function begin() { step = 0; bag = []; sent = 0; }
          function clear() { stops = [0, 0, 0, 0]; begin(); }
          function plan() { if (timer) return; timer = setTimeout(() => { timer = null; if (bag.length) { sent = Math.max(sent, ...bag); bag = []; draw('Ten seconds in this story: the bag went to the office.'); } }, 4000); }
          function draw(say) {
            const total = stops.reduce((a, b) => a + b, 0);
            G.put($('.an-bag'), 'You are at ' + (step ? 'step ' + step : 'the start') + '. In the bag: ' + (bag.length ? bag.map(n => 'step ' + n).join(', ') : 'nothing') + '. In the office: ' + (sent ? 'up to step ' + sent : 'nothing') + '.');
            G.put($('.an-bars'), names.map((n, i) => { const b = G.el('div', { class: 'an-bar' }, total ? Math.round(stops[i] / total * 100) + ' %' : '0'); b.style.width = (total ? stops[i] / total * 100 : 0) + '%'; return G.el('div', { class: 'an-row' }, G.el('span', {}, 'Last seen: ' + n), b); }));
            G.put($('.an-read'), say);
          }
          $('.an-next').addEventListener('click', () => { if (step === 4) return draw('That was the last step. Change to another app.'); step++; bag.push(step); plan(); draw('A note was written. It waits in the bag.'); });
          $('.an-hide').addEventListener('click', () => { clearTimeout(timer); timer = null; if (!step) return draw('You have not begun yet.'); const was = step, last = $('.an-last').checked ? step : sent; if (last) stops[last - 1]++; begin(); draw(last === was ? 'You left at step ' + was + ', and Runa sees step ' + was + '.' : last ? 'You left at step ' + was + ', and Runa sees step ' + last + '.' : 'You left at step ' + was + ', and Runa sees nothing at all.'); });
          $('.an-many').addEventListener('click', () => { stops = [0, 0, 0, 0]; for (let i = 0; i < 1000; i++) { const r = Math.random(), end = r < 0.1 ? 1 : r < 0.2 ? 2 : r < 0.75 ? 3 : 4; let s = end; if (!$('.an-last').checked && Math.random() < 0.69) s = end - 1 - (Math.random() < 0.25 ? 1 : 0); if (s > 0) stops[s - 1]++; } const top = stops.indexOf(Math.max(...stops)) + 1; draw('Runa reads: most people stop at step ' + top + '. In truth, 55 % stop at step 3.'); });
          $('.an-last').addEventListener('change', () => { clear(); draw($('.an-last').checked ? 'The bag is handed over when the page is hidden.' : 'Now the bag stays at the door.'); });
          clear(); draw('Press "Next step" a few times, then change to another app.');
        },
        read: 'Take away the tick and send the 1,000 visitors: the longest bar moves to step 2. Nobody lied, and no number looks wrong. This is how a month of work went into the wrong step.'
      },
      {
        title: 'How often should the bag go?',
        intro: 'Set the limits for a visit with 60 notes in 5 minutes.',
        markup: `<div class="demo-controls"><label>Notes in a visit <input type="range" class="ab-notes" min="5" max="300" step="5" value="60"></label><label>At the latest after, s <input type="range" class="ab-wait" min="1" max="60" value="10"></label><label>Or when there are <input type="range" class="ab-size" min="1" max="100" value="20"></label></div>
          <div class="demo-stage"><ul class="ab-list"></ul></div><p class="demo-readout ab-read" aria-live="polite"></p>`,
        css: '.ab-list{margin:0;padding-inline-start:20px;line-height:1.9}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const n = +$('.ab-notes').value, w = +$('.ab-wait').value, z = +$('.ab-size').value, gap = 300 / n, inWait = Math.floor(w / gap) + 1, each = Math.min(z, inWait), req = Math.ceil(n / each), kb = (req * 0.7 + n * 0.15).toFixed(1);
            G.put($('.ab-list'), ['one note every ' + gap.toFixed(1) + ' s', each + (each === 1 ? ' note' : ' notes') + ' in each request, because ' + (z <= inWait ? 'the bag is full' : 'the time is over'), req + (req === 1 ? ' request' : ' requests') + ' in five minutes, about ' + kb + ' KB'].map(t => G.el('li', {}, t)));
            G.put($('.ab-read'), 'If the page ends without a last delivery, up to ' + Math.max(each, 1) + ' notes are missing. With it: none, as long as they fit into 64 KB.');
          }
          ['.ab-notes', '.ab-wait', '.ab-size'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'A note has about 150 bytes and a request about 700 bytes around it; both are rough values. Set the time to 1 second: many requests, and still the last notes are missing without the delivery at the end. Sending more often does not solve this problem.'
      }
    ],
    mistakes: [
      { wrong: 'I send a `fetch` for each event, so nothing is lost.', right: 'The last request is often stopped when the page goes. And forty requests disturb the page. Collect, and hand over at the end.' },
      { wrong: 'I send the rest in `unload` or `beforeunload`.', right: 'Phones often do not send them, and `unload` switches off the quick Back. Use `visibilitychange`.' },
      { wrong: '`sendBeacon` always works.', right: 'It returns `false` if more than 64 KB are on the way. Look at the answer, and make parts.' },
      { wrong: 'I remove mail addresses from the data with a pattern.', right: 'Something always gets through. Write down only fields that are on a list.' },
      { wrong: 'I send the events and ask for consent afterwards.', right: 'Nothing leaves before a yes. After a no, the bag is emptied.' },
      { wrong: 'The notes contain `Date.now()` of the visitor.', right: 'That clock may be wrong. Send the age, and let the server calculate.' },
      { wrong: 'We count the bookings with it, for the accounts.', right: 'Ad blockers and a no make holes. Money is counted on the server.' }
    ],
    say: [
      'First I ask which decision needs a number. All events stand in one list with their allowed details, and nothing else is written down.',
      '`track` puts a note into a bag. The bag goes out after 20 notes or 10 seconds. A note stays until the server has confirmed it, and its id lets the server remove doubles.',
      'The important notes are the last ones. So when the page becomes hidden, I hand over the bag with `sendBeacon`, in parts of less than 64 KB. I do not use `unload`.',
      'Before a yes nothing leaves the device, and after a no nothing is kept. The bag has a limit and reports what fell out. The client is small, loads late, sends with low priority and never throws.'
    ],
    follow: [
      ['How do you count a page view in an app that never loads a new page?', 'The router tells the client about each change of the address, after the new page is drawn, so that its name is right. The first view is sent at the start. Three things need a rule: a change of filters in the address is not a new view, a page that comes back from the bfcache is one (`pageshow` with `persisted`), and a page that was only prepared by the browser is none until it is shown.'],
      ['Would you put the work into a web worker?', 'Not for this. Putting a small object into an array is quicker than sending it to a worker. If a client records much more, such as each movement for a replay, then making it small and packing it is real work, and a worker helps. But at the end of a page the worker ends too, so the last delivery must still come from the page.'],
      ['How do you find out whether notes are missing?', 'I give the notes of a visit a counting number: 1, 2, 3. If the server has 1, 2 and 4, one is missing. Over all visits this gives a rate, and I look at it for each browser. A sudden rise after a release usually means that somebody changed the end of the page. And once a week I compare finished bookings here with those in the database.'],
      ['The marketing team wants to add three scripts of other companies. What do you say?', 'I ask for the question behind each one, and measure what it costs: kilobytes, time on the main thread, and where the data goes. Often two of them answer the same question. What remains is loaded after the yes and after the page is usable, and gets its events from our list on our server where possible, not from the page. So they see what we send, and not everything.'],
      ['Can people see what was written about them?', 'They should. A page "What we count" can show the list of events in plain words, made from the same file, so it is never out of date. With an id that lives only for one page, there is nothing to look up for a person later, and that is an advantage I would mention. With an id that stays, there must be a way to see and delete its notes.']
    ],
    quiz: [
      ['A visit writes 7 notes in 8 seconds, and then the tab is closed. The limits are 20 notes and 10 seconds. How many requests were sent before the end?', 'None. All 7 notes go out with the last delivery, when the page is hidden.'],
      ['`sendBeacon` returns `false`. What does the client do?', 'It keeps the notes in the bag. If the page comes back, they are sent later.'],
      ['The server has saved a batch, but its answer is lost. What does the count show in the end?', 'The right number. The notes come a second time, and the server knows their ids.'],
      ['A colleague calls `track(\'booking step\', { step: 2, phone: \'…\' })`. What is written?', 'Only `step: 2`. `phone` is not on the list.'],
      ['The clock of a visitor is a day behind. Which time does a note get that is 5 seconds old?', 'The time at which the server received it, minus 5 seconds. The clock of the visitor is not used.'],
      ['Why is the oldest note thrown away when the bag is full, and not the newest?', 'The end of a visit is usually the more interesting part. And the number of lost notes is reported.'],
      ['Somebody says no after ten notes were collected. What happens to them?', 'They are deleted from memory. They were never sent.']
    ],
    takeaways: [
      'Begin with the decision that needs a number.',
      'A list of events and allowed details. Nothing else is written.',
      'A bag: 20 notes or 10 seconds, and at most 300.',
      'What gets lost is always the end. Hand over when hidden.',
      'At least once on the way, once in the book, by id.',
      'Nothing leaves before a yes.',
      'Send ages, and report what is missing.',
      'Never throw, never block, never compete with the page.'
    ],
    related: ['frontend-observability', 'frontend-api-client', 'form-autosave-drafts-conflicts', 'client-feature-flags-no-flicker', 'performance-basics'],
    staff: [
      'Give each event an owner and one sentence that says when it is sent.',
      'Take whole visits as a sample, and send the share along.',
      'Keep raw notes for weeks and sums for years.',
      'Put your own thin `track` in front of any bought system.'
    ],
    sources: [
      ['MDN: Navigator.sendBeacon()', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon'],
      ['MDN: visibilitychange event', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event'],
      ['MDN: fetch() options, keepalive', 'https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive'],
      ['web.dev: Back/forward cache, never use unload', 'https://web.dev/articles/bfcache'],
      ['MDN: fetchLater()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/fetchLater'],
      ['MDN: Performance.now()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now']
    ],
    portal: {
      good: [
        '`track` = allow list + push to a bag; flush at 20 notes or 10 s via `fetch` (keep until confirmed, back off, max 300, report lost), on hidden via `sendBeacon` in parts < 64 KB, check its return value. Never `unload`.',
        'Without a last delivery it is the END of visits that is missing. Ids for "at least once, counted once", ages instead of clock times, nothing leaves before consent, a no empties the bag, never throws, low priority.'
      ],
      code: { lang: 'js', tags: ['architecture', 'privacy', 'reliability'], src: "const EVENTS = { 'booking step': { step: 'number', persons: 'number' } };   // the allow list\nlet notes = [], timer = null;\n\nfunction track(name, props = {}) {\n  try {\n    const allowed = EVENTS[name];\n    if (!allowed || !consent()) return;\n    const known = Object.fromEntries(Object.keys(allowed)\n      .filter(key => typeof props[key] === allowed[key]).map(key => [key, props[key]]));\n    notes = [...notes, { id: crypto.randomUUID(), name, props: known, at: performance.now() }].slice(-300);\n    timer ??= setTimeout(flush, notes.length >= 20 ? 0 : 10_000);\n  } catch { /* never break the page */ }\n}\nconst pack = list => JSON.stringify(list.map(({ at, ...note }) => ({ ...note, age: performance.now() - at })));\nasync function flush() {\n  timer = null;\n  const list = notes;\n  const response = await fetch('/t', { method: 'POST', body: pack(list), keepalive: true }).catch(() => null);\n  if (response?.ok) notes = notes.filter(note => !list.includes(note));   // otherwise they stay\n}\ndocument.addEventListener('visibilitychange', () => {        // the last notes are the important ones\n  if (document.visibilityState === 'hidden' && notes.length && navigator.sendBeacon('/t', pack(notes))) notes = [];\n});" }
    }
  });
})();
