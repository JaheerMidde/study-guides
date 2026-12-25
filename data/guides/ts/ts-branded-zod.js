(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the value outside, the type that TypeScript believes, and what happens.
  const fr = (val, type, out, note, k = 'd-dim') => `${[['the real value', val], ['what TypeScript believes', type], ['result', out]].map(([t, v], i) => `${T(120 + i * 240, 22, t, 'd-dim d-small d-mid')}${B(16 + i * 240, 34, 208, 82, v[0], [v[1], 'd-mono d-small d-bold'], [v[2], S])}${i < 2 ? A(`M${224 + i * 240} 75 H${252 + i * 240}`) : ''}`).join('')}${T(360, 152, note, k + ' d-mid')}`;

  registerGuide('ts-branded-zod', {
    schema: 2,
    id: 'ts-branded-zod', track: 'ts', order: 5, level: 'Hard',
    title: 'Branded types, type-safe APIs and runtime validation with Zod',
    concepts: ['typescript', 'branded types', 'zod', 'runtime validation', 'api types'],
    verified: '2026-12-25',
    goal: 'A left-luggage office charges £5.49 for a small bag that should cost £2.99. The program is written in TypeScript, in strict mode, without one error. The reason is a weight that arrived as text. On the same day, somebody gets the wrong suitcase, because two numbers were swapped, and both were called `string`. By the end of this guide you will be able to check data where it enters, get the type and the check from one description, make a shelf number and a bag number two different things, and decide where a check is worth its cost.',
    question: ['Branded types, type-safe APIs and runtime validation with Zod.'],
    ask: [
      'Why is `const bag = (await res.json()) as Bag` **not safe**?',
      'How does **Zod** give you the check at runtime and the type at the same time?',
      'What is a **branded type**, and which mistake does it prevent?',
      '**Where** in an app do you check, and where not?'
    ],
    plain: 'TypeScript checks your code, and then it disappears. The data comes later. So who checks the data? And if two values are both plain text, who stops you from mixing them up?',
    expects: [
      'That you say clearly that types are **gone** when the program runs, and `as` checks nothing.',
      'That one **schema** is the source for the check and for the type.',
      'That you check at the **border**, once, and trust the types inside.',
      'That you separate "the other side has broken the agreement" from "a person has typed something wrong".',
      'That you can explain a **brand** without magic: it exists only for the compiler.'
    ],
    words: [
      ['Runtime', 'The time when the program runs, in contrast to the time when it is compiled.'],
      ['Assertion', '`x as Bag`. You tell the compiler what x is. It believes you.'],
      ['`unknown`', 'The honest type for data from outside. You can do nothing with it until you have checked it.'],
      ['Schema', 'A description of data as a value in the program. It can check, and TypeScript can read a type from it.'],
      ['Parse', 'To turn unknown data into known data, or to fail.'],
      ['`parse` and `safeParse`', 'Two ways to ask a Zod schema. The first throws an error, the second returns a result.'],
      ['`z.infer`', 'Gets the TypeScript type out of a schema.'],
      ['Transform', 'A step in the schema that changes the value, for example text into a date.'],
      ['Coerce', 'To force a value into another type, for example with `Number(x)`.'],
      ['Structural typing', 'For TypeScript, two types with the same shape are the same, whatever their names are.'],
      ['Branded type', 'A type with an invisible label, so that it is no longer the same as others with this shape.'],
      ['Border', 'Every place where data enters your program: network, form, address, storage, environment.'],
      ['DTO', 'The shape in which data travels, for example with dates as text.'],
      ['Codec', 'A schema that can go both ways: decode when it comes in, encode when it goes out.']
    ],
    prereqs: [['unknown', 'any, unknown and guards'], ['ts-types-from-values', 'how a type is made from a value'], ['ts-narrowing-unions', 'narrowing and discriminated unions']],
    analogy: {
      title: 'the counter at the station',
      paras: [
        'At Brackenfield station, Ivo stands at the left-luggage counter. Every bag is weighed and measured there, once. Then it gets a yellow tag with its number, and goes to the back. In the back, nobody weighs anything again. If a bag has a yellow tag, it has been at the counter.',
        'The shelves have tags, too, and these are blue. Both show a few digits. But nobody can hang a blue tag on a bag, because the hooks are different. An assertion with `as` is a tag that you print at home: it looks right, and nobody has weighed the bag. A schema is the counter. A brand is the colour of the tag.'
      ]
    },
    figures: [
      {
        id: 'time', viewBox: '0 0 720 226', title: 'Two worlds, one after the other',
        desc: 'On the left, compiling: TypeScript reads the code and the types, and as Bag is believed. Then the types are removed. On the right, running: JavaScript without types gets the data from the server, with grams as the text 1200. Nobody there knows the type Bag.',
        caption: 'The check of the types is **over** before the first piece of data arrives.',
        svg: `${T(170, 22, 'when you compile', 'd-dim d-small d-mid')}${T(550, 22, 'when it runs', 'd-dim d-small d-mid')}${B(12, 34, 316, 72, 'f-blue', ['type Bag = { grams: number }', M], ['data as Bag: believed', R])}${B(12, 138, 316, 66, 'f-green', ['no errors', 'd-bold d-small'], ['the types are removed', S])}${A('M170 106 V134')}
          ${A('M328 171 H388')}${B(392, 138, 316, 66, 'f-red', ["bag.grams + 500 is '1200500'", M], ['nobody here knows the type Bag', S])}${B(392, 34, 316, 72, 'f-orange', ['from the server:', S], ['{ &quot;grams&quot;: &quot;1200&quot; }', M])}${A('M550 106 V134', '-bad')}`
      },
      {
        id: 'source', viewBox: '0 0 720 222', title: 'One description, three uses',
        desc: 'The schema Bag, a value in the program. From it come: the check safeParse at runtime, the TypeScript type with z.infer, and a JSON Schema for documentation or other languages. A second, hand-written interface is crossed out, because it can differ.',
        caption: 'If the check and the type come from **one** place, they cannot tell two different stories.',
        svg: `${B(12, 66, 210, 90, 'f-purple', ['const Bag = z.object(...)', 'd-mono d-small'], ['one description', S])}${A('M222 88 C270 70 280 48 316 44')}${A('M222 111 H316')}${A('M222 134 C270 152 280 174 316 178')}
          ${B(320, 16, 388, 54, 'f-green', ['Bag.safeParse(data)', 'd-mono d-small'], ['the check, when the program runs', S])}${B(320, 84, 388, 54, 'f-blue', ['type Bag = z.infer&lt;typeof Bag&gt;', 'd-mono d-small'], ['the type, when you compile', S])}${B(320, 152, 388, 54, 'f-grey', ['z.toJSONSchema(Bag, { io: \'input\' })', 'd-mono d-small'], ['for documentation, or another language', S])}`
      },
      {
        id: 'border', viewBox: '0 0 720 262', title: 'Check at the border, trust inside',
        desc: 'Five entries on the left: answers from the server, forms, the address of the page, the storage of the browser and environment variables. All pass a schema at the border. Inside are only Bag, ShelfId and Grams, and no further check.',
        caption: 'Five doors, one counter at each. Behind them, a function that gets a `Bag` does **not** ask again.',
        svg: `${['answer of a server', 'form', 'address of the page', 'storage of the browser', 'environment variables'].map((t, i) => `${B(12, 14 + i * 48, 190, 38, 'f-orange', [t, R])}${A(`M202 ${33 + i * 48} H266`)}`).join('')}${B(270, 14, 120, 230, 'f-purple', ['schema', 'd-bold'], ['unknown in,', S], ['Bag out', S])}
          ${A('M390 129 H446', '-good')}${B(450, 14, 258, 230, 'f-green', ['your program', 'd-bold'], ['handOut(shelf, bag)', M], ['price(grams)', M], ['no checks, no as', R])}`
      },
      {
        id: 'brand', viewBox: '0 0 720 230', title: 'The same text, two types',
        desc: 'Without brands, the bag number B-40217 and the shelf number S-014 are both string, and handOut accepts them in both orders. With brands, they are BagId and ShelfId, and the wrong order is an error. In the running program, both are plain text in both cases.',
        caption: 'The label exists **only for the compiler**. In the running program, a `BagId` is an ordinary text, with no extra cost.',
        svg: `${T(120, 24, 'without brands', 'd-bold d-small d-mid')}${B(12, 36, 216, 44, 'f-grey', ["'B-40217': string", M])}${B(12, 90, 216, 44, 'f-grey', ["'S-014': string", M])}${A('M228 85 H286', '-bad')}${B(290, 58, 418, 54, 'f-red', ['handOut(bag, shelf)', 'd-mono d-small'], ['wrong order, and no error', S])}
          ${T(120, 162, 'with brands', 'd-bold d-small d-mid')}${B(12, 174, 104, 44, 'f-yellow', ['BagId', M])}${B(124, 174, 104, 44, 'f-blue', ['ShelfId', M])}${A('M228 196 H286', '-good')}${B(290, 168, 418, 54, 'f-green', ['handOut(bag, shelf)', 'd-mono d-small'], ['BagId is not assignable to ShelfId', S])}`
      },
      {
        id: 'size', viewBox: '0 0 720 214', title: 'What the check costs in the download',
        desc: 'Sizes after bundling with esbuild and gzip for the same small check: written by hand 0.1 kilobytes, zod mini 4.8, zod with import star as z 26, zod with import of the name z 92.',
        caption: 'On the server this hardly matters. In the browser, look at how you **import**. Measured with Zod 4.6.7 and esbuild 0.28.2, minified and with gzip.',
        svg: `${[['by hand', 0.1, 'f-green'], ['zod/mini', 4.8, 'f-green'], ['import * as z', 26.2, 'f-yellow'], ['import { z }', 92.4, 'f-red']].map(([n, v, k], i) => `${T(14, 44 + i * 48, n, M)}<rect class="${k}" x="170" y="${24 + i * 48}" width="${Math.max(4, v * 4.7)}" height="32" rx="6"/>${T(182 + Math.max(4, v * 4.7), 45 + i * 48, v + ' KB', 'd-bold d-small')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 166', title: 'The weight that arrived as text',
      desc: 'Seven frames with the real value, what TypeScript believes, and the result. 1: grams is the number 1200, all is right. 2: the scale sends the text 1200, TypeScript still believes number. 3: 1200 plus 500 becomes 1200500. 4: the price is 5.49 instead of 2.99. 5: with unknown, the compiler refuses to use it. 6: safeParse reports expected number, received string, at grams. 7: a good bag comes out as a Bag with a Date.',
      svg: `<g class="step-frame" data-caption="Step 1: for a year, everything is right. The scale sends the weight as a number. The code says as Bag, and by luck this is true.">${fr(['f-green', 'grams: 1200', 'a number'], ['f-green', 'number', 'because of as Bag'], ['f-green', '£2.99', 'right'], 'the assertion is true, by luck')}</g>
        <g class="step-frame" data-caption="Step 2: the maker updates the scale. Now the weight comes in quotation marks, as text. Nothing in the program changes. It is not even compiled again.">${fr(['f-orange', "grams: '1200'", 'a text'], ['f-red', 'number', 'still'], ['f-grey', '?', 'no error so far'], 'from here on, the type is a lie', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: the program adds the weight of the tray, 500 grams. With a text, the plus sign joins the two. The result is the text 1200500, more than a ton.">${fr(['f-orange', "'1200' + 500", 'text plus number'], ['f-red', 'number', 'still'], ['f-red', "'1200500'", 'joined, not added'], 'no error message anywhere', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: more than 2000 grams, so the customer pays 5.49 pounds in place of 2.99. The mistake becomes visible in a completely different place, at the till.">${fr(['f-orange', "'1200500' &lt;= 2000", 'false'], ['f-red', 'number', 'still'], ['f-red', '£5.49', 'should be £2.99'], 'the damage is far away from the cause', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: Petra gives the answer of the scale the type unknown. Now the compiler does not allow bag.grams at all. She has to check first. That is annoying for one minute.">${fr(['f-orange', "grams: '1200'", 'a text'], ['f-blue', 'unknown', 'honest'], ['f-blue', 'must be checked', 'the compiler insists'], 'unknown forces the question')}</g>
        <g class="step-frame" data-caption="Step 6: the schema looks at the real value. It reports the field and the reason: expected number, received string, at grams. The bag does not go to the back, and the message goes to Petra.">${fr(['f-orange', "grams: '1200'", 'a text'], ['f-blue', 'unknown', 'before the check'], ['f-yellow', 'at grams', 'expected number'], 'found at the counter, with the name of the field', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: a right bag passes. What comes out is a new object. It has the type Bag, the arrival is a real date, and an unknown field that the scale has added is gone.">${fr(['f-green', 'grams: 1200', 'a number'], ['f-green', 'Bag', 'proved, not claimed'], ['f-green', '£2.99', 'right'], 'from here on, the type is a fact', 'd-good')}</g>`
    }],
    bigPicture: [
      'There are two different problems here, and each has its own tool. The first one: **is the data what I think it is?** Only a check in the running program can answer that. The second one: **have I mixed up two things that look the same?** The compiler can answer that, if you give it a chance.',
      { figure: 'time' },
      'Zod is for the first problem, brands are for the second. They fit together well: the schema checks a text, and when it is a real bag number, it hands it out with the label `BagId`. From then on, the label says "this has been at the counter".'
    ],
    stepsIntro: ['Brackenfield station has a left-luggage office. Ivo works at the counter, and Petra writes the program. A bag has a number such as B-40217, a shelf one such as S-014. A bag with its tray of 500 grams costs £2.99 up to 2,000 grams, and £5.49 above that. All examples were run with Zod 4.6.7 and TypeScript 7.1.2 on Node 24.24.0, and the messages are copied, some of them shortened.'],
    steps: [
      {
        title: 'find the places where you only believe',
        body: [
          'Search for `as` behind `res.json()`, `JSON.parse`, `localStorage.getItem` and form data. Every hit is a promise that nobody has checked. `res.json()` even returns `any`, so you do not need `as` to be wrong: `const bag: Bag = await res.json()` is the same promise without the word.',
          { stepper: 'way' },
          'So write `const data: unknown = await res.json()`. This costs nothing and changes everything: the compiler now insists that somebody looks at the data before it is used.'
        ]
      },
      {
        title: 'describe the data once',
        body: [
          { figure: 'source' },
          'A schema is an ordinary value: `z.object({ grams: z.number().int().positive() })`. With `z.infer<typeof Bag>`, TypeScript reads the type from it. So delete the interface that you wrote by hand. Two descriptions of the same thing will differ one day.',
          'What happens to fields that the schema does not know? In the test, the unknown field `secret` was **removed** from the result. With `z.strictObject` it was an error, and with `z.looseObject` it was kept. For answers from a server, removing is usually right: the server may add fields without breaking you.',
          { callout: { kind: 'version', paras: ['In Zod 4, many checks have moved to the top: `z.email()`, `z.uuid()`, `z.iso.datetime()`. The older form `z.string().email()` still works but is deprecated. For errors, use `z.flattenError(error)` or `z.prettifyError(error)`. Many articles still show `error.flatten()`.'] } }
        ]
      },
      {
        title: 'decide who should hear of the mistake',
        body: [
          'There are two kinds of bad data. If a **server** sends something wrong, an agreement is broken. The visitor cannot do anything about it. Use `parse`, let it throw, report it with the name of the field, and show a friendly page.',
          'If a **person** types something wrong, that is normal life. Use `safeParse`. It returns an object with `success`, and TypeScript knows that `data` exists only if it is true. With `z.flattenError`, you get the messages sorted by field, ready for the form.',
          'The messages of Zod are for programmers. "Invalid string: must match pattern /^S-\\d{3}$/" helps nobody at the counter. Write your own text: "The shelf number looks like S-014".'
        ]
      },
      {
        title: 'be careful when you change values',
        body: [
          'A form sends only text, so numbers have to be made from it. `z.coerce.number()` calls `Number(...)`. In the test, an empty field became **0**, and `null` as well. `z.coerce.boolean()` made **true** out of the text "false", because every text that is not empty counts as true.',
          'Ask for the text first: `z.string().trim().min(1).pipe(z.coerce.number())`. Then the empty field is an error. For yes and no there is `z.stringbool()`, which knows "true", "false", "on", "off" and a few more, and refuses the rest.',
          'With a transform, there are two types. `z.input` is what comes in, with the date as text. `z.infer` is what goes out, with a real `Date`. If data has to go back in the same form, use `z.codec`. A plain transform knows only one direction, and `z.encode` refused it with an error.'
        ]
      },
      {
        title: 'give a label to what can be mixed up',
        body: [
          { figure: 'brand' },
          'TypeScript compares shapes. A bag number and a shelf number are both `string`, so `handOut(bag.id, bag.shelf)` compiled in the wrong order. With `.brand<\'BagId\'>()` at the schema, the same call is an error: "Property \'ShelfId\' is missing". Even `bag.id === bag.shelf` is reported, because it can never be true.',
          'It works without a library as well: `type Grams = number & { readonly [brand]: \'Grams\' }`. Then exactly **one** function may make a `Grams`, and this function checks. The `as` stands in there and nowhere else.',
          'When is a brand worth it? When two values have the same shape, stand next to each other, and a mix-up does harm: ids in the same function, pounds and pence, grams and kilograms. A name or a remark needs no label. If every text in the program has its own type, people begin to write `as` everywhere, and the labels mean nothing any more.',
        'After a calculation, the label is gone. `grams(5) + grams(6)` is a plain `number`, and `bag.id.toUpperCase()` is a plain `string`. That is right: nobody has checked the new value.'
        ]
      },
      {
        title: 'put the checks at the border, and only there',
        body: [
          { figure: 'border' },
          'Data enters at few places. Put the schema there: into the function that calls the server, into the Server Action, into the hook that reads the address. Behind this line, the functions take a `Bag` and do not ask again.',
          'Do not forget your own storage. What a visitor has in `localStorage` was perhaps written by your version from last spring. If it does not fit, throw it away and begin with an empty value.',
          'Check the environment variables when the program starts. In the test, `STORE_URL=localhost` and an empty `PORT` were both reported in one message. The program then does not start at all, and this is much better than an error at three in the morning.',
          { table: { title: 'Which data, which answer', head: ['Where it enters', 'How', 'If it is wrong'], rows: [
            ['answer of a server', '`parse`', 'report it, show a page with "try again"'],
            ['form, Server Action', '`safeParse`', 'messages at the fields'],
            ['address of the page', '`safeParse`', 'a default value, or 404'],
            ['storage of the browser', '`safeParse`', 'forget it, begin with a default'],
            ['environment variables', '`parse`, at the start', 'the program does not start']
          ] } }
        ]
      },
      {
        title: 'know the price',
        body: [
          { figure: 'size' },
          'The time is small. A list of 1,000 bags took about 1 to 2 milliseconds to check, and 50,000 took about 40, compared with about 15 for `JSON.parse` alone. A list of 50,000 should not be sent to a page anyway.',
          'The download is the bigger question. For the same check, `import { z } from \'zod\'` added 92 KB, and `import * as z from \'zod\'` only 26 KB, because the bundler can then leave out what is not used. `zod/mini` needed about 5 KB. It has the same schemas, written with functions in place of long chains.',
          'You can also write the check by hand. For two fields it was 0.1 KB. But then nobody compares the check with the type, and with every new field you have to think of both.',
          'So on the server, take the comfortable form. In the browser, look at the bundle, and do not check the same data on both sides, if your own server has checked it and comes from the same release.'
        ]
      }
    ],
    stepsAfter: ['The next time the scale was updated, a message arrived two minutes later: "expected number, received string, at grams". Petra changed one line, and no customer paid too much.'],
    staffIntro: 'A staff-level answer adds four points: agreements between teams, old and new versions, what goes into the logs, and how to begin in an old project.',
    staffPoints: [
      { title: 'A schema in the client is not yet an agreement', body: [
        'It only finds out quickly that somebody has broken one. The agreement needs one source for both sides: a shared package in one repository, or a description such as OpenAPI from which both sides are generated. `z.toJSONSchema` helps with that. A transform has no counterpart there, so ask for the incoming side with `{ io: \'input\' }`, or you get an error.',
        'If both sides are your own TypeScript, tools such as tRPC carry the types across. Remember that they do not check an answer in the browser by themselves.'
      ] },
      { title: 'Strict about what you use, relaxed about the rest', body: [
        'If the client checks every field of an answer, each small change on the server becomes a failure in all open tabs. So describe only the fields that you use. Leave a door open for new values: a new status should show "unknown status" and not a broken page.',
        { callout: { kind: 'staff', paras: ['In a list, one bad item should not destroy the others. Check each item with `safeParse`, show the good ones, and count the bad ones. If the count goes up after a release, you know before the customers call.'] } }
      ] },
      { title: 'Mind what you log', body: [
        'A report needs the name of the field, the kind of the mistake and the version. It does not need the value. Zod leaves the received value out of its messages by default, and that should stay so. The thing that did not fit may be a password in the wrong field.',
      ] },
      { title: 'Begin with one door', body: [
        'In an old project, take the most important answer of a server, write a schema for it, and first only **report** mistakes instead of throwing. After a week you know how the data really looks. It is nearly always a little different from the old interface. Then switch to throwing, and take the next door.',
        'Do the same with brands. Begin with the two ids that have been mixed up before, and not with all of them.'
      ] }
    ],
    walks: [
      { label: 'one schema, the type and the client', lang: 'ts',
        code: `import * as z from 'zod';

export const ShelfId = z.string().regex(/^S-\\d{3}$/, 'A shelf number looks like S-014').brand<'ShelfId'>();
export const BagId = z.string().regex(/^B-\\d{5}$/, 'A bag number looks like B-40217').brand<'BagId'>();
export type ShelfId = z.infer<typeof ShelfId>;
export type BagId = z.infer<typeof BagId>;

export const Bag = z.object({
  id: BagId,
  shelf: ShelfId,
  grams: z.number().int().positive(),
  size: z.enum(['S', 'M', 'L']),
  arrived: z.iso.datetime().transform(text => new Date(text)),
  note: z.string().optional()
});
export type Bag = z.infer<typeof Bag>;

export async function getBag(id: BagId): Promise<Bag> {
  const res = await fetch(\`/api/bags/\${id}\`);
  if (!res.ok) throw new Error(\`bags: \${res.status}\`);
  const data: unknown = await res.json();
  return Bag.parse(data);
}

// a bad answer, z.prettifyError(error) without the texts of our own:
//   ✖ Invalid string: must match pattern /^S-\\d{3}$/
//     → at shelf
//   ✖ Invalid input: expected number, received string
//     → at grams
//   ✖ Invalid option: expected one of "S"|"M"|"L"
//     → at size`,
        notes: [
          'The schema and the type may have the same name. One is a value and the other a type, so they do not get in each other\'s way.',
          '`optional()` allows a missing field, but not `null`. Many servers send `null`. For both, there is `nullish()`.'
        ] },
      { label: 'brands: what the compiler says', lang: 'ts',
        code: `export function handOut(shelf: ShelfId, bag: BagId) { return \`\${shelf} holds \${bag}\`; }

handOut(bag.shelf, bag.id);                // fine
handOut(bag.id, bag.shelf);                // Argument of type 'string & $brand<"BagId">' is not
                                           // assignable to parameter of type 'string & $brand<"ShelfId">'
handOut('S-014', bag.id);                  // Argument of type 'string' is not assignable ...
handOut(ShelfId.parse('S-014'), bag.id);   // fine, it has been checked
bag.id === bag.shelf;                      // This comparison appears to be unintentional

// the same without a library
declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };

export type Grams = Brand<number, 'Grams'>;
export type Pence = Brand<number, 'Pence'>;

export const grams = (n: number): Grams => {
  if (!Number.isInteger(n) || n <= 0) throw new RangeError(\`not a weight: \${n}\`);
  return n as Grams;                       // the only assertion, right behind the check
};
export const price = (g: Grams): Pence => (g <= 2000 ? 299 : 549) as Pence;

price(1200);                               // Argument of type 'number' is not assignable ... 'Grams'
const pay: Pence = grams(1200);            // Type 'Grams' is not assignable to type 'Pence'
price(grams(1200) + grams(500));           // 'number' again: price(grams(1200 + 500)) is right`,
        notes: [
          'A function that takes a plain `string` still accepts a `BagId`. So you can introduce brands step by step, from the inside to the outside.',
          'In the running program, nothing is left of a brand. `JSON.stringify` writes "B-40217", and after reading it back, it is a plain text and must be checked again.'
        ] },
      { label: 'forms: the traps with text', lang: 'ts',
        code: `// what came out in the test
z.coerce.number().parse('');                                        // 0       (!)
z.coerce.number().parse(null);                                      // 0       (!)
z.coerce.boolean().parse('false');                                  // true    (!)

const Weight = z.string().trim().min(1, 'Please weigh the bag').pipe(z.coerce.number().int().positive());
Weight.safeParse('');                                               // error: Please weigh the bag
Weight.parse(' 1200 ');                                             // 1200
z.stringbool().parse('false');                                      // false
z.stringbool().safeParse('maybe').success;                          // false

const Form = z.object({ shelf: ShelfId, grams: Weight, fragile: z.stringbool().default(false) });

export async function checkIn(previous: unknown, form: FormData) {
  const result = Form.safeParse(Object.fromEntries(form));
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };    // { grams: ['Please weigh the bag'] }
  }
  await store.add(result.data);                                     // here all is typed and checked
  return { errors: {} };
}`,
        notes: [
          'A checkbox that is not ticked sends nothing at all. That is why `fragile` has a default.',
          '`Object.fromEntries` keeps only the last value if a name appears several times. For such fields, use `form.getAll(name)`.'
        ] },
      { label: 'states, environment, both directions', lang: 'ts',
        code: `// each state has its own fields
const Status = z.discriminatedUnion('state', [
  z.object({ state: z.literal('waiting'), shelf: ShelfId }),
  z.object({ state: z.literal('picked up'), at: z.iso.datetime() })
]);
Status.parse({ state: 'lost' });
//   Invalid discriminator value. Expected 'waiting' | 'picked up'

// the environment, checked once at the start
export const env = z.object({
  STORE_URL: z.url({ protocol: /^https?$/ }),
  PORT: z.coerce.number().int().min(1).default(3000)
}).parse(process.env);
// STORE_URL=localhost, PORT=''  ->  Invalid URL, at STORE_URL
//                                   Too small: expected number to be >=1, at PORT

// text outside, Date inside, and back again
const When = z.codec(z.iso.datetime(), z.date(), {
  decode: text => new Date(text),
  encode: date => date.toISOString()
});
When.decode('2026-12-24T09:30:00Z');       // a Date
z.encode(When, new Date(0));               // '1970-01-01T00:00:00.000Z'
z.encode(Bag, bag);                        // error: Encountered unidirectional transform during encode`,
        notes: [
          'With the discriminated union, the message names the right state. A plain `z.union` tries all shapes and reports all their mistakes.',
          'The empty `PORT` became 0 through coercion, and only `min(1)` stopped it. Without this limit, the mistake would have passed.'
        ] }
    ],
    demos: [
      {
        title: 'At the counter',
        intro: 'Change the data that the scale sends. On the left the program believes, on the right it checks.',
        markup: `<div class="demo-controls"><label>grams <select class="bz-g"><option value="1200">1200</option><option value="text">"1200", as text</option><option value="null">null</option><option value="-3">-3</option></select></label><label>shelf <select class="bz-s"><option>S-014</option><option>B-40217</option></select></label><label>size <select class="bz-z"><option>M</option><option>XL</option></select></label></div>
          <div class="demo-stage bz-two"><div><p><strong>as Bag</strong></p><p>Weight with tray: <span class="bz-sum"></span></p><p>Price: <strong class="bz-price"></strong></p></div><div><p><strong>Bag.safeParse</strong></p><ul class="bz-err"></ul><p>Price: <strong class="bz-safe"></strong></p></div></div><p class="demo-readout bz-read" aria-live="polite"></p>`,
        css: '.bz-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}.bz-err{font-size:.9rem;padding-left:1.2em;min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), raw = { 1200: 1200, text: '1200', null: null, '-3': -3 };
          const price = g => g <= 2000 ? '£2.99' : '£5.49', kind = v => v === null ? 'null' : typeof v;
          function run() {
            const g = raw[$('.bz-g').value], s = $('.bz-s').value, z = $('.bz-z').value, sum = g + 500, errs = [];
            if (!/^S-\d{3}$/.test(s)) errs.push('A shelf number looks like S-014, at shelf');
            if (typeof g !== 'number') errs.push(`expected number, received ${kind(g)}, at grams`); else if (g <= 0) errs.push('Too small: expected number to be >0, at grams');
            if (!['S', 'M', 'L'].includes(z)) errs.push('expected one of "S"|"M"|"L", at size');
            G.put($('.bz-sum'), typeof sum === 'string' ? `"${sum}"` : `${sum} g`); G.put($('.bz-price'), price(sum));
            G.put($('.bz-err'), (errs.length ? errs : ['no mistakes']).map(e => G.el('li', {}, e))); G.put($('.bz-safe'), errs.length ? 'none, the bag stays at the counter' : price(sum));
            const same = !errs.length;
            G.put($('.bz-read'), same ? 'Good data: both ways give the same result. That is why the mistake stays hidden for so long.' : typeof g === 'string' ? 'The left side charges too much, and no error appears anywhere.' : typeof g !== 'number' || g <= 0 ? 'The left side calculates a price for a weight that does not exist.' : 'The left side has a price, and the bag goes to a shelf or box that does not exist.');
          }
          for (const s of ['.bz-g', '.bz-s', '.bz-z']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Begin with the weight as text and compare the two prices. Then make three mistakes at once: the check on the right names all of them.'
      },
      {
        title: 'Text from a form',
        intro: 'Type what somebody could type into a field, and see what four ways of reading it make of it.',
        markup: `<div class="demo-controls"><label>Text in the field <input class="cf-in" value="false"></label><button type="button" class="cf-empty">empty</button><button type="button" class="cf-num">" 1200 "</button><button type="button" class="cf-false">false</button></div>
          <div class="demo-stage"><p>z.coerce.number(): <strong class="cf-a"></strong></p><p>trimmed, at least one character, then a number: <strong class="cf-b"></strong></p><p>z.coerce.boolean(): <strong class="cf-c"></strong></p><p>z.stringbool(): <strong class="cf-d"></strong></p></div><p class="demo-readout cf-read" aria-live="polite"></p>`,
        css: '.cf-in{min-width:9em}',
        js(root, G) {
          const $ = s => root.querySelector(s), yes = ['true', '1', 'yes', 'on', 'y', 'enabled'], no = ['false', '0', 'no', 'off', 'n', 'disabled'];
          const num = t => Number.isFinite(Number(t)) ? String(Number(t)) : 'error';
          function run() {
            const t = $('.cf-in').value, low = t.toLowerCase(), a = num(t), b = t.trim() ? num(t.trim()) : 'error: the field is empty', c = String(Boolean(t)), d = yes.includes(low) ? 'true' : no.includes(low) ? 'false' : 'error';
            for (const [k, v] of [['a', a], ['b', b], ['c', c], ['d', d]]) G.put($('.cf-' + k), v);
            G.put($('.cf-read'), !t.trim() ? 'Nothing was typed, and the first way says 0. A bag without weight is now in the system.' : c === 'true' && d === 'false' ? 'The person said no, and the third way says true.' : a !== 'error' ? 'A number, and all is well with it.' : 'Neither a number nor a clear yes or no. The careful ways say so.');
          }
          $('.cf-in').addEventListener('input', run);
          for (const [s, v] of [['.cf-empty', ''], ['.cf-num', ' 1200 '], ['.cf-false', 'false']]) $(s).addEventListener('click', () => { $('.cf-in').value = v; run(); });
          run();
        },
        read: 'Press "empty" and "false" and compare the first way with the second, and the third with the fourth.'
      }
    ],
    mistakes: [
      { wrong: '`(await res.json()) as Bag`, so I have a bag.', right: 'You have a claim. Take the data as `unknown` and check it with the schema.' },
      { wrong: 'I keep the interface next to the schema.', right: 'Then there are two truths. Use `z.infer`.' },
      { wrong: '`z.coerce.number()` for a field of a form.', right: 'An empty field becomes 0. Ask for at least one character first.' },
      { wrong: '`parse` in the form, the error will be caught somewhere.', right: 'Wrong input is normal. Use `safeParse` and show the messages at the fields.' },
      { wrong: 'I write `as BagId` where I need it.', right: 'Then the label proves nothing. Only the function that checks may give it.' },
      { wrong: 'I check the bag in every function, to be safe.', right: 'Check at the border. Inside, the type is the proof.' },
      { wrong: 'The brand protects me from bad data.', right: 'It exists only for the compiler. Against bad data, only a check at runtime helps.' }
    ],
    say: [
      'TypeScript removes the types before the program runs. So an assertion behind res dot json is only a claim. If the server sends a weight as text, nobody notices, and the mistake shows up somewhere else. I take data from outside as unknown and check it where it enters.',
      'With Zod, I write one schema. It checks the data when the program runs, and with z infer I get the type from it, so the two cannot differ. For answers of a server I use parse and report the mistake. For forms I use safeParse and show the messages at the fields.',
      'A brand solves another problem. A bag number and a shelf number are both strings, and TypeScript lets me mix them up. With a brand, they are two types. Only the check can give the label, so a function that takes a BagId knows that it was checked. In the running program, nothing of it is left.',
      'I check at the border: server, forms, address, storage, environment. Not inside. In the browser I look at the size: with a small test, zod mini needed 5 kilobytes, and one kind of import brought 92. And I describe only the fields that I use, so that a new field on the server breaks nothing.'
    ],
    follow: [
      ['Why not a guard that I write myself?', 'For two fields, that is fine, and it is the smallest solution. But a guard is a promise again: if I forget a field in it, the compiler does not notice. With a schema, the type comes from the check. So from about five fields on, or with nested data, I use the library.'],
      ['Do you check answers of your own server?', 'If the client and the server come from one repository and are released together, I check less, because the types are shared. But an open tab can be older than the server. For important data, such as prices, I check anyway, and I report instead of stopping.'],
      ['Is there an alternative to Zod?', 'Yes, for example Valibot, which is very small, or ArkType. Many tools accept all of them through a common interface called Standard Schema. For a new project I look at the size and at what the team knows. The idea is the same everywhere.'],
      ['How do you brand something like an amount of money?', 'I store pence as whole numbers, and the brand says which unit it is. Adding gives a plain number, so I write a function `add(a, b)` that takes two `Pence` and returns `Pence`. If there are several currencies, an object with amount and currency is better than a brand.'],
      ['What do you do with a list in which one item is broken?', 'I check each item for itself, show the good ones and report the bad one. For a list of search results that is right. For an invoice it is not: there, a missing line is worse than an error page. So it depends on what a gap would mean.']
    ],
    quiz: [
      ['What does `as Bag` do when the program runs?', 'Nothing. It is removed together with the types.'],
      ['The schema has no field `secret`, but the data has. What does `z.object` do?', 'It removes the field from the result. `z.strictObject` would report an error.'],
      ['What does `z.coerce.number()` make of an empty text?', '0. Ask for at least one character first.'],
      ['What is the difference between `z.input` and `z.infer`?', 'The type before and after the transforms, for example text and `Date`.'],
      ['What is left of a `BagId` in the running program?', 'A plain text. The label exists only for the compiler.'],
      ['`grams(1200) + grams(500)`: which type?', '`number`. The result has not been checked, so it has no label.'],
      ['Where should an error in the environment variables appear?', 'At the start. The program should not run with them at all.']
    ],
    takeaways: [
      'Types are gone when the data arrives.',
      'Outside data is `unknown` until it is checked.',
      'One schema gives the check and the type.',
      '`parse` for broken agreements, `safeParse` for people.',
      'Coercion turns an empty field into 0 and "false" into true.',
      'A brand separates things with the same shape, and only a check gives it.',
      'Check at the border, once, and trust inside.',
      'In the browser, look at the import: 5, 26 or 92 KB.'
    ],
    related: ['unknown', 'ts-types-from-values', 'ts-typing-react', 'frontend-api-client', 'server-actions-route-handlers'],
    staff: [
      'Describe only the fields that you use, and leave room for new values.',
      'Give both sides one source for the agreement.',
      'Report the field and the kind of mistake, never the value.',
      'Introduce a check first as a report, then as a stop.'
    ],
    sources: [
      ['Zod: Basic usage', 'https://zod.dev/basics'],
      ['Zod: Defining schemas', 'https://zod.dev/api'],
      ['Zod: Formatting errors', 'https://zod.dev/error-formatting'],
      ['Zod Mini', 'https://zod.dev/packages/mini'],
      ['Zod: Codecs', 'https://zod.dev/codecs'],
      ['TypeScript Handbook: Type Compatibility', 'https://www.typescriptlang.org/docs/handbook/type-compatibility.html'],
      ['Standard Schema', 'https://standardschema.dev/']
    ],
    portal: {
      good: [
        'Types vanish before the data arrives: `(await res.json()) as T` checks nothing. Take it as `unknown`, run a schema at the border, and get the type with `z.infer`. `parse` for servers, `safeParse` for forms.',
        'A brand (`string & { [brand]: \'BagId\' }`) stops mixing two ids of the same shape; only the checking function may create it, and it does not exist at runtime. Trap: `z.coerce.number()` turns an empty field into 0.'
      ],
      code: { lang: 'ts', tags: ['zod', 'typescript', 'branded types', 'validation'], src: "const BagId = z.string().regex(/^B-\\d{5}$/).brand<'BagId'>();\nconst Bag = z.object({ id: BagId, grams: z.number().int().positive() });\ntype Bag = z.infer<typeof Bag>;\n\nconst data: unknown = await res.json();\nconst result = Bag.safeParse(data);\nif (!result.success) report(z.prettifyError(result.error));" }
    }
  });
})();
