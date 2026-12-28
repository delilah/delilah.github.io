/* Card click pilot: the whole card navigates to its project page,
   but drag-to-select still selects text and inner links/buttons
   keep their own behaviour. Selection intent is detected by pointer
   travel between press and release, or by an active text selection. */
(function () {
  var DRAG_TOLERANCE = 6;
  var down = null;

  function cardOf(el) {
    return el && el.closest ? el.closest('article.card[data-clickable]') : null;
  }

  function destinationOf(card) {
    var link = card.querySelector('a.project-link[href]');
    return link ? link.getAttribute('href') : null;
  }

  document.addEventListener('mousedown', function (e) {
    var card = cardOf(e.target);
    down = card ? { x: e.clientX, y: e.clientY, card: card } : null;
  });

  document.addEventListener('mouseup', function (e) {
    if (!down) return;
    var start = down;
    down = null;
    if (e.target.closest('a, button')) return;
    var moved = Math.max(Math.abs(e.clientX - start.x), Math.abs(e.clientY - start.y));
    if (moved > DRAG_TOLERANCE) return;
    var selection = window.getSelection();
    if (selection && selection.toString().length > 0) return;
    var card = cardOf(e.target);
    if (!card || card !== start.card) return;
    var dest = destinationOf(card);
    if (dest) window.location.href = dest;
  });
})();
