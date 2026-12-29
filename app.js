const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Inline marks: `code`, ``code with ` inside``, **bold**, *italic* and ***both***. Code is set aside first, so a * inside it stays as it is.
const italic = s => s.replace(/(^|[^\w*])\*(?![\s*])([^*\n]*[^*\s])\*(?![\w*])/g, '$1<em>$2</em>');
const rich = s => {
  const code = [];
  const text = esc(s).replace(/(?<!`)(`+)(?!`)([\s\S]+?)(?<!`)\1(?!`)/g, (_, ticks, c) =>
    `\x00${code.push(ticks.length > 1 ? c.replace(/^ (?=`)|(?<=`) $/g, '') : c) - 1}\x00`);
  return italic(text.replace(/\*\*(?=\S)((?:(?!\*\*)[^\n])+\*?)\*\*(?!\*)/g, (_, b) => `<b>${italic(b)}</b>`))
    .replace(/\x00(\d+)\x00/g, (_, i) => `<code>${code[i]}</code>`);
};
// The same text without marks, for attributes such as aria-label.
const plain = s => esc(String(s).replace(/`|\*\*/g, ''));

// localStorage can be blocked (private windows), so never let it break a page.
const store = {
  get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch { return false; } }
};

// One code box everywhere: language, title, Copy button and coloured source.
const codeBox = (lang, src, title = '') => `<div class="codebar"><span>${esc(highlight.label(lang))}</span>${title ? `<span class="what">${title}</span>` : ''}<button data-copy>Copy</button></div><pre tabindex="0"><code>${highlight.paint(src, lang)}</code></pre>`;

const guidesIn = t => GUIDES.filter(g => g.track === t.id);
const link = (g, i) => `<a class="tile" href="#/guide/${g.id}">
  <span class="levels">${i !== undefined ? `<span class="tag step">${i}</span>` : ''}<span class="tag ${g.level}">${g.level}</span>${store.get('done:' + g.id) ? ' ✅' : ''}</span>
  <div>${rich(g.title)}</div></a>`;

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const levels = list => ['Easy', 'Medium', 'Hard'].map(l => {
  const n = list.filter(x => x.level === l).length;
  return n ? `<span class="tag ${l}">${n} ${l}</span>` : '';
}).join('');

// The one-by-one order: GUIDES is already sorted by it (data/study-order.js).
const nextGuide = () => {
  const g = GUIDES.find(x => !store.get('done:' + x.id));
  return g ? `Your next guide is number ${GUIDES.indexOf(g) + 1}: <a href="#/guide/${g.id}">${rich(g.title)}</a>.` : 'You have finished every guide.';
};
const stageList = () => {
  let at = 0;
  return STAGES.map(([name, n, note]) => {
    const list = GUIDES.slice(at, at + n), from = at + 1, done = list.filter(g => store.get('done:' + g.id)).length;
    at += n;
    return `<li><a href="#/guide/${list[0].id}">${esc(name)}</a> <small>guides ${from} to ${at}${note ? `, ${esc(note)}` : ''}${done ? `, ${done} finished` : ''}</small></li>`;
  }).join('');
};

// ---------------------------------------------------------------- Review again after 3, 7 and 21 days
const REVIEW_DAYS = [3, 7, 21], DAY = 864e5;
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / DAY);
// 'review:<id>' holds "<how many reviews are done>:<day number of the next one>".
const reviewOf = id => { const [n, day] = store.get('review:' + id).split(':').map(Number); return day ? { n, day } : null; };
const isDue = id => { const r = reviewOf(id); return Boolean(r && r.day <= today()); };
const planReview = (id, n) => store.set('review:' + id, n < REVIEW_DAYS.length ? `${n}:${today() + REVIEW_DAYS[n]}` : '');
const dueGuides = () => GUIDES.filter(g => isDue(g.id));
function dueCard() {
  const due = dueGuides();
  return due.length ? `<div class="card due"><h3>Review again: ${plural(due.length, 'guide')}</h3>
    <p>You finished these some days ago. Answer the check questions without reading first, and mark them as reviewed.</p>
    <ul>${due.slice(0, 10).map(g => `<li><a href="#/guide/${g.id}">${rich(g.title)}</a></li>`).join('')}</ul>${due.length > 10 ? `<p>And ${due.length - 10} more.</p>` : ''}</div>` : '';
}
function doneBox(id) {
  const r = reviewOf(id), left = r && r.day - today();
  return `<button id="done" data-id="${id}">${store.get('done:' + id) ? '✅ Finished (undo)' : 'Mark as finished'}</button>
    ${r && left <= 0 ? ` <button data-reviewed="${id}">I reviewed it</button>` : ''}
    <span class="muted" role="status">${!r ? '' : left > 0 ? `Review it again in ${plural(left, 'day')}.` : 'Time to review this guide again.'}</span>`;
}

function redrawDone(id) {
  document.getElementById('done-box').innerHTML = doneBox(id);
  document.getElementById('done').focus();
}

function guidesHome() {
  const done = GUIDES.filter(g => store.get('done:' + g.id)).length, all = questions();
  return `<h1>Beginner study guides</h1>
  <p class="muted">Interview topics explained from zero: the words first, then a plain explanation, a picture,
  a worked example, a demo and a short spoken answer. ${all.length} questions in ${TRACKS.length} topics.
  You have finished ${done}.</p>
  <div class="card"><h3>How to use these guides</h3><ol>
    <li>Go one guide at a time, in the order below. Each guide builds only on earlier ones.</li>
    <li>Read <b>Words you need first</b> before the explanation.</li>
    <li>In each demo, guess the result <i>before</i> you move a control.</li>
    <li>Answer the check questions without peeking.</li>
    <li>Say the interview answer out loud, in your own words.</li></ol></div>
  <div class="card"><h3>The order, one guide at a time</h3>
    <p>${nextGuide()}</p><ol class="stages">${stageList()}</ol>
    <p>The question list and the <b>Next</b> link under each guide follow this order.</p></div>
  ${dueCard()}
  <p><a href="#/concepts">Browse all guides by concept</a></p>
  <h2>Browse by topic</h2>
  <div class="grid topics">${TRACKS.map(t => {
    const list = all.filter(x => x.track === t);
    return `<a class="tile" href="#/track/${t.id}"><span class="levels">${levels(list)}<span class="tag step">from guide ${GUIDES.findIndex(g => g.track === t.id) + 1}</span></span>
    <b class="name">${esc(t.name)}</b><small>${rich(t.blurb)}</small>
    <span class="count">${plural(list.length, 'question')} available</span></a>`;
  }).join('')}</div>
  <div class="card backup"><h3>Your notes and progress</h3>
    <p>They are stored only in this browser. Save a backup before you clear its data or change computers.</p>
    <p><button data-export="notes">Download notes</button> <button data-export="backup">Download backup</button>
    <label class="button">Restore backup<input type="file" accept="application/json,.json" data-restore></label></p>
    <p class="muted" id="backup-status" role="status"></p></div>`;
}

function guideCodes(gs, prefix) {
  const counts = { Easy: 0, Medium: 0, Hard: 0 };
  const letter = { Easy: 'e', Medium: 'm', Hard: 'h' };
  const short = {};
  const full = {};
  const ordered = ['Easy', 'Medium', 'Hard'].flatMap(l => gs.filter(g => g.level === l));
  for (const g of ordered) {
    const n = String(++counts[g.level]).padStart(2, '0');
    const code = `${letter[g.level]}${n}`;
    short[g.id] = code;
    full[g.id] = `${prefix}-${code}`;
  }
  return { short, full };
}

function renderRoadmap(t, gs, rm, codes) {
  const byId = new Map(gs.map(g => [g.id, g]));
  const cols = rm.columns
    ? rm.columns.map(c => ({ title: c.title, level: c.level, items: c.ids.map(id => byId.get(id)).filter(Boolean) }))
    : ['Easy', 'Medium', 'Hard']
      .map(level => ({ title: rm.cols?.[level] || level, level, items: gs.filter(g => g.level === level) }))
      .filter(c => c.items.length);

  if (!cols.length) return '';

  const nodeW = 208;
  const nodeH = 26;
  const rowGap = 7;
  const topPad = 48;
  const bottomPad = 24;
  const colGap = cols.length === 2 ? 120 : 78;
  const sidePad = 24;
  const totalW = sidePad * 2 + cols.length * nodeW + (cols.length - 1) * colGap;
  const maxRows = Math.max(...cols.map(c => c.items.length));
  const totalH = topPad + maxRows * nodeH + Math.max(0, maxRows - 1) * rowGap + bottomPad;

  const pos = {};
  cols.forEach((col, ci) => {
    const x = sidePad + ci * (nodeW + colGap);
    col.items.forEach((g, ri) => {
      const y = topPad + ri * (nodeH + rowGap);
      pos[g.id] = { x, y, cx: x + nodeW / 2, cy: y + nodeH / 2, ci, ri, level: col.level };
    });
  });

  // Precompute incoming/outgoing adjacency for hover highlighting and tooltips.
  const incoming = {};
  const outgoing = {};
  gs.forEach(g => { incoming[g.id] = []; outgoing[g.id] = []; });
  const edges = (rm.edges || []).filter(([u, v]) => pos[u] && pos[v]);
  edges.forEach(([u, v]) => {
    outgoing[u].push(v);
    incoming[v].push(u);
  });

  let topSkipIdx = 0;
  let botSkipIdx = 0;

  const edgePaths = edges.map(([u, v]) => {
    const a = pos[u], b = pos[v];
    let d;
    let cls = 'rm-edge';
    if (a.ci === b.ci) {
      // Same-column edge: arc gently in the right gutter (or left gutter for last column).
      const goLeft = a.ci === cols.length - 1 && cols.length > 1;
      const sx = goLeft ? a.x : a.x + nodeW;
      const ex = goLeft ? b.x : b.x + nodeW;
      const dist = Math.abs(b.cy - a.cy);
      const bow = Math.min(34, 14 + dist * 0.14) * (goLeft ? -1 : 1);
      d = `M ${sx} ${a.cy} C ${sx + bow} ${a.cy}, ${ex + bow} ${b.cy}, ${ex} ${b.cy}`;
    } else if (Math.abs(b.ci - a.ci) === 1) {
      const forward = b.ci > a.ci;
      const sx = forward ? a.x + nodeW : a.x;
      const ex = forward ? b.x - 1 : b.x + nodeW + 1;
      const mx = (sx + ex) / 2;
      d = `M ${sx} ${a.cy} C ${mx} ${a.cy}, ${mx} ${b.cy}, ${ex} ${b.cy}`;
    } else {
      // Cross-column skip edge: route through the middle column only subtly and dashed,
      // gently separated vertically from straight adjacent lines.
      cls += ' is-skip';
      const forward = b.ci > a.ci;
      const sx = forward ? a.x + nodeW : a.x;
      const ex = forward ? b.x - 1 : b.x + nodeW + 1;
      const goTop = (a.ri + b.ri) / 2 < maxRows / 2;
      const lane = goTop
        ? 34 + (topSkipIdx++ % 2) * 5
        : totalH - 12 - (botSkipIdx++ % 2) * 5;
      const midX1 = sx + (forward ? 1 : -1) * colGap * 0.5;
      const midX2 = ex - (forward ? 1 : -1) * colGap * 0.5;
      // Only route via top/bottom on compact tracks; on tall tracks keep a subtle direct curve.
      if (maxRows <= 10) {
        d = `M ${sx} ${a.cy} C ${midX1} ${a.cy}, ${midX1} ${lane}, ${(sx + ex) / 2} ${lane} S ${midX2} ${b.cy}, ${ex} ${b.cy}`;
      } else {
        const span = Math.abs(ex - sx);
        const lift = (goTop ? -1 : 1) * 14;
        d = `M ${sx} ${a.cy} C ${sx + (forward ? 1 : -1) * span * 0.35} ${a.cy + lift}, ${ex - (forward ? 1 : -1) * span * 0.35} ${b.cy + lift}, ${ex} ${b.cy}`;
      }
    }
    return `<path class="${cls}" data-from="${esc(u)}" data-to="${esc(v)}" d="${d}" marker-end="url(#rm-arrow-${t.id})"/>`;
  }).join('');

  const headers = cols.map((col, ci) => {
    const cx = sidePad + ci * (nodeW + colGap) + nodeW / 2;
    return `<text class="rm-col rm-${col.level}" x="${cx}" y="20">${esc(col.title)}</text>`;
  }).join('');

  const nodes = cols.flatMap(col => col.items.map(g => {
    const p = pos[g.id];
    const label = rm.labels?.[g.id] || g.title;
    const shortText = `${codes.short[g.id]} ${label}`;
    const done = Boolean(store.get('done:' + g.id));
    const prereqAttr = incoming[g.id].join(' ');
    const nextAttr = outgoing[g.id].join(' ');
    return `<a href="#/guide/${esc(g.id)}" class="rm-node rm-${g.level}${done ? ' is-done' : ''}" data-node="${esc(g.id)}" data-in="${esc(prereqAttr)}" data-out="${esc(nextAttr)}" aria-label="${plain(g.title)} (${g.level})">
      <title>${plain(g.title)}</title>
      <rect x="${p.x}" y="${p.y}" width="${nodeW}" height="${nodeH}" rx="6"/>
      <text x="${p.cx}" y="${p.cy + 4}">${esc(shortText)}</text>
    </a>`;
  })).join('');

  return `<figure class="card roadmap" data-roadmap>
    <div class="roadmap-scroll" tabindex="0" role="region" aria-label="${esc(t.name)} learning order diagram">
      <svg viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" role="img" aria-label="Dependency map for ${esc(t.name)}">
        <defs>
          <marker id="rm-arrow-${t.id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 7 4 L 0 7 z" class="rm-arrow-head"/>
          </marker>
          <marker id="rm-arrow-in-${t.id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 7 4 L 0 7 z" class="rm-arrow-head-in"/>
          </marker>
          <marker id="rm-arrow-out-${t.id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 7 4 L 0 7 z" class="rm-arrow-head-out"/>
          </marker>
        </defs>
        ${headers}
        <g class="rm-edges">${edgePaths}</g>
        <g class="rm-nodes">${nodes}</g>
      </svg>
    </div>
    <figcaption>${rich(rm.caption || 'Each arrow means "read this one first".')} <span class="rm-hint">Click any box to open its guide, or hover/focus to trace prerequisites.</span></figcaption>
  </figure>`;
}

const trackCard = (g, code) => `<a class="tile track-card" href="#/guide/${g.id}">
  <span class="levels"><span class="tag ${g.level}">${g.level}</span><span class="tag step">${esc(code)}</span>${store.get('done:' + g.id) ? '<span class="finished" title="Finished">✅</span>' : ''}</span>
  <b class="name">${rich(g.title)}</b>
  ${g.summary ? `<small class="summary">${rich(g.summary)}</small>` : ''}
</a>`;

function track(id) {
  const t = TRACKS.find(x => x.id === id);
  if (!t) return notFound();
  const gs = guidesIn(t);
  const rm = (typeof TRACK_ROADMAPS !== 'undefined' && TRACK_ROADMAPS[id]) || { code: id.slice(0, 2), headline: t.name, intro: t.blurb, labels: {}, edges: [] };
  const codes = guideCodes(gs, rm.code || id.slice(0, 2));
  const groups = ['Easy', 'Medium', 'Hard']
    .map(level => ({ level, list: gs.filter(g => g.level === level) }))
    .filter(x => x.list.length);
  const doneCount = gs.filter(g => store.get('done:' + g.id)).length;
  const sectionHtml = groups.map(({ level, list }) => {
    const title = rm.sections?.[level] || `${level} guides`;
    return `<section class="tier-section">
      <h2 class="tier-head tier-${level}"><span class="dot" aria-hidden="true"></span>${esc(title)} <small>${list.length}</small></h2>
      <div class="grid track-grid">${list.map(g => trackCard(g, codes.full[g.id])).join('')}</div>
    </section>`;
  }).join('');
  return `<div class="track-page">
    <nav aria-label="Breadcrumb"><ol class="crumbs"><li><a href="#/guides">Guides</a></li><li aria-current="page">${esc(t.name)}</li></ol>${doneCount ? ` <span class="tag done-pill">${doneCount} of ${gs.length} done</span>` : ''}</nav>
    <h1>${esc(rm.headline || t.name)}</h1>
    <p class="track-intro">${rich(rm.intro || t.blurb)}</p>
    ${renderRoadmap(t, gs, rm, codes)}
    ${sectionHtml}
  </div>`;
}

const MAIN = 'main';
const GUIDE_LOADING = {};
function loadGuide(id) {
  if (GUIDE_CACHE[id]) return Promise.resolve(GUIDE_CACHE[id]);
  const stub = GUIDES.find(g => g.id === id);
  if (!stub) return Promise.resolve(null);
  if (GUIDE_LOADING[id]) return GUIDE_LOADING[id];
  GUIDE_LOADING[id] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `data/guides/${stub.track}/${stub.id}.js`;
    s.onload = () => GUIDE_CACHE[id] ? resolve(GUIDE_CACHE[id]) : reject(new Error(`Guide "${id}" did not register.`));
    s.onerror = () => { delete GUIDE_LOADING[id]; reject(new Error(`Could not load ${s.src}`)); };
    document.head.appendChild(s);
  });
  return GUIDE_LOADING[id];
}

const extras = g => ({
  ...g,
  more: g.more || {},
  detail: g.detail || {},
  tables: g.tables || [],
  moreKeys: g.moreKeys || [],
  demos: g.demos || [],
  code: g.blocks
});

const walkthrough = (g, e) => `<p>${rich(e.code.intro)}</p>${e.code.blocks.map((b, i) => {
  const x = b === MAIN ? { lang: e.code.main[0], title: e.code.main[1], src: g.code, notes: e.walk } : b;
  return `<div class="block code">${codeBox(x.lang, x.src, `${i + 1} of ${e.code.blocks.length}: ${rich(x.title)}`)}</div>
    ${x.cont ? '<p class="muted">This block needs the one above it.</p>' : ''}${x.out === undefined ? '' : `<p><b>Output:</b></p><pre class="result"><samp>${esc(x.out)}</samp></pre>`}
    <div class="notes">${x.notes.map(n => `<p>${rich(n)}</p>`).join('')}</div>`;
}).join('')}`;
const longDate = day => new Date(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const sources = (list, verified) => list ? `<div class="block good callout callout-tip"><h4>Check the source</h4><p>${verified
  ? `The facts in this guide were checked against these pages on <b>${longDate(verified)}</b>. If they have changed since, trust the pages:`
  : 'This guide has not been compared line by line with official documents. These are the pages to trust if they disagree:'}</p><ul>${list.map(([name, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${rich(name)}</a></li>`).join('')}</ul></div>` : '';

const named = points => `<ul>${points.map(([name, text]) => `<li><b>${rich(name)}.</b> ${rich(text)}</li>`).join('')}</ul>`;
const senior = q => `${(q.groups || []).map(([title, points]) => `<h3>${rich(title)}</h3>${named(points)}`).join('')}
  <h3>${esc(q.check || 'What to measure')}</h3><ul>${q.measure.map(m => `<li>${rich(m)}</li>`).join('')}</ul>
  ${q.code ? `<div class="block code">${codeBox(q.code.lang, q.code.src)}</div>${q.code.see ? `<p><b>You should see:</b> ${rich(q.code.see)}</p>` : ''}` : ''}
  <div class="block staff callout callout-staff"><h4>What seniors add</h4><p>${rich(q.add)}</p></div>`;

const phase = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
// Each file starts where its request started, on one shared time scale.
const waterfall = w => {
  const end = ([, start, ...parts]) => parts.reduce((t, [, ms]) => t + ms, start), max = Math.max(...w.rows.map(end));
  const names = [...new Set(w.rows.flatMap(r => r.slice(2).map(([name]) => name)))];
  return `<figure class="card bars diagram"><b>${rich(w.title)}</b>
    ${w.rows.map(r => `<div class="fall"><code>${esc(r[0])}</code><div class="lane"><div class="bar-row" style="margin-left:${r[1] / max * 100}%;width:${(end(r) - r[1]) / max * 100}%">${r.slice(2).map(([name, ms]) => `<div class="${phase(name)}" style="flex:${ms}"><span class="sr">${esc(name)} ${ms} ms</span></div>`).join('')}</div></div><span>${end(r)} ms</span></div>`).join('')}
    <div class="bar-row key">${names.map(n => `<div class="${phase(n)}">${esc(n)}</div>`).join('')}</div>
    <figcaption>${rich(w.read)}</figcaption></figure>`;
};
const practice = p => `${p.waterfall ? waterfall(p.waterfall) : ''}<h3>${rich(p.title)}</h3>${named(p.points)}`;
const more = m => `${m.paragraphs.map(p => `<p>${rich(p)}</p>`).join('')}
  <figure class="card diagram"><b>${rich(m.layers.title)}</b><div class="flow">${m.layers.rows.map(([name, text]) => `<div><b>${rich(name)}</b><small>${rich(text)}</small></div>`).join('')}</div><figcaption>${rich(m.layers.read)}</figcaption></figure>`;

// Stacked bars on one shared scale.
const bars = b => {
  const total = row => row[1].reduce((sum, [, ms]) => sum + ms, 0), max = Math.max(...b.rows.map(total));
  return `<figure class="card bars diagram"><b>${rich(b.title)}</b>${b.rows.map(r => `<p>${rich(r[0])}: <b>${total(r)} ms</b></p>
    <div class="bar-row" style="width:${total(r) / max * 100}%">${r[1].map(([name, ms]) => `<div class="${phase(name)}" style="flex:${ms}">${esc(name)}</div>`).join('')}</div>`).join('')}
    <figcaption>${rich(b.read)}</figcaption></figure>`;
};
// Keep the practice box on the page even if its position is past the last item.
const place = (after, list) => Math.min(Math.max(0, after ?? list.length - 1), list.length - 1);
const deeper = e => `<p>A first answer says what happens. A senior answer also says what it costs, how it breaks and what you do then.</p>
  ${e.staff.map((p, i) => `<h3>${rich(e.deeper.titles[i])}</h3><p>${rich(p)}</p>${i === 0 && e.detail.bars ? bars(e.detail.bars) : ''}${i === place(e.practice.after, e.staff) ? practice(e.practice) : ''}${e.practice.more && i === place(e.practice.more.after, e.staff) ? more(e.practice.more) : ''}`).join('')}
  ${table(e.senior.layers || { title: 'What can go wrong', head: ['Problem', 'How you notice', 'What you do'], rows: e.deeper.fails, note: 'Naming a failure before you are asked is one of the clearest senior signals.' })}
  ${e.edge ? `<h3>Edge cases you may be asked about</h3>${e.edge.map(x => `<details class="edge"><summary>${rich(x.q)}</summary><p>${rich(x.a)}</p>${x.code ? `<div class="block code">${codeBox(x.lang || 'js', x.code)}</div>${x.out ? `<p><b>Output:</b></p><pre class="result"><samp>${esc(x.out)}</samp></pre>` : ''}` : ''}</details>`).join('')}` : ''}
  ${senior(e.senior)}${sources(e.sources, e.verified)}`;
// A concrete situation, told the way an interviewer tells it.
const scenario = x => x ? `<div class="block scene callout callout-warn"><h4>The situation: ${rich(x.title)}</h4>${x.text.map(p => `<p>${rich(p)}</p>`).join('')}
  ${x.code ? `</div><div class="block code">${codeBox(x.code.lang, x.code.src)}</div><div class="block scene callout callout-warn">` : ''}<p><b>You are asked:</b></p><ol>${items(x.asks)}</ol></div>` : '';
const buildsOn = ids => ids ? `<div class="block"><h4>Builds on</h4><p>Easier if you know these first:</p><ul>${ids.map(id => GUIDES.find(x => x.id === id)).map(x => `<li><a href="#/guide/${x.id}">${rich(x.title)}</a> <span class="tag ${x.level}">${x.level}</span></li>`).join('')}</ul></div>` : '';
const table = t => `<h4>${rich(t.title)}</h4><div class="scroll" tabindex="0" role="region" aria-label="${plain(t.title)}"><table>
  <thead><tr>${t.head.map(h => h ? `<th scope="col">${rich(h)}</th>` : '<td></td>').join('')}</tr></thead>
  <tbody>${t.rows.map(([first, ...rest]) => `<tr><th scope="row">${rich(first)}</th>${rest.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p>${rich(t.note)}</p>`;
// An HTTP message, one coloured row per part: first line, headers, blank line, body.
const message = text => {
  const [head, ...body] = text.split('\n\n');
  const row = (kind, line) => `<div class="${kind}">${esc(line)}</div>`;
  return `<div class="http" tabindex="0">${head.split('\n').map((l, i) => row(i ? 'header' : 'first', l)).join('')}
    ${row('blank', '(blank line: headers end here)')}${row('body', body.join('\n\n') || '(no body)')}</div>
    <p class="muted">Blue: first line. Green: headers. Grey: blank line. Orange: body.</p>`;
};

// A message diagram. Each arrow covers the lanes between sender and receiver.
const diagram = q => `<figure class="card seq diagram" style="--lanes:${q.lanes.length}">
  <div class="row lanes">${q.lanes.map(l => `<b>${rich(l)}</b>`).join('')}</div>
  ${q.rows.map(([group, from, to, text], i) => {
    const left = Math.min(from, to), span = Math.abs(from - to);
    return `${i === 0 || q.rows[i - 1][0] !== group ? `<div class="group">${rich(group)}</div>` : ''}
    <div class="row"><div class="msg${to < from ? ' back' : ''}" style="grid-column:${left + 1} / span ${span + 1};--half:calc(50% / ${span + 1})"><span class="sr">${esc(q.lanes[from])} to ${esc(q.lanes[to])}:</span> ${rich(text)}</div></div>`;
  }).join('')}<figcaption>${rich(q.read)}</figcaption></figure>`;
const stepDetail = (d, n) => `${d.points?.[n] ? `<ol class="steps">${items(d.points[n])}</ol>` : ''}
  ${d.raw?.[n] ? `${message(d.raw[n].text)}${bullets(d.raw[n].notes)}` : ''}
  ${d.code?.[n] ? `<div class="block code">${codeBox(d.code[n].lang, d.code[n].src)}</div>` : ''}
  ${d.cards?.[n] ? `<figure class="card diagram"><div class="flow plain">${d.cards[n].rows.map(([big, name, text]) => `<div><b>${rich(big)}</b><br><strong>${rich(name)}</strong><small>${rich(text)}</small></div>`).join('')}</div><figcaption>${rich(d.cards[n].read)}</figcaption></figure>` : ''}
  ${d.seq?.at === n ? diagram(d.seq) : ''}${d.stepper?.at === n ? stepper(d.stepper) : ''}`;
const tryIt = m => !m ? '' : `${m.how ? `<div class="block try code callout callout-tip"><h4>Try it now</h4><p>${rich(m.how)}</p>
  ${m.code ? codeBox(m.lang, m.code) : ''}
  ${m.out ? `<p class="muted">You should see:</p><pre class="result">${esc(m.out)}</pre>` : ''}<p>${rich(m.see)}</p></div>` : ''}
  ${m.trade ? `<p><b>Trade-off:</b> ${rich(m.trade)}</p>` : ''}`;
const bullets = list => `<ul>${items(list)}</ul>`;

// The ten numbered sections of a guide. The outline is built from the same list.
// 150 words a minute is a calm speaking pace.
const spoken = (say, [more, ...questions]) => `<div class="block good callout callout-interview"><h4>Spoken answer</h4><p class="muted">About ${Math.round((say + ' ' + more).split(/\s+/).length / 150 * 12) * 5} seconds at a calm pace. Use your own words, not these.</p><p>${rich(say)}</p><p>${rich(more)}</p></div>
  <h3>Likely follow-up questions</h3>${questions.map(([q, a]) => `<details><summary>${rich(q)}</summary><p>${rich(a)}</p></details>`).join('')}`;

const guideConceptLinks = g => {
  const hits = CONCEPTS.filter(([, tracks, titles]) => tracks.includes(g.track) || titles.test(g.title)).slice(0, 4);
  return hits.length ? `<p><b>Browse by concept:</b> ${hits.map(([name]) => `<a class="tag" href="#/concepts/${slug(name)}">${esc(name)}</a>`).join('')}</p>` : '';
};

const sections = (g, e) => [
  ['The question in plain English', `${scenario(e.scenario)}<div class="card question-box"><ol class="steps">${items(e.ask)}</ol></div>
    <div class="block staff callout callout-staff"><h4>What a hiring team expects</h4><p>${rich(e.expects)}</p></div>`],
  ['Words you need first', `${buildsOn(e.prereqs)}<p>Read these in order the first time, because later words lean on earlier ones. Come back when one slips.</p>
    <dl class="words glossary">${g.words.map(([w, d]) => `<div><dt>${rich(w)}</dt><dd>${rich(d)}</dd></div>`).join('')}</dl>`],
  ['The big picture', `<div class="block like callout callout-analogy"><h4>Everyday analogy: ${rich(e.like[0])}</h4><p>${rich(e.like[1])}</p>
    <ul>${e.like[2].map(([a, b]) => `<li><b>${rich(a)}</b> ${rich(b)}</li>`).join('')}</ul></div>
    <figure class="card diagram"><div class="flow${e.plain ? ' plain' : ''}">${g.flow.map((x, i) => `<div>${e.plain ? '' : `<b>${i + 1}</b> `}${rich(x)}${e.who ? `<small>${rich(e.who[i])}</small>` : ''}</div>`).join('')}</div>
    <figcaption>${rich(e.read)}</figcaption></figure>`],
  ['Step-by-step explanation', g.explain.map(p => `<p>${rich(p)}</p>`).join('')
    + e.steps.map(([h, what, why, parts], i) => `<h3>Step ${i + 1}: ${rich(h)}</h3>
      <p><b>What:</b> ${rich(what)} <b>Why:</b> ${rich(why)}</p>
      ${parts ? `<figure class="card parts diagram">${parts.map(([text, label, note]) => `<div><code>${esc(text)}</code><b>${rich(label)}</b><small>${rich(note)}</small></div>`).join('')}</figure>` : ''}${stepDetail(e.detail, i + 1)}${e.tables.filter(t => t.at === i + 1).map(table).join('')}${tryIt(e.more[i + 1])}`).join('')
    + `<div class="card"><p><b>What this gives you:</b> ${rich(e.detail.gives)}</p><p><b>What it does not:</b> ${rich(e.detail.not)}</p></div>`],
  ['Going deeper: the staff-level view', deeper(e)],
  ['Code walkthrough and live demo', `${walkthrough(g, e)}<div class="card"><h3>Live demo</h3><p class="muted demo-predict">Guess the result before you change a control.</p><div id="demo"></div></div>
    ${e.demos.map((d, i) => `<div class="card"><h3>${esc(d.title)}</h3><p class="muted demo-predict">Guess the result before you change a control.</p><div id="demo${i + 1}"></div><p class="muted">${rich(d.read)}</p></div>`).join('')}
    <h3>Try it yourself</h3><p>Do these without looking back. Write your answer down before you open ours.</p>
    ${e.exercises.map(([title, task, hint, answer], i) => `<div class="exercise"><h4>Exercise ${i + 1}: ${rich(title)}</h4><p><b>Task:</b> ${rich(task)}</p>
      <details><summary>Show a hint</summary><p>${rich(hint)}</p></details><details><summary>Show the answer</summary><p>${rich(answer)}</p></details></div>`).join('')}`],
  ['Common mistakes and misconceptions', `${e.myths.map(([myth, truth]) => `<div class="myth callout callout-bad"><p><b>Myth:</b> ${rich(myth)}</p><p><b>Reality:</b> ${rich(truth)}</p></div>`).join('')}<h3>Mistakes to avoid</h3>${bullets(g.mistakes)}`],
  ['Saying it in the interview', spoken(g.say, e.follow)],
  ['Check your understanding', `${quizBox(g)}<p>Answer in your head first, then open it. If you were wrong, read that step again.</p><p><button data-answers>Show all answers</button></p>
    ${[...g.check, ...e.quiz].map(([q, a], i) => `<details class="quiz"><summary><b class="q-num">Q${i + 1}</b> ${rich(q)}</summary><h4>Answer</h4><p>${rich(a)}</p></details>`).join('')}`],
  ['Key takeaways', `<div class="block good keys callout callout-tip">${bullets([...e.keys, ...e.moreKeys])}<p><b>The one rule to remember:</b> ${rich(e.rule)}</p></div>
    <div class="block good callout callout-tip"><h4>Keep learning</h4><p><b>Related guides</b></p><ul>${e.deeper.next.map(id => GUIDES.find(x => x.id === id)).map(x => `<li><a href="#/guide/${x.id}">${rich(x.title)}</a> <span class="tag ${x.level}">${x.level}</span></li>`).join('')}</ul>${guideConceptLinks(g)}<p><a href="#/concepts">Browse all guides by concept</a></p></div>`]
];

function guide(id) {
  const stub = GUIDES.find(x => x.id === id);
  if (!stub) return notFound();
  const g = GUIDE_CACHE[id];
  if (!g) return `<p class="muted">Loading guide…</p>`;
  const at = GUIDES.indexOf(stub);
  const prev = GUIDES[at - 1], next = GUIDES[at + 1];
  const t = TRACKS.find(x => x.id === g.track);
  const v2 = g.schema >= 2;
  const e = v2 ? { goal: g.goal } : extras(g);
  const parts = g.schema === 3 ? sections3(g) : v2 ? sections2(g) : sections(g, e);
  // Schema 2 pages carry diagrams and demo code; only their prose counts towards reading time.
  const text = parts.map(p => p[1]).join(' ');
  const words = (v2 ? text.replace(/<(svg|pre|style)\b[\s\S]*?<\/\1>/g, ' ') : text).replace(/<[^>]+>/g, ' ').split(/\s+/).length;
  return `<div class="portal guide layout"><aside class="toc" aria-label="On this page"><button class="close-menu" data-close-menu>Close</button><details class="toc-fold" open><summary>On this page</summary>
    ${parts.map(([h], i) => `<a href="#s${i + 1}" data-jump="${i + 1}">${h}</a>`).join('')}</details></aside><article id="main" tabindex="-1">
  <nav aria-label="Breadcrumb"><ol class="crumbs"><li><a href="#/guides">Guides</a></li><li><a href="#/track/${t.id}">${esc(t.name)}</a></li><li aria-current="page">${esc(g.id)}</li></ol></nav>
  <p class="hero-chips"><span class="tag chip ${g.level}">${g.level}</span><span class="tag chip">Guide ${at + 1} of ${GUIDES.length}</span><span class="tag chip id-chip">${esc(g.id)}</span><span class="tag chip">About ${Math.ceil(words / 200)} min read</span>${g.concepts.map(c => tagLink(c, 'tag chip concept-chip')).join('')}</p>
  <h1>${rich(g.title)}</h1>
  <p class="lede">${rich(e.goal)}</p>${v2 ? DIAGRAM_SPRITE : ''}
  ${parts.map(([h, body], i) => `<section id="s${i + 1}"><h2><span class="num">${i + 1}</span>${h}</h2>${body}</section>`).join('')}
  <div class="notes-section"><h2>My notes</h2>${notesBox(g.id)}
  <p id="done-box">${doneBox(g.id)}</p></div>
  <nav class="pager" aria-label="More guides">${prev ? `<a href="#/guide/${prev.id}"><small>Previous</small>${rich(prev.title)}</a>` : ''}${next ? `<a class="next" href="#/guide/${next.id}"><small>Next</small>${rich(next.title)}</a>` : ''}</nav>${v2 ? `
  <footer class="guide-foot"><p>Beginner study guide based on the portal answer for <code>${esc(g.id)}</code>. Works offline.</p></footer>` : ''}</article></div>`;
}

// On a phone the outline would fill the first screen, so it starts folded there.
const isNarrow = () => matchMedia('(max-width: 64em)').matches;
const foldToc = () => { const fold = document.querySelector('.toc-fold'); if (fold && isNarrow()) fold.open = false; };

// Mark the section being read using IntersectionObserver (with bottom-of-page fallback).
let _tocObserver = null;
function setActiveToc(sectionId) {
  document.querySelectorAll('[data-jump]').forEach(el => {
    const active = 's' + el.dataset.jump === sectionId;
    el.classList.toggle('is-active', active);
    if (active) el.setAttribute('aria-current', 'location');
    else el.removeAttribute('aria-current');
  });
}
function setupTocSpy() {
  if (_tocObserver) { _tocObserver.disconnect(); _tocObserver = null; }
  const all = [...document.querySelectorAll('article section[id]')];
  if (!all.length) return;
  if (typeof IntersectionObserver !== 'function') { markSection(); return; }
  const visible = new Set();
  _tocObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target.id);
      else visible.delete(entry.target.id);
    }
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    if (atEnd) { setActiveToc(all.at(-1).id); return; }
    const active = all.find(s => visible.has(s.id));
    if (active) setActiveToc(active.id);
  }, { rootMargin: '-80px 0px -55% 0px', threshold: 0 });
  all.forEach(s => _tocObserver.observe(s));
  markSection();
}
function markSection() {
  const all = [...document.querySelectorAll('article section[id]')];
  if (!all.length) return;
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const now = atEnd ? all.at(-1) : all.filter(x => x.getBoundingClientRect().top < 170).at(-1) || all[0];
  setActiveToc(now.id);
}
window.addEventListener('scroll', markSection, { passive: true });

function mountDemo(demo, name = 'demo') {
  const box = document.getElementById(name);
  const [target, choices] = demo.presets || ['', []];
  box.innerHTML = choices.map(([label, value]) => `<button data-preset="${esc(value)}">${rich(label)}</button> `).join('') + demo.controls.map(c => {
    const id = name + '-' + c.id;
    let input;
    if (c.options) input = `<select id="${id}">${c.options.map(o => `<option value="${esc(o)}">${plain(o)}</option>`).join('')}</select>`;
    else if (c.text !== undefined) input = `<input id="${id}" type="text" value="${esc(c.text)}">`;
    else input = `<input id="${id}" type="range" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.value}"><output for="${id}"></output>`;
    return `<div class="control"><label for="${id}">${rich(c.label)}</label>${input}</div>`;
  }).join('') + '<div class="out" aria-live="polite"></div>';

  const run = () => {
    const values = {};
    demo.controls.forEach(c => {
      const el = document.getElementById(name + '-' + c.id);
      values[c.id] = el.type === 'range' ? Number(el.value) : el.value;
      if (el.type === 'range') el.nextElementSibling.textContent = el.value;
    });
    box.querySelector('.out').innerHTML = demo.run(values);
  };
  box.addEventListener('input', run);
  box.addEventListener('click', e => {
    if (e.target.dataset.preset === undefined) return;
    const control = document.getElementById(name + '-' + target);
    if (!control) return;
    control.value = e.target.dataset.preset;
    run();
  });
  run();
}

// ---------------------------------------------------------------- Questions
const items = list => list.map(i => `<li>${rich(i)}</li>`).join('');
let _questions = null;
const questions = () => _questions ||= GUIDES.map(g => ({ ...g, q: g.title, track: TRACKS.find(t => t.id === g.track), guide: g.id }));

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const tagName = t => '#' + t.toLowerCase().replace(/\s+/g, '-');
const tagLink = (t, name = '') => `<a${name ? ` class="${name}"` : ''} href="#/tag/${encodeURIComponent(tagName(t).slice(1))}">${esc(name ? t : tagName(t))}</a>`;

// Answers, code and search words load after the first view.
let _indexLoading = null;
const loadIndex = () => _indexLoading ||= PORTAL_INDEX ? Promise.resolve() : new Promise((resolve, reject) => {
  const s = document.createElement('script');
  s.src = 'data/portal-index.js';
  s.onload = resolve;
  s.onerror = () => { _indexLoading = null; reject(new Error('Could not load data/portal-index.js')); };
  document.head.appendChild(s);
});

// ---------------------------------------------------------------- Search
const view = { level: '', done: '' };
const box = document.getElementById('search');
const words = () => box.value.trim().toLowerCase().split(/\s+/).filter(Boolean);

const _searchText = new Map();
const searchText = x => {
  if (!PORTAL_INDEX) return [x.q, x.track.name, ...x.tags.map(tagName)].join(' ').toLowerCase() + ' ';
  if (!_searchText.has(x.id)) {
    const e = PORTAL_INDEX[x.id];
    _searchText.set(x.id, [x.q, x.track.name, ...x.tags.map(tagName), e.say, ...e.ask, ...e.good, ...e.staff, ...(e.needs || []), e.code.src, e.more].join(' ').toLowerCase() + ' ');
  }
  return _searchText.get(x.id);
};
// Every word must appear, in any order. Your own notes count too.
const found = (x, terms) => {
  if (!terms.length) return true;
  const text = searchText(x) + store.get('notes:' + x.id).toLowerCase();
  return terms.every(t => text.includes(t));
};
const shown = (x, terms) => (!view.level || x.level === view.level)
  && (!view.done || (view.done === 'due' ? isDue(x.id) : (view.done === 'done') === Boolean(store.get('done:' + x.id)))) && found(x, terms);

// Questions with the words in their title come first. Equal ones keep the study order.
const best = (list, terms) => {
  const inTitle = x => terms.filter(t => x.q.toLowerCase().includes(t)).length;
  return terms.length ? [...list].sort((a, b) => inTitle(b) - inTitle(a)) : list;
};

// Highlights words in finished HTML: tags and entities such as &amp; are skipped over.
const mark = (html, terms) => {
  const list = terms.filter(t => t.length > 1 && t[0] !== '#').map(t => esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  if (!list.length) return html;
  return html.replace(new RegExp(`<[^>]*>|(${list.join('|')})|&[a-z#0-9]+;`, 'gi'), (all, hit) => hit ? `<mark>${all}</mark>` : all);
};

// ---------------------------------------------------------------- Question list
const card = (x, terms) => `<details class="q" data-id="${x.id}"><summary><span class="tag">${esc(x.track.name)}</span><span class="tag ${x.level}">${x.level}</span>${x.time ? `<span class="tag time">${esc(x.time)}</span>` : ''}${store.get('done:' + x.id) ? '<span class="finished">✅ <span class="sr">Finished</span></span>' : ''}
  <b class="name">${mark(rich(x.q), terms)}</b></summary><div class="body"></div></details>`;

function cardBody(x, terms) {
  const e = PORTAL_INDEX[x.id];
  return mark(`<div class="block"><h4>Question</h4><ol>${items(e.ask)}</ol></div>
  ${e.needs ? `<div class="block"><h4>What to build <span class="tag">Aim for ${esc(x.time)}</span></h4><ul>${items(e.needs)}</ul></div>` : ''}
  <a class="block open" href="#/guide/${x.id}"><b>Open the study guide →</b> <small>Diagram, live demo and check questions</small></a>
  <div class="block good"><h4>Good answer</h4><p>${rich(e.say)}</p><ul>${items(e.good)}</ul></div>
  <div class="block staff"><h4>Staff-level answer <span class="tag">What seniors add</span></h4><ul>${items(e.staff)}</ul></div>
  <div class="block code"><h4>Code implementation</h4>${codeBox(e.code.lang, e.code.src)}</div>
  <p class="hash">${x.tags.map(t => tagLink(t)).join(' ')}</p>`, terms)
  + (x.track.id === 'behavioural' ? `<div class="block"><h4>My notes</h4>${notesBox(x.id)}</div>` : '');
}

// Cards are filled when they open, so the list itself stays light.
function fillCard(details) {
  const body = details.querySelector('.body');
  if (!details.open || body.childElementCount) return;
  if (!PORTAL_INDEX) {
    body.textContent = 'Loading…';
    loadIndex().then(() => { body.textContent = ''; fillCard(details); }, e => { body.textContent = e.message; });
    return;
  }
  body.innerHTML = cardBody(questions().find(x => x.id === details.dataset.id), words());
}

const pill = (group, value, name) => `<button data-${group}="${value}" aria-pressed="${view[group] === value}">${name}</button>`;
const filters = () => `<div class="filters"><div role="group" aria-label="Difficulty">${[['', 'All levels'], ['Easy', 'Easy'], ['Medium', 'Medium'], ['Hard', 'Hard']].map(x => pill('level', ...x)).join('')}</div>
  <div role="group" aria-label="Progress">${[['', 'All'], ['todo', 'To do'], ['done', 'Finished'], ['due', 'Review again']].map(x => pill('done', ...x)).join('')}</div></div>`;

const nothing = (id, terms) => `<div class="card empty"><p><b>No questions match.</b></p><p>
  ${terms.length ? '<button data-reset="search">Clear search</button>' : ''}
  ${view.level || view.done ? '<button data-reset="filters">Remove filters</button>' : ''}
  ${id ? '<a class="button" href="#/">Search all categories</a>' : ''}</p></div>`;

function portal(id) {
  const t = TRACKS.find(x => x.id === id);
  if (id && !t) return notFound();
  const item = (href, name, key, on) => `<a href="${href}" data-count="${key}"${on ? ' aria-current="page"' : ''}>${esc(name)}<span></span></a>`;
  return `<aside aria-label="Categories"><button class="close-menu" data-close-menu>Close</button>${document.querySelector('.bar .brand').outerHTML}
    ${item('#/', 'All questions', '', !id)}<small>Categories</small>
    <div class="cats">${TRACKS.map(x => item('#/portal/' + x.id, x.name, x.id, x === t)).join('')}</div>
    <a class="to-guides" href="#/guides"><b>Beginner study guides</b><span>Topics, question counts and difficulty</span></a>
    <p class="loaded"><b>${questions().length}</b> questions<br>Press <kbd>/</kbd> to search · <kbd>Esc</kbd> to clear</p></aside>
  <section><h1>${t ? esc(t.name) : 'All questions'}</h1>${filters()}<p class="muted" id="total"></p><div id="list" data-track="${t ? t.id : ''}"></div></section>`;
}

// Redraws the list and every number beside it. The rest of the page stays, so focus is kept.
function updateList() {
  const list = document.getElementById('list');
  if (!list) return;
  const id = list.dataset.track, terms = words();
  const hits = questions().filter(x => shown(x, terms)), here = best(hits.filter(x => !id || x.track.id === id), terms);
  list.innerHTML = here.map(x => card(x, terms)).join('') || nothing(id, terms);
  document.getElementById('total').textContent = plural(here.length, 'question');
  document.getElementById('count').textContent = `${here.length} of ${questions().length}`;
  document.querySelectorAll('aside [data-count]').forEach(a => {
    const key = a.dataset.count, n = key ? hits.filter(x => x.track.id === key).length : hits.length;
    a.querySelector('span').textContent = n;
    a.classList.toggle('none', !n);
  });
  document.querySelectorAll('.filters button').forEach(b => {
    const group = 'level' in b.dataset ? 'level' : 'done';
    b.setAttribute('aria-pressed', String(view[group] === b.dataset[group]));
  });
}

function concepts() {
  const all = questions();
  const lists = CONCEPTS.map(([name, tracks, titles]) => [name, all.filter(x => tracks.includes(x.track.id) || titles.test(x.q))]);
  const line = x => `<li><a href="#/guide/${x.id}">${rich(x.q)}</a> <span class="tag ${x.level}">${x.level}</span><span class="tag">${esc(x.track.name)}</span></li>`;
  return `<h1>Browse by concept</h1>
  <p class="muted">The same idea comes up in several topics. Pick a concept to see every question about it, in topic order.</p>
  <p class="jump">${lists.map(([name]) => `<a class="tag" href="#/concepts/${slug(name)}">${esc(name)}</a>`).join('')}</p>
  <div class="concepts">${lists.map(([name, list]) => `<h2 id="c-${slug(name)}">${esc(name)} <small>${list.length}</small></h2><ul>${list.map(line).join('')}</ul>`).join('')}</div>`;
}

function results(terms) {
  const hits = best(questions().filter(x => found(x, terms)), terms);
  return `<h1>${plural(hits.length, 'result')}</h1><div class="grid">${hits.map(g => mark(link(g), terms)).join('')}</div>
  ${hits.length ? '' : '<p>Every word has to match. Try fewer words. <button data-reset="search">Clear search</button></p>'}`;
}

const notFound = () => '<h1>Page not found</h1><p><a href="#/">Back to all questions</a></p>';

// ---------------------------------------------------------------- Notes, progress and backup
const notesBox = id => `<textarea data-note="${id}" aria-label="My notes">${esc(store.get('notes:' + id))}</textarea><p class="muted note-status" role="status"></p>`;
const unsaved = new Map();
let _noteTimer;
function saveNotes() {
  clearTimeout(_noteTimer);
  for (const [area, value] of unsaved) {
    const ok = store.set('notes:' + area.dataset.note, value);
    area.nextElementSibling.textContent = ok ? 'Saved' : 'Could not save: this browser blocks storage. Copy your text before you leave.';
  }
  unsaved.clear();
}

const backup = () => ({
  app: 'staff-prep', version: 1,
  notes: Object.fromEntries(GUIDES.map(g => [g.id, store.get('notes:' + g.id)]).filter(([, text]) => text)),
  done: GUIDES.filter(g => store.get('done:' + g.id)).map(g => g.id),
  reviews: Object.fromEntries(GUIDES.map(g => [g.id, store.get('review:' + g.id)]).filter(([, text]) => text)),
  scores: Object.fromEntries(GUIDES.map(g => [g.id, store.get('score:' + g.id)]).filter(([, text]) => text))
});
// Takes only notes and finished marks of guides that exist. Anything else in the file is ignored.
function readBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('This file is not a backup from this portal.'); }
  if (data?.app !== 'staff-prep' || data.version !== 1 || !Array.isArray(data.done) || typeof data.notes !== 'object' || !data.notes) throw new Error('This file is not a backup from this portal.');
  const known = new Set(GUIDES.map(g => g.id));
  return {
    notes: Object.entries(data.notes).filter(([id, note]) => known.has(id) && typeof note === 'string' && note),
    done: data.done.filter(id => known.has(id)),
    // Older backups have no reviews and no scores.
    reviews: Object.entries(data.reviews || {}).filter(([id, text]) => known.has(id) && /^\d+:\d+$/.test(text)),
    scores: Object.entries(data.scores || {}).filter(([id, text]) => known.has(id) && /^[0-2]{5}:\d+:[\d-]{10}$/.test(text))
  };
}
function restore(text) {
  const { notes, done, reviews, scores } = readBackup(text);
  const replaced = notes.filter(([id, note]) => store.get('notes:' + id) && store.get('notes:' + id) !== note).length;
  if (!confirm(`Restore ${plural(notes.length, 'note')} and ${plural(done.length, 'finished guide')}?${replaced ? ` This replaces ${plural(replaced, 'note')} you have here now.` : ''} Nothing else is deleted.`)) return 'Nothing was changed.';
  const ok = [...notes.map(([id, note]) => store.set('notes:' + id, note)), ...done.map(id => store.set('done:' + id, '1')), ...reviews.map(([id, r]) => store.set('review:' + id, r)), ...scores.map(([id, s]) => store.set('score:' + id, s))].every(Boolean);
  return ok ? `Restored ${plural(notes.length, 'note')} and ${plural(done.length, 'finished guide')}.` : 'Could not save everything: this browser blocks storage or it is full.';
}
const notesAsMarkdown = () => {
  const list = GUIDES.filter(g => store.get('notes:' + g.id));
  return '# My interview notes\n' + TRACKS.map(t => {
    const own = list.filter(g => g.track === t.id);
    return own.length ? `\n## ${t.name}\n` + own.map(g => `\n### ${g.title}\n\n${store.get('notes:' + g.id).trim()}\n`).join('') : '';
  }).join('');
};
function download(name, type, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function copyText(text) {
  const old = () => {
    const area = document.createElement('textarea');
    area.value = text;
    area.className = 'sr';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) throw new Error('copy blocked');
  };
  return navigator.clipboard ? navigator.clipboard.writeText(text).catch(old) : Promise.resolve().then(old);
}

// ---------------------------------------------------------------- Pages
const menu = document.getElementById('menu');
const side = () => document.querySelector('#app aside');
function openMenu(open, focus = true) {
  document.body.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  // While the menu is open, nothing behind it can be reached.
  document.querySelectorAll('.bar, #app section, #app article').forEach(x => { x.inert = open; });
  if (focus) (open ? side().querySelector('button, a') : menu).focus();
}

let _routeToken = 0;
function route(moved) {
  const token = ++_routeToken;
  const [, page = '', rawId = ''] = location.hash.split('/');
  const id = decodeURIComponent(rawId);
  const isList = page === '' || page === 'portal' || page === 'tag';
  saveNotes();
  openMenu(false, false);
  if (page === 'tag') box.value = '#' + id;
  else if (moved && !isList) box.value = '';
  document.getElementById('clear').hidden = !box.value;
  document.body.classList.toggle('home', isList);
  document.body.classList.toggle('wide', page === 'guide' || page === 'track');
  document.body.classList.toggle('in-guide', page === 'guide');
  const barHome = document.querySelector('.bar-home');
  if (barHome) barHome.hidden = page !== 'guide';

  const show = html => {
    app.innerHTML = html;
    updateList();
    const h1 = app.querySelector('h1'), aside = side();
    menu.hidden = !aside || page === 'guide';
    menu.textContent = page === 'guide' ? 'On this page' : 'Categories';
    document.title = (h1 && h1.textContent !== 'All questions' ? h1.textContent + ' · ' : '') + 'Staff Prep';
    const target = page === 'concepts' && id && document.getElementById('c-' + id);
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    // Tell screen readers that the page changed, but leave focus alone on the first load.
    const heading = target || h1;
    if (moved && heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    foldToc();
    setupTocSpy();
  };

  if (page === 'guide' && GUIDES.some(x => x.id === id)) {
    if (GUIDE_CACHE[id]) return showGuide(id, show);
    app.innerHTML = '<div class="card"><p class="muted">Loading guide…</p></div>';
    loadGuide(id).then(() => { if (token === _routeToken) showGuide(id, show); }, e => {
      if (token === _routeToken) show(`<div class="card"><h1>Could not load guide</h1><p>${esc(e.message)}</p><p class="muted">Check that the whole folder is there, then reload the page.</p><p><a href="#/guides">← Back to study guides</a></p></div>`);
    });
    return;
  }
  const pages = { '': () => portal(''), portal, tag: () => portal(''), guides: guidesHome, track, concepts };
  show((Object.hasOwn(pages, page) ? pages[page] : notFound)(id));
}

function showGuide(id, show) {
  show(guide(id));
  const g = GUIDE_CACHE[id];
  mountPractice(app.querySelector('[data-practice]'));
  if (g.schema >= 2) return mountGuide2(g, app);
  [g.demo, ...(g.demos || [])].forEach((d, i) => mountDemo(d, i ? 'demo' + i : 'demo'));
}

// ---------------------------------------------------------------- Events
let _searchTimer;
function search() {
  clearTimeout(_searchTimer);
  document.getElementById('clear').hidden = !box.value;
  const token = _routeToken;
  // Draw once the answers are loaded, so early typing never misses a match.
  loadIndex().catch(() => {}).then(() => {
    if (token !== _routeToken) return;
    if (document.getElementById('list')) updateList();
    else if (words().length) { saveNotes(); app.innerHTML = results(words()); menu.hidden = true; }
    else route();
  });
}
const clearSearch = () => {
  box.value = '';
  // A tag page is a search: leave it, or the tag would come back.
  if (location.hash.startsWith('#/tag/')) location.hash = '#/'; else search();
};
box.addEventListener('input', () => { clearTimeout(_searchTimer); _searchTimer = setTimeout(search, 60); });
document.getElementById('clear').addEventListener('click', () => { clearSearch(); box.focus(); });

app.addEventListener('input', e => {
  if (!('note' in e.target.dataset)) return;
  unsaved.set(e.target, e.target.value);
  e.target.nextElementSibling.textContent = '';
  clearTimeout(_noteTimer);
  _noteTimer = setTimeout(saveNotes, 400);
});
app.addEventListener('change', e => {
  if (!('restore' in e.target.dataset) || !e.target.files[0]) return;
  const input = e.target, status = document.getElementById('backup-status');
  input.files[0].text().then(restore).then(message => {
    route();
    document.getElementById('backup-status').textContent = message;
  }, error => { status.textContent = error.message; input.value = ''; });
});
app.addEventListener('click', e => {
  const jump = e.target.closest('a[data-jump]');
  if (jump) {
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) openMenu(false, false);
    const sec = document.getElementById('s' + jump.dataset.jump);
    const heading = sec?.querySelector('h2');
    if (sec) {
      foldToc();
      sec.scrollIntoView();
      setActiveToc(sec.id);
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }
    return;
  }
  const button = e.target.closest('button'), data = button?.dataset;
  if (!button) return;
  if ('answers' in data) {
    const all = [...document.querySelectorAll('.quiz')], open = all.some(d => !d.open);
    all.forEach(d => { d.open = open; });
  }
  if ('step' in data) moveStep(button);
  if ('quiz' in data || 'pick' in data) quizClick(button, GUIDE_CACHE[location.hash.split('/')[2]]);
  if (data.jump) {
    if (document.body.classList.contains('menu-open')) openMenu(false, false);
    const heading = document.querySelector(`#s${data.jump} h2`);
    document.getElementById('s' + data.jump).scrollIntoView();
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  if ('copy' in data) {
    const code = button.closest('.codebar').nextElementSibling;
    copyText(code.textContent).then(() => 'Copied', () => { getSelection().selectAllChildren(code); return 'Selected'; })
      .then(text => { button.textContent = text; setTimeout(() => { button.textContent = 'Copy'; }, 1500); });
  }
  if ('level' in data || 'done' in data) {
    const group = 'level' in data ? 'level' : 'done';
    view[group] = data[group];
    updateList();
  }
  if (data.reset === 'search') { clearSearch(); box.focus(); }
  if (data.reset === 'filters') { view.level = view.done = ''; updateList(); document.querySelector('.filters button').focus(); }
  if (data.export) {
    const day = new Date().toISOString().slice(0, 10);
    const status = document.getElementById('backup-status');
    if (data.export === 'backup') download(`staff-prep-backup-${day}.json`, 'application/json', JSON.stringify(backup(), null, 2));
    else if (!Object.keys(backup().notes).length) { status.textContent = 'You have no notes yet.'; return; }
    else download(`staff-prep-notes-${day}.md`, 'text/markdown', notesAsMarkdown());
    status.textContent = 'Saved to your downloads.';
  }
  if (button.id === 'done') {
    const key = 'done:' + data.id, now = !store.get(key), ok = store.set(key, now ? '1' : '');
    if (!ok) { button.textContent = 'Could not save: this browser blocks storage'; return; }
    planReview(data.id, now ? 0 : REVIEW_DAYS.length);
    redrawDone(data.id);
  }
  if (data.reviewed) { planReview(data.reviewed, reviewOf(data.reviewed).n + 1); redrawDone(data.reviewed); }
});
app.addEventListener('toggle', e => {
  if (e.target.matches?.('.q')) fillCard(e.target);
  const button = document.querySelector('[data-answers]');
  if (button) button.textContent = document.querySelector('.quiz:not([open])') ? 'Show all answers' : 'Hide all answers';
}, true);
// Up, Down, Home and End move between questions.
app.addEventListener('keydown', e => {
  if (!e.target.matches('#list summary')) return;
  const all = [...document.querySelectorAll('#list summary')], at = all.indexOf(e.target);
  const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[e.key];
  if (to === undefined || !all[to]) return;
  e.preventDefault();
  all[to].focus();
});
document.querySelector('.tools').addEventListener('click', e => {
  if (e.target.id === 'theme') {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    store.set('theme', next === 'dark' ? '' : next);
    return;
  }
  if (e.target.dataset.open !== undefined) document.querySelectorAll('#list details').forEach(d => { d.open = !!e.target.dataset.open; });
});
function applyTheme(mode) {
  const light = mode === 'light';
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  const btn = document.getElementById('theme');
  if (btn) {
    btn.textContent = light ? 'Dark' : 'Light';
    btn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = light ? '#f8fafc' : '#0a0c14';
}
applyTheme(store.get('theme') === 'light' ? 'light' : 'dark');
menu.addEventListener('click', () => openMenu(true));
document.addEventListener('click', e => {
  if (e.target.closest('[data-close-menu]')) openMenu(false);
  // Choosing the page you are already on changes no address, so close the menu here.
  else if (document.body.classList.contains('menu-open') && e.target.closest('aside a')) openMenu(false, false);
  if (e.target.closest('[data-skip]')) {
    e.preventDefault();
    const mainTarget = document.getElementById('main') || app;
    mainTarget.focus();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { openMenu(false); return; }
  if (e.key === '/' && !e.metaKey && !e.ctrlKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); box.focus(); }
  if (e.key === 'Escape' && e.target === box) clearSearch();
});
matchMedia('(max-width: 760px)').addEventListener('change', e => { if (!e.matches) openMenu(false, false); });
function setRoadmapHighlight(node) {
  const fig = node.closest('[data-roadmap]');
  if (!fig) return;
  const trackId = location.hash.split('/')[2] || '';
  const id = node.dataset.node;
  const ins = new Set((node.dataset.in || '').split(/\s+/).filter(Boolean));
  const outs = new Set((node.dataset.out || '').split(/\s+/).filter(Boolean));
  fig.classList.add('has-focus');
  fig.querySelectorAll('.rm-node').forEach(n => {
    const nid = n.dataset.node;
    n.classList.toggle('is-active', nid === id);
    n.classList.toggle('is-in', ins.has(nid));
    n.classList.toggle('is-out', outs.has(nid));
  });
  fig.querySelectorAll('.rm-edge').forEach(edge => {
    const isIn = edge.dataset.to === id;
    const isOut = edge.dataset.from === id;
    edge.classList.toggle('is-in', isIn);
    edge.classList.toggle('is-out', isOut);
    const kind = isIn ? `rm-arrow-in-${trackId}` : isOut ? `rm-arrow-out-${trackId}` : `rm-arrow-${trackId}`;
    edge.setAttribute('marker-end', `url(#${kind})`);
  });
}
function clearRoadmapHighlight(fig) {
  if (!fig) return;
  const trackId = location.hash.split('/')[2] || '';
  fig.classList.remove('has-focus');
  fig.querySelectorAll('.rm-node').forEach(n => n.classList.remove('is-active', 'is-in', 'is-out'));
  fig.querySelectorAll('.rm-edge').forEach(edge => {
    edge.classList.remove('is-in', 'is-out');
    edge.setAttribute('marker-end', `url(#rm-arrow-${trackId})`);
  });
}
app.addEventListener('pointerover', e => {
  const node = e.target.closest?.('.rm-node');
  if (node) setRoadmapHighlight(node);
});
app.addEventListener('pointerout', e => {
  const node = e.target.closest?.('.rm-node');
  if (!node) return;
  const next = e.relatedTarget?.closest?.('.rm-node');
  if (next === node) return;
  if (!next) clearRoadmapHighlight(node.closest('[data-roadmap]'));
});
app.addEventListener('focusin', e => {
  const node = e.target.closest?.('.rm-node');
  if (node) setRoadmapHighlight(node);
});
app.addEventListener('focusout', e => {
  const node = e.target.closest?.('.rm-node');
  if (!node) return;
  const next = e.relatedTarget?.closest?.('.rm-node');
  if (!next) clearRoadmapHighlight(node.closest('[data-roadmap]'));
});

// Expand closed <details> temporarily while printing so answers and edge cases are legible on paper.
let _closedBeforePrint = [];
window.addEventListener('beforeprint', () => {
  _closedBeforePrint = [...document.querySelectorAll('article details:not([open])')];
  _closedBeforePrint.forEach(d => { d.open = true; });
});
window.addEventListener('afterprint', () => {
  _closedBeforePrint.forEach(d => { d.open = false; });
  _closedBeforePrint = [];
});

window.addEventListener('pagehide', saveNotes);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveNotes(); });
window.addEventListener('hashchange', () => route(true));
route();
loadIndex().catch(() => {});
