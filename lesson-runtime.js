// Browser runtime for schema-3 lessons, on top of guide-runtime.js. It is inlined only into their pages.
(function () {
  // Runs inside the frame, before the reader's code: prints console.log and errors on the page.
  function hook() {
    var out;
    function show(v, deep, seen) {
      seen = seen || [];
      if (typeof v === 'string') return deep ? "'" + v + "'" : v;
      if (typeof v === 'bigint') return v + 'n';
      if (typeof v === 'function') return (/^class\b/.test(String(v)) ? '[class ' : '[function ') + (v.name || 'without a name') + ']';
      if (Object.is(v, -0)) return '-0';
      if (v === null || typeof v !== 'object') return String(v);
      if (v instanceof Error) return v.name + ': ' + v.message;
      if (v instanceof Promise) return 'Promise {}';
      if (v instanceof Date) return v.toISOString();
      if (v instanceof RegExp) return String(v);
      if (v.nodeType) return v.outerHTML || String(v.textContent);
      if (seen.indexOf(v) >= 0) return '[circular]';
      seen = seen.concat([v]);
      var inner = function (x) { return show(x, true, seen); }, name = v.constructor && v.constructor.name;
      if (Array.isArray(v)) return '[' + v.map(inner).join(', ') + ']';
      if (v instanceof Map) return 'Map {' + Array.from(v, function (e) { return inner(e[0]) + ' => ' + inner(e[1]); }).join(', ') + '}';
      if (v instanceof Set) return 'Set {' + Array.from(v, inner).join(', ') + '}';
      var body = Object.keys(v).map(function (k) { return k + ': ' + inner(v[k]); }).join(', ');
      return (name && name !== 'Object' ? name + ' ' : '') + (body ? '{ ' + body + ' }' : '{}');
    }
    function print(text, bad) {
      if (!out) { out = document.createElement('pre'); out.style.cssText = 'font:14px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:0'; }
      if (!out.parentNode) (document.body || document.documentElement).appendChild(out);
      var line = document.createElement('div');
      line.textContent = text; if (bad) line.style.color = '#b91c1c';
      out.appendChild(line);
    }
    ['log', 'info', 'warn', 'error'].forEach(function (k) {
      console[k] = function () { print(Array.prototype.map.call(arguments, function (v) { return show(v); }).join(' '), k === 'error'); };
    });
    addEventListener('error', function (e) { print(e.message, true); });
    addEventListener('unhandledrejection', function (e) { print('Uncaught (in promise) ' + show(e.reason), true); });
  }

  // A small editor for lessons: change the code, see the result.
  function play(root) {
    if (root.classList.contains('is-ready')) return;
    var code = root.querySelector('textarea'), frame = root.querySelector('iframe'), bar = root.querySelector('.play-buttons');
    var first = code.value, solution = root.getAttribute('data-solution'), kind = root.getAttribute('data-play'), timer;
    var base = '<base target="_blank"><style>@layer base{body{font:16px/1.5 system-ui,sans-serif;margin:12px;color:#111;background:#fff}}</style>';
    var start = '<script>(' + hook + ')()<\/script>';
    function page() {
      if (kind === 'js') return '<!doctype html>' + base + '<body>' + start + '<script>' + code.value.replace(/<\/script/gi, '<\\/script') + '<\/script>';
      // Without a doctype the browser would switch to its old layout rules.
      return (/^\s*<!doctype/i.test(code.value) ? '' : '<!doctype html>') + (kind === 'run' ? start : '') + code.value + base;
    }
    // A frame that gets a second srcdoc while it still loads the first can stay empty.
    // So each result comes in a new frame, which loads only once.
    function load(html) {
      var next = frame.cloneNode(false);
      next.setAttribute('srcdoc', html);
      frame.parentNode.replaceChild(next, frame);
      frame = next;
    }
    function run() { load(page()); }
    function wait() { load(base + '<p style="color:#555">Press Run.</p>'); }
    function use(text) { code.value = text; if (kind === 'live') run(); else wait(); code.focus(); }
    if (kind === 'live') code.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 250); });
    Guide.put(bar, kind !== 'live' && Guide.el('button', { type: 'button', class: 'play-run', onclick: run }, 'Run'),
      Guide.el('button', { type: 'button', onclick: function () { use(first); } }, 'Start again'),
      solution && Guide.el('button', { type: 'button', onclick: function () { use(solution); } }, 'Show one solution'));
    root.classList.add('is-ready');
    if (kind === 'live') run(); else wait();
  }
  Guide.initPlays = function (scope) {
    [].slice.call((scope || document).querySelectorAll('[data-play]')).forEach(play);
  };
})();
