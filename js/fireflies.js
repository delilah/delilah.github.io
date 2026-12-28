/* Fireflies: a few warm lights drifting slowly through dark mode.
   They exist only while the dark theme is active, wander on their own
   rhythms, and never appear for reduced-motion users. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

  var COUNT = 6;
  var live = [];

  function spawn() {
    for (var i = 0; i < COUNT; i++) {
      var f = document.createElement('div');
      f.className = 'firefly';
      f.setAttribute('aria-hidden', 'true');
      var x = 6 + Math.random() * 88;
      var y = 8 + Math.random() * 80;
      f.style.left = x + 'vw';
      f.style.top = y + 'vh';
      // each firefly gets its own drift distance, direction and tempo
      f.style.setProperty('--dx1', (Math.random() * 14 + 5) * (Math.random() < 0.5 ? -1 : 1) + 'vw');
      f.style.setProperty('--dy1', (Math.random() * 10 + 4) * (Math.random() < 0.5 ? -1 : 1) + 'vh');
      f.style.setProperty('--drift-t', (Math.random() * 14 + 18) + 's');
      f.style.setProperty('--blink-t', (Math.random() * 3 + 2.4) + 's');
      f.style.setProperty('--blink-d', (Math.random() * -4) + 's');
      var dot = document.createElement('div');
      dot.className = 'firefly-dot';
      f.appendChild(dot);
      document.body.appendChild(f);
      live.push(f);
    }
  }

  function clear() {
    live.forEach(function (f) { f.remove(); });
    live = [];
  }

  function sync() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (dark && live.length === 0) { spawn(); }
    if (!dark && live.length > 0) { clear(); }
  }

  new MutationObserver(sync).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sync);
  } else {
    sync();
  }
})();
