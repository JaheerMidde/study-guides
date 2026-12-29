(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ai-assisted-coding-round', {
    schema: 3,
    id: 'ai-assisted-coding-round',
    track: 'extras',
    order: 41,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'The coding round with an AI assistant',
    concepts: ['interview rounds', 'ai', 'code review', 'communication'],
    build: { time: '60 min', needs: ['Clarify the task and divide it before the first prompt', 'Give the assistant small, clearly described parts', 'Read, test and correct everything it writes', 'Explain every line and every decision'], hints: ['Write down inputs, states and edge cases first. They become your prompts and your tests.', 'Ask for one function at a time, with its signature, rules and examples.', 'Before you accept code, say what you expect, run it, and try an empty and a wrong input.'] },
    goal: 'After this guide you know what is tested when AI is allowed, how to work with the assistant without losing control, and which mistakes in generated code you must find.',
    ask: ['Is AI **allowed** in this round, and which one?', 'Which parts do you **hand over**, and which not?', 'How do you **check** generated code quickly?', 'How do you show that the **decisions** are yours?'],
    plain: 'Some companies now let you use an AI assistant in the interview, or even expect it. The tasks are larger and less clear in return. What do they want to see, if the machine writes the code?',
    start: {
      know: 'You know the machine coding round and the usual mistakes in React.',
      need: 'Ask the recruiter for the rules in writing. They differ a lot: some companies expect AI, many forbid it unless they say otherwise, and a few change it from round to round. Using it secretly is a reason for rejection.'
    },
    words: [
      ['Prompt', 'The text with which you give the assistant a task.'], ['Context', 'What the assistant knows about your code: the files and texts that you have given it.'], ['Acceptance criteria', 'A list of checks that decide whether something is finished.'], ['Hallucination', 'Something the model invents, such as a function that does not exist, and presents as a fact.'], ['Diff', 'The view of what a change adds and removes.'], ['Verification', 'Checking by running and testing that code does what it should.'],
      ['Edge case', 'An unusual input at which code often breaks, for example an empty list.'],
      ['Debugging', 'Finding out step by step why something does not work.']
    ],
    big: [
      { figure: 'who' },
      { table: { title: 'What interviewers look for', head: ['Ability', 'How you show it'], rows: [['Divide an unclear task', 'questions and a plan before the first prompt'], ['Use AI on purpose', 'you say why this part and not that one'], ['Check results', 'you run it, test edge cases and find a mistake'], ['Quality', 'names, structure and accessibility are right at the end'], ['Communication', 'you can explain every line']] } },
      'These points come from what companies such as Canva have published, and from reports about rounds at Meta and Google. Nobody publishes an exact scoring sheet, so treat the table as a guide and not as a rule.'
    ],
    lesson: [
      {
        title: 'Before the first prompt',
        body: [
        'The tasks are built so that one prompt does not solve them. "Build a booking tool for meeting rooms" leaves out nearly everything.',
        { word: ['Acceptance criteria', 'Write them as short sentences: "Two bookings must not overlap." "9 to 10 and 10 to 11 is allowed."'] },
        { ordered: ['Ask three questions: who uses it, what is the most important case, what may be left out?', 'Write the data on a piece of paper: which objects, which states?', 'Divide it: overlap check, list, form, saving.', 'Say in which order you build, and what you hand over.'] },
        { think: { q: 'Why is this part so important, although no code is written?', a: 'It is the part that the assistant cannot do for you. If you give it an unclear task, it silently makes decisions. You find them only later, perhaps when the interviewer asks "Why can you book in the past?".' } }
        ]
      },
      {
        title: 'One task from the beginning to the end',
        body: [
          'Let us go through a real task: "Build a booking tool for meeting rooms. You have 60 minutes and may use AI." What do you say and do in the first ten minutes?',
          { lines: { title: 'Your side of the conversation', lang: 'text', rows: [
            ['"Before I start: is it for one room or several? Can people edit bookings, or only add and delete?"', 'Two questions that change the data. Not ten questions about colours.'],
            ['"Then I will do this: list the bookings of a day, add one, refuse it if it overlaps. Editing only if there is time."', 'The scope, said aloud. Now the interviewer can correct you.'],
            ['"A booking has a room, a start and an end. I store times as minutes since midnight, so comparing is easy."', "The most important decision. It is yours, not the assistant's."],
            ['"The overlap check is the heart. I will write it myself, with test cases. The form I will let the assistant build."', 'Says who does what, and why.'],
            ['"First the check, then the list, then the form. After each step I run it."', 'The order. The risky thing first.']
          ] } },
          'Then comes the first prompt, and not earlier. You notice how small it is now, because you have already made all the decisions.',
          { play: { id: 'overlap', title: 'Try it: the heart, by hand', task: 'Two bookings: 9:00 to 10:00 and 10:00 to 11:00. Why must this be allowed?', js: "const overlaps = (a, b) => a.room === b.room && a.start < b.end && b.start < a.end;\nconst t = (h, m = 0) => h * 60 + m;\nconst taken = { room: 'A', start: t(9), end: t(10) };\nconst cases = [\n  ['directly afterwards', { room: 'A', start: t(10), end: t(11) }, false],\n  ['one minute too early', { room: 'A', start: t(9, 59), end: t(11) }, true],\n  ['completely inside', { room: 'A', start: t(9, 15), end: t(9, 45) }, true],\n  ['surrounds it', { room: 'A', start: t(8), end: t(12) }, true],\n  ['another room', { room: 'B', start: t(9), end: t(10) }, false],\n];\nfor (const [name, booking, want] of cases) console.log(overlaps(taken, booking) === want ? 'ok   ' : 'WRONG', name);" } },
          { word: ['Edge case', 'An input at the border of what is allowed: directly afterwards, one minute too early, surrounding. Mistakes nearly always sit there, in generated code too.'] },
          'With this table in your hand you can judge any code that the assistant writes. You no longer have to trust it.',
          { think: { q: 'The interviewer does not react to your plan. Do you go on?', a: 'Ask once: "Does this fit what you expect, or is another part more important to you?" Then go on. Silence is often just writing.' } }
        ]
      },
      {
        title: 'Small tasks for the assistant',
        body: [
        { word: ['Prompt', 'A good one contains the signature, the rules, one or two examples, and what must not be used.'] },
        { word: ['Context', 'Give the types and the function that will call it. Without them, the assistant invents names that do not fit.'] },
        { lines: { title: 'A prompt that leaves little open', lang: 'text', rows: [
          ['Write a pure function in JavaScript:', 'What kind of thing.'],
          ['overlaps(a, b), both { start, end } in minutes.', 'The signature and the unit.'],
          ['The end is exclusive: 9-10 and 10-11 do not overlap.', 'The rule that would otherwise be guessed.'],
          ['No libraries. Then five test cases as a table.', 'The limits, and something for checking.']
        ] } },
        { think: { q: 'Which parts do you better write yourself?', a: 'The heart: the state and the rules that you have to explain. Typing them yourself shows your thinking and is often as quick as a prompt. Hand over what is clear and laborious: test data, a table of cases, CSS for a grid, a formatting function.' } }
        ]
      },
      {
        title: 'Read before you accept',
        body: [
        { word: ['Diff', 'Look at every changed line. If the assistant has changed something that you did not ask for, take it back.'] },
        { word: ['Hallucination', 'It is most dangerous where it sounds plausible: an option that does not exist, an old version of a library.'] },
        { play: { id: 'review', title: 'Try it: review generated code', task: 'This is a typical answer. It looks fine. Find the two cases in which it is wrong, and repair it.', js: '// "Returns true if the two bookings overlap"\nfunction overlaps(a, b) {\n  return (a.start >= b.start && a.start <= b.end) || (a.end >= b.start && a.end <= b.end);\n}\nconst nine = { start: 540, end: 600 }, ten = { start: 600, end: 660 };\nconst long = { start: 480, end: 720 };\nconsole.log(\'9-10 and 10-11:\', overlaps(nine, ten), \'expected false\');\nconsole.log(\'8-12 and 9-10:\', overlaps(long, nine), \'expected true\');', solution: '// Two intervals overlap if each one starts before the other one ends.\nfunction overlaps(a, b) {\n  return a.start < b.end && b.start < a.end;\n}\nconst nine = { start: 540, end: 600 }, ten = { start: 600, end: 660 };\nconst long = { start: 480, end: 720 };\nconsole.log(\'9-10 and 10-11:\', overlaps(nine, ten), \'expected false\');\nconsole.log(\'8-12 and 9-10:\', overlaps(long, nine), \'expected true\');' } },
        { think: { q: 'How could you find both mistakes without running the code?', a: 'By going through the possible positions of two intervals: before, touching, partly over each other, one inside the other. Four sketches take one minute. The generated code forgot "one contains the other", which is a classic. Anyone who knows the cases needs no luck.' } }
        ]
      },
      {
        title: 'Check it by running it',
        body: [
        { word: ['Verification', 'Say what you expect **before** you press Run. Otherwise everybody believes whatever appears.'] },
        { play: { id: 'verify', title: 'Try it: a table of cases', task: 'Add two cases that a tester would think of: the same booking twice, and a booking of zero length.', js: 'const overlaps = (a, b) => a[0] < b[1] && b[0] < a[1];\nconst cases = [\n  [\'before\',   [540, 600], [660, 720], false],\n  [\'touching\', [540, 600], [600, 660], false],\n  [\'partly\',   [540, 630], [600, 660], true],\n  [\'inside\',   [480, 720], [540, 600], true]\n];\nfor (const [name, a, b, want] of cases) {\n  const got = overlaps(a, b), back = overlaps(b, a);\n  console.log(name.padEnd(9), got === want && back === want ? \'ok\' : \'WRONG\');\n}' } },
        { stepper: 'loop' },
        { think: { q: 'The assistant wrote both the function and its tests. Is that enough?', a: 'No. If it has misunderstood the rule, both contain the same misunderstanding, and everything is green. The expected values must come from you or from the acceptance criteria. Letting it write the frame of the test is fine.' } }
        ]
      },
      {
        title: 'When the generated code does not work',
        body: [
          'It happens in every round: you run it, and the page stays empty. Many people now write "It does not work, repair it" to the assistant. It guesses, changes ten lines, and three rounds later nobody understands the code any more. Do this instead:',
          { ordered: ['**Read the error message aloud**, the first line and the place in your own code.', '**Say your guess** before you look: "I think `bookings` is still empty when it is drawn."', '**Check exactly this**, with one `console.log` or a breakpoint.', '**Only now** decide: repair it yourself in one line, or give the assistant a precise order.'] },
          { word: ['Debugging', 'Halve the problem at each step. Is the data there? Yes: then the mistake is in the drawing. No: then in the loading. After three questions you usually stand in front of the right line.'] },
          { table: { title: 'Two prompts for the same mistake', head: ['Prompt', 'What happens'], rows: [
            ['"The list is empty, fix it."', 'the assistant guesses and rebuilds half of the file'],
            ['"`load()` returns a promise, but line 12 uses it like an array. Change only line 12 so that it waits."', 'one line changes, and you know why']
          ] } },
          { play: { id: 'halve', title: 'Try it: find it in three questions', task: 'Repair the mistake in one place. Then say which question found it.', js: "const api = { list: async () => ({ items: [{ start: 540, end: 600 }] }) };\nasync function show() {\n  const data = await api.list();\n  console.log('1. did data arrive?     ', data !== undefined);\n  console.log('2. does it have entries?', data.length > 0, '<- here! It is', JSON.stringify(data).slice(0, 40));\n  const rows = Array.isArray(data) ? data : [];\n  console.log('3. what is drawn?       ', rows.length, 'rows');\n}\nshow();" } },
          'The interviewer watches this part most closely. Finding a mistake calmly shows more than ten features. And if the assistant has gone wrong twice, take over: "I will write this part myself now." Nobody will think less of you.',
          'Commit whenever something works. Then you can throw away a bad change with one command, instead of talking the assistant into undoing it.',
          { think: { q: 'The assistant suggests replacing the library because of the error. What do you do?', a: 'First understand the error. Replacing something is hardly ever the answer to an unknown cause, and it costs the time you need for the rest.' } }
        ]
      },
      {
        title: 'What generated frontend code often gets wrong',
        body: [
        { table: { title: 'Your checklist', head: ['Look for', 'Typical sign'], rows: [['Effects that are not needed', '`useEffect` that calculates a state from another one'], ['Missing cleanup', 'timer, listener or request without a `return`'], ['Races', '`await` and then `setState` without checking whether it is still current'], ['Accessibility', '`div` with `onClick`, field without a label'], ['Empty, loading, error', 'only the good case is there'], ['Old patterns', '`forwardRef`, `defaultProps`, old names of a library'], ['Too much', 'a new package for ten lines, five files for one button'], ['Security', '`dangerouslySetInnerHTML`, a key in the code']] } },
        { think: { q: 'You see a `useEffect` that filters a list and stores the result in a second state. What do you say?', a: '"This can be calculated while rendering. The effect causes a second render and a moment with an old list." Then change it yourself. A correction with a reason is worth more in this round than code that was right from the start.' } }
        ]
      },
      {
        title: 'Talk while it works',
        body: [
        'While the assistant is writing, there is silence. Use it: say what you expect, or prepare the next part.',
        { lines: { title: 'Sentences that show control', lang: 'text', rows: [
          ['"I let it write the test table, because the rules are clear."', 'Why this part.'],
          ['"I would do this part myself, it is the core."', 'Why not that part.'],
          ['"I do not take this suggestion, because …"', 'You decide.'],
          ['"I do not know this function. I look it up first."', 'You do not trust blindly.']
        ] } },
        { think: { q: 'The interviewer points at a line and asks what it does. You are not sure. What now?', a: 'Do not guess. "I took this over and have not checked it. Let me look." Then read it, and simplify it if you still would not write it yourself. From now on, accept only what you can explain. One such moment is not bad, a second one is.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Three kinds of rounds', body: [
        '**Chat beside the editor:** the assistant answers, but cannot change files. **Assistant in your own editor:** you work as usual and share the screen. **Reading code:** you get a program with mistakes, and AI may help to explain it. Ask beforehand which one it is, and practise in exactly this form.'
      ] },
      { title: 'If AI is not allowed', body: [
        'Then switch off everything that completes code, also in your editor. Practise for some days without it. Many people notice only in the interview that they no longer write a `reduce` from memory.'
      ] },
      { title: 'Private code', body: [
        'Do not give an assistant code from your present employer, neither when practising nor in a round. It is not your property. Use an open project or your own one.'
      ] },
      { title: 'Large changes', body: [
        'An agent that changes ten files at once is hard to check in 60 minutes. Commit after each step that works. Then a bad change costs you one command: `git restore .`. Say this too: a short way back is a sign of experience.'
      ] }
    ],
    walk: [
      'Sixty minutes, divided up. The numbers are a suggestion:',
      { table: { title: 'A plan for the round', head: ['Minutes', 'You', 'The assistant'], rows: [['0 to 10', 'questions, data, acceptance criteria, plan', 'nothing'], ['10 to 25', 'state and core rules, by hand', 'test data, table of cases'], ['25 to 45', 'read, correct, connect', 'form, list, styles, one part each'], ['45 to 55', 'edge cases, keyboard, errors', 'look for missing cases'], ['55 to 60', 'show it, name limits and next steps', 'nothing']] } },
      { code: { label: 'booking.js: the core, written by hand', lang: 'js', src: '// Rules: whole minutes, end exclusive, same room only, start before end.\nexport function addBooking(bookings, next) {\n  if (!(next.start < next.end)) return { error: \'The end must be after the start.\' };\n  const clash = bookings.find(b =>\n    b.room === next.room && b.start < next.end && next.start < b.end);\n  if (clash) return { error: \'The room is taken from \' + clash.start + \' to \' + clash.end + \'.\' };\n  return { bookings: [...bookings, next].sort((a, b) => a.start - b.start) };\n}', notes: ['**The rules stand as a comment above it.** They are the acceptance criteria.', '**The function returns an error** and does not throw, because a clash is a normal case that the form shows.', '**With this core**, you can safely hand over the form: whatever it looks like, the rules are right.'] } }
    ],
    mistakes: [
      { wrong: 'Pasting the whole task as the first prompt.', right: 'Clarify and divide first.' },
      { wrong: 'Accepting code that you cannot explain.', right: 'Read it, simplify it, or throw it away.' },
      { wrong: 'Letting the assistant invent both code and expected results.', right: 'The expected values come from you.' },
      { wrong: 'Not using it at all, although it is expected.', right: 'Hand over clear routine parts, and say why.' },
      { wrong: 'Using it secretly where it is not allowed.', right: 'Ask for the rules, and keep to them.' },
      { wrong: 'Writing "it does not work, fix it" to the assistant.', right: 'Find the place yourself first. Then give a precise order for one line.' }
    ],
    say: [
      'Before I use the assistant, I clarify the requirements and write down the data model and acceptance criteria. Those decisions are mine.',
      'I write the core state and rules by hand and delegate well-defined pieces: test tables, boilerplate, styling. Each request has a signature, the rules and an example.',
      'I review every diff and state what I expect before I run it. I look especially for unnecessary effects, missing cleanups, race conditions and accessibility.',
      'If I cannot explain a line, it does not stay in.'
    ],
    follow: [
      ['How do you use AI in your daily work?', 'Give one honest, concrete example: what you hand over, how you check it, and one case in which it was wrong and you noticed it. General praise says nothing.'],
      ['How do you make sure that a team does not lose quality?', 'The person who opens the pull request is responsible for every line, anyone who wrote it. Small pull requests, tests with values from the requirements, and lint rules help more than any ban.'],
      ['When is the assistant slower than you?', 'When the task is unclear, when it needs much knowledge of the project, or when it is ten lines long. Describing it then takes longer than writing it.'],
      ['What if the assistant is not available in the round?', 'I go on as before. My plan and the core do not depend on it. That is also why I write them first.'],
      ['The generated code does not work. How do you go on?', 'I read the message, say my guess, and check it with one log. When I know the place, I repair it or give a precise order. After two failed attempts I write it myself.'],
      ['Which part would you not hand over?', 'The core rule, here the overlap check, and the shape of the data. Everything else depends on them, and I have to be able to explain them.']
    ],
    quiz: [
      ['What do you ask the recruiter first?', 'Whether AI is allowed, which tool, and in which round.'],
      ['Where do the expected values of a test come from?', 'From you, that is from the requirements.'],
      ['Which part should you write by hand?', 'State and core rules.'],
      ['When do two intervals overlap?', 'If each one starts before the other one ends.'],
      ['What do you do with code that you cannot explain?', 'Read and simplify it, or leave it out.'],
      ['Which two comparisons does an overlap check need?', '`a.start < b.end` and `b.start < a.end`, with the end not included.']
    ],
    takeaways: [
      'Rules first: is it allowed?',
      'Plan before prompt.',
      'Small parts, clear signature.',
      'Expect, run, read.',
      'You are responsible for every line.'
    ],
    figures: [
      { id: 'who', viewBox: '0 0 360 200', title: 'Who does what?', desc: 'You: questions, data, decisions, checking. Assistant: test tables, repetitive code, styles, explanations.', caption: 'The left side is evaluated. The right side only saves you time for it.',
        svg: `${T(90, 18, 'you', 'd-bold d-mid')}${T(270, 18, 'the assistant', 'd-bold d-mid')}${['questions and limits', 'data and rules', 'accept or reject', 'explain'].map((s, i) => B(4, 28 + i * 42, 172, 34, 'f-green', s)).join('')}${['tables of cases', 'repeated parts', 'styles', 'look for gaps'].map((s, i) => B(184, 28 + i * 42, 172, 34, 'f-blue', s)).join('')}` }
    ],
    steppers: [
      { id: 'loop', viewBox: '0 0 360 120', title: 'One round of the loop', desc: 'Describe, receive, read, run, keep or reject.',
        svg: frames([['describe', 'You describe one small part, with its rules and an example.'], ['read', 'You read the diff and compare it with your rules.'], ['expect', 'You say what should come out for normal, empty and wrong input.'], ['run', 'You run it. Does the result differ from what you said? Then find out why.'], ['commit', 'It is right: commit, so that you can always come back here. Then the next part.']].map(([s, t], n) => [t, `${['describe', 'read', 'expect', 'run', 'commit'].map((x, i) => B(4 + i * 71, 36, 66, 46, i === n ? 'f-yellow' : i < n ? 'f-green' : 'f-grey', x)).join('')}`])) }
    ],
    demos: [],
    prereqs: [['debugging-unknown-code-round', 'searching for a mistake with a method'], ['contact-form', 'the plan of a coding round'], ['useeffect-deps-cleanup', 'what a good effect looks like']],
    related: ['debugging-unknown-code-round', 'take-home-project', 'ai-feature-basics-frontend', 'rtl-jest-vitest-behaviour', 'component-api-design'],
    staff: ['Speak about responsibility, review and risk, not about tools.', 'Show how you would set limits for a team: which data, which code, which checks.', 'Have an opinion on where AI does not save time.'],
    sources: [
      ['Canva Engineering: Yes, you can use AI in our interviews', 'https://canva.dev/blog/engineering/yes-you-can-use-ai-in-our-interviews'],
      ['GreatFrontEnd: AI-assisted coding interviews for frontend developers', 'https://www.greatfrontend.com/blog/ai-assisted-coding-interviews-for-frontend-developers'],
      ['React: You might not need an effect', 'https://react.dev/learn/you-might-not-need-an-effect']
    ],
    portal: { good: ['Clarify, model the data and write acceptance criteria before the first prompt. Write the core by hand, delegate small well-defined parts, and state the expected result before running anything.', 'Review every diff for needless effects, missing cleanup, races, accessibility and invented APIs. Keep only what you can explain. Ask beforehand whether AI is allowed.'], code: { lang: 'js', tags: ['ai', 'interview', 'review'], src: '// generated, looks fine, wrong for "one contains the other"\nconst bad = (a, b) => (a.start >= b.start && a.start <= b.end) || (a.end >= b.start && a.end <= b.end);\n// corrected after four sketches: before, touching, partly, inside\nconst overlaps = (a, b) => a.start < b.end && b.start < a.end;' } }
  });
})();
