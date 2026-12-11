/* UI v2 — 404.html. Menyisipkan header espresso + logo negatif dan Kudi di kartu. Teks dan tautan halaman tidak diubah. */
(function () {
  'use strict';
  var d = document;
  if (!d.querySelector('.u2-hd')) {
    var h = d.createElement('header'); h.className = 'u2-hd';
    h.innerHTML = '<img src="logo.svg" alt="Equator Chess Academy" width="120" height="34">';
    d.body.insertBefore(h, d.body.firstChild);
  }
  var k = d.querySelector('.kartu');
  if (k && !k.querySelector('.u2-kudi')) {
    var i = d.createElement('img'); i.className = 'u2-kudi'; i.src = 'maskot/kudi.svg'; i.alt = ''; i.width = 120; i.height = 140;
    k.insertBefore(i, k.firstChild);
  }
})();
