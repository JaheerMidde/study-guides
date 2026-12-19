registerGuide("react-router-v6", {
  id: "react-router-v6",
  track: "redux",
  order: 5,
  level: "Medium",
  title: "React Router v6: nested routes, loaders and actions, protected routes and lazy routes",
  concepts: ["routing", "react router", "data loading", "code splitting", "authentication"],
  goal: "You will be able to set up routes that share a layout, load data before a page appears, save a form with an action, keep signed-out visitors away from private pages, and download a page's code only when it is needed.",
  expects: "The interviewer wants to hear how nested routes map to nested layouts with `Outlet`, why loaders are faster than fetching in an effect, and that a protected route is a convenience for users while real security is on the server.",
  ask: [
    "How do nested routes and Outlet work?",
    "Why load data in a loader instead of useEffect?",
    "How do you protect a route?",
    "How do you load a page's code only when it is visited?"
  ],
  words: [
    ["Route", "A rule that connects a URL to what is shown on the screen."],
    ["Client-side routing", "Changing the page without asking the server for a whole new document."],
    ["Nested route", "A route inside another, so the child is shown inside the parent's layout."],
    ["Layout route", "A parent route that shows shared parts, such as a menu."],
    ["Outlet", "The place in the parent where the child route appears."],
    ["Index route", "The child shown when the URL matches the parent exactly."],
    ["URL parameter", "A changing part of the path, such as `:id` in `/products/:id`."],
    ["Loader", "A function that gets data for a route before it is shown."],
    ["Action", "A function that handles a form submission for a route."],
    ["Redirect", "Sending the user to another URL."],
    ["Protected route", "A route that only signed-in users should see."],
    ["Lazy route", "A route whose code is downloaded when it is first needed."]
  ],
  like: [
    "A building with a reception desk",
    "Everyone walks through the same entrance hall. The sign on the wall stays, and only the room behind the door changes. The receptionist checks your badge for private floors and has your documents ready before you reach the room.",
    [
      ["The entrance hall", "The layout route."],
      ["The doorway to the room", "`Outlet`."],
      ["Checking the badge", "A loader that redirects signed-out visitors."],
      ["Documents ready on arrival", "Data loaded before the page is shown."],
      ["Opening a floor only when someone visits", "A lazy route."]
    ]
  ],
  flow: [
    "1. The user clicks a link",
    "2. The router finds the matching routes, from parent to child",
    "3. Their loaders run at the same time",
    "4. The parent layout stays, and `Outlet` shows the child",
    "5. A form action saves changes, and the loaders run again"
  ],
  who: ["match", "load together", "layout stays", "outlet changes", "refresh after save"],
  read: "The URL decides which routes match. Parents keep their layout, the child appears in the `Outlet`, and data starts loading when you click, not after the page has been drawn.",
  explain: [
    "In a single-page app, the router watches the URL and shows the matching components. Nested routes follow the way screens are built. An account area has a side menu that stays, while the middle changes between orders and settings. You describe this with a parent route that shows the menu and an `<Outlet />`, and child routes that fill the outlet. Since the parent stays mounted, it keeps its scroll position and state.",
    "Version 6.4 added data routers, created with `createBrowserRouter`. A route can have a `loader`, which runs when navigation starts. This is faster than fetching in `useEffect`, because an effect can only begin after the code is downloaded and the component has rendered. With nested components, effects also run one after another, while loaders for matching routes run at the same time. An `action` handles a form submission. After it finishes, the router runs the loaders again, so the screen shows the new data.",
    "To protect pages, check the session in a loader and `throw redirect('/login')` if there is none, or wrap the routes in a component that shows `<Navigate>`. Remember the purpose: this gives users a good experience. It does not protect data, because anyone can read the JavaScript. The server must check every request. Finally, the `lazy` option downloads a route's code on the first visit, which keeps the first load small. React Router 7 continues the same ideas. Its package is now `react-router`, and upgrading from the latest version 6 is designed to be gradual."
  ],
  steps: [
    ["Draw the layout tree", "Write which parts stay and which change, then make parents for the parts that stay.", "The route tree should look like the screen."],
    ["Create the router", "`createBrowserRouter([{ path: '/', element: <Shell />, children: [...] }])`.", "This type of router supports loaders and actions."],
    ["Place the outlet", "Put `<Outlet />` in each layout where the child should appear.", "If you forget it, the child route matches but nothing is shown."],
    ["Load data with a loader", "`loader: ({ params, request }) => getOrder(params.id, request.signal)` and read it with `useLoaderData()`.", "Loading starts on the click, and `signal` cancels it if the user leaves."],
    ["Save with an action", "Use `<Form method='post'>` and an `action` that saves, then returns errors or redirects.", "The router refreshes the loader data for you."],
    ["Guard and split", "Check the session in a loader of the parent route, and add `lazy` to large pages.", "One guard covers all children, and visitors download less code."]
  ],
  detail: {
    gives: "Faster navigation, shared layouts without repeated code, and one clear place for each page's data.",
    not: "A protected route is not security. Hiding a page does not protect the API behind it."
  },
  tables: [
    {
      at: 4,
      title: "Fetching in an effect or in a loader",
      head: ["", "`useEffect`", "Loader"],
      rows: [
        ["Starts", "After the component has rendered", "When navigation starts"],
        ["Nested pages", "Often one after another", "At the same time"],
        ["Loading state", "Written in each component", "`useNavigation()` in one place"],
        ["Errors", "Your own state", "The nearest `errorElement`"],
        ["After saving", "You must refetch", "The loaders run again"]
      ],
      note: "You can also use a query cache inside a loader, so that data is reused between visits."
    }
  ],
  more: {
    4: {
      how: "Why starting together matters. Times in milliseconds:",
      lang: "js",
      code: "const code = 200, layoutData = 300, pageData = 400;\nconst effects = code + layoutData + pageData;        // each waits for the one before\nconst loaders = Math.max(code, layoutData, pageData); // all start on the click\nconsole.log('effects: ' + effects + ' ms, loaders: ' + loaders + ' ms');",
      out: "effects: 900 ms, loaders: 400 ms",
      see: "The work is the same. Only the starting time changed."
    }
  },
  staff: [
    "Once you're comfortable with loaders, load slow, less important data without waiting: return a promise and show it with `Await` inside `Suspense`.",
    "Give each section its own `errorElement`, so one broken page does not remove the whole layout.",
    "Combine loaders with a query cache: the loader makes sure the data is there, and the component subscribes to updates.",
    "Plan for lazy files that disappear after a new release. Catch the failed download and reload the page once."
  ],
  deeper: {
    titles: ["Showing slow data later", "Errors for each section", "Loaders with a query cache", "Missing files after a release"],
    next: ["react-lazy-code-splitting", "rtk-query-vs-tanstack-query", "instant-back-forward"]
  },
  practice: {
    title: "Design the routes for an account area",
    after: 3,
    points: [
      ["Layout", "`/account` with a side menu and an outlet."],
      ["Children", "Index page, `orders`, `orders/:id`, `settings`."],
      ["Guard", "One loader on `/account` protects them all."]
    ]
  },
  senior: {
    layers: {
      title: "Routing problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["The child page is empty", "No `<Outlet />` in the parent", "Add it to the layout"],
        ["A 404 after refreshing `/orders/7`", "The server only knows `/`", "Serve `index.html` for app routes"],
        ["Private page is visible for a moment", "The check runs in an effect", "Check in a loader before showing it"],
        ["The whole page reloads on a click", "`<a href>` used for an internal link", "Use `<Link>`"],
        ["Any website can be the redirect target after login", "The return address is not checked", "Allow only paths inside your own site"]
      ],
      note: "The refresh problem appears only after deployment, so test it there."
    },
    groups: [["Useful pieces", [
      ["`useNavigation()`", "Tells you if a navigation or submission is in progress."],
      ["`useFetcher()`", "Runs a loader or an action without changing the page, such as a like button."],
      ["`useSearchParams()`", "Reads and changes the part of the URL after `?`."]
    ]]],
    measure: ["Time from click to useful content.", "Size of the JavaScript for the first page."],
    code: {
      lang: "js",
      src: "const safe = (to) => (to && to.startsWith('/') && !to.startsWith('//') && !to.includes('\\\\') ? to : '/');\nconsole.log(safe('/orders'), safe('https://evil.example'), safe('//evil.example'));",
      see: "`/orders / /`. Only paths inside your own site are accepted as a return address."
    },
    add: "A strong answer explains nested layouts with Outlet, loaders that start on navigation and run together, actions that refresh data, guards that run before the page is shown, server checks for real security, and lazy routes."
  },
  sources: [
    ["React Router v6: Feature Overview", "https://reactrouter.com/6.30.1/start/overview"],
    ["React Router v6: loader", "https://reactrouter.com/6.30.1/route/loader"],
    ["React Router v6: lazy", "https://reactrouter.com/6.30.1/route/lazy"]
  ],
  code: `import {
  createBrowserRouter, Form, Link, Outlet, redirect,
  RouterProvider, useActionData, useLoaderData, useNavigation,
} from 'react-router-dom';

// Runs before any page under /account is shown
async function requireUser({ request }) {
  const user = await getCurrentUser(request.signal);
  if (!user) {
    const from = new URL(request.url).pathname;
    throw redirect('/login?from=' + encodeURIComponent(from));
  }
  return user;
}

function AccountLayout() {
  const user = useLoaderData();
  const { state } = useNavigation();
  return (
    <>
      <nav>Hello {user.name} <Link to="orders">Orders</Link> <Link to="settings">Settings</Link></nav>
      <main aria-busy={state === 'loading'}>
        <Outlet />          {/* the child route appears here */}
      </main>
    </>
  );
}

async function saveSettings({ request }) {
  const form = await request.formData();
  const email = String(form.get('email'));
  if (!email.includes('@')) return { error: 'Please enter a valid email.' };
  await updateEmail(email);   // the server checks the user again here
  return { ok: true };        // the loaders now run again
}

function Settings() {
  const result = useActionData();
  const { state } = useNavigation();
  return (
    <Form method="post">
      <label>Email <input name="email" type="email" /></label>
      {result?.error && <p role="alert">{result.error}</p>}
      <button disabled={state === 'submitting'}>Save</button>
    </Form>
  );
}

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    path: '/account',
    element: <AccountLayout />,
    loader: requireUser,
    errorElement: <p>Something went wrong.</p>,
    children: [
      { index: true, element: <p>Welcome back.</p> },
      { path: 'settings', element: <Settings />, action: saveSettings },
      // The orders file exports { Component, loader } and is downloaded on first visit
      { path: 'orders', lazy: () => import('./routes/orders') },
    ],
  },
]);

export const App = () => <RouterProvider router={router} />;`,
  walk: [
    "`requireUser` is the loader of the parent route. Without a user it throws a redirect, so the private layout is never shown.",
    "`AccountLayout` stays on the screen, and only the content of `Outlet` changes.",
    "The action validates the form. It returns an error to show, or saves and lets the loaders run again.",
    "`useNavigation` gives one loading and submitting state, which prevents double submits.",
    "`lazy` downloads the orders page, with its own loader, on the first visit."
  ],
  blocks: {
    main: ["jsx", "Nested account routes with a guard, an action and a lazy page"],
    intro: "How a URL is matched, in a very small version:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Matching a path with a parameter",
        src: "function match(pattern, path) {\n  const a = pattern.split('/').filter(Boolean), b = path.split('/').filter(Boolean);\n  if (a.length !== b.length) return null;\n  const params = {};\n  for (let i = 0; i < a.length; i++) {\n    if (a[i].startsWith(':')) params[a[i].slice(1)] = b[i];\n    else if (a[i] !== b[i]) return null;\n  }\n  return params;\n}\nconsole.log(match('/orders/:id', '/orders/7'));\nconsole.log(match('/orders/:id', '/settings'));",
        out: "{ id: '7' }\nnull",
        notes: ["Parameters are always text. Convert them if you need a number."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "user", label: "Signed in? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "page", label: "Visit (0 = /login, 1 = /account, 2 = /account/orders)", min: 0, max: 2, value: 2 }
    ],
    run: v => {
      if (v.page === 0) return "The login page is shown. No check is needed.";
      if (!v.user) return "The parent loader runs first and <b style='color:#facc15'>redirects to /login</b>. The private page is never shown.";
      return v.page === 1 ? "The layout is shown with the <b>index route</b> in the outlet." : "The layout stays, the orders code is downloaded if needed, and <b style='color:#4ade80'>orders appear in the outlet</b>.";
    }
  },
  exercises: [
    ["Empty page", "`/account/orders` shows the menu but no orders. What is the first thing to check?", "Where do children appear?", "Whether the account layout contains `<Outlet />`."],
    ["Real security", "A candidate says 'The admin page is safe because the route redirects'. What is missing?", "Who can call the API?", "Anyone can call the API directly. The server must check the user's permissions on each request."],
    ["Choose the tool", "A like button should save without leaving the page. Which hook?", "No navigation is needed.", "`useFetcher`. It calls the action and keeps the user on the page."]
  ],
  myths: [
    ["A protected route protects the data.", "It only controls what is shown. The server protects the data."],
    ["Loaders need a server.", "In a data router they run in the browser. They only need a framework setup to run on the server."],
    ["Nested routes are only for long URLs.", "They are for nested layouts. A layout route does not even need its own path."],
    ["`<a href>` and `<Link>` do the same.", "An ordinary link reloads the whole page. `Link` changes the route without a reload."],
    ["Lazy routes make every page faster.", "They make the first load smaller. The first visit to a lazy page has to download its code."]
  ],
  mistakes: [
    "Forgetting `<Outlet />`.",
    "Checking the login in an effect, so the private page is visible for a moment.",
    "Relying on the client for security.",
    "Not configuring the server to return the app for deep links."
  ],
  say: "In React Router, nested routes follow the layout of the screen. A parent route shows the shared parts and an Outlet, and child routes appear in that outlet, so the menu stays while the content changes. With a data router I give routes loaders. They start when the user clicks and run at the same time for all matching routes, which is faster than fetching in effects, where each request waits for the component above it. Actions handle form submissions, and afterwards the router runs the loaders again, so the data is fresh. For protected pages I check the session in the parent's loader and throw a redirect to login, so the private page is never shown, even briefly. That's only user experience, though. The server must check permissions on every request. For large pages I use lazy, which downloads the code on the first visit. And I make sure the server returns the app for deep links, otherwise a refresh gives a 404.",
  follow: [
    "If the team uses version 7, mention that the same concepts continue there.",
    ["How do you send users back after login?", "Save the path in the URL, and accept only paths inside your own site."],
    ["How do you show a loading bar?", "Read `useNavigation().state` in the root layout."],
    ["Where do filters belong?", "In the search parameters, so they survive a refresh and can be shared."],
    ["What happens if a loader throws an error?", "The nearest `errorElement` is shown, and the layouts above it stay."]
  ],
  check: [
    ["What does Outlet do?", "It marks where the child route appears in the parent's layout."],
    ["When does a loader start?", "When navigation starts, before the page is shown."]
  ],
  quiz: [
    ["What runs after a successful action?", "The loaders run again, so the data is refreshed."],
    ["What is an index route?", "The child shown when the URL matches the parent exactly."],
    ["Why is a route guard not enough for security?", "The API can be called directly, so the server must check each request."],
    ["What does the `lazy` option do?", "It downloads the route's code when the route is first visited."]
  ],
  keys: [
    "Parents hold layouts. Children appear in `Outlet`.",
    "Loaders start on navigation and run together.",
    "Actions save, and then loaders refresh.",
    "Guards help users. The server protects data."
  ],
  moreKeys: ["Use `lazy` for large pages.", "Serve the app for deep links."],
  rule: "The URL picks the page, the loader has the data ready, and the server holds the key.",
  portal: {
    good: [
      "Nested routes share a layout through `<Outlet />`. Loaders start on navigation and run in parallel. Actions save and then refresh the loaders.",
      "Guard with a parent loader that throws `redirect('/login')`, and check permissions on the server as well.",
      "Use `lazy` to download a page's code on its first visit."
    ],
    code: { lang: "jsx", tags: ["routing", "react router"], src: "{ path: 'account', element: <Layout />, loader: requireUser,\n  children: [{ path: 'orders', lazy: () => import('./routes/orders') }] }" }
  }
});
