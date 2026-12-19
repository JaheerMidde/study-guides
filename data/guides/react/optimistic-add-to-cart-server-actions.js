registerGuide("optimistic-add-to-cart-server-actions", {
  id: "optimistic-add-to-cart-server-actions",
  track: "react",
  order: 36,
  level: "Hard",
  title: "Optimistic add-to-cart with Server Actions: races, rollback and double submits",
  concepts: ["react", "nextjs", "server-actions", "useOptimistic", "forms"],
  goal: "You will be able to build an Add to Cart button that updates the cart count instantly, explain what Server Actions and `useOptimistic` do in plain words, and handle the three things that go wrong: responses arriving out of order, the server saying no, and the user clicking twice.",
  expects: "The interviewer wants to see that you know optimistic UI is a promise you might have to take back. Explain the happy path simply, then show you have thought about failure: rollback with a clear message, ordering, and making the server safe against duplicate requests.",
  ask: [
    "What is optimistic UI, and why use it for Add to Cart?",
    "What does `useOptimistic` do, and what happens if the Server Action fails?",
    "How can a fast double click add two items, and how do you stop it on both client and server?",
    "How do you avoid an older response overwriting a newer one?"
  ],
  words: [
    ["Optimistic UI", "Showing the result of an action straight away, before the server confirms it, because it almost always succeeds."],
    ["Server Action", "An async function marked with `'use server'` that runs on the server but can be called from a form or a button in the browser, like a built-in API endpoint."],
    ["useOptimistic", "A React hook that shows a temporary value while an action is running. When the action finishes, React switches back to the real state."],
    ["Transition", "React's name for a non-urgent update. Server Actions called from forms run inside a transition, which is when optimistic values are shown."],
    ["Rollback", "Undoing the optimistic change when the server reports a failure, such as 'out of stock'."],
    ["useActionState", "A React hook that runs an action and keeps its last result, for example `{ error: 'Out of stock' }`, so you can show it."],
    ["useFormStatus", "A React hook that tells a button inside a form whether that form is currently submitting, so it can show 'Adding…' or disable itself."],
    ["Double submit", "The same action sent twice, usually by a fast double click or a retry, which can add two items instead of one."],
    ["Idempotency key", "A unique ID sent with a request. If the server sees the same ID again, it ignores the repeat, so retries are safe."],
    ["Race condition", "When the result depends on which of two requests finishes first, for example an older response arriving after a newer one."],
    ["revalidatePath / revalidateTag", "Next.js functions that refresh cached server data after a change, so the real cart is re-read."],
    ["Source of truth", "Where the real value lives. For a cart this is the server; the optimistic number is only a preview."]
  ],
  like: [
    "A waiter who writes your order on the board before the kitchen confirms",
    "You order a coffee and the waiter immediately writes it on your table's board. Almost always the kitchen makes it. If they have run out of milk, the waiter rubs it off and tells you why.",
    [
      ["Optimistic update", "Writing the coffee on the board straight away."],
      ["Server Action", "The kitchen actually making it."],
      ["Rollback", "Rubbing it off and saying 'sorry, no milk'."],
      ["Idempotency key", "An order number, so the kitchen does not make two coffees if the waiter shouts the order twice."]
    ]
  ],
  flow: [
    "1. User clicks Add: the count goes up instantly via `useOptimistic`",
    "2. The Server Action runs and saves the change on the server",
    "3. Success: revalidate so the real cart matches the preview",
    "4. Failure: React drops the optimistic value; show a clear message",
    "5. Safety: disable while pending, and send an idempotency key the server checks"
  ],
  who: ["instant preview", "server is truth", "automatic rollback", "pending state", "idempotency key"],
  read: "Show the new cart count instantly with `useOptimistic`, let the Server Action save it, refresh the real data on success, show a message when it fails (React drops the preview automatically), and protect against double clicks with a pending state and an idempotency key on the server.",
  explain: [
    "Clicking Add to Cart and waiting 600 milliseconds for the count to change feels slow, even though the request almost always succeeds. Optimistic UI fixes the feel: show the new count immediately and let the server catch up. In React 19 you do this with `useOptimistic`. You give it the real cart and a function that describes the change, and it gives you a temporary value to display while the action runs.",
    "The action itself is a Server Action: a function with `'use server'` that saves the item. When it finishes, you call `revalidatePath` or `revalidateTag`, so the page re-reads the real cart from the server. The nice part is rollback: if the action throws or returns without the real state changing, React simply stops showing the optimistic value when the transition ends, so the count goes back by itself. Your job is to explain why, for example with `useActionState` returning `{ error: 'Out of stock' }`.",
    "Then think about the messy cases. A fast double click can send two requests and add two laptops, so disable the button while the form is pending with `useFormStatus`, and, more importantly, send an idempotency key that the server remembers, because client-side protection can always be bypassed by retries or slow networks. Out-of-order responses are less of a problem with Next.js Server Actions because the client sends them one at a time, but if you call your own APIs, use 'set quantity to 3' instead of 'add one', or ignore responses older than the latest one you sent."
  ],
  steps: [
    [
      "Start with a plain Server Action",
      "Write `async function addToCart(formData)` with `'use server'`. It reads the product id, saves the item for the current user (from the session cookie, never from the form), and calls `revalidateTag('cart')`. Use it as `<form action={addToCart}>` so it works even before JavaScript loads.",
      "Why first: get the correct, slow version working before you make it feel fast."
    ],
    [
      "Add the optimistic count",
      "In a client component, `const [optimisticCount, addOptimistic] = useOptimistic(count, (current, delta) => current + delta)`. In the form's action, call `addOptimistic(1)` and then `await addToCart(formData)`. Display `optimisticCount`.",
      "`count` comes from the server. The optimistic value is just a preview layered on top while the action runs."
    ],
    [
      "Make failure visible",
      "Return `{ ok: false, error: 'Only 2 left in stock' }` from the action instead of throwing for expected problems, and keep that result with `useActionState`. Show the message next to the button. The optimistic count disappears automatically when the transition ends, because the real `count` did not change.",
      "A rollback without a message looks like a bug. Always say why."
    ],
    [
      "Stop double clicks in the browser",
      "Inside the form, a `SubmitButton` uses `useFormStatus()` to read `pending`, then sets `disabled={pending}` and shows 'Adding…'. This prevents most accidental double submits.",
      "It is a usability fix, not a safety guarantee, which is why the next step matters."
    ],
    [
      "Make the server safe with an idempotency key",
      "Generate a key per click with `crypto.randomUUID()` inside the action wrapper (not during render, which would cause a hydration mismatch) and add it to the form data. On the server, store processed keys for a few minutes (for example in Redis) and return the earlier result if a key repeats. Now network retries and double clicks can never add two items.",
      "Prefer operations that are naturally safe to repeat, such as 'set quantity to 2', where it fits the product."
    ],
    [
      "Handle ordering and keep the server as truth",
      "Next.js sends Server Actions from one client one at a time, which avoids most ordering bugs. If you call your own endpoints in parallel, attach a sequence number and ignore responses older than the newest one. After every action, revalidate so the UI shows the server's real cart, not just your guess.",
      "Test with DevTools network throttling and fast clicking, and a server that randomly fails."
    ]
  ],
  detail: {
    gives: "An Add to Cart that feels instant, never double-adds, and clearly explains itself when the server refuses.",
    not: "Optimistic UI is not right for everything. Payments, irreversible actions and anything that fails often should show a real pending state instead."
  },
  tables: [
    {
      at: 3,
      title: "What happens in each case",
      head: ["Case", "What the user sees", "What makes it correct"],
      rows: [
        ["Success", "Count goes up instantly and stays", "Server saves, revalidateTag refreshes the real cart"],
        ["Out of stock", "Count goes up, then back, with a message", "Action returns an error; React drops the optimistic value"],
        ["Double click", "Button disabled after the first click", "useFormStatus pending plus server idempotency key"],
        ["Network retry", "One item, not two", "Server returns the stored result for a repeated key"],
        ["Slow network", "Instant count, 'Adding…' on the button", "Optimistic value shown during the transition"]
      ],
      note: "The server is always the source of truth. The optimistic value only decides what the user sees for a moment."
    }
  ],
  more: {
    6: {
      how: "If you ever send requests in parallel, ignore responses older than the newest one:",
      lang: "js",
      code: "const responses = [{ seq: 2, qty: 2 }, { seq: 1, qty: 1 }]; // arrived in this order\nlet latest = 0;\nlet shown = 0;\nfor (const r of responses) {\n  if (r.seq > latest) { latest = r.seq; shown = r.qty; }\n}\nconsole.log('shown quantity:', shown);",
      out: "shown quantity: 2",
      see: "The older response (seq 1) arrived last but was ignored, so the screen keeps the newest quantity."
    }
  },
  staff: [
    "Once you're comfortable with the pattern, standardise it: one `useOptimisticMutation`-style helper or shared component, so every team gets pending state, error messages and idempotency keys without re-inventing them.",
    "Decide per action whether optimism is appropriate, based on failure rate and cost of being wrong. Add to Cart and Like are good candidates; Place Order is not.",
    "Track rollback rate as a metric. If many optimistic updates roll back (for example because stock is often wrong), fix the data or stop being optimistic there.",
    "Idempotency belongs in the backend contract, not just this button. Store keys with a short expiry and return the original response, so mobile apps and retries benefit too."
  ],
  deeper: {
    titles: [
      "A shared helper for optimistic mutations",
      "When optimistic UI is the wrong choice",
      "Rollback rate as a product metric",
      "Idempotency as part of the backend contract"
    ],
    next: ["fix-fetch-race", "gssp-to-app-router", "zustand-cross-user-ssr-leak"]
  },
  practice: {
    title: "Break it on purpose",
    after: 5,
    points: [
      ["Throttle to Slow 3G", "The count should still change instantly."],
      ["Click five times quickly", "The server should record one add per intended click."],
      ["Make the action fail", "The count should return and a message should appear."]
    ]
  },
  senior: {
    layers: {
      title: "Optimistic add-to-cart failure modes",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Count jumps back with no explanation", "Error not surfaced", "Return an error result and show it with useActionState"],
        ["Two items added on double click", "No pending state, no idempotency", "useFormStatus disable plus server idempotency key"],
        ["Count wrong after several quick adds", "Responses applied out of order", "Sequential actions, sequence numbers or set-quantity operations"],
        ["Preview never matches server", "No revalidation after the action", "revalidateTag('cart') in the action"],
        ["Another user's cart affected", "User id taken from form data", "Read the user from the session on the server"]
      ],
      note: "Every Server Action is a public endpoint. Check who the user is and validate input inside it."
    },
    groups: [
      [
        "Security reminder",
        [
          ["Server Actions are public", "Anyone can call them with any arguments, so authenticate and validate inside the action."],
          ["Never trust client totals", "Compute prices and quantities on the server."]
        ]
      ]
    ],
    measure: [
      "Time from click to visible count change (should be under 100 ms).",
      "Rollback rate and duplicate-key hit rate on the server."
    ],
    code: {
      lang: "js",
      src: "const realCount = 3;\nconst pending = [1];\nconst optimistic = pending.reduce((n, d) => n + d, realCount);\nconsole.log('showing', optimistic, 'while saving; real is', realCount);",
      see: "`showing 4 while saving; real is 3`. The optimistic value is the real value plus pending changes."
    },
    add: "A senior answer builds the correct server action first, layers useOptimistic on top, surfaces errors, prevents double submits on both sides with pending state and idempotency keys, handles ordering, and treats every Server Action as a public, authenticated endpoint."
  },
  sources: [
    ["React Docs: useOptimistic", "https://react.dev/reference/react/useOptimistic"],
    ["React Docs: useActionState and useFormStatus", "https://react.dev/reference/react/useActionState"],
    ["Next.js Docs: Updating Data with Server Functions", "https://nextjs.org/docs/app/getting-started/updating-data"]
  ],
  code: `// app/cart/actions.js
'use server';
import { revalidateTag } from 'next/cache';
import { getUserId } from '@/lib/session';
import { db, seenKey } from '@/lib/db';

export async function addToCart(prevState, formData) {
  const userId = await getUserId();               // from the session, never from the form
  const productId = String(formData.get('productId'));
  const key = String(formData.get('idempotencyKey'));

  if (await seenKey(key)) return { ok: true };    // repeat of a request we already handled

  const inStock = await db.reserve(productId, 1);
  if (!inStock) return { ok: false, error: 'Sorry, this item just sold out.' };

  await db.addItem(userId, productId, key);
  revalidateTag('cart');                          // re-read the real cart
  return { ok: true };
}

// app/cart/AddToCart.jsx
'use client';
import { useActionState, useOptimistic } from 'react';
import { useFormStatus } from 'react-dom';
import { addToCart } from './actions';

function SubmitButton() {
  const { pending } = useFormStatus();            // true while this form submits
  return <button disabled={pending}>{pending ? 'Adding…' : 'Add to cart'}</button>;
}

export function AddToCart({ productId, count }) {
  const [optimisticCount, addOptimistic] = useOptimistic(count, (n, delta) => n + delta);
  const [state, formAction] = useActionState(async (prev, formData) => {
    formData.set('idempotencyKey', crypto.randomUUID()); // one key per click, made in the browser
    addOptimistic(1);                             // show +1 immediately
    return addToCart(prev, formData);             // if it fails, React drops the +1
  }, { ok: true });

  return (
    <form action={formAction}>
      <input type="hidden" name="productId" value={productId} />
      <span>Cart: {optimisticCount}</span>
      <SubmitButton />
      {!state.ok && <p role="alert">{state.error}</p>}
    </form>
  );
}`,
  walk: [
    "The Server Action gets the user from the session, so nobody can add items to someone else's cart by editing the form.",
    "If the idempotency key was already handled, it returns early, so a double submit or retry never adds a second item.",
    "Expected failures like 'sold out' are returned as a result, not thrown, so the client can show a friendly message.",
    "`useOptimistic` adds 1 to the displayed count straight away. When the action finishes, React shows the real `count` again, which is higher on success and unchanged on failure.",
    "`SubmitButton` uses `useFormStatus` to disable itself while the form is pending.",
    "The idempotency key is created inside the action, once per click. Creating it during render would give different values on the server and in the browser and cause a hydration mismatch. A network retry of the same request still carries the same key."
  ],
  blocks: {
    main: ["jsx", "Server Action with idempotency, plus useOptimistic and useFormStatus"],
    intro: "This is how the server side of idempotency works, in a tiny runnable model:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Idempotency key stops double adds",
        src: "const processed = new Set();\nlet cartQty = 0;\nfunction addToCart(requestId) {\n  if (processed.has(requestId)) return 'duplicate ignored';\n  processed.add(requestId);\n  cartQty++;\n  return 'added';\n}\nconsole.log(addToCart('req-1'));\nconsole.log(addToCart('req-1')); // double click resent the same request\nconsole.log(addToCart('req-2')); // a genuinely new click\nconsole.log('quantity:', cartQty);",
        out: "added\nduplicate ignored\nadded\nquantity: 2",
        notes: [
          "In production the processed keys live in a shared store such as Redis, with an expiry of a few minutes."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "fail", label: "Server result (0 = success, 1 = out of stock)", min: 0, max: 1, value: 0 },
      { id: "clicks", label: "Clicks before the first response", min: 1, max: 4, value: 2 },
      { id: "key", label: "Idempotency key and pending state (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.fail) {
        return "<b style='color:#facc15'>Rolled back.</b> The count showed +1, then returned to the real value, with the message 'Sorry, this item just sold out.'";
      }
      const added = v.key ? 1 : v.clicks;
      const colour = added === 1 ? '#4ade80' : '#f87171';
      return `<b style='color:${colour}'>${added} item${added === 1 ? '' : 's'} added</b> after ${v.clicks} quick click${v.clicks === 1 ? '' : 's'}.` +
        (added === 1 ? ' The count changed instantly and matches the server.' : ' Add a pending state and an idempotency key.');
    }
  },
  exercises: [
    [
      "Where did my rollback code go?",
      "A teammate asks where to write the code that puts the count back when the action fails. What do you tell them?",
      "What does useOptimistic show after the transition ends?",
      "You do not write it. When the action finishes, React shows the real state again. If the server did not change the cart, the count is simply back to where it was. You only need to show a message."
    ],
    [
      "Why is disabling the button not enough?",
      "The button is disabled while pending, yet the logs show duplicate adds from mobile users. Why?",
      "What else can repeat a request?",
      "Network retries, a slow connection or a page reload can resend the request. Only a server-side idempotency key makes repeats harmless."
    ],
    [
      "Security check",
      "The form sends `userId` as a hidden field and the action uses it. What is the problem?",
      "Can users edit hidden fields?",
      "Anyone can change it and add items to another user's cart. Read the user from the session on the server."
    ]
  ],
  myths: [
    ["You must write manual rollback code with useOptimistic.", "React stops showing the optimistic value when the action finishes, so it rolls back automatically."],
    ["Disabling the button fully prevents duplicate adds.", "Retries and slow networks can still resend. Use a server-side idempotency key."],
    ["Server Actions are private because they live in my code.", "They are public endpoints. Authenticate and validate inside them."],
    ["Optimistic UI is always better.", "Not for payments or actions that often fail; there, an honest pending state is better."],
    ["The optimistic value is the new truth.", "The server is the truth. Revalidate after each action so the UI shows real data."]
  ],
  mistakes: [
    "Taking the user id from form data instead of the session.",
    "Silently rolling back with no message.",
    "Forgetting to revalidate the cart after the action.",
    "Using 'add one' operations sent in parallel with no ordering.",
    "Throwing for expected errors instead of returning a result."
  ],
  say: "Optimistic UI shows the result immediately because Add to Cart almost always succeeds. In React 19 I keep the real cart count from the server and use useOptimistic to show the count plus one while a Server Action saves the item. The action reads the user from the session, validates stock and calls revalidateTag so the real cart is re-read. If it fails, React drops the optimistic value when the transition ends, so I only need to show why, which I do by returning an error result and reading it with useActionState. For double submits I disable the button with useFormStatus, but the real protection is an idempotency key that the server remembers, because retries can always resend. Next.js sends Server Actions one at a time, which avoids most ordering problems; with my own parallel endpoints I use sequence numbers or set-quantity operations. I measure click-to-update time and rollback rate.",
  follow: [
    "End with the principle: show the guess instantly, but let the server decide.",
    ["Why return errors instead of throwing?", "Expected problems like out of stock are normal outcomes. Returning them lets the UI show a message; throwing would hit an error boundary."],
    ["Does the form work without JavaScript?", "Yes. A form whose action is a Server Action submits normally before hydration, which is called progressive enhancement."],
    ["How long should idempotency keys be stored?", "Long enough to cover retries, typically minutes to a day, with automatic expiry."],
    ["When would you not use optimistic UI?", "For payments, irreversible actions, or actions with high failure rates."]
  ],
  check: [
    ["What does useOptimistic show while an action is running?", "A temporary value computed from the real state and your update function."],
    ["What happens to the optimistic value if the Server Action fails?", "React stops showing it when the action ends, so the display returns to the real state."]
  ],
  quiz: [
    ["Which hook lets a submit button know its form is pending?", "`useFormStatus` (from react-dom)."],
    ["What makes repeated requests harmless on the server?", "An idempotency key that the server remembers."],
    ["Where should a Server Action get the user id from?", "The session on the server, never from form data."],
    ["Which function refreshes the cached cart after a change?", "`revalidateTag('cart')` (or `revalidatePath`)."]
  ],
  keys: [
    "useOptimistic shows a preview; the server stays the source of truth.",
    "Rollback is automatic; always show a message saying why.",
    "Prevent double adds with pending state and, crucially, a server idempotency key.",
    "Treat Server Actions as public endpoints: authenticate and validate."
  ],
  moreKeys: [
    "Revalidate after every action so the preview is replaced by real data.",
    "Avoid parallel 'add one' requests; use sequence numbers or set-quantity operations."
  ],
  rule: "Show the guess now, let the server decide, and make repeats harmless.",
  portal: {
    good: [
      "useOptimistic shows +1 while a Server Action saves; React drops it automatically if the action fails, so show a message via useActionState.",
      "Stop double submits with useFormStatus and a server idempotency key; read the user from the session and revalidate after saving."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "server-actions", "useOptimistic"],
      src: "const [count, addOptimistic] = useOptimistic(realCount, (n, d) => n + d);\n// in the action: addOptimistic(1); await addToCart(formData);"
    }
  }
});
