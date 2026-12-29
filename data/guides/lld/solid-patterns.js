(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('solid-patterns', {
    schema: 3,
    id: 'solid-patterns',
    track: 'lld',
    order: 3,
    level: 'Medium',
    title: 'SOLID and the factory, strategy and adapter patterns in frontend code',
    concepts: ['low-level design', 'design patterns', 'solid', 'refactoring'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain the five letters of SOLID with frontend examples, and rebuild a growing if/else into something that you can extend safely.',
    ask: ['This function has a growing `if / else`. How do you improve it **without breaking** anything?', 'What does the L in SOLID mean for a **component**?', 'When do you need an **adapter**?', 'What does a **factory** decide?', 'Can you have **too many** patterns?'],
    plain: 'SOLID, factory, strategy, adapter: these words come from books on object-oriented programming. What of it do you need in frontend code, and how do you recognise the moment?',
    start: {
      know: 'You know objects that contain functions, and components with props.',
      need: 'Do not learn the patterns by their definitions but by the **pain** that they take away. Each one is an answer to an annoyance that you have already had.'
    },
    words: [
      ['SOLID', 'Five rules for code that you can change easily.'], ['Single responsibility', 'S: only one reason to change.'], ['Open/closed', 'O: add something new without changing the old.'], ['Liskov substitution', 'L: a stand-in must keep the promises of the original.'], ['Interface segregation', 'I: only ask for what you need.'], ['Dependency inversion', 'D: your rules do not depend on outside details.'], ['Strategy', 'Several ways of doing the same thing, exchangeable.'], ['Factory', 'One place that decides what is created.'], ['Adapter', 'Translates an external shape into yours.'], ['Refactoring', 'Rebuilding code without changing its behaviour.'], ['Contract', 'What everybody may rely on.'],
      ['Composition', 'Put something together out of small parts.'],
      ['Inheritance', 'A class takes over everything from another one: `extends`.'],
      ['Singleton', 'There is exactly one of it in the whole program.'],
      ['Builder', 'Puts a complicated object together step by step.'],
      ['Command', 'An action as an object that you can store, send or undo.']
    ],
    big: [
      { figure: 'five' },
      'We take one example through the whole guide: the shipping costs of a shop. First there is only the post, then come a courier and picking it up. With every new way the `if` grows, and it appears in four places.'
    ],
    lesson: [
      {
        title: 'S: one reason to change',
        body: [
          { word: ['SOLID', 'The first letter is the most useful one in daily work.'] },
          { word: ['Single responsibility', 'Ask: **who** could want a change here? If there are two different answers, there are two things in one file.'] },
          { table: { title: 'One component, three reasons', head: ['Line', 'Changes because of'], rows: [['`fetch(\'/api/cart\')`', 'the server team'], ['`price * 0.18`', 'the tax rules'], ['`<div className="card">`', 'the design']] } },
          'So split: a function for calculating, a hook for loading, a component for showing. You can then test the calculating without drawing anything.',
          { think: { q: 'Does "one responsibility" mean: each function has five lines?', a: 'No. It is not about length but about reasons. A long function that do you thing can be fine.' } }
        ]
      },
      {
        title: 'O: a table instead of if/else',
        body: [
          'This is how it began:',
          { code: { label: 'before', lang: 'js', src: "function price(way, order) {\n  if (way === 'post') return 50 + order.kg * 10;\n  else if (way === 'courier') return 200;\n  else return 0;\n}\n// and the same if again for the label, for the days, for \"is it possible?\"" } },
          { word: ['Open/closed', 'For a new way you would have to touch four places, and one is forgotten. It should be possible to **add** something without changing the old.'] },
          { word: ['Strategy', 'So turn it round. Each way becomes an object that answers **the same questions**:'] },
          { play: { id: 'table', title: 'Try it: add a way', js: "const ways = {\n  post: {\n    label: 'By post',\n    possible: order => order.kg <= 30,\n    price: order => 50 + order.kg * 10,\n  },\n  courier: {\n    label: 'By courier',\n    possible: order => order.city === 'Pune',\n    price: () => 200,\n  },\n};\n\nfunction offers(order) {\n  return Object.entries(ways)\n    .filter(([, way]) => way.possible(order))\n    .map(([id, way]) => ({ id, label: way.label, price: way.price(order) }));\n}\n\nconsole.log(offers({ kg: 2, city: 'Pune' }));\nconsole.log(offers({ kg: 40, city: 'Delhi' }));", task: 'Add `pickup`: always possible, costs 0. How many places did you have to change?' } },
          { think: { q: 'The old code had `else return 0`. What was the danger?', a: 'A typing mistake in the name gave free shipping. In a table something unknown is noticed: there is no such entry.' } }
        ]
      },
      {
        title: 'Rebuild without breaking anything',
        body: [
          { word: ['Refactoring', 'Rebuilding means: the behaviour stays **exactly** the same. Go in small steps:'] },
          { ordered: ['Write tests that hold what the code does **today**, even the strange things.', 'Rebuild one piece. Run the tests.', 'Commit. Next piece.', 'Only when everything is rebuilt, add the new thing, in a commit of its own.'] },
          { play: { id: 'compare', title: 'Try it: compare old and new', js: "const oldPrice = (way, o) => way === 'post' ? 50 + o.kg * 10 : way === 'courier' ? 200 : 0;\n\nconst ways = {\n  post: { price: o => 50 + o.kg * 10 },\n  courier: { price: () => 200 },\n  pickup: { price: () => 0 },\n};\nconst newPrice = (way, o) => ways[way].price(o);\n\nlet different = 0;\nfor (const way of ['post', 'courier', 'pickup']) {\n  for (const kg of [0, 0.5, 1, 29.9, 30, 31]) {\n    if (oldPrice(way, { kg }) !== newPrice(way, { kg })) { different++; console.log('DIFFERENT', way, kg); }\n  }\n}\nconsole.log('checked 18 cases,', different, 'different');", task: 'Put a mistake into the new version, for example `* 11`. Is it found?' } },
          { think: { q: 'While rebuilding you find a real mistake in the old code. Do you correct it at once?', a: 'Not in the same commit. Hold it in a test, rebuild, and then correct it separately. Otherwise nobody can tell any more what was rebuilding and what was a change.' } }
        ]
      },
      {
        title: 'L: a stand-in keeps the promise',
        body: [
          { word: ['Liskov substitution', 'The name comes from Barbara Liskov. The idea: where the original fits, the stand-in must fit too, without surprises.'] },
          { word: ['Contract', 'In a shop: `price` always returns a number of at least 0. If one way returns `null` or throws, everything that relied on it breaks.'] },
          'With components you meet it every day. You build a prettier `<input>`:',
          { lines: { title: 'a stand-in with gaps, and a true one', lang: 'jsx', rows: [
            ['// swallows onBlur, aria-describedby, autoComplete, ref …', 'The first version. It loses everything in this list.'],
            ['function PrettyInput({ value, onChange }) {', 'It accepts only two props by name. All others disappear without a message.'],
            ['  return <input className="pretty" value={value} onChange={onChange} />;', 'So the real field gets only these two.'],
            ['}', ''],
            ['// passes on everything', 'The second version.'],
            ['function PrettyInput({ className = \'\', ...rest }) {', '`...rest` collects **all** other props. Only `className` is taken out, because we want to add something to it.'],
            ['  return <input {...rest} className={\'pretty \' + className} />;', '`{...rest}` puts them all on the real field. So the component behaves like a normal `<input>`.'],
            ['}', '']
          ] } },
          { demo: 0 },
          { think: { q: 'How do you check that all entries of the table keep the promise?', a: 'With **one** test that goes through all of them and asks the same questions. A new way is then checked automatically.' } }
        ]
      },
      {
        title: 'Put together, do not inherit',
        body: [
          '"Composition over inheritance" is a sentence that every interviewer knows. What does it mean?',
          { word: ['Inheritance', '`class IconButton extends Button`. The new class **is** a button and gets everything from it, whether it wants it or not.'] },
          { word: ['Composition', 'The new thing **has** or **uses** other things: a button with an icon inside.'] },
          'It begins harmlessly. Then come the wishes: a button with an icon, one with a loading state, one with both, one as a link with an icon:',
          { play: { id: 'classes', title: 'Try it: how many classes?', task: 'Add a fourth wish. How many classes come out, and how many props would it be?', js: "const wishes = ['icon', 'loading', 'link'];\nconst classes = [''];\nfor (const w of wishes) for (const c of [...classes]) classes.push(c + w[0].toUpperCase() + w.slice(1));\nconsole.log('with inheritance:', classes.length, 'classes:', classes.map(c => c + 'Button').join(', '));\nconsole.log('put together:    ', 1, 'component with', wishes.length, 'things that you can put in');" } },
          'With inheritance there is one class for each **combination**. When put together, there is one part for each **wish**.',
          { code: { label: 'in React', lang: 'jsx', src: "<Button onClick={save} disabled={saving}>\n  {saving ? <Spinner /> : <DiskIcon />} Save\n</Button>", notes: ['The button knows nothing of icons or loading. It simply shows its `children`.'] } },
          'The React team writes that it has never found a case in which one component should inherit from another. With hooks it is the same: `useCart` **uses** `useLocalStorage` and does not inherit from it.',
          'When is `extends` right after all? When a framework demands it, for example `class MyElement extends HTMLElement`, and for your own errors, `class NotFound extends Error`. There it really **is** one.',
          { think: { q: 'A test question for "is it inheritance?"', a: 'Say aloud "X **is a** Y", and check whether X may be used everywhere where Y may be. If one hesitates, put it together.' } }
        ]
      },
      {
        title: 'I and D: ask for little, translate at the border',
        body: [
          { word: ['Interface segregation', 'A component gets only what it shows. `<Label name={…} kg={…} />` and not `<Label customer={customer} />`. Otherwise it depends on everything that is in the customer, and can be used only there.'] },
          { word: ['Dependency inversion', 'Your rules do not know any names from other systems. Otherwise a new name on the server hits thirty files.'] },
          { word: ['Adapter', 'So translate at **one** place, where the data comes in:'] },
          { lines: { title: 'adapter.js', lang: 'js', rows: [
            ['const toProduct = raw => ({', 'Their shape in, our shape out.'],
            ['  id: String(raw.product_id),', 'A number becomes a text, because our app only knows ids as text.'],
            ['  name: raw.product_name.trim(),', 'Their name becomes our name, and spaces at the ends disappear.'],
            ['  price: parsePrice(raw.price_inr),', "`'1,200.50'` becomes a number."],
            ['});', 'The end of `const toProduct = raw =>`.'],
            ["// parsePrice throws on 'n/a', instead of passing on NaN", 'Be strict here, then you can trust it inside.']
          ] } },
          { stepper: 'border' },
          { think: { q: 'The server renames `product_name` to `title`. What do you have to change?', a: 'One line in the adapter, and its test. No component notices it.' } }
        ]
      },
      {
        title: 'Factory, and stopping in time',
        body: [
          { word: ['Factory', 'One place that decides **what is created**. Here: which ways of shipping does this shop have?'] },
          { lines: { title: 'createShop', lang: 'js', rows: [
            ['function createShop(ids) {', 'A factory: a function that builds a finished object. It gets the ids of the shipping ways.'],
            ['  const chosen = ids.map(id => {', 'Find the matching object for each id.'],
            ['    if (!Object.hasOwn(ways, id)) throw new Error(\'Unknown way: \' + id);', 'Check that `ways` really has this name itself. `Object.hasOwn` ignores inherited names such as `toString`.'],
            ['    return ways[id];', 'The way that was found.'],
            ['  });', ''],
            ['  return { offers: order => chosen.filter(way => way.possible(order)) };', 'The finished shop. `offers` asks each chosen way whether it is possible for this order.'],
            ['}', ''],
            ['const shopInPune = createShop([\'post\', \'courier\']);', 'This shop offers two ways. A typing mistake here would stop the program at once.']
          ] } },
          'It refuses what it does not know, and at once: when the app starts and not only when a customer orders.',
          { demo: 1 },
          'And now the most important sentence: **with two cases leave the `if`**. Every pattern costs the reader one more jump. It has to have deserved it.',
          { think: { q: 'When does the table pay off?', a: 'From about three cases on, if more will come, or if the same `if` appears in several places.' } }
        ]
      },
      {
        title: 'Three more names you should know',
        body: [
          'You will rarely build them yourself. But interviewers ask for them, and you use them every day without noticing:',
          { word: ['Singleton', 'Exactly one. The analytics client or the query client exists only once in the whole program.'] },
          'In JavaScript you do not need a pattern for this. A module is run only once, so everything that it exports exists once:',
          { lines: { title: 'a module is enough', lang: 'js', rows: [
            ['export const queryClient = new QueryClient();', 'Anyone who imports this file gets the same object.']
          ] } },
          'The danger is known from stores: on the **server** all visitors share it. So only things without personal data may be singletons there.',
          { word: ['Builder', 'Step by step. An object with many optional parts is put together in a readable chain. Each step returns the builder again.'] },
          { play: { id: 'builder', title: 'Try it: a query step by step', task: "Add `.orderBy('price')`. In which order may you call the steps?", js: "const from = table => {\n  const parts = { table, where: [], limit: null };\n  const api = {\n    where: (field, value) => { parts.where.push(`${field} = ${JSON.stringify(value)}`); return api; },   // give itself back\n    limit: n => { parts.limit = n; return api; },\n    text: () => `from ${parts.table}` + (parts.where.length ? ' where ' + parts.where.join(' and ') : '') + (parts.limit ? ' limit ' + parts.limit : ''),\n  };\n  return api;\n};\nconsole.log(from('products').where('colour', 'red').where('size', 42).limit(10).text());\nconsole.log(from('products').text());" } },
          'You know this from Zod (`z.string().min(1).max(20)`) and from database libraries. For your own components props are the better way: `<Button size="l" primary />` says the same in one line.',
          { word: ['Command', 'An action as an object. Not "do it now" but "here is a note on which it is written".'] },
          'You can store such an object, send it, repeat it or turn it round. Redux actions are commands, and so are the steps of an undo.',
          { table: { title: 'Names and where you already use them', head: ['Name', 'Idea', 'Everyday example'], rows: [
            ['Singleton', 'only one of it', '`queryClient` in a module'],
            ['Builder', 'step by step', '`z.string().min(1)`'],
            ['Command', 'the action is an object', "`{ type: 'cart/added' }`, undo"],
            ['Observer', 'tell all who listen', '`addEventListener`, a store'],
            ['Adapter', 'translate at the border', '`toProduct(raw)`']
          ] } },
          'In the interview do not say "here I take the builder pattern". Say what the problem is and how you solve it, and mention the name in passing.',
          { think: { q: 'Which of these patterns is used too often?', a: 'The singleton. A global object with changeable content makes tests depend on each other. Hand it in, and create it in one place.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Strategy with components', body: [
        'The table may also contain components: `const icons = { pdf: PdfIcon, image: ImageIcon }`, and then `const Icon = icons[type] ?? FileIcon`. The same pattern.'
      ] },
      { title: 'Object.hasOwn', body: [
        'Why not simply `ways[id]`? Because every object already knows some names: `ways[\'constructor\']` is not empty. If the name comes from outside, check with `Object.hasOwn`, or take a `Map`.'
      ] },
      { title: 'Adapter or validation?', body: [
        'They belong together. The validation (for example with Zod) checks whether their shape is as agreed. The adapter turns it into yours.'
      ] },
      { title: 'And classes?', body: [
        'The books write each strategy as a class. In JavaScript an object with functions, or even one single function, is enough. The idea is the same.'
      ] }
    ],
    walk: [
      'The whole shipping part. Each way answers three questions, a factory chooses, and an adapter translates what comes from the server:',
      { code: { label: 'shipping.js', lang: 'js', src: "export const ways = {\n  post: {\n    label: 'By post',\n    possible: order => order.kg <= 30,\n    price: order => 50 + Math.ceil(order.kg) * 10,\n  },\n  courier: {\n    label: 'By courier',\n    possible: order => order.city === 'Pune',\n    price: () => 200,\n  },\n  pickup: {\n    label: 'Pick it up',\n    possible: () => true,\n    price: () => 0,\n  },\n};\n\nexport function createShop({ all = ways, only = Object.keys(all) } = {}) {\n  const chosen = only.map(id => {\n    if (!Object.hasOwn(all, id)) throw new Error('Unknown way: ' + id);\n    return [id, all[id]];\n  });\n  return {\n    offers: order => chosen\n      .filter(([, way]) => way.possible(order))\n      .map(([id, way]) => ({ id, label: way.label, price: way.price(order) })),\n  };\n}\n\nexport function toOrder(raw) {\n  const kg = Number(raw.weight_kg);\n  if (!Number.isFinite(kg) || kg < 0) throw new TypeError('not a weight: ' + raw.weight_kg);\n  return { kg, city: String(raw.ship_city ?? '').trim() };\n}" } },
      { lines: { title: 'Which letter is where?', lang: 'js', rows: [
        ['ways', 'O: a new way is a new entry.'],
        ['possible, price', 'L: everybody answers the same questions in the same way.'],
        ['{ all = ways, only = … }', 'D: handed in, so a test can take its own.'],
        ['toOrder(raw)', 'D: `weight_kg` occurs only here.'],
        ['offers: order => …', 'S: calculates, and draws nothing.']
      ] } },
      { code: { label: 'one test for all', lang: 'js', src: "const orders = [{ kg: 0, city: '' }, { kg: 2.5, city: 'Pune' }, { kg: 30, city: 'Delhi' }];\n\nfor (const [id, way] of Object.entries(ways)) {\n  test(id + ' keeps the promise', () => {\n    expect(typeof way.label).toBe('string');\n    for (const order of orders.filter(way.possible)) {\n      const price = way.price(Object.freeze({ ...order }));   // frozen: it must not change the order\n      expect(Number.isInteger(price) && price >= 0).toBe(true);\n    }\n  });\n}" } },
      'If a colleague adds `drone` tomorrow, this test already exists.'
    ],
    mistakes: [
      { wrong: 'Reciting five definitions.', right: 'One annoyance from your own work for each letter.' },
      { wrong: 'An `else` for everything unknown.', right: 'Refuse with an error what you do not know.' },
      { wrong: 'Rebuilding and adding something new in one commit.', right: 'First rebuild with green tests, then add.' },
      { wrong: 'A pretty input that swallows `ref` and `onBlur`.', right: '`{...rest}`' },
      { wrong: '`price_inr` in thirty components.', right: 'Translate it once, where the data comes in.' },
      { wrong: 'A factory for one single product.', right: 'Wait for the third case.' },
      { wrong: 'A class for each combination: `IconLoadingLinkButton`.', right: 'One component that takes parts as `children` or props.' }
    ],
    say: [
      'I explain SOLID by the pain that it takes away: many reasons in one file, many places for one addition, stand-ins that surprise, too many props, and external field names everywhere.',
      'A growing if becomes a table: each way is an object that answers the same questions. That is the strategy pattern. Before that I hold with tests what the code does today.',
      'An adapter translates external data once, at the border, and is strict there. A factory decides in one place what is created.',
      'With two cases I leave the if. A pattern costs every reader one more jump.'
    ],
    follow: [
      ['When does SOLID get in the way?', 'In small things and in things you will soon throw away. Ten files for one form are harder to read than one with two hundred lines.'],
      ['What is the difference between adapter and facade?', 'An adapter gives something another shape so that it fits. A facade hides something complicated behind a few simple functions.'],
      ['How do you use the strategy pattern in React?', 'With a table of components, or by handing in a function as a prop, for example `sortBy`.'],
      ['How do you convince a team of it?', 'Not with the word SOLID. With the last ticket: "We touched seven files for one new way of shipping. After rebuilding it would be one."'],
      ['What does "composition over inheritance" mean in React?', 'Components are put together with `children` and props, and hooks use other hooks. I do not inherit from components. Inheritance remains for errors and custom elements.'],
      ['What is a singleton, and what is its danger?', 'Something that exists only once. In JavaScript an exported object in a module. On a server all visitors share it, and in tests one test leaves something for the next.']
    ],
    quiz: [
      ['Which question belongs to the S?', 'Who could want a change here?'],
      ['What does the O gain you?', 'You add an entry and leave the old untouched.'],
      ['What does the L mean for a PrettyInput?', 'It passes on everything that a normal input can do.'],
      ['What does an adapter do?', 'It translates an external shape into yours, once at the border.'],
      ['What comes first when rebuilding?', 'Tests that hold today\'s behaviour.'],
      ['When do you leave the if?', 'With two cases that hardly change.'],
      ['Three optional features with inheritance: how many classes?', 'Eight, one for each combination. Put together it is one component.']
    ],
    takeaways: [
      'Learn patterns by the pain they take away.',
      'A growing if becomes a table.',
      'First tests, then rebuild, then add.',
      'A stand-in keeps all promises.',
      'Translate external names once, at the border.',
      'Two cases: leave the if.'
    ],
    figures: [
      {
        id: 'five', viewBox: '0 0 360 250', title: 'Five letters, five annoyances',
        desc: 'S: every change hits this file. O: a new case touches four places. L: the stand-in lacks something. I: needs the whole customer. D: external names everywhere.',
        caption: 'On the left the letter, on the right how you notice that it is missing.',
        svg: `${[['S', 'everybody changes this file'], ['O', 'one new case, four places'], ['L', 'the stand-in lacks something'], ['I', 'it wants the whole customer'], ['D', 'external names everywhere']].map(([a, b], i) => B(6, 6 + i * 48, 46, 40, 'f-green', a) + B(62, 6 + i * 48, 292, 40, 'f-red', b)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'border', viewBox: '0 0 360 200', title: 'The adapter at the border',
        desc: 'Server sends product_name. The adapter turns it into name. Components only know name. When the server renames it, only the adapter changes.',
        svg: frames([['product_name', 'f-blue', 0, 'The server speaks its own language: product_name.'], ['product_name', 'f-blue', 1, 'The adapter translates it once into yours: name.'], ['title', 'f-red', 1, 'The server renames the field to title. Something breaks, but where?'], ['title', 'f-red', 2, 'Only in the adapter. One line, and everything fits again.']].map(([f, c, n, t]) => [t, `${B(4, 70, 118, 48, c, f, 'server')}${n ? A('M122 94 H144') + B(148, 70, 82, 48, n === 2 ? 'f-green' : c === 'f-red' ? 'f-red' : 'f-yellow', 'adapter', ...(n === 2 ? ['repaired'] : [])) : ''}${n ? [0, 1, 2].map(i => A(`M230 94 L256 ${36 + i * 58}`) + B(260, 12 + i * 58, 94, 46, 'f-green', 'name', 'component')).join('') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'A true stand-in?',
        intro: 'You replace the browser\'s input by PrettyInput. What still works?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ts-c"> with {...rest}</label></div><div class="demo-stage"><ul class="ts-l"></ul></div><p class="demo-readout ts-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const F = [['typing (value, onChange)', 1], ['checking when leaving (onBlur)', 0], ['help text for screen readers (aria-describedby)', 0], ['jumping to the first error (ref)', 0], ['the browser fills in the address (autoComplete)', 0]];
          function draw() { const all = $('.ts-c').checked; $('.ts-l').textContent = ''; for (const [n, always] of F) { const li = document.createElement('li'); li.textContent = (all || always ? '✓ ' : '✗ ') + n; $('.ts-l').append(li); } G.put($('.ts-r'), all ? 'It can do everything that the original can do.' : 'It looks right, and typing works. The other four are noticed only weeks later.'); }
          $('.ts-c').addEventListener('change', draw); draw();
        },
        read: 'That is the L: anyone who uses it must not notice that it is a stand-in.'
      },
      {
        title: 'Leave it or rebuild it?',
        intro: 'Describe your if.',
        markup: `<div class="demo-controls"><label>Cases <input type="range" class="lr-n" min="2" max="8" value="2"></label><label>The same if stands in <select class="lr-p"><option value="1">one place</option><option value="4">four places</option></select></label><label><input type="checkbox" class="lr-m"> more cases will come</label></div><div class="demo-stage"><b class="lr-o"></b></div><p class="demo-readout lr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.lr-n').value, p = +$('.lr-p').value, m = $('.lr-m').checked, yes = p > 1 || (n >= 3 && m) || n >= 6; G.put($('.lr-o'), n + ' cases: ' + (yes ? 'make a table' : 'leave the if')); G.put($('.lr-r'), p > 1 ? 'Four places have to be kept the same by hand. That goes wrong.' : yes ? 'It will go on growing. In a table each case has its place.' : 'You can read it from top to bottom. A pattern would only be a detour.'); }
          for (const e of root.querySelectorAll('input, select')) e.addEventListener('input', draw); draw();
        },
        read: 'It is a rule of thumb. The reason you give is what counts.'
      }
    ],
    prereqs: [['js-objects-arrays', 'objects with functions inside'], ['dependency-injection', 'the D, and handing in parts'], ['react-basics', 'components and props']],
    related: ['dependency-injection', 'plugin-pipeline', 'component-api-design', 'staff-tech-debt-business', 'frontend-api-client'],
    staff: [
      'Let the history of the files show you the cut.',
      'Hand out the promise as a test.',
      'Rather double twenty lines than thirty props.',
      'Once a quarter, delete a layer.'
    ],
    sources: [
      ['Robert C. Martin: Solid relevance', 'https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html'],
      ['Refactoring.Guru: Strategy', 'https://refactoring.guru/design-patterns/strategy'],
      ['Refactoring.Guru: Adapter', 'https://refactoring.guru/design-patterns/adapter'],
      ['Refactoring.Guru: Factory method', 'https://refactoring.guru/design-patterns/factory-method'],
      ['Martin Fowler: Workflows of refactoring', 'https://martinfowler.com/articles/workflowsOfRefactoring/'],
      ['Sandi Metz: The wrong abstraction', 'https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction']
    ],
    portal: {
      good: ['SOLID by pain: S one reason to change (calculate ≠ load ≠ draw); O new way = one entry, not four ifs; L a stand-in keeps the promise (PrettyInput swallows ref, onBlur → {...rest}); I ask for name and kg, not the customer; D translate external names once, at the border.', 'Strategy = object of functions chosen by name; adapter = toOrder(raw), strict; factory = decides what is created and refuses the unknown (Object.hasOwn). Rebuild: tests that hold today’s behaviour, then small steps, then add. One contract test for all entries. Two cases → if.'],
      code: { lang: 'js', tags: ['solid', 'design patterns', 'refactoring'], src: "// Strategy: every way answers the same questions\nconst ways = {\n  post:    { label: 'By post',    possible: o => o.kg <= 30,        price: o => 50 + Math.ceil(o.kg) * 10 },\n  courier: { label: 'By courier', possible: o => o.city === 'Pune', price: () => 200 },\n  pickup:  { label: 'Pick it up', possible: () => true,             price: () => 0 },\n};\n\n// Factory: decides what this shop is made of, refuses the unknown\nfunction createShop({ all = ways, only = Object.keys(all) } = {}) {\n  const chosen = only.map(id => { if (!Object.hasOwn(all, id)) throw new Error('Unknown way: ' + id); return [id, all[id]]; });\n  return { offers: o => chosen.filter(([, w]) => w.possible(o)).map(([id, w]) => ({ id, label: w.label, price: w.price(o) })) };\n}\n\n// Adapter: their shape -> ours, once, and strict\nfunction toOrder(raw) {\n  const kg = Number(raw.weight_kg);\n  if (!Number.isFinite(kg) || kg < 0) throw new TypeError('not a weight: ' + raw.weight_kg);\n  return { kg, city: String(raw.ship_city ?? '').trim() };\n}\n\n// Liskov: a true stand-in passes on everything\nconst PrettyInput = ({ className = '', ...rest }) => <input {...rest} className={'pretty ' + className} />;" }
    }
  });
})();
