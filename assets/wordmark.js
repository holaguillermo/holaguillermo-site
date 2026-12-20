/*
 * Scraped-glaze wordmark: the cursor (or a dragging finger) scrapes the ink off
 * the headline with rough, grainy edges, and the ink slowly fills back in.
 *
 * Usage: <h1 class="ink wordmark" data-scrape>…</h1>
 *        <script defer src="/assets/wordmark.js"></script>
 * The real text stays in the page; the canvas is decoration (aria-hidden).
 * Skipped entirely with prefers-reduced-motion or without canvas support.
 */
(function () {
  var el = document.querySelector('[data-scrape]');
  if (!el) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var HEAL_SECONDS = 2;    // roughly how long a scrape takes to fill back in
  var INTRO_HEAL_SECONDS = 1; // how long the wordmark takes to fill in when the page opens
  var healSeconds = HEAL_SECONDS;
  var MIN_R = 10, MAX_R = 46; // brush radius in CSS px, grows with speed

  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;pointer-events:none;';
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var mask = document.createElement('canvas');   // how much ink is scraped, 0..1 alpha
  var mctx = mask.getContext('2d', { willReadFrequently: true });
    var work = document.createElement('canvas');   // thresholded scrape, per frame
  var wctx = work.getContext('2d');

  // Brushes: soft discs eaten by noise, so the scrape edge is broken like worn glaze.
  function makeBrush(seed) {
    var s = 128, c = document.createElement('canvas');
    c.width = c.height = s;
    var x = c.getContext('2d'), img = x.createImageData(s, s), d = img.data;
    var rnd = mulberry(seed);
    // coarse noise for clumps, fine noise for grit
    var coarse = [], N = 9;
    for (var i = 0; i < N * N; i++) coarse.push(rnd());
    function cn(u, v) {
      var gx = u * (N - 1), gy = v * (N - 1), ix = Math.floor(gx), iy = Math.floor(gy);
      var fx = gx - ix, fy = gy - iy, i1 = Math.min(ix + 1, N - 1), j1 = Math.min(iy + 1, N - 1);
      var a = coarse[iy * N + ix], b = coarse[iy * N + i1], c2 = coarse[j1 * N + ix], e = coarse[j1 * N + i1];
      return (a * (1 - fx) + b * fx) * (1 - fy) + (c2 * (1 - fx) + e * fx) * fy;
    }
    for (var y = 0; y < s; y++) for (var xx = 0; xx < s; xx++) {
      var u = xx / (s - 1), v = y / (s - 1);
      var dx = u - .5, dy = v - .5, r = Math.sqrt(dx * dx + dy * dy) * 2; // 0 center .. 1 edge
      var edge = r + (cn(u, v) - .5) * .55 + (rnd() - .5) * .22;
      var a = edge < .55 ? 1 : edge < .95 ? 1 - (edge - .55) / .4 : 0;
      if (a > 0 && a < 1) a = rnd() < a ? a : 0; // speckle the falloff
      var k = (y * s + xx) * 4;
      d[k] = d[k + 1] = d[k + 2] = 0;
      d[k + 3] = Math.round(a * 255);
    }
    x.putImageData(img, 0, 0);
    return c;
  }
  function mulberry(a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  var brushes = [makeBrush(7), makeBrush(23), makeBrush(51), makeBrush(97)];

  var ink = new Image();
  ink.src = '/assets/ink.png';

  var intro = false, thresh = null, outImg = null, dpr = 1, pad = 0, W = 0, H = 0, lines = [], fontCss = '', spacing = '0px', active = false, raf = 0, last = 0;

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cs = getComputedStyle(el);
    var size = parseFloat(cs.fontSize);
    pad = Math.round(size * 0.35);
    var box = el.getBoundingClientRect();
    var nW = Math.ceil(box.width) + pad * 2, nH = Math.ceil(box.height) + pad * 2;
    var same = thresh && nW === W && nH === H && Math.round(W * dpr) === canvas.width;
    W = nW; H = nH;
    if (!same) {
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    // the scrape is computed at CSS-pixel resolution: cheaper, and the slightly chunky grit suits it
    mask.width = work.width = W; mask.height = work.height = H;
    canvas.style.left = -pad + 'px';
    canvas.style.top = -pad + 'px';
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';

    // threshold field: clumpy noise + fine grit. A pixel is scraped while the scrape amount is above it,
    // so the ink comes back speck by speck instead of fading.
    var n = W * H, cell = 7, cw = Math.ceil(W / cell) + 2, ch = Math.ceil(H / cell) + 2, coarse = new Float32Array(cw * ch);
    for (var i = 0; i < coarse.length; i++) coarse[i] = Math.random();
    thresh = new Uint8Array(n);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var gx = x / cell, gy = y / cell, ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy;
      var c0 = coarse[iy * cw + ix] * (1 - fx) + coarse[iy * cw + ix + 1] * fx;
      var c1 = coarse[(iy + 1) * cw + ix] * (1 - fx) + coarse[(iy + 1) * cw + ix + 1] * fx;
      var v = (c0 * (1 - fy) + c1 * fy) * 0.6 + Math.random() * 0.4;
      thresh[y * W + x] = 25 + v * 220;
    }
    outImg = wctx.createImageData(W, H);
    }
    fontCss = cs.fontStyle + ' ' + cs.fontWeight + ' ' + size + 'px ' + cs.fontFamily;
    spacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;

    // one entry per line, positioned like the browser lays it out
    ctx.font = fontCss;
    var m = ctx.measureText('HG');
    var asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    lines = Array.prototype.map.call(el.children.length ? el.children : [el], function (node) {
      var r = node.getBoundingClientRect();
      return {
        text: node.textContent.toUpperCase(),
        x: r.left - box.left + pad,
        y: r.top - box.top + pad + (r.height - (asc + desc)) / 2 + asc
      };
    });
    render();
  }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = fontCss;
    if ('letterSpacing' in ctx) ctx.letterSpacing = spacing;
    ctx.textBaseline = 'alphabetic';
    var fill = '#b04a33';
    if (ink.complete && ink.naturalWidth) {
      var p = ctx.createPattern(ink, 'repeat');
      if (p.setTransform) p.setTransform(new DOMMatrix().translate(pad, pad).scale(512 / ink.naturalWidth));
      fill = p;
    }
    ctx.fillStyle = fill;
    lines.forEach(function (l) { ctx.fillText(l.text, l.x, l.y); });

    if (active) {
      var src = mctx.getImageData(0, 0, W, H).data, out = outImg.data;
      for (var i = 0, j = 3; i < thresh.length; i++, j += 4) out[j] = src[j] > thresh[i] ? 255 : 0;
      wctx.putImageData(outImg, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(work, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  function tick(now) {
    var dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    // heal: fade the scrape mask toward empty
    mctx.globalCompositeOperation = 'destination-out';
    mctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, dt / healSeconds * 1.4) + ')';
    mctx.fillRect(0, 0, mask.width, mask.height);
    mctx.globalCompositeOperation = 'source-over';
    render();
    if (intro && now - lastStroke > healSeconds * 1000 * 0.75) {
      intro = false;
      document.documentElement.classList.remove('intro-pending');
    }
    if (now - lastStroke > healSeconds * 1000 + 400) {
      active = false;
      healSeconds = HEAL_SECONDS;
      mctx.clearRect(0, 0, mask.width, mask.height);
      render();
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  var prev = null, lastStroke = 0;
  function stamp(x, y, r) {
    var b = brushes[(Math.random() * brushes.length) | 0], s = r * 2;
    mctx.save();
    mctx.translate(x, y);
    mctx.rotate(Math.random() * Math.PI * 2);
    mctx.drawImage(b, -s / 2, -s / 2, s, s);
    mctx.restore();
  }

  function move(clientX, clientY, t) {
    var box = el.getBoundingClientRect();
    var x = clientX - box.left + pad, y = clientY - box.top + pad;
    var inside = x > -MAX_R && y > -MAX_R && x < W + MAX_R && y < H + MAX_R;
    if (!inside) { prev = null; return; }
    if (prev) {
      var dx = x - prev.x, dy = y - prev.y, dist = Math.hypot(dx, dy);
      var speed = dist / Math.max(t - prev.t, 8); // px per ms
      var r = Math.max(MIN_R, Math.min(MAX_R, MIN_R + speed * 22));
      var steps = Math.max(1, Math.ceil(dist / (r * 0.35)));
      for (var i = 1; i <= steps; i++) stamp(prev.x + dx * i / steps, prev.y + dy * i / steps, r * (0.8 + Math.random() * 0.4));
      if (dist > 0.5) {
        lastStroke = performance.now();
        active = true;
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      }
    }
    prev = { x: x, y: y, t: t };
  }

  function start() {
    el.classList.add('scrape-live');
    el.appendChild(canvas);
    layout();
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return; // touch handled below so it works while scrolling
      move(e.clientX, e.clientY, e.timeStamp);
    }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      var t = e.touches[0];
      if (t) move(t.clientX, t.clientY, e.timeStamp);
    }, { passive: true });
    window.addEventListener('touchend', function () { prev = null; }, { passive: true });
    // intro: start fully scraped and let it fill in, then reveal the rest of the hero
    if (document.documentElement.classList.contains('intro-pending')) {
      mctx.fillStyle = '#000';
      mctx.fillRect(0, 0, mask.width, mask.height);
      intro = true;
      healSeconds = INTRO_HEAL_SECONDS;
      active = true;
      lastStroke = performance.now();
      render();
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
    var ro = new ResizeObserver(function () { layout(); });
    ro.observe(el);
    ink.onload = render;
  }

  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  fontsReady.then(start);
})();
