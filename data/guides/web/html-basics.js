(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the page of the club on the left (the parts in `on` are lit), the key and the voice on the right.
  const fr = (on, does, says, k = 'f-green', lit = 'f-yellow') => { const c = n => on.includes(n) ? lit : 'f-grey';
    return `${T(162, 22, 'the page, shortened', 'd-dim d-mid')}${T(526, 22, 'Oskar and his screen reader', 'd-dim d-mid')}${B(12, 34, 300, 230, 'f-none')}
    ${B(24, 44, 276, 26, c('nav'), ['Plots &#160; Open day &#160; Contact', s0])}${B(24, 78, 276, 28, c('h'), ['Lower Field Allotments', 'd-bold'])}
    ${B(24, 114, 276, 26, c('h'), ['Open day', 'd-bold d-small'])}${B(24, 146, 276, 26, c('list'), ['&#8226; gloves &#160; &#8226; bag &#160; &#8226; cup', s0])}
    ${B(24, 180, 276, 26, c('h'), ['Free plots', 'd-bold d-small'])}${B(24, 212, 100, 42, c('img'), ['photo', S])}${B(132, 212, 168, 42, c('table'), ['Plot 11 &#160; 100 m&#178; &#160; &#163;40', s0])}
    ${T(344, 62, 'he does', S)}${B(344, 70, 364, 46, 'f-blue', [does, 'd-text'])}${T(344, 146, 'he hears', S)}${B(344, 154, 364, 100, k, ...says)}`; };

  registerGuide('html-basics', {
    schema: 2,
    id: 'html-basics', track: 'web', order: 2, level: 'Easy',
    title: 'HTML basics: structure, text, links, images, lists and tables',
    concepts: ['html', 'semantics', 'accessibility'],
    verified: '2026-12-24',
    goal: 'A village allotment club wants a page of its own: a photo, the date of the open day, and a table of the plots that are still free. Vera, the secretary, writes it. Oskar, a member who cannot see, wants to use it as well. By the end of this guide you will be able to build such a page from the first line to the last. You will know why a page that looks right can still be useless for some people, how to write links, lists, pictures and tables properly, and how to check your work in two minutes.',
    question: ['HTML basics: structure, text, links, images, lists and tables.'],
    ask: [
      'What does **semantic HTML** mean, and why does it matter if the page looks the same without it?',
      'When do you use a link (`<a>`), and when a **`<button>`**?',
      'What belongs in the **`alt`** text of a picture, and when should it be empty?',
      'When is a **table** the right choice, and how do you make it understandable for everybody?'
    ],
    plain: 'I want to write a web page. How do I tell the browser what is a heading, what is a list and what is a link, and why should I not simply make things big and bold?',
    expects: [
      'That you choose an element by its **meaning** and not by its appearance.',
      'That you know what the browser gives you **for free** with the right element: keyboard, focus, a spoken role.',
      'That you can explain the difference between a **link and a button** in one sentence.',
      'That you write `alt` texts that **replace** the picture and do not describe the file.',
      'That you **check** a page with the keyboard and the headings, and not only by looking at it.'
    ],
    words: [
      ['HTML', 'The language in which you tell a browser what each part of a page **is**.'],
      ['Element', 'One part of a page, such as a heading or a list. Most consist of a start tag, content and an end tag.'],
      ['Tag', 'The mark in angle brackets. `<p>` opens a paragraph, and `</p>` closes it.'],
      ['Attribute', 'Additional information in the start tag, written as `name="value"`.'],
      ['Void element', 'An element without content and without an end tag, such as `<img>` or `<meta>`.'],
      ['Nesting', 'Putting one element inside another. The inner one must be closed first.'],
      ['DOM', 'The tree of objects that the browser builds from your HTML.'],
      ['Semantic', 'Concerned with meaning. `<nav>` says "here is the menu", and `<div>` says nothing.'],
      ['Screen reader', 'A program that reads the screen aloud. People who cannot see use it with the keyboard.'],
      ['Landmark', 'A large area of the page, such as the menu or the main part, to which a screen reader can jump.'],
      ['Alternative text', 'The text in `alt`. It takes the place of a picture that cannot be seen.'],
      ['Focus', 'The mark that shows which link or field the keyboard is acting on at the moment.'],
      ['Data table', 'A grid in which each value belongs to a row and to a column.'],
      ['Layout shift', 'When things on the page jump because something arrives late, for example a photo.']
    ],
    prereqs: [['page-load', 'what the browser does with your HTML file'], ['devtools', 'how to open the Elements panel and the console']],
    analogy: {
      title: 'the labels on the garden beds',
      paras: [
        'In a well-kept garden, each bed has a label: beans, onions, potatoes. A visitor who knows plants could do without them in summer. But in March, when everything is brown earth, the labels are the only thing that tells you what is where.',
        'HTML elements are these labels. If Vera makes a line big and bold, she has painted a stone in a nice colour. People who can see understand: this must be a heading. But the browser, the search engine and the screen reader of Oskar see only brown earth. With `<h1>`, she has put a label there: "this is the main heading". So first **put the right label in the right bed**, and paint afterwards with CSS.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 262', title: 'The same look, and two different pages',
        desc: 'Two columns with four rows. On the left everything is a div: the title, a menu entry, a list item and the photo. For each, the browser knows only that it is a box with text or a picture. On the right are the real elements h1, a, li and img with alt. For these the browser knows: main heading, link that the keyboard reaches, item one of three in a list, picture with a name.',
        caption: 'With CSS, both columns can **look exactly the same**. Only the right one can be understood without looking.',
        svg: `${T(180, 24, 'only boxes', 'd-title d-mid')}${T(540, 24, 'real elements', 'd-title d-mid')}${[
          ['&lt;div class="big"&gt;Lower Field Allotments', 'a box with text', '&lt;h1&gt;Lower Field Allotments', 'the main heading'],
          ['&lt;div class="menu"&gt;Plots', 'a box with text', '&lt;a href="/plots"&gt;Plots', 'a link, the keyboard can reach it'],
          ['&lt;div&gt;&#8226; gloves', 'a box with a dot and text', '&lt;li&gt;gloves', 'item 1 of 3 in a list'],
          ['&lt;div class="photo"&gt;', 'an empty box', '&lt;img alt="The shared greenhouse"&gt;', 'a picture with a name']
        ].map(([a, b, c, d], i) => `${B(12, 38 + i * 56, 336, 48, 'f-red', [a, M], [b, S])}${B(372, 38 + i * 56, 336, 48, 'f-green', [c, M], [d, S])}`).join('')}`
      },
      {
        id: 'tag', viewBox: '0 0 720 232', title: 'What an element is made of',
        desc: 'The link to the open day is taken apart. The start tag consists of the name a and the attribute href with the value /open-day. Then come the content, Open day, and the end tag. Below are two examples of nesting. In the right one, strong is closed before p. In the wrong one, p is closed first.',
        caption: 'Start tag, content, end tag. What is **opened last** must be **closed first**.',
        svg: `${B(12, 22, 296, 60, 'f-blue')}${B(24, 32, 50, 40, 'f-grey', ['&lt;a', M])}${B(82, 32, 180, 40, 'f-yellow', ['href="/open-day"', M])}${B(270, 32, 28, 40, 'f-grey', ['&gt;', M])}${B(320, 22, 190, 60, 'f-green', ['Open day', 'd-bold'])}${B(522, 22, 186, 60, 'f-blue', ['&lt;/a&gt;', M])}
          ${T(49, 102, 'name', S + ' d-mid')}${T(172, 102, 'attribute: name and value', S + ' d-mid')}${T(415, 102, 'content', S + ' d-mid')}${T(615, 102, 'end tag', S + ' d-mid')}${L('M12 120 H708')}
          ${B(12, 136, 560, 36, 'f-green', ['&lt;p&gt;Please bring &lt;strong&gt;gloves&lt;/strong&gt;&lt;/p&gt;', M])}${T(588, 159, 'well nested', 'd-good')}${B(12, 184, 560, 36, 'f-red', ['&lt;p&gt;Please bring &lt;strong&gt;gloves&lt;/p&gt;&lt;/strong&gt;', M])}${T(588, 207, 'crossed over', 'd-bad')}`
      },
      {
        id: 'areas', viewBox: '0 0 720 272', title: 'Areas and headings',
        desc: 'On the left a sketch of the page with four areas: header at the top with nav inside it, then main as the largest part, and footer at the bottom. On the right the headings as an indented list: h1 Lower Field Allotments, below it h2 Open day with h3 How to find us, then h2 How to get a plot, then h2 Free plots.',
        caption: 'The areas say **where** things are. The headings say **what** they are about, like a table of contents.',
        svg: `${T(180, 22, 'areas', 'd-dim d-mid')}${T(548, 22, 'headings', 'd-dim d-mid')}${B(12, 34, 336, 60, 'f-purple')}${T(26, 56, '&lt;header&gt;', M)}${B(130, 44, 204, 40, 'f-blue', ['&lt;nav&gt;', M])}${B(12, 102, 336, 110, 'f-green', ['&lt;main&gt;', M], ['what this page is about, once per page', S])}${B(12, 220, 336, 40, 'f-grey', ['&lt;footer&gt;', M])}
          ${[['h1', 'Lower Field Allotments', 0], ['h2', 'Open day', 1], ['h3', 'How to find us', 2], ['h2', 'How to get a plot', 1], ['h2', 'Free plots', 1]].map(([h, t, d], i) => { const x = 390 + d * 32, y = 34 + i * 46; return `${B(x, y, 40, 34, d === 0 ? 'f-yellow' : d === 1 ? 'f-orange' : 'f-grey', [h, M])}${T(x + 52, y + 22, t, d ? 'd-text' : 'd-bold')}`; }).join('')}`
      },
      {
        id: 'alt', viewBox: '0 0 720 282', title: 'What belongs in the alternative text?',
        desc: 'A question at the top: what is missing if the picture is missing? Three arrows lead to three answers. A piece of information: say it in a few words, for example alt The shared greenhouse. The way to somewhere, because the picture is a link: say where it leads, for example alt Map of the plots. Nothing, it is decoration: leave it empty, alt with two quotation marks. Below, in red: no alt at all. Some screen readers then read the file name, IMG_4821.jpg.',
        caption: 'Empty is a clear answer ("skip this"). **Missing** is no answer at all.',
        svg: `${B(180, 10, 360, 42, 'f-blue', ['What is missing without the picture?', 'd-bold'])}${A('M240 52 L130 82')}${A('M360 52 V82')}${A('M480 52 L590 82')}
          ${[['a piece of information', 'say it briefly', 'alt="The shared', 'greenhouse"'], ['the way somewhere', 'say where it leads', 'alt="Map of', 'the plots"'], ['nothing, it is decoration', 'leave it empty', 'alt=""', '']].map(([a, b, c, d], i) => B(12 + i * 236, 88, 224, 112, 'f-green', [a, 'd-bold'], [b, S], [c, M], ...(d ? [[d, M]] : []))).join('')}
          ${B(12, 220, 696, 48, 'f-red', ['no alt attribute: some screen readers read the file name, "IMG 4821 dot jpg"', 'd-text'])}`
      },
      {
        id: 'cell', viewBox: '0 0 720 252', title: 'How a cell finds its headings',
        desc: 'A table with three columns, Plot, Size and Fee per year, and three rows, plot 3, plot 11 and plot 19. The cell with 40 pounds is marked. One arrow comes from the column heading Fee per year, and another from the row heading Plot 11. On the right: with th one hears Plot 11, Fee per year, 40 pounds. With td only, one hears 40 pounds.',
        caption: 'Whoever sees the table looks up and to the left. `<th>` lets a program **do the same**.',
        svg: `${['Plot', 'Size', 'Fee per year'].map((h, i) => B(12 + i * 138, 22, 130, 42, 'f-yellow', [h, 'd-bold'])).join('')}${[['Plot 3', '50 m&#178;', '&#163;20'], ['Plot 11', '100 m&#178;', '&#163;40'], ['Plot 19', '125 m&#178;', '&#163;50']].map((r, j) => r.map((c, i) => B(12 + i * 138, 80 + j * 56, 130, 42, i === 0 ? 'f-yellow' : i === 2 && j === 1 ? 'f-green' : 'f-grey', [c, i === 0 ? 'd-bold' : 'd-text'])).join('')).join('')}
          ${A('M400 64 V130', '-good')}${A('M142 143 H284', '-good')}
          ${T(452, 40, 'with &lt;th&gt; one hears', 'd-dim')}${B(446, 50, 262, 60, 'f-green', ['"Plot 11, Fee per year, &#163;40"', 'd-text'])}${T(452, 150, 'only with &lt;td&gt; one hears', 'd-dim')}${B(446, 160, 262, 60, 'f-red', ['"&#163;40"', 'd-text'])}`
      }
    ],
    steppers: [{
      id: 'oskar', viewBox: '0 0 720 276', title: 'Oskar visits the page of the club',
      desc: 'Seven frames. On the left the page with menu, main heading, open day with a list, and free plots with a photo and a table. On the right what Oskar does and what he hears. He hears the title, jumps between the areas, lists the headings, enters the list, reaches the photo, and walks through the table. In the last frame the page is built from div only, and he hears one long text without any structure.',
      svg: `<g class="step-frame" data-caption="Step 1: Oskar opens the page. The first thing he hears is the title of the page. It is the same text that others see on the tab of the browser. Because the page says that it is in English, the voice speaks English.">${fr([], 'opens the page', [['"Lower Field Allotments,', 'd-text'], ['web page"', 'd-text'], ['from &lt;title&gt; and lang="en"', 'd-mono d-dim']])}</g>
        <g class="step-frame" data-caption="Step 2: he does not want to hear the menu on every page. So he asks for the areas of the page and jumps straight to the main part. This works because Vera has used nav and main.">${fr(['nav'], 'asks for the areas', [['"banner, navigation,', 'd-text'], ['main, content info"', 'd-text'], ['from &lt;header&gt; &lt;nav&gt; &lt;main&gt; &lt;footer&gt;', 'd-mono d-dim d-small']])}</g>
        <g class="step-frame" data-caption="Step 3: now he lets the program list the headings. In two seconds he knows what the page is about, just as others do at a glance. This is how many screen reader users look for something on a page.">${fr(['h'], 'asks for the headings', [['"1: Lower Field Allotments', s0], ['2: Open day', s0], ['3: How to find us', s0], ['2: How to get a plot', s0], ['2: Free plots"', s0]])}</g>
        <g class="step-frame" data-caption="Step 4: he goes to the open day and enters the list. He hears at once how many items there are. So he knows how long he has to listen, and that he has missed nothing.">${fr(['list'], 'enters the list', [['"list with 3 items:', 'd-text'], ['gloves, bag, cup"', 'd-text'], ['from &lt;ul&gt; and &lt;li&gt;', 'd-mono d-dim']])}</g>
        <g class="step-frame" data-caption="Step 5: he comes to the photo. He hears the text that Vera has written in alt. It says what matters about the picture for this page, and not that it is a picture taken in May.">${fr(['img'], 'reaches the photo', [['"image: the shared', 'd-text'], ['greenhouse"', 'd-text'], ['from alt', 'd-mono d-dim']])}</g>
        <g class="step-frame" data-caption="Step 6: in the table he moves from cell to cell. With each value he hears the heading of the column. Without these headings he would hear only numbers and would have to remember what they mean.">${fr(['table'], 'moves through the table', [['"Plot 11', 'd-text'], ['Size, 100 square metres', 'd-text'], ['Fee per year, 40 pounds"', 'd-text']])}</g>
        <g class="step-frame" data-caption="Step 7: the same page, built only from div. It looks the same. But there are no areas, no headings, no list and no table. Oskar can only listen from the beginning to the end, and he gives up.">${fr(['nav', 'h', 'img', 'list', 'table'], 'asks for the headings', [['"no headings"', 'd-bold'], ['everything is a &lt;div&gt;', 'd-mono d-dim'], ['nothing to jump to', S]], 'f-red', 'f-red')}</g>`
    }],
    bigPicture: [
      'HTML is not a programming language, and it is not a drawing program either. It is a way of **naming things**. "This is the main heading. This is a list with three items. This leads to another page."',
      { figure: 'two' },
      'Who reads these names? The browser, which makes a link clickable. The search engine, which looks for the heading. And programs that read the page aloud. Follow Oskar, who cannot see the page and uses the keyboard. The exact words differ from one screen reader to another, but the principle is the same.',
      { stepper: 'oskar' }
    ],
    stepsIntro: ['The page is `https://allotments.example/`. The club has 24 plots, and three of them are free. The open day is on Saturday 15 May 2027, from 14:00 to 17:00. If you want to join in, save the code in a file called `index.html` and open it with the browser. You do not need anything else.'],
    steps: [
      {
        title: 'learn to read one element',
        body: [
          'If you can read one element, you can read them all.',
          { figure: 'tag' },
          'The **start tag** says what begins here. The **end tag** has a slash and says that it ends here. The content stands in between. **Attributes** stand in the start tag and give more details. Here `href` says where the link leads.',
          'A few elements have no content, so they have no end tag either. A picture is one: `<img src="greenhouse.jpg" alt="The shared greenhouse">`.',
          'Elements may contain other elements. Close the inner one before the outer one. The browser never reports a mistake here. It guesses what you meant and repairs it silently, and sometimes it guesses wrong. If you put a list into a paragraph, for example, the browser ends the paragraph before the list. So if something looks strange, compare your file with the **Elements** panel.'
        ]
      },
      {
        title: 'give the file a clean frame',
        body: [
          'Every page begins with the same few lines. Each of them prevents a certain problem.',
          { table: { title: 'The frame, line by line', head: ['Line', 'What it says', 'What happens without it'], rows: [['`<!doctype html>`', 'Use today\'s rules', 'The browser imitates browsers from the 1990s, and sizes come out wrong'], ['`<html lang="en">`', 'This page is in English', 'A screen reader may read it with the wrong pronunciation'], ['`<meta charset="utf-8">`', 'This is how the letters are stored', '£ and é may turn into strange characters'], ['`<meta name="viewport" …>`', 'Use the real width of the phone', 'The phone shows a tiny desktop page'], ['`<title>`', 'The name of the page', 'The tab and the search result show an address instead']] } },
          'The file has two parts. In the `<head>` stands what belongs **to** the page but is not shown: the title, the character set, the links to CSS. In the `<body>` stands everything that people see.',
          'Write the title so that it makes sense in a row of twenty tabs. "Home" does not help anybody. "Open day, Lower Field Allotments" does.'
        ]
      },
      {
        title: 'divide the page into areas and headings',
        body: [
          'Vera could put everything into `<div>` boxes and name them with classes. But a class name is a private note, which only she understands. For the usual areas there are elements that every browser knows.',
          { figure: 'areas' },
          '`<header>` is the top of the page with the name of the club, and `<nav>` is a menu. `<main>` contains what is different on this page from all others, so there is only one of it. `<footer>` is the end, with the address and the legal notes. A `<div>` is still allowed. It is the right choice when you need a box **only for the design**.',
          'Then the headings. `<h1>` is the subject of the whole page, and there should be one. Each larger part gets an `<h2>`, and a part of a part gets an `<h3>`. Read them alone, one after the other. If the result sounds like a table of contents, they are right.',
          { callout: { kind: 'warn', paras: ['Choose the level of a heading by its place in the order, and never by its size. If an `<h2>` is too large for you, make it smaller with CSS. Do not jump from `<h2>` to `<h4>` because the letters look nicer.'] } }
        ]
      },
      {
        title: 'write text and lists that say what they are',
        body: [
          'Ordinary text belongs in `<p>`, one element for each paragraph. Empty lines in your file do not count: the browser turns any number of spaces and line breaks into one space.',
          'Inside a sentence, `<strong>` says "this is important", and `<em>` says "stress this word when you speak". Browsers show them as bold and italic, but that is only the default look. If you want bold letters without any meaning, that is a matter for CSS.',
          'As soon as several things of the same kind stand below each other, it is probably a list.',
          { table: { title: 'Which list?', head: ['Element', 'Use it when', 'On the club page'], rows: [['`<ul>` with `<li>`', 'the order does not matter', 'What to bring: gloves, bag, cup'], ['`<ol>` with `<li>`', 'the order matters', 'How to get a plot: write, visit, sign'], ['`<dl>` with `<dt>` and `<dd>`', 'each name has an explanation', 'Water: from April to October']], note: 'A quick test: mix up the items. If nothing is lost, it is a `<ul>`.' } },
          'Do not write dots or numbers by hand. The browser adds them, and it counts correctly even if you insert an item in the middle. A menu is a list as well, which is why you often see a `<ul>` inside a `<nav>`.',
          'For the date there is `<time datetime="2027-05-15T14:00">`. People read "Saturday 15 May, 14:00", and programs read the exact form.'
        ]
      },
      {
        title: 'choose between a link and a button',
        body: [
          'The rule fits into one sentence: **a link goes somewhere, and a button does something**.',
          'If there is a new address afterwards, it is a link: to another page, to a place on this page, to a file. If something changes on this page, it is a button: open the menu, send the form, show the map.',
          'Why not simply a `<div>` with a click? Because the browser gives you a lot for nothing. A link can be opened in a new tab, copied and saved. Both can be reached with the Tab key. Enter opens a link, and Enter or Space presses a button. A `<div>` can do none of this.',
          { table: { title: 'What can stand in `href`', head: ['`href`', 'Where it leads'], rows: [['`/open-day`', 'To a page of the same site, counted from the top'], ['`plots.html`', 'To a file in the same folder as the present page'], ['`#plots`', 'To the element with `id="plots"` on this page'], ['`https://council.example/`', 'To another site'], ['`mailto:vera@allotments.example`', 'Into the mail program'], ['`tel:+441632960123`', 'Into the telephone']] } },
          'The text of a link must make sense **alone**, because many people jump from link to link, or have all links listed. Ten times "click here" is no help. "Map of the plots (PDF, 2 MB)" is.'
        ]
      },
      {
        title: 'put in pictures that do no harm',
        body: [
          'An `<img>` needs `src`, the address of the file, and `alt`, the text that stands in for it. This text is not only for people who cannot see. It also appears when the photo does not arrive.',
          { figure: 'alt' },
          'Imagine reading the page to somebody on the telephone. What would you say when you come to the photo? "This is our greenhouse, which everybody may use." That is almost the `alt` text. You would not say "image of", and certainly not `IMG_4821.jpg`. And if you would say nothing at all, because it is only a pretty border of leaves, then `alt=""` is right.',
          'Always write `width` and `height` as well, with the real size of the file in pixels. The browser calculates the proportions from them and keeps the space free. Without them, the text jumps down as soon as the photo is there. In CSS you add `max-width: 100%; height: auto`, so that the picture still fits on a phone.',
          'For pictures far down on the page there is `loading="lazy"`. The browser then loads them only when they are nearly in view. Never use it for the first large picture, which would only arrive later.'
        ]
      },
      {
        title: 'use a table for values with two headings',
        body: [
          'The free plots have a size and a fee. Each value has **two** headings: "£40" belongs to plot 11 and to the fee. That is exactly the case for a `<table>`.',
          { figure: 'cell' },
          'A table is written row by row. `<tr>` is a row, `<td>` is a cell with a value, and `<th>` is a cell with a heading. `scope="col"` says "I am the heading of this column", and `scope="row"` says "of this row". `<caption>` gives the table its title.',
          'In simple tables, browsers can work out the direction without `scope`. Write it anyway. Some screen readers do not guess correctly.',
          'Never use a table only to put things side by side. CSS does that with grid and flexbox, and nobody has to listen to rows and columns that mean nothing.',
          'And on a phone? A wide table does not fit. Put it into a box that can be scrolled sideways, instead of making the letters tiny.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The check in two minutes' },
      { ordered: ['Put the mouse away. Can you reach and use everything with Tab, Enter and Space?', 'Read only the headings. Do they sound like a table of contents?', 'Read only the links. Does each one make sense alone?', 'Does every picture have an `alt`, even if it is empty?', 'Switch off the CSS, for example with a browser extension. Is the page still in the right order?', 'Send the page through the validator of the W3C.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: build the right elements into shared components, do not repair with ARIA what HTML can do, let tools check the simple things, and think of the pictures as weight.',
    staffPoints: [
      { title: 'Make the right way the easy way', body: [
        'Vera can remember all of this. In a company with forty developers, nobody can check each page. So the rules belong in the shared parts: a picture component that does not work without `alt`, and a table component that takes the headings as a separate list and always writes `<th scope>`.',
        { callout: { kind: 'version', paras: ['A shared component often does not know which heading level is right in its place. A new attribute, `headingoffset`, shifts all headings inside an element by a number of levels. Firefox and Safari have had it since December 2026, and Chrome and Edge do not have it yet. So for now, give the component the level as a setting.'] } }
      ] },
      { title: 'First HTML, then ARIA', body: [
        'ARIA attributes such as `role="button"` tell a screen reader what something is meant to be. But they change **only the announcement**. A `<div role="button">` still cannot be reached with Tab and does not react to Enter. You would have to add all of this yourself.',
        { callout: { kind: 'staff', paras: ['In a review I ask one question about each `role`: "Is there an element for this?" There usually is. I would use ARIA for things that HTML does not have, such as tabs, and for names, for example `<nav aria-label="Main">`.'] } }
      ] },
      { title: 'Let tools find the simple mistakes', body: [
        'A missing `alt`, a link without text, a jump from `<h2>` to `<h4>`: programs such as axe find these in a second, and they belong in the automatic checks before each release.',
        'But a program cannot judge whether `alt="photo"` helps anybody, or whether the headings make sense. So plan both: the tool for each change, and a person with a keyboard and a screen reader for each new kind of page.'
      ] },
      { title: 'Pictures are usually the weight of the page', body: [
        'All the text on the club page has a few kilobytes. One photo straight from a phone can have 4,000. For somebody in the field with a weak signal, this one line of HTML decides how long they wait.',
        'With `srcset` and `sizes` you offer the same picture in several widths, and the browser takes the one that fits the screen. That is worth doing for large pictures. For a small logo it is not.'
      ] }
    ],
    walks: [
      { label: 'index.html: the frame and the areas', lang: 'html',
        code: `<!doctype html>
<!-- index.html: the start page of the allotment club -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Lower Field Allotments</title>
  <link rel="stylesheet" href="/garden.css">
</head>
<body>
  <header>
    <nav aria-label="Main">
      <ul>
        <li><a href="/plots">Plots</a></li>
        <li><a href="/open-day">Open day</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <h1>Lower Field Allotments</h1>
    <p>We are 24 plots at the edge of the village. <strong>Three are free.</strong></p>
  </main>
  <footer id="contact">
    <address><a href="mailto:vera@allotments.example">Write to Vera</a></address>
  </footer>
</body>
</html>`,
        notes: [
          'The first lines are the frame from step 2. Copy them for every new page, and change the language and the title.',
          'The menu is a list inside a `<nav>`. `aria-label` gives it a name, which helps as soon as a page has a second menu, for example in the footer.',
          '`#contact` leads to the element with `id="contact"`. An `id` may exist only once on a page.',
          '`<address>` is meant for the contact details of the people responsible for the page, and not for just any address.'
        ] },
      { label: 'the open day: headings, lists, a link and a button', lang: 'html',
        code: `<!-- inside <main>, below the greeting -->
<h2>Open day</h2>
<p>
  <time datetime="2027-05-15T14:00">Saturday 15 May 2027, 14:00</time> to 17:00.
  Please bring:
</p>
<ul>
  <li>gloves</li>
  <li>bag</li>
  <li>cup</li>
</ul>
<h3>How to find us</h3>
<p>Behind the church, at the end of Mill Lane.</p>

<h2>How to get a plot</h2>
<ol>
  <li>Write to Vera.</li>
  <li>Visit us on the open day.</li>
  <li>Sign the agreement.</li>
</ol>

<p><a href="/plots.pdf">Map of the plots (PDF, 2 MB)</a></p>
<button type="button" id="show-water">Show the water taps</button>`,
        notes: [
          '"Please bring:" stands in a paragraph, and the list comes **after** it. A list inside a `<p>` is not allowed, and the browser would tear the paragraph apart.',
          'The map is a file with an address, so it is a link. Its text says what comes and how large it is.',
          'Showing the water taps changes something on this page, so it is a button. It still needs a script to do its work.'
        ] },
      { label: 'the free plots: a picture and a table', lang: 'html',
        code: `<!-- inside <main>, the last part -->
<h2 id="plots">Free plots</h2>
<img src="/greenhouse.jpg" alt="The shared greenhouse"
     width="1200" height="800">

<table>
  <caption>Plots that are free at the moment</caption>
  <thead>
    <tr>
      <th scope="col">Plot</th>
      <th scope="col">Size</th>
      <th scope="col">Fee per year</th>
    </tr>
  </thead>
  <tbody>
    <tr><th scope="row">Plot 3</th><td>50 m²</td><td>£20</td></tr>
    <tr><th scope="row">Plot 11</th><td>100 m²</td><td>£40</td></tr>
    <tr><th scope="row">Plot 19</th><td>125 m²</td><td>£50</td></tr>
  </tbody>
</table>`,
        notes: [
          'The picture has a text, a width and a height. The numbers describe the file, and CSS decides how large it appears.',
          '`<thead>` contains the row of headings and `<tbody>` the values.',
          'The first cell of each row is a `<th scope="row">`. Without it, one would hear "£40" and not know for which plot.',
          'The unit stands in each cell, so that a value still makes sense when somebody copies it.'
        ] },
      { label: 'check.js: a small test for the console', lang: 'js',
        code: `// check.js: paste it into the console of your page
const all = selector => [...document.querySelectorAll(selector)];

for (const h of all('h1, h2, h3, h4, h5, h6')) {
  const level = Number(h.tagName[1]);
  console.log('  '.repeat(level - 1) + level + ' ' + h.textContent.trim());
}

const vague = /^(here|click here|more|read more)$/i;
console.log('Pictures without alt:', all('img:not([alt])').length);
console.log('Links that say nothing:', all('a[href]').filter(a => vague.test(a.textContent.trim())).length);
console.log('Boxes with a click:', all('div[onclick], span[onclick]').length);`,
        notes: [
          'The first part prints the headings, indented by level. A jump, or a page without headings, is visible at once.',
          '`img:not([alt])` finds pictures without the attribute. Pictures with an empty `alt` are fine and are not counted.',
          'The last line finds only clicks that are written into the HTML. A click added by a script leaves no trace there, so test with the Tab key as well.',
          'On the club page all three counts are 0, and the headings are the five from the drawing in step 3.'
        ] }
    ],
    demos: [
      {
        title: 'Two pages that look the same',
        intro: 'Both versions really exist here. Switch between them: the picture does not change. Then ask the page a question, as a screen reader does.',
        markup: `<div class="demo-controls"><label>Version <select class="hb-kind"><option value="div">only div</option><option value="real">real elements</option></select></label><label>Question to the page <select class="hb-ask"><option value="heads">Which headings are there?</option><option value="links">Which links are there?</option><option value="lists">Which lists are there?</option><option value="areas">Which areas are there?</option><option value="tab">What can the Tab key reach?</option></select></label></div>
          <div class="demo-stage"><div class="hb-page"></div></div><p class="demo-readout hb-read" aria-live="polite"></p><ul class="hb-found"></ul>`,
        css: '.hb-page{border:1px solid #64748b;border-radius:8px;padding:12px 16px;max-width:460px}.hb-page .hb-menu{display:flex;gap:16px;list-style:none;margin:0 0 10px;padding:0}.hb-page .hb-menu>*{margin:0}.hb-page .hb-link{color:#93b4ff;text-decoration:underline;cursor:pointer}.hb-page .hb-big{font-size:1.35rem;font-weight:700;margin:0 0 6px;line-height:1.3}.hb-page .hb-mid{font-size:1.05rem;font-weight:700;margin:10px 0 4px;line-height:1.3}.hb-page .hb-list{margin:0 0 10px;padding:0;list-style:none}.hb-page .hb-list>*{margin:2px 0}.hb-page .hb-list>*::before{content:"\\2022\\00a0\\00a0"}.hb-page .hb-press{display:inline-block;background:#1d4ed8;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-family:inherit;font-size:1rem;font-weight:600;line-height:1.4;cursor:pointer}:root[data-theme="light"] .hb-page .hb-link{color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), page = $('.hb-page');
          function build(real) {
            const t = (tag, attrs, ...kids) => G.el(real ? tag : 'div', attrs, ...kids);
            const link = name => real ? G.el('li', {}, G.el('a', { class: 'hb-link', href: '#', onclick: e => e.preventDefault() }, name)) : G.el('div', { class: 'hb-link' }, name);
            const menu = t('ul', { class: 'hb-menu' }, ['Plots', 'Open day', 'Contact'].map(link));
            G.put(page, real ? G.el('nav', { 'aria-label': 'Allotment club' }, menu) : menu, t('h4', { class: 'hb-big' }, 'Lower Field Allotments'), t('h5', { class: 'hb-mid' }, 'Open day: please bring'),
              t('ul', { class: 'hb-list' }, ['gloves', 'bag', 'cup'].map(x => t('li', {}, x))), real ? G.el('button', { type: 'button', class: 'hb-press' }, 'Show the water taps') : G.el('div', { class: 'hb-press' }, 'Show the water taps'));
          }
          const find = { heads: ['h1,h2,h3,h4,h5,h6', 'headings', n => 'level ' + n.tagName[1] + ': ' + n.textContent], links: ['a[href]', 'links', n => n.textContent], lists: ['ul,ol', 'lists', n => 'a list with ' + n.children.length + ' items'], areas: ['nav,main,header,footer', 'areas', n => 'navigation: ' + n.getAttribute('aria-label')], tab: ['a[href],button', 'places for the Tab key', n => (n.tagName === 'A' ? 'link: ' : 'button: ') + n.textContent] };
          function ask() { const [sel, name, say] = find[$('.hb-ask').value], hits = [...page.querySelectorAll(sel)]; G.put($('.hb-read'), hits.length ? 'Found: ' + hits.length + '.' : 'No ' + name + ' found, although you can see them.'); G.put($('.hb-found'), hits.map(n => G.el('li', {}, say(n)))); }
          $('.hb-kind').addEventListener('change', e => { build(e.target.value === 'real'); ask(); }); $('.hb-ask').addEventListener('change', ask);
          build(false); ask();
        },
        read: 'The answers come from the page itself and are not written down beforehand. The real version uses `<h4>` and `<h5>`, because it stands inside this guide. Try the Tab key in both versions, too: in the first one the focus jumps over the whole page.'
      },
      {
        title: 'Walk through the table without seeing it',
        intro: 'Move from cell to cell, and read only the line at the bottom. That is all that Oskar gets. Then switch the headings to `td`.',
        markup: `<div class="demo-controls"><label>The headings are <select class="ht-kind"><option value="th">th with scope</option><option value="td">td in bold</option></select></label><button type="button" class="ht-left">Left</button><button type="button" class="ht-right">Right</button><button type="button" class="ht-up">Up</button><button type="button" class="ht-down">Down</button></div>
          <div class="demo-stage"><table class="ht-table"></table></div><p class="demo-readout ht-read" aria-live="polite"></p>`,
        css: '.ht-table .ht-bold{font-weight:700}.ht-table .is-here{outline:3px solid #fbbf24;outline-offset:-3px}:root[data-theme="light"] .ht-table .is-here{outline-color:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s), data = [['Plot', 'Size', 'Fee per year'], ['Plot 3', '50 m²', '£20'], ['Plot 11', '100 m²', '£40'], ['Plot 19', '125 m²', '£50']]; let r = 1, c = 1; const table = $('.ht-table');
          function build() { const th = $('.ht-kind').value === 'th'; G.put(table, G.el('caption', {}, 'Free plots'), G.el('tbody', {}, data.map((row, i) => G.el('tr', {}, row.map((x, j) => i && j ? G.el('td', {}, x) : th ? G.el('th', { scope: i ? 'row' : 'col' }, x) : G.el('td', { class: 'ht-bold' }, x)))))); }
          function say(way) {
            const cell = table.rows[r].cells[c], col = table.rows[0].cells[c], row = table.rows[r].cells[0], parts = [cell.textContent];
            if (way !== 'down' && r > 0 && col.tagName === 'TH') parts.unshift(col.textContent); if (way !== 'across' && c > 0 && row.tagName === 'TH') parts.unshift(row.textContent);
            table.querySelectorAll('.is-here').forEach(x => x.classList.remove('is-here')); cell.classList.add('is-here'); G.put($('.ht-read'), '“' + parts.join(', ') + '”');
          }
          function go(dr, dc) { const a = Math.min(3, Math.max(0, r + dr)), b = Math.min(2, Math.max(0, c + dc)); if (a === r && b === c) { G.put($('.ht-read'), '“edge of the table”'); return; } r = a; c = b; say(dc ? 'across' : 'down'); }
          [['left', 0, -1], ['right', 0, 1], ['up', -1, 0], ['down', 1, 0]].forEach(([n, a, b]) => $('.ht-' + n).addEventListener('click', () => go(a, b)));
          $('.ht-kind').addEventListener('change', () => { build(); say('start'); }); build(); say('start');
        },
        read: 'Many screen readers announce a heading only when it changes: the column when you move sideways, and the row when you move up or down. The demo imitates this. With `td`, only the bare values are left, although the table looks almost the same.'
      }
    ],
    mistakes: [
      { wrong: 'It looks right, so the HTML is right.', right: 'A page made only of `<div>` can look perfect. Test it with the Tab key and read only the headings.' },
      { wrong: 'I use `<h4>` here, because `<h2>` is too big.', right: 'The level says where the part belongs. The size is set with CSS.' },
      { wrong: 'A `<div>` with a click is the same as a button.', right: 'It cannot be reached with the keyboard, does not react to Enter, and is not announced as a button.' },
      { wrong: 'For decoration I simply leave `alt` out.', right: 'Write `alt=""`. That means "skip this". If it is missing, some screen readers read the file name.' },
      { wrong: 'Tables are out of date and should not be used any more.', right: 'They are wrong for layout and right for data. If each value has a row heading and a column heading, use a table.' },
      { wrong: 'The browser shows no error, so my HTML has none.', right: 'Browsers never complain about HTML. They repair it silently. Use the validator, and compare with the Elements panel.' },
      { wrong: 'The automatic test is green, so the page is accessible.', right: 'A tool sees that there is an `alt`, but not whether it helps. Also use the page once with the keyboard alone.' }
    ],
    say: [
      'Semantic HTML means that I choose elements by what the content is and not by how it should look. A heading is an h1 or h2, a menu is a nav, and a list is a list. The look comes from CSS.',
      'The advantage is that the browser gives me a lot for free. Links and buttons work with the keyboard, screen readers can jump between areas and headings, and search engines understand the page. With a div I would have to rebuild all of this by hand.',
      'I use a link when the user goes somewhere and there is an address, and a button when something happens on the page. Pictures get an alt text that replaces the picture, or an empty alt if they are decoration, plus width and height so that nothing jumps.',
      'A table is right when each value belongs to a row and a column. Then I use th with scope and a caption. In the end I check the page with the keyboard, read only the headings, and run an automatic test such as axe.'
    ],
    follow: [
      ['When is a `<div>` right?', 'When I need a box only for the design, for example to put two things side by side, and it has no meaning of its own. My test is whether I could give the box a sensible heading. If I can, a `<section>` or an `<article>` is probably better.'],
      ['Is it bad to have several `<h1>` on a page?', 'The HTML standard allows it, but it is not recommended. For people who list the headings, one `<h1>` clearly says what the page is about. In an app with shared components it can happen by accident, so I would give components the level from outside.'],
      ['Should external links open in a new tab?', 'As a rule, no. People can do this themselves if they want to, but they cannot prevent it, and the back button stops working for them. An exception is a page on which something would be lost, for example a half-completed form. Then I say so in the link text. The old security problem is solved: `target="_blank"` now behaves like `rel="noopener"`.'],
      ['What does semantic HTML do for search engines?', 'It helps them to understand the page: the title, the headings, the link texts and the `alt` texts are all clues. But nobody outside knows exactly how much each of these counts, so I would not promise a better place in the results. My reason would be the people who cannot use the page otherwise.'],
      ['How do you deal with a wide table on a phone?', 'The simplest way is a box around it with `overflow-x: auto`, so that only the table scrolls. It should be reachable with the keyboard, so I give it `tabindex="0"` and a name. Turning each row into a card looks nicer, but I would do that only if I can test it with a screen reader.']
    ],
    quiz: [
      ['A line of text opens the list of water taps on the same page. Link or button?', 'A button. Something happens on this page, and there is no new address.'],
      ['The logo of the club is a link to the start page. What belongs in its `alt`?', 'Where the link leads, for example "Lower Field Allotments, start page". The look of the logo does not matter here.'],
      ['The page has `<h1>`, then `<h2>`, then `<h4>`. What is wrong?', 'A level is missing. Somebody who hears the headings wonders which `<h3>` they have missed. Make it an `<h3>`, and set the size with CSS.'],
      ['Vera writes 1., 2. and 3. by hand in front of three paragraphs. What does she lose?', 'The list. Nobody is told that there are three items, and if she inserts a step, she has to count again. `<ol>` does both.'],
      ['The photo has `alt` but no `width` and `height`. What do visitors with a slow connection notice?', 'The text jumps down when the photo arrives. The browser did not know how much space it should keep free.'],
      ['You read in the file `<p>Bring: <ul>…</ul></p>`. What do you find in the Elements panel?', 'The paragraph ends before the list, and an empty paragraph follows it. A list is not allowed inside a `<p>`, and the browser has repaired it.'],
      ['The opening hours have seven lines, with a day and a time in each. Table or list?', 'Both can be justified. A table with the headings "Day" and "Open" is clear, and a `<dl>` with pairs works too. Seven `<div>` lines would be wrong.']
    ],
    takeaways: [
      'HTML names things. CSS decides how they look.',
      'Every page needs the doctype, `lang`, `charset`, the viewport line and a good title.',
      'Areas such as `<nav>` and `<main>`, and headings without gaps, let people jump around a page.',
      'A link goes somewhere, and a button does something.',
      'The `alt` text replaces the picture. For decoration it is empty, but it is never missing.',
      '`width` and `height` keep the space free, so that nothing jumps.',
      'Use a table when each value has two headings, and mark them with `<th scope>`.',
      'Browsers repair wrong HTML without a word, so check your page with a validator and the keyboard.'
    ],
    related: ['html-forms', 'css-basics', 'accessibility-basics', 'page-load', 'semantic-html-landmarks'],
    staff: [
      'Build the right elements into shared components, so that nobody has to remember them.',
      'Use ARIA only for what HTML does not have. A role changes the announcement and not the behaviour.',
      'Let tools check each change, and let a person with a keyboard check each new kind of page.',
      'Offer large pictures in several sizes, because they are usually the heaviest part of the page.'
    ],
    sources: [
      ['MDN: HTML elements', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements'],
      ['MDN: The heading elements', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements'],
      ['MDN: The img element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img'],
      ['MDN: The th element and scope', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/th'],
      ['W3C: An alt decision tree', 'https://www.w3.org/WAI/tutorials/images/decision-tree/']
    ],
    portal: {
      good: [
        'Choose elements by meaning: one `<h1>`, headings without gaps, `<nav>` and `<main>` for the areas, real lists. The browser then provides keyboard, focus and announcements for free.',
        'A link goes somewhere, and a button does something. Pictures need `alt`, `width` and `height`, and data tables need `<th scope>` and a `<caption>`.'
      ],
      code: { lang: 'html', tags: ['html', 'semantics', 'accessibility'], src: '<main>\n  <h1>Lower Field Allotments</h1>\n  <img src="/greenhouse.jpg" alt="The shared greenhouse" width="1200" height="800">\n  <h2>Free plots</h2>\n  <table>\n    <caption>Plots that are free at the moment</caption>\n    <thead><tr><th scope="col">Plot</th><th scope="col">Fee per year</th></tr></thead>\n    <tbody><tr><th scope="row">Plot 11</th><td>£40</td></tr></tbody>\n  </table>\n</main>' }
    }
  });
})();
