// Injected into the app page by build.cjs. Makes a desktop mouse act like a finger inside the phone frame.
(function () {
  var me = document.currentScript;
  var shell = me.dataset.shell, appBase = me.dataset.app;
  // A new build starts from fresh demo data: cached decks from an older build point at stale photo URLs.
  try { if (localStorage.getItem('ui-tester-build') !== me.dataset.build) { localStorage.clear(); localStorage.setItem('ui-tester-build', me.dataset.build); } } catch (e) {}

  // Opened directly on a desktop: show it in the phone frame instead of a full-width window.
  var phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
  if (window.top === window && !phone) {
    var p = location.pathname.indexOf(appBase) === 0 ? location.pathname.slice(appBase.length) : '/';
    location.replace(shell + '?path=' + encodeURIComponent((p || '/') + location.search));
    return;
  }
  if (window.top === window) return; // a real phone: native touch scrolling, nothing to emulate

  var css = document.createElement('style');
  var dot = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><circle cx="14" cy="14" r="11" fill="rgba(40,40,40,.28)" stroke="rgba(255,255,255,.7)" stroke-width="1.5"/></svg>');
  css.textContent = '*{scrollbar-width:none!important;cursor:url("' + dot + '") 14 14,pointer!important}*::-webkit-scrollbar{display:none!important}'
    + '*{-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text}'
    + 'img{-webkit-user-drag:none}';
  document.head.appendChild(css);

  // Windows has no flag emoji (Trips thumbs and country chips show "PT"): give text that holds one a flag font, as phones draw it.
  if (/^Win/.test(navigator.platform)) {
    css.textContent += '@font-face{font-family:"Twemoji Country Flags";unicode-range:U+1F1E6-1F1FF,U+1F3F4,U+E0062-E007F;'
      + 'src:url("https://cdn.jsdelivr.net/npm/country-flag-emoji-polyfill@0.1/dist/TwemojiCountryFlags.woff2") format("woff2");font-display:swap}';
    var flagRe = /[\u{1F1E6}-\u{1F1FF}]/u;
    var flagFont = function (root) {
      var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
      while ((n = walk.nextNode())) {
        var el = n.parentElement;
        if (el && flagRe.test(n.data) && el.style.fontFamily.indexOf('Twemoji') < 0) el.style.fontFamily = '"Twemoji Country Flags",' + getComputedStyle(el).fontFamily;
      }
    };
    new MutationObserver(function (ms) { ms.forEach(function (m) { var t = m.target.nodeType === 3 ? m.target.parentNode : m.target; if (t) flagFont(t); }); })
      .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  function scroller(el, paging) {
    for (; el && el !== document.documentElement; el = el.parentElement) {
      var cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && (!paging || /mandatory/.test(cs.scrollSnapType))) return el;
    }
    return null;
  }

  // Horizontal drag scrolls pagers, photo rails and chip rows (react-native-web only scrolls them by trackpad).
  var drag = null, swallowClick = false;
  addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    var el = scroller(e.target, false);
    drag = el && { el: el, x: e.clientX, y: e.clientY, left: el.scrollLeft, on: false };
  }, true);
  addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      drag.on = true;
      drag.snap = drag.el.style.scrollSnapType;
      drag.el.style.scrollSnapType = 'none';
    }
    drag.dx = dx;
    drag.el.scrollLeft = drag.left - dx;
  }, true);
  function end() {
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.on) return;
    swallowClick = true;
    setTimeout(function () { swallowClick = false; }, 0);
    var w = d.el.clientWidth;
    if (/mandatory/.test(getComputedStyle(d.el).scrollSnapType) || /mandatory/.test(d.snap || '')) {
      var page = Math.round(d.left / w) + (d.dx < -40 ? 1 : d.dx > 40 ? -1 : 0);
      d.el.scrollTo({ left: Math.max(0, page) * w, behavior: 'smooth' });
    }
    setTimeout(function () { d.el.style.scrollSnapType = d.snap; }, 450);
  }
  addEventListener('pointerup', end, true);
  addEventListener('pointercancel', end, true);
  addEventListener('click', function (e) { if (swallowClick) { e.stopPropagation(); e.preventDefault(); } }, true);

  // A mouse wheel over a photo pager turns one page, as a swipe would.
  var wheelAt = 0;
  addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    var el = scroller(e.target, true);
    if (!el) return;
    e.preventDefault();
    if (e.timeStamp - wheelAt < 400) return;
    wheelAt = e.timeStamp;
    el.scrollBy({ left: (e.deltaY > 0 ? 1 : -1) * el.clientWidth, behavior: 'smooth' });
  }, { capture: true, passive: false });
})();
