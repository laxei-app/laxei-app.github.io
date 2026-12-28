/* Table of contents of the manual on narrow screens: it stays at the top of the
   screen, and the bar under it shows, hides or resizes it. The height is kept for
   this browser tab only (sessionStorage), so it carries over to the next chapter. */
(function () {
  var root = document.documentElement;
  var toc = document.getElementById('toc');
  var body = document.getElementById('toc-body');
  var bar = document.getElementById('toc-bar');
  var KEY = 'toc-h', KEY_OPEN = 'toc-open-h';
  var MIN = 60;

  function load(k) { try { var v = parseInt(sessionStorage.getItem(k), 10); return isNaN(v) ? null : v; } catch (e) { return null; } }
  function save(k, v) { try { sessionStorage.setItem(k, String(v)); } catch (e) { /* private mode */ } }
  function limit() { return Math.max(MIN, Math.round(window.innerHeight * 0.75)); }
  function usual() { return Math.round(window.innerHeight * 0.3); }

  var height;
  function show(h) {
    height = h < MIN / 2 ? 0 : Math.min(Math.max(h, MIN), limit());
    root.style.setProperty('--toc-h', height + 'px');
    toc.classList.toggle('closed', height === 0);
    bar.setAttribute('aria-expanded', height === 0 ? 'false' : 'true');
  }
  function keep() {
    save(KEY, height);
    if (height) save(KEY_OPEN, height);
  }
  var saved = load(KEY);
  show(saved === null ? usual() : saved);

  // Bring the current chapter into view inside the table of contents
  var cur = body.querySelector('li [aria-current="page"]');
  if (cur) body.scrollTop += cur.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;

  var start = null, moved = false;
  bar.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    start = { y: e.clientY, h: height };
    moved = false;
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener('pointermove', function (e) {
    if (!start) return;
    var d = e.clientY - start.y;
    if (!moved && Math.abs(d) < 6) return;
    moved = true;
    show(start.h + d);
  });
  function end() { if (start && moved) keep(); start = null; }
  bar.addEventListener('pointerup', end);
  bar.addEventListener('pointercancel', end);
  // A tap (or Enter / Space) shows or hides it; the click after a drag is ignored
  bar.addEventListener('click', function () {
    if (moved) { moved = false; return; }
    show(height ? 0 : (load(KEY_OPEN) || usual()));
    keep();
  });
  // Choosing an item hides it, so that the text gets the whole screen. This runs before
  // the browser jumps, so a heading on the same page lands right under the bar.
  body.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a || !bar.offsetHeight || e.ctrlKey || e.metaKey || e.shiftKey) return;
    show(0);
    keep();
  });
  window.addEventListener('resize', function () { if (height > limit()) show(height); });
})();
