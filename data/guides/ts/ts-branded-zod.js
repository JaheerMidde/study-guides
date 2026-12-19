registerGuide("ts-branded-zod", {
  id: "ts-branded-zod",
  track: "ts",
  order: 5,
  level: "Hard",
  title: "Branded types, type-safe APIs and runtime validation with Zod",
  replacesTitle: "What is a branded type, and how does Zod help?",
  concepts: ["typescript", "branded types", "zod", "runtime validation", "api types"],
  goal: "You will be able to explain why TypeScript types alone cannot protect you from bad data at runtime, use Zod schemas to validate data at the edges of your app and get types from them, and use branded types so that values which are both strings (like a user id and an order id) cannot be mixed up.",
  expects: "The interviewer wants to hear that types disappear after compiling, so data from APIs, forms and storage must be validated at runtime, and that schemas can be the single source for both the check and the type. Branded types show you understand TypeScript's structural typing and how to add 'nominal' safety on top.",
  ask: [
    "Why is `const user = (await res.json()) as User` unsafe?",
    "How does Zod give you both runtime validation and a TypeScript type?",
    "What is a branded type, and what problem does it solve?",
    "Where in an app should validation happen?"
  ],
  words: [
    ["Compile time", "When TypeScript checks your code. Types exist only here."],
    ["Runtime", "When the JavaScript actually runs in the browser or on the server. Types are gone; only real checks protect you."],
    ["Type assertion (as)", "`value as User` tells TypeScript to trust you. It performs no check at runtime."],
    ["Runtime validation", "Code that actually inspects data while the app runs and rejects anything with the wrong shape."],
    ["Zod", "A popular library for describing data shapes as schemas, validating data against them and inferring TypeScript types."],
    ["Schema", "A description of valid data, such as `z.object({ id: z.string(), price: z.number().positive() })`."],
    ["parse / safeParse", "`parse` returns valid data or throws; `safeParse` returns `{ success, data }` or `{ success: false, error }` without throwing."],
    ["z.infer", "`type Product = z.infer<typeof ProductSchema>` creates a TypeScript type from a schema, so the two never drift apart."],
    ["Structural typing", "TypeScript treats types as compatible if their shapes match, so two different kinds of string ids are interchangeable by default."],
    ["Branded type", "A type with an invisible tag, such as `string & { __brand: 'UserId' }`, so it cannot be mixed with other strings by accident."],
    ["Boundary", "A place where data enters your code: API responses, request bodies, form submissions, URL parameters, localStorage, environment variables."],
    ["Coercion", "Converting input, such as turning the string '42' from a form into the number 42 (`z.coerce.number()`)."]
  ],
  like: [
    "Airport security and boarding passes",
    "A type annotation is a passenger saying 'trust me, I am allowed on'. Runtime validation is the security scanner that actually checks. A branded type is the coloured boarding pass: a domestic pass and an international pass are both paper, but the gate only accepts the right colour.",
    [
      ["as User", "Taking the passenger's word for it."],
      ["Zod parse at the boundary", "The security scanner at the entrance."],
      ["z.infer", "The scanner's rules printed as the passenger guide, always matching."],
      ["Branded UserId", "A boarding pass colour that only fits the right gate."]
    ]
  ],
  flow: [
    "1. Treat data entering the app as unknown",
    "2. Validate it with a Zod schema at the boundary",
    "3. Derive the TypeScript type from the schema with z.infer",
    "4. Brand values that must not be mixed up (ids, money, emails)",
    "5. Inside the app, trust the validated, branded types"
  ],
  who: ["types vanish at runtime", "validate at boundaries", "z.infer", "branded ids", "trust inside"],
  read: "TypeScript types disappear at runtime, so validate data where it enters the app with a schema such as Zod, and derive types from the schema so they never drift. Use branded types for values that share a primitive type but must not be confused, such as user ids and order ids.",
  explain: [
    "TypeScript checks your code before it runs, then removes all types. So `const user = (await res.json()) as User` compiles, but if the API returns `{ name: null }` or changes a field name, nothing stops the bad data; it flows through your app until something crashes far away from the cause. Any data from outside your code (API responses, form fields, URL parameters, localStorage, messages from other windows, environment variables) needs an actual check at runtime.",
    "Zod lets you write that check once as a schema: `const ProductSchema = z.object({ id: z.string(), name: z.string(), price: z.number().positive() })`. `ProductSchema.parse(data)` returns typed, valid data or throws a detailed error; `safeParse` returns a result object instead. Then `type Product = z.infer<typeof ProductSchema>` gives you the TypeScript type from the same schema, so the runtime check and the static type can never disagree. Schemas can also transform input, for example coercing form strings to numbers or trimming text.",
    "Branded types solve a different problem. TypeScript is structural: if two types have the same shape, they are interchangeable. A `userId: string` and an `orderId: string` are both just strings, so `getOrder(userId)` compiles even though it is a bug. A branded type adds an invisible tag: `type UserId = string & { readonly __brand: 'UserId' }`. A plain string is no longer accepted where a UserId is required; you only get one by validating (for example `z.string().uuid().brand<'UserId'>()`) or through a small constructor function. Inside your app, the compiler now stops you from passing the wrong id."
  ],
  steps: [
    [
      "Stop using as for outside data",
      "Search for `as` casts on `res.json()`, `JSON.parse` and form data. Each one is an unchecked assumption.",
      "Replace them with validation at the boundary; keep the rest of the code unchanged."
    ],
    [
      "Write a schema and infer the type",
      "`const ProductSchema = z.object({ id: z.string(), name: z.string().min(1), price: z.number().nonnegative() }); export type Product = z.infer<typeof ProductSchema>;`",
      "Delete any hand-written `Product` interface; the schema is now the single source of truth."
    ],
    [
      "Validate at the boundary",
      "In the API client: `const data: unknown = await res.json(); return ProductSchema.parse(data);`. For user input: `const result = SignupSchema.safeParse(Object.fromEntries(formData)); if (!result.success) return { fieldErrors: result.error.flatten().fieldErrors };`.",
      "Use `parse` where invalid data is a bug (API contract broken) and `safeParse` where it is expected (user input)."
    ],
    [
      "Brand ids and other confusable values",
      "`const UserId = z.string().uuid().brand<'UserId'>(); type UserId = z.infer<typeof UserId>;` and the same for `OrderId`. Functions then take `(userId: UserId)` and `(orderId: OrderId)`.",
      "Passing an OrderId where a UserId is expected is now a compile error."
    ],
    [
      "Create branded values only through checks",
      "Without Zod: `function toUserId(s: string): UserId { if (!/^u_[a-z0-9]+$/.test(s)) throw new Error('Bad user id'); return s as UserId; }`. This is the only place an `as` cast is allowed.",
      "A brand is a promise that the value was checked; keep the cast inside the checking function."
    ],
    [
      "Validate configuration and environment variables too",
      "`const Env = z.object({ DATABASE_URL: z.string().url(), STRIPE_KEY: z.string().min(1) }); export const env = Env.parse(process.env);` at startup.",
      "The app fails fast with a clear message instead of crashing later with undefined."
    ]
  ],
  detail: {
    gives: "Data that is checked once where it enters, precise types inside the app that match the checks, and compile errors when values like ids are mixed up.",
    not: "Validation is not free; very large payloads cost CPU to validate. Validate at boundaries, not repeatedly inside hot loops."
  },
  tables: [
    {
      at: 1,
      title: "Casting versus validating",
      head: ["Code", "Checked at runtime?", "If the API changes"],
      rows: [
        ["`(await res.json()) as Product`", "No", "Bad data spreads; crash far away"],
        ["`ProductSchema.parse(await res.json())`", "Yes", "Clear error at the boundary"],
        ["`ProductSchema.safeParse(...)`", "Yes", "You handle the failure explicitly"]
      ],
      note: "`as` is a promise to the compiler; parse is a check of the data."
    },
    {
      at: 4,
      title: "Where to validate",
      head: ["Boundary", "Example", "parse or safeParse"],
      rows: [
        ["API responses", "Product list from the backend", "parse (contract broken is a bug)"],
        ["Form submissions", "Signup form", "safeParse (show field errors)"],
        ["URL and search params", "`?page=abc`", "safeParse with defaults"],
        ["localStorage", "Saved cart", "safeParse, discard if invalid"],
        ["Environment variables", "DATABASE_URL", "parse at startup"]
      ],
      note: "Inside the app, trust the validated types."
    }
  ],
  more: {
    3: {
      how: "A tiny hand-written validator shows what parse does: check, then return typed data or an error:",
      lang: "js",
      code: "function parseProduct(input) {\n  const errors = [];\n  if (typeof input?.id !== 'string') errors.push('id must be a string');\n  if (typeof input?.price !== 'number' || input.price < 0) errors.push('price must be a non-negative number');\n  return errors.length ? { success: false, errors } : { success: true, data: { id: input.id, price: input.price } };\n}\nconsole.log(parseProduct({ id: 'p1', price: 999 }));\nconsole.log(parseProduct({ id: 42, price: '999' }));",
      out: "{ success: true, data: { id: 'p1', price: 999 } }\n{\n  success: false,\n  errors: [ 'id must be a string', 'price must be a non-negative number' ]\n}",
      see: "Zod does this for you, with much richer rules and error messages, and gives you the TypeScript type too."
    }
  },
  staff: [
    "Once you're comfortable with schemas, share them between frontend and backend (or generate them from OpenAPI), so both sides validate the same contract.",
    "Decide a policy for invalid API data: fail loudly in development, and in production log the error with details and show a friendly fallback rather than a blank page.",
    "Brand domain values that cause real incidents when confused: ids of different entities, money in cents versus units, sanitised versus raw HTML.",
    "Watch bundle size and performance: Zod adds code to the client; validate large lists once, and consider lighter schema libraries or server-only validation where appropriate."
  ],
  deeper: {
    titles: [
      "Sharing schemas between frontend and backend",
      "A policy for invalid API data",
      "Which values deserve a brand",
      "Validation cost and bundle size"
    ],
    next: ["unknown", "server-actions-route-handlers", "ts-types-from-values"]
  },
  practice: {
    title: "Harden one API call",
    after: 3,
    points: [
      ["Find", "A response cast with as."],
      ["Replace", "A schema with parse and a z.infer type."],
      ["Brand", "The id fields that flow into other calls."]
    ]
  },
  senior: {
    layers: {
      title: "Data safety problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Crash deep in a component after an API change", "Response cast with as", "Validate with a schema at the client"],
        ["Type and validation rules disagree", "Interface and validator written separately", "z.infer from the schema"],
        ["Wrong record updated", "User id passed where order id expected", "Branded id types"],
        ["App starts, then crashes on a missing env var", "No config validation", "Parse env at startup"],
        ["Form shows a generic error", "parse throws on user input", "safeParse with field errors"]
      ],
      note: "Check at the edges, brand what can be confused, trust inside."
    },
    groups: [
      [
        "Structural versus nominal",
        [
          ["Structural (TypeScript default)", "Same shape, same type: UserId and OrderId strings are interchangeable."],
          ["Nominal (with brands)", "A tag makes otherwise identical types incompatible."]
        ]
      ]
    ],
    measure: [
      "Validation failures per endpoint (spots contract drift early).",
      "Number of `as` casts on external data (aim to zero)."
    ],
    code: {
      lang: "js",
      src: "const userId = 'u_123';\nconst orderId = 'o_987';\nconsole.log(typeof userId === typeof orderId ? 'both just strings at runtime' : 'different');",
      see: "`both just strings at runtime`. Brands exist only in types, which is why they cost nothing at runtime."
    },
    add: "A strong answer explains that types vanish at runtime, validates every boundary with schemas and derives types with z.infer, chooses parse or safeParse by context, brands confusable values created only through checks, and validates configuration at startup."
  },
  sources: [
    ["Zod Documentation", "https://zod.dev/"],
    ["Zod: Brands", "https://zod.dev/api#branded-types"],
    ["TypeScript Handbook: Type Compatibility (structural typing)", "https://www.typescriptlang.org/docs/handbook/type-compatibility.html"]
  ],
  code: `import { z } from 'zod';

// 1. Branded ids: both are strings, but cannot be mixed up
export const UserId = z.string().regex(/^u_[a-z0-9]+$/).brand<'UserId'>();
export const OrderId = z.string().regex(/^o_[a-z0-9]+$/).brand<'OrderId'>();
export type UserId = z.infer<typeof UserId>;
export type OrderId = z.infer<typeof OrderId>;

// 2. One schema = runtime check + TypeScript type
export const OrderSchema = z.object({
  id: OrderId,
  userId: UserId,
  total: z.number().nonnegative(),
  status: z.enum(['pending', 'paid', 'shipped']),
  createdAt: z.coerce.date(),           // ISO string from JSON -> Date
});
export type Order = z.infer<typeof OrderSchema>;

// 3. Validate at the boundary (API client)
export async function getOrder(orderId: OrderId): Promise<Order> {
  const res = await fetch(\`/api/orders/\${orderId}\`);
  const data: unknown = await res.json();
  return OrderSchema.parse(data);       // throws with details if the contract broke
}

// 4. User input: safeParse and field errors
const SignupSchema = z.object({
  email: z.string().email('Enter a valid email'),
  age: z.coerce.number().int().min(16, 'You must be 16 or older'),
});
export function validateSignup(formData: FormData) {
  const result = SignupSchema.safeParse(Object.fromEntries(formData));
  return result.success
    ? { ok: true as const, data: result.data }
    : { ok: false as const, fieldErrors: result.error.flatten().fieldErrors };
}

// 5. Brands stop mix-ups at compile time
declare const someUserId: UserId;
// getOrder(someUserId);   // Error: UserId is not assignable to OrderId

// 6. Validate environment variables at startup
export const env = z.object({
  DATABASE_URL: z.string().url(),
  STRIPE_SECRET_KEY: z.string().min(1),
}).parse(process.env);`,
  walk: [
    "`UserId` and `OrderId` are branded string schemas; their inferred types cannot be swapped even though both are strings.",
    "`OrderSchema` describes an order and `Order` is inferred from it, so the type always matches the check; `z.coerce.date()` turns the JSON string into a Date.",
    "`getOrder` treats the response as unknown and validates it with `parse`, so a broken API contract fails right there with a clear error.",
    "`validateSignup` uses `safeParse` for user input and returns field errors instead of throwing; `z.coerce.number()` converts the form string.",
    "Calling `getOrder(someUserId)` is a compile error thanks to the brands.",
    "Environment variables are validated once at startup, so a missing key fails fast."
  ],
  blocks: {
    main: ["ts", "Zod schemas with z.infer, branded ids, boundary validation and env checks"],
    intro: "What parse does, written by hand in plain JavaScript:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Check, then return data or errors",
        src: "function parseProduct(input) {\n  const errors = [];\n  if (typeof input?.id !== 'string') errors.push('id must be a string');\n  if (typeof input?.price !== 'number' || input.price < 0) errors.push('price must be a non-negative number');\n  return errors.length ? { success: false, errors } : { success: true, data: { id: input.id, price: input.price } };\n}\nconsole.log(parseProduct({ id: 'p1', price: 999 }));\nconsole.log(parseProduct({ id: 42, price: '999' }));",
        out: "{ success: true, data: { id: 'p1', price: 999 } }\n{\n  success: false,\n  errors: [ 'id must be a string', 'price must be a non-negative number' ]\n}",
        notes: [
          "This is the shape safeParse returns; parse would throw on the second input instead."
        ]
      },
      {
        lang: "ts",
        title: "A brand without Zod",
        src: "type UserId = string & { readonly __brand: 'UserId' };\n\nfunction toUserId(raw: string): UserId {\n  if (!/^u_[a-z0-9]+$/.test(raw)) throw new Error('Invalid user id');\n  return raw as UserId;   // the only allowed cast: right after the check\n}\n\nfunction loadUser(id: UserId) { /* ... */ }\nloadUser(toUserId('u_123'));   // OK\n// loadUser('u_123');          // Error: string is not a UserId",
        notes: [
          "The brand exists only in types; at runtime it is still a plain string."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mode", label: "API data handled with (0 = as cast, 1 = schema parse)", min: 0, max: 1, value: 0 },
      { id: "brand", label: "Ids branded (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const data = v.mode ? 'A changed API field fails <b>at the boundary</b> with a clear error.' : 'A changed API field <b>spreads silently</b> and crashes somewhere else.';
      const ids = v.brand ? 'Passing a user id to getOrder is a <b>compile error</b>.' : 'Passing a user id to getOrder <b>compiles</b> (bug).';
      const good = v.mode && v.brand;
      return `<span style='color:${good ? '#4ade80' : '#f87171'}'>${data}<br>${ids}</span>`;
    }
  },
  exercises: [
    [
      "Why does this compile but crash?",
      "`const p = (await res.json()) as Product; p.price.toFixed(2)` crashes with 'toFixed is not a function'. Why did TypeScript not warn?",
      "What does as check?",
      "as performs no runtime check; the API returned price as a string. Validate with a schema (and possibly coerce) instead."
    ],
    [
      "parse or safeParse?",
      "Which would you use for a signup form, and which for a product API response?",
      "Is invalid data expected or a bug?",
      "safeParse for the form (expected mistakes, show field errors); parse for the API (a broken contract is a bug to report)."
    ],
    [
      "Prevent the mix-up",
      "A bug refunded the wrong order because a customer id was passed as the order id. How can types prevent it?",
      "Both ids are strings.",
      "Brand them: CustomerId and OrderId as distinct branded types, created only through validation, so swapping them is a compile error."
    ]
  ],
  myths: [
    ["TypeScript types validate data at runtime.", "Types are removed when compiling; only runtime code can check data."],
    ["`as User` is safe if the API is well documented.", "APIs change and return unexpected values; as checks nothing."],
    ["You need separate interfaces and validators.", "z.infer derives the type from the schema, so there is one source."],
    ["Branded types slow down the app.", "Brands exist only in types and disappear at runtime."],
    ["Validate everywhere data is used.", "Validate once at the boundary; inside, trust the validated types."]
  ],
  mistakes: [
    "Casting external data with as.",
    "Keeping a hand-written interface next to a schema.",
    "Throwing on user input instead of returning field errors.",
    "Creating branded values with casts scattered around the code.",
    "Not validating environment variables."
  ],
  say: "TypeScript types disappear at runtime, so casting outside data with as, like res.json() as User, checks nothing; if the API changes, bad data spreads until something crashes far away. I treat data entering the app as unknown and validate it at the boundary with a Zod schema: parse for API responses, where invalid data is a broken contract, and safeParse for user input, returning field errors. The type comes from the schema with z.infer, so the check and the type cannot drift, and schemas can coerce form strings and dates. TypeScript is structural, so a user id and an order id, both strings, are interchangeable by default; branded types add a compile-time tag, created via z.string().brand or a checking constructor, so passing the wrong id is a compile error with zero runtime cost. I also validate environment variables at startup so the app fails fast.",
  follow: [
    "Close with: check at the edges, brand what can be confused, and trust the types inside.",
    ["What is the difference between z.input and z.infer?", "z.input is the type before transforms (for example a string), z.infer (z.output) is after (for example a Date)."],
    ["How do you share schemas with the backend?", "Put them in a shared package or generate both sides from an OpenAPI spec."],
    ["Can brands be used without a library?", "Yes: an intersection with a unique tag property, created only through a checking function."],
    ["Where should validation errors from APIs go?", "To logging or error tracking with details, plus a friendly fallback in the UI."]
  ],
  check: [
    ["Why is `as Product` unsafe for API data?", "It performs no runtime check; it only tells the compiler to trust you."],
    ["What does z.infer do?", "Creates a TypeScript type from a Zod schema."]
  ],
  quiz: [
    ["When would you use safeParse instead of parse?", "When invalid data is expected, such as user input, and you want to handle errors without throwing."],
    ["What problem do branded types solve?", "Mixing up values with the same primitive type, such as different kinds of ids."],
    ["Do branded types exist at runtime?", "No, only in types."],
    ["Name three boundaries where data should be validated.", "Any three of: API responses, form submissions, URL params, localStorage, postMessage, environment variables."]
  ],
  keys: [
    "Types vanish at runtime; validate external data with schemas.",
    "z.infer makes the schema the single source of type and check.",
    "parse for contracts, safeParse for user input.",
    "Brand confusable values; create them only through checks."
  ],
  moreKeys: [
    "Validate env vars at startup.",
    "Validate once at the boundary, trust inside."
  ],
  rule: "Check at the door, brand what looks alike, trust what got in.",
  portal: {
    good: [
      "Types vanish at runtime: validate API data, forms, URL params, storage and env with Zod (parse or safeParse) and derive types with z.infer.",
      "Branded types (string & { __brand }) or z.brand stop mixing up ids; create them only via validation."
    ],
    code: {
      lang: "ts",
      tags: ["typescript", "zod", "branded types"],
      src: "const ProductSchema = z.object({ id: z.string(), price: z.number() });\ntype Product = z.infer<typeof ProductSchema>;\nconst product = ProductSchema.parse(await res.json());"
    }
  }
});
