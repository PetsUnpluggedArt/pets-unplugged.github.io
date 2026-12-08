// "App coming soon" page: the Home screen preview loops (muted) unless the visitor prefers reduced motion.
// Without JS, or with reduced motion, the still poster shows. The button pauses and plays it.
(function () {
  var v = document.querySelector('[data-app-video]');
  var b = document.querySelector('[data-app-toggle]');
  if (!v || !b) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(paused) {
    b.classList.toggle('paused', paused);
    b.setAttribute('aria-label', paused ? b.getAttribute('data-play') : b.getAttribute('data-pause'));
  }
  b.hidden = false;
  show(true);
  b.addEventListener('click', function () {
    if (v.paused) { v.play(); show(false); } else { v.pause(); show(true); }
  });
  v.addEventListener('pause', function () { show(true); });
  v.addEventListener('play', function () { show(false); });
  if (!reduce) {
    var p = v.play();
    if (p && p.catch) p.catch(function () { show(true); });
  }
})();
