// Prerenders every guide to static guides/<track>/<id>.html so full text,
// real #section TOC anchors, details toggles, and prev/next navigation work
// even with JavaScript disabled (and directly over file://).
// Reuses the real rendering code from app.js, highlight.js, and learn.js.
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const OUT = path.join(ROOT, 'guides');

// Minimal DOM/browser stubs so app.js can load verbatim inside Node vm.
const noop = () => {};
const makeEl = () => ({
  value: '',
  textContent: '',
  innerHTML: '',
  hidden: false,
  dataset: {},
  style: {},
  classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  addEventListener: noop,
  setAttribute: noop,
  removeAttribute: noop,
  querySelector: () => null,
  querySelectorAll: () => [],
  focus: noop,
  scrollIntoView: noop
});

const ctx = {
  console,
  URL,
  Date,
  Math,
  RegExp,
  Set,
  Map,
  Array,
  Object,
  String,
  Number,
  Boolean,
  JSON,
  Promise,
  Error,
  encodeURIComponent,
  decodeURIComponent,
  setTimeout: () => 0,
  clearTimeout: noop,
  innerHeight: 900,
  scrollY: 0,
  location: { hash: '' },
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  matchMedia: () => ({ matches: false, addEventListener: noop }),
  document: {
    title: '',
    body: makeEl(),
    head: { appendChild: noop },
    documentElement: { dataset: {}, scrollHeight: 1000 },
    getElementById: () => makeEl(),
    querySelector: () => makeEl(),
    querySelectorAll: () => [],
    addEventListener: noop,
    createElement: () => makeEl()
  },
  window: {
    addEventListener: noop,
    scrollTo: noop
  },
  addEventListener: noop
};
ctx.window.document = ctx.document;
ctx.window.location = ctx.location;
ctx.window.localStorage = ctx.localStorage;
ctx.window.matchMedia = ctx.matchMedia;
ctx.globalThis = ctx;

vm.createContext(ctx);
const runFile = file => vm.runInContext(
  fs.readFileSync(file, 'utf8'),
  ctx,
  { filename: path.relative(ROOT, file) }
);

runFile(path.join(DATA, 'tracks.js'));
runFile(path.join(DATA, 'manifest.js'));
runFile(path.join(DATA, 'concepts.js'));
runFile(path.join(ROOT, 'highlight.js'));
runFile(path.join(ROOT, 'learn.js'));

// Load app.js verbatim except skip the initial route() & loadIndex() calls.
const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8')
  .replace(/\nroute\(\);\s*loadIndex\(\)\.catch\(\(\) => \{\}\);\s*$/, '\n');
vm.runInContext(appSrc, ctx, { filename: 'app.js' });

// Load all guide data files into GUIDE_CACHE.
const trackIds = vm.runInContext('TRACKS.map(t => t.id)', ctx);
for (const dir of fs.readdirSync(path.join(DATA, 'guides'), { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  for (const f of fs.readdirSync(path.join(DATA, 'guides', dir.name)).filter(x => x.endsWith('.js'))) {
    runFile(path.join(DATA, 'guides', dir.name, f));
  }
}

const guides = vm.runInContext('GUIDES', ctx);
const trackById = new Map(guides.map(g => [g.id, g.track]));
const escAttr = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Rewrite SPA hash links inside a prerendered guide page to real relative paths.
function rewriteLinks(html) {
  return html
    .replace(/href="#\/guide\/([^"]+)"/g, (_, id) => {
      const targetTrack = trackById.get(id);
      return targetTrack ? `href="../${targetTrack}/${id}.html"` : `href="../../index.html#/guide/${id}"`;
    })
    .replace(/href="#\/(guides|concepts(?:\/[^"]*)?|track\/[^"]*|tag\/[^"]*)"/g, (_, rest) => `href="../../index.html#/${rest}"`)
    .replace(/href="#\/"/g, 'href="../../index.html#/"');
}

// Inline progressive enhancement script (zero deps, file:// safe).
// Without JS, full guide text, #section TOC anchors, <details> toggles, and prev/next links still work.
const staticScript = `<script>
(function(){
  try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light';}catch{}
  var btn=document.querySelector('[data-answers]');
  if(btn){
    btn.addEventListener('click',function(){
      var all=[].slice.call(document.querySelectorAll('.quiz'));
      var open=all.some(function(d){return !d.open;});
      all.forEach(function(d){d.open=open;});
    });
    document.addEventListener('toggle',function(){
      btn.textContent=document.querySelector('.quiz:not([open])')?'Show all answers':'Hide all answers';
    },true);
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button[data-copy]');
    if(!b)return;
    var code=b.closest('.codebar').nextElementSibling;
    var text=code?code.textContent:'';
    (navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(
      function(){b.textContent='Copied';},
      function(){if(code){var r=document.createRange();r.selectNodeContents(code);var s=getSelection();s.removeAllRanges();s.addRange(r);}b.textContent='Selected';}
    ).then(function(){setTimeout(function(){b.textContent='Copy';},1500);});
  });
  var secs=[].slice.call(document.querySelectorAll('article section[id]'));
  var links=[].slice.call(document.querySelectorAll('a[data-jump]'));
  function setActive(id){
    links.forEach(function(a){
      var on='s'+a.dataset.jump===id;
      a.classList.toggle('is-active',on);
      if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    });
  }
  if(secs.length&&'IntersectionObserver' in window){
    var vis={};
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){if(en.isIntersecting)vis[en.target.id]=true;else delete vis[en.target.id];});
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-2){setActive(secs[secs.length-1].id);return;}
      for(var i=0;i<secs.length;i++){if(vis[secs[i].id]){setActive(secs[i].id);break;}}
    },{rootMargin:'-80px 0px -55% 0px',threshold:0});
    secs.forEach(function(s){io.observe(s);});
    setActive(secs[0].id);
  }
  var closed=[];
  addEventListener('beforeprint',function(){
    closed=[].slice.call(document.querySelectorAll('article details:not([open])'));
    closed.forEach(function(d){d.open=true;});
  });
  addEventListener('afterprint',function(){
    closed.forEach(function(d){d.open=false;});
    closed=[];
  });
})();
</script>`;

let written = 0;
let unchanged = 0;

for (const stub of guides) {
  const dir = path.join(OUT, stub.track);
  fs.mkdirSync(dir, { recursive: true });
  const bodyHtml = rewriteLinks(vm.runInContext(`guide(${JSON.stringify(stub.id)})`, ctx));
  const plainTitle = stub.title.replace(/`|\*\*/g, '');
  const interactiveHref = `../../index.html#/guide/${stub.id}`;

  // Give static readers a direct link to the interactive view for demos, quiz runner, and notes.
  const enhancedBody = bodyHtml
    .replace(
      /<div id="demo"><\/div>/g,
      `<div id="demo"><p class="static-note">Live demos need JavaScript. <a href="${interactiveHref}">Open the interactive view</a> to adjust controls and save notes.</p></div>`
    )
    .replace(
      /<div id="demo(\d+)"><\/div>/g,
      `<div id="demo$1"><p class="static-note"><a href="${interactiveHref}">Open the interactive view</a> to try this demo.</p></div>`
    )
    .replace(
      /<div class="notes-section">[\s\S]*?<\/div>/,
      `<div class="notes-section"><p class="static-note">Track progress and write personal notes in the <a href="${interactiveHref}">interactive view</a>.</p></div>`
    )
    .replace(
      /<button class="close-menu" data-close-menu>Close<\/button>/,
      ''
    );

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#0a0c14">
<title>${escAttr(plainTitle)} · Staff Prep</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%238ea2ff'/%3E%3Cpath d='M12 10l-6 6 6 6M20 10l6 6-6 6' fill='none' stroke='%230a0c14' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E">
<link rel="stylesheet" href="../../styles.css">
</head>
<body class="wide in-guide static-guide">
<a class="skip" href="#main">Skip to the content</a>
<header class="bar">
  <a class="brand" href="../../index.html#/"><span class="logo" aria-hidden="true">&lt;/&gt;</span><span>Staff Prep<small>Offline study guide</small></span></a>
  <nav aria-label="Main"><a href="../../index.html#/">All questions</a><a href="../../index.html#/guides">Study guides</a><a href="../../index.html#/concepts">Concepts</a></nav>
  <a class="ui-btn" href="${interactiveHref}">Interactive view</a>
</header>
<main>${enhancedBody}</main>
${staticScript}
</body>
</html>
`;

  const outFile = path.join(dir, `${stub.id}.html`);
  const same = fs.existsSync(outFile) && fs.readFileSync(outFile, 'utf8') === html;
  if (same) unchanged++;
  else { fs.writeFileSync(outFile, html); written++; }
}

console.log(`Prerendered ${guides.length} static guides (${written} written, ${unchanged} unchanged) into guides/<track>/<id>.html`);
