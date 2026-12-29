(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('beh-hr-salary-round', {
    schema: 3,
    id: 'beh-hr-salary-round',
    track: 'behavioural',
    order: 16,
    level: 'Medium',
    title: 'The HR round: why you are leaving, notice period, salary and the offer',
    concepts: ['behavioural', 'negotiation', 'job search'],
    verified: '2026-12-29',
    goal: 'After this guide you can answer the usual HR questions calmly, give salary expectations as a researched range, compare offers by their full value, and ask for more politely.',
    ask: ['**Why** do you want to leave your current job?', 'What is your **current** and **expected** salary (or CTC)?', 'What is your **notice period**?', 'How do you **respond** to an offer that is lower than you hoped?'],
    plain: 'The technical rounds went well. Now HR asks for my expected salary, and I am scared that a high number loses the offer and a low number costs me for years. What do I say?',
    start: {
      know: 'You know your own current pay, notice period and what you want from the next job.',
      need: 'The HR round is a **business conversation**, not a test. Prepare three things before it: a researched **range**, your **reasons** for moving, and the **non-salary** things that matter to you.'
    },
    words: [
      ['CTC', 'Cost to company: the total yearly cost of employing you, used in India. It often includes parts you do not get as monthly pay.'],
      ['Fixed and variable pay', 'Fixed pay comes every month. Variable pay, such as a bonus, depends on results and may not be paid in full.'],
      ['Equity', 'Shares or stock units that vest over years, for example over four years with a one-year cliff.'],
      ['Range', 'Your expectation as a span with a researched floor, such as 28 to 32 lakh, instead of one number.'],
      ['Counter-offer', 'Your polite reply to an offer, asking for a change and giving a reason.']
    ],
    big: [
      { figure: 'flow' },
      'Every answer in this round should be **true, short and forward-looking**. You are explaining why this move makes sense, for both sides.'
    ],
    lesson: [
      {
        title: 'Why are you leaving?',
        body: [
          'Talk about what you are going **towards**, not what you are running from. Keep it to two sentences, and never criticise your current team or manager.',
          { table: { title: 'Same reason, two ways', head: ['Running from', 'Moving towards'], rows: [['"My manager never listens."', '"I want a team where frontend architecture is part of the planning, and this role owns the design system."'], ['"The pay is bad."', '"I am looking for a role with more scope, and I expect the pay to match that."'], ['"I am bored."', '"I have built three similar dashboards. I want to work on performance at a larger scale."']] } },
          { think: { q: 'You were laid off. How do you say it?', a: 'Plainly and briefly: "My team was part of a layoff in October." Then move to what you are looking for. It is common and needs no defence.' } }
        ]
      },
      {
        title: 'Salary expectations',
        body: [
          { word: ['Range', 'Research the market for the role, level and city. Pick a range whose lower end you would happily accept, and give it with a reason.'] },
          { word: ['CTC', 'When you talk about money, say which parts you mean. "28 lakh CTC" can hide a large variable part or one-time bonuses.'] },
          { lines: { title: 'A calm answer', lang: 'text', rows: [
            ['"Based on the scope of this role and what I see in the market,"', 'A reason, not a wish.'],
            ['"I am looking at 28 to 32 lakh fixed,"', 'A range, and which part.'],
            ['"and I am open on the split if the total is right."', 'Room to talk.'],
            ['"Could you share the band for this role?"', 'Ask for their number too.']
          ] } },
          { think: { q: 'HR insists on one number. What now?', a: 'Give the middle or upper part of your range, with the reason again. The number you say first often becomes the anchor, so do not go lower than you mean.' } }
        ]
      },
      {
        title: 'Compare offers by full value',
        body: [
          { word: ['Fixed and variable pay', 'Compare what you will very likely receive in a year: fixed pay, the variable part you can expect, benefits, and equity spread over its vesting time.'] },
          { word: ['Equity', 'Shares in a private company may be worth much less than they look. Value them carefully, and ask about the vesting schedule and any cliff.'] },
          { play: { id: 'compare', title: 'Try it: two offers side by side', task: 'Change the expected bonus payout of offer B to 50 percent. Which offer is better now?', js: "const offers = [\n  { name: 'A', fixed: 2600000, variable: 300000, payout: 0.8, joining: 0, equityPerYear: 0 },\n  { name: 'B', fixed: 2400000, variable: 400000, payout: 0.9, joining: 200000, equityPerYear: 250000 },\n];\nconst lakh = n => (n / 100000).toFixed(1) + ' lakh';\n\nfor (const o of offers) {\n  const year1 = o.fixed + o.variable * o.payout + o.joining + o.equityPerYear;\n  const later = o.fixed + o.variable * o.payout + o.equityPerYear;\n  console.log(o.name, 'year 1:', lakh(year1), '| later years:', lakh(later));\n}" } },
          'Look beyond money too: the team, the manager, growth, notice period, office days, and on-call. A slightly lower offer with a much better team is often the better choice.',
          { think: { q: 'Why separate year 1 from later years?', a: 'A joining bonus is paid once. An offer that looks better in year 1 can be worse from year 2.' } }
        ]
      },
      {
        title: 'Notice period and other questions',
        body: [
          { list: ['**Notice period:** state it exactly, and whether it can be shortened or bought out. Do not promise a date you cannot keep.', '**Other offers:** you can say you have other processes going. Share numbers only if you want to and they are true.', '**Joining date:** count your notice, plus a short break if you want one.', '**Background check:** your past dates and titles must match what you wrote. Never inflate them.'] },
          { think: { q: 'HR asks you to join in two weeks, but your notice is 60 days. What do you say?', a: 'The truth: "My notice is 60 days. I can ask about an early release, but I cannot promise it." Then ask whether they can wait.' } }
        ]
      },
      {
        title: 'Responding to the offer',
        body: [
          { word: ['Counter-offer', 'Thank them, say you are excited, and ask for a specific change with a reason. Then stop talking and let them answer.'] },
          { stepper: 'counter' },
          { play: { id: 'ask', title: 'Try it: build your counter', task: 'Change `target` and `reason` to your own. Is the message under 80 words?', js: "const offer = 2600000, target = 2900000;\nconst reason = 'the scope of owning the design system and my experience with performance work';\nconst lakh = n => (n / 100000).toFixed(0) + ' lakh';\n\nconst message = `Thank you for the offer. I am excited about the role and the team. ` +\n  `Based on ${reason}, I was hoping for a fixed pay of ${lakh(target)}. ` +\n  `If we can get closer to that, I am ready to accept.`;\n\nconsole.log(message);\nconsole.log(message.split(/\\s+/).length, 'words; asking for', Math.round((target - offer) / offer * 100) + '% more');" } },
          { think: { q: 'They say the fixed pay cannot move. What else can you ask for?', a: 'A joining bonus, an earlier review, more equity, a better title, extra leave or remote days. Ask for one or two, not all of them.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Get it in writing', body: [
        'Before you resign, have the written offer letter, with the pay split, joining date and title. A spoken offer can change.'
      ] },
      { title: 'Saying no politely', body: [
        'If you decline, thank them and say briefly why. "I accepted a role closer to my long-term goals." The industry is small, and you may apply again.'
      ] }
    ],
    walk: [
      'A full HR conversation, short version:',
      { lines: { title: 'HR round', lang: 'text', rows: [
        ['Why leave? "I want to own frontend architecture at a larger scale."', 'Towards, not away from.'],
        ['Current? "24 lakh CTC, of which 21 is fixed."', 'True, and split clearly.'],
        ['Expected? "28 to 32 lakh fixed, based on the scope and the market."', 'A range with a reason.'],
        ['Notice? "60 days. I can ask about early release."', 'Exact and honest.'],
        ['Offer? "Thank you. Could we get the fixed pay to 29?"', 'Grateful, specific, then silent.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Criticising your current employer.', right: 'Say what you are moving towards.' },
      { wrong: 'One number with no reason.', right: 'A researched range, with the part of pay you mean.' },
      { wrong: 'Comparing offers by the headline CTC.', right: 'Compare fixed, expected variable, one-time and equity per year.' },
      { wrong: 'Inflating your current pay or dates.', right: 'Be exact. Background checks will find it.' },
      { wrong: 'Resigning before the written offer.', right: 'Get the letter first, then resign.' }
    ],
    say: [
      'I am looking for a role where I own frontend architecture at a larger scale, which is what this team is doing with the design system.',
      'Based on that scope and the market, I am looking at 28 to 32 lakh fixed, and I am open on the split. Could you share the band for this role? My notice period is 60 days, and I can ask about an early release.',
      'Thank you for the offer, I am excited about it. Based on the scope, I was hoping for 29 lakh fixed. If we can get closer to that, I am ready to accept.'
    ],
    follow: [
      ['Should you ever accept on the spot?', 'You can, but asking for a day or two to review the letter is normal and rarely hurts.'],
      ['Is it rude to negotiate?', 'No. A polite, reasoned request is expected in most companies.'],
      ['What if they ask for payslips?', 'Many companies in India do. Only state what your payslips will show.'],
      ['How do you handle a counter-offer from your current company?', 'Think about why you wanted to leave. More money rarely fixes those reasons.']
    ],
    quiz: [
      ['How do you answer "why leave?"', 'With what you are moving towards, in two sentences.'],
      ['How do you give salary expectations?', 'As a researched range, saying which part of pay you mean.'],
      ['Why split year 1 from later years?', 'One-time bonuses inflate year 1.'],
      ['What should a counter-offer include?', 'Thanks, a specific number, and a reason.'],
      ['When do you resign?', 'After the written offer letter.'],
      ['What can you ask for when fixed pay is capped?', 'A joining bonus, equity, an early review, title or leave.']
    ],
    takeaways: [
      'Moving towards, never running from.',
      'A researched range with a reason.',
      'Compare offers by what you will really receive.',
      'Be exact about pay, dates and notice.',
      'Counter politely, then get it in writing.'
    ],
    figures: [
      {
        id: 'flow', viewBox: '0 0 360 120', title: 'The HR round in order',
        desc: 'Reasons for leaving, current and expected pay, notice period, then the offer and your response.',
        caption: 'Prepare each box before the call.',
        svg: `${B(5, 30, 80, 60, 'f-blue', 'why', 'leave')}${A('M88 60 H96')}${B(98, 30, 80, 60, 'f-yellow', 'pay', 'range')}${A('M181 60 H189')}${B(191, 30, 76, 60, 'f-grey', 'notice')}${A('M270 60 H278')}${B(280, 30, 75, 60, 'f-green', 'offer', 'counter')}`
      }
    ],
    steppers: [
      {
        id: 'counter', viewBox: '0 0 360 120', title: 'A polite counter-offer',
        desc: 'Thank them, ask for a specific change with a reason, then wait for their answer.',
        svg: frames([
          ['Thank them and say you are excited about the role.', `${B(20, 30, 320, 60, 'f-green', 'thanks', 'and real interest')}`],
          ['Ask for one specific change, with a reason based on the role.', `${B(20, 30, 320, 60, 'f-yellow', 'the ask', '29 lakh fixed, because of the scope')}`],
          ['Say what happens if they meet you: "If we can get closer, I am ready to accept."', `${B(20, 30, 320, 60, 'f-blue', 'the close')}`],
          ['Stop talking. Let them answer, even if there is a pause.', `${B(20, 30, 320, 60, 'f-grey', 'wait')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['beh-tell-me-about-yourself', 'the opening of the interview']],
    related: ['beh-questions-to-ask', 'beh-strengths-weaknesses', 'beh-proudest-project'],
    staff: [
      'At senior levels, negotiate scope and title as well as pay, because they shape the next move.',
      'Ask how levels and promotions work before you accept.',
      'Keep a record of offers and your reasons, to decide calmly.'
    ],
    sources: [
      ['Indeed: How to answer your expected CTC', 'https://in.indeed.com/career-advice/interviewing/how-to-answer-your-expected-ctc'],
      ['Indeed: How to negotiate salary after a job offer', 'https://indeed.com/career-advice/pay-salary/salary-negotiation-tips'],
      ['Indeed: Negotiating a job offer, when to accept, decline or counter', 'https://www.indeed.com/career-advice/starting-new-job/negotiating-a-job-offer']
    ],
    portal: {
      good: ['Why leave: what you move towards, briefly; expectations: a researched range with a reason and which part of pay; notice: exact and honest.', 'Compare offers by fixed, expected variable, one-time and equity per year, plus team and growth; counter with thanks, a specific number and a reason, then get the written letter before resigning.'],
      code: { lang: 'text', tags: ['behavioural', 'negotiation'], src: 'thanks -> specific ask + reason -> close -> wait' }
    }
  });
})();
