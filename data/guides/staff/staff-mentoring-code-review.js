(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: Soraya left, Leif right, and below how much each of them carries (0 to 10).
  const fr = (when, s, l, carry, note) => `${T(12, 22, when, 'd-warn')}${B(12, 34, 340, 56, bl, ['Soraya', 'd-bold'], [s, 'd-small'])}${B(368, 34, 340, 56, ye, ['Leif', 'd-bold'], [l, 'd-small'])}${T(12, 118, 'who carries it?', S)}${carry < 10 ? B(120, 102, (10 - carry) * 58, 24, bl, ['Soraya', 'd-small']) : ''}${carry ? B(120 + (10 - carry) * 58, 102, carry * 58, 24, ye, ['Leif', 'd-small']) : ''}${T(12, 154, note)}`;

  registerGuide('staff-mentoring-code-review', {
    schema: 2,
    id: 'staff-mentoring-code-review', track: 'staff', order: 3, level: 'Medium',
    title: 'Mentoring, code review and behavioural interview stories',
    concepts: ['staff', 'communication', 'mentoring', 'leadership'],
    verified: '2026-12-25',
    goal: 'In the weaving mill "Long Thread", customers design their own scarf on the website. Leif, new in the team, adds a small thing: how many balls of yarn does it need? There is a mistake in it, and Soraya sees it in ten seconds. By the end of this guide you will know what Soraya writes now, and what better not. You will be able to give a review that finds the important things, does not hurt and does not hold anybody up, help somebody to become independent, and tell all of this in an interview. The people are invented, and the code with its mistake is real and tested.',
    question: ['How do you review code and mentor people, so that both the code and the people get better?'],
    ask: [
      'What do you look at in a review, and what do you leave to **tools**?',
      'How does the other person know what is a **must** and what is a wish?',
      'When do you give the **answer**, and when a question?',
      'How do you help somebody who is **stuck**?',
      'How do you tell it in an **interview**?'
    ],
    plain: 'The number of balls on the page is right. And half a year later, there are two people in the team who can build such a thing alone, and not only one.',
    expects: [
      'That you leave formatting to a machine and use your head for the behaviour.',
      'That you mark what **blocks**, and that this is little.',
      'That you answer quickly, because waiting is the most expensive part.',
      'That you write about the code and not about the person, and give a reason.',
      'That you do not take over the work, but the person can do it alone afterwards.',
      'That your story ends with what the **other** person can do now.'
    ],
    words: [
      ['Pull request', 'A proposal to take over changes. At GitLab it is called a merge request.'],
      ['Author', 'The person who has written the change.'],
      ['Reviewer', 'The person who reads it and approves it.'],
      ['Blocking', 'Must be cleared up before it is merged.'],
      ['Nitpick, nit', 'A trifle, a matter of taste. The author may ignore it.'],
      ['Conventional Comments', 'A habit: each comment begins with a word such as `question` or `praise`.'],
      ['Linter, formatter', 'Programs that check or repair style and typical mistakes.'],
      ['Rubber stamp', 'To approve without having read.'],
      ['Pairing', 'Working on one thing together, at one screen or in a call.'],
      ['Mentoring', 'Helping somebody over a longer time to grow, with their own goal.'],
      ['Sponsoring', 'Opening doors: naming somebody for a task or a talk.'],
      ['Safety net', 'What catches a mistake: tests, a switch, an early look.'],
      ['Stretch', 'A task that is a little larger than what the person can already do.'],
      ['One-to-one', 'A regular talk between two people.']
    ],
    prereqs: [
      ['git-basics', 'branches and commits'],
      ['star', 'the shape of a story in an interview'],
      ['frontend-testing-strategy', 'what a test can catch, so that people do not have to']
    ],
    analogy: {
      title: 'learning to weave at a loom',
      paras: [
        'Somebody learns to weave, and in the third row a thread is on the wrong side. The master can take over the shuttle and repair it. That needs ten seconds, and the cloth is all right. Tomorrow it happens again. Or the master says: "**Look** at the back." The learner turns the cloth round, searches, finds it, and laughs. That needs five minutes. It does not happen again.',
        'But not always. If the loom is about to tear the whole cloth, one does not ask questions, one stops the machine. And whether the learner puts the scissors on the left or on the right is none of the master’s business. So a good master distinguishes three things: what must be repaired **now**, what one can **learn** from, and what is only one’s own habit.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 228', title: 'Who looks at what?',
        desc: 'A pyramid with four layers. At the bottom, done by machines: format, types, tests. Above, done by people: is it easy to understand, does it do the right thing also at the edges, and at the top: should it be done at all, and is this the right place.',
        caption: 'Read from the **top**. If the top is wrong, nobody has to talk about names any more.',
        svg: `${[['Is it the right thing, in the right place?', 250, bl], ['What happens at the edges? Twenty stripes, no network, twice?', 440, bl], ['Will somebody else understand it in a year?', 540, bl], ['Format, types, known mistakes, tests', 640, gr]].map(([s, w, f], i) => B(360 - Math.max(w, 300) / 2, 12 + i * 50, Math.max(w, 300), 42, f, [s, 'd-small'])).join('')}${T(40, 222, 'The three blue ones are for people. The grey one is for the machine.', 'd-dim')}`
      },
      {
        id: 'labels', viewBox: '0 0 720 232', title: 'One word in front',
        desc: 'Four labels: praise, nothing to do. Nitpick, as you like. Suggestion, think about it, you decide. Question or issue with blocking, must be cleared up before merging. Each with an example from the scarf calculator.',
        caption: 'Without the word, a beginner takes **all** comments for a must, and an expert takes none.',
        svg: `${[['praise', 'nothing to do', '"You tested with a real scarf from the shop."', ok], ['nitpick', 'as you like', '"With for…of you do not need the i."', gr], ['suggestion', 'think about it, you decide', '"A name for 0.002 would help."', ye], ['question (blocking)', 'clear it up before merging', '"What comes out for 20 thin stripes?"', bad]].map(([a, b, c, f], i) => `${B(12, 12 + i * 54, 190, 44, f, [a, 'd-bold'])}${T(218, 30 + i * 54, b, 'd-small')}${T(218, 48 + i * 54, c, S)}`).join('')}`
      },
      {
        id: 'waiting', viewBox: '0 0 720 178', title: 'Where do three days go?',
        desc: 'A time line of a pull request over three days: 2 hours of writing, 20 hours of waiting, 15 minutes review, 5 hours waiting, 30 minutes repair, 22 hours waiting, 5 minutes approval. Nearly all of it is waiting.',
        caption: 'If you want to be quicker, do not read faster. **Begin** earlier.',
        svg: `${[['write', 60, bl], ['waits, 20 h', 220, no], ['read', 44, ye], ['waits, 5 h', 90, no], ['repair', 54, bl], ['waits, 22 h', 176, no], ['ok', 36, ok]].reduce(([o, x], [t, w, f]) => [o + B(x, 40, w, 46, f, [t, 'd-small']), x + w + 2], ['', 12])[0]}${T(12, 24, 'one small change', 'd-bold')}${A('M12 108 H704')}${T(12, 134, 'Monday', S)}${T(330, 134, 'Tuesday', S)}${T(706, 134, 'Wednesday', S + ' d-end')}${T(12, 168, 'work: about 3 hours. Waiting: about 47 hours.', 'd-warn')}`
      },
      {
        id: 'ladder', viewBox: '0 0 720 222', title: 'How much do you help?',
        desc: 'A ladder of five steps from left to right, with less and less help: I do it and you watch; we do it together; you do it and I look early; you do it and I am asked; you show it to others.',
        caption: 'Choose the step for **this task**, and not for the person. Somebody can be far up in CSS and at the bottom with payments.',
        svg: `${[['I do it,', 'you watch'], ['we do it', 'together'], ['you do it,', 'I look early'], ['you do it,', 'I am asked'], ['you show it', 'to others']].map(([a, b], i) => B(12 + i * 141, 150 - i * 30, 132, 46, [gr, bl, ye, ok, ok][i], [a, 'd-small'], [b, 'd-small'])).join('')}${A('M20 214 H696')}${T(12, 40, 'Which step is right for this task?', 'd-bold')}${T(12, 64, 'Leave out no step, and stay on none.', S)}`
      },
      {
        id: 'stuck', viewBox: '0 0 720 208', title: 'Why is somebody stuck?',
        desc: 'Four causes and what helps. The task is not clear: write down together what done means. Context is missing: name the person who knows it. Asking is embarrassing: agree on a rule, 30 minutes. A skill is missing: practise together on a real thing.',
        caption: 'Three of the four have **nothing** to do with ability. So ask first, before you teach.',
        svg: `${[['the task is not clear', 'write down what "done" means'], ['something is not known', 'name the person who knows it'], ['asking is embarrassing', 'agree: after 30 minutes, you ask'], ['a skill is missing', 'practise together, on a real thing']].map(([a, b], i) => `${B(12, 12 + i * 48, 280, 38, i === 3 ? ye : bl, [a, 'd-small'])}${A(`M300 ${31 + i * 48} H350`)}${B(360, 12 + i * 48, 348, 38, ok, [b, 'd-small'])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'eight', viewBox: '0 0 720 166', title: 'Eight weeks with Leif',
      desc: 'Seven frames. Each shows what Soraya does, what Leif does and who carries how much. It begins with a talk, goes on with small repairs together, the calculator with an early look, the review with the thin stripes, Leif reviewing Soraya, Leif planning a page, and ends with Leif helping the next new person.',
      svg: `<g class="step-frame" data-caption="Step 1: the first talk. Soraya asks what Leif wants to be able to do, and where it gets stuck. No advice yet.">${fr('day 1', 'asks and listens', '"I want to build something alone."', 1, 'Without a goal of their own, it is only supervision.')}</g>
        <g class="step-frame" data-caption="Step 2: small repairs, done together. Leif types.">${fr('weeks 1 and 2', 'thinks aloud, does not type', 'types, asks', 3, 'The one who types learns more. So give away the keyboard.')}</g>
        <g class="step-frame" data-caption="Step 3: the yarn calculator. Leif shows the plan after one day.">${fr('week 3', 'looks at the plan, 15 minutes', 'plans, then builds', 6, 'An early look is cheap. After five days, every comment hurts.')}</g>
        <g class="step-frame" data-caption="Step 4: the review. Soraya sees the mistake at once, and writes a question.">${fr('week 4', '"What comes out for 20 thin stripes?"', 'tries it: "Oh! 20 balls."', 7, 'Finding it took Leif four minutes. Rounding at the end is now known.')}</g>
        <g class="step-frame" data-caption="Step 5: turned round. Leif reviews a change by Soraya, and finds something.">${fr('week 5', 'asks for a review', '"Why is this not in a test?"', 7, 'Reading teaches as much as writing. And it shows: here, everybody is reviewed.')}</g>
        <g class="step-frame" data-caption="Step 6: a whole page. Leif plans, talks to the dye house, and builds.">${fr('weeks 7 and 8', 'is only asked, twice', 'plans, asks others, builds', 9, 'Soraya would have done one thing differently, and says nothing. It works.')}</g>
        <g class="step-frame" data-caption="Step 7: three months later. This is the sentence for the interview.">${fr('in spring', 'works on something else', 'helps the next new person', 10, 'The result is not the page. It is what Leif can do without Soraya.')}</g>`
    }],
    bigPicture: [
      'A review has two results. The **change** gets better, and two people **understand** it instead of one. Most teams believe that it is mainly about finding mistakes. A study at Microsoft found that the reviews there had less to do with mistakes than people expected, and more with passing on knowledge, with being informed, and with better ideas for a solution.',
      'Mentoring is the same work with a longer breath. You do not repair a change, you help somebody to need you less. So the two belong together: the review is the place where mentoring happens every day, in small portions.',
      { figure: 'layers' },
      'And both are easy to do badly with the best of intentions. Who comments on everything holds up the team and discourages people. Who approves everything helps nobody. Who repairs everything themselves is admired, and becomes the bottleneck.'
    ],
    stepsIntro: [
      'First the review, from the machine to the tone. Then the longer way with a person. At the end, the interview.'
    ],
    steps: [
      {
        title: 'let the machine do what a machine can do',
        body: [
          'Spaces, quotation marks, the order of imports, unused variables, wrong types: a program finds them all, in seconds, without a mood. If you write such a comment for the third time, do not write it. Write a **rule** for the linter.',
          'This is more than saving time. A person who gets ten comments about commas does not hear the eleventh, which is about money. And nobody feels hurt by a formatter.',
          'What remains for you, from top to bottom: is it the **right thing** to build? Does it do the right thing at the **edges**: empty, very many, twice, without a network, with a keyboard only? And can somebody else **understand** it?'
        ]
      },
      {
        title: 'say what is a must',
        body: [
          { figure: 'labels' },
          'Put a word in front of each comment. The habit "Conventional Comments" has a list of them. Four are enough to begin with: `praise`, `nitpick`, `suggestion`, and `question` or `issue`, with `(blocking)` where it applies. Google uses only "Nit:" for all that may be ignored.',
          'Keep the "must" **small**. The guide from Google gives a good measure: approve a change when it definitely makes the code better, even if it is not perfect. There is no perfect code, only better code. What you would have done differently is not a mistake.',
          'If only small things are open, approve at once and write: "Approved. The two suggestions are up to you." This trust saves a whole day of waiting.'
        ]
      },
      {
        title: 'write so that somebody wants to read it',
        body: [
          'Three habits are enough. Write about the **code** and not the person: "This rounds each stripe", and not "You are rounding wrongly". Give the **reason**, or an example that shows it. And ask when you do not know: "Is it on purpose that…?" Often it is.',
          'Words on a screen sound colder than you mean them. "Why did you do that?" is curiosity when spoken, and an accusation when written. "What was the reason for this?" is safer.',
          'Praise belongs in it, but only **real** praise, and exact: "You tested with a real scarf from the shop, that made it easy for me." "Looks good!" on everything is worth nothing. And if it goes back and forth for the third time, talk. Afterwards, write the result down in one sentence, for the others.'
        ]
      },
      {
        title: 'be quick, and ask for small changes',
        body: [
          { figure: 'waiting' },
          'While Leif waits, Leif starts something else and has to come back later. So the first answer counts more than the last bit of care. Google names one working day as the **longest** time. But do not tear yourself out of deep work for each request. Look at natural breaks: in the morning, after lunch, before the end of the day.',
          'And reviews become quick when changes are **small**. A change with 80 lines gets five good comments. One with 1,500 lines gets "looks good". If a large one comes, do not suffer in silence: ask in a friendly way whether it can be divided, and offer to help with it.',
          'If you do not get to it at all, say so at once: "Not before tomorrow at ten. Tuva can do it as well." Silence is the worst answer.'
        ]
      },
      {
        title: 'ask, tell, or do',
        body: [
          'Soraya sees that the rounding is wrong. There are three ways. **Do**: push a commit, done in a minute. Leif learns that somebody else repairs it. **Tell**: "Add up first, then round." Leif learns this one thing. **Ask**: "What comes out for 20 thin stripes?" Leif learns how one finds such things.',
          'Asking is not always better. It is right if there is time and the person can find it from what they know. Tell if a fact is missing that nobody can guess: "The API gives at most 100 entries." Do it yourself if something is burning now, and explain it afterwards. A question to which you want to hear only **one** answer, five times in a row, is not teaching. It is a quiz, and people feel it.',
          { figure: 'ladder' }
        ]
      },
      {
        title: 'find out why somebody is stuck',
        body: [
          { figure: 'stuck' },
          'Somebody delivers late, asks nothing, and the changes grow and grow. The first thought is "too slow". Put it aside and ask: "Show me the last two days. Where did the time go?" Mostly the answer surprises you.',
          'Then agree on something small. For Leif it was: "After 30 minutes without progress, you ask. I answer within an hour, or say when." It takes away the question whether one may disturb.',
          'And give a task that is a little too large, with a **safety net**: an early look at the plan, tests, a switch. Say what the net is. Without it, a stretch is only a fall from a greater height.',
          'If the problem goes deeper, for example the same mistakes after months of honest help, talk about it openly, in private, with examples, and involve the manager. To be silent out of kindness is not kind.'
        ]
      },
      {
        title: 'step back, and tell it in an interview',
        body: [
          { stepper: 'eight' },
          'The hardest part is the end. Leif solves something in another way than Soraya would, and it works. Then say nothing. And name people when it matters: "Leif should present this." This is **sponsoring**, and it often helps more than advice.',
          'In an interview, "I have mentored three juniors" is not a story. Say what was in the way, how you found it out, what you did, **and what you left alone**. And end with what the other person can do now. "Three months later, Leif planned a page alone and helped the next new colleague." There is a guide of its own for this story.',
          'Take a true one, and protect the person: no name, no company secrets, nothing that would hurt them if they were sitting in the room.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The same review, twice' },
      { table: { title: 'What was written, and what came of it', head: ['The harsh one', 'The other one', 'What Leif learns'], rows: [['"Wrong. Move Math.ceil out."', '"What comes out for 20 thin stripes?"', 'to try out the edges'], ['"Magic number!!"', '"A name would help the next reader. I had to calculate."', 'why names matter'], ['"let → const"', 'nothing, the linter does it', 'nothing is lost'], ['"like everybody else"', '"nitpick, as you like"', 'that this is a matter of taste'], ['no praise', '"You tested with a real scarf."', 'to do this again']] } },
      'Both reviews find the mistake. Only one of them is still read next month.',
      { callout: { kind: 'staff', paras: ['When people say "our reviews are too slow", do not send round a rule about 24 hours. Look at ten changes from last week first. Mostly you find three things: the changes are too large, two people do most of the reviews, and nobody knows whose turn it is. All three can be repaired without scolding anybody.'] } }
    ],
    staffIntro: 'At staff level, the question is no longer how you review, but how the whole team does it when you are on holiday.',
    staffPoints: [
      { title: 'Do not be the gate', body: [
        'If everything has to go through you, the quality is good, and the team stands still in August. Count once how many of the last 50 changes you have approved. If it is more than a third, give it away: ask two people to review each area, and look at their reviews instead of at the code. "What did you notice there?" is mentoring for reviewers. In the first weeks, something will slip through. This is the price, and it is cheaper than a bottleneck.'
      ] },
      { title: 'Write down what comes back again and again', body: [
        'If the same comment appears in the third review, it does not belong into a review. Ask where it could go: into the linter, a type, a template, or a short page with an example. So the next ten people learn it, and nobody has to be corrected. A comment helps one person once. A rule with a good explanation helps everybody, also the ones who are not there yet.'
      ] },
      { title: 'Look at who gets the good tasks', body: [
        'Growth comes from tasks, not from advice. In many teams, the interesting ones always go to the same people, because they are quick, and they are quick because they get them. Write down who has had what in the last half year. This list is often uncomfortable. Then give the next one to somebody else, with a net. Look also at who does the invisible work: taking notes, helping new colleagues, tidying up. It should count.'
      ] },
      { title: 'Machine-written code changes the review', body: [
        'More and more changes are partly written by AI tools. They look tidy, and this is the danger: smooth code is read less carefully. The rule can stay simple. The author must be able to **explain** each line, no matter who has typed it. Ask for smaller changes, and read the tests first: do they check the behaviour, or only repeat the code? A tool may give a first review, for the lower layers. Whether it is the right thing to build remains with people.'
      ] }
    ],
    walks: [
      { label: 'before.js: the change by Leif', lang: 'js',
        code: `// Pull request by Leif: "Show how many balls of yarn a scarf needs"
export function yarnFor(stripes, width) {
  let result = {};
  for (let i = 0; i < stripes.length; i++) {
    const s = stripes[i];
    if (result[s.color]) {
      result[s.color] = result[s.color] + Math.ceil(s.length * width * 0.002);
    } else {
      result[s.color] = Math.ceil(s.length * width * 0.002);
    }
  }
  return result;
}`,
        notes: [
          'Look for the mistake yourself before you read on. It is not the `let`.',
          'The result is right for each scarf with one wide stripe of each colour. So the test by Leif was green.'
        ] },
      { label: 'harsh.txt: how one could write it (invented)', lang: 'text',
        code: `line 7   Wrong. You are rounding in the loop. Move Math.ceil out.
line 7   Magic number!!
line 5   Why don't you use for...of like everybody else?
line 3   let -> const
line 6   Use a Map.
line 1   Name is not good.
Changes requested.`,
        notes: [
          'All six are true. But the one about the money looks exactly like the one about the name.',
          'Two of them could be done by the linter.'
        ] },
      { label: 'review.txt: how Soraya writes it (invented)', lang: 'text',
        code: `SORAYA about the whole change
  Thank you, this is small and easy to read. One thing must be
  repaired before we merge it, the rest is up to you.

line 1   praise: You tested with a real scarf from the shop. That
         made it easy for me to check the numbers.

line 7   question (blocking): What comes out for a scarf with 20
         thin red stripes of 4.5 cm? Please try it out and tell me
         what you see.

line 7   suggestion: What is 0.002? A name for it would help the
         next reader. I had to calculate for a while.

line 5   nitpick: With "for (const stripe of stripes)" you do not
         need the i. As you like.

LEIF answers
  Oh! 20 balls and not 6. I round each stripe, and I should round
  at the end. Repaired, and I have made a test out of your scarf.
  The number has a name now. I changed the loop too.

SORAYA
  Very nice. Approved.`,
        notes: [
          'It begins with the overall result: small, readable, one must.',
          'Only one comment blocks, and it contains the example that shows the mistake.'
        ] },
      { label: 'after.js: what came out', lang: 'js',
        code: `const BALLS_PER_CM2 = 0.002;                     // 1 cm² takes 0.2 m of yarn, one ball has 100 m

// How many balls of each colour? First add up, then round: nobody buys half a ball.
export function yarnFor(stripes, width) {
  const area = new Map();
  for (const { color, length } of stripes) area.set(color, (area.get(color) ?? 0) + length * width);
  return Object.fromEntries([...area].map(([color, cm2]) => [color, Math.ceil(cm2 * BALLS_PER_CM2)]));
}`,
        notes: [
          'First add up, then round. The number has a name, and the comment says where it comes from.',
          'The `Map` was not asked for in the review. Leif chose it.'
        ] },
      { label: 'yarn.test.js: the scarf of Soraya is now a test', lang: 'js',
        code: `// @vitest-environment node
import { expect, test } from 'vitest';
import * as before from './before.js';
import * as after from './after.js';

const wide = [{ color: 'red', length: 90 }, { color: 'white', length: 90 }];
const thin = Array.from({ length: 40 }, (_, i) => ({ color: i % 2 ? 'white' : 'red', length: 4.5 }));   // the same scarf in thin stripes

test('two wide stripes: both versions agree', () => {                       // the test that Leif wrote
  expect(before.yarnFor(wide, 30)).toEqual({ red: 6, white: 6 }); expect(after.yarnFor(wide, 30)).toEqual({ red: 6, white: 6 });
});
test('the question of Soraya: twenty thin stripes of each colour', () => {
  expect(before.yarnFor(thin, 30)).toEqual({ red: 20, white: 20 });         // 14 balls too many, of each colour
  expect(after.yarnFor(thin, 30)).toEqual({ red: 6, white: 6 });
});
test('no stripes, no yarn', () => expect(after.yarnFor([], 30)).toEqual({}));`,
        notes: [
          'All 3 tests passed with Vitest 5.1.2 on Node 24. The second one shows the mistake: 20 balls instead of 6, of each colour.',
          'The question from the review stays as a test. So nobody has to ask it again.'
        ] },
      { label: 'plan.txt: eight weeks on one page (invented)', lang: 'text',
        code: `LEIF AND SORAYA, EIGHT WEEKS

Leif's own goal      "I want to build something from beginning to
                     end without asking every hour."
What is in the way   Not the code. Leif does not know whom to ask
                     about yarn, prices and orders, and does not
                     want to disturb anybody.
Our agreement        Leif asks after 30 minutes without progress.
                     Soraya answers within the hour, or says when.

Week 1-2   small repairs in the shop. We look at each one together.
Week 3-4   the yarn calculator. Leif shows the plan after the first
           day, before most of the code is there.
Week 5-6   Leif reviews my changes, and asks about everything.
Week 7-8   the page for finished scarves. Leif plans it, talks to
           the dye house, and builds it. I am only asked.

Every Friday, 20 minutes: What went well? Where were you stuck for
too long? What should I do in another way?`,
        notes: [
          'It begins with the goal of Leif, and not with the goal of Soraya.',
          'The last question goes to Soraya: what should I do in another way?'
        ] }
    ],
    demos: [
      {
        title: 'Must, wish, or nothing at all?',
        intro: 'Seven things that you could notice in a review. What do you do with each?',
        markup: `<div class="demo-stage"><p class="mr-case"></p></div><div class="demo-controls"><button type="button" data-a="must">Must, blocks</button><button type="button" data-a="wish">Suggestion or nitpick</button><button type="button" data-a="tool">Leave it to a tool</button><button type="button" data-a="praise">Praise</button><button type="button" class="mr-next">Next</button></div><p class="demo-readout mr-read" aria-live="polite"></p>`,
        css: '.mr-case{margin:0;font-weight:700;border-left:4px solid #60a5fa;padding-left:10px}:root[data-theme="light"] .mr-case{border-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), CASES = [['The price is calculated in the browser, and the server believes it.', 'must', 'Anybody can send another price. This has to be repaired before it goes live.'], ['Two spaces instead of four.', 'tool', 'A formatter does it in a second. If there is none, propose one, but not in this review.'], ['A loop could be written more elegantly with reduce.', 'wish', 'A matter of taste. If you say it at all, then as a nitpick.'], ['The button can not be reached with the keyboard.', 'must', 'Some people cannot order then. This is a mistake, and not polish.'], ['There is a test for the case that the network is gone.', 'praise', 'Say it, and say why it helps you. Then there will be more of them.'], ['A function has 90 lines, but it is clear, and nobody else uses it.', 'wish', 'Suggest a cut, if you see a good one. It is no reason to hold it up.'], ['An unused variable.', 'tool', 'The linter finds it, always, and without a tone.']];
          let i = 0, right = 0, tried = false, solved = 0;
          function show() { tried = false; G.put($('.mr-case'), (i + 1) + ' of ' + CASES.length + ': ' + CASES[i][0]); G.put($('.mr-read'), 'What do you do?'); }
          root.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { const ok = b.dataset.a === CASES[i][1]; if (!tried) { solved++; if (ok) right++; tried = true; } G.put($('.mr-read'), (ok ? 'Yes. ' : 'We would do it in another way. ') + CASES[i][2] + ' (' + right + ' of ' + solved + ' at the first try)'); }));
          $('.mr-next').addEventListener('click', () => { i = (i + 1) % CASES.length; if (!i) right = solved = 0; show(); }); show();
        },
        read: 'You may see one or two in another way, and your team too. What matters is that the author can see which kind it is.'
      },
      {
        title: 'Why does it take three days?',
        intro: 'Set how quickly somebody answers, and how often the change goes back and forth.',
        markup: `<div class="demo-controls"><label>First look after, hours <input type="range" class="rw-wait" min="1" max="48" value="20"></label><label>Rounds <input type="range" class="rw-rounds" min="1" max="6" value="3"></label><label>Lines in the change <input type="range" class="rw-lines" min="50" max="1000" step="50" value="300"></label></div>
          <div class="demo-stage"><div class="rw-bar"></div></div><p class="demo-readout rw-read" aria-live="polite"></p>`,
        css: '.rw-bar{display:flex;height:34px;border:1px solid #8791a7;border-radius:8px;overflow:hidden}.rw-bar i{display:block;min-width:2px;background:repeating-linear-gradient(45deg,transparent 0 6px,rgba(135,145,167,.45) 6px 9px)}.rw-bar i.rw-work{background:#60a5fa}:root[data-theme="light"] .rw-bar i.rw-work{background:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), v = s => +$(s).value, one = n => Math.round(n * 10) / 10;
          function draw() {
            const wait = v('.rw-wait'), rounds = v('.rw-rounds'), lines = v('.rw-lines'), parts = []; let work = 0, idle = 0;
            for (let r = 0; r < rounds; r++) { const read = lines / 300 / (r + 1), fix = r < rounds - 1 ? 0.5 : 0; parts.push(['', wait], ['rw-work', read + fix]); idle += wait; work += read + fix; }
            const all = work + idle; G.put($('.rw-bar'), ...parts.map(([c, h]) => { const i = G.el('i', { class: c }); i.style.width = h / all * 100 + '%'; return i; }));
            const lever = wait > 4 ? 'Halving the wait saves ' + one(idle / 2) + ' hours. Reading twice as fast saves ' + one(work / 2) + '.' : lines > 400 ? 'The wait is short. Now smaller changes would help most.' : 'This is a team in which small changes flow.';
            G.put($('.rw-read'), 'Finished after ' + one(all / 24) + ' days. Work: ' + one(work) + ' hours, waiting: ' + one(idle) + ' hours. ' + lever);
          }
          root.querySelectorAll('input').forEach(i => i.addEventListener('input', draw)); draw();
        },
        read: 'A simple model with 300 lines an hour for the first reading, and nights counted as waiting. The striped part is the time in which nobody does anything.'
      }
    ],
    mistakes: [
      { wrong: 'Thirty comments, all of them sound equally important.', right: 'A word in front of each, and one or two that block.' },
      { wrong: 'Correct commas and quotation marks by hand.', right: 'Set up a formatter, and read the behaviour.' },
      { wrong: '"You forgot the empty list."', right: '"What does this show when the list is empty?"' },
      { wrong: 'Quickly repair it yourself on the other person’s branch.', right: 'Only if it is burning. Otherwise give the example, and wait.' },
      { wrong: 'Hold up a change because you would have built it in another way.', right: 'Approve it when it makes the code better.' },
      { wrong: 'Let a request lie for three days, because there is no time for a good review.', right: 'Say at once when you will look, or who can do it instead.' },
      { wrong: 'In the interview: "I have mentored many juniors."', right: 'One person, one obstacle, what you did, and what they can do now.' }
    ],
    say: [
      'Machines check format, types and tests. I look at whether it is the right thing, what happens at the edges, and whether others will understand it.',
      'I put a word in front of each comment, so that it is clear what blocks. That is little. I approve when the change makes the code better, and not when it is perfect.',
      'I answer within a day, better within some hours, and ask for small changes. Waiting is the largest part of the time.',
      'With people, I first ask what they want and what is in the way. Then I help less and less. The result is what they can do without me.'
    ],
    follow: [
      ['Somebody takes each comment as an attack. What do you do?', 'I look at my own comments first. Were there many, was the tone cold, was there no praise? Then I talk to the person alone, not in the comments: "I have the impression that my reviews annoy you. How do they reach you?" Often there is a bad experience from earlier. We agree on a way, for example that I look at the plan before the code exists, or that we go through the first review together in a call. What I do not do is stop saying important things.'],
      ['A very experienced colleague pushes large changes and says "just approve it". What now?', 'I say honestly what I can stand for: "I have understood these two files, the third not. For an approval I need twenty minutes with you." This is about understanding, and not about power. If it happens again and again, I raise it as a question for the team: which size do we want, and what does an approval mean with us? The rule then holds for everybody, for me too. If something urgent has to go out, it can, and the review follows on the next day.'],
      ['How much time should mentoring take?', 'For one person, I plan about two to three hours a week at the beginning, and after some months half an hour. I say it to my manager, so that it is part of the work and not of the evening. If it does not become less, something is wrong: I help too much, or the task is the wrong one. More than two people at the same time, in an intensive phase, I would not take on.'],
      ['How do you know that your mentoring works?', 'By what I am no longer needed for. The questions change, from "how does this work?" to "I would do it like this, do you see a problem?" The person finds mistakes in my changes. Others ask them, and not me. I also ask directly, every few weeks: "What helps you, and what should I leave out?" The number of comments in reviews is a bad measure, because it falls also when I become careless.'],
      ['Would you let an AI tool do the reviews?', 'For a first look yes: it is there at once, does not get tired, and finds forgotten cases and typing errors. I treat its comments like those of a linter that is sometimes wrong. But it does not know why we build this, what we decided last month, and what Leif is learning at the moment. And the second result of a review, that two people understand the code, does not come about at all if nobody reads it. So at least one person approves, and stands for it.']
    ],
    quiz: [
      ['Which layer do you look at first in a review?', 'Whether it is the right thing to build, in the right place. Names come later.'],
      ['What does "(blocking)" after a label mean?', 'It has to be cleared up before the change is merged.'],
      ['`yarnFor` rounds up each stripe. For which scarf is this wrong?', 'For one with many thin stripes of the same colour.'],
      ['When does the guide from Google say that you should approve?', 'When the change definitely makes the code better, even if it is not perfect.'],
      ['Leif has been stuck for two days and says nothing. What do you ask first?', 'Where the time went. Often the task is unclear, or asking is embarrassing.'],
      ['The same comment comes up in the third review. What do you do with it?', 'Turn it into a rule, a type, a template or a short page.'],
      ['How does a good story about mentoring end?', 'With what the other person can now do alone.']
    ],
    takeaways: [
      'Machine first, then people.',
      'Say what blocks, and keep it little.',
      'Better, not perfect.',
      'The example teaches more than the verdict.',
      'Waiting is the expensive part.',
      'Ask, tell, do: choose on purpose.',
      'First find out why, then help.',
      'Success is not to be needed.'
    ],
    related: ['beh-mentoring-junior', 'staff-influence-without-authority', 'star', 'beh-conflict-peer-senior', 'staff-incident-blameless-postmortem'],
    staff: [
      'Count how much goes through you, and give a third of it away.',
      'Turn comments that come back into rules.',
      'Write down who gets the interesting tasks.',
      'Whoever sends code must be able to explain each line.'
    ],
    sources: [
      ['Google: The standard of code review', 'https://google.github.io/eng-practices/review/reviewer/standard.html'],
      ['Google: Speed of code reviews', 'https://google.github.io/eng-practices/review/reviewer/speed.html'],
      ['Google: What to look for in a code review', 'https://google.github.io/eng-practices/review/reviewer/looking-for'],
      ['Conventional Comments', 'https://conventionalcomments.org/'],
      ['Bacchelli and Bird: Expectations, outcomes, and challenges of modern code review', 'https://microsoft.com/en-us/research/?p=164195'],
      ['Software Engineering at Google: Code review', 'https://abseil.io/resources/swe-book/html/ch09.html']
    ],
    portal: {
      good: [
        'Tools check format, types, tests; people check: right thing? edges (empty, many, twice, offline, keyboard)? understandable? Label every comment (`praise`, `nitpick`, `suggestion`, `question (blocking)`), keep blockers few, approve when it is better, not perfect. First answer within a working day; small changes.',
        'Comment on code, give an example instead of a verdict. Ask when they can find it, tell when a fact is missing, do it only when it burns. Mentoring: their goal, find out why they are stuck (unclear, unknown, afraid to ask, skill), stretch with a net, help less and less. Interview: end with what they can do alone.'
      ],
      code: { lang: 'text', tags: ['staff', 'communication', 'mentoring'], src: "A REVIEW\nabout all      thank you + overall result: \"one thing must be repaired, the rest is up to you\"\npraise:        something real and exact\nquestion (blocking): \"What comes out for <example that breaks it>?\"\nsuggestion:    \"<change> would help, because <reason>.\"\nnitpick:       \"As you like: ...\"\nat the end     approved | approved, two suggestions are up to you | please look at the one question again\n\nREAD FROM THE TOP\n1 the right thing, the right place   2 edges: empty, very many, twice, no network, keyboard only\n3 will others understand it          4 format, types, unused things: not me, the tool\n\nSOMEBODY IS STUCK\n\"Show me the last two days. Where did the time go?\"\nunclear task -> write down what done means   | not known -> name who knows it\nafraid to ask -> \"after 30 minutes you ask\"  | skill -> practise together on a real thing\n\nTHE STORY  what was in the way / how I found out / what I did and left alone / what they do alone now" }
    }
  });
})();
