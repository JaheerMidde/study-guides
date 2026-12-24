(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: provider, a component in between, and three readers. c gives the fill of each.
  const fr = (value, c, note, k = 'd-dim') => `${B(20, 14, 300, 54, c[0], ['GuideProvider', 'd-bold'], [value, 'd-mono d-small'])}${L('M170 68 V88')}${B(70, 88, 200, 40, c[1], 'TourPage')}${L('M170 128 V146 M80 164 V146 H380 V164 M230 146 V164')}${B(10, 164, 140, 50, c[2], 'Title', ['language', S])}${B(160, 164, 140, 50, c[3], 'Text', ['textSize', S])}${B(310, 164, 140, 50, c[4], 'Progress', ['position', S])}${T(480, 48, note, k)}`;

  registerGuide('react-context-rerenders', {
    schema: 2,
    id: 'react-context-rerenders', track: 'react', order: 9, level: 'Easy',
    title: 'React Context: what it is for, and why every consumer re-renders',
    concepts: ['react', 'context', 'state', 'performance'],
    verified: '2026-12-24',
    goal: 'A museum has an audio guide app. While a recording plays, the phone gets warm and scrolling stutters. The Profiler shows that the title, the text and the menu all render four times a second, although only the progress bar moves. They share one context. By the end of this guide you will know what context is good at, how React decides who has to render, why `memo` does not help, and three ways to stop the storm.',
    question: ['React Context: what it is for, and why every consumer re-renders.'],
    ask: [
      'What is React Context designed for, and what is it **not** designed for?',
      'Why does **every** component calling `useContext(AppContext)` re-render even when the field it reads didn\'t change?',
      'Does wrapping a Context consumer in `React.memo` stop it from re-rendering?',
      'Give 3 practical ways to fix Context re-render storms.'
    ],
    plain: 'Context lets a component read a value from far above without passing it through every level. What does React do when that value changes, and why does it bother components that did not need the change?',
    expects: [
      'That you describe context as a way to **deliver** a value, not as a place that manages state.',
      'That you know a consumer listens to the **whole value**, not to the field it uses.',
      'That you say clearly that `memo` **does not block** a context change.',
      'That you can offer several repairs: a **stable value**, **split contexts**, and a **store with selectors**.',
      'That you mention the cheaper options first: **props** and passing `children`.'
    ],
    words: [
      ['Context', 'A way to make a value available to every component below a certain point, without passing props.'],
      ['Provider', 'The component that supplies the value, such as `<LanguageContext value="fr">`.'],
      ['Consumer', 'A component that reads the value with `useContext`.'],
      ['Prop drilling', 'Passing a prop through several components that do not use it themselves.'],
      ['Default value', 'The argument of `createContext`. A consumer gets it only if there is no provider above it.'],
      ['`Object.is`', 'The comparison React uses for the old and the new context value. For objects it asks whether both are the very same one.'],
      ['Destructuring', 'Taking fields out of an object, as in `const { language } = useContext(GuideContext)`.'],
      ['Stable value', 'A value that is the very same object from one render to the next.'],
      ['Splitting', 'Using several small contexts instead of one large one.'],
      ['Reducer and dispatch', '`useReducer` keeps state and gives you `dispatch`, a function for sending changes. `dispatch` is always the same function.'],
      ['Store', 'State kept outside React, for example with Zustand or Redux.'],
      ['Selector', 'A function that picks a part of a store. The component renders only when that part changes.'],
      ['Subscribe', 'To register for news about changes.'],
      ['`use`', 'A React 19 function that can read a context, also inside an `if`.']
    ],
    prereqs: [['props-vs-state', 'passing values down'], ['what-causes-rerender', 'the four causes of a render'], ['memo-usememo-usecallback', 'keeping an object stable']],
    analogy: {
      title: 'the notice in the hallway',
      paras: [
        'A block of flats has one printed notice in the hallway: the rubbish days, the door code, and the current temperature of the boiler. Everybody who depends on the notice has agreed to read it again whenever it is **replaced**. The caretaker cannot tell people "only line three is new". A new sheet is a new sheet.',
        'As long as the notice changes twice a year, this is a wonderful system. Nobody has to knock on forty doors. Then somebody adds the boiler temperature, which changes every minute. Now forty people walk downstairs every minute to find the same door code. The notice is not at fault. The temperature should not be on it. It needs a display of its own that only the heating engineer looks at.'
      ]
    },
    figures: [
      {
        id: 'drill', viewBox: '0 0 720 300', title: 'What context saves you',
        desc: 'Two halves. On the left the language is passed as a prop from App through TourPage and Room to Title. TourPage and Room are yellow, because they only pass it on. On the right a provider at the top supplies the language, and a green line goes straight to Title. TourPage and Room are grey and know nothing about it.',
        caption: 'Context removes the **passing on**. The components in between no longer have to know the value.',
        svg: `${T(175, 24, 'props', 'd-title d-mid')}${T(545, 24, 'context', 'd-title d-mid')}${L('M360 12 V288')}
          ${['App', 'TourPage', 'Room', 'Title'].map((n, i) => B(85, 40 + i * 66, 180, 42, i === 0 || i === 3 ? 'f-green' : 'f-yellow', n) + (i < 3 ? A(`M175 ${82 + i * 66} V${100 + i * 66}`) : '')).join('')}${T(278, 132, 'only', S)}${T(278, 148, 'passes', S)}${T(278, 198, 'only', S)}${T(278, 214, 'passes', S)}
          ${['LanguageContext', 'TourPage', 'Room', 'Title'].map((n, i) => B(425, 40 + i * 66, 180, 42, i === 0 || i === 3 ? 'f-green' : 'f-grey', n) + (i < 3 ? L(`M515 ${82 + i * 66} V${106 + i * 66}`) : '')).join('')}${A('M605 61 H650 V259 H611', '-good')}${T(658, 164, '"fr"', 'd-mono d-good')}`
      },
      {
        id: 'whole', viewBox: '0 0 720 270', title: 'A consumer listens to the whole value',
        desc: 'On the left is one context value with three fields: language, textSize and position. Position has changed from 41 to 42. Three arrows lead to three consumers on the right. Title reads only language, Text reads only textSize, and Progress reads position. All three render. The first two are red, because the render was not needed, and Progress is green.',
        caption: 'Reading only `language` does not mean **listening** only to `language`. React compares the object, not the field you picked.',
        svg: `${B(16, 50, 240, 170, 'f-blue')}${T(136, 78, 'one value', 'd-bold d-mid')}${T(40, 116, 'language: "fr"', M)}${T(40, 148, 'textSize: 18', M)}${T(40, 180, 'position: 41 → 42', 'd-mono d-warn')}${T(136, 208, 'a new object', S + ' d-mid')}
          ${[['Title', 'reads language', 'rendered for nothing', 'f-red', '-bad'], ['Text', 'reads textSize', 'rendered for nothing', 'f-red', '-bad'], ['Progress', 'reads position', 'needed it', 'f-green', '-good']].map(([a, b, c, k, w], i) => `${A(`M256 ${105 + i * 30} L394 ${55 + i * 80}`, w)}${B(400, 22 + i * 80, 160, 66, k, [a, 'd-bold'], [b, S])}${T(574, 60 + i * 80, c, (w === '-bad' ? 'd-bad' : 'd-good') + ' d-small')}`).join('')}`
      },
      {
        id: 'stable', viewBox: '0 0 720 270', title: 'A new object, although nothing changed',
        desc: 'Two rows. In the top row the provider writes its value inline. The parent renders, a new object is made, Object.is says false, and all consumers render, shown in red. In the bottom row the object is kept with useMemo. The parent renders, the object is the same, Object.is says true, and the consumers are skipped, shown in green.',
        caption: '`useMemo` helps when the **parent** renders for another reason. It cannot help when a field really changes.',
        svg: `${T(12, 26, 'value={{ language, setLanguage }}', M)}${B(12, 40, 150, 62, 'f-orange', 'parent renders')}${A('M162 71 H192')}${B(198, 40, 150, 62, 'f-yellow', 'a new object')}${A('M348 71 H378', '-bad')}${B(384, 40, 130, 62, 'f-grey', ['Object.is', M], ['false', 'd-mono d-bad'])}${A('M514 71 H544', '-bad')}${B(550, 40, 158, 62, 'f-red', ['all render', 'd-bold'])}
          ${L('M12 128 H708')}
          ${T(12, 160, 'value={useMemo(…, [language])}', M)}${B(12, 174, 150, 62, 'f-orange', 'parent renders')}${A('M162 205 H192')}${B(198, 174, 150, 62, 'f-green', 'the same object')}${A('M348 205 H378', '-good')}${B(384, 174, 130, 62, 'f-grey', ['Object.is', M], ['true', 'd-mono d-good'])}${A('M514 205 H544', '-good')}${B(550, 174, 158, 62, 'f-green', ['all skipped', 'd-bold'])}`
      },
      {
        id: 'split', viewBox: '0 0 720 260', title: 'Two contexts, two groups of listeners',
        desc: 'On the left are two providers. SettingsContext holds language and textSize and rarely changes. PositionContext holds position and changes four times a second. Title and Text are connected to SettingsContext and are grey, because they are quiet. Only Progress is connected to PositionContext and is orange, because it renders.',
        caption: 'Split by **how often things change**. The busy value then only reaches the component that wants it.',
        svg: `${B(16, 34, 270, 74, 'f-blue', ['SettingsContext', 'd-bold'], ['language, textSize', M], ['changes once a visit', S])}${B(16, 162, 270, 74, 'f-orange', ['PositionContext', 'd-bold'], ['position', M], ['changes 4 times a second', S])}
          ${A('M286 60 L444 46')}${A('M286 82 L444 118')}${A('M286 199 H444')}
          ${B(450, 18, 220, 56, 'f-grey', ['Title', 'd-bold'], ['quiet', S])}${B(450, 92, 220, 56, 'f-grey', ['Text', 'd-bold'], ['quiet', S])}${B(450, 171, 220, 56, 'f-orange', ['Progress', 'd-bold'], ['renders 4 times a second', S])}`
      },
      {
        id: 'choose', viewBox: '0 0 720 330', title: 'Which way should this value travel?',
        desc: 'Four rows with a situation on the left and a tool on the right. A value needed one or two levels down travels as a prop. Many levels that only pass it on can be avoided with children. A value that many components need and that changes rarely fits context. A value that changes often and is read in parts fits a store with selectors.',
        caption: 'Context is the **third** choice, not the first. Its place is values that many read and few change.',
        svg: `${[['one or two levels down', '', 'a prop', 'easy to follow', 'f-green'], ['layers that only pass it on', '', 'children', 'fewer layers need it', 'f-green'], ['many readers, rare changes', 'theme, language, user', 'context', 'with a stable value', 'f-blue'], ['frequent changes, small parts', 'position, drag, live data', 'a store with selectors', 'each reads its own part', 'f-orange']].map(([a, b, c, d, k], i) => `${b ? B(16, 12 + i * 79, 290, 64, 'f-grey', a, [b, S]) : B(16, 12 + i * 79, 290, 64, 'f-grey', a)}${A(`M306 ${44 + i * 79} H424`)}${B(430, 12 + i * 79, 274, 64, k, [c, 'd-bold'], [d, S])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'tick', viewBox: '0 0 720 230', title: 'A quarter of a second in the audio guide',
      desc: 'Seven frames. The recording moves from 41 to 42, the provider renders and makes a new value, React compares it, skips TourPage, and marks all three consumers. Title and Text render without a change, and only the progress bar is updated. In the last frame the position has its own context, and only Progress renders.',
      svg: `<g class="step-frame" data-caption="Step 1: the recording is at 41. One provider holds the language, the text size and the position. Three components read from it, and TourPage in between reads nothing.">${fr('{ fr, 18, 41 }', ['f-blue', 'f-grey', 'f-grey', 'f-grey', 'f-grey'], 'nothing is running')}</g>
        <g class="step-frame" data-caption="Step 2: the player reports a new position. The provider calls its setter, renders, and creates a new value object with position 42.">${fr('{ fr, 18, 42 }', ['f-orange', 'f-grey', 'f-grey', 'f-grey', 'f-grey'], '1 render', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: React compares the old value with the new one using Object.is. They are two different objects. It does not look at the fields, so it cannot know that only the position differs.">${fr('Object.is: false', ['f-red', 'f-grey', 'f-grey', 'f-grey', 'f-grey'], 'the value is new', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: TourPage was passed to the provider as children, so it is the same element as before, and React skips it. But React also searches below it for components that read this context.">${fr('{ fr, 18, 42 }', ['f-orange', 'f-green', 'f-grey', 'f-grey', 'f-grey'], 'TourPage is skipped', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: it finds three readers and renders all of them. memo around Title or Text would not prevent this, because the change comes from the context and not from the parent.">${fr('{ fr, 18, 42 }', ['f-orange', 'f-green', 'f-red', 'f-red', 'f-orange'], '4 renders', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: Title and Text return exactly what they returned before. Only the progress bar changes on the page. All this happens four times a second for as long as the recording plays.">${fr('{ fr, 18, 42 }', ['f-grey', 'f-grey', 'f-grey', 'f-grey', 'f-green'], '4 renders, 1 change', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the same moment after the position has moved to its own context. Title and Text read only the settings, which did not change. The provider of the position and Progress are the only ones that render.">${fr('settings: unchanged', ['f-grey', 'f-grey', 'f-grey', 'f-grey', 'f-orange'], '2 renders, 1 change', 'd-good')}</g>`
    }],
    bigPicture: [
      'Props are the normal way to hand a value down, and they are easy to follow. They become a burden when a value has to pass through many components that do not care about it. Context builds a direct line from a provider to anyone below who asks.',
      { figure: 'drill' },
      'Context itself does not store or change anything. The value usually comes from `useState` in the component that renders the provider. So context answers only one question: how does the value get **there**? Who owns it, and who may change it, you still decide in the usual way.'
    ],
    stepsIntro: ['The example is the audio guide of `museum.example`. It has a language, a text size, and the position in the current recording. At first all three are in one `GuideContext`.'],
    steps: [
      {
        title: 'three parts: create, provide, read',
        body: [
          '`const LanguageContext = createContext(null)` creates the line. `<LanguageContext value={language}>` puts a value on it for everything inside. `useContext(LanguageContext)` reads the value from the **nearest** provider above.',
          'Nearest is important. You can place a second provider deeper in the tree, and the components inside it see the inner value. A page can be French, with one quotation inside it in Latin.',
          'If there is no provider above, the reader gets the default value from `createContext`. That is the only case. A provider whose value is `undefined` really delivers `undefined`.'
        ]
      },
      {
        title: 'when the value changes, every reader renders',
        body: [
          'React compares the old and the new value of a provider with `Object.is`. If they differ, it renders every component below that reads this context.',
          { figure: 'whole' },
          'Why not only those whose field has changed? Because React does not know which field you use. `const { language } = useContext(GuideContext)` looks precise, but it does two things one after the other. First the hook connects the component to the **whole** value. Then ordinary JavaScript takes one field out of it. React sees only the first part.',
          'There is no selector for context. You cannot tell `useContext` to look only at the language.'
        ]
      },
      {
        title: 'follow one tick of the recording',
        body: [
          'With this rule we can explain the warm phone. The player reports its position four times a second.',
          { stepper: 'tick' },
          'Notice that `TourPage` was skipped, although it sits between the provider and the readers. The provider receives it as `children`, and those elements have not changed. So context does not render "everything below". It renders **all readers**, and then whatever is below each of them.'
        ]
      },
      {
        title: 'memo does not stop a context change',
        body: [
          'The obvious idea is to wrap `Title` in `memo`. Its props never change, so it should be skipped. It is not.',
          '`memo` answers one question: "My parent has rendered, do I have to render too?" A context change does not come through the parent. It reaches the reader directly, and `memo` is not asked.',
          'There is one useful pattern with `memo`, though. Split the component in two. A small outer component reads the context and passes `language` as a prop to a `memo` component that does the expensive work. The outer one still renders on each tick, which costs almost nothing, and the inner one is skipped.'
        ]
      },
      {
        title: 'repair one: do not create a new value without a reason',
        body: [
          'There is a second cause of needless renders, and it does not even need a busy field. Look at `<GuideContext value={{ language, setLanguage }}>`. The braces create a new object each time the component around it renders. If that component renders because of a menu being opened, all readers render too.',
          { figure: 'stable' },
          'The repair is `useMemo(() => ({ language, setLanguage }), [language])`. If the value is a single string or number, you do not need it, because those are compared by value.',
          'Two more habits help. Give the provider its own component that accepts `children`, so that its state does not affect the page. And keep unrelated state, such as "is the menu open", out of it.'
        ]
      },
      {
        title: 'repair two: split what changes at different speeds',
        body: [
          '`useMemo` does not help with the position, since it really is different on each tick. Here the value itself is badly cut. Settings change once per visit, and the position changes all the time.',
          { figure: 'split' },
          'With two contexts, `Title` reads only the settings, and the position no longer reaches it. A second useful cut is between **values** and **functions**. A "Next" button needs `play()` but not the position. If the functions are in a context of their own and never change, the button never renders because of the context.'
        ]
      },
      {
        title: 'repair three: use a store when many parts change often',
        body: [
          'Imagine the guide grows: volume, speed, subtitles, downloads, and all of them change while playing. You could make eight contexts, but nested providers become hard to read. This is the point where context is the wrong tool.',
          'A store such as Zustand or Redux lives outside React and lets each component subscribe with a selector: `usePlayer(s => s.volume)`. The component renders only when the volume changes.',
          { figure: 'choose' },
          { table: { title: 'Four ways out of a render storm', head: ['Repair', 'Helps when', 'Costs'], rows: [['Stable value with `useMemo`', 'The provider\'s parent renders for other reasons', 'One line and a dependency list'], ['Split contexts', 'Fields change at different speeds', 'More providers'], ['Read outside, `memo` inside', 'One expensive reader', 'An extra component'], ['A store with selectors', 'Many parts change often', 'A dependency and new habits']], note: 'Measure first. A context that changes twice a day needs none of these.' } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When a context seems to be slow' },
      { ordered: ['Record the action in the Profiler and look for components that rendered because a context changed.', 'Ask how often the value changes, and whether that is necessary.', 'Is the value created inline? Make it stable.', 'Does one field change more often than the others? Move it to its own context, or to local state if only one place needs it.', 'Is one reader expensive? Read the context in a small wrapper, and pass the field to a `memo` component.', 'Still too much? Then this is a case for a store with selectors.'] },
      { callout: { kind: 'version', paras: ['Since React 19 you can write `<GuideContext value={…}>`. Before that it was `<GuideContext.Provider value={…}>`, which still works. React 19 also has `use(GuideContext)`, which you may call inside an `if` or a loop, unlike `useContext`.'] } }
    ],
    staffIntro: 'A staff-level answer adds four points: a context is an interface that should fail loudly, global state needs owners, server data belongs elsewhere, and server rendering changes the risks.',
    staffPoints: [
      { title: 'Export a hook, not the context', body: [
        'If every file calls `useContext(GuideContext)`, each one has to handle the case that no provider exists. Export `useGuideSettings()` instead. It reads the context and throws a clear error if the value is `null`.',
        { callout: { kind: 'staff', paras: ['The hook is also a seam. You can split the context or replace it with a store later, and the components that call the hook do not change. That makes an early decision for context cheap to correct.'] } }
      ] },
      { title: 'Watch for the context that knows everything', body: [
        'An `AppContext` starts with the user and the theme. A year later it holds the basket, three dialogs and the filters of one page. Every change renders half of the app, and nobody dares to take anything out.',
        'Agree on a rule: one context per topic, with a team that owns it, placed as low in the tree as possible. State that only one page needs has no business at the top of the app.'
      ] },
      { title: 'Do not put server data into context', body: [
        'Orders or exhibits from an API need loading states, refreshing, and protection against late answers. A context gives you none of these. It only hands around the copy that someone fetched, and that copy grows old.',
        'Use a query library or the framework for such data. Internally these libraries use context as well, but only to pass down one stable object, the client. Components then subscribe to exactly the query they need. That is context in its best role: delivering something that hardly ever changes.'
      ] },
      { title: 'Know what happens on the server', body: [
        'In frameworks with server components, a provider has to be a client component, because it uses state. It can still receive server components as `children`, so keep the provider small and pass the page through it.',
        'A store that is a global variable is risky on a server, because several users share one process. One user could see the data of another. Create the store once per request, and use a context to hand it down.',
        { callout: { kind: 'staff', paras: ['This combination is common and sound: a store for the changing data, and a context that delivers the store. The context value never changes, so it causes no renders at all.'] } }
      ] }
    ],
    walks: [
      { label: 'SettingsContext.jsx: a small, stable context', lang: 'jsx',
        code: `// SettingsContext.jsx: create, provide, and read through a hook
import { createContext, useContext, useMemo, useState } from 'react';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [language, setLanguage] = useState('en');
  const [textSize, setTextSize] = useState(18);

  const value = useMemo(
    () => ({ language, setLanguage, textSize, setTextSize }),
    [language, textSize]
  );
  return <SettingsContext value={value}>{children}</SettingsContext>;
}

export function useSettings() {
  const value = useContext(SettingsContext);
  if (value === null) throw new Error('useSettings needs a SettingsProvider above it');
  return value;
}`,
        notes: [
          'The provider has its own component. It accepts `children`, so a change of language renders the provider and the readers, but not the page in between.',
          '`useMemo` keeps the object the same until one of the two values changes. The setters are always the same, so they are not needed in the list.',
          'The default is `null` on purpose. A forgotten provider leads to a clear message, and not to a page in the wrong language.',
          'In React 18, write `<SettingsContext.Provider value={value}>`.'
        ] },
      { label: 'PositionContext.jsx: the busy value gets its own line', lang: 'jsx',
        code: `// PositionContext.jsx: before, everything was in one value
<GuideContext value={{ language, textSize, position }}>

// PositionContext.jsx: after, two speeds and two contexts
const PositionContext = createContext(0);

export function PlayerProvider({ audio, children }) {
  const [position, setPosition] = useState(0);
  useEffect(() => {
    const update = () => setPosition(audio.currentTime);
    audio.addEventListener('timeupdate', update);
    return () => audio.removeEventListener('timeupdate', update);
  }, [audio]);
  return <PositionContext value={position}>{children}</PositionContext>;
}

function Progress({ length }) {
  const position = useContext(PositionContext);
  return <progress value={position} max={length} />;
}`,
        notes: [
          'The browser fires `timeupdate` several times a second while the recording plays. Each event sets the state and renders the provider.',
          'The value is a plain number, so it needs no `useMemo`. The same number twice counts as no change.',
          'Only `Progress` reads this context. If it is the only reader for good, you can go one step further, move the state into `Progress`, and delete the context.'
        ] },
      { label: 'RoomMap.jsx: a thin reader around an expensive component', lang: 'jsx',
        code: `// RoomMap.jsx: the map is slow and needs one field
const RoomMapView = memo(function RoomMapView({ language }) {
  return <svg>{/* 800 shapes with labels in this language */}</svg>;
});

export function RoomMap() {
  const { language } = useContext(GuideContext);
  return <RoomMapView language={language} />;
}`,
        notes: [
          '`RoomMap` renders on each context change. It does nothing but take out one field, so that is not a problem.',
          '`RoomMapView` receives a string. `memo` compares "fr" with "fr", and the 800 shapes are skipped.',
          'This helps when you cannot change the context, for example because it belongs to another team. If you own the context, splitting it is cleaner.'
        ] },
      { label: 'player-store.js: subscribing to a part', lang: 'jsx',
        code: `// player-store.js: Zustand, where each component picks its part
import { create } from 'zustand';

export const usePlayer = create(set => ({
  position: 0,
  volume: 80,
  setPosition: position => set({ position }),
  setVolume: volume => set({ volume })
}));

// Volume.jsx: renders when the volume changes, never for the position
function Volume() {
  const volume = usePlayer(state => state.volume);
  const setVolume = usePlayer(state => state.setVolume);
  return <input type="range" value={volume} aria-label="Volume"
    onChange={e => setVolume(Number(e.target.value))} />;
}`,
        notes: [
          'The function `state => state.volume` is the selector. The store runs it after each change and compares the result with the last one.',
          'A position update changes the store four times a second. For `Volume` the selected value stays 80, so it does not render.',
          'Select single values. A selector that returns a new object, such as `s => ({ volume: s.volume })`, always looks changed.'
        ] }
    ],
    demos: [
      {
        title: 'The audio guide, measured',
        intro: 'Choose how the three values are delivered, and then let something happen. The counters show how often each component has rendered.',
        markup: `<div class="demo-controls"><label>Delivery <select class="cx-mode"><option value="one">one context, inline object</option><option value="memo">one context, value in useMemo</option><option value="split">settings and position split</option><option value="store">a store with selectors</option></select></label></div>
          <div class="demo-controls"><button type="button" class="cx-tick">Play for 1 second (4 ticks)</button><button type="button" class="cx-lang">Change language</button><button type="button" class="cx-menu">Parent renders for another reason</button><button type="button" class="cx-reset">Reset</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Component</th><th scope="col">Shows</th><th scope="col">Renders</th><th scope="col">Not needed</th></tr></thead><tbody class="cx-rows"></tbody></table></div><p class="demo-readout cx-read" aria-live="polite"></p>`,
        css: '.cx-rows tr.is-waste td{color:var(--bad)}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = { Title: 'language', Text: 'textSize', Progress: 'position' };
          let state, counts, wasted, value;
          const settingsOf = s => ({ language: s.language, textSize: s.textSize });
          // Builds what each mode would hand to its readers, reusing objects where that mode would.
          function deliver(old, s, changed) {
            const mode = $('.cx-mode').value;
            if (mode === 'one') { const v = Object.assign({}, s); return { Title: v, Text: v, Progress: v }; }
            if (mode === 'memo') { const v = old && !changed ? old.Title : Object.assign({}, s); return { Title: v, Text: v, Progress: v }; }
            if (mode === 'split') { const v = old && (!changed || changed === 'position') ? old.Title : settingsOf(s); return { Title: v, Text: v, Progress: s.position }; }
            return { Title: s.language, Text: s.textSize, Progress: s.position };
          }
          function update(changed) {
            const next = deliver(value, state, changed); let done = 0, waste = 0;
            Object.keys(names).forEach(n => { if (!Object.is(value[n], next[n])) { counts[n]++; done++; if (names[n] !== changed) { wasted[n]++; waste++; } } });
            value = next; return [done, waste];
          }
          function draw(note) {
            G.put($('.cx-rows'), Object.keys(names).map(n => G.el('tr', { class: wasted[n] ? 'is-waste' : null }, G.el('th', { scope: 'row' }, n), G.el('td', {}, state[names[n]]), G.el('td', {}, counts[n]), G.el('td', {}, wasted[n]))));
            G.put($('.cx-read'), note);
          }
          const say = (done, waste) => done + (done === 1 ? ' reader rendered, ' : ' reader renders, ') + (waste ? waste + ' of them for nothing.' : 'all of them needed.');
          function reset() { state = { language: 'French', textSize: 18, position: 41 }; counts = { Title: 1, Text: 1, Progress: 1 }; wasted = { Title: 0, Text: 0, Progress: 0 }; value = deliver(null, state, 'all'); draw('Each component has rendered once. Press Play.'); }
          $('.cx-tick').addEventListener('click', () => { let d = 0, w = 0; for (let i = 0; i < 4; i++) { state.position++; const r = update('position'); d += r[0]; w += r[1]; } draw(say(d, w)); });
          $('.cx-lang').addEventListener('click', () => { state.language = state.language === 'French' ? 'German' : 'French'; draw(say(...update('language'))); });
          $('.cx-menu').addEventListener('click', () => { const [d, w] = update(null); draw(d ? say(d, w) + ' No value changed, only the object is new.' : 'No reader rendered. The delivered values are the same.'); });
          $('.cx-reset').addEventListener('click', reset); $('.cx-mode').addEventListener('change', reset);
          reset();
        },
        read: 'With the split, a change of language still renders Text, because both settings share one object. That is once per visit, and not worth another context.'
      },
      {
        title: 'Which value does the reader get?',
        intro: 'The context was made with createContext("English"). Place providers above the reader and see which value arrives.',
        markup: `<div class="demo-controls"><label>Outer provider <select class="cp-outer"><option value="none">not there</option><option value="French">value="French"</option><option value="undefined">value={undefined}</option></select></label><label>Inner provider <select class="cp-inner"><option value="none">not there</option><option value="Latin">value="Latin"</option></select></label></div>
          <div class="demo-stage"><ul class="cp-tree"></ul><p>useContext returns <strong class="cp-value"></strong></p></div><p class="demo-readout cp-read" aria-live="polite"></p>`,
        css: '.cp-tree{list-style:none;margin:0;padding:0}.cp-tree li{border-left:4px solid var(--line);padding:4px 10px;margin:4px 0}.cp-tree li.is-hit{border-left-color:#4ade80}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const outer = $('.cp-outer').value, inner = $('.cp-inner').value, from = inner !== 'none' ? 'inner' : outer !== 'none' ? 'outer' : 'default';
            const rows = [['createContext("English")', 'default']];
            if (outer !== 'none') rows.push(['outer provider: ' + outer, 'outer']);
            if (inner !== 'none') rows.push(['inner provider: ' + inner, 'inner']);
            rows.push(['the reader', '']);
            G.put($('.cp-tree'), rows.map(([t, id], i) => { const li = G.el('li', { class: id === from ? 'is-hit' : null }, t); li.style.marginLeft = i * 18 + 'px'; return li; }));
            const value = from === 'inner' ? inner : from === 'outer' ? outer : 'English';
            G.put($('.cp-value'), value === 'undefined' ? 'undefined' : '"' + value + '"');
            G.put($('.cp-read'), from === 'default' ? 'There is no provider above, so the default is used.' : from === 'inner' ? 'The nearest provider wins.' : value === 'undefined' ? 'A provider exists, so its value counts, even if it is undefined. The default is not used.' : 'The provider supplies the value.');
          }
          ['.cp-outer', '.cp-inner'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'The case with undefined surprises many people. It often comes from a value that has not been loaded yet.'
      }
    ],
    mistakes: [
      { wrong: 'Context is React\'s built-in replacement for Redux.', right: 'It delivers a value and has no selectors. State still lives in `useState` or `useReducer`, and busy state with many readers is better off in a store.' },
      { wrong: '`const { language } = useContext(GuideContext)` listens only to `language`.', right: 'The component is connected to the whole value. Taking out a field happens afterwards and does not limit anything.' },
      { wrong: 'I wrapped the reader in `memo`, so the context cannot reach it.', right: '`memo` compares props when the parent renders. A context change goes straight to the reader.' },
      { wrong: 'The default value is used when the provider\'s value is `undefined`.', right: 'It is used only if there is no provider above. A provider with `undefined` delivers `undefined`.' },
      { wrong: 'Everything below a provider renders when its value changes.', right: 'Only the readers do, and what is below them. Components in between are skipped if the provider receives them as `children`.' },
      { wrong: '`useMemo` around the value solves every context problem.', right: 'It prevents a new object when nothing has changed. If a field changes four times a second, the value has to be split.' },
      { wrong: 'I split the context, so the stutter must be gone.', right: 'Record the same action again and look for the readers that should be quiet. Then test on a slow phone, because that is where the problem was noticed.' }
    ],
    say: [
      'Context delivers a value to many components without passing it through every level. It fits things that many parts read and that rarely change, such as the theme, the language or the signed-in user. It does not manage state, and it has no selectors.',
      'When the value of a provider changes, compared with Object.is, React renders every component that reads that context. It does not know which field I use. So if the position of a recording is in the same object as the language, the title renders on each tick.',
      'Wrapping the reader in `memo` does not help, because `memo` only guards against the parent. What helps is to keep the value stable with useMemo, to split contexts by how often they change, or to read the context in a thin wrapper and pass one field to a memo component.',
      'If many parts change often, I use a store with selectors, such as Zustand or Redux Toolkit. And before any of this, I ask whether a prop or passing children would be enough. I hide the context behind a hook that throws when the provider is missing, so I can change my mind later.'
    ],
    follow: [
      ['Why put state and dispatch into two contexts?', '`dispatch` from `useReducer` never changes, so a context that holds only `dispatch` never causes a render. Buttons that send an action but show no state read that one and stay quiet. The cost is a second provider and a second hook. For a small form with few readers I would not bother.'],
      ['When would you choose context over Zustand?', 'When the value changes rarely, or when different parts of the page need different values, because the nearest provider wins. Context also needs no dependency and works well for passing in things for tests. For frequently changing state with many readers I prefer the store. The two combine well, with the context delivering the store.'],
      ['How do you test a component that reads a context?', 'I render it inside the real provider with a known starting value, through a small helper that all tests share. That checks the component as users meet it. Replacing the hook with a fake is quicker to write, but it can hide a mistake in the provider. For the "provider is missing" case I test once that the hook throws.'],
      ['Is it bad to have twenty providers at the top of the app?', 'It looks untidy, but it does not cost much while the values are stable. A long list is a hint, though, that some state lives too high. I move providers down to the routes that need them, which also means that their state is cleared when the user leaves. A helper that nests them improves only the appearance.'],
      ['Can a context selector be added by a library?', 'Yes, there are libraries that offer one. They usually keep the value in a ref and let readers subscribe, which is what a store does. I would rather use a well-known store directly, because the behaviour is documented and the team can look it up. In React itself, `useContext` has no selector.']
    ],
    quiz: [
      ['A provider has `value="dark"`. Its parent renders, and the value is again "dark". Do the readers render because of the context?', 'No. Strings are compared by value, so nothing has changed. With `value={{ theme: "dark" }}` they would.'],
      ['`ThemeProvider` renders `<App />` in its own body and holds the theme state. The theme changes. What renders?', 'Everything in `App`, because the parent creates a new `<App />` element. Accept `children` instead, and only the readers render.'],
      ['Ten buttons use `useContext(CartContext)` only to call `addItem`. The basket changes. How do you keep the buttons quiet?', 'Put the functions in their own context with a value that never changes, or use a store. Then a change of the basket does not reach the buttons.'],
      ['A component shows the wrong language, "English", on a French page, and there is no error. What do you suspect?', 'It is outside the provider and gets the default value. Use `null` as the default and a hook that throws, and the mistake shows itself.'],
      ['The value is `useMemo(() => ({ user, position }), [user, position])`. The position changes four times a second. What does `useMemo` achieve?', 'Nothing for the position, since a new object is made on each tick. It only helps when the provider renders for another reason. Split the two.'],
      ['Two providers of the same context are nested, "French" outside and "Latin" inside. A reader is between them. What does it get?', '"French". It takes the nearest provider **above** it, and the inner one is below.'],
      ['Which would you use for the position of an item that is being dragged: context, state or a store?', 'State in the component that handles the drag, if only it needs the position. It changes with each movement, so sending it through a context would render every reader many times a second.']
    ],
    takeaways: [
      'Context delivers a value to distant components, and the state behind it still needs an owner.',
      'When a provider\'s value changes, every component that reads the context renders.',
      'Taking one field out of the value does not limit what the component listens to.',
      '`memo` does not stop a context change, because it only compares props.',
      'Keep object values stable with `useMemo`, and let the provider accept `children`.',
      'Split contexts by how often their values change, and keep functions apart from values.',
      'Use a store with selectors when many parts change often.',
      'Export a hook that throws when the provider is missing.'
    ],
    related: ['split-state-dispatch-context', 'zustand-rerender-storm', 'memo-usememo-usecallback', 'what-causes-rerender', 'zustand-cross-user-ssr-leak'],
    staff: [
      'Export a hook and keep the context private, so that you can split it or swap in a store without touching readers.',
      'Give each context one topic, one owner and the lowest possible place in the tree.',
      'Leave server data to a query library, which uses context only to deliver one stable client.',
      'On a server, create stores per request and hand them down through context, so that users never share state.'
    ],
    sources: [
      ['React Docs: useContext', 'https://react.dev/reference/react/useContext'],
      ['React Docs: createContext', 'https://react.dev/reference/react/createContext'],
      ['React Docs: Passing Data Deeply with Context', 'https://react.dev/learn/passing-data-deeply-with-context']
    ],
    portal: {
      good: [
        'Context has no selectors: when the value differs by `Object.is`, every reader renders, even inside `memo`.',
        'Fix it with a stable value, contexts split by how often they change, or a store with selectors.'
      ],
      code: { lang: 'jsx', tags: ['react', 'context', 'performance'], src: "const value = useMemo(() => ({ language, setLanguage }), [language]);\nreturn <SettingsContext value={value}>{children}</SettingsContext>; // React 19" }
    }
  });
})();
