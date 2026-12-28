/* Lightbox: progressive enhancement for .gallery-grid images.
   Click a thumbnail to open an overlay with the full image, caption,
   and prev/next navigation within the page's gallery. */
(function () {
  var grid = document.querySelector('.gallery-grid');
  if (!grid) return;

  var links = Array.prototype.slice.call(grid.querySelectorAll('a'));
  if (!links.length) return;

  var items = links.map(function (a) {
    var img = a.querySelector('img');
    return {
      href: a.getAttribute('href'),
      caption: img ? img.getAttribute('alt') || '' : ''
    };
  });

  var overlay = null;
  var current = 0;
  var lastTrigger = null;

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Image viewer');
    overlay.innerHTML =
      '<button class="lightbox-close" aria-label="Close">&times;</button>' +
      '<button class="lightbox-prev" aria-label="Previous image"><span class="lightbox-tri tri-left"></span></button>' +
      '<figure class="lightbox-figure">' +
        '<img class="lightbox-img" alt="">' +
        '<figcaption class="lightbox-caption"></figcaption>' +
        '<span class="lightbox-counter"></span>' +
      '</figure>' +
      '<button class="lightbox-next" aria-label="Next image"><span class="lightbox-tri tri-right"></span></button>';
    document.body.appendChild(overlay);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    overlay.querySelector('.lightbox-close').addEventListener('click', close);
    overlay.querySelector('.lightbox-prev').addEventListener('click', function () { step(-1); });
    overlay.querySelector('.lightbox-next').addEventListener('click', function () { step(1); });
  }

  function show(i) {
    current = (i + items.length) % items.length;
    var img = overlay.querySelector('.lightbox-img');
    img.src = items[current].href;
    img.alt = items[current].caption;
    overlay.querySelector('.lightbox-caption').textContent = items[current].caption;
    overlay.querySelector('.lightbox-counter').textContent = (current + 1) + ' / ' + items.length;
    overlay.querySelector('.lightbox-prev').style.display = items.length > 1 ? '' : 'none';
    overlay.querySelector('.lightbox-next').style.display = items.length > 1 ? '' : 'none';
  }

  function open(i, trigger) {
    if (!overlay) build();
    lastTrigger = trigger || null;
    show(i);
    overlay.classList.add('open');
    document.body.classList.add('lightbox-lock');
    overlay.querySelector('.lightbox-close').focus();
  }

  function close() {
    overlay.classList.remove('open');
    document.body.classList.remove('lightbox-lock');
    if (lastTrigger) lastTrigger.focus();
  }

  function step(dir) {
    show(current + dir);
  }

  document.addEventListener('keydown', function (e) {
    if (!overlay || !overlay.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      open(i, a);
    });
  });
})();
