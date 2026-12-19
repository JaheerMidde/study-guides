registerGuide("server-actions-route-handlers", {
  id: "server-actions-route-handlers",
  track: "next",
  order: 5,
  level: "Medium",
  title: "Server Actions and Route Handlers: mutations, forms, validation and when to use which",
  replacesTitle: "What are Server Actions?",
  concepts: ["nextjs", "server actions", "route handlers", "forms", "validation", "security"],
  goal: "You will be able to explain what Server Actions and Route Handlers are, build a form that saves data with a Server Action, validate input safely on the server, refresh the page's data afterwards, and decide when a Route Handler is the better tool.",
  expects: "The interviewer wants to hear that both run on the server but serve different callers: Server Actions are for your own UI's mutations, Route Handlers are HTTP endpoints for anyone (webhooks, mobile apps, other services). They also want to hear that a Server Action is a public endpoint, so it must authenticate and validate.",
  ask: [
    "What is a Server Action and how does a form call one?",
    "What is a Route Handler and when would you choose it instead?",
    "How do you validate input and show field errors?",
    "Why must every Server Action check authentication and permissions?"
  ],
  words: [
    ["Mutation", "Any change to data: creating, updating or deleting, such as adding a product review."],
    ["Server Action", "An async function marked with `'use server'` that runs on the server. Your components can call it from a form or an event, and Next.js handles the request for you."],
    ["'use server'", "A directive at the top of a file (or function) that marks exported functions as Server Actions."],
    ["Route Handler", "A `route.js` file exporting functions named after HTTP methods (`GET`, `POST`, ...) that receive a Request and return a Response."],
    ["Webhook", "A request another service sends to your app when something happens, such as Stripe reporting a payment. It needs a fixed URL, so a Route Handler fits."],
    ["Validation", "Checking that input has the right shape and values before using it, such as 'rating is a number from 1 to 5'."],
    ["Schema", "A description of valid data, often written with a library such as Zod, used to validate and parse input."],
    ["safeParse", "A Zod method that returns either the valid data or a list of errors, without throwing."],
    ["revalidatePath / revalidateTag", "Functions that tell Next.js to refresh cached data for a page or tag after a mutation, so the UI shows the change."],
    ["redirect()", "Sends the user to another page after an action, for example to the new item's page."],
    ["Public endpoint", "Anything reachable over HTTP. Server Actions get an internal URL that anyone could call, so they need the same protection as an API."],
    ["Progressive enhancement", "A form using a Server Action can submit even before JavaScript loads, because it is a normal HTML form post."]
  ],
  like: [
    "A staff door and a public counter",
    "A Server Action is the staff door between the shop floor and the stockroom: built for your own team (your components), quick to use, no need for a sign on the street. A Route Handler is the public counter with an address anyone can visit: delivery drivers, partner companies, phone apps. Both need someone checking ID, because a determined visitor can find the staff door too.",
    [
      ["Server Action", "The staff door for your own UI's changes."],
      ["Route Handler", "The public counter with a known address for outside callers."],
      ["Validation", "Checking the package before signing for it."],
      ["Auth check in the action", "The guard on the staff door, not just at the main entrance."]
    ]
  ],
  flow: [
    "1. Your own form or button changes data: Server Action",
    "2. Inside it: authenticate, authorise, validate with a schema",
    "3. Save, then revalidatePath or revalidateTag (and maybe redirect)",
    "4. Return errors as data for the form to show",
    "5. Outside callers, webhooks, public APIs or file downloads: Route Handler"
  ],
  who: ["actions for your UI", "handlers for outsiders", "validate on server", "auth in every action", "revalidate after"],
  read: "Use Server Actions for mutations from your own UI: they work with forms, return results and can refresh cached data. Use Route Handlers when something outside your UI needs an HTTP endpoint. In both, check who the user is, validate input with a schema, and never trust the browser.",
  explain: [
    "Before Server Actions, saving a form in Next.js meant creating an API route, writing `fetch('/api/reviews', { method: 'POST', body: ... })` in the component, handling loading and errors, and then refreshing the page data. A Server Action removes most of that. You write `async function addReview(formData) { 'use server'; ... }` or put it in a file starting with `'use server'`, and pass it to a form: `<form action={addReview}>`. When the form is submitted, Next.js sends the data to the server, runs your function, and updates the page. With React 19's `useActionState` you also get the returned result and a pending flag.",
    "Because the function runs on the server, it can talk to the database directly. After saving, call `revalidatePath('/laptops/p1')` or `revalidateTag('reviews-p1')` so cached data is refreshed and the new review appears. But remember what is really happening: Next.js gives the action an endpoint that receives POST requests. Anyone can call it with any data, not just your form. So every action must check the session, check that this user may do this, and validate the input with a schema such as Zod, returning friendly errors instead of trusting what the browser sent.",
    "Route Handlers are the other tool. A `route.js` file exports `GET`, `POST` and other methods using the standard Web Request and Response objects. Choose them when the caller is not your own React UI: a payment provider's webhook, a mobile app, a partner integration, a public JSON API, a file download or a streamed response. They have stable URLs and full control over status codes and headers. A simple rule: if your own component is changing data, use a Server Action; if something else needs a URL, use a Route Handler."
  ],
  steps: [
    [
      "Write the action in a server file",
      "Create `app/laptops/[id]/actions.js` starting with `'use server'` and export `async function addReview(prevState, formData)`.",
      "Keeping actions in their own file makes it clear they are server code and easy to review as endpoints."
    ],
    [
      "Authenticate and authorise first",
      "At the top of the action, `const session = await verifySession()` (redirects if missing) and check permissions, such as 'has this user bought the laptop?'. Never take the user id from the form.",
      "Why: the action can be called directly with crafted data, bypassing your UI completely."
    ],
    [
      "Validate with a schema and return field errors",
      "Define `const ReviewSchema = z.object({ rating: z.coerce.number().int().min(1).max(5), text: z.string().min(10).max(1000) })`. Use `safeParse(Object.fromEntries(formData))`; if it fails, return `{ fieldErrors: result.error.flatten().fieldErrors }`.",
      "Returning errors as data lets the form show them next to each field."
    ],
    [
      "Save, refresh and optionally redirect",
      "Write to the database, then call `revalidateTag('reviews-' + id)` or `revalidatePath(...)`. If the user should go somewhere else, call `redirect('/laptops/' + id + '#reviews')` last (it throws to stop execution).",
      "Without revalidation, cached pages keep showing old data."
    ],
    [
      "Connect it to the form",
      "In a Client Component: `const [state, formAction, isPending] = useActionState(addReview, {})` and `<form action={formAction}>`. Show `state.fieldErrors?.text` under the textarea and disable the button while pending.",
      "The form also works before JavaScript loads, because it is a real form post."
    ],
    [
      "Use a Route Handler for outside callers",
      "For a payment webhook, create `app/api/webhooks/payments/route.js` with `export async function POST(request)`. Verify the provider's signature from the raw body, update the order, and return `Response.json({ received: true })`.",
      "Route Handlers give you a stable URL, any HTTP method, and full control over status codes and headers."
    ]
  ],
  detail: {
    gives: "Forms that save data with very little code, validated and authorised on the server, with fresh data afterwards, plus clean HTTP endpoints for everything outside your UI.",
    not: "Server Actions are not a way to fetch data for rendering. Load data in Server Components; use actions for changes."
  },
  tables: [
    {
      at: 6,
      title: "Server Action or Route Handler?",
      head: ["Need", "Choose", "Why"],
      rows: [
        ["Your form saves or updates data", "Server Action", "Built-in form support, pending state, revalidation"],
        ["Payment or CMS webhook", "Route Handler", "Stable URL, raw body for signature checks"],
        ["Mobile app or partner API", "Route Handler", "Standard HTTP, any method, versioned URLs"],
        ["File download or streamed response", "Route Handler", "Full control of headers and body"],
        ["Loading data to render a page", "Neither", "Load it in a Server Component"]
      ],
      note: "Both run on the server and both need authentication and validation."
    },
    {
      at: 3,
      title: "What a safe action does, in order",
      head: ["Step", "Example"],
      rows: [
        ["1. Who is calling?", "`await verifySession()`"],
        ["2. Are they allowed?", "`if (!canReview(session, id)) return { error: 'Not allowed' }`"],
        ["3. Is the input valid?", "`ReviewSchema.safeParse(...)`"],
        ["4. Do the work", "`await db.review.create(...)`"],
        ["5. Refresh and respond", "`revalidateTag(...)`, return result or `redirect(...)`"]
      ],
      note: "Skipping step 1 or 2 is the most common real-world Server Action vulnerability."
    }
  ],
  more: {
    3: {
      how: "A small validator that returns field errors as data, the same idea as Zod's safeParse:",
      lang: "js",
      code: "function validateReview(input) {\n  const errors = {};\n  const rating = Number(input.rating);\n  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Choose 1 to 5 stars';\n  if (!input.text || input.text.length < 10) errors.text = 'Write at least 10 characters';\n  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { rating, text: input.text } };\n}\nconsole.log(validateReview({ rating: '7', text: 'Nice' }));\nconsole.log(validateReview({ rating: '5', text: 'Fast and quiet laptop' }));",
      out: "{\n  ok: false,\n  errors: {\n    rating: 'Choose 1 to 5 stars',\n    text: 'Write at least 10 characters'\n  }\n}\n{ ok: true, data: { rating: 5, text: 'Fast and quiet laptop' } }",
      see: "Form data always arrives as strings, so convert and check every field on the server."
    }
  },
  staff: [
    "Once you're comfortable with actions, put all data access behind a small data access layer that checks permissions, so actions stay thin and cannot forget authorisation.",
    "Treat actions as an API surface: review them like endpoints, rate-limit expensive ones, and log who called what.",
    "Return a consistent result shape (`{ ok, fieldErrors, message }`) from every action, so all forms handle errors the same way.",
    "For Route Handlers used by other teams, version the URL, document the contract, and verify webhook signatures using the raw request body."
  ],
  deeper: {
    titles: [
      "A data access layer that enforces permissions",
      "Reviewing and rate-limiting actions like endpoints",
      "One result shape for every action",
      "Versioned, documented Route Handlers and webhook signatures"
    ],
    next: ["react19-forms-actions", "optimistic-add-to-cart-server-actions", "routing-and-proxy"]
  },
  practice: {
    title: "Server Action safety checklist",
    after: 2,
    points: [
      ["Session", "Verified inside the action, not taken from the form."],
      ["Permission", "Checked for this specific resource."],
      ["Validation", "Schema with field errors returned as data."]
    ]
  },
  senior: {
    layers: {
      title: "Common Server Action and Route Handler problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Anyone can edit any review", "Action trusts a userId from the form", "Read the user from the session"],
        ["Crash page on bad input", "Throwing on validation errors", "Return field errors as data"],
        ["New review does not appear", "No revalidation", "revalidateTag or revalidatePath after saving"],
        ["Webhook signature always fails", "Body parsed as JSON before verifying", "Verify using the raw text body"],
        ["Using an action to load page data", "Wrong tool", "Load data in Server Components"]
      ],
      note: "An action is an endpoint with a nicer calling convention, not a private function."
    },
    groups: [
      [
        "Rules of thumb",
        [
          ["Your UI changes data", "Server Action."],
          ["Someone else needs a URL", "Route Handler."]
        ]
      ]
    ],
    measure: [
      "Rate of validation failures per action (helps spot UX problems or attacks).",
      "Webhook processing errors and retries."
    ],
    code: {
      lang: "js",
      src: "const caller = { fromOwnUI: false, needsStableUrl: true };\nconsole.log(caller.fromOwnUI ? 'Server Action' : 'Route Handler');",
      see: "`Route Handler`. A webhook or mobile app needs a stable HTTP endpoint."
    },
    add: "A strong answer separates the two tools by caller, shows a Server Action that authenticates, authorises, validates with a schema, saves, revalidates and returns errors as data, and uses Route Handlers for webhooks and external APIs with proper signature checks."
  },
  sources: [
    ["Next.js Docs: Updating Data (Server Functions)", "https://nextjs.org/docs/app/getting-started/updating-data"],
    ["Next.js Docs: Route Handlers", "https://nextjs.org/docs/app/getting-started/route-handlers-and-middleware"],
    ["Next.js Blog: How to Think About Security in Next.js", "https://nextjs.org/blog/security-nextjs-server-components-actions"]
  ],
  code: `// app/laptops/[id]/actions.js
'use server';
import { z } from 'zod';
import { revalidateTag } from 'next/cache';
import { verifySession } from '@/lib/dal';
import { db } from '@/lib/db';

const ReviewSchema = z.object({
  laptopId: z.string(),
  rating: z.coerce.number().int().min(1).max(5),
  text: z.string().min(10, 'Write at least 10 characters').max(1000),
});

export async function addReview(prevState, formData) {
  const session = await verifySession();                 // 1. who is calling?
  const parsed = ReviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors }; // 3. invalid input
  }
  const { laptopId, rating, text } = parsed.data;
  if (!(await db.order.hasBought(session.userId, laptopId))) {
    return { message: 'Only buyers can review this laptop.' };  // 2. allowed?
  }
  await db.review.create({ userId: session.userId, laptopId, rating, text }); // 4. work
  revalidateTag(\`reviews-\${laptopId}\`);                // 5. refresh cached reviews
  return { message: 'Thanks for your review!' };
}

// app/laptops/[id]/ReviewForm.jsx
'use client';
import { useActionState } from 'react';
import { addReview } from './actions';

export function ReviewForm({ laptopId }) {
  const [state, formAction, isPending] = useActionState(addReview, {});
  return (
    <form action={formAction}>
      <input type="hidden" name="laptopId" value={laptopId} />
      <input name="rating" type="number" min="1" max="5" />
      {state.fieldErrors?.rating && <p>{state.fieldErrors.rating[0]}</p>}
      <textarea name="text" />
      {state.fieldErrors?.text && <p>{state.fieldErrors.text[0]}</p>}
      <button disabled={isPending}>{isPending ? 'Sending…' : 'Post review'}</button>
      {state.message && <p role="status">{state.message}</p>}
    </form>
  );
}

// app/api/webhooks/payments/route.js — for an outside caller
export async function POST(request) {
  const raw = await request.text();                       // raw body for signature check
  if (!verifySignature(raw, request.headers.get('x-signature'))) {
    return new Response('Invalid signature', { status: 401 });
  }
  const event = JSON.parse(raw);
  await markOrderPaid(event.orderId);
  return Response.json({ received: true });
}`,
  walk: [
    "The actions file starts with 'use server', so `addReview` runs on the server and can use the database directly.",
    "It verifies the session first and never trusts a user id from the form.",
    "`safeParse` validates and converts the form data; on failure it returns field errors as data for the form to show.",
    "It checks permission (only buyers can review), saves, and calls `revalidateTag` so the cached reviews list refreshes.",
    "The form uses `useActionState` to show field errors, the final message and a pending state.",
    "The webhook uses a Route Handler because the payment provider needs a stable URL; it verifies the signature on the raw body before trusting the event."
  ],
  blocks: {
    main: ["jsx", "A safe Server Action with a form, plus a webhook Route Handler"],
    intro: "Run the validation idea: form values arrive as strings and errors come back as data:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Return field errors instead of throwing",
        src: "function validateReview(input) {\n  const errors = {};\n  const rating = Number(input.rating); // form values are always strings\n  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Choose 1 to 5 stars';\n  if (!input.text || input.text.length < 10) errors.text = 'Write at least 10 characters';\n  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { rating, text: input.text } };\n}\nconsole.log(validateReview({ rating: '7', text: 'Nice' }));\nconsole.log(validateReview({ rating: '5', text: 'Fast and quiet laptop' }));",
        out: "{\n  ok: false,\n  errors: {\n    rating: 'Choose 1 to 5 stars',\n    text: 'Write at least 10 characters'\n  }\n}\n{ ok: true, data: { rating: 5, text: 'Fast and quiet laptop' } }",
        notes: [
          "In real code a schema library like Zod does this for you with safeParse."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "caller", label: "Caller (0 = your form, 1 = payment webhook, 2 = mobile app)", min: 0, max: 2, value: 0 },
      { id: "auth", label: "Action checks the session (0 = no, 1 = yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.caller > 0) return "<b style='color:#60a5fa'>Route Handler.</b> A stable URL with standard HTTP; verify signatures or tokens inside.";
      return v.auth
        ? "<b style='color:#4ade80'>Server Action, safe.</b> Session verified, input validated, data revalidated."
        : "<b style='color:#f87171'>Server Action, unsafe.</b> Anyone can call its endpoint directly with crafted data.";
    }
  },
  exercises: [
    [
      "Choose the tool",
      "A CMS should notify your app when an article is published so the page refreshes. Server Action or Route Handler?",
      "Who is the caller?",
      "A Route Handler, because an outside service needs a stable URL. Inside it, verify the CMS's secret and call revalidateTag."
    ],
    [
      "Spot the vulnerability",
      "An action does `await db.review.delete(formData.get('reviewId'))` with no other checks. What is wrong?",
      "Who can call it, and with which id?",
      "Anyone can call the action with any reviewId and delete other people's reviews. Verify the session and that the review belongs to the user."
    ],
    [
      "Why does the new item not appear?",
      "An action saves a product, but the product list still shows old data. What is missing?",
      "Cached data must be refreshed.",
      "Call revalidatePath('/products') or revalidateTag('products') after saving."
    ]
  ],
  myths: [
    ["Server Actions are private functions.", "They are reachable over HTTP; treat them like public endpoints."],
    ["Client-side validation is enough.", "Anyone can skip the browser; validate on the server too."],
    ["Server Actions replace Route Handlers.", "Route Handlers are still the right tool for outside callers, webhooks and downloads."],
    ["Use Server Actions to fetch data for rendering.", "Load data in Server Components; actions are for mutations."],
    ["The proxy protects all actions.", "Each action must check the session and permissions itself."]
  ],
  mistakes: [
    "Taking the user id from form data.",
    "Throwing for validation errors instead of returning them.",
    "Forgetting to revalidate after saving.",
    "Parsing a webhook body as JSON before verifying its signature.",
    "Using Server Actions for reads."
  ],
  say: "Server Actions are async functions marked 'use server' that run on the server and can be passed straight to a form or called from my components, so mutations need no hand-written API route or fetch call; with useActionState I get the result and pending state, and the form even works before JavaScript loads. Inside each action I verify the session, check permissions for that specific resource, validate the FormData with a schema like Zod and return field errors as data, save, then call revalidateTag or revalidatePath so cached pages update, optionally redirecting. I treat every action as a public endpoint, because it is one. Route Handlers are route.js files exporting GET, POST and so on with Web Request and Response objects; I use them when the caller is not my own UI: webhooks, mobile apps, partner APIs, downloads and streams, verifying signatures or tokens there. Simple rule: my UI changes data, Server Action; someone else needs a URL, Route Handler.",
  follow: [
    "Close with the rule: your UI's changes, action; anyone else's URL, handler; both authenticated and validated.",
    ["Can Server Actions be called without a form?", "Yes, from event handlers or effects, usually inside startTransition."],
    ["Do Server Actions run in parallel?", "From one client, Next.js sends them one at a time; design for that and avoid long-running actions."],
    ["Are GET Route Handlers cached?", "In Next.js 15 and later they are not cached by default; you opt in."],
    ["How do you stop someone calling an expensive action in a loop?", "Rate-limit by user or IP inside the action or in your infrastructure."]
  ],
  check: [
    ["When should you choose a Route Handler over a Server Action?", "When something outside your own UI needs an HTTP endpoint, such as a webhook or mobile app."],
    ["Why must a Server Action check authentication itself?", "It is a public endpoint that can be called directly with any data."]
  ],
  quiz: [
    ["What directive marks Server Actions?", "'use server'."],
    ["How should validation errors be reported from an action?", "Returned as data, such as fieldErrors, not thrown."],
    ["What should you call after saving so cached pages update?", "revalidatePath or revalidateTag."],
    ["Why read a webhook's raw body as text first?", "Signature verification needs the exact raw body."]
  ],
  keys: [
    "Server Actions: mutations from your own UI, with form support and revalidation.",
    "Route Handlers: HTTP endpoints for webhooks, apps, partners and downloads.",
    "Every action: verify session, check permission, validate with a schema.",
    "Return errors as data and revalidate after changes."
  ],
  moreKeys: [
    "Load data in Server Components, not actions.",
    "Verify webhook signatures on the raw body."
  ],
  rule: "Your UI's changes go through actions; everyone else gets a route; both check ID.",
  portal: {
    good: [
      "Server Actions ('use server') for your UI's mutations: verify session, check permission, validate with Zod, save, revalidate, return errors as data.",
      "Route Handlers (route.js GET/POST) for webhooks, mobile apps and external APIs; actions are public endpoints too."
    ],
    code: {
      lang: "js",
      tags: ["nextjs", "server actions", "validation"],
      src: "'use server';\nexport async function addReview(prev, formData) {\n  const session = await verifySession();\n  const parsed = Schema.safeParse(Object.fromEntries(formData));\n  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };\n}"
    }
  }
});
