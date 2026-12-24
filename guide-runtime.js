// Browser runtime for schema-2 guides: the element helper demos use, the SVG
// steppers, and demo mounting. The app loads it with a <script> tag; the
// prerender step inlines it into each static schema-2 page, so those pages
// work from file:// with no network and without the app.
// Rules for demo code: build elements with Guide.el and text nodes, never innerHTML.
var Guide = (function () {
  var SVG = 'http://www.w3.org/2000/svg';

  // el('button', { class: 'x', 'aria-pressed': 'false', onclick: fn }, 'Label', childNode)
  // el('svg:rect', { x: 1, y: 2 }) makes an SVG element.
  function el(tag, attrs) {
    var svg = tag.indexOf('svg:') === 0;
    var node = svg ? document.createElementNS(SVG, tag.slice(4)) : document.createElement(tag);
    var key, value;
    attrs = attrs || {};
    for (key in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, key)) continue;
      value = attrs[key];
      if (value === null || value === undefined || value === false) continue;
      if (key === 'text') node.textContent = String(value);
      else if (key.indexOf('on') === 0 && typeof value === 'function') node.addEventListener(key.slice(2), value);
      else if (!svg && (key === 'value' || key === 'checked' || key === 'selected' || key === 'disabled')) node[key] = value;
      else node.setAttribute(key, value === true ? '' : String(value));
    }
    for (var i = 2; i < arguments.length; i++) add(node, arguments[i]);
    return node;
  }
  function add(node, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { add(node, k); }); return; }
    node.appendChild(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
    return node;
  }
  // Replace a node's children in one go.
  function put(node) {
    clear(node);
    for (var i = 1; i < arguments.length; i++) add(node, arguments[i]);
    return node;
  }

  // "3-9", "3", "3,5,7", "4-" (to the end). Steps count from 1.
  function inRange(spec, step) {
    return String(spec).split(',').some(function (part) {
      var m = part.trim().match(/^(\d+)(?:\s*-\s*(\d*))?$/);
      if (!m) return false;
      var a = Number(m[1]);
      var b = m[2] === undefined ? a : m[2] === '' ? Infinity : Number(m[2]);
      return step >= a && step <= b;
    });
  }
  var plainText = function (s) { return String(s || '').replace(/`|\*\*/g, ''); };

  function stepper(root) {
    if (root.classList.contains('is-ready')) return;
    var frames = [].slice.call(root.querySelectorAll('.step-frame'));
    var ranged = [].slice.call(root.querySelectorAll('[data-steps]'));
    var caption = root.querySelector('.stepper-caption');
    var count = root.querySelector('.stepper-count');
    var bar = root.querySelector('.stepper-controls');
    if (!frames.length || !caption || !bar) return;
    var at = 0;
    var back = el('button', { type: 'button' }, 'Previous');
    var next = el('button', { type: 'button' }, 'Next');
    var again = el('button', { type: 'button' }, 'Restart');
    function show(i) {
      at = Math.max(0, Math.min(frames.length - 1, i));
      frames.forEach(function (f, k) { f.style.display = k === at ? '' : 'none'; });
      ranged.forEach(function (n) { n.style.display = inRange(n.getAttribute('data-steps'), at + 1) ? '' : 'none'; });
      caption.textContent = plainText(frames[at].getAttribute('data-caption'));
      if (count) count.textContent = (at + 1) + ' of ' + frames.length;
      back.disabled = again.disabled = at === 0;
      next.disabled = at === frames.length - 1;
    }
    function go(by, button) {
      show(by === 0 ? 0 : at + by);
      // A button that has just switched off would drop the keyboard focus.
      if (button && button.disabled) (by > 0 ? back : next).focus();
    }
    back.addEventListener('click', function () { go(-1, back); });
    next.addEventListener('click', function () { go(1, next); });
    again.addEventListener('click', function () { go(0, again); });
    root.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('button, a, input, select, textarea') && e.target.closest('.stepper-controls') === null) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    put(bar, back, next, again);
    root.classList.add('is-ready');
    show(0);
  }
  function initSteppers(scope) {
    [].slice.call((scope || document).querySelectorAll('[data-stepper]')).forEach(stepper);
  }

  // Runs a demo's code once, with its own root element.
  function mount(id, fn) {
    var root = document.getElementById(id);
    if (!root || root.getAttribute('data-mounted')) return;
    root.setAttribute('data-mounted', '1');
    var note = root.querySelector('.demo-nojs');
    if (note) note.parentNode.removeChild(note);
    try { fn(root, Guide); } catch (e) {
      add(root, el('p', { class: 'static-note', role: 'alert' }, 'This demo could not start: ' + e.message));
    }
  }

  return { el: el, clear: clear, put: put, inRange: inRange, initSteppers: initSteppers, mount: mount };
})();
