(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the header on top, then number of places left as a bar, then what happens to a raw string.
  const fr = (head, left, what, line, c = 'f-grey', k = 'd-dim') => `${B(14, 14, 692, 42, 'f-blue', [head, M])}<rect class="f-grey" x="14" y="72" width="692" height="30" rx="6"/>${left ? `<rect class="f-orange" x="14" y="72" width="${left * 20.9}" height="30" rx="6"/>` : ''}${T(left > 26 ? 26 : 26 + left * 20.9, 92, `${left} places still use strings`, 'd-bold d-small')}${B(14, 118, 210, 44, 'f-yellow', ['el.innerHTML = text', M])}${A('M224 140 H266')}${B(270, 118, 436, 44, c, [what, R])}${T(360, 190, line, k + ' d-small d-mid')}`;

  registerGuide('trusted-types-dom-sinks', {
    schema: 2,
    id: 'trusted-types-dom-sinks', track: 'security', order: 6, level: 'Hard',
    title: 'Trusted Types, DOM sinks and defending a large codebase against XSS',
    concepts: ['security', 'browser', 'architecture', 'governance'],
    verified: '2026-12-25',
    goal: 'The website of the town of Wexcombe has 340,000 lines of code, written by nine teams. In the calendar for the bins there is a line, four years old: `el.innerHTML = \'Results for \' + query`. Three people looked at it at the time. Now a mail with a link is going round, and whoever clicks on it gives a stranger access to their account. Rowena, who is responsible for security, does not ask who wrote the line. She asks: why was it **possible**? By the end of this guide you will be able to make the browser itself refuse such lines, in the whole codebase, including in code that nobody has looked at yet.',
    question: ['You have a large codebase with many teams. How do you make sure that nobody can build in an XSS gap with `innerHTML` and the like, without somebody having to check each line? And how do you get there while the site is running?'],
    ask: [
      'What is a **sink**, and how many kinds are there?',
      'What does the browser do with a **plain string** when the rule is switched on?',
      'How do you switch it on **without breaking** the site?',
      'What does it **not** protect against?'
    ],
    plain: 'There are a few places in the browser where text turns into running code. How do you make sure, in a huge project, that only checked text ever gets there, even if somebody makes a mistake?',
    expects: [
      'That you say: careful people are **not enough** with this size.',
      'That you can name the **dangerous places** and that there are only a few kinds.',
      'That you know the rule in the **CSP** and what a policy is.',
      'That you have a **way there**: report, tidy up, only then forbid.',
      'That you stop **new** places from being added in the meantime.'
    ],
    words: [
      ['XSS', 'Cross-site scripting: somebody gets their own code to run in your page.'],
      ['Sink', 'A place in the browser at which text turns into HTML or code, such as `innerHTML`.'],
      ['Source', 'Where the text comes from, for instance from the address bar.'],
      ['Trusted Types', 'A rule of the browser: sinks only accept special objects, no more strings.'],
      ['`TrustedHTML`', 'Such an object. It can only be made by a policy.'],
      ['Policy', 'A small named function that turns a string into such an object, and may clean or refuse it.'],
      ['`default` policy', 'A policy that is asked for all strings which still arrive at a sink. A crutch for moving house.'],
      ['CSP', 'Content Security Policy: the header in which this rule is switched on.'],
      ['Report-only', 'The browser reports violations but forbids nothing.'],
      ['Cleaning', 'Removing everything dangerous from HTML, for instance with DOMPurify.'],
      ['Ratchet', 'A check that lets a number only go down and never up.']
    ],
    prereqs: [['xss', 'how XSS works'], ['security-headers-csp', 'the header in which the rule is'], ['supply-chain-third-party-sri', 'foreign code in the page']],
    analogy: {
      title: 'the airport',
      paras: [
        'An airport with a hundred entrances could put up posters: "Please do not bring any knives". Most people would stick to it. That is not enough. So one closes the entrances and leaves only two, with a scanner. Now nobody has to watch every traveller in the whole building. It is enough that these two scanners work.',
        'What is special about it is the boarding gate. It does not accept anybody without a stamp from the scanner, no matter how honest they look, and no matter whether they are a pilot. Whoever has climbed in through a window does not get on the plane, because the stamp is missing. And who may operate a scanner is written on a list by the management. A private scanner that waves everybody through does not count.'
      ]
    },
    figures: [
      {
        id: 'sinks', viewBox: '0 0 720 214', title: 'Three kinds of sink',
        desc: 'Kind one: text becomes HTML: innerHTML, outerHTML, insertAdjacentHTML, document.write, srcdoc. Object: TrustedHTML. Kind two: text becomes the address of a script: script.src, new Worker. Object: TrustedScriptURL. Kind three: text becomes code: eval, new Function, setTimeout with text. Object: TrustedScript.',
        caption: 'Nearly everything that text can do in a page goes through these few doors. This is why one can guard them.',
        svg: `${[['text becomes HTML', ['innerHTML  outerHTML', 'insertAdjacentHTML', 'document.write  srcdoc'], 'TrustedHTML', 'f-orange'], ['text becomes an address', ['script.src', 'new Worker(...)', 'serviceWorker.register'], 'TrustedScriptURL', 'f-yellow'], ['text becomes code', ['eval', 'new Function', 'setTimeout with text'], 'TrustedScript', 'f-red']].map(([t, l, o, c], i) => `${B(14 + i * 235, 14, 222, 120, c, [t, 'd-bold d-small'], ...l.map(x => [x, M]))}${A(`M${125 + i * 235} 134 V160`)}${B(14 + i * 235, 164, 222, 38, 'f-green', [o, M])}`).join('')}`
      },
      {
        id: 'gate', viewBox: '0 0 720 200', title: 'With the rule and without',
        desc: 'Above: without the rule every string gets into innerHTML and may run. Below: with the rule the string is refused with a TypeError. Only the way through the policy app-html, which cleans, leads to a TrustedHTML, and this gets in.',
        caption: 'The gap does not become smaller, it becomes an **error message**. Even for a line that nobody has ever looked at.',
        svg: `${B(14, 20, 190, 48, 'f-grey', ['a string', R])}${A('M204 44 H496', '-bad')}${T(350, 34, 'without the rule', 'd-bad d-small d-mid')}${B(500, 20, 206, 48, 'f-red', ['innerHTML: it runs', R])}${B(14, 92, 190, 48, 'f-grey', ['a string', R])}${A('M204 116 H292', '-bad')}${B(296, 92, 130, 48, 'f-red', ['TypeError', M])}${A('M109 140 V170 H292')}${B(296, 150, 130, 40, 'f-blue', ['app-html', M])}${A('M426 170 H496', '-good')}${B(500, 146, 206, 48, 'f-green', ['TrustedHTML: gets in', R])}${T(200, 162, 'gets cleaned', S)}`
      },
      {
        id: 'code', viewBox: '0 0 720 186', title: 'What Security has to read',
        desc: 'Before: 340,000 lines by nine teams, any of which could contain a sink. After: one file with about 25 lines, which contains the two policies, and one header with their names.',
        caption: 'This is the real gain. Not "better at checking", but **less to check**.',
        svg: `${B(14, 20, 330, 146, 'f-red', ['before', 'd-bold d-small'], ['340,000 lines, nine teams', R], ['each line could be the one', S])}${A('M344 93 H372', '-good')}${B(376, 20, 330, 90, 'f-green', ['after', 'd-bold d-small'], ['policies.js, about 25 lines', R], ['only here do strings become HTML', S])}${B(376, 120, 330, 46, 'f-blue', ['trusted-types app-html app-script', M])}`
      },
      {
        id: 'scan', viewBox: '0 0 720 172', title: 'Searching for text or reading code',
        desc: 'In the browser part of Next.js, 200 files with 27,875 lines: searching for the words finds 239 hits. Reading the code finds 9 real places: 3 innerHTML and 6 dangerouslySetInnerHTML.',
        caption: 'Counted with the scanner from this guide, in Next.js 16.5.3. With 230 false hits, everybody switches the check off.',
        svg: `${T(14, 36, 'search for the words', R)}<rect class="f-red" x="200" y="16" width="478" height="32" rx="5"/>${T(214, 37, '239 hits: comments, types, comparisons', R)}${T(14, 92, 'read the code', R)}<rect class="f-green" x="200" y="72" width="18" height="32" rx="4"/>${T(230, 93, '9 places at which something is really written', R)}${B(200, 122, 230, 38, 'f-grey', ['3 innerHTML', M])}${B(444, 122, 234, 38, 'f-grey', ['6 dangerouslySetInnerHTML', M])}`
      },
      {
        id: 'limits', viewBox: '0 0 720 176', title: 'What the rule does not see',
        desc: 'Three things that still go through: a package that is itself malicious and already running, for which checking your suppliers helps. A policy that lets everything pass, for which review helps. HTML that the server has already delivered, for which escaping on the server helps.',
        caption: 'Trusted Types guard the way from **text in the browser** to code. There are other ways, and other guards for them.',
        svg: `${[['a malicious package, already running', 'check suppliers, see supply chain'], ['a policy: text => text', 'one file, reviewed by Security'], ['HTML already wrong from the server', 'escape there, and script-src']].map(([a, b], i) => `${B(14, 14 + i * 52, 300, 40, 'f-red', [a, i === 1 ? M : R])}${A(`M314 ${34 + i * 52} H366`)}${B(370, 14 + i * 52, 336, 40, 'f-green', [b, R])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 204', title: 'Eleven weeks at Wexcombe',
      desc: 'Seven frames with the header, the number of places and what happens to a string. 1: no header, 31 places. 2: ratchet in CI. 3: report-only. 4: policies and component. 5: down to 4 places, default policy. 6: enforce with default. 7: default away, 0 places.',
      svg: `<g class="step-frame" data-caption="Step 1: the beginning. The scanner finds 31 places at which a string becomes HTML or code. The number is smaller than everybody thought. That gives courage.">${fr('no rule yet', 31, 'goes in, whatever it contains', 'first count, then talk', 'f-red', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 2: the ratchet in CI. For each file, the number may only go down. Nobody has to tidy up yet, but nobody can add anything either.">${fr('no rule yet', 31, 'goes in. A new line like this: CI says no', 'first turn off the tap, then mop up', 'f-yellow', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: the browser reports, but forbids nothing. In the first week 12,400 reports come in. Sorted by place, these are 33: two are in a chat tool which nobody had counted.">${fr('Report-Only: require-trusted-types-for \'script\'', 33, 'goes in, and is reported', '12,400 reports are only 33 places', 'f-yellow', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: there is now one file with two policies and the component SafeHtml. The teams change their places. For most of them textContent is enough, and no HTML was ever needed.">${fr('Report-Only: ... trusted-types app-html app-script', 12, 'goes in, and is reported', 'most only ever wanted to show text', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 5: four places are left, all in an old table library. For them there is the default policy: it cleans the string and makes a note. So the rule can already be switched on.">${fr('Report-Only: ... app-html app-script default', 4, 'is cleaned, and noted', 'a crutch, with a date on which it goes', 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 6: now for real. First for 1 per cent of the visitors, then for all. The line in the calendar for the bins had been forgotten in an old copy. It no longer runs anything.">${fr('Content-Security-Policy: ... app-html app-script default', 4, 'is cleaned. Scripts: TypeError', 'from here on the gap is an error message', 'f-green', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the table library is replaced, and the default policy is removed. Whoever writes innerHTML with a string now sees the error on their own computer, a second later.">${fr('Content-Security-Policy: ... trusted-types app-html app-script', 0, 'TypeError', 'week eleven, and nobody has to be careful any more', 'f-green', 'd-good')}</g>`
    }],
    bigPicture: [
      'With ten people, one can tell each of them: "Please be careful with `innerHTML`." With sixty people, 340,000 lines and 900 packages, this sentence is a hope. Somebody is always new, somebody is in a hurry, somebody copies an old line. One mistake in ten years is enough.',
      'So one turns the question round. Not "how do we find all mistakes?" but "how do we make sure that a mistake does no harm?" It is possible, because text can only turn into code at a few places.',
      { figure: 'sinks' }
    ],
    stepsIntro: ['Rowena is responsible for security at Wexcombe, Lambert works in the team for bins and streets. The code in this guide has seven tests. Since there was no real browser here, I **imitated** the rule in an artificial page: strings are refused, objects by a policy get in. React 19.3 was real in this. The numbers of the scanner come from real code, those of the eleven weeks belong to the story.'],
    steps: [
      {
        title: 'understand what the rule does',
        body: [
          { figure: 'gate' },
          'The rule is one line in the CSP: `require-trusted-types-for \'script\'`. From then on, `innerHTML` and the others throw a `TypeError` if they are given a string. They only accept an object that a policy has made. One cannot forge such an object: in the test, an object of our own with a suitable `toString` was refused.',
          'The second line, `trusted-types app-html app-script`, says which policies may exist at all. Without it, somebody could quickly write one of their own that lets everything through, at five o\'clock on a Friday afternoon. With it, `createPolicy(\'quick\', ...)` is an error.',
          'Since February 2026, all large browsers know Trusted Types. For older ones, three lines are enough which give back strings. These browsers do not refuse anything, but the cleaning still takes place there. And whoever makes a mistake notices it in their own, new browser.'
        ]
      },
      {
        title: 'write two small policies, in one file',
        body: [
          { figure: 'code' },
          '`app-html` cleans with DOMPurify. `app-script` only lets addresses through that lie in our own folder. It is important that the address is resolved **first** and compared afterwards. In the test, `/js/../up/x.js` would otherwise have begun with the right folder and ended up somewhere else.',
          'The file belongs to Security. In the repository, `CODEOWNERS` says that nobody can change it without their consent. This is no distrust: it is 25 lines a year in place of 340,000.',
          'Whoever only wants to show text needs none of this. `textContent` is not a sink. React\'s `{text}` is not one either. In most of the 31 places at Wexcombe, that was the whole solution.'
        ]
      },
      {
        title: 'one component for the rest',
        body: [
          'Sometimes it really has to be HTML, such as an article from the editorial system. For this there is `<SafeHtml html={...}/>`, and it is the only one that may use `dangerouslySetInnerHTML`.',
          'I tried this out with React. It passes the object on unchanged, so it works with the rule. But there is a trap: React compares the **object** with the last one. If you call the policy at each render, it is a new object each time, and React writes the HTML anew, even if nothing has changed. A running video in it starts again, and a selected text is no longer selected. In the test there were four writes with four renders. With `useMemo` there were two, as the text changed only once.',
          { callout: { kind: 'version', paras: ['**React 19.3 has a sink of its own.** If you draw a `<script>` element in a component in the browser, React creates it by way of `innerHTML` with a fixed string. With the rule this throws an error, and that was also the case in my test. So load scripts with `app-script` and not in a component. Before switching it on, check it with your version.'] } }
        ]
      },
      {
        title: 'turn off the tap first',
        body: [
          { figure: 'scan' },
          'Before anybody tidies up, make sure that nothing new is added. A small scanner runs in CI. It reads the code with the parser of TypeScript, so that it finds real assignments, and not comments, types or comparisons.',
          'It knows the number for each file. A pull request in which a number goes up is stopped, with the sentence: "Use `textContent` or `<SafeHtml>`". If it goes down, the new number is saved, and from then on that is the limit. Such a check is called a ratchet. The nice thing about it is that it does not annoy anybody on the first day.'
        ]
      },
      {
        title: 'listen before you forbid',
        body: [
          { stepper: 'way' },
          'With `Content-Security-Policy-Report-Only`, everything goes on as before, but each violation is reported: which sink, which file, which line, and the first 40 characters. These come from real visitors, with real old browsers and in corners which no test knows.',
          'Do not be frightened by the number. Thousands of reports are a few dozen places. The code sorts them by file and line, and throws away extensions. At the top stands the place that affects most people.',
          'The scanner and the reports complement each other. The scanner sees code that is never run. The reports see code that is not in your repository, like the chat tool at Wexcombe.'
        ]
      },
      {
        title: 'a crutch for old code',
        body: [
          'In the end a few places are left which you cannot change, such as in a library without an owner. For this there is a policy with the special name `default`. The browser asks it for each string that arrives at a sink. It can clean it, or say no by returning `null`.',
          'Ours cleans HTML and makes a note. For scripts it always says no. Whoever writes `text => text` into it could spare themselves the rest, because then everything goes through again.',
          { callout: { kind: 'warn', paras: ['The `default` policy hides mistakes: whoever writes `innerHTML = text` notices nothing, it is simply cleaned. That is why it needs a date on which it goes, and a counter that shows how much still goes through it. In local development it is switched off from the beginning.'] } }
        ]
      },
      {
        title: 'switch on, and know the limits',
        body: [
          { figure: 'limits' },
          'Switch it on like any release: 1 % of visitors, then more, with a way back. The number of errors must not go up. After that the header stays, and the report address as well, since each new report is now either a mistake or an attack.',
          'And be honest about what this does not solve. If the server itself delivers wrong HTML, no string was ever assigned to a sink, so there is nothing to refuse. The specification names this as something it does not want to solve. For it there is the other half of the CSP: `script-src` with a nonce and without `unsafe-inline`. One needs both. And a package that is already running does not need any gap.',
          { table: { title: 'Which protection for what', head: ['Way in', 'What helps'], rows: [
            ['`innerHTML` with a string', 'Trusted Types'],
            ['`script.src` with a foreign address', 'Trusted Types and `script-src`'],
            ['`eval` and the like', '`script-src` without `unsafe-eval`'],
            ['Script in HTML from the server', '`script-src` with a nonce'],
            ['Link with `javascript:`', 'Trusted Types, `script-src`, and React blocks it'],
            ['A package that is itself malicious', 'None of these: see supply chain']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, begin with the size: "With sixty people I cannot rely on care." Then the idea of the few doors, the one file, and the way there in four stages: ratchet, reports, crutch, forbidding. Whoever only knows the header has read about it. Whoever tells the way there has thought about how it is done in a running company.',
      'And add the limits without being asked. "This closes the way through the DOM. For HTML from the server I need `script-src` with a nonce." It shows that you do not sell a single measure as a complete solution.'
    ],
    staffIntro: 'A staff-level answer adds four things: how one wins over nine teams, what to do with foreign tools, how one deals with a policy in the long run, and when the effort is not worth it.',
    staffPoints: [
      { title: 'Nine teams, no orders', body: [
        'Rowena did not send a mail with a deadline. She sent each team a list with **their** places, usually three or four, and for each a suggestion as a finished pull request. Half of these were merged on the same day. For the rest there was an hour together. A security team that sends work gets excuses. One that brings the finished change gets a thank you.',
        { callout: { kind: 'staff', paras: ['Measure one number and show it: "places that still use strings: 31, 24, 12, 4, 0". It goes down each week, and everybody can see that there will be an end. For the management this is worth more than any description of XSS.'] } }
      ] },
      { title: 'Foreign tools', body: [
        'The chat tool, the statistics, the map: many of them write `innerHTML`. There are three possibilities. The maker already supports Trusted Types, then their policy name is added to the list, and you know that you trust it. Or the tool moves into an iframe on another domain, where your rule does not matter. Or you do without it. The fourth, leaving the rule off because of a chat window, comes up in every such project. Prepare the answer.'
      ] },
      { title: 'Policies are doors, too', body: [
        'After two years there are suddenly six policies, because each time there was a good reason. Then the airport has six scanners again, and nobody knows whether all of them work. So once a year: read all of them, merge them, test them with known attacks. DOMPurify also needs updates, because new ways around it are found again and again. An old cleaner is a scanner without electricity.'
      ] },
      { title: 'When is it not worth it?', body: [
        'With a small app by three people, in React throughout, without foreign HTML, the scanner with the limit zero is nearly enough by itself. The header then costs an afternoon, so take it along anyway. For a large, old application with many foreign tools, it is a project of months. Then ask what is behind the sign-in. For the accounts of a whole town the answer is easy. For the page with the opening hours of the swimming pool, a strict `script-src` may be the better first step.'
      ] }
    ],
    walks: [
      { label: 'policies.js: the only door', lang: 'js',
        code: `// The only file in which strings may become HTML or script addresses. Security reviews each change.
const tt = globalThis.trustedTypes ?? { createPolicy: (name, rules) => rules };   // old browsers: strings

export function makePolicies({ clean, scripts, base }) {
  const html = tt.createPolicy('app-html', { createHTML: text => clean(text) });

  const script = tt.createPolicy('app-script', {
    createScriptURL(text) {
      const url = new URL(text, base).href;                       // also resolves ../ and //
      if (scripts.some(folder => url.startsWith(folder))) return url;   // each ends with a slash
      throw new TypeError(\`Script not allowed: \${url}\`);
    },
  });
  return { toHTML: text => html.createHTML(text), toScriptURL: text => script.createScriptURL(text) };
}

// Only while moving house: old code that still hands over strings goes through here.
export function catchOldCode({ clean, tell }) {
  tt.createPolicy('default', {
    createHTML(text, type, sink) { tell({ sink, sample: text.slice(0, 40) }); return clean(text); },
    createScriptURL(text, type, sink) { tell({ sink, sample: text.slice(0, 40) }); return null; },  // null: refused
    createScript(text, type, sink) { tell({ sink, sample: text.slice(0, 40) }); return null; },
  });
}`,
        notes: [
          '`clean` is `text => DOMPurify.sanitize(text)`. In my tests there was a simple stand-in, since only the way was to be tested, not the cleaning.',
          'Browsers without Trusted Types: `createPolicy` then gives back the functions themselves, and they return strings.',
          'There is also `element.setHTML(text)`, which always cleans. It is not in all browsers yet. In the long run it may replace `app-html`.'
        ] },
      { label: 'SafeHtml.js: the only component', lang: 'js',
        code: `import { createElement, useMemo } from 'react';

// The one component that may use dangerouslySetInnerHTML.
export function makeSafeHtml(toHTML) {
  return function SafeHtml({ html, as = 'div', ...rest }) {
    const __html = useMemo(() => toHTML(html), [html]);           // the same object while html is the same
    return createElement(as, { ...rest, dangerouslySetInnerHTML: { __html } });
  };
}`,
        notes: [
          'Without `useMemo`, React would write the HTML again at each render.',
          'On the server the same component runs, there without `trustedTypes`. The cleaning has to work there as well.'
        ] },
      { label: 'scan.js: the ratchet in CI', lang: 'js',
        code: `// Runs in CI. Finds the dangerous places by reading the code, not by searching for text.
import ts from 'typescript';

const assigned = new Set(['innerHTML', 'outerHTML', 'srcdoc']);
const called = new Set(['insertAdjacentHTML', 'createContextualFragment', 'parseFromString']);

export function findSinks(file, text) {
  const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];
  const add = (node, sink) => found.push({ file, sink, line: tree.getLineAndCharacterOfPosition(node.getStart()).line + 1 });

  (function walk(node) {
    if (ts.isBinaryExpression(node) && [ts.SyntaxKind.EqualsToken, ts.SyntaxKind.PlusEqualsToken].includes(node.operatorToken.kind)) {
      const name = node.left.name?.text ?? node.left.argumentExpression?.text;      // a.innerHTML, a['innerHTML']
      if (assigned.has(name)) add(node, name);
    }
    if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
      const name = node.expression.name?.text ?? node.expression.text;
      if (called.has(name) || name === 'eval' || name === 'Function') add(node, name);
      if (/^write(ln)?$/.test(name) && node.expression.expression?.getText().endsWith('document')) add(node, name);
    }
    if ((ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) && node.name.text === 'dangerouslySetInnerHTML') add(node, node.name.text);
    ts.forEachChild(node, walk);
  })(tree);
  return found;
}

// \`before\`: { 'src/old/table.js': 4 }. The number in each file may only go down.
export function compare(found, before) {
  const now = {};
  for (const { file } of found) now[file] = (now[file] ?? 0) + 1;
  return { now, worse: Object.keys(now).filter(f => now[f] > (before[f] ?? 0)) };
}`,
        notes: [
          'Tested with TypeScript 5.9. It finds what is written directly. A `const key = \'innerHTML\'; el[key] = x` it does not find, but the browser does.',
          'If you use ESLint anyway, take a finished rule. What matters is the number per file that only goes down.'
        ] },
      { label: 'reports.js and the header', lang: 'js',
        code: `// The browser reports each violation. Thousands of reports, a few dozen places: put them in a list.
export function places(reports) {
  const list = new Map();
  for (const r of reports) {
    if (!/^require-trusted-types-for|^trusted-types/.test(r.effectiveDirective ?? '')) continue;
    if (/-extension:/.test(r.sourceFile ?? '')) continue;                  // not our code
    const [sink] = String(r.sample ?? '').split('|');
    const where = \`\${(r.sourceFile ?? '?').split('?')[0]}:\${r.lineNumber ?? '?'}\`;
    const key = \`\${where} \${sink}\`;
    const seen = list.get(key) ?? { where, sink, n: 0, pages: new Set() };
    seen.n++;
    seen.pages.add(new URL(r.documentURL).pathname);
    list.set(key, seen);
  }
  return [...list.values()].sort((a, b) => b.n - a.n).map(x => ({ ...x, pages: x.pages.size }));
}

/* The header, first to listen and later to forbid:
Content-Security-Policy-Report-Only:
  require-trusted-types-for 'script'; trusted-types app-html app-script; report-to csp
*/`,
        notes: [
          'Without a policy called `default` on the list, it cannot be created. So put it on for the transition and take it off afterwards.',
          'The first 40 characters may contain something personal. Keep the reports for a short time only.'
        ] }
    ],
    demos: [
      {
        title: 'At the door',
        intro: 'A text comes from the address bar and goes to `innerHTML`. Nothing is really executed here: the demo only says what would happen.',
        markup: `<div class="demo-controls"><label>Text <select class="tt-t"><option value="plain">Tuesday</option><option value="bold">&lt;b&gt;Tuesday&lt;/b&gt;</option><option value="bad">&lt;img src=x onerror=steal()&gt;</option></select></label><label>Code <select class="tt-c"><option value="string">innerHTML gets the text</option><option value="policy">innerHTML gets toHTML(text)</option><option value="text">textContent gets the text</option></select></label><label>Rule <select class="tt-r"><option value="off">none</option><option value="report">report only</option><option value="on">switched on</option></select></label><label><input type="checkbox" class="tt-d"> default policy</label></div>
          <div class="demo-stage"><ol class="tt-list"></ol></div><p class="demo-readout tt-read" aria-live="polite"></p>`,
        css: '.tt-list{margin:0;padding-left:22px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const t = $('.tt-t').value, c = $('.tt-c').value, r = $('.tt-r').value, d = $('.tt-d').checked, rows = []; let end; const cleaned = () => { rows.push(t === 'bad' ? 'Cleaning removes onerror. A broken picture is left.' : 'Cleaning finds nothing dangerous.'); end = t === 'bad' ? 'Harmless.' : t === 'bold' ? 'Shows Tuesday in bold.' : 'Shows Tuesday.'; };
            if (c === 'text') { rows.push('textContent is not a sink. No rule is needed.'); end = t === 'plain' ? 'Shows Tuesday.' : 'Shows the characters, angle brackets included.'; } else if (c === 'policy') { rows.push('The policy app-html makes a TrustedHTML.'); cleaned(); } else { rows.push('A string arrives at a sink.'); if (d && r !== 'off') { rows.push('The default policy is asked, and makes a note.'); cleaned(); } else if (r === 'on') { rows.push('The browser throws a TypeError.'); end = t === 'bad' ? 'The attack is an error message.' : 'Nothing is shown. The developer sees the error at once.'; } else { if (r === 'report') rows.push('The browser sends a report, and lets it through.'); end = t === 'bad' ? 'The stranger\'s code runs.' : t === 'bold' ? 'Shows Tuesday in bold.' : 'Shows Tuesday.'; } }
            G.put($('.tt-list'), rows.map(x => G.el('li', {}, x))); G.put($('.tt-read'), end); }
          for (const s of ['.tt-t', '.tt-c', '.tt-r', '.tt-d']) $(s).addEventListener('change', show); show();
        },
        read: 'Choose the third text. In how many combinations does the foreign code run? Only while a string gets in and nobody forbids it.'
      },
      {
        title: 'The ratchet',
        intro: 'Four files with places that use strings. A pull request changes a number. CI decides.',
        markup: `<div class="demo-stage"><ul class="rt-list"></ul></div><div class="demo-controls"><button type="button" class="demo-btn rt-check">Run CI</button> <button type="button" class="demo-btn rt-reset">Start again</button></div><p class="demo-readout rt-read" aria-live="polite"></p>`,
        css: '.rt-list{list-style:none;margin:0;padding:0;display:grid;gap:8px;font-size:14px}.rt-list li{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.rt-list code{min-width:130px}',
        js(root, G) {
          const $ = s => root.querySelector(s), start = { 'bins/calendar.js': 2, 'old/table.js': 4, 'news/article.js': 1, 'pool/hours.js': 0 }; let limit, now;
          function draw() { G.put($('.rt-list'), Object.keys(limit).map(f => { const less = G.el('button', { type: 'button', class: 'demo-btn', 'aria-label': `One place fewer in ${f}` }, '-1'), more = G.el('button', { type: 'button', class: 'demo-btn', 'aria-label': `One place more in ${f}` }, '+1'); less.addEventListener('click', () => { now[f] = Math.max(0, now[f] - 1); draw(); }); more.addEventListener('click', () => { now[f]++; draw(); }); return G.el('li', {}, G.el('code', {}, f), G.el('span', {}, `now ${now[f]}, limit ${limit[f]}`), less, more); })); }
          const sum = o => Object.values(o).reduce((a, b) => a + b, 0), reset = () => { limit = { ...start }; now = { ...start }; draw(); G.put($('.rt-read'), `${sum(limit)} places in all.`); };
          $('.rt-check').addEventListener('click', () => { const worse = Object.keys(now).filter(f => now[f] > limit[f]); if (worse.length) G.put($('.rt-read'), `No: ${worse.join(', ')} has more than before. Use textContent or SafeHtml.`); else { const less = sum(limit) - sum(now); limit = { ...now }; draw(); G.put($('.rt-read'), less ? `Yes. ${less} fewer, and the limit is lower now: ${sum(limit)} in all.` : `Yes, nothing got worse. ${sum(limit)} in all.`); } });
          $('.rt-reset').addEventListener('click', reset); reset();
        },
        read: 'Take one away in the table and add one in the pool. The total is the same, and still CI says no: it counts per file.'
      }
    ],
    mistakes: [
      { wrong: '"We look very carefully in the review."', right: 'With 340,000 lines this is a hope. Let the browser refuse it.' },
      { wrong: 'A policy with `createHTML: text => text`.', right: 'That is a scanner that waves everybody through. Clean or refuse.' },
      { wrong: 'Only `require-trusted-types-for`, without the list of names.', right: 'Then anybody can create a policy of their own. Name the permitted ones.' },
      { wrong: 'Switching it on straight away for everybody.', right: 'First only report. The places in foreign tools you will only see there.' },
      { wrong: 'Keeping the `default` policy for ever.', right: 'It hides mistakes. It needs a counter and a date.' },
      { wrong: 'Making a new `TrustedHTML` at each render.', right: 'React then writes the HTML anew each time. Use `useMemo`.' },
      { wrong: 'Taking `innerHTML` to show text.', right: '`textContent`, or `{text}` in React. Not a sink, no policy, no cleaning.' }
    ],
    say: [
      'With a large codebase I do not rely on care. Text can only become code at a few places in the browser, the sinks. With the CSP rule `require-trusted-types-for \'script\'` these no longer accept strings, but only objects made by a policy. A forgotten line then is an error message and no longer a gap.',
      'I keep the number of policies as small as possible: one that cleans HTML, one that allows script addresses from our own folder. They are in one file that belongs to Security, and the header names them, so nobody can add their own.',
      'The way there has four stages. First a ratchet in CI, so that nothing new is added. Then report-only, to find all places with real visitors, including those in foreign tools. Then tidy up, mostly with `textContent`, and a default policy as a crutch for the rest. Only then switch it on, step by step.',
      'It does not replace the rest. HTML that comes wrongly from the server needs `script-src` with a nonce. And a malicious package is already running with all its rights.'
    ],
    follow: [
      ['Isn\'t React enough? It escapes everything.', 'For your own components it takes you a long way, and it is the reason why there were only 31 places and not 3,000. What is left are `dangerouslySetInnerHTML`, `ref.current.innerHTML`, all the libraries that are not React, and code from before. And React does not prevent anybody from doing this. Trusted Types are the net underneath: they do not care which framework the string came from.'],
      ['Why not put the cleaning on the server?', 'Do that as well, if HTML from users is stored. But on the server one does not see everything. The text in the bins calendar came from the address bar and never went to the server. In addition, the cleaner has to understand the HTML in the same way as the browser. The closer to the place where it is used, the better this works. A text that was cleaned three years ago was cleaned with the knowledge of three years ago.'],
      ['How does this go together with a CSP with a nonce?', 'They complement each other. The nonce decides which **script tags** may run. If somebody smuggles in a `<script>` through the server, the nonce is missing. Trusted Types decide which **text** may become HTML or code in the running page. One example shows why one needs both: an allowed script reads the address bar and sets `script.src` with it. With `strict-dynamic`, the nonce approach would let this through, since a trusted script loaded it. Trusted Types stop it.'],
      ['What does it cost at runtime?', 'The rule itself: nothing that one would notice. The cleaning costs something, depending on the length of the HTML. A long article takes a few milliseconds, a table with 5,000 cells considerably more. This is another reason to use `textContent` wherever possible, and not to clean at each render. If something is really large, it is worth asking why the browser gets HTML at all, and not data.'],
      ['How do you test that it stays switched on?', 'With a test in the real browser that tries it: `el.innerHTML = \'x\'` has to throw. It runs against each environment, also against the live one. Headers disappear easily, for instance with a new proxy or a new page that does not go through the usual server. In addition, look at the reports: if none come in for a week, that is probably not good news but a broken report address.']
    ],
    quiz: [
      ['What is a sink?', 'A place in the browser at which text becomes HTML, a script address or code.'],
      ['What happens with the rule on `el.innerHTML = \'<b>x</b>\'`?', 'A `TypeError`, even though the text is harmless. Strings are refused altogether.'],
      ['Why does the header also name the policies?', 'So that nobody can create one of their own that lets everything through.'],
      ['Which stage comes first: ratchet or report-only? Why?', 'The ratchet, so that nothing new is added while tidying up.'],
      ['What is the `default` policy for?', 'As a crutch for old code: it is asked for strings, cleans and makes a note. It has to go again.'],
      ['Why does `SafeHtml` need `useMemo`?', 'React compares the object. A new one each time means writing the HTML anew each time.'],
      ['Name something that Trusted Types do not stop.', 'Wrong HTML from the server, or a malicious package that is already running.']
    ],
    takeaways: [
      'Care does not scale, doors do.',
      'Three kinds of sink, and only a few places.',
      'With the rule, strings are refused.',
      'Few policies, one file, named in the header.',
      'Mostly `textContent` is enough.',
      'Ratchet, report, crutch, forbid.',
      'The default policy has an end date.',
      '`script-src` with a nonce is the other half.'
    ],
    related: ['xss', 'security-headers-csp', 'supply-chain-third-party-sri', 'mfe-partner-remote-checkout-sandbox', 'cookies-samesite-csrf'],
    staff: [
      'Send teams finished changes, not work.',
      'Show one number that goes down each week.',
      'Read all policies once a year, update the cleaner.',
      'Foreign tool: own policy name, iframe, or none.'
    ],
    sources: [
      ['MDN: Trusted Types API', 'https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API'],
      ['MDN: CSP require-trusted-types-for', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/require-trusted-types-for'],
      ['MDN: CSP trusted-types', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/trusted-types'],
      ['W3C: Trusted Types', 'https://www.w3.org/TR/trusted-types/'],
      ['MDN: Element.setHTML', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setHTML'],
      ['DOMPurify', 'https://github.com/cure53/DOMPurify'],
      ['React: dangerouslySetInnerHTML', 'https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html']
    ],
    portal: {
      good: [
        'CSP `require-trusted-types-for \'script\'`: sinks (`innerHTML`, `script.src`, `eval`) refuse **strings** and accept only objects made by a policy; `trusted-types app-html app-script` names the allowed policies. One file for Security to review, not 340,000 lines. Baseline since February 2026; older browsers still get the cleaning.',
        'Way there: **ratchet** in CI (sinks per file only go down) → report-only (group by file and line) → `textContent`, one `SafeHtml` with `useMemo` → `default` policy as a crutch with an end date → enforce. Not covered: wrong HTML from the server (`script-src` with a nonce) and a malicious package.'
      ],
      code: { lang: 'js', tags: ['xss', 'csp', 'trusted-types', 'security'], src: "// Content-Security-Policy: require-trusted-types-for 'script'; trusted-types app-html app-script\nimport DOMPurify from 'dompurify';\nconst tt = globalThis.trustedTypes ?? { createPolicy: (name, rules) => rules };  // old browsers\n\nconst html = tt.createPolicy('app-html', { createHTML: text => DOMPurify.sanitize(text) });\n\nconst script = tt.createPolicy('app-script', {\n  createScriptURL(text) {\n    const url = new URL(text, location.href).href;          // resolve first, then compare\n    if (url.startsWith('https://cdn.example/js/')) return url;\n    throw new TypeError(`Script not allowed: ${url}`);\n  },\n});\n\nel.innerHTML = html.createHTML(article);                     // gets in, cleaned\nel.innerHTML = article;                                      // TypeError\nel.textContent = title;                                      // not a sink: always fine" }
    }
  });
})();
