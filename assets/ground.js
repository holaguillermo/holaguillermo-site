/*
 * Living ground: a quiet, lightly grained field of soft shapes behind the page.
 * Drifts on its own and shifts as you scroll. Neutral palette only.
 *
 * Usage: <script defer src="/assets/ground.js" data-mood="light|dark"></script>
 * If WebGL is missing the page keeps its static paper texture.
 * With prefers-reduced-motion, one still frame is drawn and nothing animates.
 */
(function () {
  var script = document.currentScript;
  var mood = (script && script.dataset.mood) || 'light';

  // Colors as 0-1 RGB. All from the site's neutral tokens.
  function hex(h) {
    var n = parseInt(h.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  var PALETTES = {
    // Art side: stone ground matched to the photo backdrops, shapes settle into warm grey.
    light: { base: '#e7e2dc', shape: '#d4ccc4', core: '#b9afa5', lift: '#f3f0ec', grain: 0.05 },
    // Design side: clay ground, shapes rise toward a muted umber.
    dark:  { base: '#2a231e', shape: '#4a3c30', core: '#75644d', lift: '#1f1915', grain: 0.05 }
  };
  var pal = PALETTES[mood] || PALETTES.light;

  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;left:0;top:0;width:100vw;height:100vh;height:100lvh;' +
    'z-index:-1;pointer-events:none;opacity:0;transition:opacity 1.2s ease;';

  var gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return; // keep the static paper texture

  var vert =
    'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  var frag = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform float uTime;',
    'uniform float uScroll;',
    'uniform float uGrainSeed;',
    'uniform vec3 uBase, uShape, uCore, uLift;',
    'uniform float uGrain;',

    'float hash(vec2 p){',
    '  vec3 p3 = fract(vec3(p.xyx) * .1031);',
    '  p3 += dot(p3, p3.yzx + 33.33);',
    '  return fract((p3.x + p3.y) * p3.z);',
    '}',
    'float noise(vec2 p){',
    '  vec2 i = floor(p), f = fract(p);',
    '  vec2 u = f * f * (3. - 2. * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x),',
    '             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);',
    '}',
    'float fbm(vec2 p){',
    '  float v = 0., a = .5;',
    '  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + vec2(3.1, 7.7); a *= .5; }',
    '  return v;',
    '}',

    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / max(uRes.x, uRes.y);',
    '  float t = uTime * .018;',
    // scroll slides the field and slowly turns it, so sections feel different
    '  vec2 p = uv * 1.6 + vec2(uScroll * .07, -uScroll * .22);',
    '  vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, 1.3) - t * .8));',
    '  float f = fbm(p + 1.8 * q + vec2(t * .5, -t * .3));',
    '  f = clamp((f - .48) * 1.7 + .5, 0., 1.);', // stretch so shapes read clearly
    // shapes thin out a little the further you scroll, then hold
    '  float thin = .12 * (1. - exp(-uScroll * .35));',
    '  float s = smoothstep(.36 + thin, .7, f);',
    '  float c = smoothstep(.52 + thin, .82, f);',
    '  float l = smoothstep(.4, .18, f);',
    '  vec3 col = uBase;',
    '  col = mix(col, uLift, l * .7);',
    '  col = mix(col, uShape, s);',
    '  col = mix(col, uCore, c * .75);',
    // grain: fine, per pixel, re-rolled a few times a second; slightly denser inside shapes
    '  float g = hash(gl_FragCoord.xy + uGrainSeed * 917.3) - .5;',
    '  float g2 = hash(gl_FragCoord.xy * .5 + uGrainSeed * 311.7) - .5;',
    '  float grain = (g * .75 + g2 * .25) * uGrain * (.85 + .3 * s);',
    '  gl_FragColor = vec4(col + grain, 1.);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { return null; }
    return sh;
  }
  var vs = compile(gl.VERTEX_SHADER, vert);
  var fs = compile(gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ['uRes', 'uTime', 'uScroll', 'uGrainSeed', 'uBase', 'uShape', 'uCore', 'uLift', 'uGrain'].forEach(function (n) {
    U[n] = gl.getUniformLocation(prog, n);
  });
  gl.uniform3fv(U.uBase, hex(pal.base));
  gl.uniform3fv(U.uShape, hex(pal.shape));
  gl.uniform3fv(U.uCore, hex(pal.core));
  gl.uniform3fv(U.uLift, hex(pal.lift));
  gl.uniform1f(U.uGrain, pal.grain);

  // One device pixel per CSS pixel: keeps the grain fine but filmic, and the GPU cost low.
  function resize() {
    var w = Math.max(1, Math.round(canvas.clientWidth));
    var h = Math.max(1, Math.round(canvas.clientHeight));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.uRes, w, h);
    }
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var start = performance.now();
  var seedTime = Math.random() * 1000; // each visit starts somewhere new
  var scroll = scrollTarget();
  var grainSeed = 0, lastGrain = 0, lastFrame = 0, raf = 0;

  function scrollTarget() { return window.scrollY / Math.max(1, window.innerHeight); }

  function draw(now) {
    resize();
    gl.uniform1f(U.uTime, seedTime + (now - start) / 1000);
    gl.uniform1f(U.uScroll, scroll);
    gl.uniform1f(U.uGrainSeed, grainSeed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - lastFrame < 33) return; // ~30 fps is plenty for slow drift
    lastFrame = now;
    scroll += (scrollTarget() - scroll) * 0.08; // eased, so scroll feels weighty
    if (now - lastGrain > 125) { grainSeed = (grainSeed + 0.618) % 1; lastGrain = now; } // ~8 grain changes/sec
    draw(now);
  }

  function still() { scroll = scrollTarget(); draw(performance.now()); }

  function run() {
    cancelAnimationFrame(raf);
    if (reduce.matches) { still(); } else { raf = requestAnimationFrame(loop); }
  }

  document.body.insertBefore(canvas, document.body.firstChild);
  run();
  requestAnimationFrame(function () { canvas.style.opacity = '1'; });

  window.addEventListener('resize', function () { if (reduce.matches) still(); });
  if (reduce.addEventListener) reduce.addEventListener('change', run);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) cancelAnimationFrame(raf); else run();
  });
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); cancelAnimationFrame(raf); canvas.remove(); });
})();
