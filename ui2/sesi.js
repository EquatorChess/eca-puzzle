/* UI v2 — SESI PUZZLE, bagian BERSAMA (latihan.html + halaman materi). Dimuat defer setelah ikon.js.
   Hanya perubahan DOM kecil; logika halaman tidak disentuh:
   1. memasang logo negatif resmi (logo.svg) di awal header (.hd .bar). */
(function () {
  'use strict';
  var d = document;
  var bar = d.querySelector('.hd .bar');
  if (bar && !bar.querySelector('.u2-logo')) {
    var a = d.createElement('img');
    a.className = 'u2-logo'; a.src = 'logo.svg'; a.alt = 'Equator Chess Academy'; a.width = 120; a.height = 34;
    bar.insertBefore(a, bar.firstChild);
  }
})();
