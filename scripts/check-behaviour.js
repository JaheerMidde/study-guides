// Uses the portal like a reader does: searching, filtering, writing notes, restoring a backup,
// moving by keyboard and opening the phone menu. Runs in a real Chrome over file://.
const assert = require('assert/strict');
const path = require('path');
const { pathToFileURL } = require('url');
const { openBrowser } = require('./browser');

const index = pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href;
const tests = {
  async 'search finds every word in any order'(p) {
    await p.open(index);
    await p.type('#search', 'hydration react');
    await p.until(`document.querySelector('#list mark')`);
    const hits = await p.count('#list .q');
    assert.ok(hits >= 10 && hits < 100, `${hits} results`);
    assert.equal(await p.text('aside [data-count=""] span'), String(hits));
    assert.ok(await p.count('aside .none') > 0, 'empty categories are dimmed');
    assert.match((await p.text('#list .q .name')).toLowerCase(), /hydration|react/, 'title matches come first');
    await p.run(`document.getElementById('clear').click()`);
    await p.until(`document.querySelectorAll('#list .q').length === GUIDES.length`);
    assert.equal(await p.run(`return document.activeElement.id`), 'search');
  },
  async 'typing right after opening misses nothing'(p) {
    await p.open(index);
    await p.run(`const b = document.getElementById('search'); b.value = 'xss'; b.dispatchEvent(new Event('input'));`);
    await p.until(`PORTAL_INDEX && document.querySelectorAll('#list .q').length < 100`);
    assert.equal(await p.count('#list .q'), await p.run(`return questions().filter(x => found(x, ['xss'])).length`));
  },
  async 'special characters in a search are safe'(p) {
    await p.open(index);
    for (const q of ['<script>', '&amp;', '.*(', '"><img src=x onerror=alert(1)>', 'a<b']) {
      await p.type('#search', q);
      await p.run(`await new Promise(r => setTimeout(r, 80)); await loadIndex();`);
      assert.equal(await p.count('#app img, #list script'), 0, q);
    }
    assert.equal(p.dialogs.length, 0);
  },
  async 'filters combine, and an empty list offers a way out'(p) {
    await p.open(index + '#/portal/security');
    await p.run(`document.querySelector('[data-level=Hard]').click()`);
    const hard = await p.run(`return GUIDES.filter(g => g.track === 'security' && g.level === 'Hard').length`);
    assert.equal(await p.count('#list .q'), hard);
    await p.run(`document.querySelector('.filters [data-done=done]').click()`);
    assert.equal(await p.count('#list .q'), 0);
    await p.run(`document.querySelector('[data-reset=filters]').click()`);
    assert.equal(await p.count('#list .q'), await p.run(`return GUIDES.filter(g => g.track === 'security').length`));
  },
  async 'a card fills when opened, and its tags filter the list'(p) {
    await p.open(index);
    await p.run(`document.querySelector('#list .q').open = true`);
    await p.until(`document.querySelector('#list .q .block.good')`);
    await p.run(`document.querySelector('#list .q .hash a').click()`);
    await p.until(`document.getElementById('search').value.startsWith('#') && document.querySelectorAll('#list .q').length < GUIDES.length`);
    assert.ok(await p.count('#list .q') > 0);
    await p.run(`document.getElementById('clear').click()`);
    await p.until(`document.querySelectorAll('#list .q').length === GUIDES.length`);
  },
  async 'notes survive a reload and leaving the page at once'(p) {
    await p.open(index + '#/guide/star');
    await p.until(`document.querySelector('[data-note]')`);
    await p.type('[data-note]', 'My launch story <b>');
    await p.until(`document.querySelector('.note-status').textContent === 'Saved'`);
    await p.type('[data-note]', 'Changed, then left');
    await p.run(`location.hash = '#/guides'`);
    await p.until(`document.querySelector('.topics')`);
    await p.open('about:blank');
    await p.open(index + '#/guide/star');
    await p.until(`document.querySelector('[data-note]')`);
    assert.equal(await p.run(`return document.querySelector('[data-note]').value`), 'Changed, then left');
  },
  async 'backup, clear and restore give the same data'(p) {
    await p.open(index + '#/guides');
    const before = await p.run(`store.set('notes:star', 'one'); store.set('notes:xss', 'two\\n<x>'); store.set('done:xss', '1'); window.file = JSON.stringify(backup()); return file;`);
    await p.run(`localStorage.clear(); restore(file);`);
    assert.equal(await p.run(`return JSON.stringify(backup())`), before);
    await p.run(`store.set('notes:star', 'newer')`);
    p.acceptDialogs = false;
    assert.equal(await p.run(`return restore(file)`), 'Nothing was changed.');
    assert.match(p.dialogs.at(-1), /replaces 1 note/);
    assert.equal(await p.run(`return store.get('notes:star')`), 'newer');
    p.acceptDialogs = true;
    for (const bad of ['hello', 'null', '[]', '{"app":"other"}', '{"app":"staff-prep","version":1,"notes":null,"done":[]}'])
      assert.match(await p.run(`try { restore(${JSON.stringify(bad)}); return 'accepted'; } catch (e) { return e.message; }`), /not a backup/);
    await p.run(`restore(JSON.stringify({ app: 'staff-prep', version: 1, notes: { evil: 'x', xss: 5 }, done: ['nope'] }))`);
    assert.equal(await p.run(`return store.get('notes:evil') + store.get('done:nope')`), '');
    assert.match(await p.run(`return notesAsMarkdown()`), /## Behavioural[\s\S]*newer/);
  },
  async 'keyboard moves through the list'(p) {
    await p.open(index);
    await p.run(`document.body.focus()`);
    await p.key('/', { text: '/', code: 191 });
    assert.equal(await p.run(`return document.activeElement.id`), 'search');
    await p.run(`document.querySelector('#list summary').focus()`);
    const at = () => p.run(`return [...document.querySelectorAll('#list summary')].indexOf(document.activeElement)`);
    await p.key('ArrowDown', { code: 40 });
    assert.equal(await at(), 1);
    await p.key('End', { code: 35 });
    assert.equal(await at(), await p.count('#list summary') - 1);
    await p.key('Home', { code: 36 });
    assert.equal(await at(), 0);
  },
  async 'a new page moves focus to its heading and names the tab'(p) {
    await p.open(index);
    await p.run(`location.hash = '#/concepts/accessibility'`);
    await p.until(`document.activeElement.id === 'c-accessibility'`);
    await p.run(`location.hash = '#/guide/xss'`);
    await p.until(`document.querySelector('#done') && document.activeElement.tagName === 'H1'`);
    assert.match(await p.run(`return document.title`), /Staff Prep$/);
    await p.run(`document.querySelector('[data-skip]').click()`);
    assert.equal(await p.run(`return document.activeElement.id + location.hash`), 'app#/guide/xss');
  },
  async 'the phone menu opens, closes and gives focus back'(p) {
    await p.size(375, 800, true);
    await p.open(index);
    assert.equal(await p.run(`return getComputedStyle(document.querySelector('#app aside')).visibility`), 'hidden');
    await p.run(`document.getElementById('menu').focus(); document.getElementById('menu').click()`);
    assert.equal(await p.run(`return document.getElementById('menu').getAttribute('aria-expanded') + document.querySelector('#app section').inert + Boolean(document.activeElement.closest('aside'))`), 'truetruetrue');
    await p.key('Escape', { code: 27 });
    assert.equal(await p.run(`return document.activeElement.id + document.body.classList.contains('menu-open')`), 'menufalse');
    await p.run(`document.getElementById('menu').click(); document.querySelector('.cats a').click()`);
    await p.until(`location.hash === '#/portal/web' && !document.body.classList.contains('menu-open') && !document.querySelector('.bar').inert`);
  },
  async 'a step-through moves forward, back and to the start'(p) {
    await p.open(index + '#/guide/event-loop');
    await p.until(`document.querySelector('#done')`);
    const at = () => p.run(`return [...document.querySelectorAll('.stepper .frame')].findIndex(f => !f.hidden)`);
    const press = n => p.run(`const b = document.querySelector('[data-step="${n}"]'); b.focus(); b.click();`);
    const last = await p.count('.stepper .frame') - 1;
    for (let i = 0; i < last; i++) await press(1);
    assert.equal(await at(), last);
    assert.equal(await p.run(`return document.querySelector('[data-step="1"]').disabled && document.activeElement.dataset.step`), '-1');
    assert.match(await p.text('.stepper [aria-live]'), /Only then/);
    await press(-1);
    assert.equal(await at(), last - 1);
    await press(0);
    assert.equal(await at(), 0);
  },
  async 'a full quiz counts right and wrong answers'(p) {
    for (const id of ['let-var', 'js-output-prediction', 'js-rapid-fire', 'react-rapid-fire', 'html-css-browser-rapid-fire']) {
      await p.open(index + '#/guide/' + id);
      await p.until(`document.querySelector('#done')?.dataset.id === '${id}'`);
      // Answer the first two questions wrong and the rest right.
      const result = await p.run(`document.querySelector('[data-quiz=start]').click();
        for (let i = 0; i < 15; i++) {
          const right = quiz.list[i].options[0];
          document.querySelector('[data-pick="' + quiz.order[i].findIndex(o => (o === right) === (i > 1)) + '"]').click();
          if (document.activeElement.dataset.quiz !== 'next') throw new Error('focus is not on Next');
          if (!document.querySelector('.verdict').textContent.startsWith(i > 1 ? 'Right' : 'Not quite')) throw new Error('wrong verdict at ' + i);
          document.querySelector('[data-pick="0"]').click();   // a second answer must not count
          document.querySelector('[data-quiz=next]').click();
        }
        const score = document.querySelector('#quiz-run h3').textContent, missed = document.querySelectorAll('#quiz-run .myth').length;
        document.querySelector('[data-quiz=missed]').click();
        return score + ' | ' + missed + ' | ' + quiz.list.length;`);
      assert.equal(result, 'You got 13 of 15 | 2 | 2', id);
    }
  },
  async 'copy gives the exact source'(p) {
    await p.open(index + '#/guide/event-loop');
    await p.until(`document.querySelector('#done')`);
    const same = await p.run(`const g = GUIDE_CACHE['event-loop'];
      const want = g.blocks.blocks.map(b => b === 'main' ? g.code : b.src);
      const boxes = [...document.querySelectorAll('#s6 > .block.code pre')].map(x => x.textContent);
      return JSON.stringify(want) === JSON.stringify(boxes);`);
    assert.ok(same);
  }
};

(async () => {
  const browser = await openBrowser();
  let failed = 0;
  for (const [name, test] of Object.entries(tests)) {
    const page = await browser.newPage();
    page.type = (where, text) => page.run(`const x = document.querySelector(${JSON.stringify(where)}); x.value = ${JSON.stringify(text)}; x.dispatchEvent(new Event('input', { bubbles: true }));`);
    page.count = where => page.run(`return document.querySelectorAll(${JSON.stringify(where)}).length`);
    page.text = where => page.run(`return document.querySelector(${JSON.stringify(where)}).textContent`);
    try {
      await page.call('Page.bringToFront');
      await test(page);
      assert.deepEqual(page.errors, []);
      console.log('ok     ', name);
    } catch (e) { failed++; console.log('FAILED ', name, '\n        ', String(e.message).split('\n').slice(0, 6).join('\n         ')); }
    await page.call('Page.navigate', { url: 'about:blank' }).catch(() => {});
  }
  await browser.close();
  console.log(`${Object.keys(tests).length} behaviours, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
})();
