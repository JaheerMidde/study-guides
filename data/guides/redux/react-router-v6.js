(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: address, the three nested boxes with their contents, what runs, a note.
  const fr = (url, list, kl, inner, ki, runs, note) => `${B(12, 12, 340, 32, ye, [url, M])}<rect class="f-none d-line" x="12" y="56" width="340" height="130" rx="8"/>${T(24, 76, 'menu', S)}${B(24, 86, 130, 88, kl, [list, 'd-small'])}${B(166, 86, 174, 88, ki, [inner, 'd-small'])}${T(380, 32, 'what runs', S)}${runs.map((r, i) => B(380, 44 + i * 36, 328, 30, bl, [r, M])).join('')}${T(12, 214, note)}`;

  registerGuide('react-router-v6', {
    schema: 2,
    id: 'react-router-v6', track: 'redux', order: 5, level: 'Medium',
    title: 'React Router v6: nested routes, loaders and actions, protected routes and lazy routes',
    concepts: ['routing', 'react router', 'data loading', 'code splitting', 'authentication'],
    verified: '2026-12-26',
    goal: 'An association looks after old windmills. Its site shows a list of the mills and beside it the one that you picked, and only the millers may see the log in which they write down how long the sails have turned. Griet and Jelle, two invented members, are annoyed: the list jumps to the top at each click, and everything loads one after the other. By the end of this guide you will be able to nest routes, load data on the click, save a form, send people to the door and back again, and say what of all this is really protection. We ran all the code with version 6 and with version 8.',
    question: ['How do you build a React app with several pages? Nested routes, data, forms, protected pages.'],
    ask: [
      'What does **Outlet** do, and why does the list keep its place?',
      'Why load in a **loader** and not in `useEffect`?',
      'What happens after an **action**?',
      'How do you **protect** a route, and against whom does it help?',
      'How do you load the code of a page only **when it is needed**?'
    ],
    plain: 'The address decides which boxes lie inside each other. The outer ones stay, only the innermost one is exchanged. And because the router knows the boxes beforehand, it can fetch their data at the moment of the click.',
    expects: [
      'That routes are a tree, and that this tree looks like the screen.',
      'That loaders of all matching routes run **at the same time**.',
      'That the router stops the old question if somebody clicks on.',
      'That after an action the loaders run again by themselves.',
      'That a guard in the parent does not hold back the loaders of its children.',
      'That real protection is on the server.',
      'That version 7 and 8 have come since, and what that means.'
    ],
    words: [
      ['Route', 'A rule: at this address, show this.'],
      ['Nested route', 'A route inside another. Its contents appear inside those of the parent.'],
      ['Outlet', 'The place in the parent where the child appears.'],
      ['Layout route', 'A parent that holds what stays, such as the menu.'],
      ['Index route', 'What is shown when nobody has picked a child.'],
      ['Parameter', 'The changing part of an address: `:id`.'],
      ['Loader', 'Fetches the data of a route, before it is shown.'],
      ['Action', 'Receives the form of a route.'],
      ['Data router', 'The kind that knows loaders. `createBrowserRouter` makes one.'],
      ['Navigation', 'The state of the change: idle, loading or submitting.'],
      ['Error element', 'What a route shows if something goes wrong in it.'],
      ['Middleware', 'Runs before the loaders, from the outside in. Since version 7.9.'],
      ['Lazy route', 'Its code comes only when somebody goes there.'],
      ['Open redirect', 'A gap: a link on your site leads to a foreign one after signing in.']
    ],
    prereqs: [
      ['react-basics', 'components and props'],
      ['async-js', 'promises and waiting'],
      ['react-lazy-code-splitting', 'why code comes in pieces']
    ],
    analogy: {
      title: 'the dolls that fit into each other',
      paras: [
        'You know the wooden dolls, one inside the other. If you want another innermost doll, you do not have to paint the outer ones again. You open them, exchange the small one and close them. The outer ones do not even notice. Whatever you had stuck on them is still there. The hollow space in each doll, in which the next one sits, is the **Outlet**.',
        'And now a clever shop assistant. You say: "The third one from the left, with the smallest one in red." The assistant does not first fetch the big one, unpack it, look inside, and only then go for the next. From your sentence it is clear at once which **three** are needed, and three people run off at the same time. That is why the list of the dolls stands on a sheet, and not hidden in their bellies.'
      ]
    },
    figures: [
      {
        id: 'tree', viewBox: '0 0 720 250', title: 'The tree and the screen',
        desc: 'On the left the tree of the routes: slash with menu, in it mills with the list, in it colon id with a single mill, and beside it log and signin. On the right the screen for mills slash kat: outside the menu, inside it the list, inside it the mill. The boxes have the same colours.',
        caption: 'First draw the screen as boxes. What stays becomes a parent. Then the tree is already finished.',
        svg: `${B(12, 14, 150, 34, gr, ['/', M])}${B(52, 62, 150, 34, bl, ['mills', M])}${B(92, 110, 150, 34, ok, [':id', M])}${B(92, 154, 150, 34, no, ['index', M])}${B(52, 202, 90, 34, no, ['log', M])}${B(152, 202, 90, 34, no, ['signin', M])}<path class="d-line" d="M28 48 V219 H52 M28 79 H52 M68 96 V171 H92 M68 127 H92"/>
          ${T(330, 24, '/mills/kat', M)}<rect class="${gr}" x="330" y="34" width="378" height="202" rx="8"/>${T(344, 56, 'menu: Mills  Log  Year', 'd-small')}<rect class="${bl}" x="344" y="68" width="350" height="156" rx="8"/>${T(358, 92, 'Ooster mill', 'd-small')}${T(358, 114, 'Cat mill', 'd-small d-bold')}${T(358, 206, 'Outlet of "/"', S)}${B(486, 80, 196, 132, ok, ['Cat mill,', 'd-bold'], ['built 1699', 'd-small'], ['Outlet of "mills"', S])}`
      },
      {
        id: 'time', viewBox: '0 0 720 220', title: 'Loading at the click, or after drawing',
        desc: 'Two time lines. Above, with useEffect: the parent draws and asks for 100 milliseconds, only then does the child appear and ask for another 100, in all 200. Below, with loaders: both begin at the click and are finished after 100.',
        caption: 'Measured with an artificial clock: **200 ms and 100 ms**. With three levels it is 300 and still 100.',
        svg: `${T(12, 22, 'with useEffect', 'd-bold')}${B(170, 30, 210, 30, bad, ['list of the mills', 'd-small'])}${B(384, 66, 210, 30, bad, ['the Cat mill', 'd-small'])}${T(604, 86, '200 ms', 'd-bold')}<path class="d-line d-dash" d="M382 26 V100"/><path class="d-line" d="M12 112 H708"/>${T(12, 138, 'with loaders', 'd-bold')}${B(170, 144, 210, 26, ok, ['list of the mills', 'd-small'])}${B(170, 174, 210, 26, ok, ['the Cat mill', 'd-small'])}${T(396, 178, '100 ms', 'd-bold')}${T(12, 60, 'the child does not', S)}${T(12, 76, 'exist yet, so it', S)}${T(12, 92, 'cannot ask', S)}${T(12, 214, 'the click is on the left', S)}`
      },
      {
        id: 'guard', viewBox: '0 0 720 232', title: 'The guard in the parent comes too late',
        desc: 'Two pictures. Above, the parent has a loader that sends you to the door, and the child has a loader with the secret. Both run at the same time, so the secret is asked for although nobody is signed in. Below, a middleware in the parent runs first and turns you back, the loader of the child does not run at all.',
        caption: 'Counted: above, the child was asked **once**, below not at all. In version 6 there is only the upper way, so each loader has to check for itself.',
        svg: `${T(12, 22, 'loader in the parent (version 6 to 8)', 'd-bold')}${B(12, 34, 230, 42, ye, ['parent: redirect("/door")', M])}${B(262, 34, 230, 42, bad, ['child: api.secret()', M])}${T(506, 52, 'both start together,', 'd-small')}${T(506, 70, 'the secret is asked for', 'd-small')}<path class="d-line d-dash" d="M12 104 H708"/>
          ${T(12, 134, 'middleware in the parent (from version 7.9)', 'd-bold')}${B(12, 146, 230, 42, ok, ['middleware: redirect', M])}${A('M248 167 H282')}${B(288, 146, 204, 42, no, ['child: does not run', 'd-small'])}${T(506, 164, 'one after the other,', 'd-small')}${T(506, 182, 'from the outside in', 'd-small')}${T(12, 222, 'and in both cases the server has to check once more', S)}`
      },
      {
        id: 'form', viewBox: '0 0 720 196', title: 'What happens after "Save"?',
        desc: 'A circle in five stations: Form sends, navigation says submitting, the action checks and saves. If wrong, it returns an error and the page stays. If right, it redirects, then all loaders of the page run again, and the list shows the new entry.',
        caption: 'You nowhere wrote "add the new entry to the list". The router asks again, and so the list is **right**.',
        svg: `${B(12, 60, 120, 48, bl, ['Form', 'd-bold'], ['method="post"', M])}${A('M136 84 H162')}${B(168, 60, 130, 48, ye, ['action', 'd-bold'], ['checks, saves', S])}${A('M302 74 L340 44')}${A('M302 94 L340 128')}${B(346, 16, 170, 46, bad, ['return { error }', M], ['the page stays', S])}${B(346, 110, 170, 46, ok, ['redirect("/log")', M], ['done', S])}${A('M522 133 H552')}${B(558, 110, 150, 46, bl, ['all loaders', 'd-bold'], ['run again', S])}${T(12, 186, 'meanwhile, useNavigation().state is first "submitting", then "loading"', S)}`
      },
      {
        id: 'versions', viewBox: '0 0 720 176', title: 'Which version are we talking about?',
        desc: 'A time line. 6.0: Routes, Outlet, nested. 6.4: createBrowserRouter, loaders, actions. 7: package is called react-router, framework mode, middleware. 8: middleware switched on, needs React 19.2.7 and Node 22.22.',
        caption: 'If an advertisement says "v6", they mostly mean **6.4** and later. The ideas have stayed the same since.',
        svg: `<path class="d-line" d="M20 58 H700"/>${[['6.0', ['Routes, Outlet,', 'nested paths'], gr], ['6.4', ['createBrowserRouter,', 'loaders, actions'], ok], ['7', ['react-router-dom', 'becomes react-router'], bl], ['8', ['middleware is on,', 'React 19.2.7 or newer'], ye]].map(([v, l, f], i) => B(12 + i * 178, 38, 60, 40, f, [v, 'd-bold']) + l.map((s, k) => T(12 + i * 178, 104 + k * 20, s, 'd-small')).join('')).join('')}${T(12, 164, 'tested here: 6.30.6 and 8.5.5, with the same files', S)}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 228', title: 'From the start page to the Cat mill, and to the log',
      desc: 'Seven frames. On the left the screen with menu, list and inside; on the right what runs. Start page without a list; mills loads the list; ooster loads only the mill, the list stays; a quick click on kat stops ooster; ghost shows an error only inside; log without signing in sends to the door; after signing in one is back at the log.',
      svg: `<g class="step-frame" data-caption="Step 1: the address is /. Only the outermost box and its index route match.">${fr('/', 'nothing', no, 'Pick a mill', gr, [], 'There is nothing to load, so it is there at once.')}</g>
        <g class="step-frame" data-caption="Step 2: a click on Mills. The menu stays, the list comes, and inside is the index route.">${fr('/mills', 'Ooster, Cat', ok, 'index route', gr, ['mills'], 'Until the list is there, the old page stays visible. Nothing flashes.')}</g>
        <g class="step-frame" data-caption="Step 3: a click on Ooster mill. The list is not asked again, and what was typed in it is still there.">${fr('/mills/ooster', 'Ooster, Cat', gr, 'loading…', ye, ['mill ooster'], 'The path of the parent has not changed, so there is nothing to do.')}</g>
        <g class="step-frame" data-caption="Step 4: 20 milliseconds later, a click on Cat mill. The first question is stopped.">${fr('/mills/kat', 'Ooster, Cat', gr, 'Cat mill, 1699', ok, ['mill ooster: stopped', 'mill kat'], 'This works because we passed request.signal on to the server call.')}</g>
        <g class="step-frame" data-caption="Step 5: an old link leads to a mill that does not exist. Only the innermost box shows the message.">${fr('/mills/ghost', 'Ooster, Cat', gr, 'We do not know this mill', bad, ['mill ghost: 404'], 'The nearest error element catches it. The list can still be used.')}</g>
        <g class="step-frame" data-caption="Step 6: a click on Log, without having signed in. The loader sends you to the door.">${fr('/signin?from=%2Flog', 'nothing', no, 'Name: …', ye, ['log: redirect'], 'The wish is kept in the address. The log itself was not asked for.')}</g>
        <g class="step-frame" data-caption="Step 7: signed in. The action leads back to where one wanted to go.">${fr('/log', 'nothing', no, 'Griet: 3 h', ok, ['signin: action', 'log'], 'But only to a path of our own. We check that.')}</g>`
    }],
    bigPicture: [
      'With a classic website, each click fetches a new document. A React app has only one, and the router pretends the rest: it changes the address and shows other components. If it does this badly, one notices: the list jumps, the page flashes, the Back button does something strange.',
      'The most important thought in React Router is that the routes are a **tree**, just like the screen. The second one came with version 6.4: if the router knows this tree **before** drawing, it can also fetch the data beforehand.',
      { figure: 'tree' },
      { figure: 'versions' },
      'The question still often says "v6", and so does this guide. Version 8 is the current one. All of the files below ran unchanged with 6.30.6 and 8.5.5. Only for middleware you need the newer one.'
    ],
    stepsIntro: [
      'We begin with boxes on paper, and add data, forms, the door and the pieces of code one after the other.'
    ],
    steps: [
      {
        title: 'draw boxes, and write them as a tree',
        body: [
          'What does not change at a click belongs in a parent. Here it is the menu, and then the list of the mills. Each parent gets an `<Outlet />` where the next box sits. If you forget it, the address changes and nothing appears: the most common mistake at the beginning.',
          'And think of the **index** route: what stands there if nobody has picked a mill yet? Without it there is an empty hole.',
          'The nicest thing about it costs you nothing: the parent stays where it is. In our test something was typed into a field beside the list, then another mill clicked. The text was still there, and the list was not asked for again.'
        ]
      },
      {
        title: 'load at the click',
        body: [
          { figure: 'time' },
          'An effect can only begin when its component is there. And the child is only there when the parent has finished loading. So they wait one after the other. A loader stands beside the route, and the router sees at the click which ones are needed. It starts **all** of them.',
          'Pass on `request.signal`. If somebody clicks on, the router stops the old question, and an old answer can never overwrite a new one.',
          'While it loads, the old page stays visible. So show that something is happening: `useNavigation().state` tells you. We set `aria-busy` with it. A thin bar at the top is enough for the eye.'
        ]
      },
      {
        title: 'let errors stay small',
        body: [
          { stepper: 'walk' },
          'Each route may have an `errorElement`. If something goes wrong, the nearest one upwards takes over, and everything outside it lives on. So put one at the innermost place and one at the very top.',
          'And distinguish "does not exist" from "did not work". For the first, throw a `Response` with status 404 in the loader and ask with `isRouteErrorResponse`. For the second, offer to try again.'
        ]
      },
      {
        title: 'save with an action',
        body: [
          { figure: 'form' },
          '`<Form method="post">` looks like an ordinary form, and that is what it is modelled on. It does not go to the server, but to the `action` of the route. There you read `formData`, check, and save.',
          'If something is wrong, **return** the error. `useActionData` brings it to the form, and what was typed stays. If it was right, answer with `redirect`. Then a reload does not send the form a second time.',
          'Afterwards the loaders run again. In our log: `add`, then `log`. This is the reason why you need so little state of your own here.'
        ]
      },
      {
        title: 'send people to the door, and back again',
        body: [
          'In the loader you ask whether somebody is signed in. If not: `throw redirect("/signin?from=…")`. Because it happens **before** drawing, the secret page does not flash up for a moment, as it does with an effect.',
          '`from` keeps the wish. But it stands in the address, so anybody can write something into it. Whoever sends your people `/signin?from=//elsewhere.example` leads them, after signing in on **your** site, to a foreign one. So allow only paths that begin with exactly one slash. We tested three such tricks, and an empty one.',
          'And the action needs the same check as the loader. A form can also be sent by somebody who has never seen the page.'
        ]
      },
      {
        title: 'know what the guard does not hold back',
        body: [
          { figure: 'guard' },
          'A parent with a guard and ten pages inside it looks tidy. But all loaders start at the same time. We counted: the parent sent people to the door, and the loader of the child had still asked for the secret.',
          'In version 6 the check therefore belongs in **each** loader, best as one small function. From version 7.9 on there is `middleware`, which runs beforehand. In version 8 it is switched on by itself.',
          'And above all: all of this is politeness, not protection. The code lies in the browser, and everybody can read it. Only the **server** protects the log, by checking at each request who is asking.'
        ]
      },
      {
        title: 'fetch pages only when needed',
        body: [
          '`lazy: () => import("./Year.jsx")` in the route, and the file exports `loader` and `Component`. Whoever never opens the year never downloads it. In our test it was fetched at the click.',
          'Do it by routes and not by components. A click is a moment at which people expect a short wait. And give it no hollow place: the router keeps the old page until code **and** data are there.',
          'One disadvantage remains: the loader is in the same file, so its question only begins when the code is there. For a slow page, leave the loader in the route, and make only the component lazy. From version 7.5 on, `lazy` can also be an object with a function for each part.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Loader or query library?' },
      { table: { title: 'Both, but each for its own thing', head: ['You want', 'Router', 'TanStack Query or RTK Query'], rows: [['begin at the click', 'yes, that is its strength', 'only if somebody starts it'], ['show an old answer at once when coming back', 'no, it asks again', 'yes'], ['use the same data on several pages', 'each route for itself', 'yes, asked only once'], ['ask again every 10 seconds', 'by hand', 'yes'], ['refresh after a form', 'yes, by itself', 'by key or tag']], note: 'Together: in the loader, call queryClient.ensureQueryData(…), and in the component useQuery. Then it begins at the click and is still remembered.' } },
      { callout: { kind: 'staff', paras: ['Interviewers like to ask: "Why not simply `if (path === …)`?" For three pages this is possible. What you then have to build yourself: Back and Forward, links that can be opened in a new tab, the place to which one had scrolled, what gets the focus after the change, and stopping old questions. Say that, and you have shown what a router is there for.'] } }
    ],
    staffIntro: 'In a big app, the tree of the routes is a map. One can read in it who is responsible for what, and what falls over together.',
    staffPoints: [
      { title: 'Treat addresses as a promise', body: [
        'People save them, send them and print them on posters. If you rebuild the tree, the old addresses must live on, with a redirect for each. So keep a list of all the addresses there have ever been, and test it: each of them has to lead somewhere. And decide what belongs in the address at all. The rule is simple: if I send you the link, what should you see? The selected mill, yes. The open menu, no.'
      ] },
      { title: 'Give each branch to a team', body: [
        'A branch with its own loaders, its own error element and its own piece of code can fall over without the others noticing. That is the cheapest form of independence, long before anybody speaks of micro-frontends. Draw it: whose name stands at which branch? Where two names stand, there will be quarrels. And look at the topmost loader. Everything it fetches holds up all the pages. Often there is something in it that only one of them needs.'
      ] },
      { title: 'Announce the change of page', body: [
        'With a real new document, a screen reader reads out the title. In a React app, at first nothing at all happens. So for each route set the title and bring the focus to the heading or to the main part. React Router does the scrolling for you with ScrollRestoration, but not this. Do it once, in the topmost layout, and test it with the keyboard. Otherwise each team will forget it in its own way.'
      ] },
      { title: 'Update in small steps', body: [
        'From 6 to 7, and from 7 to 8, the way goes over future flags: each switches on **one** piece of the new behaviour, while you are still on the old version. So one flag, one pull request, one week of watching. The jump itself is then nearly boring. Version 8 also demands React 19.2.7 and Node 22.22. Check this first, because this is often the bigger piece of work, and it concerns other people than you.'
      ] }
    ],
    walks: [
      { label: 'routes.jsx: the whole tree, with loaders and the door', lang: 'jsx',
        code: `import { Outlet, NavLink, Form, redirect, useLoaderData, useActionData, useNavigation, useRouteError, isRouteErrorResponse } from 'react-router';

// Everything that comes from outside is handed in: the server and who is signed in.
export function makeRoutes({ api, session }) {
  // Only paths of our own. "//elsewhere.example" would be another website.
  const safe = to => (/^\\/(?![/\\\\])/.test(to ?? '') ? to : '/log');

  const members = ({ request }) => {
    const { pathname, search } = new URL(request.url);
    if (!session.name) throw redirect('/signin?from=' + encodeURIComponent(pathname + search));
    return session.name;
  };

  return [{
    path: '/', element: <Shell />, errorElement: <Trouble />, HydrateFallback: () => null, children: [
      { index: true, element: <p>Pick a mill on the left.</p> },
      {
        path: 'mills', loader: ({ request }) => api.mills(request.signal), element: <Mills />, children: [
          { index: true, element: <p>Eleven mills, six of them open.</p> },
          { path: ':id', loader: ({ params, request }) => api.mill(params.id, request.signal), element: <Mill />, errorElement: <Trouble /> },
        ],
      },
      {
        path: 'log', element: <Log />,
        loader: async args => { members(args); return api.log(); },
        action: async args => {
          const who = members(args), form = await args.request.formData(), hours = Number(form.get('hours'));
          if (!(hours > 0 && hours <= 24)) return { error: 'Please between 1 and 24 hours.' };
          await api.addLog({ who, hours });
          return redirect('/log');
        },
      },
      {
        path: 'signin', element: <SignIn />,
        action: async ({ request }) => { session.name = (await request.formData()).get('name'); return redirect(safe(new URL(request.url).searchParams.get('from'))); },
      },
      { path: 'year/:year', lazy: () => import('./Year.jsx') },
    ],
  }];
}

function Shell() {
  const busy = useNavigation().state !== 'idle';
  return <>
    <nav aria-label="Main"><NavLink to="/mills">Mills</NavLink> <NavLink to="/log">Log</NavLink> <NavLink to="/year/2026">Year</NavLink></nav>
    <main aria-busy={busy}><Outlet /></main>
  </>;
}
function Mills() {
  const mills = useLoaderData();
  return <><ul>{mills.map(m => <li key={m.id}><NavLink to={m.id}>{m.name}</NavLink></li>)}</ul><input aria-label="Notes" /><Outlet /></>;
}
function Mill() { const mill = useLoaderData(); return <h1>{mill.name}, built {mill.built}</h1>; }
function Log() {
  const entries = useLoaderData(), answer = useActionData(), sending = useNavigation().state === 'submitting';
  return <>
    <ul>{entries.map((e, i) => <li key={i}>{e.who}: {e.hours} h</li>)}</ul>
    <Form method="post"><label>Hours <input name="hours" aria-describedby="wrong" /></label><button>{sending ? 'Saving' : 'Save'}</button><p id="wrong" role="alert">{answer?.error}</p></Form>
  </>;
}
function SignIn() { return <Form method="post"><label>Name <input name="name" /></label><button>Sign in</button></Form>; }
function Trouble() {
  const error = useRouteError();
  return <p role="alert">{isRouteErrorResponse(error) && error.status === 404 ? 'We do not know this mill.' : 'That did not work. Please try again.'}</p>;
}`,
        notes: [
          '`makeRoutes` gets the server and the session handed in. So a test can put in its own.',
          '`safe` lets only one slash through at the beginning. A backslash counts too, because browsers read it as a slash.',
          'The form error hangs on the field with `aria-describedby`, and `role="alert"` reads it out.'
        ] },
      { label: 'Year.jsx: a page in a file of its own', lang: 'jsx',
        code: `import { useLoaderData } from 'react-router';
export const loader = ({ params }) => ({ year: params.year });
export function Component() { const { year } = useLoaderData(); return <h1>Wind in {year}</h1>; }`,
        notes: [
          'The names are fixed: `loader`, `Component`, and if you like `ErrorBoundary`.'
        ] },
      { label: 'The guard, and what it does not stop', lang: 'jsx',
        code: `// Version 6: the child is asked all the same. We counted one call.
{ path: '/', loader: guard, children: [{ path: 'in', loader: secret }] }

// Version 6, right: each loader checks for itself.
{ path: 'in', loader: args => { members(args); return secret(); } }

// From version 7.9 on: middleware runs first. We counted no call.
{ path: '/', middleware: [async () => { if (!session.name) throw redirect('/signin'); }],
  children: [{ path: 'in', loader: secret }] }`,
        notes: [
          'In version 7 you switch it on with `future: { v8_middleware: true }`. In 8 it is on.',
          'Whoever turns the guard into middleware should test exactly this one call.'
        ] },
      { label: 'tests.jsx: the clicks, for both versions', lang: 'jsx',
        code: `import { test, expect, vi, beforeEach, afterEach, describe } from 'vitest';
import { render, screen, cleanup, act, fireEvent } from '@testing-library/react';
import { useEffect, useState } from 'react';
import { makeApi } from './api.js';

export function suite(name, rr, makeRoutes) {
  describe(name, () => {
    let api, session, router;
    beforeEach(() => { vi.useFakeTimers(); api = makeApi(100); session = { name: null }; });
    afterEach(() => { cleanup(); vi.useRealTimers(); });
    const pass = ms => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
    const open = path => { router = rr.createMemoryRouter(makeRoutes({ api, session }), { initialEntries: [path] }); render(<rr.RouterProvider router={router} />); };
    const at = () => router.state.location.pathname + router.state.location.search;

    test('parent and child are loaded at the same time: 100 ms and not 200', async () => {
      open('/mills/kat'); await pass(110); expect(screen.getByRole('heading').textContent).toBe('Cat mill, built 1699'); expect(api.calls).toEqual(['mills', 'mill kat']);
    });
    test('the same with effects: one after the other', async () => {
      const get = f => { const [v, set] = useState(); useEffect(() => { f().then(set); }, []); return v; };
      const Child = () => { const m = get(() => api.mill('kat')); return m ? <h1>{m.name}</h1> : null; };
      const Parent = () => { const m = get(() => api.mills()); return m ? <Child /> : null; };
      render(<Parent />); await pass(110); expect(screen.queryByRole('heading')).toBeNull(); await pass(100); expect(screen.getByRole('heading')).toBeTruthy();
    });
    test('from one child to the other the parent stays, with what was typed, and is not asked again', async () => {
      open('/mills/kat'); await pass(110); fireEvent.change(screen.getByLabelText('Notes'), { target: { value: 'nice' } }); api.calls.length = 0;
      fireEvent.click(screen.getByText('Ooster mill')); await pass(110);
      expect(screen.getByRole('heading').textContent).toContain('1741'); expect(screen.getByLabelText('Notes').value).toBe('nice'); expect(api.calls).toEqual(['mill ooster']);
    });
    test('a quick second click stops the first question', async () => {
      open('/mills'); await pass(110); fireEvent.click(screen.getByText('Ooster mill')); await pass(20); fireEvent.click(screen.getByText('Cat mill')); await pass(110);
      expect(screen.getByRole('heading').textContent).toContain('Cat'); expect(api.stopped).toEqual(['ooster']);
    });
    test('an unknown mill: only its place shows the message, the list stays', async () => {
      open('/mills/ghost'); await pass(110); expect(screen.getByRole('alert').textContent).toBe('We do not know this mill.'); expect(screen.getByText('Cat mill')).toBeTruthy();
    });
    test('without signing in one lands at the door, and afterwards where one wanted to go', async () => {
      open('/log?month=5'); await pass(10); expect(at()).toBe('/signin?from=%2Flog%3Fmonth%3D5'); expect(api.calls).toEqual([]);
      fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jelle' } }); fireEvent.click(screen.getByRole('button')); await pass(210); expect(at()).toBe('/log?month=5');
    });
    test.each(['//elsewhere.example', 'https://elsewhere.example', '/\\\\elsewhere.example', ''])('from=%s leads to our own log', async from => {
      open('/signin?from=' + encodeURIComponent(from)); await pass(10); fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Jelle' } }); fireEvent.click(screen.getByRole('button')); await pass(210); expect(at()).toBe('/log');
    });
    test('saving: first the error, then the entry, and the list is asked again by itself', async () => {
      session.name = 'Jelle'; open('/log'); await pass(110); const box = screen.getByLabelText('Hours'), save = screen.getByRole('button');
      fireEvent.change(box, { target: { value: '90' } }); fireEvent.click(save); await pass(110); expect(screen.getByRole('alert').textContent).toContain('24'); expect(api.calls).not.toContain('add');
      api.calls.length = 0; fireEvent.change(box, { target: { value: '5' } }); fireEvent.click(save); await pass(20); expect(save.textContent).toBe('Saving'); await pass(300);
      expect(api.calls).toEqual(['add', 'log']); expect(screen.getByText('Jelle: 5 h')).toBeTruthy();
    });
    test('the page for the year is only fetched when somebody goes there', async () => {
      open('/'); await pass(10); vi.useRealTimers(); fireEvent.click(screen.getByText('Year')); expect((await screen.findByRole('heading')).textContent).toBe('Wind in 2026');
    });
    test('a guard only in the parent does not stop the loader of the child', async () => {
      const secret = vi.fn(async () => 'x'), guard = async () => { throw rr.redirect('/door'); };
      const r = rr.createMemoryRouter([{ path: '/door', element: <p>door</p> }, { path: '/', loader: guard, children: [{ path: 'in', loader: secret, element: <p>in</p> }] }], { initialEntries: ['/in'] });
      render(<rr.RouterProvider router={r} />); await pass(10); expect(screen.getByText('door')).toBeTruthy(); expect(secret).toHaveBeenCalledTimes(1);
    });
  });
}`,
        notes: [
          'With `createMemoryRouter` it needs no browser. The clock is an artificial one.',
          '13 tests run with version 6.30.6 and the same 13 with 8.5.5, plus one for middleware. All 27 passed, with React 19.3.1 and Vitest 5.1.2 in jsdom.',
          'For version 6 we only replaced the package. The routes are the same file.'
        ] },
      { label: 'Loader and query library together (sketch, not run by us)', lang: 'jsx',
        code: `const millQuery = id => queryOptions({ queryKey: ['mill', id], queryFn: ({ signal }) => api.mill(id, signal), staleTime: 60_000 });

// In the route: begin at the click, or take what is already there.
loader: ({ params }) => queryClient.ensureQueryData(millQuery(params.id)),

// In the component: stay up to date.
const { id } = useParams();
const { data: mill } = useQuery(millQuery(id));`,
        notes: [
          'Coming back to a mill, nothing has to be loaded for a minute.',
          'After an action, invalidate the key. The loader alone would take the remembered answer.'
        ] }
    ],
    demos: [
      {
        title: 'One after the other, or together?',
        intro: 'Three boxes lie inside each other, and each needs data. Set how long each one takes, and choose where it is loaded.',
        markup: `<div class="demo-controls"><label>Loaded in <select class="wf-how"><option value="effect">useEffect</option><option value="loader">loaders</option></select></label><label>Menu <input type="range" class="wf-0" min="0" max="600" step="50" value="100"></label><label>List <input type="range" class="wf-1" min="0" max="600" step="50" value="200"></label><label>Mill <input type="range" class="wf-2" min="0" max="600" step="50" value="150"></label></div>
          <div class="demo-stage"><div class="wf-rows"></div></div><p class="demo-readout wf-read" aria-live="polite"></p>`,
        css: '.wf-rows{display:grid;gap:6px}.wf-row{display:grid;grid-template-columns:3.5em 1fr;gap:8px;align-items:center}.wf-line{position:relative;height:24px;border:1px dashed #8791a7;border-radius:6px}.wf-bar{position:absolute;top:0;bottom:0;border-radius:5px;background:#60a5fa;min-width:2px}:root[data-theme="light"] .wf-bar{background:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['Menu', 'List', 'Mill'];
          function draw() {
            const ms = [0, 1, 2].map(i => +$('.wf-' + i).value), effect = $('.wf-how').value === 'effect', sum = ms.reduce((a, b) => a + b, 0), max = Math.max(...ms), all = effect ? sum : max; let from = 0;
            G.put($('.wf-rows'), ...ms.map((m, i) => { const bar = G.el('div', { class: 'wf-bar' }); bar.style.left = (effect ? from : 0) / 18 + '%'; bar.style.width = m / 18 + '%'; const row = G.el('div', { class: 'wf-row' }, G.el('span', {}, names[i]), G.el('div', { class: 'wf-line' }, bar)); from += m; return row; }));
            G.put($('.wf-read'), 'Everything is there after ' + all + ' ms. ' + (effect ? (sum > max ? 'With loaders it would be ' + max + ' ms, because all three start at the click.' : 'Only one of them needs time, so loaders would not be quicker.') : 'The slowest one decides: ' + names[ms.indexOf(max)] + '. With useEffect it would be ' + sum + ' ms.'));
          }
          ['.wf-how', '.wf-0', '.wf-1', '.wf-2'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'Choose loaders and make the list slow. Now only the slowest one matters. That is the one you should work on.'
      },
      {
        title: 'Which boxes match?',
        intro: 'Type an address of the mill site. The demo contains a small matcher and shows which boxes lie inside each other.',
        markup: `<div class="demo-controls"><label>Address <input type="text" class="rm-path" value="/mills/kat" spellcheck="false" autocomplete="off"></label><label><input type="checkbox" class="rm-in"> signed in</label></div>
          <div class="demo-stage rm-boxes"></div><p class="demo-readout rm-read" aria-live="polite"></p>`,
        css: '.rm-box{border:2px solid #8791a7;border-radius:8px;padding:8px 10px}.rm-box .rm-box{margin-top:8px;border-color:#60a5fa}.rm-box .rm-box .rm-box{border-color:#34d399}.rm-path{width:16em;max-width:100%}:root[data-theme="light"] .rm-box .rm-box{border-color:#1d4ed8}:root[data-theme="light"] .rm-box .rm-box .rm-box{border-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const tree = { path: '', shows: 'the menu', kids: [{ index: true, shows: '"Pick a mill on the left"' }, { path: 'mills', shows: 'the list', loads: 'mills', kids: [{ index: true, shows: 'a hint' }, { path: ':id', shows: 'one mill', loads: 'mill' }] }, { path: 'log', shows: 'the log', loads: 'log', members: true }, { path: 'signin', shows: 'the door' }, { path: 'year/:year', shows: 'one year', loads: 'year (code too)' }] };
          function match(route, parts) {
            const own = route.path ? route.path.split('/') : [], params = {};
            for (let i = 0; i < own.length; i++) { if (own[i][0] === ':' ? !parts[i] : own[i] !== parts[i]) return null; if (own[i][0] === ':') params[own[i].slice(1)] = parts[i]; }
            const rest = parts.slice(own.length), me = { route, params };
            if (!route.kids) return rest.length ? null : [me];
            if (!rest.length) { const idx = route.kids.find(k => k.index); return idx ? [me, { route: idx, params: {} }] : [me]; }
            for (const k of route.kids) if (!k.index) { const m = match(k, rest); if (m) return [me, ...m]; }
            return null;
          }
          function draw() {
            const raw = $('.rm-path').value.trim().split(/[?#]/)[0], found = match(tree, raw.split('/').filter(Boolean).map(p => { try { return decodeURIComponent(p); } catch (e) { return p; } }));
            if (!found) { G.put($('.rm-boxes'), G.el('p', {}, 'Nothing matches.')); G.put($('.rm-read'), 'No route for ' + (raw || 'an empty address') + '. The topmost error element shows "not found".'); return; }
            let box = null; for (const { route, params } of [...found].reverse()) { const p = Object.entries(params).map(([k, v]) => k + ' = ' + v).join(', '); box = G.el('div', { class: 'rm-box' }, G.el('b', {}, route.index ? 'index' : route.path || '/'), ' shows ' + route.shows + (p ? ' (' + p + ')' : ''), ...(box ? [box] : [])); }
            G.put($('.rm-boxes'), box); const loads = found.map(f => f.route.loads).filter(Boolean);
            G.put($('.rm-read'), found.some(f => f.route.members) && !$('.rm-in').checked ? 'The loader sends you to /signin?from=' + encodeURIComponent(raw) + '.' : found.length + ' boxes inside each other. ' + (loads.length ? 'At the click it loads ' + loads.join(' and ') + (loads.length > 1 ? ', at the same time.' : '.') : 'There is nothing to load.'));
          }
          $('.rm-path').addEventListener('input', draw); $('.rm-in').addEventListener('change', draw); draw();
        },
        read: 'Try /mills, /year/2026, /log and /mills/kat/roof. The real matcher also ranks: a fixed word wins against a parameter, whatever order you write them in.'
      }
    ],
    mistakes: [
      { wrong: 'Forgetting <Outlet /> in the parent.', right: 'Without it the child matches but is not seen.' },
      { wrong: 'useEffect in every page for its data.', right: 'A loader begins at the click, and all of them together.' },
      { wrong: '"The page is protected, there is a guard."', right: 'The server protects. The guard only shows the way.' },
      { wrong: 'A guard in the parent, and secret loaders inside.', right: 'Check in each loader, or use middleware.' },
      { wrong: 'redirect(from) without looking.', right: 'Only paths of your own, with exactly one slash.' },
      { wrong: '<a href="/mills"> inside the app.', right: '<Link> or <NavLink>, otherwise everything loads anew.' },
      { wrong: 'loader without request.signal.', right: 'Pass it on, then old questions are stopped.' }
    ],
    say: [
      'Routes are a tree that looks like the screen. The parent holds what stays and has an Outlet, in which the child appears. If only the child changes, the parent keeps its state and is not asked again.',
      'With createBrowserRouter each route can have a loader. All loaders of an address start at the click, at the same time. An effect can only begin when its component is there.',
      'A form goes to the action. It returns errors or redirects, and afterwards the loaders run again, so the page is up to date.',
      'I check the sign-in in the loader and redirect. But a guard in the parent does not stop the loaders of the children, and real protection is on the server.'
    ],
    follow: [
      ['What is the difference between Link, navigate and redirect?', 'Link is for people: a real link that one can open in a new tab and reach with the keyboard. useNavigate is for the code in a component, when something happens without a click on a link, for example after a time limit. redirect is for loaders and actions, before anything is drawn. If I can choose, I take them in this order. A button that does nothing but navigate is nearly always a link that has been dressed up wrongly.'],
      ['How do you load something slow without holding up the page?', 'I return the quick part with await and the slow one as a promise: { mill, wind: api.wind(id) }. In the component the slow part stands in Suspense with Await, or with use in React 19. Then the page appears with the quick part, and the rest follows. In version 6 one had to wrap it in defer, since version 7 this is no longer necessary. I would only do it for things below the edge of the screen, so that nothing jumps.'],
      ['How do you warn somebody who leaves a half-filled form?', 'With useBlocker: it holds the change, and I show a dialog with Stay and Leave. It only works inside the app. For closing the tab there is beforeunload, and there the browser shows its own text. But I first ask whether it is necessary. Often it is kinder to keep the draft and say nothing, because a warning that comes too often is clicked away unread.'],
      ['When would you take Next.js instead?', 'If pages should arrive finished from the server, for search engines or for a quick first picture, and if the team wants a fixed structure. React Router can do this too, in its framework mode with Vite. With an existing app behind a login, I would stay with React Router: moving costs weeks, and those who are signed in gain little by it. I would decide by who comes for the first time and how slow their phones are.'],
      ['How do you test a page with loaders?', 'With createMemoryRouter and my real routes, a false api and a start address. Then I click and look at what is on the screen. I do not test loaders one by one, except when they contain real logic, such as the check of from. This one I test with nasty addresses. And I count the calls to the api, because the question "is something asked for although nobody is signed in?" cannot be seen on the screen.']
    ],
    quiz: [
      ['Where does the child route appear?', 'In the Outlet of its parent.'],
      ['From /mills/ooster to /mills/kat: which loaders run?', 'Only the one of the mill. The list is not asked for again.'],
      ['Why are effects slower with nested components?', 'The child does not exist before the parent has finished loading, so they wait one after the other.'],
      ['What happens by itself after an action?', 'The loaders of the shown routes run again.'],
      ['The parent has a guard in its loader. Is the loader of the child called?', 'Yes, because all of them start at the same time. Only middleware runs before.'],
      ['What is dangerous about ?from=//elsewhere.example?', 'After signing in on your site, people would land on a foreign one.'],
      ['What does the file of a lazy route export?', 'Component, and if needed loader, action and ErrorBoundary.']
    ],
    takeaways: [
      'The tree looks like the screen.',
      'Parents stay, the innermost changes.',
      'Load at the click, all together.',
      'Pass the signal on.',
      'Errors stay in their box.',
      'After the action everything asks again.',
      'The guard is polite, the server is strict.',
      'Check where "from" leads.'
    ],
    related: ['react-lazy-code-splitting', 'url-driven-search-filters', 'auth-token-storage', 'rtk-query-vs-tanstack-query', 'app-router-rendering'],
    staff: [
      'Test all old addresses.',
      'One name at each branch.',
      'Set title and focus at each change, in one place.',
      'One future flag for each pull request.'
    ],
    sources: [
      ['React Router: Picking a mode', 'https://reactrouter.com/start/modes'],
      ['React Router: Routing in data mode', 'https://reactrouter.com/start/data/routing'],
      ['React Router: Data loading', 'https://reactrouter.com/start/data/data-loading'],
      ['React Router: Actions', 'https://reactrouter.com/start/data/actions'],
      ['React Router: Middleware', 'https://reactrouter.com/how-to/middleware'],
      ['React Router: Upgrading from v7', 'https://reactrouter.com/upgrading/v7'],
      ['OWASP: Unvalidated redirects and forwards', 'https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html']
    ],
    portal: {
      good: [
        'Routes are a tree like the screen: the parent stays mounted and shows the child in <Outlet/>. createBrowserRouter: all matching loaders start at the click, in parallel (effects wait one after the other: 200 vs 100 ms); pass request.signal. <Form> → action → return errors or redirect → loaders run again.',
        'Guard: check in every loader (a parent loader does not stop its children), or middleware from v7.9. ?from= only with exactly one leading slash. Real protection is on the server. lazy: () => import() per route. v8 is current; package react-router; the same code ran on 6.30 and 8.5.'
      ],
      code: { lang: 'jsx', tags: ['react router', 'data loading', 'authentication'], src: "const safe = to => (/^\\/(?![/\\\\])/.test(to ?? '') ? to : '/');          // \"//evil\" is another website\nconst members = ({ request }) => {\n  const { pathname, search } = new URL(request.url);\n  if (!session.name) throw redirect('/signin?from=' + encodeURIComponent(pathname + search));\n};\n\nconst router = createBrowserRouter([{\n  path: '/', element: <Shell />, errorElement: <Trouble />, children: [       // Shell and Mills contain <Outlet />\n    { index: true, element: <Welcome /> },\n    { path: 'mills', element: <Mills />, loader: ({ request }) => api.mills(request.signal), children: [\n      { path: ':id', element: <Mill />, errorElement: <Trouble />,\n        loader: ({ params, request }) => api.mill(params.id, request.signal) } ] },\n    { path: 'log', element: <Log />,\n      loader: async args => { members(args); return api.log(); },             // each loader checks for itself\n      action: async args => {\n        members(args);\n        const hours = Number((await args.request.formData()).get('hours'));\n        if (!(hours > 0 && hours <= 24)) return { error: 'Please between 1 and 24 hours.' };\n        await api.addLog({ hours }); return redirect('/log');                 // then the loaders run again\n      } },\n    { path: 'year/:year', lazy: () => import('./Year.jsx') },                 // exports loader and Component\n  ],\n}]);\n// <RouterProvider router={router} />" }
    }
  });
})();
