(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('shopping-cart', {
    schema: 3,
    id: 'shopping-cart',
    track: 'machine',
    order: 39,
    level: 'Medium',
    title: 'Shopping Cart',
    concepts: ['react', 'useReducer', 'derived state', 'money', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '40 min', needs: ['A product list with Add to cart', 'A cart with quantity buttons and Remove', 'Subtotal, discount code and total that are always right', 'The cart survives a page reload'], hints: ['Store only ids and quantities in the cart, and look up prices from the products.', 'Put all cart changes in one reducer.', 'Keep money in whole cents and format only when showing it.'] },
    goal: 'After this guide you can build a shopping cart with a reducer, keep totals correct by deriving them, handle money without rounding errors, and save the cart in localStorage.',
    ask: ['Build a **product list** and a **cart**: add, change quantity, remove.', 'Show a **subtotal**, apply a **discount code**, and show the **total**.', 'Where does each piece of data live, and how do you avoid **wrong totals**?'],
    plain: 'I can add items to a list. But my totals sometimes show 0.30000000000000004, and when I change a price the cart still shows the old one. What is the clean way?',
    start: {
      know: 'You know `useState`, `useEffect`, and how to render lists with keys.',
      need: 'Two ideas carry this task: **store the smallest state** and calculate the rest, and **keep money in whole cents**.'
    },
    words: [
      ['Line item', 'One row in the cart: a product id and a quantity.'],
      ['Reducer', 'A pure function `(state, action) => newState` that holds every rule for changing the cart.'],
      ['Derived state', 'Values such as the subtotal that you calculate from the cart and products, instead of storing them.'],
      ['Minor units', 'Money as whole numbers of the smallest coin, such as cents or paise, so 19.99 is stored as 1999.'],
      ['Persistence', 'Saving the cart so it is still there after a reload, here in `localStorage`.']
    ],
    big: [
      { figure: 'data' },
      'The cart never stores a price or a total. It stores **what** and **how many**. Everything with a number in it is calculated when you render.'
    ],
    lesson: [
      {
        title: 'The smallest state',
        body: [
          { word: ['Line item', 'A cart is `{ items: [{ id: \'p1\', qty: 2 }] }`. The product name, price and image stay in the product list.'] },
          { word: ['Derived state', 'The subtotal is the sum of `price * qty` for each line. If you stored it, every action would have to remember to update it.'] },
          { think: { q: 'The shop changes the price of a product while it sits in someone\'s cart. Which design shows the new price?', a: 'The one that stores only the id. A copied price would stay old until the user removes and adds the item again.' } }
        ]
      },
      {
        title: 'All rules in one reducer',
        body: [
          { word: ['Reducer', 'Each button sends an action such as `{ type: \'add\', id }`. The reducer decides what happens. Components only dispatch.'] },
          { code: { label: 'cartReducer.js', lang: 'js', src: "export function cartReducer(state, action) {\n  switch (action.type) {\n    case 'add': {\n      const found = state.items.find(i => i.id === action.id);\n      const items = found\n        ? state.items.map(i => i.id === action.id ? { ...i, qty: Math.min(i.qty + 1, 10) } : i)\n        : [...state.items, { id: action.id, qty: 1 }];\n      return { ...state, items };\n    }\n    case 'setQty': {\n      if (action.qty <= 0) return { ...state, items: state.items.filter(i => i.id !== action.id) };\n      return { ...state, items: state.items.map(i => i.id === action.id ? { ...i, qty: Math.min(action.qty, 10) } : i) };\n    }\n    case 'remove':\n      return { ...state, items: state.items.filter(i => i.id !== action.id) };\n    case 'applyCode':\n      return { ...state, code: action.code };\n    default:\n      return state;\n  }\n}", notes: ['**Add twice** raises the quantity instead of making a second line.', '**Quantity 0** removes the line, so there are no empty rows.', 'A **limit of 10** is a common rule. Put it in the reducer, so every button follows it.'] } },
          { play: { id: 'reducer', title: 'Try it: run the reducer', task: 'Add the same product 12 times. Then set p2 to quantity 0. What is left?', js: "function cart(state, a) {\n  switch (a.type) {\n    case 'add': {\n      const f = state.items.find(i => i.id === a.id);\n      const items = f ? state.items.map(i => i.id === a.id ? { ...i, qty: Math.min(i.qty + 1, 10) } : i)\n                      : [...state.items, { id: a.id, qty: 1 }];\n      return { ...state, items };\n    }\n    case 'setQty':\n      return { ...state, items: a.qty <= 0 ? state.items.filter(i => i.id !== a.id)\n        : state.items.map(i => i.id === a.id ? { ...i, qty: a.qty } : i) };\n    default: return state;\n  }\n}\n\nlet s = { items: [] };\nfor (const a of [{ type: 'add', id: 'p1' }, { type: 'add', id: 'p2' }, { type: 'add', id: 'p1' }]) s = cart(s, a);\nconsole.log(JSON.stringify(s.items));" } },
          { think: { q: 'Why is a reducer easier to test than four `useState` setters spread over components?', a: 'It is one pure function. You call it with a state and an action and check the result, with no rendering at all.' } }
        ]
      },
      {
        title: 'Money without surprises',
        body: [
          { word: ['Minor units', 'JavaScript numbers are binary floats, so `0.1 + 0.2` is `0.30000000000000004`. Whole numbers up to about 9 quadrillion are exact, so count in cents.'] },
          { play: { id: 'money', title: 'Try it: floats against cents', task: 'Add a third item priced 0.10 to both. Then format the total in Indian rupees with en-IN and INR.', js: "const prices = [0.1, 0.2];\nconsole.log('as floats:', prices.reduce((a, b) => a + b, 0));\n\nconst cents = [10, 20];\nconst total = cents.reduce((a, b) => a + b, 0);\nconsole.log('as cents :', total);\n\nconst fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });\nconsole.log('shown as :', fmt.format(total / 100));" } },
          'Round once, at a clear place. A 15 percent discount on 1999 cents is 299.85 cents. Decide whether you round each line or the whole order, and write the rule down.',
          { code: { label: 'totals.js', lang: 'js', src: "export function totals(items, products, code) {\n  const byId = new Map(products.map(p => [p.id, p]));\n  const subtotal = items.reduce((sum, i) => sum + byId.get(i.id).priceCents * i.qty, 0);\n  const percent = code === 'SAVE10' ? 10 : 0;\n  const discount = Math.round(subtotal * percent / 100);\n  return { subtotal, discount, total: subtotal - discount };\n}", notes: ['A **Map** turns the price lookup into one step per line.', 'The discount is **rounded once**, so the total is always a whole number of cents.', 'In a real shop the server checks the code and the prices again. The client total is only a preview.'] } },
          { think: { q: 'Why must the server compute the total again at checkout?', a: 'Anything in the browser can be changed by the user. The server is the only place that decides what is charged.' } }
        ]
      },
      {
        title: 'Keep it after a reload',
        body: [
          { word: ['Persistence', 'Read `localStorage` once to start, and write to it when the cart changes.'] },
          { code: { label: 'useCart.js', lang: 'js', src: "const KEY = 'cart:v1';\n\nfunction load() {\n  try { return JSON.parse(localStorage.getItem(KEY)) ?? { items: [], code: '' }; }\n  catch { return { items: [], code: '' }; }\n}\n\nexport function useCart() {\n  const [state, dispatch] = useReducer(cartReducer, undefined, load);\n  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);\n  return [state, dispatch];\n}", notes: ['The third argument of `useReducer` runs **once** to build the first state.', '**`try`** protects against old or broken saved data.', 'The **`v1`** in the key lets you change the shape later without crashing old visitors.'] } },
          { think: { q: 'A product in a saved cart no longer exists. What should the page do?', a: 'Drop that line when you load or when you render, and tell the user that an item is no longer available.' } }
        ]
      },
      {
        title: 'The screen and its details',
        body: [
          { stepper: 'flow' },
          { list: ['**Quantity buttons** need labels such as "Increase quantity of Blue mug", not only a plus sign.', '**Announce changes** with a polite live region: "Blue mug added. 3 items in cart."', '**Empty cart** gets its own message and a link back to the products.', '**Keys** in the cart list are product ids, never array positions.'] },
          { think: { q: 'Why is the array index a bad key for cart rows?', a: 'When a row is removed, every row after it gets a new index. React then reuses the wrong row, and an input inside it can show the wrong value.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Cart in context', body: [
        'When the header badge and the cart page both need the cart, put `useCart` in a context provider at the top. Split the state and the dispatch into two contexts, so buttons that only dispatch do not re-render on every change.'
      ] },
      { title: 'Optimistic server carts', body: [
        'A logged-in cart usually lives on the server. Update the screen at once, send the change, and roll back with a message if the server says the item is out of stock.'
      ] }
    ],
    walk: [
      'How the parts fit:',
      { code: { label: 'Cart.jsx', lang: 'jsx', src: "export function Cart({ products }) {\n  const [cart, dispatch] = useCart();\n  const byId = new Map(products.map(p => [p.id, p]));\n  const lines = cart.items.filter(i => byId.has(i.id));\n  const { subtotal, discount, total } = totals(lines, products, cart.code);\n  const money = c => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(c / 100);\n\n  if (!lines.length) return <p>Your cart is empty.</p>;\n  return (\n    <section aria-label=\"Cart\">\n      <ul>\n        {lines.map(({ id, qty }) => (\n          <li key={id}>\n            {byId.get(id).name}\n            <button aria-label={`Decrease ${byId.get(id).name}`} onClick={() => dispatch({ type: 'setQty', id, qty: qty - 1 })}>-</button>\n            <span>{qty}</span>\n            <button aria-label={`Increase ${byId.get(id).name}`} onClick={() => dispatch({ type: 'add', id })}>+</button>\n            <button onClick={() => dispatch({ type: 'remove', id })}>Remove</button>\n          </li>\n        ))}\n      </ul>\n      <p>Subtotal {money(subtotal)}</p>\n      {discount > 0 && <p>Discount -{money(discount)}</p>}\n      <p><strong>Total {money(total)}</strong></p>\n    </section>\n  );\n}", notes: ['**Lines** without a matching product are dropped before any total is calculated.', '**Totals** come from one function, so the badge, the page and the checkout agree.', '**Formatting** happens only here, at the edge.'] } }
    ],
    mistakes: [
      { wrong: 'Copying the price and name into the cart.', right: 'Store id and quantity, look the rest up.' },
      { wrong: 'Storing the subtotal in state.', right: 'Calculate it from the lines each render.' },
      { wrong: 'Adding prices as floats.', right: 'Keep money in whole cents and format at the end.' },
      { wrong: 'Using the array index as key.', right: 'Use the product id.' },
      { wrong: 'Trusting the client total at checkout.', right: 'The server checks prices and codes again.' }
    ],
    say: [
      'The cart state is only line items of product id and quantity, plus a discount code. Names and prices are looked up from the products, so a price change shows at once, and subtotal, discount and total are derived in one totals function.',
      'All changes go through a reducer: add raises the quantity of an existing line, quantity zero removes it, and limits live there too, which makes it easy to test.',
      'Money is in whole cents and rounded once, formatted with Intl.NumberFormat only for display. I save the cart to localStorage with a versioned key, and the server recalculates the total at checkout.'
    ],
    follow: [
      ['How do you show the item count in the header?', 'Derive it as the sum of quantities, from the same cart context.'],
      ['How do you handle a product that went out of stock?', 'Mark the line, block checkout, and let the user remove it or lower the quantity.'],
      ['Why not useState for the cart?', 'It works, but a reducer keeps all rules in one testable place once there are several actions.'],
      ['How do you sync the cart across tabs?', 'Listen for the `storage` event and reload the state when the key changes.']
    ],
    quiz: [
      ['What does a cart line store?', 'A product id and a quantity.'],
      ['Why not store the total?', 'It is derived, and stored copies get out of date.'],
      ['What is `0.1 + 0.2` in JavaScript?', '`0.30000000000000004`.'],
      ['How do you store 19.99?', 'As 1999 cents.'],
      ['What does the third argument of `useReducer` do?', 'It builds the first state once, for example from localStorage.'],
      ['Who decides the real price?', 'The server, at checkout.']
    ],
    takeaways: [
      'Store id and quantity, derive the rest.',
      'One reducer holds every cart rule.',
      'Money in whole cents, formatted at the edge.',
      'Save with a versioned key and handle bad data.',
      'The server recalculates at checkout.'
    ],
    figures: [
      {
        id: 'data', viewBox: '0 0 360 150', title: 'Stored and derived',
        desc: 'Products hold name and price. The cart holds id and quantity. Totals are calculated from both.',
        caption: 'Two small sources, one calculated result.',
        svg: `${B(10, 15, 150, 54, 'f-blue', 'products', 'id, name, priceCents')}${B(10, 85, 150, 54, 'f-green', 'cart', 'id, qty, code')}${A('M164 42 L196 70')}${A('M164 112 L196 84')}${B(200, 50, 150, 54, 'f-yellow', 'totals()', 'subtotal, discount, total')}`
      }
    ],
    steppers: [
      {
        id: 'flow', viewBox: '0 0 360 120', title: 'One click, start to end',
        desc: 'A click dispatches an action. The reducer returns a new cart. React renders, totals are derived, and the effect saves the cart.',
        svg: frames([
          ['The user taps plus. The button dispatches add with the product id.', `${B(20, 30, 140, 60, 'f-blue', 'button', 'dispatch(add)')}${A('M164 60 H196')}${B(200, 30, 140, 60, 'f-grey', 'reducer')}`],
          ['The reducer returns a new cart with the quantity raised by one.', `${B(20, 30, 140, 60, 'f-grey', 'reducer')}${A('M164 60 H196')}${B(200, 30, 140, 60, 'f-green', 'new cart', 'qty 3')}`],
          ['React renders. totals() calculates the new subtotal and total from the cart and the products.', `${B(20, 30, 140, 60, 'f-green', 'new cart')}${A('M164 60 H196')}${B(200, 30, 140, 60, 'f-yellow', 'totals()', 'new total')}`],
          ['After the render, the effect saves the cart to localStorage.', `${B(20, 30, 140, 60, 'f-green', 'new cart')}${A('M164 60 H196')}${B(200, 30, 140, 60, 'f-grey', 'localStorage', 'cart:v1')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['react-basics', 'components and state'], ['counter-quantity-stepper', 'quantity buttons']],
    related: ['refactor-form-usereducer', 'split-state-dispatch-context', 'browser-storage-options', 'intl-apis'],
    staff: [
      'Agree with the backend on one rounding rule and test it on both sides.',
      'Version stored cart data and plan how to migrate it.',
      'Keep the totals function shared or mirrored on the server, with the same tests.'
    ],
    sources: [
      ['React Docs: Extracting state logic into a reducer', 'https://react.dev/learn/extracting-state-logic-into-a-reducer'],
      ['React Docs: Choosing the state structure', 'https://react.dev/learn/choosing-the-state-structure'],
      ['MDN: Intl.NumberFormat', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat'],
      ['MDN: Number.MAX_SAFE_INTEGER', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER']
    ],
    portal: {
      good: ['Cart state is [{ id, qty }] plus a code; names and prices come from products; subtotal, discount and total are derived in one totals() function.', 'A reducer holds add, setQty (0 removes), remove and limits; money is whole cents rounded once and formatted with Intl.NumberFormat; save with a versioned localStorage key; the server recalculates.'],
      code: { lang: 'js', tags: ['react', 'machine coding'], src: "const subtotal = items.reduce((s, i) => s + byId.get(i.id).priceCents * i.qty, 0);\nconst discount = Math.round(subtotal * percent / 100);" }
    }
  });
})();
