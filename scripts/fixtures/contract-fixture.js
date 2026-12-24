// Renderer fixture for schema 2. Not a real guide and not in the app: it exists to
// prove that every element of the style contract (plan section 3.2) renders, with
// the counts the contract asks for. Render and check it with:
//   node scripts/prerender.js --fixture scripts/fixtures/contract-fixture.js
//   node scripts/depth.js --fixture scripts/fixtures/contract-fixture.js --html scripts/fixtures/out
// The text is deliberately short and mechanical; prose length is checked on real guides.
(() => {
  const n = k => Array.from({ length: k }, (_, i) => i + 1);
  const box = (x, label, cls) => `<rect class="${cls}" x="${x}" y="30" width="120" height="50" rx="8"/><text class="d-text d-mid" x="${x + 60}" y="60">${label}</text>`;
  const figure = i => ({
    id: `f${i}`, viewBox: '0 0 420 110',
    title: `Fixture diagram ${i}`,
    desc: `Fixture diagram ${i}. A blue box on the left labelled input has a green arrow to a green box on the right labelled output.`,
    caption: `Fixture diagram ${i}: **input becomes output**.`,
    svg: `${box(20, 'input', 'f-blue')}<path class="d-arrow-good" d="M145 55 H270"/>${box(280, 'output', 'f-green')}`
  });
  registerGuide('contract-fixture', {
    schema: 2,
    id: 'contract-fixture', track: 'react', order: 999, level: 'Medium',
    title: 'Fixture: every element of the style contract',
    concepts: ['react'],
    goal: 'This page is a renderer fixture. By the end you will know the section order, the element classes and the counts a schema 2 guide renders.',
    question: ['A portal question, verbatim, with its parts:', { list: ['first bullet of the question', 'second bullet of the question'] }],
    ask: ['Part one of the question.', 'Part two of the question.'],
    plain: 'Show every element once, with the right counts.',
    expects: n(5).map(i => `That you **check element ${i}** renders.`),
    words: n(14).map(i => [`Term ${i}`, `Definition ${i}, one plain sentence with \`code ${i}\`.`]),
    prereqs: [['props-vs-state', 'the first React idea'], ['usestate-vs-useref', 'state versus refs'], ['what-causes-rerender', 'when components run again']],
    analogy: { title: 'a fixture', paras: ['Paragraph one sets up the everyday scene.', 'Paragraph two maps the mechanism onto it and says what the fix is.'] },
    figures: n(5).map(figure),
    steppers: [{
      id: 's1', viewBox: '0 0 420 110', title: 'Fixture stepper',
      desc: 'Three frames. A box moves from left to centre to right, and a label appears from frame 2 onwards.',
      svg: `<text class="d-dim d-small" x="10" y="20" data-steps="2-">shown from step 2</text>
        <g class="step-frame" data-caption="Step 1: the box starts on the left.">${box(20, 'one', 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 2: the box moves to the centre.">${box(150, 'two', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 3: the box ends on the right.">${box(280, 'three', 'f-green')}</g>`
    }],
    bigPicture: ['A paragraph before the first two figures.', { figure: 'f1' }, { figure: 'f2' }],
    steps: n(7).map(i => ({
      title: `claim number ${i}`,
      body: [
        `Step ${i}, paragraph one.`, `Step ${i}, paragraph two.`,
        ...(i === 1 ? [{ table: { title: 'A comparison table', head: ['Case', 'Server', 'Browser'], rows: [['A', 'one', 'one'], ['B', 'one', 'two']] } }] : []),
        ...(i === 2 ? [{ code: { label: 'step.js: a labelled code block in a step', lang: 'js', src: 'const a = 1;', notes: ['The note under the step code.'] } }] : []),
        ...(i === 3 ? [{ callout: { kind: 'warn', paras: ['The one rule, stated once.'] } }, { figure: 'f3' }] : []),
        ...(i === 4 ? [{ stepper: 's1' }, { figure: 'f4' }] : []),
        ...(i === 5 ? [{ callout: { kind: 'version', paras: ['This depends on the library version (verify on your version).'] } }] : [])
      ]
    })),
    stepsAfter: [{ h3: 'Triage order' }, { ordered: ['First check.', 'Second check.', 'Third check.'] }, { figure: 'f5' }],
    staffIntro: 'The staff answer has three parts: alpha, beta and gamma.',
    staffPoints: ['alpha', 'beta', 'gamma'].map(t => ({ title: `Point ${t}`, body: [`Prose about ${t}.`, { callout: { kind: 'staff', paras: [`A trade-off a staff engineer raises about ${t}.`] } }] })),
    walks: n(4).map(i => ({ label: `walk${i}.js: what unit ${i} does`, lang: 'js', code: `// walk${i}.js: fixture unit ${i}\nconst value${i} = ${i};`, notes: [`Unit ${i}, note one.`, `Unit ${i}, note two.`] })),
    demos: [{
      title: 'Fixture demo: a counter',
      intro: 'Press the button and watch the readout.',
      markup: '<div class="demo-controls"><button type="button" class="fx-add" aria-pressed="false">Add one</button></div><div class="demo-stage fx-stage"></div><p class="demo-readout fx-out" aria-live="polite">Count: 0</p>',
      css: '.fx-stage{min-height:2em}',
      js(root, G) {
        let count = 0;
        const out = root.querySelector('.fx-out'), stage = root.querySelector('.fx-stage');
        root.querySelector('.fx-add').addEventListener('click', () => {
          count++;
          G.put(out, `Count: ${count}`);
          stage.appendChild(G.el('span', { class: 'tag' }, String(count)));
        });
      },
      read: 'Notice the readout and the stage change together.'
    }],
    mistakes: n(7).map(i => ({ wrong: `A believable wrong claim number ${i}.`, right: `The correction for claim ${i}.` })),
    say: ['Spoken paragraph one: the root cause.', 'Spoken paragraph two: the triage order and the fix.', 'Spoken paragraph three: the guardrails.'],
    follow: n(5).map(i => [`Interviewer follow-up ${i}?`, `Answer ${i}, with the trade-off.`]),
    quiz: n(6).map(i => [`Scenario question ${i} with a concrete value of ${i * 10} ms?`, `Yes. Reason for answer ${i}.`]),
    takeaways: n(6).map(i => `Takeaway ${i} makes sense without the page.`),
    related: ['stale-closure-countdown', 'hydration-mismatch-production'],
    staff: ['alpha', 'beta', 'gamma'],
    sources: [['React docs', 'https://react.dev/']],
    portal: { good: ['fixture'], code: { lang: 'js', src: 'const fixture = true;' } }
  });
})();
