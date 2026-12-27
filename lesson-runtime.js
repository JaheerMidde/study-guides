// Browser runtime for schema-3 lessons, on top of guide-runtime.js. It is inlined only into their pages.
(function () {
  // A small editor for lessons: change the code, see the result. The frame is fully
  // sandboxed, so nothing in it can run a script, open a page or reach this one.
  function play(root) {
    if (root.classList.contains('is-ready')) return;
    var code = root.querySelector('textarea'), frame = root.querySelector('iframe'), bar = root.querySelector('.play-buttons');
    var first = code.value, solution = root.getAttribute('data-solution'), timer;
    var base = '<base target="_blank"><style>@layer base{body{font:16px/1.5 system-ui,sans-serif;margin:12px;color:#111;background:#fff}}</style>';
    function run() { frame.setAttribute('srcdoc', code.value + base); }
    function use(text) { code.value = text; run(); code.focus(); }
    code.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 250); });
    Guide.put(bar, Guide.el('button', { type: 'button', onclick: function () { use(first); } }, 'Start again'),
      solution && Guide.el('button', { type: 'button', onclick: function () { use(solution); } }, 'Show one solution'));
    root.classList.add('is-ready');
    run();
  }
  Guide.initPlays = function (scope) {
    [].slice.call((scope || document).querySelectorAll('[data-play]')).forEach(play);
  };
})();
