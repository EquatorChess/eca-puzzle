/* UI v2 — LATIHAN (latihan.html). Dimuat defer setelah sesi.js. Hanya DOM kecil, tanpa mengubah logika halaman.
   1. ikon SVG menggantikan karakter teks di tombol langkah (#s0-#s3) dan kontrol analisis (#a0-#a3, #aFlip)
   2. tombol aX (tutup analisis) diberi label "Selesai" mengikuti bahasa halaman (aria-label dari applyI18n)
   3. kelas html.u2-an saat panel analisis (#an) terbuka -> tata letak satu layar (lihat latihan.css)
   4. baris langkah yang bisa digeser (.u2-mvl) dibuat dari AN.line (variabel global halaman) setiap #anMv berubah
   5. judul "Analisis soal · SOAL n" di atas bilah evaluasi (.u2-antop), hanya di HP */
(function () {
  'use strict';
  var d = document, U = window.ECA_UI2, root = d.documentElement;
  function $(i) { return d.getElementById(i); }
  function ik(n) { return U && U.ikon ? U.ikon(n) : ''; }

  /* 1. ikon */
  var IK = { s0: 'awal', s1: 'mundur', s2: 'maju', s3: 'akhir', a0: 'awal', a1: 'mundur', a2: 'maju', a3: 'akhir', aFlip: 'balik' };
  Object.keys(IK).forEach(function (id) { var b = $(id); if (b) b.innerHTML = ik(IK[id]); });

  /* 2. label Selesai */
  var aX = $('aX');
  function labelSelesai() { if (aX) aX.textContent = aX.getAttribute('aria-label') || 'Selesai'; }
  if (aX) { labelSelesai(); new MutationObserver(labelSelesai).observe(aX, { attributes: true, attributeFilter: ['aria-label'] }); }

  /* 3-5. mode analisis */
  var an = $('an'), board = d.querySelector('.a-board'), mvl = null, top = null;
  function ada() { try { return typeof AN === 'object' && AN && AN.on; } catch (e) { return false; } }
  function judulSoal() {
    var n = $('vN'); var t = n ? n.textContent : '';
    return t;
  }
  function pasangElemen() {
    if (!board) return;
    var st = board.parentNode;
    if (!top) {
      top = d.createElement('div'); top.className = 'u2-antop';
      top.innerHTML = '<b></b><span class="u2-pil"></span>';
      st.insertBefore(top, st.firstChild);
    }
    if (!mvl) {
      mvl = d.createElement('div'); mvl.className = 'u2-mvl'; mvl.setAttribute('role', 'group');
      var row = d.querySelector('.anrow');
      if (row && row.parentNode) row.parentNode.insertBefore(mvl, row);
    }
  }
  function t(id, en) { return (d.documentElement.lang === 'en') ? en : id; }
  function barisLangkah() {
    if (!mvl || !ada()) return;
    var L = AN.line, i = AN.i, h = '', first = AN.me && AN.me.P && AN.me.P[0] && AN.me.P[0].turn;
    for (var k = 0; k < L.length; k++) {
      var san = L[k].san || '', pos = L[k].pos, sebelum = k === 0 ? first : L[k - 1].pos.turn;
      var no = Math.floor((k + (first === 'b' ? 1 : 0)) / 2) + 1, putih = sebelum === 'w';
      if (putih) h += '<i>' + no + '.</i>'; else if (k === 0) h += '<i>' + no + '…</i>';
      h += '<button type="button" data-i="' + k + '" class="' + (k === i ? 'cur' : '') + '">' + san.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</button>';
    }
    mvl.innerHTML = h;
    var cur = mvl.querySelector('.cur'); if (cur && cur.scrollIntoView) { try { cur.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  }
  /* AN.i = indeks di AN.line (0 = posisi setelah langkah pertama); anShow(i) adalah fungsi global halaman */
  function sinkron() {
    var aktif = !!(an && !an.hidden);
    root.classList.toggle('u2-an', aktif);
    if (!aktif) return;
    pasangElemen();
    if (top) {
      top.firstChild.textContent = t('Analisis soal', 'Puzzle analysis');
      top.lastChild.textContent = judulSoal();
    }
    barisLangkah();
  }
  if (an) {
    new MutationObserver(sinkron).observe(an, { attributes: true, attributeFilter: ['hidden'] });
    var mv = $('anMv'); if (mv) new MutationObserver(function () { if (!an.hidden) barisLangkah(); }).observe(mv, { childList: true, characterData: true, subtree: true });
    d.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.u2-mvl button'); if (!b || !ada()) return;
      var n = +b.getAttribute('data-i');
      if (n !== AN.i) { try { anShow(n, n === AN.i + 1 ? { anim: true, from: AN.line[AN.i].pos } : {}); } catch (x) {} }
    });
    sinkron();
  }
})();
