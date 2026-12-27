/* Full Circle Studios: holiday decorations (Dan 12/7/2026: "the website is missing the holiday spirit").
   One file, loaded by every page except the Pickup Runs board (/pickup):
     - classic multicolor Christmas lights hanging under the top bar, softly twinkling
     - a light snow flurry over the whole page (fewer flakes on phones, never blocks a tap)
     - a Santa hat on the fc badge in the top bar
     - snow caps on the Holiday special price cards (they go when the cards stop being on sale)
     - a sale banner under the lights, tap = the prices; only while the sale runs (through Dec 27)
   TAKE DOWN (Dan: "when I say"): set ON = false below and deploy this one file (or remove the <script> lines).
   People who turn on Reduce Motion get the lights without twinkle and no snow.
   Test switches: ?holiday=off (nothing), ?holiday=sale (banner even after Dec 27). */
(function () {
  'use strict';
  var ON = false;                                     // Dan 12/27: Christmas theme down (true = back up)
  var SALE_ENDS = new Date(2026, 11, 26);              // Dan took the holiday specials off 12/26 (they were planned through Dec 27)
  var FLASH_ENDS = Date.parse('2026-12-18T00:00:00-05:00');   // flash sale (Dan 12/14): $99 Mini through Thu Dec 17; ?flash=over = after
  var q = location.search;
  if (!ON || /[?&]holiday=off\b/.test(q) || window.__fcHoliday) return;
  window.__fcHoliday = true;

  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.querySelector('body > nav') || document.querySelector('nav');
  var SVGNS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#ff3b3b', '#2fe36e', '#ffc93a', '#3d8bff'];   // red, green, gold, blue
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }   // same look on every load

  var css = [
    'nav .logo{position:relative}',
    'nav.open ul{z-index:3}',
    '.fc-lights{position:absolute;left:0;right:0;top:100%;height:34px;pointer-events:none;z-index:1}',
    '.fc-lights svg{display:block;width:100%;height:34px;overflow:visible}',
    '.fc-b{animation:fc-tw var(--d) ease-in-out var(--dl) infinite alternate}',
    '.fc-g{animation:fc-gl var(--d) ease-in-out var(--dl) infinite alternate}',
    '@keyframes fc-tw{from{opacity:1}to{opacity:.6}}',
    '@keyframes fc-gl{from{opacity:.95}to{opacity:.2}}',
    '.fc-hat{position:absolute;pointer-events:none;z-index:2;transform-origin:40% 80%;transform:rotate(-8deg);filter:drop-shadow(0 1px 1px rgba(0,0,0,.45))}',
    '.fc-hat svg{display:block;width:100%;height:auto}',
    '.price .badge{z-index:2}',
    '.fc-cap{position:absolute;left:-5px;right:-5px;top:-17px;height:32px;pointer-events:none;z-index:1}',
    '.fc-cap svg{display:block;width:100%;height:32px;overflow:visible;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}',
    '#fc-snow{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:15}',
    '.fc-sale{position:relative;z-index:5;height:70px}',
    '.fc-sale a{position:absolute;left:50%;top:102px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;white-space:nowrap;' +
      'max-width:calc(100vw - 24px);padding:8px 16px;border-radius:999px;background:linear-gradient(90deg,#a50f27,#d32a40 55%,#a50f27);' +
      'color:#fff;font:600 13px/1.2 Inter,system-ui,sans-serif;letter-spacing:.01em;box-shadow:0 8px 22px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.18)}',
    '.fc-sale a:hover{filter:brightness(1.08)}',
    '.fc-sale a b{font-weight:800}',
    '.fc-sale a .fc-flake{opacity:.9}',
    '@media (min-width:761px){.fc-sale a{font-size:14px;padding:9px 20px}}',
    '@media (max-width:359px){.fc-sale a{font-size:12px;padding:7px 12px;gap:6px}.fc-sale a .fc-flake{display:none}}',   // 320 px phones: the text ran out of the pill
    '@media (prefers-reduced-motion:reduce){.fc-b,.fc-g{animation:none}}',
    // menu links land below the lights too (index.html: section scroll-margin uses --jump), and the logo (#top) goes to
    // the very top of the page, above the sale banner (it used to stop at the hero = the banner half under the menu)
    ':root{--jump:126px}',
    '#top{scroll-margin-top:100vh}',
    '.fc-sale a{transition:opacity .12s linear}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'fc-holiday-css'; st.textContent = css; document.head.appendChild(st);

  function el(name, attrs, parent) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // ---------- lights under the top bar ----------
  var lights;
  function drawLights() {
    if (!nav) return;
    if (!lights) { lights = document.createElement('div'); lights.className = 'fc-lights'; lights.setAttribute('aria-hidden', 'true'); nav.appendChild(lights); }
    var W = nav.clientWidth || innerWidth, phone = W < 560;
    var n = Math.max(5, Math.round(W / (phone ? 34 : 44))), sw = W / n, sag = phone ? 7 : 8;
    seed = 11;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' 34', preserveAspectRatio: 'none' });
    var defs = el('defs', {}, svg);
    COLORS.forEach(function (c, i) {
      var g = el('radialGradient', { id: 'fc-glow' + i }, defs);
      el('stop', { offset: '0', 'stop-color': c, 'stop-opacity': '.75' }, g);
      el('stop', { offset: '1', 'stop-color': c, 'stop-opacity': '0' }, g);
    });
    var d = 'M0 1';
    for (var i = 0; i < n; i++) d += ' Q' + (i * sw + sw / 2).toFixed(1) + ' ' + (1 + sag * 2) + ' ' + ((i + 1) * sw).toFixed(1) + ' 1';
    el('path', { d: d, fill: 'none', stroke: '#1f2a24', 'stroke-width': '1.6' }, svg);
    el('path', { d: d, fill: 'none', stroke: 'rgba(255,255,255,.14)', 'stroke-width': '.6' }, svg);
    for (i = 0; i < n; i++) {
      var x = i * sw + sw / 2, y = 1 + sag, ci = i % 4, tilt = (i % 2 ? 9 : -9) + (rnd() - .5) * 6;
      var g = el('g', { transform: 'rotate(' + tilt.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y + ')' }, svg);
      var dur = (1.5 + rnd() * 1.8).toFixed(2) + 's', delay = (-rnd() * 3).toFixed(2) + 's';
      var rx = phone ? 4.1 : 4.5, ry = phone ? 6.6 : 7.2, cy = y + 3 + ry;
      var glow = el('circle', { cx: x, cy: cy, r: phone ? 12 : 13, fill: 'url(#fc-glow' + ci + ')', 'class': 'fc-g' }, g);
      var bulb = el('ellipse', { cx: x, cy: cy, rx: rx, ry: ry, fill: COLORS[ci], 'class': 'fc-b' }, g);
      el('ellipse', { cx: x - rx * 0.35, cy: cy - ry * 0.3, rx: rx * 0.28, ry: ry * 0.33, fill: 'rgba(255,255,255,.6)' }, g);
      el('rect', { x: x - 2.7, y: y - 1, width: 5.4, height: 5, rx: 1.2, fill: '#3b4250' }, g);
      [glow, bulb].forEach(function (e) { e.style.setProperty('--d', dur); e.style.setProperty('--dl', delay); });
    }
    lights.innerHTML = '';
    lights.appendChild(svg);
  }

  // ---------- Santa hat on the fc badge ----------
  var hat;
  function placeHat() {
    var logo = nav && nav.querySelector('.logo'), ring = logo && logo.querySelector('img.ring');
    if (!ring) return;
    if (!hat) {
      hat = document.createElement('span'); hat.className = 'fc-hat'; hat.setAttribute('aria-hidden', 'true');
      hat.innerHTML = '<svg viewBox="0 0 48 40"><path d="M6 30C8 17 17 6 31 5c7-.5 11 3.5 12 9.5-4-3-9-3.5-12-1 1.5 5 2.5 10.5 3 16.5z" fill="#d6222e"/>' +
        '<path d="M31 5c7-.5 11 3.5 12 9.5-4-3-9-3.5-12-1z" fill="#a8121e"/>' +
        '<rect x="2" y="27" width="35" height="10" rx="5" fill="#f6f8ff"/><circle cx="43.5" cy="16" r="5" fill="#f6f8ff"/></svg>';
      logo.insertBefore(hat, logo.firstChild);
    }
    var w = ring.offsetWidth || 28;
    // centered on the badge (Dan 12/7: it sat too far left): the fur band's middle (x 19.5 of the 48-wide drawing)
    // lines up with the badge's middle; the band covers the top ~22% of the badge
    var hw = Math.round(w * 0.98);
    hat.style.width = hw + 'px';
    hat.style.left = Math.round(ring.offsetLeft + w / 2 - hw * 19.5 / 48) + 'px';
    hat.style.top = Math.round(ring.offsetTop - w * 0.54) + 'px';
  }

  // ---------- snow caps on the Holiday special cards ----------
  function capPath(W) {                                 // the card's top edge = y 17 in a 32 px tall box
    seed = 29 + Math.round(W);
    var d = 'M2 21C1 14 5 10 11 10', x = 11;            // a real pile: up to ~15 px above the edge, over the corners
    while (x < W - 18) {
      var nx = Math.min(W - 11, x + 18 + rnd() * 16), top = 1 + rnd() * 5;
      d += 'Q' + ((x + nx) / 2).toFixed(1) + ' ' + top.toFixed(1) + ' ' + nx.toFixed(1) + ' ' + (8 + rnd() * 3).toFixed(1);
      x = nx;
    }
    d += 'C' + (W - 5) + ' 10 ' + (W - 1) + ' 14 ' + (W - 2) + ' 21';
    x = W - 5;                                          // underside: just over the edge, with a few drips
    while (x > 7) {
      var px = Math.max(5, x - 16 - rnd() * 18), drip = rnd() < .5, low = drip ? 24 + rnd() * 5 : 20 + rnd() * 1.5;
      d += 'Q' + ((x + px) / 2).toFixed(1) + ' ' + low.toFixed(1) + ' ' + px.toFixed(1) + ' 20';
      x = px;
    }
    return d + 'Z';
  }
  function drawCaps() {
    var cards = document.querySelectorAll('.price.on-sale');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], cap = c.querySelector('.fc-cap');
      if (!cap) { cap = document.createElement('span'); cap.className = 'fc-cap'; cap.setAttribute('aria-hidden', 'true'); c.insertBefore(cap, c.firstChild); }
      var W = c.offsetWidth + 10;
      cap.innerHTML = '<svg viewBox="0 0 ' + W + ' 32" preserveAspectRatio="none"><defs><linearGradient id="fc-snowfill' + i + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe6fb"/></linearGradient></defs>' +
        '<path d="' + capPath(W) + '" fill="url(#fc-snowfill' + i + ')"/></svg>';
    }
  }

  // ---------- sale banner under the lights ----------
  function banner() {
    var saleOn = Date.now() < SALE_ENDS.getTime() || /[?&]holiday=sale\b/.test(q);
    if (document.querySelector('.price') && !document.querySelector('.price.on-sale')) saleOn = false;   // the sale was switched off early
    if (!saleOn || !nav) return;
    var wrap = document.createElement('div'); wrap.className = 'fc-sale';
    var flash = Date.now() < FLASH_ENDS && !/[?&]flash=over\b/.test(q);
    wrap.innerHTML = flash
      ? '<a href="/#mini"><span class="fc-flake" aria-hidden="true">&#9889;</span><span><b>Flash sale</b>: $99 mini sessions, ends Dec 17</span><span aria-hidden="true">&rarr;</span></a>'
      : '<a href="/#pricing"><span class="fc-flake" aria-hidden="true">&#10052;</span>' +
        '<span><b>Holiday sale</b>: up to $100 off, ends Dec 27</span><span aria-hidden="true">&rarr;</span></a>';
    nav.parentNode.insertBefore(wrap, nav.nextSibling);
    // the banner scrolls with the page: fade it out as it slides up under the top bar instead of showing through the
    // menu links (Dan 12/7 screenshot), and make it untappable once faded
    var a = wrap.firstChild, ticking = false;
    function fade() {
      ticking = false;
      // full at rest (banner top 102 px), gone by the time it reaches the bulbs (bar bottom + 18 = 86 px)
      var top = a.getBoundingClientRect().top, bar = nav.getBoundingClientRect().bottom + 18;
      var o = Math.max(0, Math.min(1, (top - bar) / 14));
      a.style.opacity = o; a.style.pointerEvents = o < 0.5 ? 'none' : '';
      a.setAttribute('tabindex', o < 0.5 ? '-1' : '0');
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(fade); } }, { passive: true });
    addEventListener('resize', fade);
    fade();
  }

  // ---------- snow ----------
  function snow() {
    if (still) return;
    var c = document.createElement('canvas'); c.id = 'fc-snow'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), flakes = [], W = 0, H = 0;
    function mk(anywhere) {
      var r = 0.8 + Math.pow(Math.random(), 2) * 2.1;
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6, r: r, vy: 16 + r * 12 + Math.random() * 8,
        a: 0.35 + Math.random() * 0.45, ph: Math.random() * 6.283, sw: 6 + Math.random() * 14, f: 0.15 + Math.random() * 0.35 };
    }
    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#ffffff';
      var n = Math.max(24, Math.min(80, Math.round(W * H / 9500)));
      while (flakes.length < n) flakes.push(mk(true));
      flakes.length = n;
    }
    size();
    addEventListener('resize', size);
    var last = performance.now();
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var p = flakes[i];
        p.y += p.vy * dt; p.ph += p.f * dt * 6.283;
        if (p.y > H + 6) { flakes[i] = p = mk(false); }
        ctx.globalAlpha = p.a;
        ctx.beginPath(); ctx.arc(p.x + Math.sin(p.ph) * p.sw, p.y, p.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function layout() { drawLights(); placeHat(); drawCaps(); }
  banner();
  layout();
  snow();
  var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(layout, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);   // the badge moves a little when the font lands
  var ring = nav && nav.querySelector('img.ring'); if (ring && !ring.complete) ring.addEventListener('load', placeHat);
})();
