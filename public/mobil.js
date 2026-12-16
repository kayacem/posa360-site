/* Mobil sayfa: telefon sahnesine fareyle hafif derinlik (parallax). Dokunmatik ekranlarda ve
   "hareketi azalt" açıkken hiçbir şey yapmaz. */
(function () {
  var stage = document.querySelector('.mx-stage');
  var hero = document.querySelector('.mx-hero-in');
  if (!stage || !hero || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  var raf = 0, px = 0, py = 0;
  function apply() {
    raf = 0;
    stage.style.setProperty('--px', px.toFixed(3));
    stage.style.setProperty('--py', py.toFixed(3));
  }
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    if (!raf) raf = requestAnimationFrame(apply);
  });
  hero.addEventListener('pointerleave', function () {
    px = 0; py = 0;
    if (!raf) raf = requestAnimationFrame(apply);
  });
})();
