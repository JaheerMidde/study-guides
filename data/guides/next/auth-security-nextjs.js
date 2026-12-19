registerGuide("auth-security-nextjs", {
  id: "auth-security-nextjs",
  track: "next",
  order: 8,
  level: "Hard",
  title: "Authentication and security in Next.js: where to check, sessions, server-only code and secrets",
  replacesTitle: "Where should you check authentication?",
  concepts: ["nextjs", "authentication", "authorisation", "sessions", "security", "server-only"],
  goal: "You will be able to explain the difference between authentication and authorisation, store a session safely in a cookie, and place access checks where they cannot be skipped: in a data access layer used by pages, Server Actions and Route Handlers, with the proxy and layouts only as helpful extras. You will also keep secrets and private fields out of the browser.",
  expects: "The interviewer is checking whether you know where security really lives in a Next.js app. Strong answers say 'close to the data', explain why layouts and the proxy are not enough on their own, treat Server Actions as public endpoints, and mention cookie flags, environment variables and returning only the fields the UI needs.",
  ask: [
    "What is the difference between authentication and authorisation?",
    "Where should you check that a user may see or change data, and why not only in the proxy or a layout?",
    "How do you store a session securely?",
    "How do you make sure secrets and private fields never reach the browser?"
  ],
  words: [
    ["Authentication", "Finding out who the user is, for example by checking a password or a login with Google."],
    ["Authorisation", "Deciding what that user is allowed to do, for example 'only the owner can see this order'."],
    ["Session", "The server's memory that a user is logged in, usually linked by a cookie the browser sends with each request."],
    ["Stateless session", "The session data is stored in an encrypted, signed cookie (often a JWT). The server can check it without a database lookup."],
    ["Database session", "The cookie holds only a random session id; the session details live in a database, so they can be revoked instantly."],
    ["httpOnly cookie", "A cookie that JavaScript in the page cannot read, which protects it from being stolen by injected scripts (XSS)."],
    ["Secure and SameSite", "`Secure` sends the cookie only over HTTPS; `SameSite=Lax` stops most cross-site requests from carrying it, which helps against CSRF."],
    ["Data access layer (DAL)", "A small set of server functions that every data read and write goes through, which check the session and permissions first."],
    ["DTO (data transfer object)", "A plain object with only the fields the UI needs, such as name and avatar, instead of the full database row with password hashes and emails."],
    ["server-only", "A package; importing it in a module makes the build fail if that module is ever bundled for the browser."],
    ["NEXT_PUBLIC_ prefix", "Only environment variables starting with `NEXT_PUBLIC_` are exposed to browser code. All others stay on the server."],
    ["CSRF", "Cross-site request forgery: another site tricking a logged-in user's browser into sending a request. Server Actions only accept POST and check the request's origin."]
  ],
  like: [
    "A hotel with a front desk and room locks",
    "The front desk checks your ID when you arrive (authentication) and gives you a key card. Each room door checks whether your card opens that particular room (authorisation). A friendly guard at the entrance (the proxy) can turn away people with no card at all, but if the room doors had no locks, anyone who slipped past the guard could enter any room.",
    [
      ["Authentication", "The front desk checking your ID."],
      ["Session cookie", "Your key card, which you show again and again."],
      ["Data access layer checks", "The lock on every room door."],
      ["Proxy check", "The entrance guard: helpful, but not the lock."]
    ]
  ],
  flow: [
    "1. Authenticate (login) and create a session cookie: httpOnly, Secure, SameSite",
    "2. Every data read and write goes through a data access layer that verifies the session",
    "3. Check authorisation for the specific resource (owner, role)",
    "4. Return DTOs with only the fields the UI needs",
    "5. Proxy and layouts only for quick redirects and UX; secrets stay server-side"
  ],
  who: ["authn vs authz", "secure cookie", "check at the data", "DTOs", "secrets server-side"],
  read: "Authenticate users and keep the session in an httpOnly, Secure, SameSite cookie. Check access in a data access layer that every page, Server Action and Route Handler uses, return only needed fields, keep secrets in server-only modules and non-public environment variables, and treat the proxy and layouts as convenience, not protection.",
  explain: [
    "Two words are often mixed up. Authentication answers 'who are you?' (login). Authorisation answers 'are you allowed to do this?' (can this user see order 123?). After login, you create a session, usually stored in a cookie that the browser sends with every request. Make that cookie `httpOnly` so page scripts cannot read it, `Secure` so it only travels over HTTPS, and `SameSite=Lax` to block most cross-site misuse. You can keep the session data in an encrypted cookie (stateless, fast) or keep only an id in the cookie and the details in a database (easy to revoke). Libraries such as Auth.js, Clerk or Better Auth handle much of this for you.",
    "The most important decision is where to check access. In the App Router, it is tempting to check once in `proxy.ts` or in a layout. Neither is enough on its own. The proxy can be misconfigured or bypassed (a 2025 vulnerability let attackers skip Next.js middleware entirely), and layouts do not re-run on every navigation, so a check there might not happen when you expect. Server Actions and Route Handlers can also be called directly, without your pages. The reliable pattern is a data access layer: functions like `getOrder(id)` that verify the session and check that this user may see this order before returning anything. Every page, action and handler uses them, so the check happens next to the data every time.",
    "Finally, keep secrets and private data on the server. Put database clients and API keys in modules that import `server-only`, so the build fails if one is ever pulled into a Client Component. Only environment variables prefixed with `NEXT_PUBLIC_` are bundled for the browser, so never give a secret that prefix. And do not pass full database rows to Client Components: anything passed as props ends up in the page. Return small DTOs with only the fields the UI shows."
  ],
  steps: [
    [
      "Create sessions safely",
      "After verifying credentials (ideally with an auth library), set a cookie: `cookies().set('session', token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 })`. Sign or encrypt the token, or store only a random id and keep the session in a database.",
      "Why: an httpOnly cookie cannot be read by injected scripts, which is the most common way sessions are stolen."
    ],
    [
      "Build a data access layer",
      "Create `lib/dal.js` with `import 'server-only'` and a `verifySession = cache(async () => { ... })` that reads and checks the cookie, redirecting to `/login` if invalid. Wrapping it in React `cache()` means it runs once per request even if many components call it.",
      "This becomes the single place where 'who is this?' is answered."
    ],
    [
      "Authorise every read and write for the specific resource",
      "`export async function getOrder(id) { const s = await verifySession(); const order = await db.order.find(id); if (order.userId !== s.userId) throw new Error('Not found'); return toOrderDTO(order); }`. Do the same in Server Actions and Route Handlers.",
      "Checking 'is logged in' is not enough; check 'may this user access this item'."
    ],
    [
      "Return DTOs, not database rows",
      "`toOrderDTO` returns `{ id, total, status, items }`, never internal notes, payment tokens or other users' data. Pass only these to Client Components.",
      "Anything given to a Client Component can be read in the browser."
    ],
    [
      "Keep secrets on the server",
      "Store keys in environment variables without the `NEXT_PUBLIC_` prefix, read them only in server modules, and import `server-only` in those modules.",
      "If someone imports the module from a Client Component, the build fails instead of leaking the key."
    ],
    [
      "Use the proxy and layouts for UX only",
      "In `proxy.ts`, redirect visitors with no session cookie away from `/account` to save a round trip. In layouts, show the user's name. But never rely on either as the only check; pages, actions and handlers call the DAL.",
      "Test by calling a Server Action or Route Handler directly with another user's id; it must be refused."
    ]
  ],
  detail: {
    gives: "An app where private data is protected wherever it is read or changed, sessions are hard to steal, and secrets cannot leak into the browser by accident.",
    not: "No single check makes an app secure. Security comes from layers: safe sessions, checks at the data, minimal data sent to the browser, and dependencies kept up to date."
  },
  tables: [
    {
      at: 3,
      title: "Where to check, and how reliable it is",
      head: ["Place", "Good for", "Enough on its own?"],
      rows: [
        ["proxy.ts", "Fast redirect when there is no session cookie", "No: can be misconfigured or bypassed"],
        ["Layout", "Showing user info, UX redirects", "No: layouts do not re-run on every navigation"],
        ["Page (Server Component)", "Rendering private data", "Only if it uses the DAL"],
        ["Server Action / Route Handler", "Changes and API access", "Only if it checks inside (they are public endpoints)"],
        ["Data access layer", "Every read and write", "Yes: the check sits next to the data"]
      ],
      note: "Put the real check where it cannot be skipped: the function that touches the data."
    },
    {
      at: 1,
      title: "Session cookie settings",
      head: ["Setting", "Value", "Protects against"],
      rows: [
        ["httpOnly", "true", "Scripts reading the cookie (XSS theft)"],
        ["secure", "true", "Cookie sent over plain HTTP"],
        ["sameSite", "'lax'", "Most cross-site request forgery"],
        ["maxAge", "Limited, for example 7 days", "Old sessions living forever"]
      ],
      note: "Rotate the session id after login to prevent session fixation."
    }
  ],
  more: {
    4: {
      how: "See the difference between returning a database row and a DTO:",
      lang: "js",
      code: "const row = { id: 'u1', name: 'Ana', email: 'ana@example.com', passwordHash: 'x9$...', isAdmin: false };\nconst toUserDTO = (u) => ({ id: u.id, name: u.name });\nconsole.log('row fields:', Object.keys(row).length);\nconsole.log('DTO sent to the page:', toUserDTO(row));",
      out: "row fields: 5\nDTO sent to the page: { id: 'u1', name: 'Ana' }",
      see: "Only the fields the UI shows leave the server; the password hash and email never reach the browser."
    }
  },
  staff: [
    "Once you're comfortable with the pattern, make the DAL the only path to the database: lint rules or code review that reject direct database imports in pages and actions.",
    "Write authorisation tests that call Server Actions and Route Handlers directly with another user's session and ids; these catch the most common real-world bugs.",
    "Keep framework and auth dependencies updated and watch security advisories; the 2025 middleware bypass showed that a single dependency update can be the fix.",
    "Prefer database sessions when you need instant revocation (stolen device, admin removal); stateless sessions are fast but cannot be revoked before they expire without extra machinery."
  ],
  deeper: {
    titles: [
      "Making the DAL the only path to data",
      "Authorisation tests that bypass the UI",
      "Watching advisories and updating dependencies",
      "Choosing stateless or database sessions"
    ],
    next: ["routing-and-proxy", "server-actions-route-handlers", "zustand-cross-user-ssr-leak"]
  },
  practice: {
    title: "Three-question security review",
    after: 3,
    points: [
      ["Where is the check?", "Inside the function that reads or writes the data."],
      ["Is it per resource?", "Owner or role checked for this exact item."],
      ["What leaves the server?", "A DTO with only the needed fields."]
    ]
  },
  senior: {
    layers: {
      title: "Security mistakes and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Logged-in users can view others' orders", "Only 'is logged in' checked", "Check ownership in the DAL"],
        ["Private page reachable after proxy misconfig", "Proxy was the only check", "DAL checks in pages, actions and handlers"],
        ["Email and hashes visible in page source", "Full rows passed to Client Components", "Return DTOs"],
        ["API key in the JavaScript bundle", "Secret used in client code or NEXT_PUBLIC_ prefix", "server-only modules, non-public env vars"],
        ["Session stolen via injected script", "Cookie readable by JavaScript", "httpOnly, Secure, SameSite cookie"]
      ],
      note: "Most incidents are authorisation bugs, not broken encryption."
    },
    groups: [
      [
        "Built-in protections to mention",
        [
          ["Server Actions", "POST only, origin checked against the host to reduce CSRF."],
          ["React rendering", "Escapes text by default, reducing XSS, unless you use dangerouslySetInnerHTML."]
        ]
      ]
    ],
    measure: [
      "Number of data access paths that bypass the DAL (aim for zero).",
      "Authorisation test coverage for actions and route handlers."
    ],
    code: {
      lang: "js",
      src: "const session = { userId: 'u1' };\nconst order = { id: 'o9', userId: 'u2' };\nconsole.log(order.userId === session.userId ? 'allowed' : 'refused: not your order');",
      see: "`refused: not your order`. Being logged in is not the same as being allowed."
    },
    add: "A strong answer separates authentication from authorisation, uses secure cookies, puts checks in a data access layer used by pages, actions and handlers, returns DTOs, keeps secrets in server-only code and non-public env vars, and treats the proxy and layouts as convenience."
  },
  sources: [
    ["Next.js Docs: Authentication", "https://nextjs.org/docs/app/guides/authentication"],
    ["Next.js Blog: How to Think About Security in Next.js", "https://nextjs.org/blog/security-nextjs-server-components-actions"],
    ["OWASP: Session Management Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"]
  ],
  code: `// lib/dal.js — every data access goes through here
import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { decrypt } from './session';
import { db } from './db';

export const verifySession = cache(async () => {
  const token = (await cookies()).get('session')?.value;
  const session = token ? await decrypt(token) : null;
  if (!session?.userId) redirect('/login');
  return { userId: session.userId, role: session.role };
});

export async function getOrder(id) {
  const session = await verifySession();
  const order = await db.order.find(id);
  if (!order || order.userId !== session.userId) return null; // not yours: treat as not found
  return { id: order.id, total: order.total, status: order.status }; // DTO
}

// lib/session.js — creating the cookie after login
import 'server-only';
import { cookies } from 'next/headers';

export async function createSession(userId, role) {
  const token = await encrypt({ userId, role, expiresAt: Date.now() + 7 * 864e5 });
  (await cookies()).set('session', token, {
    httpOnly: true,     // page scripts cannot read it
    secure: true,       // HTTPS only
    sameSite: 'lax',    // blocks most cross-site use
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

// app/orders/[id]/page.js — uses the DAL
import { notFound } from 'next/navigation';
import { getOrder } from '@/lib/dal';

export default async function OrderPage({ params }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();
  return <h1>Order {order.id}: {order.status}</h1>;
}

// app/orders/actions.js — Server Actions check too
'use server';
import { verifySession } from '@/lib/dal';
export async function cancelOrder(id) {
  const session = await verifySession();
  const order = await db.order.find(id);
  if (order?.userId !== session.userId) return { error: 'Not allowed' };
  await db.order.cancel(id);
  return { ok: true };
}`,
  walk: [
    "`verifySession` reads and decrypts the session cookie, redirects to login if it is missing, and is wrapped in `cache()` so it runs once per request.",
    "`getOrder` checks that the order belongs to the current user before returning it, and returns a DTO with only three fields.",
    "`createSession` sets the cookie with httpOnly, Secure and SameSite=Lax, and a limited lifetime.",
    "The order page uses the DAL, and shows a 404 for orders that do not exist or belong to someone else, so attackers cannot even confirm an id exists.",
    "The Server Action checks the session and ownership itself, because it can be called directly without the page.",
    "Both lib files import `server-only`, so they can never end up in browser code."
  ],
  blocks: {
    main: ["jsx", "Data access layer, secure session cookie, and checks in a page and an action"],
    intro: "See what a DTO keeps out of the browser:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Row versus DTO",
        src: "const row = { id: 'u1', name: 'Ana', email: 'ana@example.com', passwordHash: 'x9$...', isAdmin: false };\n// Only what the UI needs leaves the server\nconst toUserDTO = (u) => ({ id: u.id, name: u.name });\nconsole.log('row fields:', Object.keys(row).length);\nconsole.log('DTO sent to the page:', toUserDTO(row));",
        out: "row fields: 5\nDTO sent to the page: { id: 'u1', name: 'Ana' }",
        notes: [
          "Props passed to Client Components are written into the page, so DTOs are a security boundary."
        ]
      },
      {
        lang: "jsx",
        title: "The layout-only check mistake",
        src: "// app/account/layout.js\nexport default async function AccountLayout({ children }) {\n  await verifySession(); // helpful, but NOT enough on its own:\n  return children;      // layouts may not re-run on navigation, and actions skip them\n}",
        notes: [
          "Keep checks in the DAL functions that pages, actions and handlers call."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "where", label: "Auth checked in (0 = proxy only, 1 = layout only, 2 = data access layer)", min: 0, max: 2, value: 0 },
      { id: "owner", label: "Checks ownership, not just login (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.where < 2) return "<b style='color:#f87171'>Bypassable.</b> Direct calls to actions or handlers, or a misconfigured proxy, reach the data unchecked.";
      return v.owner
        ? "<b style='color:#4ade80'>Protected.</b> Every read and write verifies the session and that this user owns the item."
        : "<b style='color:#facc15'>Half protected.</b> Logged-in users can still read other users' items by changing the id.";
    }
  },
  exercises: [
    [
      "Authentication or authorisation?",
      "A logged-in customer changes the URL from /orders/101 to /orders/102 and sees someone else's order. Which kind of check is missing?",
      "They are logged in.",
      "Authorisation: the code checked that a user was logged in, not that order 102 belongs to them. Check ownership in the DAL."
    ],
    [
      "Leaking a secret",
      "A developer renames `STRIPE_SECRET_KEY` to `NEXT_PUBLIC_STRIPE_SECRET_KEY` to fix an undefined value in a Client Component. What happened?",
      "Which variables are bundled for the browser?",
      "The secret is now in the public JavaScript bundle. Revoke and rotate it, keep secret calls on the server, and use only publishable keys in the client."
    ],
    [
      "Is the proxy enough?",
      "All /admin routes are protected in proxy.ts. Admin Server Actions do no checks. What is the risk?",
      "How else can an action be called?",
      "Actions are public endpoints reachable directly; anyone could call them. Each admin action must verify the session and role."
    ]
  ],
  myths: [
    ["Checking auth in proxy.ts protects everything.", "The proxy can be bypassed or misconfigured; checks belong next to the data."],
    ["A layout check protects all pages under it.", "Layouts do not re-run on every navigation, and actions and handlers do not go through them."],
    ["Being logged in means being allowed.", "Authorisation must check the specific resource and role."],
    ["Environment variables are always secret.", "Variables prefixed with NEXT_PUBLIC_ are bundled for the browser."],
    ["Passing a full user object to a Client Component is harmless if you only display the name.", "All props are visible in the page source."]
  ],
  mistakes: [
    "Taking the user id from form data or URL instead of the session.",
    "Only checking authentication, not ownership or role.",
    "Storing sessions in localStorage or non-httpOnly cookies.",
    "Passing database rows to Client Components.",
    "Relying on the proxy or layouts as the only protection."
  ],
  say: "Authentication is who you are; authorisation is what you may do. After login I keep the session in an httpOnly, Secure, SameSite=Lax cookie, either as an encrypted token or an id pointing to a database session if I need instant revocation, ideally via an auth library. The key decision is where to check: close to the data. I build a data access layer with a cached verifySession and functions like getOrder that check the session and that this user may access this specific item, then return a DTO with only the fields the UI needs. Pages, Server Actions and Route Handlers all go through it, because actions and handlers are public endpoints and can be called directly. proxy.ts and layouts are only for UX, quick redirects and showing the user's name; the proxy can be bypassed, as a 2025 advisory showed, and layouts don't re-run on every navigation. Secrets live in server-only modules and non-public environment variables, never with the NEXT_PUBLIC_ prefix.",
  follow: [
    "Close with: check at the data, send the minimum, keep secrets on the server.",
    ["Why return notFound instead of 403 for someone else's item?", "It avoids revealing that the item exists, which makes guessing ids less useful."],
    ["How do Server Actions defend against CSRF?", "They only accept POST and compare the Origin header with the host; SameSite cookies add another layer."],
    ["Stateless or database sessions?", "Stateless is fast and simple; database sessions allow instant revocation and server-side session listing."],
    ["What does React cache() add to verifySession?", "It runs once per request even if many components call it, avoiding repeated decryption or database lookups."]
  ],
  check: [
    ["What is the difference between authentication and authorisation?", "Authentication identifies the user; authorisation decides what they may do."],
    ["Where should the real access check live?", "In a data access layer next to the data, used by pages, actions and handlers."]
  ],
  quiz: [
    ["Which cookie flag stops page scripts reading the session?", "httpOnly."],
    ["Which environment variables reach the browser in Next.js?", "Only those prefixed with NEXT_PUBLIC_."],
    ["What does importing server-only do?", "Fails the build if the module is bundled for the client."],
    ["Why are layout checks not enough?", "Layouts do not re-run on every navigation, and actions and handlers bypass them."]
  ],
  keys: [
    "Authentication is who; authorisation is what they may do, per resource.",
    "Sessions in httpOnly, Secure, SameSite cookies.",
    "Checks in a data access layer used by pages, actions and handlers.",
    "Return DTOs; keep secrets in server-only code and non-public env vars."
  ],
  moreKeys: [
    "Proxy and layouts for UX only.",
    "Test by calling actions directly with another user's ids."
  ],
  rule: "Check at the data, send the minimum, keep secrets server-side.",
  portal: {
    good: [
      "Authentication (who) vs authorisation (what, per resource); session in httpOnly, Secure, SameSite cookie.",
      "Data access layer with cached verifySession used by pages, actions and handlers; DTOs; server-only and non-NEXT_PUBLIC secrets; proxy/layout only for UX."
    ],
    code: {
      lang: "js",
      tags: ["nextjs", "authentication", "security"],
      src: "export async function getOrder(id) {\n  const s = await verifySession();\n  const o = await db.order.find(id);\n  if (o?.userId !== s.userId) return null;\n  return { id: o.id, total: o.total };\n}"
    }
  }
});
