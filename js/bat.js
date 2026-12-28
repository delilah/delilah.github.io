/* Dark-mode bat: switching to the dark theme sends a small bat flying
   once across the page. Motion is continuous math, not keyframes: layered
   sine waves give an irregular wander with perfectly smooth velocity, so
   it never bursts or snaps. Never flies for reduced-motion users. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

  var BAT_SVG = '<svg class="bat-svg" viewBox="0 0 64 40" width="73" height="46" aria-hidden="true">' +
    '<g fill="#463e63">' +
    '<g class="bat-wing-l"><path d="M29 15 C24 8 15 4 5 7 C8 9.5 9.5 11.5 9 14.5 C12 15 14.5 17 15 20.5 C18.5 20 22 21.5 24.5 25.5 C25.5 21.5 27 18.5 29 17.5 Z"/></g>' +
    '<g class="bat-wing-r"><path d="M35 15 C40 8 49 4 59 7 C56 9.5 54.5 11.5 55 14.5 C52 15 49.5 17 49 20.5 C45.5 20 42 21.5 39.5 25.5 C38.5 21.5 37 18.5 35 17.5 Z"/></g>' +
    '<ellipse cx="32" cy="18" rx="3.6" ry="6.2"/>' +
    '<path d="M28.6 13.5 L29.6 6.5 L32 10.5 Z"/>' +
    '<path d="M35.4 13.5 L34.4 6.5 L32 10.5 Z"/>' +
    '</g>' +
    '<circle cx="30.4" cy="15.5" r="1" fill="#e5484d"/>' +
    '<circle cx="33.6" cy="15.5" r="1" fill="#e5484d"/>' +
    '</svg>';

  var DURATION = 2.8;

  function fly() {
    if (document.documentElement.getAttribute('data-theme') !== 'dark') { return; }
    var bat = document.createElement('div');
    bat.className = 'bat-flight';
    bat.setAttribute('aria-hidden', 'true');
    bat.innerHTML = BAT_SVG;
    document.body.appendChild(bat);

    // a random crossing: start and end heights anywhere in the upper two-thirds,
    // so some flights descend, some climb, most meander sideways
    var y0 = 18 + Math.random() * 44;
    var y1 = 18 + Math.random() * 44;
    // three incommensurate waves: the sum never repeats exactly, and since
    // sines are smooth the velocity is smooth everywhere - irregular but never jerky
    var waves = [
      { amp: 4.5, freq: 4.4, phase: Math.random() * 6.28 },
      { amp: 2.3, freq: 7.9, phase: Math.random() * 6.28 },
      { amp: 1.1, freq: 12.7, phase: Math.random() * 6.28 }
    ];
    var born = performance.now();

    function frame(now) {
      if (!bat.isConnected) { return; }
      var t = (now - born) / 1000;
      var progress = t / DURATION;
      if (progress >= 1) { bat.remove(); return; }
      // horizontal: strictly constant speed, no acceleration anywhere
      var x = -10 + 122 * progress;
      // vertical: a gentle overall trend plus the wander, faded in over the
      // first stretch so the bat enters calm
      var envelope = Math.min(1, progress / 0.15);
      var wander = 0;
      var verticalSpeed = 0;
      waves.forEach(function (w) {
        wander += w.amp * Math.sin(w.freq * t + w.phase);
        verticalSpeed += w.amp * w.freq * Math.cos(w.freq * t + w.phase);
      });
      var y = y0 + (y1 - y0) * progress + wander * envelope;
      // banking follows the vertical velocity, so every turn is as smooth as the path
      var tilt = verticalSpeed * envelope * 0.55 + (y1 - y0) / DURATION * 0.55;
      tilt = Math.max(-11, Math.min(11, tilt));
      var fade = Math.min(1, t / 0.25) * Math.min(1, (DURATION - t) / 0.3 + 0.4);
      bat.style.transform = 'translate(' + x + 'vw, ' + y + 'vh) rotate(' + tilt + 'deg)';
      bat.style.opacity = Math.min(1, fade);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function vanish() {
    document.querySelectorAll('.bat-flight').forEach(function (bat) {
      bat.style.transition = 'opacity 0.3s ease';
      bat.style.opacity = '0';
      setTimeout(function () { bat.remove(); }, 320);
    });
  }

  new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      if (m.attributeName !== 'data-theme') { return; }
      if (document.documentElement.getAttribute('data-theme') === 'dark') { fly(); }
      else { vanish(); }
    });
  }).observe(document.documentElement, { attributes: true });
})();
