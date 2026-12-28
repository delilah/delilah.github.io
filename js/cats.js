/* The cats: pixel-art portraits of Delilah's two cats, drawn with the exact
   rect language of the game they came from. Black cat eats from its bowl,
   the tabby plays with a ball. Light mode only, bottom of the viewport.
   Never for reduced-motion users: they get a static sitting pose. */
(function () {
  var FUR = '#0d0c10';
  var FUR_EDGE = '#24212b';
  var EYE = '#c9d65a';
  var SCAR = '#3a3440';
  var TABBY_ORANGE = '#d9893b';
  var TABBY_STRIPE = '#a95f22';
  var TABBY_WHITE = '#e8e2d6';
  var TABBY_PINK = '#d98b8b';
  var TABBY_EYE = '#2e3a22';
  var BALL = '#e5484d';
  var BOWL = '#7a4f2b';
  var BOWL_EDGE = '#5c3a1e';
  var FOOD = '#c9a25a';
  var HEART = '#e5484d';
  var MOUTH = '#d98b8b';

  var SCALE = 4.5;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* tiny pixi-style pen: rect() collects, fill() flushes the batch in one color */
  function pen(svg, unit) {
    var batch = [];
    return {
      rect: function (x, y, w, h) {
        batch.push([x, y, w, h]);
        return this;
      },
      fill: function (color) {
        batch.forEach(function (r) {
          var el = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          el.setAttribute('x', r[0] * unit);
          el.setAttribute('y', r[1] * unit);
          el.setAttribute('width', r[2] * unit);
          el.setAttribute('height', r[3] * unit);
          el.setAttribute('fill', color);
          svg.appendChild(el);
        });
        batch = [];
        return this;
      }
    };
  }

  function makeStage(widthUnits, heightUnits) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 ' + widthUnits * SCALE + ' ' + heightUnits * SCALE);
    svg.setAttribute('width', widthUnits * SCALE);
    svg.setAttribute('height', heightUnits * SCALE);
    svg.style.shapeRendering = 'crispEdges';
    return svg;
  }

  /* black cat, front view, eating from a bowl at its feet.
     head is drawn separately so it can dip into the bowl. */
  function drawBlackCat(svg, x, y, time, headDown, munch, blink, flick, petT) {
    var g = pen(svg, SCALE);
    // haunches and chest
    g.rect(x - 4, y - 6, 9, 6).rect(x - 3, y - 9, 7, 3).fill(FUR);
    g.rect(x - 4, y - 6, 1, 6).fill(FUR_EDGE);
    // tail curled round the paws, tip up now and then
    g.rect(x + 5, y - 2, 3, 2).rect(x + 7, y - (flick ? 6 : 4), 1, flick ? 4 : 2).fill(FUR);
    // head: dipped toward the bowl or up; a small munch bob while down
    var dy = headDown ? 4 + munch : 0;
    g.rect(x - 3, y - 14 + dy, 7, 5).rect(x - 3, y - 15 + dy, 2, 1).rect(x + 2, y - 15 + dy, 2, 1)
     .rect(x - 3, y - 16 + dy, 1, 1).rect(x + 3, y - 16 + dy, 1, 1).fill(FUR);
    g.rect(x - 3, y - 14 + dy, 1, 5).fill(FUR_EDGE);
    if (!headDown) {
      if (!blink) { g.rect(x - 2, y - 12, 2, 1).fill(EYE); }
      g.rect(x + 1, y - 12, 2, 1).fill(SCAR);
    }
    if (petT >= 0) {
      g.rect(x - 1, y - 10, 2, 1).fill(MOUTH);
      // a tiny heart beside the head, rising and fading out
      if (petT > 0.2 && petT < 2.2) {
        var rise = Math.min(2, (petT - 0.2) * 1.6);
        var fade = petT < 1.2 ? 1 : Math.max(0, 1 - (petT - 1.2));
        drawHeart(svg, x - 7, Math.round(y - 14 - rise), fade);
      }
    }
    // the bowl in front of the paws, drawn last so it covers the dipped chin
    g.rect(x - 3, y - 2, 8, 1).fill(BOWL_EDGE);
    g.rect(x - 2, y - 1, 6, 1).rect(x - 1, y, 4, 0).fill(BOWL);
    if (!headDown) { g.rect(x - 1, y - 2, 3, 1).fill(FOOD); }
  }

  /* a 3x3 pixel heart; opacity carries the fade */
  function drawHeart(svg, x, y, opacity) {
    [[0, 0, 1, 1], [2, 0, 1, 1], [0, 1, 3, 1], [1, 2, 1, 1]].forEach(function (r) {
      var el = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      el.setAttribute('x', (x + r[0]) * SCALE);
      el.setAttribute('y', (y + r[1]) * SCALE);
      el.setAttribute('width', r[2] * SCALE);
      el.setAttribute('height', r[3] * SCALE);
      el.setAttribute('fill', HEART);
      el.setAttribute('fill-opacity', opacity);
      svg.appendChild(el);
    });
  }

  /* tabby, side view facing left, playing with a ball.
     pawReach extends the front paw, ballX is the ball offset in units. */
  function drawTabby(svg, x, y, time, pawReach, ballX, lookDir) {
    var g = pen(svg, SCALE);
    // haunch, back and tail
    g.rect(x - 1, y - 6, 6, 6).rect(x - 2, y - 1, 11, 1).rect(x + 8, y - 2, 1, 1).fill(TABBY_ORANGE);
    g.rect(x + 1, y - 6, 1, 3).rect(x + 3, y - 5, 1, 3).rect(x + 4, y - 1, 1, 1).fill(TABBY_STRIPE);
    // chest and front leg; the other leg reaches for the ball when batting
    g.rect(x - 3, y - 8, 3, 8).fill(TABBY_WHITE);
    if (pawReach) {
      g.rect(x - 6, y - 2, 3, 1).rect(x - 6, y - 1, 3, 1).fill(TABBY_WHITE);
    }
    // head up, watching the ball or looking back over its shoulder
    var lookingLeft = lookDir !== 'right';
    var headX = lookingLeft ? x - 5 : x - 3;
    g.rect(headX, y - 12, 5, 4).rect(headX, y - 13, 1, 1).rect(headX + 4, y - 13, 1, 1).fill(TABBY_ORANGE);
    g.rect(headX + 2, y - 12, 1, 1).fill(TABBY_STRIPE);
    var muzzleX = lookingLeft ? headX : headX + 3;
    g.rect(muzzleX, y - 10, 2, 2).fill(TABBY_WHITE);
    g.rect(lookingLeft ? headX : headX + 4, y - 10, 1, 1).fill(TABBY_PINK);
    g.rect(lookingLeft ? headX + 1 : headX + 3, y - 11, 1, 1).fill(TABBY_EYE);
    // the ball, a 2x2 with a lighter pixel, wherever the last bat sent it
    g.rect(x - 10 + ballX, y - 2, 2, 2).fill(BALL);
  }

  /* behavior loops */
  var petStart = -1;
  var PET_SECONDS = 3.0;

  function blackCatFrame(time) {
    if (petStart >= 0 && time - petStart >= PET_SECONDS) { petStart = -1; }
    var petting = petStart >= 0;
    var cycle = time % 5.2;
    var headDown = cycle < 3.6 && !petting;
    return {
      headDown: headDown,
      munch: headDown && Math.floor(time * 3) % 2 === 0 ? 1 : 0,
      blink: !petting && !headDown && time % 3.7 < 0.15,
      flick: time % 2.3 < 0.4,
      petT: petting ? time - petStart : -1
    };
  }

  var distractStart = -1;
  var frozenBallX = 0;
  var DISTRACT_SECONDS = 4.6;

  function ballCycle(time) {
    // watch, bat, ball rolls away, ball comes back, watch again
    var cycle = time % 6.4;
    var pawReach = cycle >= 1.8 && cycle < 2.2;
    var ballX = 0;
    if (cycle >= 2.2 && cycle < 3.2) {
      ballX = Math.min(4, Math.floor((cycle - 2.2) * 5) + 1);
    } else if (cycle >= 3.2 && cycle < 4.6) {
      ballX = 4 - Math.min(4, Math.floor((cycle - 3.2) * 3.5));
    }
    return { pawReach: pawReach, ballX: ballX };
  }

  function tabbyFrame(time) {
    if (distractStart >= 0 && time - distractStart < DISTRACT_SECONDS) {
      // disturbed: stops playing, looks one way, then the other, then back
      var t = time - distractStart;
      var lookDir = t < 1.4 ? 'left' : t < 3.0 ? 'right' : 'left';
      return { pawReach: false, ballX: frozenBallX, lookDir: lookDir };
    }
    if (distractStart >= 0) { distractStart = -1; }
    var play = ballCycle(time);
    play.lookDir = 'left';
    return play;
  }

  var host = null;
  var blackSvg = null;
  var tabbySvg = null;
  var timer = null;
  var start = 0;

  function render(time) {
    [blackSvg, tabbySvg].forEach(function (svg) {
      while (svg.firstChild) { svg.removeChild(svg.firstChild); }
    });
    var b = blackCatFrame(time);
    drawBlackCat(blackSvg, 8, 16, time, b.headDown, b.munch, b.blink, b.flick, b.petT);
    var t = tabbyFrame(time);
    drawTabby(tabbySvg, 12, 13, time, t.pawReach, t.ballX, t.lookDir);
  }

  function build() {
    var panel = document.querySelector('.contact-panel');
    if (!panel) { return; }
    host = document.createElement('div');
    host.className = 'site-cats';
    host.setAttribute('aria-hidden', 'true');
    blackSvg = makeStage(17, 16);
    blackSvg.setAttribute('class', 'cat-black');
    tabbySvg = makeStage(22, 13);
    tabbySvg.setAttribute('class', 'cat-tabby');
    host.appendChild(blackSvg);
    host.appendChild(tabbySvg);
    panel.appendChild(host);
    start = performance.now();
    if (reduced) {
      render(1.0);
      return;
    }
    timer = setInterval(function () {
      render((performance.now() - start) / 1000);
    }, 120);
  }

  function teardown() {
    if (timer) { clearInterval(timer); timer = null; }
    if (host) { host.remove(); host = null; }
    blackSvg = null;
    tabbySvg = null;
    document.body.style.cursor = '';
  }

  function sync() {
    var light = document.documentElement.getAttribute('data-theme') !== 'dark';
    if (light && !host) { build(); }
    if (!light && host) { teardown(); }
  }

  new MutationObserver(sync).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  function insideBox(svg, x, y, pad) {
    var box = svg.getBoundingClientRect();
    return x >= box.left - pad && x <= box.right + pad &&
           y >= box.top - pad && y <= box.bottom + pad;
  }

  document.addEventListener('click', function (event) {
    if (!tabbySvg || !blackSvg) { return; }
    var now = (performance.now() - start) / 1000;
    if (insideBox(tabbySvg, event.clientX, event.clientY, 2)) {
      if (distractStart < 0) {
        frozenBallX = ballCycle(now).ballX;
      }
      distractStart = now;
      return;
    }
    if (insideBox(blackSvg, event.clientX, event.clientY, 2)) {
      petStart = now;
    }
  });

  document.addEventListener('mousemove', function (event) {
    if (!tabbySvg || !blackSvg) { return; }
    var over = insideBox(tabbySvg, event.clientX, event.clientY, 0) ||
               insideBox(blackSvg, event.clientX, event.clientY, 0);
    document.body.style.cursor = over ? 'pointer' : '';
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sync);
  } else {
    sync();
  }
})();
