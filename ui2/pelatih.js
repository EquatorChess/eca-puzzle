/* ============================================================
   UI v2 — BERANDA MODE PELATIH (index.html). Dimuat di semua halaman (v2 = satu-satunya tampilan sejak 12 Des 2026). Pasangan: pelatih.css.
   Hanya menata ulang #pelPanel milik beranda lama; tombol lama (Ruang Pelatih/Mitra, Partai murid,
   Keluar mode pelatih, chip kelas) DIPINDAH, bukan dibuat ulang, jadi penangan dan tautan lamanya tetap
   (termasuk tautan Ruang Mitra untuk token mitra). Teks baru dua bahasa lewat t(id, en).
   ============================================================ */
(function () {
  'use strict';
  var U = window.ECA_UI2, d = document;
  var pp = d.querySelector('#pelPanel .pp');
  if (!U || !d.documentElement.classList.contains('ui2') || !pp || pp.querySelector('.u2p-halo')) return;
  var ikon = U.ikon, EN = window.ECA_L === 'en';
  function t(id, en) { return EN ? en : id; }
  var h1 = pp.querySelector('h1'), p = pp.querySelector('p'), r = pp.querySelector('.pp-r'), kls = pp.querySelector('#pelKls');
  var ruang = r.querySelector('.pp-b.k'), partai = d.getElementById('botPartaiPel'), keluar = d.getElementById('pelKeluar');
  if (!h1 || !r || !ruang) return;
  var href = ruang.getAttribute('href'), luar = ruang.getAttribute('target');
  ruang.insertAdjacentHTML('afterbegin', ikon('panah-luar'));
  if (partai) { partai.innerHTML = ikon('robot') + '<span>' + t('Partai murid', 'Student games') + '</span>'; }

  /* kartu 1: sapaan + tombol */
  var k1 = d.createElement('div'); k1.className = 'u2-kartu';
  var halo = d.createElement('div'); halo.className = 'u2p-halo';
  halo.innerHTML = '<img src="maskot/kudi.svg" alt="" width="88" height="88"><div></div>';
  halo.lastChild.appendChild(h1); if (p) halo.lastChild.appendChild(p);
  k1.appendChild(halo); k1.appendChild(r);
  /* kartu 2: memberi tugas (lewat Ruang Pelatih; katalog WA lama tidak dipakai lagi) */
  var k2 = d.createElement('div'); k2.className = 'u2-kartu';
  k2.innerHTML = '<h2>' + t('Memberi tugas', 'Giving homework') + '</h2><p>' +
    t('Tugas puzzle dan latihan diberikan dari Ruang Pelatih. Murid mengerjakannya langsung di situs, hasilnya masuk ke rapor.',
      'Puzzle and practice homework is given from the Coach Room. Students do it right on the site and results go to their report.') +
    '</p><a class="pp-b k u2p-beri">' + ikon('tugas') + '<span>' + t('Beri tugas di Ruang Pelatih', 'Give homework in the Coach Room') + '</span></a>';
  var beri = k2.querySelector('a'); beri.href = href; if (luar) { beri.target = luar; beri.rel = 'noopener'; }
  /* kartu 3: coba Latihan seperti murid */
  var k3 = d.createElement('div'); k3.className = 'u2-kartu';
  var h2 = pp.querySelector('h2'); if (h2) k3.appendChild(h2); if (kls) k3.appendChild(kls);
  pp.innerHTML = ''; pp.appendChild(k1); pp.appendChild(k2); pp.appendChild(k3);
  var pr = d.createElement('h2'); pr.className = 'u2p-pratinjau'; pr.textContent = t('Pratinjau beranda murid', 'Student home preview'); pp.appendChild(pr);

  /* header: pil Mode pelatih */
  var nav = d.querySelector('.top nav');
  if (nav && !d.querySelector('.u2p-mode')) { var m = d.createElement('span'); m.className = 'u2p-mode'; m.textContent = t('Mode pelatih', 'Coach mode'); nav.insertBefore(m, nav.firstChild); }

  /* tab bawah HP: Beranda, Partai, Ruang (keluar halaman) */
  var tab = d.createElement('nav'); tab.className = 'u2p-tab'; tab.setAttribute('aria-label', t('Menu pelatih', 'Coach menu'));
  tab.innerHTML = '<a href="#" aria-current="page">' + ikon('rumah') + '<span>' + t('Beranda', 'Home') + '</span></a>' +
    '<a href="partai.html">' + ikon('robot') + '<span>' + t('Partai', 'Games') + '</span></a>' +
    '<a class="u2p-ruang">' + ikon('panah-luar') + '<span>' + t('Ruang', 'Room') + ' ↗</span></a>';
  tab.firstChild.onclick = function (e) { e.preventDefault(); window.scrollTo(0, 0); };
  var tr = tab.querySelector('.u2p-ruang'); tr.href = href; if (luar) { tr.target = luar; tr.rel = 'noopener'; }
  d.body.appendChild(tab);

  /* pratinjau: gambar peta pulau petak 1 (kode lama, tambalan ui2-peta mengenali s-pelatih) */
  if (window.__peta) window.__peta();
})();
