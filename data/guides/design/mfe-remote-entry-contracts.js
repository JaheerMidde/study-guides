(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-remote-entry-contracts', {
    schema: 3,
    id: 'mfe-remote-entry-contracts',
    track: 'design',
    order: 23,
    level: 'Hard',
    title: 'Orchestrate remote-entry contracts across 6 independently deployed repos',
    concepts: ['microfrontends', 'architecture', 'reliability', 'bundling'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain how six teams release parts of the same page independently of each other, without one of them breaking the page.',
    ask: ['How many parts and teams are there?', 'How often does each one release?', 'How quickly must one be able to go back?', 'Who may change what is live?'],
    plain: 'A page is put together from six parts. Each one comes from another repository and is loaded in the browser by a small file, `remoteEntry.js`. Team "basket" renames a property on Tuesday. Its tests are green. On Wednesday the product page is empty, because **its** part still uses the old name. Who should have noticed that?',
    start: {
      know: 'You know that a bundler splits code into files (chunks), and roughly what Module Federation does: load a part of another app at run time.',
      need: 'Two ideas. First: finished files are **never overwritten**. A small list says which version counts. Second: what the parts promise each other is written down as **data**, and a program compares it **before** something goes live.'
    },
    words: [
      ['Remote', 'A part that is loaded at run time.'], ['Shell', 'The page that loads the parts.'], ['remoteEntry.js', 'The first file of a part. It knows the others.'], ['Chunk', 'A piece of the code as a file of its own.'], ['Manifest', 'The list: which version of which part counts.'], ['Registry', 'The place that keeps the list and checks changes.'], ['Contract', 'What a part offers and what it needs, as data.'], ['Revision', 'The number of the list.'], ['Expand and contract', 'First add, then change over, then remove.'],
      ['init', 'Function of a remote: takes the shared packages, before anything is fetched.'],
      ['get', 'Function of a remote: gives back a part by its name.']
    ],
    big: [
      { figure: 'list' },
      { ordered: ['Never overwrite.', 'One list says what counts.', 'Write down the contract.', 'Check before it is live.', 'Rename in three steps.', 'Back, and what if the list is missing.'] }
    ],
    lesson: [
      {
        title: 'Never overwrite',
        body: [
          { word: ['remoteEntry.js', 'The shell loads this file first. In it stands which other files belong to the part, for example `chunk-a1.js`.'] },
          { word: ['Chunk', 'These are often loaded only later, when somebody opens a dialog.'] },
          'Suppose each release overwrites the folder `/basket/latest/`. Somebody has had the page open since the morning. At noon there is a release. At one o\'clock they open the dialog:',
          { play: { id: 'latest', title: 'Try it: the page from this morning', js: "const files = new Set(['/latest/remoteEntry.js', '/latest/chunk-a1.js', '/41/remoteEntry.js', '/41/chunk-a1.js']);\nfunction release() {\n  files.delete('/latest/chunk-a1.js'); files.add('/latest/chunk-b2.js');       // overwritten\n  files.add('/42/remoteEntry.js'); files.add('/42/chunk-b2.js');               // a new folder\n}\nrelease();\nconst get = f => f + ' -> ' + (files.has(f) ? 200 : 404);\nconsole.log(get('/latest/chunk-a1.js'));\nconsole.log(get('/41/chunk-a1.js'));", task: 'How long must the folder `/41/` stay?' } },
          'So each version gets its **own folder**, and this is never changed again. As a bonus, browsers may keep these files for a year.',
          { think: { q: 'Does the storage not become full?', a: 'Files are cheap. Keep everything for about 90 days, and in any case what is still on the list.' } }
        ]
      },
      {
        title: 'One list says what counts',
        body: [
          { word: ['Manifest', 'If the version is in the address, the shell has to know which one counts. Not in its own code, or it would have to be released each time. But in a small list:'] },
          { code: { label: 'manifest.json', lang: 'json', src: "{ \"revision\": 118,\n  \"parts\": {\n    \"basket\": \"/basket/42/remoteEntry.js\",\n    \"search\": \"/search/17/remoteEntry.js\" } }" } },
          { word: ['Revision', 'Each change to the list gets a number. **Releasing** now means: change one line of the list. This takes a second, also when going back.'] },
          { word: ['Shell', 'The page fetches the list **once** when loading and keeps to it until it is reloaded. If it asked anew for each part, parts from two lists could get mixed.'] },
          { stepper: 'release' },
          { think: { q: 'How long may a browser keep the list?', a: 'Not at all, or only a few seconds (`no-cache`). It is small. The large files behind it may be kept for ever.' } }
        ]
      },
      {
        title: 'What happens when loading? The code',
        body: [
          '"Then the shell loads the remote." How exactly? Behind Module Federation there are only four steps, and you should have written them once:',
          { word: ['init', 'Each `remoteEntry.js` offers `init(shared)`. The shell hands over which packages already exist, for example React.'] },
          { word: ['get', "And `get('./Dialog')`. It gives back a promise for a **factory**: a function that makes the module."] },
          { lines: { title: 'load a part by hand', lang: 'js', rows: [
            ['async function loadModule(url, name, shared) {', 'Address from the list, name of the module, common packages.'],
            ['  const remote = await import(/* @vite-ignore */ url);', '1. Load the entry. The address is only known now, so the bundler must not look at it.'],
            ['  await remote.init(shared);', '2. Hand over the common packages. Must happen **before** the first `get`, and only once per remote.'],
            ['  const factory = await remote.get(name);', '3. Ask for the part. Only now are its chunks loaded.'],
            ['  return factory();', '4. Run the module and get what it exports.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'remote', title: 'Try it: the four steps, played', task: "Leave out `init`. What does the part say? Then ask for './Menu'.", js: "function makeRemote(name, modules) {                       // stands for remoteEntry.js\n  let shared = null;\n  return {\n    init(s) { if (shared && shared !== s) throw new Error(name + ': already started with other packages'); shared = s; },\n    async get(module) {\n      if (!modules[module]) throw new Error(`${name} does not offer ${module}, only ${Object.keys(modules)}`);\n      return () => modules[module](shared);\n    },\n  };\n}\nconst basket = makeRemote('basket', { './Dialog': shared => ({ render: () => `Dialog with React ${shared.react}` }) });\n(async () => {\n  basket.init({ react: '19.2' });\n  const { render } = (await basket.get('./Dialog'))();\n  console.log(render());\n  try { await basket.get('./Old'); } catch (e) { console.log(e.message); }\n})();" } },
          "In practice you do not write this yourself. The runtime package `@module-federation/runtime` has `loadRemote('basket/Dialog')`, and with `registerRemotes` you give it the addresses from your list. But all error messages come from one of these four steps:",
          { table: { title: 'Which step was it?', head: ['Message', 'Step'], rows: [
            ['"Failed to fetch dynamically imported module"', '1: address wrong, folder deleted, CORS missing'],
            ['`… already been initialized with a different share scope`', '2: two shells or two versions of the runtime'],
            ['"Module ./X does not exist in container"', '3: the contract does not fit'],
            ['error in the middle of the part', '4: the code of the part itself, or a wrong React']
          ] } },
          { think: { q: 'Why does `get` give back a function and not the module itself?', a: 'Loading and running are separated in this way. The page can load several parts at the same time and only run them when all common packages are ready.' } }
        ]
      },
      {
        title: 'Write down the contract',
        body: [
          { word: ['Contract', 'What does the product page need from the basket? Only this has to stay right. Write it down as data, and on **both** sides: what one offers, what the other uses.'] },
          { play: { id: 'fits', title: 'Try it: compare both', js: "const offers = { AddButton: { productId: 'string', tone: 'string?', onDone: 'function?' } };      // ? = may be missing\nfunction clashes(offers, uses) {\n  const why = [];\n  for (const [name, given] of Object.entries(uses)) {\n    const wanted = offers[name];\n    if (!wanted) { why.push(name + ' no longer exists'); continue; }\n    for (const [p, t] of Object.entries(wanted)) if (!t.endsWith('?') && !(p in given)) why.push(name + ' needs ' + p);\n    for (const [p, t] of Object.entries(given)) {\n      if (!(p in wanted)) why.push(name + ' does not know ' + p);\n      else if (wanted[p].replace('?', '') !== t) why.push(name + '.' + p + ': ' + t + ' instead of ' + wanted[p]);\n    }\n  }\n  return why;\n}\nconst uses = { AddButton: { productId: 'string', tone: 'string' } };\nconsole.log('today:  ', clashes(offers, uses));\nconsole.log('renamed:', clashes({ AddButton: { productId: 'string', kind: 'string?' } }, uses));\nconsole.log('new required one:', clashes({ AddButton: { ...offers.AddButton, shop: 'string' } }, uses));", task: 'Basket adds an **optional** property. Is this a break?' } },
          'Keep it small: a few functions, plain values. No shared state, no foreign React context, no CSS classes of others. What is not in the contract nobody may use.',
          { think: { q: 'Is a shared TypeScript package not enough?', a: 'It helps while writing. But it checks against the version that was installed, and not against the one that is live **right now**. The live one can be two weeks newer.' } }
        ]
      },
      {
        title: 'Check before it is live',
        body: [
          { word: ['Registry', 'It keeps the list and is the only one that changes it. Before each change it puts together the **whole next list** and compares all contracts in it.'] },
          { play: { id: 'registry', title: 'Try it: the registry says no', js: "const versions = {\n  'basket@41': { offers: ['tone'] }, 'basket@42': { offers: ['tone', 'kind'] }, 'basket@43': { offers: ['kind'] },\n  'product@9': { needs: { basket: 'tone' } }, 'product@10': { needs: { basket: 'kind' } },\n};\nlet live = { revision: 1, parts: { basket: 41, product: 9 } };\nfunction change(part, version) {\n  const next = { ...live.parts, [part]: version };\n  for (const [name, v] of Object.entries(next))\n    for (const [target, prop] of Object.entries(versions[name + '@' + v].needs ?? {}))\n      if (!versions[target + '@' + next[target]].offers.includes(prop)) return 'NO: ' + name + '@' + v + ' needs ' + prop;\n  live = { revision: live.revision + 1, parts: next };\n  return 'revision ' + live.revision;\n}\nconsole.log('basket 43: ', change('basket', 43));\nconsole.log('product 10:', change('product', 10));\nconsole.log('basket 42: ', change('basket', 42));\nconsole.log('product 10:', change('product', 10));\nconsole.log('basket 43: ', change('basket', 43));\nconsole.log('back to 41:', change('basket', 41));", task: 'Why is even the way back refused at the end?' } },
          'Two teams release in the same second? Each one says on which revision it is based. If it is no longer the current one, the change is refused and checked again.',
          { demo: 0 },
          { think: { q: 'What can this check **not** find?', a: 'A change of meaning: `price` was in rupees and is now in paise. Both are numbers. So only a few real tests in the browser help, with the next list, before it goes live.' } }
        ]
      },
      {
        title: 'Rename in three steps',
        body: [
          { word: ['Expand and contract', 'Two teams cannot release in the same second. And even then there would still be open pages. So never rename in one step:'] },
          { table: { title: 'From `tone` to `kind`', head: ['Step', 'Who', 'What'], rows: [
            ['1. expand', 'basket', 'understands both'],
            ['2. change over', 'product, and all others', 'use `kind`'],
            ['3. contract', 'basket', '`tone` goes']
          ] } },
          'Each step is released by **one** team alone, and after each one everything fits. When may step 3 come? When the registry shows that nobody on the list needs `tone` any more. Nobody has to ask around.',
          { think: { q: 'This is what the play in step 4 did. With which numbers?', a: 'basket 42 understands both, product 10 changes over, basket 43 removes the old one.' } }
        ]
      },
      {
        title: 'Back, and without a list',
        body: [
          'If a version has a mistake, put the old number into the list. This takes a second. But, as you have seen, going back needs the **same check**: perhaps somebody already uses what only the new one can do.',
          { word: ['Remote', 'What if a part does not load? Only its place shows a replacement, and the rest works. Each place therefore gets a time limit and an error boundary.'] },
          'And if the **list** does not come? Then nothing would come at all. So there are three stages:',
          { play: { id: 'stages', title: 'Try it: three stages', wait: 300, js: "const builtIn = { revision: 100 };\nconst store = { last: { revision: 117 } };\nconst after = (ms, v) => new Promise(ok => setTimeout(() => ok(v), ms));\nasync function getList(load, limit = 60) {\n  const list = await Promise.race([load().catch(() => null), after(limit, null)]);\n  if (list) { store.last = list; return ['fresh', list.revision]; }\n  return store.last ? ['last good one', store.last.revision] : ['built in', builtIn.revision];\n}\nconst show = p => p.then(v => console.log(...v));\nshow(getList(() => after(10, { revision: 118 })));\nsetTimeout(() => show(getList(() => after(500, {}))), 100);                          // too slow\nsetTimeout(() => { store.last = null; show(getList(async () => { throw 1; })); }, 200);   // first visit, no answer", task: 'Why is a list from yesterday harmless? Think of the folders from step 1.' } },
          { demo: 1 },
          { think: { q: 'What do you write into every error report?', a: 'The revision of the list. Then one sees at once: these errors began with 118. And 118 was "basket 42".' } }
        ]
      }
    ],
    deeper: [
      { title: 'React only once', body: [
        'With Module Federation, React is shared as `singleton`. All parts then use the one that the shell brings. Its version is part of the contract as well.'
      ] },
      { title: 'On the server', body: [
        'If the page is drawn on the server, the server and the browser have to use the **same** revision. So the server writes it into the page.'
      ] },
      { title: 'A part of the people', body: [
        'The list can hold two versions with a share: "42 for 10 percent". The decision is made once per page and stays.'
      ] },
      { title: 'Six repositories or one?', body: [
        'In one repository a check across all parts is easier. But the live versions are independent there too. So the list and the contract check are still needed.'
      ] }
    ],
    walk: [
      'The registry as a small module:',
      { code: { label: 'registry.js', lang: 'js', src: "const optional = t => t.endsWith('?');\n\nexport function clashes(offers, uses, who) {\n  const why = [];\n  for (const [name, given] of Object.entries(uses)) {\n    const wanted = offers?.[name];\n    if (!wanted) { why.push(`${who}: ${name} does not exist`); continue; }\n    for (const [p, t] of Object.entries(wanted)) {\n      if (!optional(t) && !(p in given)) why.push(`${who}: ${name} needs ${p}`);\n    }\n    for (const [p, t] of Object.entries(given)) {\n      if (!(p in wanted)) why.push(`${who}: ${name} does not know ${p}`);\n      else if (wanted[p].replace('?', '') !== t) why.push(`${who}: ${name}.${p} is ${wanted[p]}, not ${t}`);\n    }\n  }\n  return why;\n}\n\nexport function createRegistry(first) {\n  const published = new Map();                                  // 'basket@42' -> contract\n  let live = { revision: 1, parts: first };\n  const log = [];\n\n  function check(parts) {                                       // always the WHOLE list\n    return Object.entries(parts).flatMap(([name, version]) => {\n      const contract = published.get(`${name}@${version}`);\n      if (!contract) return [`${name}@${version} was never published`];\n      return Object.entries(contract.uses ?? {}).flatMap(([target, uses]) =>\n        clashes(published.get(`${target}@${parts[target]}`)?.offers, uses, `${name}@${version}`));\n    });\n  }\n  return {\n    publish(name, version, contract) {\n      const id = `${name}@${version}`;\n      if (published.has(id)) throw new Error(`${id} exists already`);      // never overwrite\n      published.set(id, contract);\n    },\n    change(changes, { basedOn, by }) {\n      if (basedOn !== live.revision) return { ok: false, why: ['Somebody else was quicker. Please check again.'] };\n      const parts = { ...live.parts, ...changes }, why = check(parts);\n      if (why.length > 0) return { ok: false, why };\n      log.push({ revision: live.revision + 1, by, changes });\n      live = { revision: live.revision + 1, parts };                       // this IS the release\n      return { ok: true, revision: live.revision };\n    },\n    live: () => live,\n    log: () => log,\n  };\n}" } },
      'And how the shell loads a part, with a time limit:',
      { code: { label: 'load-part.js', lang: 'js', src: "export async function loadPart(list, name, { load, limit = 5000 }) {\n  const late = new Promise((_, no) => setTimeout(() => no(new Error(`${name} is too slow`)), limit));\n  try {\n    return await Promise.race([load(list.parts[name]), late]);\n  } catch (error) {\n    error.message += ` (list ${list.revision})`;              // for the error report\n    throw error;                                              // the error boundary of this place shows a replacement\n  }\n}" } }
    ],
    mistakes: [
      { wrong: 'Overwriting `/latest/remoteEntry.js`.', right: 'A folder per version that is never changed.' },
      { wrong: 'The address of the part stands in the code of the shell.', right: 'A list decides at run time.' },
      { wrong: '"Our tests are green."', right: 'They only know their own part. Somebody must compare both.' },
      { wrong: 'Both teams rename at 6 PM.', right: 'Expand, change over, contract.' },
      { wrong: '"We can always go back."', right: 'Going back needs the same check.' },
      { wrong: 'Calling `get` before `init`.', right: 'Then the part does not know the common packages yet and brings its own React.' }
    ],
    say: [
      'I separate finished files from the decision which of them count. Each version lies in its own folder and is never overwritten. A small list names the current one for each part. A release is a change to this list.',
      'What the parts promise each other is a contract as data. Before each change the registry compares all contracts in the list that would then be live, and says who is affected.',
      'For a break there are three steps: understand both, change over, remove the old one. Each is released by one team alone.',
      'The page fetches the list once and keeps to it. If it does not come, the last good one counts, and then a built-in one. Each error report carries its revision.'
    ],
    follow: [
      ['The check says no, and a team wants to go live urgently. What now?', 'The check is right more often than the hurry. There is a way for emergencies: two people confirm it, it is written down, and it is followed up on the next day.'],
      ['How do you keep the contract honest?', 'It is generated from the TypeScript types when building, not written by hand. And in development, the shell warns if somebody gets something that is not in it.'],
      ['How do you find mistakes in the meaning?', 'A few tests in a real browser with the next list: search, put into the basket, pay. They run between "contracts fit" and "live".'],
      ['Who looks after the registry?', 'The platform team. It must be available more reliably than any part, so it is as simple as possible: a file in the storage and a small service that writes it.'],
      ['What happens inside when a remote is loaded?', 'Load the entry, `init` with the shared packages, `get` with the name of the module, run the factory. If I know in which step it broke, I nearly know the reason.']
    ],
    quiz: [
      ['Why is a version never overwritten?', 'Open pages still need its files.'],
      ['What is a release in this design?', 'A change of one line in the list.'],
      ['What does the registry compare?', 'All contracts in the whole next list.'],
      ['In which order do you rename?', 'Expand, change over, contract.'],
      ['Why may going back be refused?', 'Somebody may already use what only the new version has.'],
      ['What if the list does not come?', 'The last good one, then the built-in one.'],
      ['In which step are the chunks of a part loaded?', 'At `get`. The entry itself is only a small table of contents.']
    ],
    takeaways: [
      'Files are for ever, the list changes.',
      'Contracts are data.',
      'Check the whole next list.',
      'Three steps instead of one evening.',
      'Every error knows its revision.'
    ],
    figures: [
      {
        id: 'list', viewBox: '0 0 360 180', title: 'Files and list',
        desc: 'Folders 41 42 43 per part, list points to one, shell reads list.',
        caption: 'All versions are there. The list points to one of them.',
        svg: `${B(4, 62, 80, 50, 'f-grey', 'shell')}${A('M86 87 H112')}${B(116, 50, 96, 74, 'f-yellow', 'list 118', 'basket: 42')}${A('M214 87 H242')}${[41, 42, 43].map((v, i) => B(246, 12 + i * 54, 110, 46, v === 42 ? 'f-green' : 'f-grey', '/basket/' + v)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'release', viewBox: '0 0 360 130', title: 'A release',
        desc: 'Upload 43; check; list to 43; open pages keep 42.',
        svg: frames([[42, ['41', '42'], 'The list says 42.'], [42, ['41', '42', '43'], 'Version 43 is uploaded into a new folder. Nobody notices anything yet.'], [43, ['41', '42', '43'], 'The registry has checked it and changes the list. New pages get 43. Open pages keep 42, and its files are still there.'], [42, ['41', '42', '43'], '43 has a mistake: the list says 42 again. A second later all is well.']].map(([n, f, t]) => [t, `${B(6, 40, 96, 50, 'f-yellow', 'list: ' + n)}${f.map((v, i) => B(150 + i * 70, 40, 60, 50, +v === n ? 'f-green' : 'f-grey', v)).join('')}${A('M104 65 H144')}`]))
      }
    ],
    demos: [
      {
        title: 'Release in the right order',
        intro: 'Basket wants to rename `tone` to `kind`. The product page uses it. Try the releases.',
        markup: `<div class="demo-stage"><p>Live: <b class="rg-l"></b></p></div><div class="demo-controls"><button type="button" data-c="basket,41">basket 41 (tone)</button><button type="button" data-c="basket,42">basket 42 (both)</button><button type="button" data-c="basket,43">basket 43 (kind)</button><button type="button" data-c="product,9">product 9 (uses tone)</button><button type="button" data-c="product,10">product 10 (uses kind)</button></div><p class="demo-readout rg-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), O = { 41: ['tone'], 42: ['tone', 'kind'], 43: ['kind'] }, U = { 9: 'tone', 10: 'kind' }; let L = { basket: 41, product: 9 }, rev = 1;
          const show = t => { G.put($('.rg-l'), 'basket ' + L.basket + ', product ' + L.product + ' (list ' + rev + ')'); G.put($('.rg-r'), t); };
          for (const b of root.querySelectorAll('[data-c]')) b.addEventListener('click', () => { const [k, v] = b.dataset.c.split(','), n = { ...L, [k]: +v }; if (n[k] === L[k]) return show('This is live already.'); if (!O[n.basket].includes(U[n.product])) return show('No: product ' + n.product + ' needs "' + U[n.product] + '", and basket ' + n.basket + ' does not know it.'); L = n; rev++; show(L.basket === 43 && L.product === 10 ? 'Done. Three releases, and the page was whole at every moment.' : 'Live as list ' + rev + '.'); });
          show('Goal: basket 43 and product 10.');
        },
        read: 'There is only one order that works. The registry finds it by saying no.'
      },
      {
        title: 'What is missing?',
        intro: 'Choose what fails. What does the visitor see?',
        markup: `<div class="demo-controls"><label>Fails <select class="fl-s"><option value="0">nothing</option><option value="1">the part "basket"</option><option value="2">the list, but the visitor has been here before</option><option value="3">the list, on the first visit</option></select></label></div><p class="demo-readout fl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), T = ['The whole page, with list 118.', 'The page without the basket. In its place: "The basket cannot be shown right now", with a button to try again.', 'The whole page with the last good list, 117. Its files are still there, since nothing is overwritten.', 'The whole page with the list that was built into the shell, 100. A little older, but complete.'];
          const draw = () => G.put($('.fl-r'), T[+$('.fl-s').value]); $('.fl-s').addEventListener('change', draw); draw();
        },
        read: 'In no case is the page empty.'
      }
    ],
    prereqs: [['migrate-monolith-to-mfe', 'whether to split at all'], ['service-worker-caching-strategies', 'what browsers keep']],
    related: ['mfe-independent-deploys-canaries', 'mfe-react-version-skew', 'mfe-fault-isolation-degradation', 'migrate-monolith-to-mfe', 'gitlab-ci-mfe-pipeline'],
    staff: [
      'Begin with a JSON file in Git and a check in the pipeline.',
      'At most two trials at once, and check all combinations.',
      'Each team may change only its own line, only from the pipeline.',
      'Switch the registry off once on purpose.'
    ],
    sources: [
      ['Module Federation: runtime', 'https://module-federation.io/guide/runtime/'],
      ['Module Federation: types', 'https://module-federation.io/guide/basic/type-prompt'],
      ['Martin Fowler: Parallel Change', 'https://martinfowler.com/bliki/ParallelChange.html'],
      ['Pact: consumer-driven contracts', 'https://docs.pact.io/'],
      ['MDN: Cache-Control, immutable', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['Semantic Versioning', 'https://semver.org/'],
      ['esbuild: splitting', 'https://esbuild.github.io/api/#splitting']
    ],
    portal: {
      good: ['Each version lies in a folder of its own and is never overwritten, since open pages still need its files. A small list names the live version of each part. A release, or going back, is a change of one line.', 'Contracts are data: what a part offers and what others use. The registry checks the **whole next list** and refuses breaks, also when going back. Rename by expand, change over, contract. One list per page, then the last good one, then the built-in one. Each error report carries the revision.'],
      code: { lang: 'js', tags: ['module federation', 'contracts', 'manifest', 'rollback'], src: "function change(changes, { basedOn, by }) {\n  if (basedOn !== live.revision) return { ok: false, why: ['somebody else was quicker'] };\n  const parts = { ...live.parts, ...changes };                    // the WHOLE next list\n  const why = [];\n  for (const [name, version] of Object.entries(parts))\n    for (const [target, uses] of Object.entries(contract(name, version).uses ?? {}))\n      why.push(...clashes(contract(target, parts[target]).offers, uses));\n  if (why.length) return { ok: false, why };\n  live = { revision: live.revision + 1, parts };                  // this is the release\n  log.push({ revision: live.revision, by, changes });\n  return { ok: true };\n}" }
    }
  });
})();
