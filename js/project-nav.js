/* Project order lives here only. Rearrange these arrays and every
   detail page's previous/next links follow automatically. */
window.PROJECT_ORDER = {
  work: [
    { file: 'lego.html', title: 'LEGO® SMART Play™ System' },
    { file: 'tetris.html', title: 'Tetris® Twist' },
    { file: 'ellinikon.html', title: 'Ellinikon Experience Centre' },
    { file: 'aws.html', title: 'Cable Detective - AWS re:Invent' },
    { file: 'tictac.html', title: 'Tic Tac Chew & Play' },
    { file: 'shiseido.html', title: 'Shiseido: The Living Red Art Show' },
    { file: 'annefrank.html', title: 'Anne Frank House: The Bookcase for Tolerance' },
    { file: 'meta.html', title: 'Meta: AR Group Effects' },
    { file: 'eden.html', title: 'Netflix: Eden Unearthed' },
    { file: 'littlebrush.html', title: 'Little Brush Big Brush' },
    { file: 'toyota.html', title: "Toyota Driver's Companion" }
  ],
  play: [
    { file: 'o21.html', title: 'O21' },
    { file: 'kahvihetki.html', title: 'Kahvihetki' },
    { file: 'mergecats.html', title: 'Merge-2 cats' },
    { file: 'dearhollow.html', title: 'Dear Hollow' }
  ]
};

(function () {
  var nav = document.querySelector('.pn-nav');
  if (!nav) { return; }
  var here = location.pathname.split('/').pop() || 'index.html';

  var list = null;
  var idx = -1;
  Object.keys(window.PROJECT_ORDER).some(function (key) {
    var arr = window.PROJECT_ORDER[key];
    var i = arr.findIndex(function (p) { return p.file === here; });
    if (i !== -1) { list = arr; idx = i; return true; }
    return false;
  });
  if (!list) { return; }

  nav.textContent = '';
  if (idx > 0) {
    var prev = list[idx - 1];
    var pa = document.createElement('a');
    pa.className = 'btn outline pn-prev';
    pa.href = prev.file;
    pa.textContent = '\u2190 Previous project: ' + prev.title;
    nav.appendChild(pa);
  } else {
    nav.appendChild(document.createElement('span'));
  }
  if (idx < list.length - 1) {
    var next = list[idx + 1];
    var a = document.createElement('a');
    a.className = 'btn outline pn-next';
    a.href = next.file;
    a.textContent = 'Next project: ' + next.title + ' \u2192';
    nav.appendChild(a);
  }
})();
