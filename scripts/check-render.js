// Opens every page in a real Chrome over file://, on a desktop and a phone width.
// Fails on script errors, raw marks, missing text and sideways scrolling.
// Usage: node scripts/check-render.js [guide ids]
const path = require('path');
const { pathToFileURL } = require('url');
const { loadApp, ROOT } = require('./load-app');
const { marks } = require('./check-guide');
const { openBrowser } = require('./browser');

const { files, guides, get } = loadApp();
const only = process.argv.slice(2).map(f => path.basename(f, '.js'));
const routes = only.length ? only.map(id => 'guide/' + id) : [
  '', 'guides', 'concepts', 'nothing-here',
  ...get('TRACKS').flatMap(t => ['track/' + t.id, 'portal/' + t.id]),
  ...files.map(f => 'guide/' + f.id)
];
const index = pathToFileURL(path.join(ROOT, 'index.html')).href;
const problems = [];
const total = routes.length;

(async () => {
  const browser = await openBrowser();
  const worker = async () => {
    const page = await browser.newPage();
    await page.open(index);
    for (let route; (route = routes.shift()) !== undefined;) {
      const bad = text => problems.push(`#/${route}: ${text}`);
      const id = route.startsWith('guide/') ? route.slice(6) : '';
      try {
        await page.size(1440, 900);
        await page.run(`location.hash = ${JSON.stringify('#/' + route)}; await new Promise(r => setTimeout(r));`);
        await page.until(id ? `document.querySelector('#done')?.dataset.id === ${JSON.stringify(id)}` : `document.querySelector('#app h1')`);
        const wide = `const w = document.documentElement; return w.scrollWidth > w.clientWidth ? [...document.querySelectorAll('body *')].filter(x => x.getBoundingClientRect().right > w.clientWidth + 1 && !x.closest('.scroll,pre,.http')).slice(0, 2).map(x => x.tagName + '.' + String(x.className)).join(', ') || ('page ' + w.scrollWidth + '>' + w.clientWidth) : '';`;
        const desktop = await page.run(wide);
        await page.size(375, 800, true);
        const phone = await page.run(`void document.documentElement.offsetHeight; ${wide}`);
        if (desktop) bad('scrolls sideways on desktop: ' + desktop);
        if (phone) bad('scrolls sideways on a phone: ' + phone);
        const html = await page.run(`return document.getElementById('app').innerHTML`);
        const mark = marks(html);
        if (mark) bad(`raw Markdown: "${mark}"`);
        if (id) {
          const flat = s => s.replace(/[\s`*]/g, '');
          const text = flat(await page.run(`return document.getElementById('app').textContent`));
          const g = guides[id];
          for (const [what, value] of [['title', g.title], ['goal', g.goal], ['last step', g.steps.at(-1)[2]], ['practice', g.practice.title], ['last answer', g.quiz.at(-1)[1]], ['rule', g.rule]])
            if (!text.includes(flat(value))) bad(`${what} is missing from the page`);
        }
      } catch (e) {
        const shown = await page.run(`return location.hash + ' shows: ' + document.getElementById('app').textContent.replace(/\\s+/g, ' ').slice(0, 120)`).catch(x => x.message);
        bad(`${e.message.split('\n')[0]} (${shown})`);
      }
      while (page.errors.length) bad('script error: ' + page.errors.pop().split('\n')[0]);
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker)).finally(browser.close);
  problems.forEach(p => console.log(p));
  console.log(`Pages opened: ${total}, problems: ${problems.length}`);
  process.exitCode = problems.length ? 1 : 0;
})();
