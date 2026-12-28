/* Motion control: animated images stay static by default and animate on
   hover/tap, never for reduced-motion users. Cards and gallery images opt in
   with data-anim pointing at the animated version of their static src. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function swap(img, to) {
    if (!img.dataset.staticSrc) { img.dataset.staticSrc = img.getAttribute('src'); }
    img.setAttribute('src', to);
  }

  document.querySelectorAll('img[data-anim]').forEach(function (img) {
    if (reduced) { return; }
    var animSrc = img.dataset.anim;
    var host = img.closest('.card') || img.closest('a') || img;
    host.addEventListener('mouseenter', function () { swap(img, animSrc); });
    host.addEventListener('mouseleave', function () { swap(img, img.dataset.staticSrc); });
    host.addEventListener('touchstart', function () { swap(img, animSrc); }, { passive: true });
  });
})();
