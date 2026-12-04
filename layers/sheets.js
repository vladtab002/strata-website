// STRATA — sheets: when you reach the end of a page, the next one is thrown onto the stack
// from its own direction, bent by the air, and lands with a click. Scrolling back up past a
// page's start lifts it off again. The landing plays by itself; scrolling doesn't scrub it.
(function () {
  'use strict';
  var wrap = document.querySelector('.sheets');
  if (!wrap) return;
  var sheets = Array.prototype.slice.call(wrap.querySelectorAll('.sheet'));
  if (sheets.length < 2) return;
  var header = document.querySelector('.site-header');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement;

  var LAND_MS = 550, LIFT_MS = 375;
  // Jump without the site's smooth scrolling (we animate it ourselves)
  function jump(y) { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
  // Where each sheet comes from, as a direction from its landing spot (x: + right, y: + down).
  // The first sheet is already on the table.
  var FROM = [null, [1, .35], [-.7, -1], [-1, .15], [.8, -1], [-.75, .9], [.12, -1]];

  // Build each sheet: shadows (outside the bend) + a body that holds paper, content, shading and shine
  var parts = sheets.map(function (s, i) {
    var v = FROM[i % FROM.length] || [0, 1];
    var body = document.createElement('div');
    body.className = 'sheet-body';
    while (s.firstChild) body.appendChild(s.firstChild);
    function span(cls) { var el = document.createElement('span'); el.className = cls; el.setAttribute('aria-hidden', 'true'); return el; }
    var paper = span('sheet-paper'), shade = span('sheet-shade'), shine = span('sheet-shine');
    var far = span('sheet-cast far'), near = span('sheet-cast near');
    body.insertBefore(paper, body.firstChild);
    body.appendChild(shade); body.appendChild(shine);
    s.appendChild(far); s.appendChild(near); s.appendChild(body);
    shine.addEventListener('animationend', function () { s.classList.remove('clicked'); });
    // Bend axis follows the direction of travel; shading runs across the bend
    var m = Math.max(Math.abs(v[0]), Math.abs(v[1]));
    var ax = Math.abs(v[0]) / m, ay = Math.abs(v[1]) / m;
    shade.style.background = 'linear-gradient(' + (ax >= ay ? 90 : 180) + 'deg, rgba(255,255,255,.07), rgba(0,0,0,.42) 50%, rgba(255,255,255,.07))';
    return { v: v, ax: ax, ay: ay, body: body, shade: shade, shine: shine, far: far, near: near };
  });

  // ---- The STRATA logo, pieced together one landing at a time ----
  // Path data baked from img/brand/logo.svg (viewBox 0 0 254 47)
  var LOGO = {"S":"M86.44,37.99C83.72,37.99 81.27,37.68 79.10,37.08C76.94,36.47 75.21,35.51 73.94,34.18C72.67,32.86 72.03,31.12 72.03,28.98L80.61,28.98C80.68,29.88 80.97,30.61 81.47,31.14C81.98,31.68 82.66,32.06 83.53,32.29C84.40,32.52 85.40,32.64 86.55,32.64C87.69,32.64 88.68,32.54 89.50,32.34C90.32,32.15 90.96,31.85 91.40,31.45C91.84,31.04 92.06,30.53 92.06,29.92C92.06,29.26 91.86,28.73 91.45,28.31C91.04,27.89 90.31,27.50 89.24,27.14C88.17,26.78 86.64,26.36 84.65,25.89C82.32,25.34 80.27,24.73 78.48,24.06C76.69,23.38 75.29,22.50 74.27,21.41C73.24,20.33 72.73,18.89 72.73,17.11C72.73,15.20 73.32,13.66 74.50,12.49C75.68,11.32 77.27,10.47 79.29,9.94C81.30,9.41 83.58,9.14 86.13,9.14C88.59,9.14 90.85,9.43 92.91,10.01C94.96,10.59 96.60,11.48 97.82,12.70C99.05,13.91 99.66,15.46 99.66,17.36L91.07,17.36C91.07,16.31 90.58,15.54 89.59,15.05C88.60,14.55 87.43,14.31 86.08,14.31C84.81,14.31 83.71,14.48 82.76,14.84C81.81,15.19 81.34,15.78 81.34,16.61C81.34,17.07 81.54,17.48 81.94,17.85C82.34,18.22 83.10,18.60 84.22,18.99C85.34,19.38 86.97,19.84 89.12,20.37C91.76,21.01 93.93,21.68 95.64,22.38C97.35,23.09 98.62,23.99 99.45,25.10C100.28,26.21 100.70,27.68 100.70,29.50C100.70,31.55 100.08,33.20 98.83,34.44C97.58,35.69 95.88,36.59 93.73,37.15C91.58,37.71 89.15,37.99 86.44,37.99Z","T1":"M111.39,37.61L111.39,15.08L102.26,15.08L102.26,9.48L128.83,9.48L128.83,15.08L119.77,15.08L119.77,37.61L111.39,37.61Z","R":"M133.33,37.61L133.33,9.48L148.21,9.48C150.55,9.48 152.63,9.73 154.45,10.23C156.27,10.73 157.71,11.56 158.76,12.71C159.81,13.86 160.33,15.41 160.33,17.36C160.33,19.13 159.75,20.63 158.58,21.87C157.41,23.11 155.61,24.01 153.18,24.57C154.72,24.76 155.95,25.13 156.85,25.66C157.75,26.19 158.47,26.91 159.01,27.82C159.54,28.73 160.04,29.86 160.49,31.19L162.81,37.61L154.04,37.61L152.55,32.59C152.19,31.34 151.79,30.33 151.34,29.55C150.90,28.78 150.30,28.21 149.55,27.85C148.79,27.49 147.74,27.31 146.39,27.31L141.68,27.31L141.68,37.61L133.33,37.61ZM141.68,21.79L146.75,21.79C147.83,21.79 148.73,21.66 149.47,21.39C150.21,21.13 150.77,20.73 151.15,20.21C151.53,19.69 151.72,19.05 151.72,18.30C151.72,17.18 151.30,16.36 150.45,15.83C149.60,15.30 148.54,15.04 147.27,15.04L141.68,15.04L141.68,21.79Z","A1":"M163.66,37.61L176.05,9.48L184.82,9.48L197.33,37.61L188.59,37.61L186.40,32.11L174.51,32.11L172.33,37.61L163.66,37.61ZM176.46,26.53L184.43,26.53L180.45,16.12L176.46,26.53Z","T2":"M204.30,37.61L204.30,15.08L195.17,15.08L195.17,9.48L221.74,9.48L221.74,15.08L212.68,15.08L212.68,37.61L204.30,37.61Z","A2":"M219.60,37.61L231.99,9.48L240.76,9.48L253.27,37.61L244.53,37.61L242.34,32.11L230.45,32.11L228.27,37.61L219.60,37.61ZM232.40,26.53L240.37,26.53L236.38,16.12L232.40,26.53Z","chev":"M48.44,19.76L54.03,23.45L54.03,28.37L21.13,46.33L15.21,46.33L0.00,35.84L4.91,32.04L8.83,34.64L24.01,34.64L48.44,19.76Z","slab":"M9.96,28.65C7.07,28.05 1.94,23.25 1.94,23.25L1.94,19.03L33.10,-0.00L39.72,-0.00L56.86,11.26L27.90,28.65C27.90,28.65 14.29,29.55 9.96,28.65Z"};
  // Which piece each landing reveals (by sheet index); the last sheet shows the whole logo
  var PIECES = [null, ['chev'], ['slab'], ['S', 'T1'], ['R', 'A1'], ['T2', 'A2'], 'final'];
  var MARK = { chev: 1, slab: 1 };
  var NS = 'http://www.w3.org/2000/svg';
  var stage = document.createElement('div');
  stage.className = 'logo-stage';
  stage.setAttribute('aria-hidden', 'true');
  var keys = Object.keys(LOGO);
  function paths(cls, attrs) {
    return keys.map(function (k) {
      return '<path data-k="' + k + '" class="' + (typeof cls === 'function' ? cls(k) : cls) + '" d="' + LOGO[k] + '"' + (attrs || '') + '/>';
    }).join('');
  }
  stage.innerHTML =
    '<svg viewBox="-8 -8 270 63" xmlns="' + NS + '">' +
      '<defs>' +
        '<filter id="ls-glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="1.1" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '<filter id="ls-soft" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
        '<linearGradient id="ls-band" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<clipPath id="ls-clip">' + paths('') + '</clipPath>' +
      '</defs>' +
      '<g class="ls-ghosts">' + paths('ghost') + '</g>' +
      '<g class="ls-piece"></g>' +
      '<g class="ls-final">' +
        '<g class="ls-shadow" filter="url(#ls-soft)">' + paths('') + '</g>' +
        '<g class="ls-lift">' +
          '<g class="ls-fill">' + paths(function (k) { return MARK[k] ? 'mark' : 'letter'; }) + '</g>' +
          '<g clip-path="url(#ls-clip)"><rect class="ls-sweep" x="-70" y="-8" width="60" height="63" fill="url(#ls-band)"/></g>' +
        '</g>' +
      '</g>' +
    '</svg>';
  document.body.appendChild(stage);
  var svgEl = stage.querySelector('svg'), pieceG = stage.querySelector('.ls-piece');
  var collected = {};
  stage.addEventListener('animationend', function (e) { if (e.target === stage) stage.className = 'logo-stage'; });

  function showLogo(i) {
    var piece = PIECES[i];
    if (!piece) return;
    stage.style.top = L.head + 'px';
    // Keep the outline about 1.6px wide whatever the logo's size on screen
    var scale = svgEl.getBoundingClientRect().width / 270 || 3;
    stage.style.setProperty('--sw', (1.6 / scale).toFixed(3));
    stage.className = 'logo-stage';
    void stage.offsetWidth;
    if (piece === 'final') { stage.className = 'logo-stage final'; return; }
    // Pieces found earlier stay faintly in place; the new one is drawn and a light runs along it
    Array.prototype.forEach.call(stage.querySelectorAll('.ghost'), function (g) {
      g.classList.toggle('got', !!collected[g.getAttribute('data-k')]);
    });
    pieceG.innerHTML = piece.map(function (k) {
      return '<path class="outline" pathLength="1" d="' + LOGO[k] + '"/><path class="spark" pathLength="1" filter="url(#ls-glow)" d="' + LOGO[k] + '"/>';
    }).join('');
    piece.forEach(function (k) { collected[k] = true; });
    stage.className = 'logo-stage piece';
  }

  // ---- Layout: where each sheet sits in the normal flow ----
  var L = { vh: 0, head: 0, tops: [], heights: [], sticks: [] };
  function measure() {
    var vh = window.innerHeight, head = header ? header.offsetHeight : 0;
    var acc = wrap.getBoundingClientRect().top + window.scrollY;
    L.vh = vh; L.head = head;
    // Every sheet covers at least the whole screen under the header, so nothing below peeks out
    wrap.style.setProperty('--frame', (vh - head) + 'px');
    sheets.forEach(function (s, i) {
      var h = s.offsetHeight;
      L.tops[i] = acc; L.heights[i] = h;
      var stick = Math.min(head, vh - h); // short sheets stick under the header, tall ones at their bottom
      L.sticks[i] = stick;
      s.style.setProperty('--stick', stick + 'px');
      s.style.zIndex = String(i + 1);
      acc += h;
    });
  }
  // Scroll position where sheet i starts to show (end of the page before) and where it has landed
  function arrive(i) { return L.tops[i] - L.vh; }
  function rest(i) { return Math.max(0, L.tops[i] - L.head); }

  // ---- State ----
  var landed = sheets.map(function () { return false; });
  var clicked = [];            // sheets that already clicked into place during this visit
  var anim = null;             // { i, dir: 'in'|'out', y0, y1, t0, ms }
  var lastY = 0;

  function syncLanded() {      // without animation: everything whose landing spot we're past is on the stack
    var y = window.scrollY;
    sheets.forEach(function (s, i) { landed[i] = i === 0 || y >= rest(i) - 2; if (landed[i]) clicked[i] = true; });
  }

  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { return t * t * t; }
  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function bentOutline(W, H, bx, by) {
    var n = 14, pts = [], k, f;
    for (k = 0; k <= n; k++) { f = k / n; pts.push([f * W, bx * Math.sin(Math.PI * f)]); }
    for (k = 1; k <= n; k++) { f = k / n; pts.push([W - by * Math.sin(Math.PI * f), f * H]); }
    for (k = 1; k <= n; k++) { f = k / n; pts.push([W - f * W, H - bx * Math.sin(Math.PI * f)]); }
    for (k = 1; k < n; k++) { f = k / n; pts.push([by * Math.sin(Math.PI * f), H - f * H]); }
    return 'polygon(' + pts.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; }).join(',') + ')';
  }

  // How high in the air each sheet is: 1 = off screen, 0 = on the stack
  function airOf(i, now) {
    if (i === 0) return 0;
    if (anim && anim.i === i) {
      var t = Math.min(1, (now - anim.t0) / anim.ms);
      return anim.dir === 'in' ? 1 - ease(t) : easeIn(t);
    }
    return landed[i] ? 0 : 1;
  }

  function render(now) {
    var y = window.scrollY, vh = L.vh, head = L.head;
    var vw = root.clientWidth, narrow = vw <= 760;
    var frame = vh - head;
    var tilt = narrow ? 5 : 4, lean = narrow ? 10 : 14;
    var bend = Math.min(narrow ? 26 : 60, vh * .07);
    var last = sheets.length - 1;
    var air = sheets.map(function (s, i) { return airOf(i, now); });

    sheets.forEach(function (s, i) {
      var p = parts[i], a = air[i];
      var natural = L.tops[i] - y;
      var top = i === last ? natural : Math.max(natural, L.sticks[i]);
      var W = s.offsetWidth, H = Math.min(L.heights[i], frame);
      var t = [];
      if (a > 0.0005) {
        var ux = p.v[0], uy = p.v[1], spin = ux >= 0 ? 1 : -1;
        if (still.matches) {
          // Reduced motion: no flight, the sheet simply appears or disappears
          s.style.visibility = a > .5 ? 'hidden' : '';
        } else {
          s.style.visibility = '';
          var tx = a * ux * vw * 1.15, ty = head + a * uy * vh * 1.15 - top;
          s.style.transformOrigin = '50% ' + (H / 2).toFixed(0) + 'px';
          t.push('translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)');
          t.push('perspective(1600px)');
          t.push('rotateZ(' + (spin * tilt * a).toFixed(3) + 'deg)');
          t.push('rotateY(' + (-ux * lean * a).toFixed(3) + 'deg)');
          t.push('rotateX(' + (uy * lean * .8 * a).toFixed(3) + 'deg)');
          var b = bend * Math.sin(Math.PI * Math.min(1, a * 1.15)) + bend * .35 * a;
          p.body.style.clipPath = bentOutline(W, H, b * p.ax, b * p.ay);
          p.far.style.height = p.near.style.height = H + 'px';
        }
      } else {
        s.style.visibility = '';
        s.style.transformOrigin = '';
        p.body.style.clipPath = '';
        p.far.style.height = p.near.style.height = '';
      }
      // Being covered by the next sheet: sink back and dim
      var cover = i < last ? 1 - air[i + 1] : 0;
      if (cover > 0 && !still.matches) t.push('scale(' + (1 - .06 * cover).toFixed(4) + ')');
      s.style.transform = t.join(' ');
      s.style.setProperty('--dim', (cover * .6).toFixed(3));
      p.shade.style.opacity = still.matches ? '0' : Math.min(1, a * 1.6).toFixed(3);

      // Shadow on the sheet below: soft, wide and offset while high up; tight along the edge once down
      if (i > 0 && a < .999 && !still.matches) {
        p.far.style.opacity = (Math.min(1, .35 + .8 * a) * (a > .02 ? 1 : a / .02)).toFixed(3);
        p.far.style.transform = 'translate(' + (50 * a + 6).toFixed(1) + 'px,' + (70 * a + 10).toFixed(1) + 'px) scale(' + (1 + .06 * a).toFixed(3) + ')';
        p.near.style.opacity = (.85 * (1 - a)).toFixed(3);
      } else {
        p.far.style.opacity = '0';
        p.near.style.opacity = i > 0 && a < .999 ? '.85' : '0';
      }
    });
  }

  // ---- Playing a landing or a lift-off ----
  // Touch screens keep scrolling on their own after a flick. While a sheet is flying, the page is
  // locked (which also stops that momentum), so a fast flick lands one page at a time.
  var touch = window.matchMedia('(pointer: coarse)');
  function lock(on) { if (touch.matches) root.classList.toggle('sheet-lock', on); }

  function play(i, dir) {
    lock(true);
    var y1 = dir === 'in' ? rest(i) : Math.max(arrive(i), rest(i - 1));
    // A flick may have carried the page past this sheet's start: begin from where this sheet takes over
    var y0 = window.scrollY;
    if (dir === 'in') y0 = Math.min(Math.max(y0, arrive(i)), y1);
    else y0 = Math.max(Math.min(y0, rest(i)), y1);
    jump(y0);
    var ms = still.matches ? 1 : dir === 'in' ? LAND_MS : LIFT_MS;
    if (dir === 'out') landed[i] = false;
    anim = { i: i, dir: dir, y0: y0, y1: y1, t0: performance.now(), ms: ms };
    requestAnimationFrame(step);
  }
  function step(now) {
    if (!anim) return;
    var t = Math.min(1, (now - anim.t0) / anim.ms);
    var k = anim.dir === 'in' ? easeInOut(Math.min(1, t * 1.05)) : easeInOut(t);
    jump(anim.y0 + (anim.y1 - anim.y0) * k);
    render(now);
    if (t < 1) { requestAnimationFrame(step); return; }
    var done = anim; anim = null;
    jump(done.y1);
    lastY = done.y1;
    lock(false);
    if (done.dir === 'in') {
      landed[done.i] = true;
      if (!clicked[done.i]) {   // first landing of this visit: click into place
        clicked[done.i] = true;
        if (!still.matches) {
          var s = sheets[done.i];
          parts[done.i].shine.style.height = Math.min(L.heights[done.i], L.vh - L.head) + 'px';
          s.classList.remove('clicked'); void s.offsetWidth; s.classList.add('clicked');
          showLogo(done.i);
        }
      }
    }
    render(now);
  }

  // ---- Watching the scroll ----
  function onScroll() {
    if (anim) return;
    var y = window.scrollY;
    if (y > lastY) {
      // Reached the end of a page: throw the next one in
      for (var i = 1; i < sheets.length; i++) {
        if (!landed[i]) { if (y > arrive(i) + 1) { play(i, 'in'); return; } break; }
      }
    } else if (y < lastY) {
      // Scrolled back above a page's start: lift it off
      for (var j = sheets.length - 1; j >= 1; j--) {
        if (landed[j]) { if (y < rest(j) - 2) { play(j, 'out'); return; } break; }
      }
    }
    lastY = y;
    render(performance.now());
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // While a sheet is flying, the page holds still
  function hold(e) { if (anim) e.preventDefault(); }
  window.addEventListener('wheel', hold, { passive: false });
  window.addEventListener('touchmove', hold, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (anim && [' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(e.key) !== -1) e.preventDefault();
  });

  function relayout() { measure(); if (!anim) { syncLanded(); lastY = window.scrollY; } render(performance.now()); }
  window.addEventListener('resize', relayout);
  still.addEventListener('change', relayout);
  if (window.ResizeObserver) new ResizeObserver(function () { if (!anim) relayout(); }).observe(wrap);

  // ---- In-page links: jump straight there, with every sheet up to it already on the stack ----
  function flowTop(el) {
    var sheet = el.closest('.sheet');
    if (!sheet) return null;
    var off = 0, n = el;
    while (n && n !== sheet) { off += n.offsetTop; n = n.offsetParent; }
    return L.tops[sheets.indexOf(sheet)] + off;
  }
  function go(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    var top = flowTop(el);
    if (top === null) return false;
    anim = null; lock(false);
    var i = sheets.indexOf(el.closest('.sheet'));
    var y = Math.max(rest(i), top - L.head + 1);
    jump(y);
    sheets.forEach(function (s, k) { landed[k] = k <= i; });
    lastY = window.scrollY;
    render(performance.now());
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (id === 'main') return;
    e.preventDefault();
    if (id === 'top') { anim = null; lock(false); jump(0); syncLanded(); lastY = 0; render(performance.now()); return; }
    if (go(id)) history.replaceState(null, '', '#' + id);
  });

  measure();
  syncLanded();
  lastY = window.scrollY;
  render(performance.now());
  if (location.hash.length > 1) setTimeout(function () { measure(); go(location.hash.slice(1)); }, 60);
})();
