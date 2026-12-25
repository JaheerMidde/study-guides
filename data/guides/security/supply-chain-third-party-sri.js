(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: five stations from the maker to the customer; the package stands at one of them; a verdict below.
  const st = ['maker', 'registry', 'our computers', 'our files', 'the browser'];
  const fr = (at, what, guard, line, c = 'f-red', k = 'd-dim') => `${st.map((n, i) => `${B(14 + i * 141, 14, 128, 44, i === at ? c : 'f-grey', [n, i === at ? 'd-bold d-small' : R])}${i < 4 ? A(`M${142 + i * 141} 36 H${152 + i * 141}`) : ''}`).join('')}${A(`M${78 + at * 141} 58 V80`)}${B(14, 84, 340, 54, c, [what, R])}${B(366, 84, 340, 54, 'f-green', [guard, R])}${T(360, 172, line, k + ' d-small d-mid')}`;

  registerGuide('supply-chain-third-party-sri', {
    schema: 2,
    id: 'supply-chain-third-party-sri', track: 'security', order: 7, level: 'Hard',
    title: 'Supply-chain and third-party script risk: SRI, lockfiles, npm audit and sandboxing',
    concepts: ['security', 'devops', 'npm', 'iframe'],
    verified: '2026-12-25',
    goal: 'Brambleby prints personal notepaper. The preview uses `ink-names`, a package of eight lines that turns colours into names. On a Monday at 6 in the morning, somebody takes over the account of its maker and publishes version 1.0.1. At 9, Fergus runs `npm install`. The new version starts a small script while installing, reads the key for the live server from the environment, and sends it away. Nobody at Brambleby has made a mistake in their own code. By the end of this guide you will be able to make sure that such a package does not get in at all. And you will know what stops foreign code at each later station, right up to the browser of your customers.',
    question: ['Your app consists for the most part of code by strangers: packages from npm and scripts from other companies. How do you protect yourself in case one of them is taken over? And how do you deal with the 40 warnings that `npm audit` shows every day?'],
    ask: [
      'When does foreign code run **for the first time**? Not in the browser.',
      'What does the **lockfile** guarantee, and what does it not?',
      'When does **`integrity`** help, and when does it break the page?',
      '40 warnings. **Which one** first?'
    ],
    plain: 'You build from parts that strangers make. How do you notice if a part was exchanged, how do you limit the damage, and how do you separate real warnings from noise?',
    expects: [
      'That you think of the way as **stations**: maker, registry, our computers, our files, browser.',
      'That you know **install scripts** and how to switch them off.',
      'That you use **waiting** as a protection.',
      'That you know what **SRI** can do and what it cannot.',
      'That you sort warnings by **where the code runs**.'
    ],
    words: [
      ['Supply chain', 'Everybody whose code gets to your customers through you.'],
      ['Registry', 'The place where npm packages are, usually `registry.npmjs.org`.'],
      ['Lockfile', '`package-lock.json`: exactly which version of each package, from where, with which fingerprint.'],
      ['Fingerprint', 'A checksum of a file. One byte different, and it is a completely different one.'],
      ['Install script', 'A command which a package runs on your computer while being installed, such as `postinstall`.'],
      ['`npm ci`', 'Installs exactly what is in the lockfile. If something does not fit, it stops.'],
      ['Cooling-off time', 'Do not take a new version until it is some days old.'],
      ['SRI', 'Subresource Integrity: the fingerprint in the script tag. The browser checks it before running.'],
      ['Typosquatting', 'A malicious package with nearly the same name as a well-known one.'],
      ['`npm audit`', 'Compares your packages with a list of known weaknesses.'],
      ['Tag manager', 'A script with which marketing can put further scripts into the page without a release.']
    ],
    prereqs: [['security-headers-csp', 'from where the page may load'], ['xss', 'what foreign code can do in the page'], ['mfe-partner-remote-checkout-sandbox', 'a box for partners']],
    analogy: {
      title: 'the kitchen of a restaurant',
      paras: [
        'A restaurant does not grow its own pepper. It buys from dealers, who buy from other dealers. If somewhere a jar has been poisoned, the cook cannot taste it. So a good kitchen has rules at each door. It takes only sealed jars, and compares the number of the seal with the order. It does not buy anything that came onto the market this morning: others may try it first.',
        'And the most important rule sounds strange: no delivery may open itself. Some jars come with a note: "Please let our driver into the kitchen for a moment, he will put it on the shelf himself." That is convenient. It is also how a stranger gets to the keys. A jar is put down at the door, and our own people carry it in.'
      ]
    },
    figures: [
      {
        id: 'wishes', viewBox: '0 0 720 176', title: 'Five wishes, 121 packages',
        desc: 'In one of the projects on my computer, package.json contains 5 packages. The lockfile contains 121. In another: 8 and 197. In a third: 3 and 66.',
        caption: 'Counted in three of my own lockfiles for this series of guides. You chose the short bars. You run the long ones.',
        svg: `${[[5, 121], [8, 197], [3, 66]].map(([a, b], i) => `<rect class="f-green" x="14" y="${22 + i * 50}" width="${a * 3}" height="30" rx="4"/>${T(24 + a * 3, 42 + i * 50, `${a} chosen`, R)}<rect class="f-orange" x="150" y="${22 + i * 50}" width="${b * 2.2}" height="30" rx="4"/>${T(164, 42 + i * 50, `${b} installed`, 'd-bold d-small')}`).join('')}`
      },
      {
        id: 'install', viewBox: '0 0 720 224', title: 'Four ways to install the same package',
        desc: 'Version 1.0.1 is three hours old and malicious. npm install with ^1.0.0: takes 1.0.1, script runs, sees the key. With a waiting time of 7 days: takes 1.0.0. With npm ci and ignore-scripts: script does not run. With strict-allow-scripts: stops with an error.',
        caption: 'Tried with npm 11.21, a small registry and local archives on my own computer, with a harmless package of my own that only writes a line into a file.',
        svg: `${[['npm install', '1.0.1, the script ran and saw the key', 'f-red'], ['... --min-release-age=7', '1.0.0, the new one is too young', 'f-green'], ['... --ignore-scripts', 'installed, but nothing was run', 'f-green'], ['... --strict-allow-scripts', 'stops: script not permitted', 'f-green']].map(([a, b, c], i) => `${B(14, 12 + i * 52, 270, 42, 'f-blue', [a, M])}${A(`M284 ${33 + i * 52} H326`)}${B(330, 12 + i * 52, 376, 42, c, [b, R])}`).join('')}`
      },
      {
        id: 'lock', viewBox: '0 0 720 190', title: 'What the lockfile notices, and what it does not',
        desc: 'Above: the registry delivers a different archive under the same number. npm ci stops with EINTEGRITY. Below: somebody changes the lockfile itself, address and fingerprint, and leaves the version 1.0.0. npm ci installs 1.0.1 without a word.',
        caption: 'Both tried. The lockfile protects against others. Nobody protects the lockfile, except whoever reads the pull request.',
        svg: `${B(14, 20, 290, 56, 'f-grey', ['the archive was exchanged', R], ['lockfile is right', S])}${A('M304 48 H366', '-good')}${B(370, 20, 336, 56, 'f-green', ['EINTEGRITY, nothing installed', R])}${B(14, 110, 290, 60, 'f-yellow', ['the lockfile was changed', R], ['still says 1.0.0', S])}${A('M304 140 H366', '-bad')}${B(370, 110, 336, 60, 'f-red', ['installs 1.0.1, no warning', R], ['this is why a program reads along', S])}`
      },
      {
        id: 'sri', viewBox: '0 0 720 190', title: 'A fingerprint in the script tag',
        desc: 'Above: a file with a version in its address never changes. The fingerprint fits, it runs. If someone changes one byte, the browser refuses it. Below: a file that its maker updates daily under the same address. The fingerprint no longer fits tomorrow, and the page is broken without an attack.',
        caption: 'SRI is a seal. Seal only what is not going to change.',
        svg: `${B(14, 20, 220, 56, 'f-green', ['/pay/4.2.0.js', M], ['never changes', S])}${A('M234 48 H290', '-good')}${B(294, 20, 190, 56, 'f-blue', ['seal fits: runs', R])}${B(500, 20, 206, 56, 'f-red', ['one byte different:', R], ['is not run', R])}${B(14, 110, 220, 56, 'f-yellow', ['/tag.js', M], ['new every week', S])}${A('M234 138 H290', '-bad')}${B(294, 110, 412, 56, 'f-red', ['tomorrow the seal is wrong:', R], ['your page breaks, without any attack', R])}`
      },
      {
        id: 'sort', viewBox: '0 0 720 196', title: '40 warnings, sorted',
        desc: 'Of 40 warnings, 3 are in packages which are in the files for the browser, 6 in packages which run on the server, 31 only on the build machine. Browser and server today or this week, build with the next update.',
        caption: 'Numbers from the story. The order is what matters: first the place, then the severity.',
        svg: `${B(14, 20, 60, 60, 'f-red', ['3', 'd-bold'])}${B(82, 20, 110, 60, 'f-orange', ['6', 'd-bold'])}${B(200, 20, 506, 60, 'f-grey', ['31', 'd-bold'])}${T(14, 106, 'in the browser', 'd-bad d-small')}${T(14, 126, 'today', S)}${T(137, 106, 'on the server', R)}${T(137, 126, 'this week', S)}${T(260, 106, 'only on the build machine', R)}${T(260, 126, 'with the next update, unless it is about files by strangers', S)}${T(360, 172, 'a "critical" in a tool that nobody outside can reach may wait for a "moderate" at the till', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 186', title: 'ink-names 1.0.1 on its way',
      desc: 'Seven frames along the five stations. 1: account of the maker taken over. 2: registry publishes. 3: Fergus installs. 4: script runs. 5: pull request. 6: built files. 7: browser.',
      svg: `<g class="step-frame" data-caption="Step 1: somebody has got hold of the password of the maker of ink-names. You can do nothing about this. But you can depend on fewer makers.">${fr(0, 'account taken over', 'fewer packages: do we need it?', 'eight lines of code could have been your own')}</g>
        <g class="step-frame" data-caption="Step 2: at 6 o'clock, 1.0.1 is in the registry. Most such versions are discovered by others and removed after hours or a few days. Whoever waits seven days has hardly ever met one.">${fr(1, '1.0.1 is out, three hours old', 'waiting time: 7 days', 'let others try the soup first')}</g>
        <g class="step-frame" data-caption="Step 3: Fergus types npm install. In package.json it says ^1.0.0, which means: also anything newer in 1. Without a lockfile, npm takes 1.0.1. With it, 1.0.0 stays.">${fr(2, '^1.0.0 also takes 1.0.1', 'lockfile and npm ci', 'an update is a decision, not an accident')}</g>
        <g class="step-frame" data-caption="Step 4: the package asks to run a script while installing. It runs with all the rights of Fergus, and sees every key in the environment. Not one line of the app has been started yet.">${fr(2, 'postinstall reads DEPLOY_KEY', 'install scripts are switched off', 'this is the most dangerous moment of all', 'f-red', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the pull request changes 2 lines in package.json and 900 in the lockfile. Nobody reads 900 lines. A program does, and writes three sentences.">${fr(2, '900 changed lines in the lockfile', 'the gate says: new script, 0 days old', 'three sentences rather than 900 lines', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: suppose it got through nevertheless. Now it is in our files. The seal does not help here, because we ourselves have sealed the wrong thing.">${fr(3, 'packed into our own files', 'build without keys, few rights', 'SRI does not know what is good, only what is the same')}</g>
        <g class="step-frame" data-caption="Step 7: in the browser it wants to send card numbers to a foreign address. The CSP only permits connections to our own. And the card field is in an iframe by the payment provider anyway.">${fr(4, 'wants to send data away', 'CSP connect-src, card field in an iframe', 'the last wall, not the first', 'f-yellow', 'd-warn')}</g>`
    }],
    bigPicture: [
      'When you write an app, you write perhaps a tenth of the code that runs in it. The rest comes from people you do not know. This works amazingly well, and nobody wants to go back. But it means: the question "is our code safe?" is the wrong one. The right one is: "Who could change something in our app tomorrow, without us noticing?"',
      { figure: 'wishes' },
      'There is no single means against this. There are five stations, and at each you can put something small in the way. An attacker has to get past **all** of them.'
    ],
    stepsIntro: ['Fergus works on the shop of Brambleby, Drusilla looks after the build. I tried out the behaviour of npm with version 11.21, a registry on my own computer and a harmless package of my own. The three tools of this guide have seven tests, one with a real build by esbuild. The check by the browser was only imitated.'],
    steps: [
      {
        title: 'need fewer packages',
        body: [
          'The best protection costs nothing: do not take the package. `ink-names` had eight lines. Before each new package, three questions: how many lines would it be ourselves? How many further packages does it bring? Who looks after it, one person or several?',
          'This is not about writing everything yourself. Never write dates, encryption or HTML cleaning yourself. But nobody needs a package to capitalise the first letter.',
          'And look closely at the name. `lodahs` is not `lodash`. Whoever types quickly, or copies a name which an AI has made up, installs whatever somebody has put there. The gate from step 4 compares new names with the well-known ones.'
        ]
      },
      {
        title: 'do not let anything run while installing',
        body: [
          { figure: 'install' },
          'Many think of the browser when it comes to malicious packages. But the first run is much earlier: when installing, on your computer and on the build machine. There lie the keys to everything.',
          'In my trial, the script started without a question, and saw the key from the environment. With `--ignore-scripts` it did not start. Put `ignore-scripts=true` into the `.npmrc` of the project.',
          { callout: { kind: 'version', paras: ['**npm 12, since the summer of 2026,** no longer runs install scripts of dependencies by default. Whoever needs one permits it by name, and this list is in `package.json`. npm 11.21 still runs them, but warns. A few packages really need such a script. With esbuild it is the only one in my projects: three of eleven lockfiles have it. So the list is short.'] } }
        ]
      },
      {
        title: 'take what is written down, and wait',
        body: [
          { figure: 'lock' },
          'The lockfile contains the version, address and fingerprint for each package. On the build machine always use `npm ci`: it installs exactly this. If `package.json` says something else, it stops. If the archive has a different content, it stops too, with `EINTEGRITY`.',
          'And then **wait**. With `min-release-age=7` npm only takes versions that are at least seven days old. Most hijacked packages are discovered within a few days. This one line would have saved Brambleby. For an urgent security update there is an exception by hand, for this one package.',
          'What the lockfile does not do: it does not say whether a package is **good**. It only says that it is still the same one.'
        ]
      },
      {
        title: 'let a program read the lockfile',
        body: [
          'An update of a single package can change 900 lines in the lockfile. In the review, everybody scrolls past. This is known to attackers, too. In my trial I changed the address and the fingerprint in the lockfile, and left the version at 1.0.0. `npm ci` installed 1.0.1 without any objection.',
          'So the gate reads along in each pull request and only says what is unusual: **new** package, name nearly like a well-known one, suddenly wants a script, comes from another place, same version but different content, younger than seven days. If there is nothing, it is silent. That is important, or else nobody reads it.',
          { stepper: 'way' },
          'I also learned something from the tests: my first version skipped a new package without a fingerprint, since "none" and "none" were equal. Just this case is the most suspicious of all.'
        ]
      },
      {
        title: 'seal what comes from outside',
        body: [
          { figure: 'sri' },
          'If a script comes from another server, somebody there could exchange it. With `integrity` the browser calculates the fingerprint before running it, and refuses it if it does not fit. This needs `crossorigin="anonymous"` and the right header from the other server. Without it, the browser does not let the check happen and the script is not loaded at all.',
          'This only makes sense for files that never change, with a version in the address. Many scripts for statistics or chat change every week under the same address. If you put a seal on those, your page breaks on the day of the next update.',
          'The simplest solution is often: copy the file to your own server. Then you decide when it changes, and one connection less is needed as well. For your own files the build adds the fingerprints. That helps if somebody gets at the CDN but not at your HTML.'
        ]
      },
      {
        title: 'keep the rest at a distance',
        body: [
          'Some scripts cannot be sealed or copied. For them the question is not "how do we check them?", but "**where** may they run?" On the page with the opening hours, a counter does little harm. In the checkout it can read each key that is pressed.',
          'At Brambleby the rule is one sentence: "On pages with a password or a card, only our own code runs." The tag manager, with which marketing can put in new scripts without a release, is not loaded there. The card field is an iframe by the payment provider. And a partner who has to be in the checkout gets a box on a domain of its own.',
          'The last wall is the CSP. `script-src` says what may be loaded, and `connect-src` says where data may go. If a package in our own files goes bad after all, it at least cannot simply send its loot to any address.'
        ]
      },
      {
        title: 'sort the warnings by place',
        body: [
          { figure: 'sort' },
          '`npm audit` compares with a list of known weaknesses. It does not know whether you use the weak spot. So there are 40 warnings, day after day, and after two weeks nobody looks any more. The worst reaction is `npm audit fix --force`: it installs new main versions which nobody has tried.',
          'Sort by place, and only then by severity. Is the package in the files for the **browser**? The build knows this exactly, so we ask it. In the test, one package was imported but shaken off by the bundler, so it is not delivered at all. Does it run on the **server**? Or only while **building**?',
          { table: { title: 'What to do with a warning', head: ['Where', 'Example', 'When'], rows: [
            ['Browser or server, a fix exists', 'HTML cleaner', 'Today'],
            ['Browser or server, no fix', 'Date library', 'Can the weak spot be reached? Replace or shield'],
            ['Only when building', 'Pattern search in a lint tool', 'With the next update'],
            ['Building, but with files by strangers', 'Image converter', 'Like server'],
            ['Not used any more at all', 'Old plugin', 'Delete it']
          ] } },
          'Each postponed warning gets a sentence and a date: "only in the lint tool, look again on 1 March". Then the list is empty on a normal day. And if something appears on it, somebody looks.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview, walk along the stations: maker, registry, our computers, our files, browser. For each, one means. Most people begin with the browser and SRI. If you begin with the install script, because it runs first and gets at the most, that shows you have understood the danger.',
      'And be honest about the limits. The lockfile and SRI say "the same", not "good". The waiting time does not help against somebody who is patient. So there are several walls, and none of them has to be perfect.'
    ],
    staffIntro: 'A staff-level answer adds four things: the day on which it happens, the build machine, how one deals with updates in general, and what one tells the marketing department.',
    staffPoints: [
      { title: 'The day on which it happens', body: [
        'At 11 o\'clock it is in the news: `ink-names` 1.0.1 is malicious. Now there are three questions, and each should take five minutes at most. **Do we have it?** For this you need a list of all packages of all projects, also those of last week. **Did it run, and where?** Computers of the developers, build machine, live. **Which keys were there?** These are exchanged, all of them, straight away, even if "probably nothing happened".',
        { callout: { kind: 'staff', paras: ['Practise it with a harmless package: "Assume that `esbuild` 0.28 were malicious. Where do we have it?" At the first attempt this usually takes a whole afternoon. That is the best argument for the list, also known as an SBOM.'] } }
      ] },
      { title: 'The build machine is the real target', body: [
        'It has the key to the live server, and on it hundreds of packages by strangers run each day. So separate them: one step installs and builds, **without** any keys. A second one takes the finished files and publishes them, and in it no foreign package runs. Instead of a key that is valid for years, it gets a permission for this one run, for a few minutes. Then a malicious package finds nothing worth stealing.'
      ] },
      { title: 'Updates: small, regular, boring', body: [
        'Whoever never updates out of fear has all known weaknesses instead of the unknown ones. Whoever updates at once is the taster for everybody else. In between lies: a robot suggests updates once a week, small ones together, at least seven days old, and the tests decide. Main versions one by one, by a person. The rhythm is important. A project that was updated last week can take an urgent fix within an hour. One that was last updated two years ago cannot.'
      ] },
      { title: 'What you tell marketing', body: [
        'The tag manager is there because releases used to be slow. If you simply forbid it, a way round will be found. So offer something: on all pages without a sign-in and without a card, it goes on. For the rest there is a form, and within two days a script is copied, checked and built in. And once a quarter everybody goes through the list together: "What is this one for? Does anybody still look at it?" At Brambleby, 9 out of 14 were gone after the first round.'
      ] }
    ],
    walks: [
      { label: '.npmrc and the build', lang: 'sh',
        code: `# .npmrc, lies in the repository
ignore-scripts=true          # nothing runs while installing
min-release-age=7            # days; since npm 11.10
save-exact=true              # write 1.0.0, not ^1.0.0

# build step 1: foreign code runs here, so there are no keys here
npm ci
node gate.js                 # only in pull requests
npm run build

# build step 2: a separate machine, only gets the finished files
#               and a permission that is valid for a few minutes`,
        notes: [
          'If a package needs its script, start exactly this one by hand after `npm ci`, for example with `npm rebuild esbuild --ignore-scripts=false`.',
          'With `ignore-scripts=true`, `npm run build` goes on working. Only `prebuild` and `postbuild` of your own are left out.',
          'pnpm, Yarn and Bun have similar settings with other names.'
        ] },
      { label: 'gate.js: reads the lockfile for you', lang: 'js',
        code: `// Runs in each pull request: what does this change to the lockfile really bring in?
const DAY = 86_400_000;
const name = path => path.slice(path.lastIndexOf('node_modules/') + 13);

// One letter more, fewer, different or swapped: lodahs, reactt
export function nearly(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1)
    || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

export async function review(before, after, { publishedAt, known, now = Date.now(), days = 7,
  registry = 'https://registry.npmjs.org/' }) {
  const found = [];
  for (const [path, p] of Object.entries(after.packages)) {
    if (!path || p.link) continue;
    const old = before.packages[path], id = name(path), say = why => found.push(\`\${id}@\${p.version}: \${why}\`);
    if (old && old.version === p.version && old.integrity !== p.integrity) say('same version, other content');
    if (old && old.integrity === p.integrity && old.resolved === p.resolved) continue;      // nothing new here

    const real = p.name ?? id, file = \`\${real.split('/').pop()}-\${p.version}.tgz\`;
    if (!p.integrity) say('no fingerprint');
    if (p.resolved !== \`\${registry}\${real}/-/\${file}\`) say(\`comes from \${p.resolved}\`);
    if (p.hasInstallScript && !old?.hasInstallScript) say('wants to run a script while installing');
    if (!old) {
      const twin = known.find(k => nearly(real, k));
      say(twin ? \`new, and nearly called \${twin}\` : 'new');
    }
    const age = (now - await publishedAt(real, p.version)) / DAY;
    if (!(age >= days)) say(\`only \${Math.max(0, Math.floor(age)) || 0} days old\`);
  }
  return found;
}`,
        notes: [
          '`publishedAt` asks the registry: the answer for a package has a field `time` with a date for each version.',
          '`known` is a list of the few thousand most used names.',
          'The findings are written as a comment on the pull request. Whether they block is up to you. For "comes from" and "other content" they should.'
        ] },
      { label: 'sri.js: the seal', lang: 'js',
        code: `// After building: a fingerprint for each file that the page loads.
import { createHash } from 'node:crypto';

export const fingerprint = bytes => \`sha384-\${createHash('sha384').update(bytes).digest('base64')}\`;

export function scriptTag(url, bytes) {
  return \`<script src="\${url}" integrity="\${fingerprint(bytes)}" crossorigin="anonymous" defer></script>\`;
}

// What the browser does with it: only the strongest kind counts, one match is enough.
export function fits(bytes, integrity) {
  const all = integrity.trim().split(/\\s+/).map(x => /^(sha256|sha384|sha512)-([^?]+)/.exec(x)).filter(Boolean);
  if (!all.length) return true;                                     // nothing it understands: no check!
  const best = all.map(m => m[1]).sort().at(-1);
  return all.some(([, kind, hash]) => kind === best && createHash(kind).update(bytes).digest('base64') === hash);
}`,
        notes: [
          '`fits` imitates the browser, so that one can test. You do not need it in the page.',
          'A trap: if the value contains only kinds that the browser does not know, it does not check at all. A typing mistake in `sha384-` therefore switches the protection off silently.',
          'For modules there is `integrity` in the import map as well. And the header `Integrity-Policy` can demand that each script has a fingerprint.'
        ] },
      { label: 'triage.js: which warning first?', lang: 'js',
        code: `// 40 alarms. Which ones reach our customers, which ones our build machine, and which nobody?
//   audit:   the answer of \`npm audit --json\`
//   lock:    package-lock.json
//   shipped: names of the packages that are in the files for the browser
export function shippedPackages(metafile) {                         // from esbuild: { metafile: true }
  const names = new Set();
  for (const out of Object.values(metafile.outputs))
    for (const [file, { bytesInOutput }] of Object.entries(out.inputs)) {
      const m = /.*node_modules\\/((?:@[^/]+\\/)?[^/]+)/.exec(file);
      if (m && bytesInOutput > 0) names.add(m[1]);                   // imported, but shaken off: not shipped
    }
  return names;
}

const weight = { critical: 4, high: 3, moderate: 2, low: 1, info: 0 };

export function triage(audit, lock, shipped) {
  return Object.values(audit.vulnerabilities).map(v => {
    const places = v.nodes.map(n => lock.packages[n]).filter(Boolean);
    const where = shipped.has(v.name) ? 'browser' : places.some(p => !p.dev) ? 'server' : 'build';
    return { name: v.name, severity: v.severity, where, fix: Boolean(v.fixAvailable) };
  }).sort((a, b) => ['browser', 'server', 'build'].indexOf(a.where) - ['browser', 'server', 'build'].indexOf(b.where)
    || weight[b.severity] - weight[a.severity]);
}`,
        notes: [
          'If you use another bundler: nearly all of them can write a list of which file went into which bundle.',
          '"server" also contains packages that are listed under `dependencies` but only used when building. Move them to `devDependencies`, then the list gets more honest.'
        ] }
    ],
    demos: [
      {
        title: 'Monday, 9 o\'clock',
        intro: 'Version 1.0.1 has been out for three hours. Choose what Brambleby has set up, and see how far it gets.',
        markup: `<div class="demo-controls"><label><input type="checkbox" value="wait"> wait 7 days</label><label><input type="checkbox" value="lock"> lockfile and npm ci</label><label><input type="checkbox" value="scripts"> no install scripts</label><label><input type="checkbox" value="gate"> gate reads the lockfile</label><label><input type="checkbox" value="csp"> CSP with connect-src</label><label><input type="checkbox" class="sc-up"> Fergus updates on purpose</label></div>
          <div class="demo-stage"><ol class="sc-list"></ol></div><p class="demo-readout sc-read" aria-live="polite"></p>`,
        css: '.sc-list{margin:0;padding-left:22px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = v => root.querySelector(`input[value=${v}]`).checked;
          function show() { const rows = [], up = $('.sc-up').checked; let end = ''; const stop = t => { rows.push(t); end = 'It never got into the shop.'; };
            if (on('lock') && !up) stop('npm ci installs 1.0.0, as written down.'); else { rows.push(up ? 'Fergus asks for the newest version.' : 'npm install finds ^1.0.0 and looks for something newer.'); if (on('wait')) stop('1.0.1 is three hours old. npm takes 1.0.0.'); else { rows.push('1.0.1 is downloaded.'); const key = !on('scripts'); rows.push(key ? 'Its script runs and reads the key for the live server.' : 'Its script does not run.'); if (on('gate')) { rows.push('In the pull request it says: wants to run a script, 0 days old. Fergus stops.'); end = key ? 'The shop is safe, but the key is gone: exchange it today.' : 'It never got into the shop.'; } else { rows.push('It is built in and gets to the customers.', on('csp') ? 'It wants to send data to a foreign address. The browser refuses.' : 'It sends what people type to a foreign address.'); end = [key ? 'The key is stolen.' : '', on('csp') ? 'The data of the customers stays, this time.' : 'The data of the customers is stolen.'].filter(Boolean).join(' '); } } }
            G.put($('.sc-list'), rows.map(t => G.el('li', {}, t))); G.put($('.sc-read'), end); }
          for (const i of root.querySelectorAll('input')) i.addEventListener('change', show); show();
        },
        read: 'Tick only the gate: the shop is saved, and the key is gone all the same. The script was faster than the review.'
      },
      {
        title: 'The seal',
        intro: 'Change the file, and see what the browser does. The fingerprint here is shortened and only for play.',
        markup: `<div class="demo-controls"><label>Contents of pay.js <input type="text" class="sl-t" value="pay()" spellcheck="false" autocomplete="off"></label><button type="button" class="demo-btn sl-seal">Seal this version</button><label><input type="checkbox" class="sl-c" checked> crossorigin and header</label></div>
          <div class="demo-stage"><ul class="sl2-list"></ul></div><p class="demo-readout sl2-read" aria-live="polite"></p>`,
        css: '.sl2-list{margin:0;padding-left:20px;font:13px ui-monospace,monospace;display:grid;gap:6px;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), print = t => { let a = 2166136261, b = 5381; for (const c of t) { a = Math.imul(a ^ c.charCodeAt(0), 16777619); b = Math.imul(b, 33) ^ c.charCodeAt(0); } a = Math.imul(a ^ a >>> 15, 2246822507); b = Math.imul(b ^ b >>> 13, 3266489909); return ((a ^ a >>> 13) >>> 0).toString(36).padStart(7, '0') + ((b ^ b >>> 16) >>> 0).toString(36).padStart(7, '0'); }; let seal = print('pay()');
          function show() { const now = print($('.sl-t').value), cors = $('.sl-c').checked; G.put($('.sl2-list'), [G.el('li', {}, `in the script tag: play-${seal}`), G.el('li', {}, `of the file:       play-${now}`)]); G.put($('.sl2-read'), !cors ? 'Not loaded at all: without CORS the browser may not check, so it refuses.' : now === seal ? 'Fits. The script runs.' : 'Does not fit. The script is not run.'); }
          $('.sl-t').addEventListener('input', show); $('.sl-c').addEventListener('change', show); $('.sl-seal').addEventListener('click', () => { seal = print($('.sl-t').value); show(); }); show();
        },
        read: 'Add a single character. Then seal the wrong version: the browser is satisfied. A seal says "the same", not "good".'
      }
    ],
    mistakes: [
      { wrong: '`npm install` on the build machine.', right: '`npm ci`. It installs what is written down, or nothing.' },
      { wrong: 'Always the newest version on the day it comes out.', right: 'Wait seven days. Others find the bad ones for you.' },
      { wrong: 'Install scripts for all packages.', right: 'Off, and a short list of exceptions.' },
      { wrong: 'Scrolling past the lockfile in the review.', right: 'A program reads it and only says what is unusual.' },
      { wrong: '`integrity` on a script that its maker updates in place.', right: 'It breaks at the next update. Copy it, or keep it away from sensitive pages.' },
      { wrong: '`npm audit fix --force`.', right: 'Installs new main versions without testing. Sort by place, then update deliberately.' },
      { wrong: 'Keys in the same build step in which foreign packages run.', right: 'Two steps: building without keys, publishing without foreign code.' }
    ],
    say: [
      'I think in stations: maker, registry, our computers, our files, browser. At each one there is something small in the way. The most dangerous moment is the installation, because foreign code can run there next to our keys. So install scripts are off, and the build step has no keys.',
      'We install with `npm ci` from the lockfile, and only take versions that are at least a week old. The lockfile guarantees that it is the same thing, not that it is good. That is why a small program reads each change to it: new packages, similar names, new install scripts, other sources, very young versions.',
      'For scripts from other servers I use SRI if the file never changes, or copy it to our own server. Scripts that change all the time stay away from pages with a password or a card. The CSP limits where data can go.',
      'I sort `npm audit` by place first: is the package in the files for the browser, on the server, or only in the build? The bundler can tell us. Then by severity. Whatever is postponed gets a reason and a date, so that the list is normally empty.'
    ],
    follow: [
      ['Isn\'t it dangerous to take security updates seven days late?', 'For these there is an exception, for exactly this package and by hand. Most updates are no security updates, though. And a published weakness in a frontend package is rarely exploited within hours, whereas a hijacked package strikes at the first `npm install`. Weigh up the two: the waiting time costs little in the first case, and prevents a lot in the second. Your robot for updates usually has a setting for both.'],
      ['What does a signed proof of origin for a package bring?', 'Some packages are published with a proof (npm calls it provenance): "this archive was built from this commit by this pipeline". With it one can notice if somebody has published from their own computer with a stolen password. That would have helped with `ink-names`. It says nothing about whether the commit is good. If a package has always had this proof, and the new version has not, that is a very good reason for an alarm. Put it into the gate.'],
      ['Can one not simply lock the packages into the repository?', 'You can check in `node_modules` or keep a registry of your own that stores copies. Both help if the registry is down or a version disappears. They do not help against a malicious version: you then have a copy of the malicious one. A registry of your own is still worth it for larger companies, as it is **one** place for the waiting time and for blocking a package for all projects at once.'],
      ['What about AI tools that suggest packages?', 'They sometimes invent names that sound right. Somebody can register such names and wait. So the same rule applies as for a tip from a colleague: look at the package first, its age, its maker, its number of downloads. The gate shows each new package, no matter who suggested it. And if an AI agent itself runs `npm install`, then in an environment without keys and with install scripts switched off.'],
      ['How do you convince a team that this is worth it?', 'With an exercise of 20 minutes. Write a harmless package with an install script that prints the names of all environment variables, only the names. Install it on the build machine, and look at the list together. Usually there are eight to twelve keys on it, and somebody says: "Why is **that one** in there?" After that nobody asks about the point any more. And four of the five measures are one line each.']
    ],
    quiz: [
      ['When does a malicious package run for the first time?', 'When installing, on your own computer and the build machine, through its install script.'],
      ['The registry delivers a different archive for the same version. What does `npm ci` do?', 'It stops with `EINTEGRITY`, because the fingerprint is in the lockfile.'],
      ['Somebody changes address and fingerprint in the lockfile itself. What does `npm ci` do?', 'It installs the other archive without a warning. That is what the gate in the review is for.'],
      ['When should you not use `integrity`?', 'With a file that changes under the same address.'],
      ['A critical warning in a lint tool, a moderate one in the HTML cleaner of the page. Which first?', 'The one in the page. The place counts first, then the severity.'],
      ['What does SRI say about a file which you have sealed yourself after it had been poisoned?', 'That it fits. A seal says "the same", not "good".'],
      ['Why two build steps?', 'In the one with foreign code there are no keys, and in the one with keys there is no foreign code.']
    ],
    takeaways: [
      'Most of your app was written by strangers.',
      'Foreign code first runs when installing.',
      'Install scripts off, short list of exceptions.',
      'Seven days old, or not at all.',
      '`npm ci`, and a program reads the lockfile.',
      'Seal only what never changes.',
      'With a password or card: only our own code.',
      'Warnings: first the place, then the severity.'
    ],
    related: ['security-headers-csp', 'xss', 'trusted-types-dom-sinks', 'mfe-partner-remote-checkout-sandbox', 'tame-third-party-scripts'],
    staff: [
      '"Do we have it?" has to take five minutes.',
      'Building without keys, publishing without foreign code.',
      'Update weekly, small and boring.',
      'Offer marketing a way, do not just forbid.'
    ],
    sources: [
      ['npm Docs: npm ci', 'https://docs.npmjs.com/cli/v11/commands/npm-ci'],
      ['npm Docs: config, min-release-age and ignore-scripts', 'https://docs.npmjs.com/cli/v11/using-npm/config'],
      ['GitHub Changelog: breaking changes for npm v12', 'https://github.blog/changelog/2026-06-09-upcoming-breaking-changes-for-npm-v12/'],
      ['InfoQ: npm 12 released', 'https://www.infoq.com/news/2026/08/npm-12-released/'],
      ['MDN: Subresource Integrity', 'https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity'],
      ['OWASP: NPM Security', 'https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html'],
      ['esbuild: Metafile', 'https://esbuild.github.io/api/#metafile']
    ],
    portal: {
      good: [
        'Foreign code first runs **while installing**, next to your keys: `ignore-scripts=true` (npm 12 has this by default), `min-release-age=7`, `npm ci`. The lockfile says \"the same\", not \"good\", and a tampered lockfile is installed without a warning, so a small program reads each change: new package, similar name, new script, other source, too young.',
        'SRI (`integrity` + `crossorigin`) only for files that **never change**; otherwise copy them. No foreign scripts on pages with a password or card; `connect-src` as the last wall. `npm audit`: sort by **place** (browser, server, build; ask the bundler), then severity. Build without keys, publish without foreign code.'
      ],
      code: { lang: 'js', tags: ['npm', 'lockfile', 'supply-chain', 'sri'], src: "// In each pull request: what does the change to package-lock.json bring in?\nexport function review(before, after, registry = 'https://registry.npmjs.org/') {\n  const found = [];\n  for (const [path, p] of Object.entries(after.packages)) {\n    const old = before.packages[path];\n    if (!path || p.link) continue;\n    if (old && old.integrity === p.integrity && old.resolved === p.resolved) continue;\n\n    const say = why => found.push(`${path}@${p.version}: ${why}`);\n    if (!old) say('new');\n    if (old?.version === p.version) say('same version, other content');\n    if (!p.integrity) say('no fingerprint');\n    if (!p.resolved?.startsWith(registry)) say(`comes from ${p.resolved}`);\n    if (p.hasInstallScript && !old?.hasInstallScript) say('wants to run a script');\n  }\n  return found;                                            // empty: say nothing\n}" }
    }
  });
})();
