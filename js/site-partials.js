/* Single source of truth for contact information.
   The email stays encoded until someone uses it. Detail pages get a contact
   strip injected before the footer where a [data-contact-strip] placeholder
   exists. Edit the values below and every page follows. */
window.SITE_CONTACT = {
  emailEncoded: 'ZGVsaWxhaEBkaWdpdGFsbWlsay5uZXQ=',
  linkedin: 'https://www.linkedin.com/in/delilah',
  github: 'https://github.com/delilah/'
};

(function () {
  var c = window.SITE_CONTACT;
  var urls = {
    linkedin: c.linkedin,
    github: c.github
  };

  function contactEmail() {
    return window.atob(c.emailEncoded);
  }

  function openEmail(event) {
    var trigger = event.target.closest('[data-contact="email"]');
    if (!trigger) { return; }
    event.preventDefault();
    window.location.href = 'mailto:' + contactEmail();
  }

  function prepareContact(el) {
    var key = el.getAttribute('data-contact');
    if (urls[key]) { el.setAttribute('href', urls[key]); }
  }

  document.addEventListener('click', openEmail);
  document.querySelectorAll('[data-contact]').forEach(prepareContact);

  document.querySelectorAll('[data-contact-strip]').forEach(function (host) {
    var strip = document.createElement('div');
    strip.className = 'contact-strip';
    strip.innerHTML =
      '<p class="contact-strip-lead">Want to talk about this kind of work?</p>' +
      '<div class="contact-strip-actions">' +
      '<button class="btn primary" type="button" data-contact="email">Email me</button>' +
      '<a class="btn outline" href="' + urls.linkedin + '" target="_blank" rel="noopener">LinkedIn</a>' +
      '<a class="btn outline" href="' + urls.github + '" target="_blank" rel="noopener">GitHub</a>' +
      '</div>';
    host.appendChild(strip);
  });
})();

/* Footer, also single-sourced. Pages carry an empty
   <footer class="footer" data-footer data-base="../" data-variant="full">.
   data-base is the path prefix to the root (detail pages need ../).
   data-variant="full" adds the illustration credit; use it only on pages
   that actually show Patrick's illustrations. */
window.SITE_FOOTER = {
  heart: 'img/heart.png',
  thanks: 'Thanks for visiting my page!',
  creditHtml: 'Amazing illustrations by <a href="https://www.instagram.com/patrick_macchi" target="_blank" rel="noopener">Patrick Macchi</a>'
};

(function () {
  var f = window.SITE_FOOTER;
  document.querySelectorAll('footer[data-footer]').forEach(function (el) {
    var base = el.getAttribute('data-base') || '';
    var html = '<img id="heart" src="' + base + f.heart + '" alt="Pixel heart">' +
      '<p class="thanks">' + f.thanks + '</p>';
    if (el.getAttribute('data-variant') === 'full') {
      html += '<p class="credits">' + f.creditHtml + '</p>';
    }
    html += '<p class="footer-links"><a href="' + base + 'privacy.html" data-privacy-link>Privacy</a></p>';
    el.innerHTML = html;

    /* click the heart: a quick beat, then tiny hearts drift up and fade */
    var heart = el.querySelector('#heart');
    if (!heart) { return; }
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heart.addEventListener('click', function () {
      if (reduced) { return; }
      heart.classList.remove('heart-pop');
      void heart.offsetWidth;
      heart.classList.add('heart-pop');
      var fix = heart.getBoundingClientRect();
      var cx = fix.left + fix.width / 2;
      var cy = fix.top + fix.height / 2;
      for (var i = 0; i < 6; i++) {
        var p = document.createElement('img');
        p.src = heart.getAttribute('src');
        p.alt = '';
        p.className = 'heart-particle';
        p.style.left = cx + 'px';
        p.style.top = cy + 'px';
        var angle = Math.random() * Math.PI * 2;
        var dist = 60 + Math.random() * 60;
        p.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
        p.style.setProperty('--ty', Math.sin(angle) * dist + 'px');
        p.style.setProperty('--rot', (Math.random() * 80 - 40) + 'deg');
        p.style.setProperty('--dur', (1.1 + Math.random() * 0.6) + 's');
        p.style.setProperty('--delay', (Math.random() * 0.15) + 's');
        p.style.width = (20 + Math.random() * 12) + 'px';
        document.body.appendChild(p);
        p.addEventListener('animationend', function () { this.remove(); });
      }
    });
  });
})();

(function () {
  var dialog = null;
  var copyPromise = null;
  var isOpening = false;

  function buildDialog() {
    dialog = document.createElement('dialog');
    dialog.className = 'privacy-dialog';
    dialog.setAttribute('aria-labelledby', 'privacy-dialog-title');
    dialog.innerHTML =
      '<div class="privacy-dialog-inner">' +
      '<div class="privacy-dialog-top">' +
      '<h2 id="privacy-dialog-title">Privacy</h2>' +
      '<button class="privacy-dialog-close" type="button" aria-label="Close privacy notes">' +
      '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">' +
      '<path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>' +
      '</button>' +
      '</div>' +
      '<div class="privacy-dialog-copy prose" data-privacy-dialog-copy></div>' +
      '</div>';
    document.body.appendChild(dialog);
    dialog.querySelector('.privacy-dialog-close').addEventListener('click', closeDialog);
    dialog.addEventListener('click', closeOnBackdrop);
    dialog.addEventListener('close', unlockPage);
  }

  function closeDialog() {
    if (dialog.open) { dialog.close(); }
  }

  function closeOnBackdrop(event) {
    if (event.target !== dialog) { return; }
    var box = dialog.getBoundingClientRect();
    var inside = event.clientX >= box.left && event.clientX <= box.right &&
      event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) { closeDialog(); }
  }

  function unlockPage() {
    document.body.classList.remove('privacy-dialog-lock');
  }

  function readPrivacyPage(response) {
    if (!response.ok) { throw new Error('The privacy page could not be loaded.'); }
    return response.text();
  }

  function readPrivacyCopy(html, url) {
    var parsed = new DOMParser().parseFromString(html, 'text/html');
    var copy = parsed.querySelector('[data-privacy-copy]');
    if (!copy) { throw new Error('The privacy copy is missing.'); }
    copy.querySelectorAll('a[href]').forEach(function absolutizeLink(link) {
      link.setAttribute('href', new URL(link.getAttribute('href'), url).href);
    });
    return copy.innerHTML;
  }

  function loadPrivacyCopy(url) {
    if (!copyPromise) {
      copyPromise = window.fetch(url).then(readPrivacyPage).then(function readCopy(html) {
        return readPrivacyCopy(html, url);
      });
    }
    return copyPromise;
  }

  function openPrivacyDialog(trigger) {
    if (isOpening) { return; }
    isOpening = true;
    if (!dialog) { buildDialog(); }
    var copy = dialog.querySelector('[data-privacy-dialog-copy]');
    copy.innerHTML = '<p>Loading privacy notes.</p>';
    loadPrivacyCopy(trigger.href).then(function showPrivacyCopy(html) {
      isOpening = false;
      copy.innerHTML = html;
      if (!dialog.open) {
        dialog.showModal();
        document.body.classList.add('privacy-dialog-lock');
      }
      dialog.querySelector('.privacy-dialog-close').focus();
    }).catch(function usePrivacyPage() {
      isOpening = false;
      window.location.href = trigger.href;
    });
  }

  function openFromLink(event) {
    if (!(event.target instanceof Element)) { return; }
    var trigger = event.target.closest('[data-privacy-link]');
    if (!trigger) { return; }
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) { return; }
    var testDialog = document.createElement('dialog');
    if (!window.fetch || !window.DOMParser || typeof testDialog.showModal !== 'function') { return; }
    event.preventDefault();
    openPrivacyDialog(trigger);
  }

  document.addEventListener('click', openFromLink);
})();


/* paw prints: reaching the footer in light mode, a cat appears to have
   strolled through. Prints stamp one at a time in walking rhythm, alternating
   sides like real tracks, linger, then fade. Once per page load. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

  /* a cat paw: four toe beans over a wide cushion pad, proportions traced
     from a real print reference. Toes point up in the svg. */
  var PAW = '<svg viewBox="0 0 100 90.4" width="16" height="15" aria-hidden="true">' +
    '<g fill="currentColor">' +
    '<ellipse cx="11.7" cy="37.8" rx="11.7" ry="14.4" transform="rotate(-8 11.7 37.8)"/>' +
    '<ellipse cx="35.1" cy="15.7" rx="12.2" ry="15.7"/>' +
    '<ellipse cx="65.2" cy="15.7" rx="12.5" ry="15.7"/>' +
    '<ellipse cx="88.3" cy="38.0" rx="11.7" ry="14.1" transform="rotate(8 88.3 38)"/>' +
    '<path d="M50 51 C60 51 70 53 77 59 C84 65 87 70 86 75 C85 82 78 87 68 89.5 C58 91.5 42 91.5 32 89.5 C22 87 15 82 14 75 C13 70 16 65 23 59 C30 53 40 51 50 51 Z"/>' +
    '</g></svg>';

  /* walk parameters, all in one place for tuning */
  var PAW_LIFE_SECONDS = 2;      // how long each print takes to dissolve
  var FADE_IN_SECONDS = 0.15;    // the stamp appearing
  var PAW_HOLD_SECONDS = 0.4;    // solidly visible before it starts dissolving
  var STAMP_INTERVAL_MS = 190;   // walking pace: time between steps
  var STEP_SPACING_PX = 44;      // distance between consecutive prints
  var STEP_JITTER_PX = 3;        // small randomness in step distance
  var LINE_CENTER_PX = 15;       // vertical middle of the walk line in the band
  var STEP_OFF_LINE_PX = 2.5;    // how far left/right steps alternate off the line
  var ANGLE_NOISE_DEG = 10;      // randomness in print rotation
  var WALK_START_X_PX = 30;      // where the first print lands
  var PRINT_SIZE_PX = 16;         // print width, used to walk fully off the edge
  var WANDER_BIG = { amp: 4, ampVar: 2.5, freq: 0.006, freqVar: 0.004 };   // slow large meander
  var WANDER_SMALL = { amp: 1.5, ampVar: 1.5, freq: 0.017, freqVar: 0.008 }; // finer texture
  var STROLL_DELAY_MS = 1200;    // pause after the footer appears before the walk
  var TRAIL_CLEANUP_MS = 400;    // margin after the last print fades

  function randomWave(base) {
    return {
      amp: base.amp + Math.random() * base.ampVar,
      freq: base.freq + Math.random() * base.freqVar,
      phase: Math.random() * 6.28
    };
  }

  /* path variants: the straight stroll, and the heart loop - walk in,
     climb to the heart, circle it once, come back down and walk on.
     both return dense point lists the walker then steps through. */
  var LOOP_RADIUS_PX = 42;       // how wide the circle around the heart is
  var PATH_DETAIL_PX = 2;        // dense sampling step when building paths
  var CORNER_ROUND_PX = 9;         // smoothing window: wider means rounder turns
  var WALK_BOTTOM_PX = 28;       // how high above the footer bottom the line runs
  var HEART_LOOP_CHANCE = 0.5;   // how often the cat visits the heart instead

  function wanderWaves() {
    return [randomWave(WANDER_BIG), randomWave(WANDER_SMALL)];
  }

  function wobbleY(x, waves, base) {
    return base + waves[0].amp * Math.sin(waves[0].freq * x + waves[0].phase) +
                  waves[1].amp * Math.sin(waves[1].freq * x + waves[1].phase);
  }

  /* round the corners: average each point with its neighbors, so sharp
     turns become curves while long straights and the big circle keep their shape */
  function smoothPath(pts, windowSize) {
    var half = Math.floor(windowSize / 2);
    return pts.map(function (pt, idx) {
      var sx = 0, sy = 0, n = 0;
      for (var k = -half; k <= half; k++) {
        var j = idx + k;
        if (j < 0 || j >= pts.length) { continue; }
        sx += pts[j][0];
        sy += pts[j][1];
        n++;
      }
      return [sx / n, sy / n];
    });
  }

  function straightPoints(width, height) {
    var waves = wanderWaves();
    var base = height - WALK_BOTTOM_PX;
    var pts = [];
    for (var x = WALK_START_X_PX; x <= width + PRINT_SIZE_PX; x += PATH_DETAIL_PX) {
      pts.push([x, wobbleY(x, waves, base)]);
    }
    return pts;
  }

  function heartLoopPoints(width, height, heartX, heartY) {
    var waves = wanderWaves();
    var base = height - WALK_BOTTOM_PX;
    var pts = [];
    var x, t, a;
    // straight in, up to below the heart
    for (x = WALK_START_X_PX; x <= heartX; x += PATH_DETAIL_PX) {
      pts.push([x, wobbleY(x, waves, base)]);
    }
    // climb to the bottom of the circle
    var bottomY = heartY + LOOP_RADIUS_PX;
    var startY = pts[pts.length - 1][1];
    for (t = 0; t <= 1; t += 0.05) {
      pts.push([heartX, startY + (bottomY - startY) * t]);
    }
    // one full circle around the heart, clockwise
    for (a = 0; a <= 6.2832; a += 0.05) {
      pts.push([heartX + LOOP_RADIUS_PX * Math.sin(a), heartY + LOOP_RADIUS_PX * Math.cos(a)]);
    }
    // back down the same line and on with the walk
    for (t = 0; t <= 1; t += 0.05) {
      pts.push([heartX, bottomY + (startY - bottomY) * t]);
    }
    for (x = heartX; x <= width + PRINT_SIZE_PX; x += PATH_DETAIL_PX) {
      pts.push([x, wobbleY(x, waves, base)]);
    }
    return pts;
  }

  function stroll(footer) {
    var trail = document.createElement('div');
    trail.className = 'paw-trail';
    trail.setAttribute('aria-hidden', 'true');
    footer.appendChild(trail);
    var width = footer.clientWidth;
    var height = footer.clientHeight;
    var heart = footer.querySelector('#heart');
    var pts;
    if (heart && Math.random() < HEART_LOOP_CHANCE) {
      pts = heartLoopPoints(width, height,
        heart.offsetLeft + heart.offsetWidth / 2,
        heart.offsetTop + heart.offsetHeight / 2);
    } else {
      pts = straightPoints(width, height);
    }

    pts = smoothPath(pts, CORNER_ROUND_PX / PATH_DETAIL_PX);

    // walk the path at even steps of arc length, whatever shape it takes
    var i = 0;
    function stamp() {
      var target = (i + 1) * STEP_SPACING_PX + (Math.random() - 0.5) * STEP_JITTER_PX;
      // advance along the polyline until we reach the target arc length
      var walked = 0;
      var seg = 0;
      var px = pts[0][0], py = pts[0][1];
      var angle = 90;
      while (seg < pts.length - 1) {
        var dx = pts[seg + 1][0] - pts[seg][0];
        var dy = pts[seg + 1][1] - pts[seg][1];
        var len = Math.hypot(dx, dy);
        if (walked + len >= target) {
          var ratio = (target - walked) / len;
          px = pts[seg][0] + dx * ratio;
          py = pts[seg][1] + dy * ratio;
          angle = Math.atan2(dy, dx) * 180 / Math.PI;
          break;
        }
        walked += len;
        seg++;
      }
      if (seg >= pts.length - 1) {
        setTimeout(function () { trail.remove(); }, PAW_LIFE_SECONDS * 1000 + TRAIL_CLEANUP_MS);
        return;
      }
      // alternating steps land either side of the line, perpendicular to
      // the walking direction - on the climb that means sideways, not up
      var rad = angle * Math.PI / 180;
      var off = (i % 2 === 0 ? -1 : 1) * STEP_OFF_LINE_PX;
      var p = document.createElement('span');
      p.className = 'paw-print';
      p.innerHTML = PAW;
      p.style.left = (px - Math.sin(rad) * off) + 'px';
      p.style.top = (py + Math.cos(rad) * off) + 'px';
      p.style.transform = 'rotate(' + (angle + 90 + (Math.random() - 0.5) * ANGLE_NOISE_DEG) + 'deg)';
      p.style.opacity = '0';
      p.style.transition = 'opacity ' + FADE_IN_SECONDS + 's ease';
      trail.appendChild(p);
      void p.offsetWidth;
      p.style.opacity = '1';
      setTimeout(function () {
        p.style.transition = 'opacity ' + PAW_LIFE_SECONDS + 's ease';
        p.style.opacity = '0';
        setTimeout(function () { p.remove(); }, PAW_LIFE_SECONDS * 1000);
      }, (FADE_IN_SECONDS + PAW_HOLD_SECONDS) * 1000);
      i++;
      setTimeout(stamp, STAMP_INTERVAL_MS);
    }
    stamp();
  }

  document.querySelectorAll('footer[data-footer]').forEach(function (footer) {
    var done = false;
    new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (done || !entry.isIntersecting) { return; }
        if (document.documentElement.getAttribute('data-theme') === 'dark') { return; }
        done = true;
        observer.disconnect();
        setTimeout(function () { stroll(footer); }, STROLL_DELAY_MS);
      });
    }, { threshold: 0.4 }).observe(footer);
  });
})();
