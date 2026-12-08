// App announcement on the home page. Phones, reduced motion and no JS: the still picture only.
// Screens 900px and wider: once the banner scrolls into view, the still is swapped for the /app/ page's muted
// looping clip (~300 KB, loaded only then), with a pause/play button. It pauses while off screen.
(function () {
  var box = document.querySelector('[data-ab-media]');
  var btn = document.querySelector('[data-ab-toggle]');
  if (!box || !btn || !window.matchMedia || !('IntersectionObserver' in window)) return;
  if (!window.matchMedia('(min-width: 900px)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var img = box.querySelector('img');
  var v = null, userPaused = false, dead = false;  // dead: the clip failed to load, the still stays
  function show(paused) {
    btn.classList.toggle('paused', paused);
    btn.setAttribute('aria-label', paused ? btn.getAttribute('data-play') : btn.getAttribute('data-pause'));
  }
  function play() {
    var p = v.play();
    if (p && p.catch) p.catch(function () { show(true); });
  }
  function start() {
    v = document.createElement('video');
    v.className = 'ab-phone';
    v.muted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.preload = 'auto';
    v.width = 600; v.height = 1256;
    v.poster = box.getAttribute('data-poster');
    v.setAttribute('role', 'img');
    v.setAttribute('aria-label', img.alt);
    v.src = box.getAttribute('data-src');
    v.addEventListener('error', function () { dead = true; if (v.parentNode) { v.parentNode.replaceChild(img, v); btn.hidden = true; } });
    v.addEventListener('pause', function () { show(true); });
    v.addEventListener('play', function () { show(false); });
    box.replaceChild(v, img);
    btn.hidden = false;
    btn.addEventListener('click', function () {
      if (v.paused) { userPaused = false; play(); } else { userPaused = true; v.pause(); }
    });
  }
  new IntersectionObserver(function (es) {
    var seen = es[es.length - 1].isIntersecting;
    if (seen && !v) start();
    if (!v || dead) return;
    if (seen && !userPaused) play(); else if (!seen && !v.paused) v.pause();
  }, { threshold: 0.25 }).observe(box);
})();
