/* Muted looping clips (video[data-loop]): play while on screen, stop off screen. Off for people who ask for less motion.
   On a gallery page, starting one video with sound pauses the others. */
(function () {
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var all = [].slice.call(document.querySelectorAll('video[data-loop],.vid video'));
  all.forEach(function (v) {
    if (!v.hasAttribute('data-loop')) {
      v.addEventListener('play', function () { all.forEach(function (o) { if (o !== v && !o.hasAttribute('data-loop')) o.pause(); }); });
      return;
    }
    v.muted = true;
    if (calm || !('IntersectionObserver' in window)) return;
    var mine = false, stopped = false;                  /* a visitor's own pause is respected */
    v.addEventListener('pause', function () { if (!mine && !v.ended) stopped = true; mine = false; });
    v.addEventListener('play', function () { stopped = false; });
    new IntersectionObserver(function (e) {
      var on = e[e.length - 1].isIntersecting;
      if (on && !stopped) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!on && !v.paused) { mine = true; v.pause(); }
    }, { threshold: 0.35 }).observe(v);
  });
})();
