(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: our page and our server on the left, the partner's on the right, one message in between.
  const fr = (page, box, srv, psrv, msg, dir, line, k = 'd-dim') => `${B(14, 14, 210, 54, 'f-blue', ['our checkout', 'd-bold d-small'], [page, S])}${B(496, 14, 210, 54, 'f-yellow', ['partner, in the box', 'd-bold d-small'], [box, S])}${B(14, 88, 210, 54, 'f-green', ['our server', 'd-bold d-small'], [srv, S])}${B(496, 88, 210, 54, 'f-yellow', ['partner server', 'd-bold d-small'], [psrv, S])}${dir === 'r' ? A('M224 41 H492') : dir === 'l' ? A('M496 41 H228') : dir === 's' ? A('M496 115 H228', '-good') : ''}${msg ? T(360, dir === 's' ? 104 : 30, msg, M + ' d-mid') : ''}${T(360, 172, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-partner-remote-checkout-sandbox', {
    schema: 2,
    id: 'mfe-partner-remote-checkout-sandbox', track: 'design', order: 33, level: 'Hard',
    title: 'Load a partner-built remote into checkout without handing over your origin',
    concepts: ['microfrontends', 'security', 'iframe', 'architecture'],
    verified: '2026-12-25',
    goal: 'Hollow Oak sells violins. In the checkout, customers are to be offered insurance for their instrument, by a partner called Safe Strings. The partner sent a line of code: "Just put this script in, it takes five minutes." Seraphine nearly did. With this line, a foreign company would have been able to read each card number and each address, from then on, without anybody at Hollow Oak noticing. By the end of this guide you will be able to let a partner into your checkout with a box of its own, talk to it over a narrow line, and never rely on what it says.',
    question: ['A partner wants to show a part of its own in your checkout, such as insurance or paying by instalments. It is built and released by the partner. How do you include it without giving the partner access to your page, your customers and your data?'],
    ask: [
      'What can a **script** by the partner do on your page?',
      'What does `sandbox` really forbid, and which combination makes it **useless**?',
      'The box sends "**insured**". Do you believe it?',
      'The partner is **down**. Can people still buy a violin?'
    ],
    plain: 'You want to show something by another company in the most sensitive place of your shop. How do you do this so that the other company sees only what it needs, and cannot break or change anything?',
    expects: [
      'That you say **no** to a foreign script in the checkout, and can explain it in one sentence.',
      'That you know an **iframe on another domain** as a real wall.',
      'That each message is checked: **from whom**, and **what**.',
      'That the contract is concluded between the **servers**, not in the browser.',
      'That the checkout works **without** the partner too.'
    ],
    words: [
      ['Origin', 'Scheme, host and port together, such as `https://checkout.hollowoak.example`. The browser separates pages by it.'],
      ['iframe', 'A page inside of a page, with its own window.'],
      ['`sandbox`', 'A list on an iframe of what it may do. What is not on it is forbidden.'],
      ['`postMessage`', 'The only way in which two pages of different origins may talk to each other in the browser.'],
      ['`MessageChannel`', 'A private line with two ends. Whoever has no end hears nothing.'],
      ['Ticket', 'In this guide: a small signed note for the partner, valid for one order and ten minutes.'],
      ['Signature', 'A checksum that only somebody who knows the secret can calculate.'],
      ['Webhook', 'A message from server to server: "something has happened".'],
      ['CSP', 'Content Security Policy: a header that says from where the page may load something.'],
      ['Supply chain', 'All the foreign code that you deliver. If one supplier is attacked, you are too.'],
      ['PCI DSS', 'The rules for everybody who has to do with card data.']
    ],
    prereqs: [['mfe-auth-bff-step-up', 'what a script in the page can do'], ['mfe-fault-isolation-degradation', 'when a part is missing'], ['supply-chain-third-party-sri', 'foreign scripts']],
    analogy: {
      title: 'the kiosk in the hall',
      paras: [
        'An insurance company would like to sell policies in your shop. You could give its employee a key and say "make yourself at home". Then the employee stands behind the till, sees every card and hears every address. Not because of bad intentions. But you no longer know who else has this key.',
        'Or you put up a kiosk in the hall, with a door of its own to the street. It has a counter with a hatch. You pass a slip of paper through: "violin, £480". Out comes a slip: "please make the window a little larger". You read each slip, and whatever is not on your list you throw away. And whether a policy was really taken out you do not learn at the hatch, but by registered letter from the insurance company to your office.'
      ]
    },
    figures: [
      {
        id: 'rights', viewBox: '0 0 720 214', title: 'What a script gets, and what a box gets',
        desc: 'Two columns. Script or remote in the page: reads each key press in the card field, reads name and address, sends requests with the cookie of the customer, changes the total, and next week a different code comes from the same address. Iframe on its own domain: sees its own box, gets the slip with order and amount, can do nothing with our page.',
        caption: 'It makes no difference whether it is a `<script>`, a package or a remote by Module Federation. If it runs in your page, it has **all** the rights of your page.',
        svg: `${B(14, 14, 338, 186, 'f-red', ['script or remote in our page', 'd-bold d-small'], ['reads every key in the card field', R], ['reads name, address, basket', R], ['sends requests as the customer', R], ['can change the total', R], ['tomorrow the file is another one', S])}${B(368, 14, 338, 186, 'f-green', ['iframe on another domain', 'd-bold d-small'], ['sees only its own box', R], ['knows only the slip:', R], ['order o7, £480', M], ['cannot touch our page', R], ['tomorrow it is still only a box', S])}`
      },
      {
        id: 'checks', viewBox: '0 0 720 208', title: 'Three questions for each first message',
        desc: 'A message arrives. Question one: is the origin exactly that of the partner? Question two: does it come from exactly our box? Question three: is it a word that we know, with a sensible value? Only then something happens. Each no: ignore silently.',
        caption: 'The browser writes `origin` and `source`, nobody can forge them. The **content** can say anything at all.',
        svg: `${B(14, 60, 120, 60, 'f-yellow', ['a message', R], ['arrives', R])}${A('M134 90 H160')}${[['who?', 'event.origin', 164], ['from our box?', 'event.source', 344], ['a word we know?', 'allowed list', 524]].map(([a, b, x], i) => `${B(x, 60, 150, 60, 'f-blue', [a, 'd-bold d-small'], [b, M])}${i < 2 ? A(`M${x + 150} 90 H${x + 176}`, '-good') : A(`M${x + 150} 90 H${x + 172}`, '-good')}${A(`M${x + 75} 120 V152`, '-bad')}`).join('')}${T(420, 176, 'no: ignore, say nothing', 'd-bad d-small d-mid')}${T(420, 34, 'yes, yes, yes: only then does something happen', 'd-good d-small d-mid')}`
      },
      {
        id: 'sandbox', viewBox: '0 0 720 226', title: 'What is on the list of the sandbox',
        desc: 'Allowed: allow-scripts, allow-forms, allow-same-origin because the partner keeps its own origin on another domain. Not on the list: allow-top-navigation, allow-popups, allow-downloads, allow-modals. Below a warning: allow-scripts together with allow-same-origin on our own domain is as good as no sandbox.',
        caption: '`allow-same-origin` does not mean "same as ours", but "may keep **its own**". That is harmless only if its own is a different one.',
        svg: `${B(14, 14, 338, 140, 'f-green', ['on the list', 'd-bold d-small'], ['allow-scripts', M], ['allow-forms', M], ['allow-same-origin', M], ['its own origin, on its own domain', S])}${B(368, 14, 338, 140, 'f-grey', ['left out, so forbidden', 'd-bold d-small'], ['allow-top-navigation', M], ['allow-popups', M], ['allow-downloads  allow-modals', M], ['cannot send our customers away', S])}${B(14, 168, 692, 44, 'f-red', ['scripts + same-origin on OUR domain: the box can take off its own sandbox', R])}`
      },
      {
        id: 'truth', viewBox: '0 0 720 188', title: 'Who says that the insurance was taken out?',
        desc: 'Above: the box says chosen, our page shows it, but it only counts as a hint. Below: the partner server sends a signed message to our server with order, amount and number. Our server compares with its own amount. Only this counts.',
        caption: 'Anybody can type a message into the console of their browser. Nobody can calculate the signature.',
        svg: `${B(14, 20, 190, 50, 'f-yellow', ['box: chosen', R])}${A('M204 45 H284')}${B(288, 20, 190, 50, 'f-blue', ['page shows it', R])}${A('M478 45 H526')}${B(530, 20, 176, 50, 'f-grey', ['a hint, no more', R])}${B(14, 110, 190, 50, 'f-yellow', ['partner server', R], ['signed: o7, £480', S])}${A('M204 135 H284', '-good')}${B(288, 110, 190, 50, 'f-green', ['our server', R], ['£480? Yes, that is right', S])}${A('M478 135 H526', '-good')}${B(530, 110, 176, 50, 'f-green', ['insured', 'd-bold d-small'])}`
      },
      {
        id: 'still', viewBox: '0 0 720 176', title: 'What the wall does not solve',
        desc: 'Three things that a box can still do: draw something false in its own area, such as a card field. Annoy, by calculating or by sounds. Be missing. And next to each what helps: a heading by us, a contract and spot checks; limits and a way to switch it off; a time limit, and checkout without it.',
        caption: 'The iframe protects **your page**. Within the box, the partner can still paint whatever they like.',
        svg: `${[['paint something false', 'our heading: "Offer by Safe Strings"', 'f-yellow'], ['disturb, use up the battery', 'a switch with which we take it out', 'f-yellow'], ['not answer', '4 seconds, then we go on without it', 'f-green']].map(([a, b, c], i) => `${B(14, 14 + i * 52, 250, 40, 'f-red', [a, R])}${A(`M264 ${34 + i * 52} H316`)}${B(320, 14 + i * 52, 386, 40, c, [b, R])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'talk', viewBox: '0 0 720 184', title: 'A violin with insurance',
      desc: 'Seven frames with our checkout, the partner box, our server and the partner server. 1: our server makes a ticket. 2: box says hello. 3: we send welcome with ticket and a private line. 4: partner reads the ticket at its server. 5: box asks for more height. 6: customer chooses the offer. 7: partner server confirms, signed.',
      svg: `<g class="step-frame" data-caption="Step 1: the checkout opens. Our server writes a ticket for the partner: order o7, £480, valid for ten minutes, signed. No name, no address.">${fr('loads the box', 'is loading', 'makes a ticket for o7', '', '', '', 'only what the partner needs')}</g>
        <g class="step-frame" data-caption="Step 2: the box is ready and says hello to the page around it. It names our origin as the only allowed recipient. We check: right origin, right box?">${fr('checks origin and source', 'is ready', 'waits', '', 'hello', 'l', 'the first word is public, so it is checked strictly')}</g>
        <g class="step-frame" data-caption="Step 3: we answer with the ticket, and with one end of a private line. From now on, nobody else on the page can listen or join in.">${fr('sends one end of the line', 'has ticket and line', 'waits', '', 'welcome + ticket', 'r', 'addressed to exactly this origin, never to *', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: the box gives the ticket to its own server. The partner server checks the signature. If somebody has changed the amount, it does not fit any more.">${fr('waits', 'asks its server', 'waits', 'signature fits: £480', '', '', 'the partner believes the signature, not the browser')}</g>
        <g class="step-frame" data-caption="Step 5: the offer is longer than expected. The box asks for 340 pixels. We allow anything between 120 and 600. If it asks for 99,999, it gets 600.">${fr('340: fine', 'shows an offer', 'waits', '', 'height 340', 'l', 'a request, not an order')}</g>
        <g class="step-frame" data-caption="Step 6: the customer takes the offer. The box says: chosen, with the number of the offer. We show a tick and the words: being confirmed. The order does not yet say insured.">${fr('shows: being confirmed', 'offer was chosen', 'waits', 'concludes the contract', 'chosen offer_ab12', 'l', 'shown, but not yet believed', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the partner server writes to ours, with a signature, time, order and amount. Our server compares the amount with its own. Only now is the violin insured.">${fr('shows: insured', 'finished', 'o7 is insured', 'sends a signed message', 'signed: o7, £480', 's', 'from server to server, and only this counts', 'd-good')}</g>`
    }],
    bigPicture: [
      'A browser knows only one real border between pieces of code: the **origin**. Whatever runs in your page belongs to your page. There are no guests with fewer rights. That is why the question "can we include the partner as a remote?" is already the answer: a remote is a colleague with a key to everything. For colleagues that is right. For another company, in the checkout, it is not.',
      { figure: 'rights' },
      'It is not about distrust of the partner. It is about the fact that whoever breaks into the partner is in **your** checkout at the same moment. This has happened many times, and those affected mostly learned about it from their customers.'
    ],
    stepsIntro: ['Barnabas looks after the checkout at Hollow Oak, Seraphine is in contact with Safe Strings. The code of this guide has six tests. For this, two windows with real origins were imitated, which only pass on messages if the address is right, as a browser does. The signatures are real. It was not run in a real browser, and `sandbox` is described from the documentation.'],
    steps: [
      {
        title: 'say no to the script',
        body: [
          'The answer to the partner fits into one sentence: "In our checkout, only code runs that we have built and tested ourselves; you get a box of your own there." Most know this already and have such a version ready. If they do not, that says something about them.',
          'What about a fixed version with `integrity`? It prevents the file from being exchanged without notice. But this one version still has all the rights, and with each update you would have to read it again.',
          'There are also rules for this. For small merchants who show the card form of a payment provider in an iframe, a condition has applied since 2025 if they want to use the short questionnaire: they have to confirm that their site is not susceptible to attacks from scripts that could affect their payment system. Each foreign script makes this confirmation harder. Ask your payment provider what applies to you.'
        ]
      },
      {
        title: 'a box on a different domain',
        body: [
          'The iframe loads from `https://box.safestrings.example`. Not from `partner.hollowoak.example`: a subdomain of yours counts as the same **site**, and cookies for the whole domain would go along with it.',
          { figure: 'sandbox' },
          'In addition comes `sandbox` with a short list. Leave out `allow-top-navigation`, or the box could send your customers to an entirely different page. If the partner says "but we need a pop-up window for the bank", then allow exactly this one thing, after a conversation.',
          'The `allow` attribute is about devices: camera, location, payment. Empty means nothing. And in the CSP of the checkout it says `frame-src https://box.safestrings.example`, so that nobody can slip in another box.'
        ]
      },
      {
        title: 'talk through a hatch',
        body: [
          { figure: 'checks' },
          'The first message goes over the public way, `window.postMessage`. Any page and any box can send something there. So there are two questions before one even looks at the content. Compare the origin **exactly**, not with `startsWith`: in the test, `https://box.safestrings.example.evil.example` also tried it.',
          'After that comes a trick that saves a lot of checking: we send one end of a `MessageChannel` along. From then on, both talk over this private line. Nobody else can hear it or send anything into it, because they do not have an end.',
          '`postMessage` is always given the exact address. With `*`, the ticket would also reach a page to which the box has moved on in the meantime. One of the tests does precisely this.'
        ]
      },
      {
        title: 'few words, and each one checked',
        body: [
          'We understand three words: `height`, `chosen`, `closed`. Everything else is ignored, without an error and without an answer. "paid" is not on the list, so the box cannot say it.',
          'Each value is checked as well. A height is a number between 120 and 600. An offer is a code of letters and digits. We never put text from the partner into our page as HTML. If a message is to be displayed, the partner sends a code, and **we** have the sentence for it.',
          { stepper: 'talk' },
          'Agree on these words like an interface: a short document, a version, an example for each. Then the partner can change their box every day, and nothing in your checkout has to be touched.'
        ]
      },
      {
        title: 'give the partner as little as possible',
        body: [
          'What does the insurance company need? The kind of instrument and its value. Not the name, not the address, not the customer number. If the customer decides in favour, they type in what is missing themselves, in the box, knowing to whom they give it.',
          'So that nobody turns £480 into £1 on the way through the browser, our server signs the ticket. It is valid for one order, for one partner and for ten minutes. In the test, a changed amount, a different partner and a ticket after eleven minutes were refused.',
          'And also set `referrerpolicy="no-referrer"` or `origin`. Otherwise the address of your checkout page, possibly with a number in it, travels along by itself.'
        ]
      },
      {
        title: 'believe the server, not the browser',
        body: [
          { figure: 'truth' },
          'When the box says "chosen", we show a tick with "being confirmed". No more. The browser belongs to the customer, and whoever wants to can send any message there.',
          'What counts is the message from the partner\'s server to ours. It is signed, and the time is part of the signature, so that nobody can record it and send it again next week. Then we compare: does this order exist? Is the amount **ours**? If the same message comes twice, and it will, then the second time nothing happens.',
          { callout: { kind: 'warn', paras: ['The message may come before the browser says "chosen", or an hour later, or never. So the order has three states: no insurance, asked for, confirmed. And somebody has to look at "asked for, for more than a day".'] } }
        ]
      },
      {
        title: 'do without it, at any time',
        body: [
          { figure: 'still' },
          'If the box does not say hello within four seconds, it is taken away, and the checkout goes on. An insurance offer must never prevent a sale. So the button "Order" does not wait for the box at any point.',
          'Above the box stands a heading by **us**: "Offer by Safe Strings". The box can paint whatever it wants inside, also a field "please enter your card number again". A heading and a border make clear to the customer who is speaking there. Also write into the contract that card data is not asked for, and look now and then.',
          { table: { title: 'What somebody could try, and what stops it', head: ['Attempt', 'What stops it'], rows: [
            ['Read card fields', 'Other origin'],
            ['Send customers to another page', '`sandbox` without top navigation'],
            ['Another page pretends to be the box', '`event.origin` and `event.source`'],
            ['Change £480 into £1', 'Signature on the ticket'],
            ['"Insured!" from the console', 'Only the signed message counts'],
            ['Send an old message again', 'Time in the signature, number noted'],
            ['Partner is down', '4 seconds, then without it']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, this question is a test of whether you notice the border. So begin with it: "Another company, in the checkout: that is not a remote, that is an iframe on another domain." Then the hatch with its three checks, and then the sentence that nothing from the browser counts as proof. Whoever has these three points has the essentials.',
      'And ask whether it has to be in the checkout. An offer after the purchase, by mail or on the thank-you page, needs none of this care, disturbs nobody while paying, and sells perhaps nearly as well. The safest box is the one that you do not need.'
    ],
    staffIntro: 'A staff-level answer adds four things: how one gets along with ten partners, what goes into the contract, what to do if the partner insists, and how one recognises that the box has changed.',
    staffPoints: [
      { title: 'One hatch for ten partners', body: [
        'After the insurance come instalments, gift wrapping, a survey. If each gets a solution of its own, you have ten checks in ten places after two years. So build the hatch once, as a component with a list: name, origin, allowed words, limits, switch. A new partner is then an entry and a review, and no project.',
        { callout: { kind: 'staff', paras: ['Turn it round for your own teams too. A part that somebody else has built for you, an agency for instance, begins as a box and may become a remote when it has moved into your repository and your review. The question is always the same: who can change this code tomorrow without us noticing?'] } }
      ] },
      { title: 'What goes into the contract', body: [
        'Technology does not settle everything. In writing: which data the partner receives and when it is deleted. That no card data is asked for in the box. How quickly they answer if something is wrong, with a telephone number and not only an address. That they tell you about a break-in within a fixed time. And that you may switch off the box at any moment, without a reason. The last sentence is the most important on the day on which you need it.'
      ] },
      { title: 'If the partner insists on a script', body: [
        '"All other shops do it like this." Perhaps. Then offer a compromise: a page of your own on another domain of yours, say `hollowoak-partner.example`, which contains only their script. This page is then the box. So the partner gets their script, and your checkout gets its wall. It costs you a domain and an afternoon. If even that is not possible, it is a question for the management, with the risk in writing, and not for you alone.'
      ] },
      { title: 'Notice when the box changes', body: [
        'The partner releases whenever they like, and that is intended. But you want to know if the box suddenly loads something from entirely new addresses or shows an input field that was not there yesterday. A robot that opens the box each night, takes a picture and writes down all the addresses costs little. In addition, count: how often the box appears in time, how often something is chosen, how often a confirmation is missing.'
      ] }
    ],
    walks: [
      { label: 'the box in the checkout', lang: 'html',
        code: `<!-- CSP of this page: frame-src https://box.safestrings.example; script-src 'self' -->
<section aria-labelledby="ins">
  <h2 id="ins">Offer by Safe Strings</h2>          <!-- our words, outside of the box -->
  <iframe id="partner" title="Insurance offer by Safe Strings"
    src="https://box.safestrings.example/offer/v1"
    sandbox="allow-scripts allow-forms allow-same-origin"
    allow="" referrerpolicy="no-referrer"
    style="width: 100%; height: 160px; border: 1px solid"></iframe>
</section>

<button type="submit">Order and pay</button>       <!-- never waits for the box -->`,
        notes: [
          'The partner in turn sets `frame-ancestors https://checkout.hollowoak.example`, so that nobody else can show their box and mislead people.',
          'The `title` is important for people who use a screen reader: otherwise they hear only "frame".',
          'Cookies that the box sets are third-party cookies there. The partner should not rely on them. That is what the ticket is for.'
        ] },
      { label: 'shopSide.js: our side of the hatch', lang: 'js',
        code: `// In our checkout: give the partner a box, one private line, and a few allowed words.
const allowed = {                                       // everything else is ignored
  height: v => Number.isFinite(v) ? Math.min(600, Math.max(120, Math.round(v))) : undefined,
  chosen: v => /^offer_[a-z0-9]{8,32}$/.test(v) ? v : undefined,
  closed: () => true,
};

export function openPartner({ win = window, frame, origin, ticket, on, ms = 4000 }) {
  let port;

  return new Promise((ready, failed) => {
    const timer = setTimeout(() => { stop(); failed(new Error('partner did not answer')); }, ms);

    function hello(event) {
      if (event.origin !== origin) return;              // who? written by the browser
      if (event.source !== frame.contentWindow) return; // exactly our box, not another of theirs
      if (event.data?.type !== 'hello' || port) return;

      const line = new MessageChannel();
      port = line.port1;
      port.onmessage = ({ data }) => {
        const read = Object.hasOwn(allowed, data?.type) && allowed[data.type];
        const value = read ? read(data.value) : undefined;
        if (value !== undefined) on[data.type]?.(value);
      };
      event.source.postMessage({ type: 'welcome', ticket }, origin, [line.port2]);   // never '*'
      clearTimeout(timer);
      win.removeEventListener('message', hello);
      ready(stop);
    }
    function stop() {
      clearTimeout(timer);
      win.removeEventListener('message', hello);
      port?.close();
    }
    win.addEventListener('message', hello);
  });
}`,
        notes: [
          'After `welcome` we no longer listen to `window` at all.',
          '`stop()` closes the line, for instance when the customer goes one step back.',
          'If `ready` fails after four seconds, the caller takes the box away.'
        ] },
      { label: 'partnerSide.js: their side', lang: 'js',
        code: `// In the partner's page, inside of the box.
export function callShop({ win = window, shop }) {      // shop: 'https://checkout.hollowoak.example'
  return new Promise(ready => {
    win.addEventListener('message', function welcome(event) {
      if (event.origin !== shop || event.source !== win.parent) return;
      if (event.data?.type !== 'welcome') return;
      win.removeEventListener('message', welcome);
      const [port] = event.ports;
      ready({
        ticket: event.data.ticket,
        say: (type, value) => port.postMessage({ type, value }),
      });
    });
    win.parent.postMessage({ type: 'hello' }, shop);
  });
}`,
        notes: [
          'The partner checks as well: only this shop may give it a ticket.',
          'Hand these 20 lines to the partner. It saves both sides a week of mails.'
        ] },
      { label: 'ticket.js: on both servers', lang: 'js',
        code: `// On our server: what the partner may know, signed, for this order only, for ten minutes.
import { createHmac, timingSafeEqual } from 'node:crypto';

const sign = (text, secret) => createHmac('sha256', secret).update(text).digest('base64url');
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function makeTicket({ order, pence, partner }, secret, now = Date.now()) {
  const body = Buffer.from(JSON.stringify({ order, pence, partner, until: now + 600_000 })).toString('base64url');
  return \`\${body}.\${sign(body, secret)}\`;
}

export function readTicket(ticket, partner, secret, now = Date.now()) {
  const [body = '', mark = ''] = String(ticket).split('.');
  if (!same(mark, sign(body, secret))) return null;
  const data = JSON.parse(Buffer.from(body, 'base64url'));
  return data.partner === partner && data.until > now ? data : null;
}

// The partner's server tells ours that a contract was made. Only this counts.
export function makeReceiver({ secret, orders, seen = new Set(), now = Date.now }) {
  return function receive(raw, headers) {
    const at = Number(headers['x-time']);
    if (!(Math.abs(now() - at) < 300_000)) return 400;                     // too old, or no time at all
    if (!same(String(headers['x-sign'] ?? ''), sign(\`\${at}.\${raw}\`, secret))) return 401;
    const { id, order, pence, offer } = JSON.parse(raw);
    if (seen.has(id)) return 200;                                          // sent again: fine, nothing to do
    const mine = orders.get(order);
    if (!mine || mine.pence !== pence) return 409;                         // our amount counts
    mine.insured = offer;
    seen.add(id);
    return 200;
  };
}`,
        notes: [
          '`timingSafeEqual` always takes the same time. So nobody can feel their way to the signature letter by letter.',
          'First check the signature, then read the content. Not the other way round.',
          '`seen` is a set in memory here. For real it is a table with a unique number, in the same transaction as the order.'
        ] }
    ],
    demos: [
      {
        title: 'At the hatch',
        intro: 'Somebody sends a message to the checkout. Choose who, from where and what. The checks of the guide decide.',
        markup: `<div class="demo-controls"><label>Origin <select class="ht-o"><option value="p">box.safestrings.example</option><option value="s">box.safestrings.example.evil.example</option><option value="e">evil.example</option></select></label><label>Comes from <select class="ht-s"><option value="b">our box</option><option value="w">another window</option></select></label><label>Word <select class="ht-w"><option value="height">height</option><option value="chosen">chosen</option><option value="paid">paid</option></select></label><label>Value <input type="text" class="ht-v" value="340" spellcheck="false" autocomplete="off"></label></div>
          <div class="demo-stage"><ol class="ht-list"></ol></div><p class="demo-readout ht-read" aria-live="polite"></p>`,
        css: '.ht-list{margin:0;padding-left:22px;font-size:14px;display:grid;gap:6px}.ht-list .ht-no{color:#dc2626;font-weight:600}.ht-list .ht-yes{color:#16a34a;font-weight:600}',
        js(root, G) {
          const $ = s => root.querySelector(s), allowed = { height: v => Number.isFinite(+v) && v.trim() ? Math.min(600, Math.max(120, Math.round(+v))) : undefined, chosen: v => /^offer_[a-z0-9]{8,32}$/.test(v) ? v : undefined };
          function show() { const o = $('.ht-o').value, s = $('.ht-s').value, w = $('.ht-w').value, v = $('.ht-v').value, rows = [], add = (text, ok) => { rows.push(G.el('li', { class: ok ? 'ht-yes' : 'ht-no' }, text)); return ok; }; let end = 'Ignored, without a word.';
            if (add(o === 'p' ? 'The origin is exactly that of the partner.' : o === 's' ? 'Looks similar, but is another origin.' : 'A foreign origin.', o === 'p') && add(s === 'b' ? 'It comes from our box.' : 'Right company, but another window: not our box.', s === 'b') && add(allowed[w] ? `We know the word "${w}".` : `"${w}" is not on the list.`, !!allowed[w])) { const value = allowed[w](v); if (add(value === undefined ? `The value "${v}" makes no sense for ${w}.` : w === 'height' ? `Height ${value} pixels${String(value) === v ? '' : ', brought within the limits'}.` : `Offer ${value}.`, value !== undefined)) end = w === 'height' ? 'The box gets its height.' : 'We show "being confirmed". The order is not insured yet.'; }
            G.put($('.ht-list'), rows); G.put($('.ht-read'), end); }
          for (const c of ['.ht-o', '.ht-s', '.ht-w']) $(c).addEventListener('change', show); $('.ht-v').addEventListener('input', show); show();
        },
        read: 'Try 99999 as a height, and chosen with the value offer_ab12cd34. Then try to say "paid".'
      },
      {
        title: 'What may the box do?',
        intro: 'Put the sandbox together and choose the domain from which the box comes.',
        markup: `<div class="demo-controls"><label>The box comes from <select class="sb-d"><option value="other">box.safestrings.example</option><option value="sub">partner.hollowoak.example</option><option value="own">checkout.hollowoak.example</option></select></label><label><input type="checkbox" value="scripts" checked> allow-scripts</label><label><input type="checkbox" value="same" checked> allow-same-origin</label><label><input type="checkbox" value="top"> allow-top-navigation</label></div>
          <div class="demo-stage"><ul class="sb-list"></ul></div><p class="demo-readout sb-read" aria-live="polite"></p>`,
        css: '.sb-list{margin:0;padding-left:20px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = v => root.querySelector(`input[value=${v}]`).checked;
          function show() { const d = $('.sb-d').value, js = on('scripts'), same = on('same'), top = on('top'), open = d === 'own' && js && same; G.put($('.sb-list'), [js ? 'Its scripts run.' : 'No script runs, only plain HTML.', open ? 'It can reach into our page and take off its own sandbox.' : 'It cannot read or change our page.', same ? 'It keeps its own origin, with its own storage.' : 'It has no origin: event.origin is the word "null", storage is locked.', d === 'sub' && same ? 'Cookies for the whole of hollowoak.example go along with its requests.' : 'It gets no cookies of ours.', top ? 'It can send the customer to another page.' : 'It cannot send the customer away.'].map(t => G.el('li', {}, t)));
            G.put($('.sb-read'), open ? 'As good as no sandbox at all.' : top ? 'The page is safe, but the customer may end up somewhere else.' : d === 'sub' && same ? 'Better a domain that has nothing to do with yours.' : d === 'other' && js && same ? 'This is the box from the guide.' : !same ? 'Very strict. Then you can only recognise it by event.source.' : 'Safe, but the partner will hardly be able to work like this.'); }
          $('.sb-d').addEventListener('change', show); for (const i of root.querySelectorAll('input')) i.addEventListener('change', show); show();
        },
        read: 'Go to checkout.hollowoak.example with both ticks. And then to the partner domain without allow-same-origin.'
      }
    ],
    mistakes: [
      { wrong: 'Including the partner by Module Federation or as a script.', right: 'It has all the rights of your page. An iframe on another domain is the only real wall.' },
      { wrong: 'The box on a subdomain of your own.', right: 'Cookies for the whole domain go along. Take a separate domain.' },
      { wrong: '`allow-scripts allow-same-origin` with a page of your own origin.', right: 'It can take the sandbox off. Only together with another origin.' },
      { wrong: '`event.origin.startsWith(...)` or `includes`.', right: 'Compare exactly. Lookalikes are cheap to register.' },
      { wrong: '`postMessage(ticket, \'*\')`.', right: 'Then whatever is in the box right now gets it. Name the exact origin.' },
      { wrong: 'Marking the order as insured because the box says so.', right: 'Only the signed message between the servers counts, with your amount.' },
      { wrong: 'The order button waits for the box.', right: 'Four seconds, then the checkout goes on without it.' }
    ],
    say: [
      'Code by another company does not run in our checkout, neither as a script nor as a federated remote. It would have all the rights of the page: card fields, addresses, requests as the customer. And whoever breaks into the partner would be in with us. So it gets an iframe on its own domain.',
      'The iframe has a short `sandbox` list, without navigation of the top page, an empty `allow`, and `frame-src` in the CSP names exactly this origin. `allow-same-origin` together with scripts is only acceptable because the box has a different origin.',
      'We talk via `postMessage`. For the first message I check `event.origin` exactly and `event.source`. Then I hand over a `MessageChannel` port, so that the rest runs over a private line. There is a small list of words, each value is checked, and I never send anything to `*`.',
      'The partner gets a signed ticket with order and amount, no personal data. What the box reports is only for display. A contract counts when the partner\'s server tells ours, signed, with a time, and the amount fits ours. If the box does not answer within four seconds, the checkout goes on without it.'
    ],
    follow: [
      ['How do Stripe and others do it? There I do include a script.', 'Yes, a small one, from exactly one address, which creates the iframes for the card fields and talks to them. So you do trust this one company with your page, and it is a company that is audited for just that. The card data itself is typed into iframes on their domain and never gets into your page. That is a sensible exception, made deliberately. It is not an argument for giving the same trust to each further partner.'],
      ['The box should look like our shop. How is this done?', 'Not with your CSS, since it does not reach in there. Give the partner a few values with the welcome, such as colours, font size and corner radius, checked as strictly as everything else. They build their side with them. Fonts have to be loaded separately by the box. And do not aim for it to look **exactly** the same. The customer should be able to see that another company is speaking here.'],
      ['What if the bank of the partner needs its own window?', 'Then `allow-popups` is needed, and for the window to work normally, `allow-popups-to-escape-sandbox`. That is a real loosening, so allow it only for this partner and have it explained to you beforehand. The other way is that the partner does this step after the purchase, with a link by mail. For insurance this is usually possible. For paying in instalments it is often not.'],
      ['How do you test this without the partner?', 'With a box of your own on a second domain in the test environment that behaves badly on purpose: does not answer, asks for a height of 99,999, says unknown words, comes from the wrong origin, answers after ten seconds. After each of these, the same question: can one still buy? The partner gets this test box as an example, too. And their real test environment is checked once a day, but not in your pipeline, since otherwise their outages stop your releases.'],
      ['Can such a box slow down our page?', 'Less than a script. Large browsers usually give a page of another site a process of its own, so its calculating does not block your buttons. But it does share the line and the battery, and on small phones this separation is sometimes missing. So load it only when the customer gets to that step, keep its height free, and measure how the time until ordering changes with and without it. That is a good argument in the next conversation with the partner.']
    ],
    quiz: [
      ['A partner offers a remote by Module Federation for the checkout. Why not?', 'It would run in your page, with all the rights of your page.'],
      ['Which two `sandbox` words are dangerous together, and when?', '`allow-scripts` and `allow-same-origin`, if the box comes from your own origin.'],
      ['Which two fields of a message can nobody forge?', '`event.origin` and `event.source`. The browser writes them.'],
      ['Why does one send a `MessageChannel` port along?', 'After that, both talk over a private line that nobody else can use.'],
      ['The box sends "chosen". What is in the order now?', '"Asked for". It only becomes "confirmed" by the signed message from server to server.'],
      ['What is in the ticket for the partner?', 'Order, amount, partner, end time, and a signature. No personal data.'],
      ['The partner does not answer. What does the customer see after four seconds?', 'The checkout without the offer. Ordering was possible all the time.']
    ],
    takeaways: [
      'Whatever runs in your page is your page.',
      'Another company: iframe, another domain.',
      'A short sandbox list, no top navigation.',
      'Origin exactly, source exactly, word on the list.',
      'After the first hello: a private line.',
      'A signed ticket, and nothing personal in it.',
      'Only the server of the partner confirms.',
      'Ordering always works without the partner.'
    ],
    related: ['mfe-auth-bff-step-up', 'mfe-fault-isolation-degradation', 'supply-chain-third-party-sri', 'security-headers-csp', 'tame-third-party-scripts'],
    staff: [
      'One hatch as a component, partners as entries.',
      'The right to switch off at any time, in writing.',
      'If it must be a script: on a separate domain, as a box.',
      'A robot looks at the box each night.'
    ],
    sources: [
      ['MDN: iframe, sandbox and allow', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe'],
      ['MDN: Window.postMessage, security concerns', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage'],
      ['MDN: MessageChannel', 'https://developer.mozilla.org/en-US/docs/Web/API/MessageChannel'],
      ['MDN: CSP frame-src', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-src'],
      ['PCI Security Standards Council: SAQ A criteria for e-commerce', 'https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants'],
      ['Node.js: timingSafeEqual', 'https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b'],
      ['OWASP: Third Party JavaScript Management', 'https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.html']
    ],
    portal: {
      good: [
        'Partner code in checkout: never a script or federated remote (it gets card fields, addresses, requests as the customer), but an iframe on **another domain**, `sandbox="allow-scripts allow-forms allow-same-origin"` (safe only because the origin differs), no top navigation, `frame-src` in the CSP.',
        'First message: exact `event.origin` and `event.source`, then hand over a `MessageChannel` port; a short list of words with checked values; never `*`. Signed ticket (order, amount, ten minutes). \"Chosen\" is only for display: the signed server-to-server message with **our** amount counts. No answer in 4 s: checkout goes on.'
      ],
      code: { lang: 'js', tags: ['iframe', 'postMessage', 'sandbox', 'security'], src: "addEventListener('message', function hello(event) {\n  if (event.origin !== PARTNER) return;                    // exactly, no startsWith\n  if (event.source !== frame.contentWindow) return;         // exactly our box\n  if (event.data?.type !== 'hello') return;\n  removeEventListener('message', hello);\n\n  const line = new MessageChannel();                        // private from here on\n  line.port1.onmessage = ({ data }) => {\n    if (data?.type === 'height' && Number.isFinite(data.value))\n      frame.style.height = Math.min(600, Math.max(120, data.value)) + 'px';\n    if (data?.type === 'chosen') showBeingConfirmed();       // not \"insured\": the server decides\n  };\n  event.source.postMessage({ type: 'welcome', ticket }, PARTNER, [line.port2]);\n});" }
    }
  });
})();
