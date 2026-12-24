(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: search link, three tabs, the panel with a link. focus: 0 link, 1-3 tabs, 4 panel. on: the selected tab.
  const ring = (x, y, w, h) => `<rect class="f-none" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>`;
  const fr = (focus, on, key) => `${B(14, 44, 110, 40, 'f-grey', 'Search')}${['Departures', 'Arrivals', 'Facilities'].map((n, i) => B(160 + i * 136, 44, 126, 40, on === i + 1 ? 'f-blue' : 'f-grey', [n, on === i + 1 ? 'd-bold' : 'd-text'])).join('')}${[1, 2, 3].map(i => T(223 + (i - 1) * 136, 32, `tabIndex ${on === i ? 0 : -1}`, 'd-mono d-small d-mid ' + (on === i ? 'd-good' : 'd-dim'))).join('')}${B(160, 96, 398, 62, 'f-blue', [['12 trains leave in the next hour', '7 trains are expected', 'Lift, toilets, lockers'][on - 1], 'd-text'])}
    ${focus === 0 ? ring(8, 38, 122, 52) : focus < 4 ? ring(154 + (focus - 1) * 136, 38, 138, 52) : ring(154, 90, 410, 74)}${T(580, 68, 'key pressed', S)}${T(580, 92, key, 'd-mono d-bold d-warn')}${T(580, 122, 'dashed line:', S)}${T(580, 138, 'the focus', S)}`;

  registerGuide('tabs-compound-components', {
    schema: 2,
    id: 'tabs-compound-components', track: 'react', order: 17, level: 'Medium',
    title: 'Design a Tabs component with the compound components pattern',
    concepts: ['react', 'patterns', 'accessibility', 'context'],
    verified: '2026-12-24',
    goal: 'A station website has tabs for departures, arrivals and facilities. The first version took a list of objects. Then somebody wanted a badge in one tab, somebody else a divider, and a third team needed to set the open tab from the address. Now the component has nineteen props, and it still cannot be used with a keyboard. By the end of this guide you will be able to design tabs as a small family of components, share their state through context, let the parent take control when it wants to, connect tabs and panels for screen readers, and make the arrow keys work.',
    question: ['Design a Tabs component with the compound components pattern.'],
    ask: [
      'Why use the **compound components pattern** (`<Tabs.List>`, `<Tabs.Trigger>`, `<Tabs.Panel>`) instead of `<Tabs items={[...]} />`?',
      'How do the subcomponents share `activeTab` and `setActiveTab` cleanly, even when wrapped in extra layout `<div>`s?',
      'How do you support **both** controlled (`value` / `onValueChange`) and uncontrolled (`defaultValue`) modes?',
      'What ARIA roles, attributes, and keyboard shortcuts make Tabs truly accessible?'
    ],
    plain: 'Can you build tabs as a set of matching pieces that people can arrange as they like, so that the pieces still know about each other and everybody can use them, with or without a mouse?',
    expects: [
      'That you can say **who decides the layout**: with an array it is you, with pieces it is the user of the component.',
      'That the pieces talk through **context** and not through `cloneElement`.',
      'That you offer controlled and uncontrolled use with **one** source of truth at a time.',
      'That you know the roles **and** the keys, above all that `Tab` enters the list only once.',
      'That you ask whether a ready-made library would be the **better choice**.'
    ],
    words: [
      ['Compound components', 'Several components that only make sense together, like `<select>` and `<option>` in HTML.'],
      ['Trigger', 'The button that you press to open a tab.'],
      ['Panel', 'The area that belongs to one trigger. Only one panel is visible at a time.'],
      ['Configuration prop', 'A prop such as `items` that describes everything in one data structure.'],
      ['`cloneElement`', 'A React function that copies an element and adds props to it.'],
      ['Controlled', 'The parent holds the value and passes it in: `value` and `onValueChange`.'],
      ['Uncontrolled', 'The component holds the value itself. The parent gives only a starting value: `defaultValue`.'],
      ['ARIA', 'A set of HTML attributes that tell assistive technology what an element is and what state it is in.'],
      ['Role', 'The ARIA attribute that names the kind of element, such as `role="tab"`.'],
      ['Screen reader', 'A program that reads the page aloud or shows it in Braille.'],
      ['`tabIndex`', 'Decides whether the Tab key stops at an element. `0` means yes, `-1` means only a script can focus it.'],
      ['Roving `tabIndex`', 'In a group exactly one element has `0`, and the arrow keys move this `0` along.'],
      ['Automatic activation', 'Moving the focus to a tab with an arrow key opens it at once.'],
      ['`useId`', 'A React hook that returns an id which is unique on the page and the same on server and client.']
    ],
    prereqs: [['react-context-rerenders', 'sharing a value with components below'], ['controlled-vs-uncontrolled', 'who holds the value'], ['keyboard-navigation-focus', 'focus and the Tab key']],
    analogy: {
      title: 'the shelf system',
      paras: [
        'You can order a finished cupboard. In the shop you fill in a form: three drawers, two doors, white. As long as the form has a box for your wish, that is wonderful. But you want a lamp between the second and the third drawer, and there is no box for it. The shop adds one. Next week someone wants a mirror. After a year the form has nineteen boxes, and still nobody gets exactly what they need.',
        'A shelf system works differently. You get posts, boards and drawers. They fit together because all of them know the same **system of holes**, and you decide where to put what. Hang a lamp in between, and nothing breaks. Compound components are the shelf system, and the context is the system of holes. The price is that you have to put it together yourself, and that is right for a base component and too much for somebody who only wants a cupboard.'
      ]
    },
    figures: [
      {
        id: 'who', viewBox: '0 0 720 276', title: 'Who decides what goes where?',
        desc: 'Left: one Tabs component with an items array. New wishes, a badge, a divider and a text to the right, each become a new prop, shown as yellow boxes that lead into the component. Right: the pieces List, Trigger and Panel. The user writes a badge inside a trigger, a divider between two triggers, and a text after the list, without any change to the component.',
        caption: 'With an array, every wish is a change to **your** component. With pieces, it is a line in **theirs**.',
        svg: `${T(170, 24, 'items={[…]}', 'd-mono d-bold d-mid')}${T(545, 24, 'pieces', 'd-title d-mid')}${L('M350 10 V266')}
          ${['iconBadge', 'showDividerAfter', 'renderExtra'].map((n, i) => B(12, 44 + i * 74, 150, 50, 'f-yellow', [n, M]) + A(`M162 ${69 + i * 74} L212 ${125 + i * 18}`)).join('')}${B(218, 78, 118, 130, 'f-red', ['Tabs', 'd-bold'], ['19 props', 'd-bad d-small'])}
          ${B(372, 44, 336, 118, 'f-blue')}${T(386, 64, 'Tabs.List', M)}${B(386, 78, 118, 66, 'f-green', ['Trigger', 'd-text'], ['+ a badge', S])}${L('M516 82 V140', ' d-dash')}${B(528, 78, 78, 66, 'f-green', 'Trigger')}${B(618, 78, 78, 66, 'f-green', 'Trigger')}${T(516, 182, 'a divider', S + ' d-mid')}${B(372, 196, 336, 60, 'f-green', ['Tabs.Panel', M])}`
      },
      {
        id: 'clone', viewBox: '0 0 720 292', title: 'Why cloneElement stops at the first wall',
        desc: 'Two trees. Left, cloneElement: Tabs.List hands props to its direct children. The first child is a trigger and gets them. The second child is a div for layout. The div gets the props, and the trigger inside it gets nothing, shown in red. Right, context: both triggers read the same context, and the div in between does not matter.',
        caption: '`cloneElement` reaches only **direct** children. Context reaches every depth.',
        svg: `${T(170, 24, 'cloneElement', 'd-mono d-bold d-mid')}${T(550, 24, 'context', 'd-title d-mid')}${L('M360 10 V282')}
          ${B(90, 40, 160, 44, 'f-blue', ['Tabs.List', M])}${A('M130 84 L90 118', '-good')}${A('M210 84 L250 118', '-bad')}${B(20, 124, 140, 48, 'f-green', ['Trigger', 'd-text'], ['gets isActive', S])}${B(180, 124, 160, 48, 'f-red', ['div', M], ['gets isActive', 'd-bad d-small'])}${L('M260 172 V212')}${B(180, 212, 160, 48, 'f-red', ['Trigger', 'd-text'], ['gets nothing', 'd-bad d-small'])}
          ${B(470, 40, 160, 44, 'f-blue', ['TabsContext', M])}${A('M480 84 L450 118', '-good')}${B(382, 124, 130, 48, 'f-green', ['Trigger', 'd-text'], ['reads it', S])}${B(560, 124, 80, 48, 'f-grey', ['div', M])}${L('M600 172 V212')}${B(530, 212, 140, 48, 'f-green', ['Trigger', 'd-text'], ['reads it', S])}${A('M630 62 H694 V236 H676', '-good')}`
      },
      {
        id: 'truth', viewBox: '0 0 720 266', title: 'Where the open tab is remembered',
        desc: 'Two rows. Uncontrolled: a click on a trigger calls select, which changes the state inside Tabs and also informs onValueChange. Controlled: a click calls select, which only informs onValueChange. The parent changes its state and passes the new value in again, shown as an arrow coming back.',
        caption: 'The value has **one** home at a time. In both cases the parent hears about each change.',
        svg: `${T(12, 24, 'uncontrolled: defaultValue="departures"', M)}${B(12, 38, 120, 62, 'f-grey', 'click')}${A('M132 69 H162')}${B(168, 38, 150, 62, 'f-purple', ['select(next)', M])}${A('M318 69 H352', '-good')}${B(358, 38, 160, 62, 'f-green', ['state in Tabs', 'd-bold'], ['changes here', S])}${A('M518 69 H552')}${B(558, 38, 150, 62, 'f-grey', ['onValueChange', M], ['if somebody asks', S])}
          ${L('M12 126 H708')}
          ${T(12, 154, 'controlled: value={tab}', M)}${B(12, 168, 120, 62, 'f-grey', 'click')}${A('M132 199 H162')}${B(168, 168, 150, 62, 'f-purple', ['select(next)', M])}${A('M318 199 H352')}${B(358, 168, 160, 62, 'f-grey', ['onValueChange', M], ['a wish, not a change', S])}${A('M518 199 H552', '-good')}${B(558, 168, 150, 62, 'f-green', ['parent state', 'd-bold'], ['changes there', S])}${A('M633 230 V252 H243 V236')}`
      },
      {
        id: 'aria', viewBox: '0 0 720 296', title: 'The invisible connections',
        desc: 'A tablist with the label Station information contains three buttons with the role tab. The first is selected, with aria-selected true and tabindex 0. The others have aria-selected false and tabindex minus one. An arrow named aria-controls leads from the first tab to the panel, and an arrow named aria-labelledby leads back from the panel to the tab.',
        caption: 'Sighted users see that a tab and its panel belong together. ARIA **says** it.',
        svg: `${B(12, 12, 696, 118, 'f-none')}${T(26, 34, 'role="tablist" aria-label="Station information"', M)}
          ${[['Departures', 'true', '0', 'f-blue'], ['Arrivals', 'false', '-1', 'f-grey'], ['Facilities', 'false', '-1', 'f-grey']].map(([n, s, t, k], i) => B(26 + i * 228, 46, 212, 72, k, [n, 'd-bold'], [`aria-selected="${s}"`, 'd-mono d-small'], [`tabindex="${t}"`, 'd-mono d-small'])).join('')}
          ${A('M80 118 V206')}${T(90, 166, 'aria-controls', 'd-mono d-small')}${A('M220 212 V124', '-good')}${T(230, 166, 'aria-labelledby', 'd-mono d-small')}
          ${B(26, 212, 440, 70, 'f-blue', ['role="tabpanel"', M], ['12 trains leave in the next hour', S])}${T(486, 240, 'the other two panels', S)}${T(486, 258, 'are hidden', S)}`
      },
      {
        id: 'hide', viewBox: '0 0 720 250', title: 'Hide the panel or remove it?',
        desc: 'Two columns with four rows. Hidden panels keep a half-written text and the scroll position and open at once, but all of them are built at the start and their effects keep running. Removed panels lose the text, need to be built again, but cost nothing while they are closed.',
        caption: 'Neither is right in general. Ask what is **inside** the panel.',
        svg: `${T(330, 24, 'hidden', 'd-mono d-bold d-mid')}${T(575, 24, 'not rendered', 'd-mono d-bold d-mid')}${[['a half-written text', 'stays', 'is lost', 1, 0], ['opening it again', 'at once', 'is built again', 1, 0], ['cost while closed', 'effects keep running', 'none', 0, 1], ['first load of the page', 'builds all panels', 'builds one', 0, 1]].map(([n, a, b, x, y], i) => `${T(12, 66 + i * 52, n)}${B(212, 38 + i * 52, 236, 44, x ? 'f-green' : 'f-yellow', a)}${B(458, 38 + i * 52, 250, 44, y ? 'f-green' : 'f-yellow', b)}`).join('')}`
      }
    ],
    steppers: [{
      id: 'keys', viewBox: '0 0 720 172', title: 'Through the tabs with the keyboard',
      desc: 'Seven frames. The focus starts on a Search link. The Tab key moves it to the selected tab Departures. The right arrow moves to Arrivals and opens it. The right arrow again opens Facilities. Once more it wraps round to Departures. The End key jumps to Facilities. The Tab key then moves the focus into the panel, past the other tabs. The value of tabIndex moves with the selection.',
      svg: `<g class="step-frame" data-caption="Step 1: the focus is on the search link in front of the tabs. Departures is open. It is the only tab with tabIndex 0.">${fr(0, 1, 'none')}</g>
        <g class="step-frame" data-caption="Step 2: the Tab key enters the group and lands on the open tab. The others have tabIndex -1, so the Tab key does not stop there.">${fr(1, 1, 'Tab')}</g>
        <g class="step-frame" data-caption="Step 3: the right arrow moves the focus to Arrivals and opens it. tabIndex 0 moves along. That is where the name roving tabIndex comes from.">${fr(2, 2, '→')}</g>
        <g class="step-frame" data-caption="Step 4: once more to the right, and Facilities is open. The up and down arrows do nothing here. They keep scrolling the page.">${fr(3, 3, '→')}</g>
        <g class="step-frame" data-caption="Step 5: the right arrow on the last tab goes round to the first. The user is never stuck at an end.">${fr(1, 1, '→')}</g>
        <g class="step-frame" data-caption="Step 6: End jumps to the last tab, and Home would jump to the first. With three tabs that is a small comfort, and with twelve it is a relief.">${fr(3, 3, 'End')}</g>
        <g class="step-frame" data-caption="Step 7: the Tab key leaves the group and goes into the panel. It took one stop to pass the tabs, and not three. The panel can take the focus because it contains no link or button of its own.">${fr(4, 3, 'Tab')}</g>`
    }],
    bigPicture: [
      'HTML has had compound components from the start. `<select>` without `<option>` is useless, and `<option>` alone as well. Together they know which entry is chosen, and you never have to connect them. You simply write them inside each other.',
      { figure: 'who' },
      'We want the same for tabs: `<Tabs>` remembers which one is open, `<Tabs.List>` holds the triggers, and `<Tabs.Panel>` shows its content only when it is its turn. The people who use it decide about the arrangement, and we take care of state, keyboard and screen readers.'
    ],
    stepsIntro: ['The page is the station information of `station.example`: departures, arrivals and facilities. Each tab has a short key, such as `departures`, that connects the trigger with its panel.'],
    steps: [
      {
        title: 'design the use before the component',
        body: [
          'Write down first how you would like to use it. That takes five minutes and decides more than all the code afterwards:',
          { code: { label: 'StationInfo.jsx: the use we want', lang: 'jsx', src: `// StationInfo.jsx: written before the component exists
<Tabs defaultValue="departures">
  <Tabs.List label="Station information">
    <Tabs.Trigger value="departures">Departures <Badge>12</Badge></Tabs.Trigger>
    <Tabs.Trigger value="arrivals">Arrivals</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Panel value="departures"><Departures /></Tabs.Panel>
  <Tabs.Panel value="arrivals"><Arrivals /></Tabs.Panel>
</Tabs>`, notes: ['The badge is simply written inside the trigger. No prop is needed for it.', 'The key `value` connects a trigger with its panel. The order in the file does not matter for that.'] } },
          'Compare it with `<Tabs items={[{ id, title, badge, content }]} />`. The array is shorter if all tabs look the same, and it is good when they come from data. But anything unusual needs a new field.',
          'You can have both. A small wrapper that takes an array can be built from the pieces in ten lines. The other way round is impossible.'
        ]
      },
      {
        title: 'let the pieces talk through context',
        body: [
          'The trigger has to know which tab is open and how to open another. It must not ask its user for that, because then everybody would write `isActive={tab === "arrivals"}` again.',
          'An older solution uses `Children.map` and `cloneElement`: the list goes through its children and adds props to them. That works in the example and breaks at the first real page.',
          { figure: 'clone' },
          'With context, `<Tabs>` provides `{ active, select, baseId }`, and each piece reads what it needs, however deep it sits. The guide on context warns about renders. Here they are welcome: when the open tab changes, all the triggers really do have to render.'
        ]
      },
      {
        title: 'support controlled and uncontrolled use',
        body: [
          'Most pages only want to say which tab is open at the beginning: `defaultValue`. Some want to decide it all the time, for example because the tab is in the address: `value` and `onValueChange`.',
          { figure: 'truth' },
          'The trick is short. Keep an inner state, and use it only if `value` is `undefined`: `const active = value !== undefined ? value : inner`. A click calls `select(next)`. It changes the inner state only in uncontrolled use, and it calls `onValueChange` in both.',
          'The common mistake is to copy `value` into the state with an effect. Then there are two truths, and for one render they differ. Do not switch between the two modes either. The native fields in React warn about that, and your component should too.'
        ]
      },
      {
        title: 'connect tabs and panels',
        body: [
          'For somebody who cannot see the page, three buttons and a text have nothing to do with each other. Three roles change that: `tablist`, `tab` and `tabpanel`.',
          { figure: 'aria' },
          'The attributes refer to each other through ids. They must be unique on the page, because there may be two groups of tabs. Do not make them with `Math.random()`: the server would write other ids into the HTML than the browser, and you would get a hydration error. `useId()` returns the same id on both sides.',
          'Build the ids from this base and the key of the tab: `baseId + "-tab-" + value`. The keys must not contain spaces, since `aria-controls` treats a space as the start of a second id. So use short keys such as `lost-property` and not the visible title.'
        ]
      },
      {
        title: 'make the arrow keys work',
        body: [
          'A group of tabs should be **one** stop for the Tab key. Nobody wants to press it twelve times to get past twelve tabs. Within the group the arrow keys take over.',
          { stepper: 'keys' },
          'The handler sits on the list and not on each trigger. It collects the tabs that can be used from the DOM, `querySelectorAll(\'[role="tab"]:not([disabled])\')`, finds the one with the focus, and works out the next. This way it does not matter how deep the triggers are, and in which order they were mounted.',
          'Call `preventDefault()` only for the keys that you handle. Otherwise you take away scrolling, or the shortcuts of the browser.'
        ]
      },
      {
        title: 'open at once, or only on request?',
        body: [
          'In the picture the arrow key opened the tab immediately. The W3C guide recommends this automatic activation as long as the content appears without a noticeable delay.',
          'If a panel has to load data first, it becomes a nuisance. Somebody who goes from the first tab to the fifth causes four useless requests, and a screen reader starts to read four times. Then use **manual** activation: the arrow keys move only the focus, and Enter or Space opens the tab. A `<button>` does this by itself.',
          'Notice one detail: with manual activation the focus and the open tab can differ. `tabIndex={0}` still belongs to the **open** tab, so that the Tab key later returns to the right place.'
        ]
      },
      {
        title: 'hide the panels or remove them?',
        body: [
          'What happens to the panel that you leave?',
          { figure: 'hide' },
          'Hidden panels are the safer default. A half-written complaint in the lost property form survives a look at the timetable. And `aria-controls` always points to an element that exists.',
          'For a panel with a map or a large table, offer an option such as `keepMounted={false}`. In React 19.2 there is a third way: `<Activity mode="hidden">` hides the panel, keeps its state, and runs the cleanup of its effects.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Before you call the tabs finished' },
      { ordered: ['Put the mouse away and reach every tab and every panel.', 'Switch on a screen reader. Does it say "tab, 1 of 3, selected"?', 'Put a trigger inside a `<div>`. Does it still work?', 'Place two groups on one page, and one group inside a panel of the other.', 'Put the tabs inside a `<form>`. Does a click on a tab send the form?', 'Use it once with `defaultValue` and once with `value`.', 'Disable a tab. Do the arrow keys jump over it?'] }
    ],
    staffIntro: 'A staff-level answer adds four points: build or adopt, choose the right pattern for the content, keep the interface narrow, and watch the borders between server and client.',
    staffPoints: [
      { title: 'Decide whether to build it at all', body: [
        'Libraries such as Radix, React Aria, Ariakit and Base UI offer tabs without styles, with exactly this pattern. They have been tested with many screen readers and languages. For most teams, the best answer is to take one of them and wrap it in the style of the house.',
        { callout: { kind: 'staff', paras: ['In an interview you build it, because that shows what you understand. At work you should explain why you would **not**: the first 80% are an afternoon, and the rest is right-to-left text, touch, zoom, and the oddities of assistive technology. Your wrapper is still valuable, since it allows you to change the library later.'] } }
      ] },
      { title: 'Ask whether tabs are right', body: [
        'If each "tab" has its own address and its own content, it is navigation. Then use links in a `<nav>` with `aria-current="page"`. The Back button works, and a link can be opened in a new window. Tab roles on links would promise keys that do not work.',
        'If people need to compare the contents, tabs are a bad idea, because they hide everything but one. And on a narrow phone an accordion is often easier to use than five tabs that do not fit.'
      ] },
      { title: 'Freedom has a price', body: [
        'With pieces, users can also build nonsense: a trigger without a panel, two panels with the same key, a heading inside the list. An array would have prevented that. So let the pieces complain in development, for example when a trigger is outside `<Tabs>`.',
        { callout: { kind: 'staff', paras: ['Do not add a prop when a piece will do, and do not add a piece when `className` will do. Every part of the interface has to be supported for years. Pass unknown props on to the element, so that nobody needs you for `data-testid`.'] } }
      ] },
      { title: 'Know the border to server components', body: [
        'Tabs need state, so they are client components. The **content** of a panel does not have to be. A server component can write `<TabsPanel value="arrivals"><Arrivals /></TabsPanel>`, and `Arrivals` is still rendered on the server, because it is passed as `children`.',
        { callout: { kind: 'version', paras: ['The spelling with a dot, `<Tabs.List>`, fails if it is used directly in a server component: the server sees only a reference to the client file and cannot look inside it. So export single names as well: `TabsList`, `TabsTrigger`, `TabsPanel`. Most libraries do this today.'] } }
      ] }
    ],
    walks: [
      { label: 'Tabs.jsx: the shared state', lang: 'jsx',
        code: `// Tabs.jsx: one source of truth, handed out through context
'use client';
import { createContext, useContext, useId, useState } from 'react';

const TabsContext = createContext(null);

function useTabs(part) {
  const context = useContext(TabsContext);
  if (context === null) throw new Error('<' + part + '> must be inside <Tabs>');
  return context;
}

export function Tabs({ value, defaultValue, onValueChange, children }) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const active = isControlled ? value : inner;
  const baseId = useId();

  function select(next) {
    if (next === active) return;
    if (!isControlled) setInner(next);
    onValueChange?.(next);
  }

  return (
    <TabsContext value={{ active, select, baseId }}>
      {children}
    </TabsContext>
  );
}`,
        notes: [
          '`Tabs` draws no element of its own. The users decide whether they need a `<div>` around it.',
          '`inner` is ignored in controlled use. There is no effect that copies anything, so the two can never differ.',
          'The value object is new in each render, and here that is acceptable. The readers are a few buttons and panels, and a change of `active` concerns all of them. If the parent renders very often, wrap the object in `useMemo` and `select` in `useCallback`.',
          'The error names the piece. "TabsTrigger must be inside Tabs" saves the next person half an hour.'
        ] },
      { label: 'TabsList.jsx: the keyboard', lang: 'jsx',
        code: `// TabsList.jsx: one handler for the whole group
export function TabsList({ label, children, ...rest }) {
  useTabs('TabsList');

  function onKeyDown(e) {
    const tabs = [...e.currentTarget.querySelectorAll('[role="tab"]:not([disabled])')];
    const at = tabs.indexOf(document.activeElement);
    if (at === -1) return;

    const target = {
      ArrowRight: tabs[(at + 1) % tabs.length],
      ArrowLeft: tabs[(at - 1 + tabs.length) % tabs.length],
      Home: tabs[0],
      End: tabs[tabs.length - 1]
    }[e.key];
    if (!target) return;

    e.preventDefault();
    target.focus();
    target.click(); // automatic activation; leave this out for manual
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} {...rest}>
      {children}
    </div>
  );
}`,
        notes: [
          'The list looks into the DOM and not into its React children. A trigger inside a `<div>` or a tooltip is found as well.',
          'The addition of `tabs.length` prevents a negative index at the first tab. `-1 % 3` is `-1` in JavaScript.',
          '`focus()` works on elements with `tabIndex={-1}` too. That is exactly what this value is for.',
          'In languages that are written from right to left, the arrow keys should be swapped. A library does this for you. In your own component, read the `direction` of the element and exchange the two entries.'
        ] },
      { label: 'TabsTrigger.jsx and TabsPanel.jsx: the two ends', lang: 'jsx',
        code: `// TabsTrigger.jsx: a real button with the role of a tab
export function TabsTrigger({ value, children, ...rest }) {
  const { active, select, baseId } = useTabs('TabsTrigger');
  const isActive = active === value;
  return (
    <button
      {...rest}
      type="button"
      role="tab"
      id={baseId + '-tab-' + value}
      aria-controls={baseId + '-panel-' + value}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      onClick={() => select(value)}
    >
      {children}
    </button>
  );
}

// TabsPanel.jsx: stays in the page, but hidden
export function TabsPanel({ value, children, ...rest }) {
  const { active, baseId } = useTabs('TabsPanel');
  return (
    <div
      {...rest}
      role="tabpanel"
      id={baseId + '-panel-' + value}
      aria-labelledby={baseId + '-tab-' + value}
      hidden={active !== value}
      tabIndex={0}
    >
      {children}
    </div>
  );
}

Tabs.List = TabsList;
Tabs.Trigger = TabsTrigger;
Tabs.Panel = TabsPanel;`,
        notes: [
          '`type="button"` is not decoration. A button inside a form sends the form unless it says otherwise.',
          '`{...rest}` comes first, so that a user cannot overwrite `role` or `aria-selected` by accident. A user\'s own `onClick` is lost this way. If you want to allow it, call both.',
          'The attribute `hidden` removes the panel from view **and** from the screen reader. A CSS rule such as `display: flex` on the panel would override it, so test that.',
          '`tabIndex={0}` on the panel follows the W3C pattern for panels whose first content cannot take the focus. If a panel starts with a link or a field, leave it out there.',
          'If no tab matches `active`, no trigger has `tabIndex` 0, and the keyboard cannot enter the group. A wrong `defaultValue` therefore deserves a warning in development.'
        ] },
      { label: 'Tabs.test.jsx: test as a keyboard user', lang: 'jsx',
        code: `// Tabs.test.jsx: roles and keys, not class names
test('arrow keys move through the tabs and skip a disabled one', async () => {
  const user = userEvent.setup();
  render(
    <Tabs defaultValue="departures">
      <Tabs.List label="Station information">
        <Tabs.Trigger value="departures">Departures</Tabs.Trigger>
        <div><Tabs.Trigger value="arrivals" disabled>Arrivals</Tabs.Trigger></div>
        <div><Tabs.Trigger value="facilities">Facilities</Tabs.Trigger></div>
      </Tabs.List>
      <Tabs.Panel value="departures">12 trains</Tabs.Panel>
      <Tabs.Panel value="arrivals">7 trains</Tabs.Panel>
      <Tabs.Panel value="facilities">Lift and lockers</Tabs.Panel>
    </Tabs>
  );

  await user.tab();
  expect(screen.getByRole('tab', { name: 'Departures' })).toHaveFocus();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab', { name: 'Facilities' })).toHaveFocus();
  expect(screen.getByRole('tabpanel', { name: 'Facilities' })).toHaveTextContent('Lift');
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab', { name: 'Departures' })).toHaveFocus();
});`,
        notes: [
          '`getByRole` finds only what a screen reader would find. If the role or the connection is missing, the test fails.',
          'Looking for the panel by the **name** "Facilities" checks `aria-labelledby` at the same time.',
          'Two triggers are wrapped in a `<div>` on purpose. This is the case in which `cloneElement` would have failed.',
          'The test does not replace trying it out. No test tells you that the focus ring is invisible on a blue background.'
        ] }
    ],
    demos: [
      {
        title: 'Station tabs for your keyboard',
        intro: 'Click into the first tab and use the arrow keys, Home, End and Tab. The table shows what a screen reader is told. Then switch to manual opening, or to the wrong version.',
        markup: `<div class="demo-controls"><label>Version <select class="tb-mode"><option value="auto">arrow key opens the tab</option><option value="manual">arrow key moves only the focus</option><option value="wrong">no roles, every button is a stop</option></select></label></div>
          <div class="demo-stage"><div class="tb-list"></div><div class="tb-panels"></div></div>
          <table><thead><tr><th scope="col">Tab</th><th scope="col">role</th><th scope="col">aria-selected</th><th scope="col">tabindex</th></tr></thead><tbody class="tb-rows"></tbody></table><p class="demo-readout tb-read" aria-live="polite"></p>`,
        css: '.tb-list{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}.tb-list button.is-on{outline:2px solid var(--accent);outline-offset:2px}.tb-list button:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}.tb-panels>div{padding:8px 2px}',
        js(root, G) {
          const $ = s => root.querySelector(s), data = [['departures', 'Departures', '12 trains leave in the next hour. The next one goes to York at 10:42.'], ['arrivals', 'Arrivals', '7 trains are expected. The next one comes from Leeds at 10:51.'], ['facilities', 'Facilities', 'Lift, toilets and lockers are open until 23:00.']];
          let active = 'departures', opened = 0;
          function build() {
            const wrong = $('.tb-mode').value === 'wrong', list = $('.tb-list');
            if (wrong) { list.removeAttribute('role'); list.removeAttribute('aria-label'); } else { list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', 'Station information'); }
            G.put(list, data.map(([id, name]) => G.el('button', { type: 'button', 'data-id': id, id: 'tb-tab-' + id, role: wrong ? null : 'tab', 'aria-controls': wrong ? null : 'tb-panel-' + id, onclick: () => open(id) }, name)));
            G.put($('.tb-panels'), data.map(([id, , text]) => G.el('div', { id: 'tb-panel-' + id, role: wrong ? null : 'tabpanel', 'aria-labelledby': wrong ? null : 'tb-tab-' + id, tabindex: wrong ? null : 0 }, text)));
            opened = 0; sync(wrong ? 'The Tab key stops three times, the arrow keys do nothing, and a screen reader hears three plain buttons.' : 'Departures is open. Focus it and press an arrow key.');
          }
          function sync(note) {
            const wrong = $('.tb-mode').value === 'wrong', tabs = [...root.querySelectorAll('.tb-list button')];
            tabs.forEach((b, i) => { const on = b.getAttribute('data-id') === active; b.classList.toggle('is-on', on); if (!wrong) { b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; } $('.tb-panels').children[i].hidden = !on; });
            G.put($('.tb-rows'), tabs.map(b => G.el('tr', {}, G.el('th', { scope: 'row' }, b.textContent), ['role', 'aria-selected', 'tabindex'].map(a => G.el('td', {}, b.getAttribute(a) || 'none')))));
            if (note) G.put($('.tb-read'), note);
          }
          function open(id) { if (id === active) return; active = id; opened++; sync(data.find(d => d[0] === id)[1] + ' is open. Panels opened so far: ' + opened + '.'); }
          $('.tb-list').addEventListener('keydown', e => {
            if ($('.tb-mode').value === 'wrong') return;
            const tabs = [...root.querySelectorAll('.tb-list button')], at = tabs.indexOf(document.activeElement), n = tabs.length;
            const target = { ArrowRight: tabs[(at + 1) % n], ArrowLeft: tabs[(at - 1 + n) % n], Home: tabs[0], End: tabs[n - 1] }[e.key];
            if (at < 0 || !target) return;
            e.preventDefault(); e.stopPropagation(); target.focus();
            if ($('.tb-mode').value === 'auto') open(target.getAttribute('data-id')); else G.put($('.tb-read'), 'The focus is on ' + target.textContent + '. Press Enter or Space to open it.');
          });
          $('.tb-mode').addEventListener('change', () => { active = 'departures'; build(); }); build();
        },
        read: 'In the manual version, move the focus away without opening anything, then leave with Tab and come back with Shift and Tab. You land on the open tab again.'
      },
      {
        title: 'How far does it reach?',
        intro: 'Wrap one trigger in something, and choose how the list passes its information on. The demo builds the small tree and hands the props out for real.',
        markup: `<div class="demo-controls"><label>Arrivals is <select class="tc-wrap"><option value="direct">a direct child</option><option value="div">inside a div</option><option value="tooltip">inside a Tooltip inside a div</option></select></label><label>Information travels by <select class="tc-by"><option value="clone">cloneElement</option><option value="context">context</option></select></label></div>
          <div class="demo-stage"><ul class="tc-tree"></ul></div><p class="demo-readout tc-read" aria-live="polite"></p>`,
        css: '.tc-tree{list-style:none;margin:0;padding:0}.tc-tree li{border-left:4px solid var(--line);padding:4px 10px;margin:4px 0}.tc-tree li.is-ok{border-left-color:#4ade80}.tc-tree li.is-lost{border-left-color:#f87171}',
        js(root, G) {
          const $ = s => root.querySelector(s), node = (type, name, ...kids) => ({ type, name, kids, props: {} });
          function draw() {
            const wrap = $('.tc-wrap').value, by = $('.tc-by').value, trigger = node('trigger', 'Trigger "Arrivals"');
            const second = wrap === 'direct' ? trigger : wrap === 'div' ? node('other', 'div', trigger) : node('other', 'div', node('other', 'Tooltip', trigger));
            const list = node('list', 'Tabs.List', node('trigger', 'Trigger "Departures"'), second), give = n => { n.props.isActive = false; };
            if (by === 'clone') list.kids.forEach(give); else (function walk(n) { if (n.type === 'trigger') give(n); n.kids.forEach(walk); })(list);
            const rows = []; let wrongly = null;
            (function walk(n, depth) {
              const has = 'isActive' in n.props; if (n.type === 'other' && has) wrongly = n.name;
              const li = G.el('li', { class: n.type === 'trigger' ? (has ? 'is-ok' : 'is-lost') : n.type === 'other' && has ? 'is-lost' : null }, n.name + (n.type === 'list' ? '' : has ? ': knows the open tab' : n.type === 'trigger' ? ': knows nothing' : ''));
              li.style.marginLeft = depth * 22 + 'px'; rows.push(li); n.kids.forEach(k => walk(k, depth + 1));
            })(list, 0);
            G.put($('.tc-tree'), rows);
            G.put($('.tc-read'), wrongly ? 'Broken: the ' + wrongly + ' received the props and cannot use them. The trigger inside never lights up.' : by === 'context' && wrap !== 'direct' ? 'It works. What stands in between does not matter.' : by === 'clone' ? 'It works, as long as nobody wraps a trigger.' : 'It works.');
          }
          ['.tc-wrap', '.tc-by'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'The first case is why cloneElement passes every review: in the example of the documentation, all triggers are direct children.'
      }
    ],
    mistakes: [
      { wrong: 'An `items` array is simpler, so it is the better interface.', right: 'It is simpler as long as all tabs are alike. When wishes come in, each one becomes a new prop. Offer the pieces, and build the array version from them if you need it.' },
      { wrong: 'I check the children with `Children.map` and give them the props they need.', right: 'This reaches only direct children. A `<div>` or a tooltip in between breaks it without any error. Use context.' },
      { wrong: 'For accessibility every tab must be reachable with the Tab key.', right: 'The group is one stop. The open tab has `tabIndex={0}`, the others have `-1`, and the arrow keys move between them.' },
      { wrong: '`role="tab"` makes the tabs accessible.', right: 'The role is a promise. The arrow keys, `aria-selected` and the connection to the panel have to be built by you. A role without its keys is worse than a plain button.' },
      { wrong: 'I copy `value` into the state with an effect, then both modes work.', right: 'For one render the two differ, and a change from the parent flickers. Work out `active` from `value` or the inner state while rendering.' },
      { wrong: 'Ids from `Math.random()` are unique enough.', right: 'They differ between server and browser and cause a hydration error. `useId()` exists for exactly this.' },
      { wrong: 'The automatic accessibility check is green, so the tabs are accessible.', right: 'Such a check finds missing attributes. It cannot tell whether the arrow keys make sense. Use the component with a keyboard and a screen reader before each large release.' }
    ],
    say: [
      'I would build tabs as compound components: Tabs holds the state, and List, Trigger and Panel are pieces that the user arranges. With an items array every special wish becomes a new prop. With pieces, a badge or a divider is just JSX.',
      'The pieces share the active tab through context. I would not use cloneElement, because it reaches only direct children and breaks when a trigger is wrapped. If `value` is passed, the parent is in control. Otherwise an inner state that starts with `defaultValue` is used. In both cases onValueChange is called.',
      'For accessibility I use the roles tablist, tab and tabpanel, and connect tab and panel with ids from useId. The Tab key stops only at the active tab. Left and right arrows, Home and End move between the tabs. If opening is quick, the arrow key opens the tab at once. If a panel has to load, I wait for Enter.',
      'I would keep the panels in the page and hide them, so that a half-written form is not lost, and make that optional for heavy content. In a real project I would first look at Radix or React Aria, and wrap one of them.'
    ],
    follow: [
      ['How would you put the open tab into the address?', 'I use the controlled mode: the page reads the search parameter `tab`, passes it as `value`, and `onValueChange` changes the address. I would replace the entry in the history instead of adding one, so that Back leaves the page and does not go through all the tabs. If each tab is really a page of its own, I would use links and not tabs. An unknown value in the address needs a fallback, otherwise no panel is visible.'],
      ['Do all panels get rendered at the start?', 'With `hidden` yes, and that costs time if a panel is heavy. One compromise is to render a panel when it is first opened and keep it from then on. It needs a small set of visited keys. The drawback is that `aria-controls` points to nothing until then, so I would leave the attribute out for panels that do not exist yet.'],
      ['Is the context value a performance problem?', 'It is a new object in each render of `Tabs`, so all the pieces render with it. For a handful of tabs that is not measurable, and most of them change anyway. If a parent renders sixty times a second, I would keep the value stable with `useMemo`. The content of the panels is passed as `children` and is not affected.'],
      ['How do you allow a trigger that looks completely different?', 'Because `children` is free, most wishes are covered by CSS. If someone needs another element, some libraries offer `asChild` or a `render` prop, which puts the behaviour onto the element of the user. That is flexible, but it needs care with refs and event handlers, and I would add it only when two teams really ask for it.'],
      ['How does this pattern compare with a headless hook such as `useTabs()`?', 'A hook returns state and props, and the user writes all the elements. That gives the most freedom, and it is easy to forget to spread the props somewhere. Compound components put the roles and the ids in the right place by themselves. I would offer the components first. The hook can be the layer below for special cases.']
    ],
    quiz: [
      ['Tabs are used inside a form. A click on "Arrivals" reloads the page. What is missing?', '`type="button"` on the trigger. Without it a button in a form sends the form.'],
      ['Twelve tabs, one of them open, focus on the search link in front. How often must a user press Tab to get to the panel?', 'Twice: once onto the open tab, and once into the panel. If every tab were a stop, it would be thirteen times.'],
      ['`<Tabs value={tab}>` is used without `onValueChange`. What happens on a click?', 'Nothing visible. The parent is in control and is not told. It is the same situation as a field with `value` and without `onChange`, and a warning in development would be kind.'],
      ['Two groups of tabs on a page both have a tab with the key `info`. Why is that not a problem here?', 'Each `Tabs` has its own `useId()`, so the ids differ. With `id="tab-info"` there would be two of the same, and a screen reader would jump to the wrong panel.'],
      ['The focus is on the third of three tabs, and the second is disabled. Where does the left arrow go?', 'To the first. The handler collects only the tabs that are not disabled.'],
      ['Each panel loads a report that takes two seconds. Which kind of activation do you choose?', 'Manual. Otherwise each arrow key would start a report. With Enter the user decides.'],
      ['A user writes a message in the panel "Lost property", looks at "Departures", and comes back to an empty field. What does the component do with closed panels?', 'It removes them. The state inside is lost. Hide them instead, or keep the text higher up.']
    ],
    takeaways: [
      'Compound components let the user decide the arrangement, while you keep state and behaviour.',
      'Share the state through context, because `cloneElement` reaches only direct children.',
      'Support both modes by working out the value from `value` or an inner state, never by copying.',
      'Connect tabs and panels with roles, `aria-controls`, `aria-labelledby` and ids from `useId`.',
      'A group of tabs is one stop for the Tab key, and arrow keys, Home and End move inside it.',
      'Open tabs on focus only when their content appears at once.',
      'Hidden panels keep what was typed, and removed panels save work.',
      'In a real project, wrap a tested headless library before you build your own.'
    ],
    related: ['tabs-widget', 'controlled-vs-uncontrolled', 'component-api-design', 'design-system-component-library', 'react-19-2-activity-compiler'],
    staff: [
      'Compare building with adopting Radix or React Aria, and keep a wrapper of your own so that the choice can change.',
      'If each tab has an address of its own, it is navigation: use links with `aria-current`.',
      'Let the pieces report wrong use in development, and pass unknown props on to the element.',
      'Export single names next to the dot spelling, because server components cannot look inside a client reference.'
    ],
    sources: [
      ['W3C ARIA Authoring Practices: Tabs Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/'],
      ['React Docs: useId', 'https://react.dev/reference/react/useId'],
      ['React Docs: cloneElement', 'https://react.dev/reference/react/cloneElement'],
      ['React Docs: Activity', 'https://react.dev/reference/react/Activity']
    ],
    portal: {
      good: [
        'Share the active tab through context and not `cloneElement`, and support `value` with `onValueChange` as well as `defaultValue`.',
        'Use `tablist`, `tab` and `tabpanel`, ids from `useId`, one stop for the Tab key, and arrows, Home and End inside the group.'
      ],
      code: { lang: 'jsx', tags: ['react', 'patterns', 'accessibility'], src: "<button type=\"button\" role=\"tab\" aria-selected={isActive}\n  aria-controls={panelId} tabIndex={isActive ? 0 : -1} onClick={() => select(value)} />" }
    }
  });
})();
