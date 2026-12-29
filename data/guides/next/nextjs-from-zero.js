(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('nextjs-from-zero', {
    schema: 3,
    id: 'nextjs-from-zero',
    track: 'next',
    order: 1,
    level: 'Easy',
    title: 'Next.js from zero: what it adds to React, the App Router and its file conventions',
    concepts: ['nextjs', 'app router', 'routing', 'react', 'file conventions'],
    verified: '2026-12-29',
    goal: 'After this guide you know what Next.js adds to React, where each file belongs, and what runs on the server and what in the browser.',
    ask: ['What does Next.js give you that **React alone** does not?', 'How do **folders and file names** become addresses and screens?', 'What is the difference between a **server component** and a **client component**?', 'When is a page prepared at **build time**, and when for each **request**?'],
    plain: 'I know React. What is Next.js, and how is such a project built?',
    start: {
      know: 'You can write React components with props and state, and you know `async` and `await`.',
      need: 'You do not have to install anything. If you want to try it, you need Node.js 20.9 or newer and `npx create-next-app@latest`.'
    },
    words: [
      ['Framework', 'A finished structure in which you put your own code.'], ['Route', 'An address in your app, such as `/products`.'], ['page.tsx', 'The file that makes a page out of a folder.'], ['layout.tsx', 'The frame around pages, for example with the menu.'], ['Dynamic segment', 'A part of the address that can change, such as `[id]`.'], ['Server Component', 'A component that runs only on the server.'], ['Client Component', 'A component that also runs in the browser.'], ['Hydration', 'The browser loads the code and makes finished HTML clickable.'], ['Server Action', 'A function on the server that a form can call directly.'],
      ['generateStaticParams', 'Tells Next.js during the build which pages of a dynamic folder it should prepare.'],
      ['Proxy', 'A function that runs before a request reaches a page. Its older name is middleware.']
    ],
    big: [
      'React only draws components. For a real website you need more: several addresses, HTML for search engines, loading data, small images, a server. You would have to choose and connect all these parts yourself. **Next.js brings them along.**',
      { table: { title: 'What you get', head: ['You need', 'React alone', 'Next.js'], rows: [['Several pages', 'Add a library', 'Create a folder'], ['Finished HTML at the start', 'Build it yourself', 'Built in'], ['Loading data', '`useEffect` in the browser', '`await` on the server'], ['A server for forms', 'A second project', 'Server Actions'], ['Small images and fonts', 'Do it by hand', '`next/image`, `next/font`']] } },
      { figure: 'way' }
    ],
    lesson: [
      {
        title: 'Folders become addresses',
        body: [
          { word: ['Framework', 'With React you call a library. With Next.js it is the other way round: Next.js calls your files.'] },
          { word: ['Route', 'You do not write a list of addresses. The folders in `app/` are the list.'] },
          { word: ['page.tsx', 'A folder becomes an address only when this file is in it.'] },
          { figure: 'tree' },
          { word: ['Dynamic segment', 'A folder in square brackets fits every value. `app/products/[id]` works for `/products/1`, `/products/2` and so on.'] },
          { lines: { title: 'app/products/[id]/page.tsx', lang: 'tsx', rows: [
            ['export default async function ProductPage({ params }) {', 'Next.js calls this function and passes the values from the address.'],
            ['  const { id } = await params;', '`params` is a promise since version 15. So you need `await`.'],
            ['  return <h1>Product {id}</h1>;', 'For `/products/7`: "Product 7".'],
            ['}', 'The end.']
          ] } },
          { demo: 0 },
          { think: { q: 'You create `app/about/info.tsx`. Does `/about/info` work now?', a: 'No. Only `page.tsx` makes an address. For `/about/info` you need `app/about/info/page.tsx`. So you can put other files next to your pages without any risk.' } }
        ]
      },
      {
        title: 'The special files',
        body: [
          { word: ['layout.tsx', 'It gets `children` and puts something around them. It stays when the user goes from one page to the next one, with its state.'] },
          { table: { title: 'File names that Next.js knows', head: ['File', 'Task'], rows: [['`page.tsx`', 'The content of an address'], ['`layout.tsx`', 'The frame around it'], ['`loading.tsx`', 'Is shown while the page is waiting'], ['`error.tsx`', 'Is shown when something goes wrong'], ['`not-found.tsx`', 'Is shown when you call `notFound()`'], ['`route.ts`', 'Answers with data, not with a page']] } },
          'The layout directly in `app/` is required. It contains `<html>` and `<body>`. Layouts in subfolders sit inside it.',
          'For going from page to page, use `<Link href="/about">`. It changes only the part that is different, and does not load the whole page again.',
          { think: { q: 'The menu should be on every page. In which file do you put it?', a: 'In `app/layout.tsx`. Every page sits inside it.' } }
        ]
      },
      {
        title: 'More folder names with a meaning',
        body: [
          'Brackets and other signs in a folder name tell Next.js what to do with it. You will see these in every larger project:',
          { table: { title: 'Signs in folder names', head: ['Name', 'Meaning', 'Example'], rows: [
            ['`[id]`', 'exactly one part of the address', '`/products/7`'],
            ['`[...path]`', 'one part or more. You get a list.', "`/docs/react/hooks` gives `['react', 'hooks']`"],
            ['`[[...path]]`', 'the same, but also with no part at all', '`/docs` works as well'],
            ['`(shop)`', 'a **group**: does not appear in the address', '`app/(shop)/cart/page.tsx` is `/cart`'],
            ['`_parts`', 'private: never becomes an address', 'a place for your components']
          ] } },
          'Three dots inside brackets are called **catch-all**, because the folder catches everything that comes after it. It fits for documentation or a menu whose depth you do not know.',
          'What is a group good for? Two parts of the site need different frames. Put the shop into `(shop)` and the login into `(auth)`. Each group gets a `layout.tsx` of its own, and the addresses stay short.',
          'There is also a cousin of the layout: `template.js` (or `.tsx`). It also gets `children`. The difference: a layout **stays** when you change the page, and a template is created **again** each time.',
          { table: { title: 'Layout or template?', head: ['', '`layout.tsx`', '`template.tsx`'], rows: [
            ['Going to the next page', 'stays', 'is built again'],
            ['Its state, for example an open menu', 'is kept', 'is lost'],
            ['Effects run', 'once', 'at each page'],
            ['Good for', 'menu, frame, nearly everything', 'an animation when the page appears, counting page views']
          ] } },
          { think: { q: 'Two groups `(a)` and `(b)` both contain `about/page.tsx`. What happens?', a: 'Both would become `/about`. Next.js stops with an error, because the group names do not count in the address.' } }
        ]
      },
      {
        title: 'Server and client components',
        body: [
          'This is the most important idea of today\'s Next.js, and nearly every interview asks about it.',
          { word: ['Server Component', 'The normal case. It runs on the server, and only its result goes to the browser. Its code does **not**.'] },
          { word: ['Client Component', 'It begins with `\'use client\'`. You need it as soon as something should react to the user.'] },
          { table: { title: 'Who can do what?', head: ['', 'Server', 'Client'], rows: [['`await` data or a database', 'Yes', 'No'], ['Use secret keys', 'Yes', '**Never**'], ['`useState`, `useEffect`', 'No', 'Yes'], ['`onClick`, `onChange`', 'No', 'Yes'], ['Code in the browser', 'None', 'Yes']] } },
          { word: ['Hydration', 'Client components are also drawn on the server first, so that the user sees something at once. Then the browser loads their code, and the buttons begin to work.'] },
          { figure: 'sides' },
          'Keep the client part small. Do not put `\'use client\'` at the top of the page but only in the file with the button. All files that a client component imports also go to the browser.',
          { demo: 1 },
          { think: { q: 'Why may a secret key never be in a client component?', a: 'Its code goes to the browser, and everybody can read it there.' } }
        ]
      },
      {
        title: 'Loading data',
        body: [
          'A server component can simply wait for its data. You need no `useEffect` and no state for it:',
          { lines: { title: 'app/products/page.tsx', lang: 'tsx', rows: [
            ['export default async function Products() {', 'The component may be `async`. This works only on the server.'],
            ["  const res = await fetch('https://api.example.com/products');", 'Runs on the server. The browser does not see this address.'],
            ['  const products = await res.json();', 'Read the data.'],
            ['  return <ul>{products.map(p => <li key={p.id}>{p.name}</li>)}</ul>;', 'The browser gets the finished list.'],
            ['}', 'The end.']
          ] } },
          'If one part is slow, put it into a component of its own and wrap it in `Suspense`. Then the rest of the page does not have to wait:',
          { lines: { lang: 'tsx', rows: [
            ['<Suspense fallback={<p>Loading…</p>}>', 'Show this text first.'],
            ['  <Reviews />', 'As soon as it is ready, the server sends it later.'],
            ['</Suspense>', 'The end.']
          ] } },
          { think: { q: 'Is there still a reason to load data in the browser?', a: 'Yes, for data that changes while the user is on the page, such as suggestions while typing.' } }
        ]
      },
      {
        title: 'At the build or at the request?',
        body: [
          'Next.js can prepare HTML before anybody visits the page. This is very fast, because the server only has to send a finished file.',
          { table: { title: 'Two times', head: ['When', 'Good for', 'Example'], rows: [['**At the build**', 'The same for everybody', 'About us, a blog article'], ['**At the request**', 'Personal or always new', 'My orders, free seats']] } },
          'In a new project (`cacheComponents: true` in the settings), **one page can mix both**. The fixed part is prepared as a shell. Everything in `Suspense` that is not cached comes at the request.',
          { lines: { title: 'Saying that a result may be stored', lang: 'ts', rows: [
            ['async function getProducts() {', 'A function on the server.'],
            ["  'use cache';", 'Next.js may store the result.'],
            ["  cacheLife('hours');", 'It is renewed about once an hour.'],
            ['  …', 'Load the data here.'],
            ['}', 'The end.']
          ] } },
          'Older projects without this setting have other rules. So look into the file `next.config.ts` first.',
          { think: { q: 'A page shows the logged-in user\'s name. Can it be prepared during the build?', a: 'The frame of the page can. The name cannot, because nobody is logged in during the build. Put this part into `Suspense`.' } }
        ]
      },
      {
        title: 'Preparing pages with an id',
        body: [
          '`/about` is one page, so Next.js can prepare it during the build. But `/products/[id]`? Next.js does not know which ids exist. You have to tell it.',
          { word: ['generateStaticParams', 'A function with exactly this name in the file of the page. Next.js calls it **during the build**. It returns a list, and one page is prepared for each entry.'] },
          { lines: { title: 'app/products/[id]/page.tsx', lang: 'tsx', rows: [
            ['export async function generateStaticParams() {', 'The name is fixed. Next.js looks for it.'],
            ['  const products = await getPopularProducts();', 'Ask the database, now while the build runs.'],
            ['  return products.map(p => ({ id: p.id }));', "`[{ id: '1' }, { id: '2' }]`. The key `id` is the name in the brackets, and the value must be text."],
            ['}', 'The end.']
          ] } },
          'You do not need all of them. With 100,000 products, prepare the 200 that are visited most. The others are made at their first visit. That keeps the build short.',
          'In a project with `cacheComponents`, the list must contain at least one entry. Next.js uses it to check that the page can be prepared at all.',
          { think: { q: 'What happens if someone asks for `/products/abc`, which does not exist?', a: 'Next.js calls your page with this id. Your code finds nothing and calls `notFound()`. So the check in the page is always necessary.' } }
        ]
      },
      {
        title: 'Forms with Server Actions',
        body: [
          { word: ['Server Action', 'You write a function with `\'use server\'` and give it to the form. Next.js builds the connection to the server for you.'] },
          { lines: { title: 'app/contact/actions.ts', lang: 'ts', rows: [
            ["'use server';", 'The functions in this file run only on the server.'],
            ['export async function send(formData) {', 'Gets all fields of the form.'],
            ["  const email = String(formData.get('email') ?? '');", 'Read one field.'],
            ["  if (!email.includes('@')) throw new Error('Wrong email');", 'Always check on the server too.'],
            ['  await save(email);', 'Store it.'],
            ['}', 'The end.']
          ] } },
          { lines: { title: 'In the page', lang: 'tsx', rows: [
            ['<form action={send}>', 'The function takes the place of an address.'],
            ['  <input name="email" type="email" />', 'The `name` is important.'],
            ['  <button>Send</button>', 'Sends the form.'],
            ['</form>', 'The end.']
          ] } },
          { callout: { kind: 'warn', title: 'An action is open to everybody', paras: ['Anybody can send a request to it, also without your form. So check in the function who is asking, and whether the data is right.'] } },
          { think: { q: 'The delete button is visible only to admins. Is the action behind it safe?', a: 'No. A hidden button protects nothing. The action itself must check whether the user is an admin.' } }
        ]
      },
      {
        title: 'Before the page: the proxy',
        body: [
          'Sometimes something should happen **before** any page is chosen: send an old address to a new one, or lead a visitor without a login to the login page.',
          { word: ['Proxy', 'A file `proxy.ts` beside the folder `app`. Until version 15 it was called `middleware.ts`, and you will still find this name in many projects and articles.'] },
          { lines: { title: 'proxy.ts', lang: 'ts', rows: [
            ["import { NextResponse } from 'next/server';", 'Helps you to build answers.'],
            ['export function proxy(request) {', 'Runs for each matching request.'],
            ["  const loggedIn = request.cookies.has('session');", 'Is there a login cookie at all?'],
            ['  if (!loggedIn) {', 'If not:'],
            ["    return NextResponse.redirect(new URL('/login', request.url));", 'Send the visitor to the login.'],
            ['  }', 'If there is one, nothing happens, and the page is made as usual.'],
            ['}', 'The end.'],
            ["export const config = { matcher: '/account/:path*' };", 'Only for addresses that begin with `/account`. Otherwise it would run for every picture too.']
          ] } },
          'It only looks whether a cookie **exists**, not whether it is valid. So this is comfort for the visitor and no protection. The real check goes where the data is read: in the page and in each Server Action.',
          'And keep it quick. Whatever it does is added to **every** request that fits.',
          { think: { q: 'Someone writes a cookie `session=abc` by hand and opens `/account`. What do they see?', a: 'The proxy lets them through. Then the page asks for the session, finds none, and leads to the login. If the page did not check, it would be a hole.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Two ways to order a project', body: [
        'You will also see projects with the folder `pages/`. This is the older Pages Router with functions like `getServerSideProps`. It still works. New projects use the App Router with the folder `app/`.'
      ] },
      { title: 'Environment variables', body: [
        'Secret values belong in `.env.local`. Only names that begin with `NEXT_PUBLIC_` get into the browser. They are fixed at the **build**, so a later change needs a new build.'
      ] },
      { title: 'Server inside client', body: [
        'A client component cannot import a server component. But it can receive one as `children`. For example, a menu that opens and closes is a client component, and its content comes from the server.'
      ] },
      { title: 'dev and build are different', body: [
        '`npm run dev` is for working. `npm run build` and `npm start` show what users get. Test the second one too, because some mistakes appear only during the build.'
      ] }
    ],
    walk: [
      'A small but complete shop page. Server and client work together here:',
      { code: { label: 'app/products/[id]/page.tsx (server)', lang: 'tsx', src: "import { notFound } from 'next/navigation';\nimport { AddButton } from './add-button';\nimport { getProduct } from '@/lib/products';\n\nexport async function generateMetadata({ params }) {\n  const product = await getProduct((await params).id);\n  return { title: product?.name ?? 'Not found' };\n}\n\nexport default async function ProductPage({ params }) {\n  const { id } = await params;\n  const product = await getProduct(id);\n  if (!product) notFound();\n\n  return (\n    <main>\n      <h1>{product.name}</h1>\n      <p>{product.price} INR</p>\n      <AddButton id={product.id} />\n    </main>\n  );\n}", notes: [
        '**`generateMetadata`** sets the title of the browser tab and for search engines.',
        '**`notFound()`** shows `not-found.tsx`.',
        '**`AddButton`** is the only part that reacts to clicks.'
      ] } },
      { code: { label: 'app/products/[id]/add-button.tsx (client)', lang: 'tsx', src: "'use client';\nimport { useState } from 'react';\n\nexport function AddButton({ id }: { id: string }) {\n  const [count, setCount] = useState(0);\n  return (\n    <button data-product={id} onClick={() => setCount(c => c + 1)}>\n      Add to cart ({count})\n    </button>\n  );\n}", notes: [
        '**`\'use client\'`** is the first line.',
        '**Only this small file** goes to the browser, not the whole page.'
      ] } }
    ],
    mistakes: [
      { wrong: '`\'use client\'` at the top of every file, because then everything works.', right: 'Then all the code goes to the browser. Use it only where something reacts to the user.' },
      { wrong: 'Client components run only in the browser.', right: 'Their first HTML is also made on the server. So `window` does not exist there.' },
      { wrong: 'Reading `params.id` without `await`.', right: '`params` is a promise. Write `const { id } = await params;`.' },
      { wrong: 'Trusting a Server Action, because only my form calls it.', right: 'Anybody can call it. Check the user and the data.' },
      { wrong: 'A normal `<a>` for links inside the app.', right: 'It loads the whole page again. Use `<Link>`.' },
      { wrong: 'Protecting a page only in `proxy.ts`.', right: 'Check the login again where the data is read. The proxy only sees that a cookie exists.' },
      { wrong: 'Preparing all 100,000 products during the build.', right: 'Only the popular ones in `generateStaticParams`. The others are made at the first visit.' }
    ],
    say: [
      'Next.js is a framework around React. It brings routing, server rendering, data fetching, Server Actions, and help with images and fonts. The folders in app become the addresses, and page, layout, loading and error are special files.',
      'Components are server components by default. They can wait for data, and their code does not go to the browser. As soon as I need state or a click, I write use client, and I keep this part small.',
      'What is the same for everybody is prerendered at build time. Personal or always new data is rendered at request time. With Suspense, one page can have both.'
    ],
    follow: [
      ['When do you use a route handler and not a Server Action?', 'When something outside of my own pages calls: another app or a webhook. For my own forms, the action is simpler.'],
      ['What is the difference between a layout and a page?', 'The page is the content of one address. The layout wraps several pages and stays when the user changes between them.'],
      ['Do you always need Next.js for React?', 'No. For an app behind a login that does not need search engines, Vite and React are often simpler.'],
      ['How can a server component be inside a client component?', 'As `children`. The page puts both together, and the client component only shows what it has got.'],
      ['What is the difference between a layout and a template?', 'A layout stays with its state when the page changes. A template is built again at each page, so its effects run again.'],
      ['What is `generateStaticParams` for?', 'It tells Next.js during the build which values a dynamic folder has, so that these pages are prepared in advance.']
    ],
    quiz: [
      ['Which file makes the address `/about`?', '`app/about/page.tsx`.'],
      ['What does `app/blog/[slug]/page.tsx` fit?', 'Every address such as `/blog/anything`.'],
      ['You need `useState`. Which line do you add?', "`'use client'` as the first line of the file."],
      ['Where does the code of a server component run?', 'Only on the server.'],
      ['Which file is shown while a page is loading?', '`loading.tsx`.'],
      ['Which environment variables reach the browser?', 'Only those that begin with `NEXT_PUBLIC_`.'],
      ['Does `(shop)` appear in the address?', 'No. It is a group, only for sorting files and for a layout of its own.'],
      ['What was `proxy.ts` called before version 16?', '`middleware.ts`.']
    ],
    takeaways: [
      'Next.js is React plus everything that a website needs.',
      'Folder plus `page.tsx` is an address.',
      'Server components are the normal case. `\'use client\'` only for state and events.',
      'Load data with `await` on the server, slow parts in `Suspense`.',
      'Prepare what is the same for all, and wait for the request with the rest.',
      'Check the user and the data in every Server Action.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 110', title: 'The way of a page',
        desc: 'The server runs the components and sends finished HTML. The browser shows it, then loads the code for the clickable parts.',
        caption: 'The user sees the page before the JavaScript is there.',
        svg: `${B(6, 18, 104, 66, 'f-blue', 'server', 'makes HTML')}${B(128, 18, 104, 66, 'f-green', 'browser', 'shows it')}${B(250, 18, 104, 66, 'f-yellow', 'code', 'clicks work')}${A('M112 51 H124')}${A('M234 51 H246')}`
      },
      {
        id: 'tree', viewBox: '0 0 360 230', title: 'From the folder to the address',
        desc: 'app/page.tsx is /. app/about/page.tsx is /about. app/products/page.tsx is /products. app/products/[id]/page.tsx is /products/7.',
        caption: 'Every page.tsx is one address. [id] fits every value.',
        svg: [['page.tsx', '/'], ['about/page.tsx', '/about'], ['products/page.tsx', '/products'], ['products/[id]/page.tsx', '/products/7']].map(([a, b], i) => B(6, 8 + i * 54, 212, 44, 'f-blue', a) + A(`M222 ${30 + i * 54} H242`) + B(246, 8 + i * 54, 108, 44, 'f-green', b)).join('')
      },
      {
        id: 'sides', viewBox: '0 0 360 190', title: 'A page with one clickable part',
        desc: 'The product page is a server component. In it lies the AddButton, a client component. Only its code goes to the browser.',
        caption: 'Only the yellow part sends its code to the browser.',
        svg: `<rect class="f-blue" x="6" y="6" width="348" height="178" rx="10"/>${T(24, 32, 'page.tsx (server)', 'd-bold')}${T(24, 62, 'name, price, text', 'd-text')}${B(70, 92, 220, 70, 'f-yellow', 'AddButton', "'use client'")}`
      }
    ],
    demos: [
      {
        title: 'Which files answer?',
        intro: 'Choose an address of the shop. You see the files that take part, from the outside to the inside.',
        markup: `<div class="demo-controls"><label>Address <select class="nr-a"></select></label></div><div class="demo-stage"><ol class="nr-l"></ol></div><p class="demo-readout nr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const M = [['/', ['app/layout.tsx', 'app/page.tsx'], 'The frame, and in it the start page.'], ['/about', ['app/layout.tsx', 'app/about/page.tsx'], 'The same frame, another page.'], ['/products/7', ['app/layout.tsx', 'app/products/layout.tsx', 'app/products/[id]/loading.tsx', 'app/products/[id]/page.tsx'], 'Two layouts lie inside each other. id is "7". loading.tsx is shown until the page is ready.'], ['/products/999', ['app/layout.tsx', 'app/products/layout.tsx', 'app/products/[id]/not-found.tsx'], 'There is no product 999. The page calls notFound().'], ['/api/products', ['app/api/products/route.ts'], 'Answers with data. No layout takes part.']];
          M.forEach(([a], i) => { const o = document.createElement('option'); o.value = i; o.textContent = a; $('.nr-a').append(o); });
          function draw() { const m = M[$('.nr-a').value]; $('.nr-l').replaceChildren(...m[1].map(t => { const li = document.createElement('li'); li.textContent = t; return li; })); G.put($('.nr-r'), m[2]); }
          $('.nr-a').addEventListener('change', draw); $('.nr-a').value = '0'; draw();
        },
        read: 'If you come into an unknown project, do exactly this: take the address and look for the folders.'
      },
      {
        title: 'Server or client?',
        intro: 'What do you need for this part of the page?',
        markup: `<div class="demo-stage"><b class="sc-q"></b></div><div class="demo-controls"><button type="button" data-a="server">Server Component</button><button type="button" data-a="client">Client Component</button><button type="button" class="sc-n">Next</button></div><p class="demo-readout sc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['A list of products from the database', 'server', 'It only shows data.'], ['A button that opens a menu', 'client', 'It needs a click and state.'], ['The text of a blog article', 'server', 'Nothing reacts here.'], ['A search field with suggestions while typing', 'client', 'It reacts to each key press.'], ['A component that uses a secret key', 'server', 'The key must not get into the browser.'], ['A component that reads window.innerWidth', 'client', 'window exists only in the browser. Read it in an effect.']];
          let at = 0;
          function draw() { G.put($('.sc-q'), Q[at][0]); G.put($('.sc-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.sc-r'), (b.dataset.a === a ? 'Right. ' : 'Not quite, it is: ' + a + '. ') + w); });
          $('.sc-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The short rule: does it react to the user, or does it need the browser? Then client. Otherwise server.'
      }
    ],
    prereqs: [['react-basics', 'components, props and state'], ['html-forms', 'how a form sends its fields'], ['async-js', '`async` and `await`']],
    related: ['routing-and-proxy', 'rendering-modes', 'caching-revalidation-next16', 'server-actions-route-handlers', 'gssp-to-app-router'],
    staff: [
      'Keep the client border as low as possible.',
      'Check permissions inside every action and route handler.',
      'Decide the freshness of each piece of data before caching it.',
      'Check version and settings before trusting advice.'
    ],
    sources: [
      ['Next.js Docs: Installation', 'https://nextjs.org/docs/app/getting-started/installation'],
      ['Next.js Docs: Layouts and Pages', 'https://nextjs.org/docs/app/getting-started/layouts-and-pages'],
      ['Next.js Docs: Server and Client Components', 'https://nextjs.org/docs/app/getting-started/server-and-client-components'],
      ['Next.js Docs: Caching', 'https://nextjs.org/docs/app/getting-started/caching'],
      ['Next.js Docs: Mutating Data', 'https://nextjs.org/docs/app/getting-started/mutating-data'],
      ['Next.js Docs: loading.js and status codes', 'https://nextjs.org/docs/app/api-reference/file-conventions/loading'],
      ['Next.js Docs: Environment Variables', 'https://nextjs.org/docs/app/guides/environment-variables'],
      ['Next.js Docs: generateStaticParams', 'https://nextjs.org/docs/app/api-reference/functions/generate-static-params'],
      ['Next.js Docs: proxy.js', 'https://nextjs.org/docs/app/api-reference/file-conventions/proxy'],
      ['Next.js Docs: template.js', 'https://nextjs.org/docs/app/api-reference/file-conventions/template']
    ],
    portal: { good: ['Next.js is a React framework: folders become routes, special files handle layout, waiting and errors, and components are server components by default.', 'Cache what may be old, stream what must be fresh inside Suspense, and validate every server action.'], code: { lang: 'tsx', tags: ['nextjs', 'app router', 'routing'], src: 'export default async function Page({ params }) {\n  const { slug } = await params;\n  return <h1>{slug}</h1>;\n}' } },
  });
})();
