(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the nest of components on the left, the page with four cards on the right.
  const fr = (b, s, f, bt, st, ft, card, ck) => `${T(170, 22, 'the components', 'd-dim d-mid')}${T(540, 22, 'the page', 'd-dim d-mid')}<rect class="${b}" x="14" y="34" width="312" height="156" rx="8"/>${T(28, 54, 'ErrorBoundary: ' + bt, 'd-mono d-small')}<rect class="${s}" x="34" y="66" width="272" height="112" rx="8"/>${T(48, 86, 'Suspense: ' + st, 'd-mono d-small')}${B(54, 98, 232, 66, f, ['Forecast', 'd-bold'], [ft, S])}${A('M326 112 H364')}
    ${B(372, 34, 160, 72, 'f-green', ['Temperature', 'd-text'], ['24 °C', S])}${B(546, 34, 160, 72, 'f-green', ['Humidity', 'd-text'], ['61%', S])}${B(372, 118, 160, 72, ck, ...card)}${B(546, 118, 160, 72, 'f-green', ['Watering', 'd-text'], ['at 18:00', S])}`;

  registerGuide('error-boundaries-suspense', {
    schema: 2,
    id: 'error-boundaries-suspense', track: 'react', order: 19, level: 'Medium',
    title: 'Compose Error Boundaries and Suspense so one broken widget does not blank the page',
    concepts: ['react', 'errors', 'suspense', 'resilience'],
    verified: '2026-12-24',
    goal: 'A nursery controls its greenhouse from a web page with four cards. One morning the forecast service sends a field that is missing, and the whole page is white. The gardener can no longer open the windows, although only the weather was broken. By the end of this guide you will know why React removes everything, how an error boundary keeps the damage in one card, which errors it never sees, in which order to nest it with Suspense, and how to build a "Try again" that really tries again.',
    question: ['Compose Error Boundaries and Suspense so one broken widget does not blank the page.'],
    ask: [
      'Why does **one** uncaught JS error inside a widget unmount the **entire** React app by default?',
      'List 3 things an **Error Boundary does NOT catch**.',
      'Should `<ErrorBoundary>` wrap `<Suspense>`, or the other way around, and why?',
      'How do you let a user **retry** a failed widget cleanly without refreshing the whole browser tab?'
    ],
    plain: 'Something on the page will break one day. How do you make sure that only this one thing disappears, that the user is told, and that they can have another go?',
    expects: [
      'That you know React **removes** the interface on purpose when nobody catches a rendering error.',
      'That you can name the **gaps**: event handlers, later async code, the server, the boundary itself.',
      'That you keep two questions apart: **"not ready yet"** is for Suspense, and **"has failed"** is for the boundary.',
      'That your retry removes the **cause**, and does not simply show the broken part again.',
      'That you decide **where** boundaries go by what the user can still do.'
    ],
    words: [
      ['Uncaught error', 'An error that no code has dealt with.'],
      ['Error boundary', 'A component that catches errors from the components below it and shows something else instead.'],
      ['Fallback', 'What is shown in place of the real content, such as "Forecast not available".'],
      ['`getDerivedStateFromError`', 'A method of a class component. It turns an error into state, so that the fallback is shown.'],
      ['`componentDidCatch`', 'A second method, which runs afterwards. It is the place for reporting the error.'],
      ['Class component', 'The older way to write components. For error boundaries React still needs it.'],
      ['Suspense', 'A component that shows a fallback while something below it is still loading.'],
      ['To suspend', 'A component says while rendering: "I am not ready, try again later."'],
      ['Promise', 'An object for a result that comes later. It is fulfilled or rejected.'],
      ['Reset', 'To clear the error in the boundary, so that its children are rendered again.'],
      ['`resetKeys`', 'Values that a boundary watches. If one of them changes, it resets itself.'],
      ['Unmount', 'React removes a component and its state from the page.'],
      ['Component stack', 'The list of components in which the error happened, from the inside to the outside.'],
      ['Blast radius', 'How much of the page is lost when one part breaks.']
    ],
    prereqs: [['what-causes-rerender', 'what rendering means'], ['fix-fetch-race', 'how loading data can fail'], ['async-js', 'promises and errors in async code']],
    analogy: {
      title: 'the fuse box',
      paras: [
        'In a very old house there is one fuse for everything. The toaster has a fault, there is a click, and the whole house is dark: the fridge, the lamp in the cellar, the clock in the hall. The fuse did the right thing, because a wire that glows is worse than darkness. But the toaster took everybody with it.',
        'A modern house has a box with many fuses. The kitchen socket goes off, and the light stays on. There is a label at each fuse, and when the toaster is unplugged, you push the switch up again. An error boundary is such a fuse. React\'s behaviour without one is the old house. Two things follow from the picture: you do not put a fuse at every single lamp, and pushing the switch up **while the toaster is still plugged in** only makes it click again.'
      ]
    },
    figures: [
      {
        id: 'climb', viewBox: '0 0 720 300', title: 'An error climbs until somebody catches it',
        desc: 'Two trees with App, Page, Card and Forecast. On the left there is no boundary. The error from Forecast climbs through all levels and leaves at the top, and React removes everything, shown in red. On the right there is an ErrorBoundary around Forecast. The error stops there, Page and App stay green, and a fallback is shown.',
        caption: 'React looks **upwards** for a boundary. If it finds none, the whole root is removed.',
        svg: `${T(175, 24, 'no boundary', 'd-title d-mid')}${T(545, 24, 'one boundary', 'd-title d-mid')}${L('M360 10 V290')}
          ${['App', 'Page', 'Card', 'Forecast'].map((n, i) => B(80, 40 + i * 62, 180, 42, 'f-red', [n, i === 3 ? 'd-bold' : 'd-text']) + (i ? A(`M170 ${40 + i * 62} V${86 + (i - 1) * 62}`, '-bad') : '')).join('')}${T(274, 252, 'throws', 'd-bad d-small')}${T(274, 66, 'removed', 'd-bad d-small')}
          ${[['App', 'f-green'], ['Page', 'f-green'], ['ErrorBoundary', 'f-orange'], ['Forecast', 'f-red']].map(([n, k], i) => B(450, 40 + i * 62, 180, 42, k, [n, i > 1 ? 'd-bold' : 'd-text'])).join('')}${L('M540 82 V102 M540 144 V164')}${A('M540 226 V212', '-bad')}${T(642, 252, 'throws', 'd-bad d-small')}${T(642, 190, 'stops it', 'd-good d-small')}${T(642, 66, 'stays', 'd-good d-small')}`
      },
      {
        id: 'gaps', viewBox: '0 0 720 256', title: 'What a boundary sees, and what it does not',
        desc: 'On the left in green are the errors that a boundary catches: while rendering, in an effect, in a lazy component whose file does not load, and in a transition action. On the right in red are the errors that it does not catch: in a click handler, in a timer or an unhandled promise, on the server, and in the boundary itself.',
        caption: 'A boundary guards the work that **React** does. Code that the browser calls later goes past it.',
        svg: `${T(175, 24, 'caught', 'd-title d-mid')}${T(545, 24, 'not caught', 'd-title d-mid')}${L('M360 10 V246')}
          ${[['while rendering', 'data.days[0].max'], ['in an effect', 'the function itself throws'], ['a rejected promise read with use', 'and a lazy file that fails'], ['an action in startTransition', 'React 19, also async']].map(([a, b], i) => B(14, 38 + i * 52, 330, 44, 'f-green', a, [b, S])).join('')}
          ${[['in a click handler', 'use try and catch'], ['in a timer or a loose promise', 'nobody is waiting for it'], ['while rendering on the server', 'the framework handles it'], ['in the boundary or its fallback', 'the next one above catches it']].map(([a, b], i) => B(376, 38 + i * 52, 330, 44, 'f-red', a, [b, S])).join('')}`
      },
      {
        id: 'nest', viewBox: '0 0 720 270', title: 'Two questions, two components',
        desc: 'Forecast can end in three ways. If it is not ready, it suspends, and the Suspense around it shows a skeleton. If it fails, the error goes past Suspense to the ErrorBoundary, which shows a message with a Try again button. If it is ready, the content is shown.',
        caption: '`Suspense` answers "**not yet**", and the boundary answers "**no**". With the boundary outside, it guards both the content and the skeleton.',
        svg: `<rect class="f-orange" x="14" y="20" width="410" height="230" rx="10"/>${T(30, 44, 'ErrorBoundary', 'd-mono d-bold')}<rect class="f-purple" x="40" y="58" width="358" height="172" rx="10"/>${T(56, 82, 'Suspense', 'd-mono d-bold')}${B(70, 110, 180, 92, 'f-blue', ['Forecast', 'd-bold'], ['renders', S])}
          ${A('M250 126 H452 V70 H470')}${T(330, 118, 'not ready', S + ' d-mid')}${A('M250 154 H470', '-good')}${T(330, 150, 'ready', S + ' d-mid')}${A('M250 186 H452 V234 H470', '-bad')}${T(330, 180, 'failed', S + ' d-mid')}
          ${B(476, 40, 230, 60, 'f-grey', ['a grey skeleton', 'd-text'], ['from Suspense', S])}${B(476, 122, 230, 60, 'f-green', ['the forecast', 'd-text'])}${B(476, 204, 230, 60, 'f-red', ['"not available", Try again', 'd-text'], ['from the boundary', S])}`
      },
      {
        id: 'where', viewBox: '0 0 720 300', title: 'Three rings of protection',
        desc: 'Nested frames. The outer ring is the whole app with a simple page that says something went wrong. Inside is the route ring: the navigation stays usable. Inside that are four cards. The two about weather share nothing and have their own boundary. The card for opening the windows is marked as important.',
        caption: 'Place a boundary where the user can **go on working** without the lost part.',
        svg: `<rect class="f-grey" x="12" y="12" width="696" height="276" rx="10"/>${T(28, 36, 'app: the last net', 'd-bold')}${T(690, 36, 'a plain page with a reload link', S + ' d-end')}
          <rect class="f-blue" x="32" y="50" width="656" height="222" rx="10"/>${T(48, 74, 'route: /greenhouse/3', 'd-bold')}${T(670, 74, 'the menu stays usable', S + ' d-end')}
          ${[['Temperature', 'f-green', 'own boundary'], ['Forecast', 'f-red', 'lost, the others stay'], ['Diary', 'f-green', 'own boundary']].map(([n, k, s], i) => B(52 + i * 210, 92, 196, 66, k, [n, 'd-bold'], [s, S])).join('')}
          ${B(52, 176, 616, 78, 'f-yellow', ['Open the windows', 'd-bold'], ['must never disappear without a clear message', 'd-text'], ['so its fallback names the telephone number', S])}`
      },
      {
        id: 'retry', viewBox: '0 0 720 262', title: 'A retry that only looks like one',
        desc: 'Two rows. In the top row Try again only resets the boundary. The component renders again, reads the same rejected promise, throws again, and the message is back, in red. In the bottom row Try again first removes the stored answer and then resets the boundary. A new request is sent, and the content appears, in green.',
        caption: 'A reset renders the same thing again. First remove what **caused** the error.',
        svg: `${T(12, 26, 'reset only', 'd-bold')}${B(12, 38, 130, 60, 'f-grey', 'Try again')}${A('M142 68 H172')}${B(178, 38, 150, 60, 'f-orange', ['boundary', 'd-text'], ['is reset', S])}${A('M328 68 H358', '-bad')}${B(364, 38, 180, 60, 'f-red', ['the same rejected', 'd-text'], ['promise is read', 'd-text'])}${A('M544 68 H574', '-bad')}${B(580, 38, 128, 60, 'f-red', 'fails at once')}
          ${L('M12 124 H708')}
          ${T(12, 154, 'forget the old answer, then reset', 'd-bold')}${B(12, 166, 130, 60, 'f-grey', 'Try again')}${A('M142 196 H172', '-good')}${B(178, 166, 150, 60, 'f-green', ['stored answer', 'd-text'], ['is removed', S])}${A('M328 196 H358', '-good')}${B(364, 166, 180, 60, 'f-green', ['a new request', 'd-text'], ['Suspense waits', S])}${A('M544 196 H574', '-good')}${B(580, 166, 128, 60, 'f-green', 'the forecast')}`
      }
    ],
    steppers: [{
      id: 'morning', viewBox: '0 0 720 204', title: 'The morning on which the forecast fails',
      desc: 'Seven frames with the nested components on the left and the page with four cards on the right. The forecast loads and Suspense shows a skeleton. The data arrives without a field, Forecast throws, the error passes Suspense and is caught by the boundary, which shows a message. The other three cards stay. Then the gardener presses Try again, the skeleton is shown again, and the forecast appears.',
      svg: `<g class="step-frame" data-caption="Step 1: the page opens. Three cards have their data. The forecast is still under way, so Forecast suspends, and Suspense shows a grey skeleton in its place.">${fr('f-grey', 'f-purple', 'f-yellow', 'quiet', 'waiting', 'is not ready', [['loading…', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 2: the answer arrives, and Forecast renders. The service has forgotten a field. The code reads data.days[0], and days is undefined.">${fr('f-grey', 'f-grey', 'f-red', 'quiet', 'done', 'throws a TypeError', [['loading…', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 3: the error climbs. Suspense lets it pass, because it cares only about waiting. The boundary is the next one that can catch it.">${fr('f-orange', 'f-grey', 'f-red', 'catches it', 'lets it pass', 'threw an error', [['loading…', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 4: getDerivedStateFromError sets the state, and the boundary renders its fallback. Forecast and Suspense are gone. The other three cards have not even been rendered again.">${fr('f-orange', 'f-none', 'f-none', 'shows the fallback', 'removed', 'removed', [['not available', 'd-bad'], ['[ Try again ]', M]], 'f-red')}</g>
        <g class="step-frame" data-caption="Step 5: componentDidCatch sends a report with the name of the card. The gardener opens the windows as on any other day.">${fr('f-orange', 'f-none', 'f-none', 'reports the error', 'removed', 'removed', [['not available', 'd-bad'], ['[ Try again ]', M]], 'f-red')}</g>
        <g class="step-frame" data-caption="Step 6: ten minutes later the gardener presses Try again. The stored answer is removed and the boundary is reset. Forecast starts from the beginning, sends a new request, and suspends.">${fr('f-grey', 'f-purple', 'f-yellow', 'quiet again', 'waiting', 'is not ready', [['loading…', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 7: this time the field is there. The card is back, and nobody had to reload the page. The half-written entry in the diary is still there too.">${fr('f-grey', 'f-grey', 'f-green', 'quiet', 'done', 'has rendered', [['Forecast', 'd-text'], ['31 °C, sunny', S]], 'f-green')}</g>`
    }],
    bigPicture: [
      'When a component throws while rendering, React has a problem. It asked for a piece of the page and got none. It could leave the old piece standing, but that might show wrong data, for example the balance of the previous customer. So React decides for the strict way: whatever nobody has caught is removed, up to the root.',
      { figure: 'climb' },
      'A boundary is an agreement with React: "If something below me breaks, show **this** instead." Everything beside it and above it goes on. You decide with the position of the boundary how much is lost.'
    ],
    stepsIntro: ['The page is `greenhouse.example`. It has four cards: temperature, humidity, forecast and watering, and a button that opens the windows. The forecast comes from another company.'],
    steps: [
      {
        title: 'understand why the page is white',
        body: [
          'The forecast card contains `data.days[0].max`. On that morning `days` was missing. JavaScript throws a `TypeError`, and because it happens while rendering, it lands in React and not in your code.',
          'Without a boundary React unmounts the whole root. The page is empty, and all state is lost with it: the open dialog, the half-written diary entry. In development you see a large error overlay. Your users see white.',
          'You cannot repair this with `try` and `catch` around the JSX. `<Forecast />` only creates a description. The component is called later, by React, when your `try` block has long been left.'
        ]
      },
      {
        title: 'build the boundary',
        body: [
          'A boundary is a class component, because there are no hooks for the two methods it needs. You write it once, or you take the small package `react-error-boundary`.',
          '`static getDerivedStateFromError(error)` returns the new state, for example `{ error }`. It must be pure and only decides **what is shown**. `componentDidCatch(error, info)` runs afterwards and is the place for the **report**. `info.componentStack` tells you in which component it happened.',
          'The fallback deserves as much care as the card. It should say what is missing, what still works, and what one can do. "Something went wrong" helps nobody. And keep it simple: if the fallback itself throws, the error climbs to the next boundary.'
        ]
      },
      {
        title: 'know the gaps',
        body: [
          'The name promises more than the thing does. A boundary catches errors from the work that React does **while rendering and in effects**.',
          { figure: 'gaps' },
          'A click handler is called by the browser. When it throws, the page is still complete, so there is nothing to replace. The user presses the button, and nothing happens. There you need `try` and `catch`, and a state that shows a message.',
          'The same is true for `setTimeout` and for a `fetch` in an effect without `catch`. The effect itself has ended without an error, and the promise fails later, when nobody is waiting.',
          'If you want such an error to appear in the boundary, hand it over: set it as state and throw it during the next render, or use `showBoundary(error)` from the package. In React 19, errors from a function in `startTransition` reach the boundary by themselves, even if it is async.'
        ]
      },
      {
        title: 'put Suspense inside the boundary',
        body: [
          'A card that loads data has three outcomes: not ready, failed, ready. Suspense handles the first and the boundary the second.',
          { figure: 'nest' },
          'Suspense does not catch errors. When a promise is rejected, or the file of a lazy component does not load, the component **throws**, and the error goes past Suspense to the next boundary.',
          'So the usual order is boundary outside, Suspense inside. The retry then also has a pleasant effect: after the reset, Suspense is mounted again and shows the skeleton while the second attempt is running. In the other order the boundary would be inside the waiting area. That also catches errors of the content, but not a fault in the skeleton.'
        ]
      },
      {
        title: 'watch one failure from start to finish',
        body: [
          { stepper: 'morning' },
          'Notice frame 4. The three other cards were not touched. Their state, their scroll position and their timers are as before.',
          'Notice frame 6 too. Everything **inside** the boundary starts afresh. Something the user has typed there is lost. If that matters, keep the text above the boundary.'
        ]
      },
      {
        title: 'build a retry that removes the cause',
        body: [
          'The simplest button calls `this.setState({ error: null })`. React renders the children again. That helps if the cause has disappeared by itself.',
          { figure: 'retry' },
          'Often it has not. If the answer sits in a cache as a rejected promise, the component reads the same failure and throws again, faster than the eye can see. The user presses the button three times and thinks that it is broken.',
          'So the reset has two parts: first `onReset` removes the old answer or starts a new request, and then the boundary is cleared. With TanStack Query you use `QueryErrorResetBoundary` for that. A `React.lazy` component remembers a failed file for good, so a reset alone never helps there. The guide on code splitting deals with that case.',
          'Do not offer a retry when it is pointless. For a missing permission or a deleted greenhouse, a link to the overview is more honest.'
        ]
      },
      {
        title: 'reset when the user goes somewhere else',
        body: [
          'Greenhouse 3 is broken, and the fallback is shown. The gardener clicks on greenhouse 4. The address changes, the data is fine, and the message is still there. Why? For React it is the same boundary at the same place, and its state still says "error".',
          'Tell it what the error belonged to: `resetKeys={[greenhouseId]}`. When the value changes, the boundary resets itself. Or give it `key={greenhouseId}`, and React builds a new one. The key is shorter, but it also throws away the state of all children on **each** change, even without an error.',
          { figure: 'where' },
          'The picture also answers the question of how many boundaries you need: one for the app, one per route, and one for each part that people can do without. Not one per component. A page with twenty small error messages is not more robust, only harder to understand.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Where should this error be handled?' },
      { ordered: ['Did it happen in a click or a timer? Handle it there, with `try` and `catch` and a message near the button.', 'Is the data incomplete in a way you expect? Check it when it arrives, and show "no data". That is not an error.', 'Can the user go on without this part? Give it its own boundary.', 'Does the rest make no sense without it, such as the total of an order? Then let the larger area fail together.', 'Can a second attempt succeed? Offer one that removes the cause.', 'Will somebody hear about it? Without a report a boundary only hides the fault.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: some things must fail together, reports need an owner, boundaries must be tested, and an error is different on the server.',
    staffPoints: [
      { title: 'Sometimes less is safer', body: [
        'It is tempting to protect every line on its own. Imagine a payment page on which the row "discount" fails and disappears, while the total and the Pay button remain. The user would pay an amount that nobody can explain.',
        { callout: { kind: 'staff', paras: ['Ask of each boundary: "Is the page still **true** without this part?" If the answer is no, the boundary belongs further out, around everything that has to agree. Isolation is for independent parts, and prices, totals and payment are not independent.'] } }
      ] },
      { title: 'A caught error is quieter than a white page', body: [
        'After you add boundaries, there are fewer complaints. That can also mean that a card has been missing for three weeks. So report every caught error, with the name of the boundary, the release and the route, and count them.',
        'React 19 has options on `createRoot` for this: `onCaughtError`, `onUncaughtError` and `onRecoverableError`. With them you report from one place, and no team can forget it. Send the name of the card along, so that the message reaches the team that owns it.'
      ] },
      { title: 'Break it on purpose', body: [
        'An error boundary that has never been triggered is a guess. Write a test in which the card throws, and check that the others are still there and that "Try again" works. In a test environment you can add a hidden switch that breaks a card.',
        'Take a look at the fallback on a phone, in a long language and with a screen reader. It is a page of its own, only that nobody has ever designed it. `role="alert"` makes sure that the message is announced.'
      ] },
      { title: 'On the server the rules differ', body: [
        'Boundaries do not catch errors while HTML is made on the server. But Suspense plays a part there: if a component inside `<Suspense>` throws on the server, React sends the fallback and tries again in the browser. Only if that fails too does the boundary show its message.',
        { callout: { kind: 'version', paras: ['In the App Router of Next.js, `loading.js` becomes a Suspense boundary and `error.js` an error boundary for the route segment. `error.js` does not catch errors in the `layout.js` of the **same** segment, because the layout is outside it. For the outermost layout there is `global-error.js`.'] } }
      ] }
    ],
    walks: [
      { label: 'ErrorBoundary.jsx: small, with reset and report', lang: 'jsx',
        code: `// ErrorBoundary.jsx: the one class component in the project
import { Component } from 'react';

export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    report(error, { card: this.props.name, stack: info.componentStack });
  }

  componentDidUpdate(prevProps) {
    if (this.state.error !== null && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  retry = () => {
    this.props.onReset?.();
    this.setState({ error: null });
  };

  render() {
    if (this.state.error === null) return this.props.children;
    return (
      <div role="alert" className="card card-failed">
        <p>{this.props.name} is not available at the moment.</p>
        <button type="button" onClick={this.retry}>Try again</button>
      </div>
    );
  }
}`,
        notes: [
          '`getDerivedStateFromError` is called while React is still rendering, so it must not send anything. `componentDidCatch` runs after the commit and may.',
          '`componentDidUpdate` resets the boundary when `resetKey` has changed. The check for an existing error prevents needless updates.',
          '`retry` first calls `onReset`, so that the owner of the data can remove the failed answer. Only then are the children rendered again.',
          'If something throws `null`, this version would not notice. The package `react-error-boundary` handles such cases as well and is a good choice for real projects.'
        ] },
      { label: 'GreenhousePage.jsx: one card, one boundary', lang: 'jsx',
        code: `// GreenhousePage.jsx: the cards fail one by one, the control does not vanish
function Card({ name, id, onReset, children }) {
  return (
    <ErrorBoundary name={name} resetKey={id} onReset={onReset}>
      <Suspense fallback={<CardSkeleton label={name} />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}

export function GreenhousePage({ id }) {
  return (
    <main>
      <WindowControl id={id} />
      <Card name="Temperature" id={id}><Temperature id={id} /></Card>
      <Card name="Forecast" id={id} onReset={() => forecastCache.delete(id)}>
        <Forecast id={id} />
      </Card>
      <Card name="Watering" id={id}><Watering id={id} /></Card>
    </main>
  );
}`,
        notes: [
          '`Card` puts the pair together once, in the right order. Nobody has to remember it when the fifth card is added.',
          'Each card has its own Suspense. The temperature appears as soon as it is there and does not wait for the slow forecast.',
          '`WindowControl` has no small boundary here. If it breaks, the boundary of the route should show a page with the telephone number, and not a grey box that somebody overlooks.',
          'The fallback sits in the same place and has a similar size, so that the page does not jump.'
        ] },
      { label: 'Forecast.jsx: reading data that may fail', lang: 'jsx',
        code: `// Forecast.jsx: a rejected promise becomes an error in the boundary
import { use } from 'react';

export const forecastCache = new Map();

function getForecast(id) {
  if (!forecastCache.has(id)) {
    forecastCache.set(id, fetch('/api/forecast/' + id).then(res => {
      if (!res.ok) throw new Error('Forecast: HTTP ' + res.status);
      return res.json();
    }));
  }
  return forecastCache.get(id);
}

export function Forecast({ id }) {
  const data = use(getForecast(id));
  if (!data.days?.length) return <p>No forecast for today.</p>;
  return <p>{data.days[0].max} °C, {data.days[0].sky}</p>;
}`,
        notes: [
          '`use` suspends as long as the promise is open. If it is rejected, `use` throws the error, and the boundary takes over.',
          'The promise is stored outside the component. Without the `Map`, each render would create a new promise, and the card would load for ever.',
          'That is also why the retry has to delete the entry. The rejected promise would otherwise be read again and again.',
          'The missing field from that morning is no longer an error. It is a case that one can expect from another company, so the component answers it itself.'
        ] },
      { label: 'OpenWindows.jsx: the errors a boundary never sees', lang: 'jsx',
        code: `// OpenWindows.jsx: an event handler looks after itself
function OpenWindows({ id }) {
  const [problem, setProblem] = useState(null);

  async function open() {
    setProblem(null);
    try {
      const res = await fetch('/api/windows/' + id + '/open', { method: 'POST' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
    } catch (error) {
      report(error, { card: 'windows' });
      setProblem('The windows did not open. Please use the hand crank.');
    }
  }

  return (
    <>
      <button type="button" onClick={open}>Open the windows</button>
      {problem && <p role="alert">{problem}</p>}
    </>
  );
}`,
        notes: [
          'Without `try` and `catch` the button would do nothing visible, and the boundary would not notice either.',
          'The button stays. After an error in a handler, the interface is intact, so it would be wrong to replace it with a fallback.',
          'The message says what to do now. For a greenhouse at 40 degrees this is more useful than an error number.',
          'The error is reported here by hand, because it never reaches the central report of the boundaries.'
        ] }
    ],
    demos: [
      {
        title: 'Break the greenhouse',
        intro: 'Choose where the error happens and how the page is protected. Then press Break it, and try the button that appears.',
        markup: `<div class="demo-controls"><label>The error happens <select class="eb-where"><option value="render">while Forecast renders</option><option value="promise">in a promise that Forecast reads</option><option value="click">in a click handler of Forecast</option><option value="timer">in a setTimeout in Forecast</option></select></label><label>Boundary <select class="eb-prot"><option value="none">none</option><option value="page">one around the page</option><option value="card">one per card</option></select></label><label>Try again <select class="eb-retry"><option value="reset">resets the boundary</option><option value="full">removes the cause as well</option></select></label></div>
          <div class="demo-controls"><button type="button" class="eb-break">Break it</button><button type="button" class="eb-start">Start again</button></div>
          <div class="demo-stage"><div class="eb-page"></div></div><p class="demo-readout eb-read" aria-live="polite"></p>`,
        css: '.eb-page{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;min-height:90px}.eb-page>div{border:1px solid var(--line);border-radius:8px;padding:8px 10px}.eb-page>div.is-lost{border-color:#f87171}.eb-page p{margin:0 0 6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['Temperature: 24 °C', 'Humidity: 61%', 'Forecast: 31 °C, sunny', 'Watering at 18:00'];
          let state, tries;
          const lost = (text, cls) => { const b = G.el('button', { type: 'button', class: 'eb-again', onclick: again }, 'Try again'); return G.el('div', { class: 'is-lost ' + (cls || ''), role: 'alert' }, G.el('p', {}, text), b); };
          function draw(note) {
            const page = $('.eb-page');
            if (state === 'white') G.put(page);
            else if (state === 'page') G.put(page, lost('This page is not available.'));
            else G.put(page, names.map((n, i) => i === 2 && state === 'card' ? lost('Forecast is not available.') : G.el('div', {}, G.el('p', {}, n))));
            G.put($('.eb-read'), note);
          }
          function start() { state = 'fine'; tries = 0; draw('All four cards are there.'); }
          function again() {
            tries++;
            const cured = $('.eb-retry').value === 'full';
            if (cured) { state = 'fine'; draw('The stored answer was removed, a new one arrived, and the page is complete.'); }
            else draw('Attempt ' + tries + ': the same data was read again, and it failed at once.');
          }
          $('.eb-break').addEventListener('click', () => {
            const where = $('.eb-where').value, prot = $('.eb-prot').value; tries = 0;
            if (where === 'click' || where === 'timer') { state = 'fine'; draw('The page stays complete, and no boundary reacts. The error is only in the console, and the user sees nothing at all.'); return; }
            state = prot === 'none' ? 'white' : prot;
            draw(prot === 'none' ? 'Nobody caught the error. React has removed all four cards.' : prot === 'page' ? 'The boundary caught it, but it is so far out that four cards are gone.' : 'Three of four cards are still working.');
          });
          $('.eb-start').addEventListener('click', start); ['.eb-where', '.eb-prot', '.eb-retry'].forEach(s => $(s).addEventListener('change', start)); start();
        },
        read: 'The click handler is the case that people forget. Nothing is broken on the page, and that is exactly why nobody notices that the button does not work.'
      },
      {
        title: 'Which net catches it?',
        intro: 'Put the nets in the order you like. The forecast takes a moment to load. Then choose how it ends.',
        markup: `<div class="demo-controls"><label>Order <select class="en-order"><option value="be">ErrorBoundary outside, Suspense inside</option><option value="se">Suspense outside, ErrorBoundary inside</option><option value="s">only Suspense</option></select></label><label>What goes wrong <select class="en-what"><option value="none">nothing</option><option value="content">Forecast fails</option><option value="skeleton">the skeleton itself throws</option></select></label></div>
          <div class="demo-stage"><ol class="en-log"></ol></div><p class="demo-readout en-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          // Renders the nest for real: each layer is a function that may throw an error or the word "wait".
          function run(ready) {
            const order = $('.en-order').value, what = $('.en-what').value, log = [];
            const forecast = () => { if (!ready) { log.push('Forecast is not ready and suspends'); throw 'wait'; } if (what === 'content') { log.push('Forecast throws an error'); throw new Error('no days'); } log.push('Forecast renders'); return 'the forecast'; };
            const suspense = child => () => { try { return child(); } catch (e) { if (e !== 'wait') { log.push('Suspense lets the error pass'); throw e; } if (what === 'skeleton') { log.push('the skeleton throws an error'); throw new Error('skeleton'); } log.push('Suspense shows the skeleton'); return 'the skeleton'; } };
            const boundary = child => () => { try { return child(); } catch (e) { if (e === 'wait') { log.push('ErrorBoundary lets the waiting pass'); throw e; } log.push('ErrorBoundary shows its message'); return 'the message'; } };
            const tree = order === 'be' ? boundary(suspense(forecast)) : order === 'se' ? suspense(boundary(forecast)) : suspense(forecast);
            let shown; try { shown = tree(); } catch (e) { log.push('nobody catches it, React removes the page'); shown = 'a white page'; }
            return { log, shown };
          }
          function draw() {
            const a = run(false), stop = a.shown === 'a white page' || a.shown === 'the message', b = stop ? { log: [], shown: a.shown } : run(true);
            G.put($('.en-log'), a.log.concat(b.log).map(l => G.el('li', {}, l)));
            G.put($('.en-read'), 'The user sees ' + a.shown + (stop ? '.' : ', and then ' + b.shown + '.'));
          }
          ['.en-order', '.en-what'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'For a failure of the forecast both orders work. The difference shows when the skeleton is at fault, and after a retry, because only the outer boundary starts Suspense again.'
      }
    ],
    mistakes: [
      { wrong: 'I have one boundary at the top of the app, so I am protected.', right: 'It replaces the white page by a page with a message. Everything is still gone. Add boundaries for each route and for each independent part.' },
      { wrong: 'The boundary also catches the error in my `onClick`.', right: 'Event handlers are not part of rendering. Use `try` and `catch` and show the message near the button.' },
      { wrong: '`try { return <Forecast /> } catch { … }` does the same without a class.', right: 'The component runs later, when React calls it. Your `try` block is over by then.' },
      { wrong: 'Suspense shows its fallback when loading fails.', right: 'It shows it only while something is waiting. A failure passes through to the nearest error boundary.' },
      { wrong: 'My Try again button sets the error to `null`, that is enough.', right: 'If the failed answer is still stored, the card fails again at once. Remove the cause first.' },
      { wrong: 'After changing the page the message disappears by itself.', right: 'The boundary stays mounted and keeps its state. Give it `resetKeys`, or a `key` with the id.' },
      { wrong: 'There are no more white pages, so the problem is solved.', right: 'Now errors are quieter. Report each one with the name of the card, and watch how often users see a fallback.' }
    ],
    say: [
      'If a component throws while rendering and nobody catches it, React removes the whole root. It does that on purpose, because a half-broken interface could show wrong data. An error boundary catches such errors from the components below it and shows a fallback, so only this part is lost.',
      'It does not catch errors in event handlers, in timers or promises that nobody reads, on the server, or in itself. In a handler I use try and catch and show a message. In React 19 an action inside startTransition is covered.',
      'I put the boundary outside and Suspense inside. Suspense answers "not ready yet", and the boundary answers "failed". A rejected promise passes through Suspense, and after a reset Suspense shows the skeleton again.',
      'The retry has to remove the cause, for example the stored failed answer, and only then reset the boundary. When the user goes to another item, resetKeys clears it. I place boundaries per app, per route and per independent widget, but never inside things that belong together, such as prices and totals. And every caught error is reported.'
    ],
    follow: [
      ['Would you write the class yourself or use `react-error-boundary`?', 'I would use the package. It is small, handles details such as thrown values that are not errors, and offers `resetKeys` and a hook to hand over errors from handlers. In an interview I write the class, to show that I know both methods. The price of the package is one more dependency, so I would wrap it in a component of my own.'],
      ['What is the difference between `getDerivedStateFromError` and `componentDidCatch`?', 'The first one is called while React is rendering and returns the state for the fallback. It must be pure. The second one is called after the commit and is there for side effects such as reporting. If I leave out the first, there is no fallback. If I leave out the second, nobody hears about the error, unless the root options report it.'],
      ['How do you handle a component from another team or another company?', 'It always gets its own boundary, because I do not control its quality. I also check the data at the border and give it a time limit, since a boundary does not help against something that never answers. The cost is a fallback that somebody has to design. For really foreign code I would think about an iframe, because a boundary does not protect global state or styles.'],
      ['Should a failed request always end in the boundary?', 'No. If it is the first load and there is nothing to show, the boundary is right. If old data is already on the page and a refresh fails, I keep the old data and show a small note. Replacing something useful with an error message is a loss. TanStack Query, for example, lets me decide this for each query.'],
      ['How do you test it without filling the console with errors?', 'I render a component that throws, check the fallback and the neighbours, and then click Try again. React writes caught errors to the console, so I replace `console.error` for this one test and check that it was called. I would not switch it off for all tests, because real problems would be hidden. A single end-to-end test with a blocked request completes the picture.']
    ],
    quiz: [
      ['A page has one boundary around a list of 50 orders. One order has broken data. What does the user see?', 'The fallback instead of all 50. If a single order can be left out without harm, put a boundary around each row, or better, check the data when it arrives.'],
      ['An effect contains `fetch(url).then(r => r.json()).then(setData)`, and the network is down. Does the boundary show its fallback?', 'No. The promise is rejected later, when React is no longer involved. Catch the error and store it, or read the promise with `use`.'],
      ['`<Suspense fallback={<Skeleton />}><Chart /></Suspense>` without any boundary, and the file of the lazy `Chart` cannot be loaded. What happens?', 'The skeleton is shown first. Then the import fails, the error passes Suspense, and since nobody catches it, the whole page disappears.'],
      ['The fallback of a card calls `error.message.toUpperCase()`, and something threw a plain string. What happens?', '`message` is undefined, so the fallback throws. A boundary does not catch its own errors. The next one further out takes over.'],
      ['The boundary has `key={id}`. A user has opened a filter in the card and goes from greenhouse 3 to 4, without any error. What is lost?', 'The open filter. A new key builds everything below it again. With `resetKeys` this happens only after an error.'],
      ['Where do you put the boundary on a page with order lines, discount, total and a Pay button?', 'Around all of it. If the discount disappears and the total stays, the page is no longer true. These parts must fail together.'],
      ['The number of white pages falls to zero, and sales of the "similar plants" card fall as well. What do you check?', 'The reports of the caught errors for this card. The boundary may have been hiding a card that is broken for many users.']
    ],
    takeaways: [
      'An error while rendering that nobody catches removes the whole React root.',
      'An error boundary limits the loss to the part below it, so its position decides what survives.',
      'Boundaries do not see errors in event handlers, timers, loose promises, the server or themselves.',
      'Suspense is for "not ready", the boundary is for "failed", and the boundary goes outside.',
      'A retry must remove the stored failure before it resets the boundary.',
      'Use `resetKeys` so that the message disappears when the user moves to another item.',
      'Parts that only make sense together must fail together.',
      'Report every caught error with the name of the part, because a boundary makes failures quiet.'
    ],
    related: ['react-lazy-code-splitting', 'use-hook-suspense', 'async-errors-boundaries', 'mfe-fault-isolation-degradation', 'frontend-error-monitoring'],
    staff: [
      'Before you isolate a part, ask whether the page is still true without it. Prices and totals fail together.',
      'Report from the root with `onCaughtError` and `onUncaughtError`, and add the name of the card so that the owner is alerted.',
      'Trigger each boundary on purpose in a test, and design its fallback like any other page.',
      'Remember that an error on the server inside Suspense is tried again in the browser before the boundary shows anything.'
    ],
    sources: [
      ['React Docs: Catching rendering errors with an Error Boundary', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary'],
      ['React Docs: Suspense', 'https://react.dev/reference/react/Suspense'],
      ['React Docs: createRoot, error options', 'https://react.dev/reference/react-dom/client/createRoot'],
      ['react-error-boundary', 'https://github.com/bvaughn/react-error-boundary'],
      ['Next.js Docs: error.js', 'https://nextjs.org/docs/app/api-reference/file-conventions/error']
    ],
    portal: {
      good: [
        'Boundary outside, Suspense inside: waiting shows the skeleton, and a failure shows a message with a retry in this one card.',
        'It misses handlers, timers, the server and itself. Reset with `resetKeys`, and remove the stored failure before you retry.'
      ],
      code: { lang: 'jsx', tags: ['react', 'errors', 'suspense'], src: "<ErrorBoundary name=\"Forecast\" resetKey={id} onReset={() => cache.delete(id)}>\n  <Suspense fallback={<Skeleton />}><Forecast id={id} /></Suspense>\n</ErrorBoundary>" }
    }
  });
})();
