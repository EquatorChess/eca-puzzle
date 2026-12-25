/* ============================================================
   UI v2 — BERANDA MURID (index.html). Dimuat di semua halaman (v2 = satu-satunya tampilan sejak 12 Des 2026) (lihat ui2/pasang_ui2.py).
   Prinsip: logika lama (masuk/PIN, profil, peringkat, liga, peta, tugas) TIDAK disalin atau diubah.
   Berkas ini hanya menata ulang tampilan:
     1. header  : logo negatif resmi, chip bahasa ID/EN, chip profil (avatar + nama), gembok tab tamu
     2. kartu Lawan Bot gaya chess.com: avatar, nama, rating, Ganti bot, tombol main, 4 riwayat + analisis
     3. rak Tema Puzzle: bidak satu warna + nama Indonesia, laci lama tetap dipakai
     1b. menu : Belajar di tengah tab, Liga pindah ke menu samping (garis tiga)
     4. modal masuk: maskot Benteng tampil sebagai "Beni"
   Sisanya murni CSS (beranda.css). Semua teks baru dua bahasa lewat t(id, en).
   ============================================================ */
(function () {
  'use strict';
  var U = window.ECA_UI2;
  if (!U || !document.documentElement.classList.contains('ui2')) return;
  var d = document, root = d.documentElement;
  var EN = window.ECA_L === 'en';
  function t(id, en) { return EN ? en : id; }
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function ls(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var ikon = U.ikon;
  /* jalankan fn sekarang dan setiap kali isi elemen el berubah (kode lama menggambar ulang lewat innerHTML) */
  function amati(el, fn, opsi) {
    if (!el) return;
    var sibuk = false;
    function jalan() { if (sibuk) return; sibuk = true; try { fn(); } finally { sibuk = false; } }
    jalan();
    if (window.MutationObserver) new MutationObserver(jalan).observe(el, opsi || { childList: true });
  }

  /* ---------- 0. warna bilah browser HP ---------- */
  var tc = $('meta[name=theme-color]');
  if (tc) tc.setAttribute('content', '#3B2B24');

  /* ---------- 1. header ---------- */
  var logo = $('.top .brand img');
  if (logo) { logo.src = 'logo.svg'; logo.width = 120; logo.height = 34; }

  var nav = $('.top nav');
  if (nav && !$('#u2Bahasa')) {
    var b = d.createElement('button');
    b.type = 'button'; b.id = 'u2Bahasa'; b.className = 'u2-chip';
    b.textContent = EN ? 'EN' : 'ID';
    b.setAttribute('aria-label', t('Bahasa: Indonesia. Ketuk untuk English', 'Language: English. Tap for Bahasa Indonesia'));
    b.onclick = function () {   /* sama dengan bilah bahasa lama: simpan lalu muat ulang */
      try { localStorage.setItem('eca_lang', EN ? 'id' : 'en'); } catch (e) {}
      location.reload();
    };
    nav.insertBefore(b, nav.firstChild);
  }

  /* chip profil: avatar + nama depan (kode lama mengisi avatar + gelar + rating) */
  var akun = $('#bAkun');
  amati(akun, function () {
    var p = ls('eca.profil', null);
    if (!p || !akun.firstChild || $('.u2-nm', akun)) return;
    var s = d.createElement('span');
    s.className = 'u2-nm';
    s.textContent = String(p.nama || '').split(' ')[0];
    akun.appendChild(s);
  });

  /* gembok di tab Tugas dan Saya untuk tamu (CSS menampilkannya hanya pada html.s-tamu) */
  $$('.tbtn[data-go=tugas], .tbtn[data-go=saya]').forEach(function (b) {
    if ($('.u2-gembok', b)) return;
    var g = d.createElement('span');
    g.className = 'u2-gembok';
    g.innerHTML = ikon('kunci');
    b.appendChild(g);
  });

  /* tab aktif mengikuti data-v. Kode lama hanya memperbaruinya saat tab diketuk, sehingga membuka
     langsung index.html#tab=peringkat masih menyorot Latihan (bug lama, diperbaiki di v2 saja). */
  function sorotTab() {
    var v = root.getAttribute('data-v') || 'latihan';
    $$('.tbtn[data-go],.u2-mi[data-go]').forEach(function (b) {
      if (b.getAttribute('data-go') === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }
  sorotTab();
  if (window.MutationObserver) new MutationObserver(sorotTab).observe(root, { attributes: true, attributeFilter: ['data-v'] });

  /* ---------- 1b. menu (Rahma, 24 Des 2026): Latihan, Tugas, BELAJAR, Peringkat, Saya.
     Liga pindah ke menu samping. Tombol Liga lama tetap ada (disembunyikan CSS): kode lama menandai .tbaruL di sana. */
  $$('.tbtn[data-go=peringkat]').forEach(function (b) {
    if ($('.u2-belajar', b.parentNode)) return;
    var a = d.createElement('a');
    a.className = 'tbtn u2-belajar'; a.href = 'pelajaran.html';
    a.innerHTML = ikon('belajar') + '<span>' + t('Belajar', 'Learn') + '</span><i class="u2-tanda" hidden>1</i>';
    b.parentNode.insertBefore(a, b);
  });
  var brand = $('.top .brand');
  if (brand && !$('#u2Menu')) {
    var bm = d.createElement('button');
    bm.type = 'button'; bm.id = 'u2Menu'; bm.innerHTML = ikon('menu') + '<i hidden></i>';
    bm.setAttribute('aria-label', t('Buka menu', 'Open menu')); bm.setAttribute('aria-expanded', 'false'); bm.setAttribute('aria-controls', 'u2Laci');
    brand.parentNode.insertBefore(bm, brand);
    var lc = d.createElement('div');
    lc.id = 'u2Laci'; lc.hidden = true;
    var isi = [['latihan', t('Latihan', 'Practice')], ['tugas', t('Tugas', 'Homework')], ['belajar', t('Belajar', 'Learn'), 'pelajaran.html'], ['main', t('Lawan Bot', 'Play a Bot'), 'lawan-bot.html'],
      ['peringkat', t('Peringkat', 'Ranking')], ['liga', t('Liga', 'League')], ['saya', t('Saya', 'Me')]];
    lc.innerHTML = '<nav aria-label="' + t('Menu samping', 'Side menu') + '"><div class="u2-laci-hd"><b>Menu</b><button type="button" id="u2LaciX" aria-label="' + t('Tutup menu', 'Close menu') + '">' + ikon('tutup') + '</button></div>' +
      isi.map(function (x) {
        return x[2] ? '<a class="u2-mi" href="' + x[2] + '">' + ikon(x[0]) + '<span>' + x[1] + '</span></a>'
          : '<button type="button" class="u2-mi" data-go="' + x[0] + '">' + ikon(x[0]) + '<span>' + x[1] + '</span>' + (x[0] === 'liga' ? '<em hidden>' + t('BARU', 'NEW') + '</em>' : '') + '</button>';
      }).join('') + '</nav>';
    d.body.appendChild(lc);
    var laci = function (buka) {
      lc.hidden = !buka; bm.setAttribute('aria-expanded', String(buka));
      if (buka) $('#u2LaciX').focus(); else bm.focus({ preventScroll: true });
    };
    bm.onclick = function () { laci(true); };
    lc.addEventListener('click', function (e) { if (e.target === lc || e.target.closest('#u2LaciX,.u2-mi')) laci(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lc.hidden) laci(false); });
    var lb = $('.tabbar .tbaruL');   /* tanda "BARU" Liga ikut pindah */
    amati(lb, function () { $('em', lc).hidden = $('i', bm).hidden = lb.hidden; }, { attributes: true, attributeFilter: ['hidden'] });
  }
  sorotTab();

  /* ---------- 1c. pengingat harian (Rahma, 24 Des 2026): angka merah di ikon Belajar setiap hari sampai murid menyelesaikan
     satu pelajaran atau satu Latihan hari itu. Hilang selamanya setelah semua materi tamat. Kunci eca.belajar.hari.<id> ditulis pelajaran.html. */
  function tandaBelajar() {
    var p = ls('eca.profil', null), h = p && ls('eca.belajar.hari.' + p.id, null) || {}, n = new Date();
    var hari = n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate();
    var perlu = !!p && !/\bs-pelatih\b/.test(root.className) && !h.tamat && h.h !== hari;
    $$('.u2-belajar').forEach(function (a) {
      $('.u2-tanda', a).hidden = !perlu;
      if (perlu) a.setAttribute('aria-label', t('Belajar. Kamu belum belajar hari ini', 'Learn. You have not studied today')); else a.removeAttribute('aria-label');
    });
  }
  tandaBelajar();
  window.addEventListener('pageshow', tandaBelajar);
  d.addEventListener('visibilitychange', function () { if (!d.hidden) tandaBelajar(); });
  if (window.MutationObserver) new MutationObserver(tandaBelajar).observe(root, { attributes: true, attributeFilter: ['class'] });   /* masuk / keluar */

  /* ---------- 2. kartu Lawan Bot ---------- */
  var BULAN = EN ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function namaBot(slug) { return String(slug || '').replace(/-/g, ' ').replace(/\b\w/g, function (a) { return a.toUpperCase(); }); }
  function gambarBot(slug) { return (slug === 'pino' || slug === 'kudi') ? 'maskot/' + slug + '.svg' : 'bot/avatar/' + slug + '.webp'; }
  function kapan(w) {
    var x = new Date(w), h = new Date(), k = new Date(Date.now() - 864e5);
    if (isNaN(x)) return '';
    if (x.toDateString() === h.toDateString()) return t('hari ini', 'today');
    if (x.toDateString() === k.toDateString()) return t('kemarin', 'yesterday');
    return x.getDate() + ' ' + BULAN[x.getMonth()];
  }
  var HASIL = { menang: ['menang', 'M', 'W', 'Menang', 'Won'], kalah: ['kalah', 'K', 'L', 'Kalah', 'Lost'] };
  function barisRiwayat(x) {
    var h = HASIL[x.h] || ['seri', 'S', 'D', 'Seri', 'Draw'], nm = namaBot(x.b), n = +x.n || 0;
    /* x.n = jumlah ply (setengah langkah) dari halaman Lawan Bot -> langkah = ceil(ply/2) */
    var lk = n ? Math.ceil(n / 2) + ' ' + t('langkah', 'moves') + ' · ' : '';
    /* seluruh baris = satu tautan (target sentuh penuh); ikon kaca pembesar hanya penanda */
    return '<li><a class="u2-baris-a" href="lawan-bot.html?riwayat=1" aria-label="' + esc(t('Analisis partai lawan ' + nm, 'Analyse game against ' + nm)) + '">' +
      '<span class="u2-hasil u2-hasil--' + h[0] + '" title="' + t(h[3], h[4]) + '">' + t(h[1], h[2]) + '</span>' +
      '<img src="' + esc(gambarBot(x.b)) + '" alt="" width="32" height="32" loading="lazy">' +
      '<span class="u2-tt"><b>' + esc(nm) + (x.r ? ' (' + esc(x.r) + ')' : '') + '</b><small>' + lk + esc(kapan(x.w)) + '</small></span>' +
      /* TODO(lawan-bot): cache eca.bot.riw belum menyimpan id partai, jadi baris membuka daftar riwayat.
         Setelah bot.js menyimpan id (simpanCacheRiw) dan lawan-bot.html menerima ?partai=<id>, ganti href di sini. */
      '<span class="u2-ib" aria-hidden="true">' + ikon('analisis') + '</span></a></li>';
  }
  function kartuBot() {
    var sek = $('#botKartu'), K = $('#botK');
    if (!sek || !K || !root.classList.contains('bot-on')) return;   /* ?bot=0 = murid memilih tidak memakai */
    var tamu = /\bs-tamu\b/.test(root.className);
    var c = ls('eca.bot.riw', null), tk = ls('eca.token', null), list = [];
    if (c && c.l && c.l.length && tk && String(c.tk || '') === String(tk).split('.')[0]) list = c.l;
    var pilih = ls('eca.bot.pilih', null);
    var slug = (list[0] && /^[a-z-]+$/.test(String(list[0].b || ''))) ? list[0].b : (pilih && /^[a-z-]+$/.test(String(pilih.slug || '')) ? pilih.slug : 'gordon');
    var rt = list[0] && list[0].b === slug ? list[0].r : ($('#botRt') && $('#botRt').textContent) || '';
    if (slug === 'gordon' && !rt) rt = 1100;
    var nm = namaBot(slug), H;
    if (tamu) {
      H = '<div class="u2-bot-hd"><img class="u2-bot-av u2-redup" src="bot/avatar/gordon.webp" alt="" width="64" height="64">' +
        '<div class="u2-bot-id"><div class="u2-lbl">' + t('Lawan Bot', 'Play a Bot') + '</div><h2 class="u2-bot-nm" id="botNm">' + t('33 bot menunggumu', '33 bots are waiting') + '</h2></div></div>' +
        '<div class="u2-bot-kosong"><span class="u2-ib">' + ikon('kunci') + '</span><p><b>' + t('Khusus murid ECA.', 'For ECA students.') + '</b> ' +
        t('Masuk dulu untuk main lawan bot dan menyimpan analisis partaimu.', 'Sign in to play the bots and keep your game analysis.') + '</p></div>';
    } else {
      H = '<div class="u2-bot-hd"><img class="u2-bot-av" src="' + esc(gambarBot(slug)) + '" alt="" width="64" height="64">' +
        '<div class="u2-bot-id"><div class="u2-lbl">' + t('Lawan Bot', 'Play a Bot') + '</div><h2 class="u2-bot-nm" id="botNm">' + esc(nm) + (rt ? ' <small id="botRt">' + esc(rt) + '</small>' : '') + '</h2></div>' +
        '<a class="u2-bot-ganti" href="lawan-bot.html">' + ikon('ganti') + t('Ganti bot', 'Change bot') + '</a></div>' +
        '<a class="u2-tombol u2-tombol--krem" id="botMain" href="lawan-bot.html?lawan=' + encodeURIComponent(slug) + '">' + esc(t('Main lawan ', 'Play ') + nm) + ikon('main') + '</a>';
      if (list.length) {
        H += '<ul class="u2-baris u2-riw" aria-label="' + t('Partai terakhir', 'Recent games') + '">' + list.slice(0, 4).map(barisRiwayat).join('') + '</ul>' +
          '<a class="u2-semua" href="lawan-bot.html?riwayat=1">' + t('Lihat semua riwayat', 'See all history') + ikon('kanan') + '</a>';
      } else {
        H += '<div class="u2-bot-kosong"><img src="maskot/pino.svg" alt="" width="46" height="46"><p><b>' + t('Belum ada partai.', 'No games yet.') + '</b> ' +
          esc(t('Main sekali lawan ' + nm + '. Hasil dan analisisnya akan muncul di sini.', 'Play ' + nm + ' once. Results and analysis will show up here.')) + '</p></div>';
      }
    }
    K.innerHTML = H;
    K.classList.add('u2-kartu', 'u2-bot');
    tata();
  }
  /* Tempat kartu. Desktop (>=900px): kolom kanan peta (.pt-sd), urutan Kudi (tamu) lalu Lawan Bot.
     HP: masing-masing di bagiannya sendiri di bawah peta. Peta kini tampil juga untuk tamu (petak 1). */
  var mqBot = window.matchMedia && matchMedia('(min-width:900px)');
  function tata() {
    var sd = $('.pt-sd'), K = $('#botK'), sek = $('#botKartu'), kd = $('#u2Kudi'), st = $('#u2Tamu');
    if (mqBot && mqBot.matches && sd) {
      if (K && sek && K.parentNode !== sd) { sd.insertBefore(K, sd.firstChild); sek.style.display = 'none'; }
      if (kd && kd.parentNode !== sd) sd.insertBefore(kd, sd.firstChild);
    } else {
      var w = sek && $('.wrap', sek), w2 = st && $('.wrap', st);
      if (K && w && K.parentNode !== w) { w.appendChild(K); sek.style.display = ''; }
      if (kd && w2 && kd.parentNode !== w2) w2.appendChild(kd);
    }
  }
  /* kartu sapaan Kudi + catatan untuk tamu (CSS menampilkannya hanya pada html.s-tamu, tab Latihan) */
  function kartuTamu() {
    var peta = $('#peta'), tema = $('#temaPz');
    if (!peta || $('#u2Tamu')) return;
    var st = d.createElement('section');
    st.id = 'u2Tamu';
    st.setAttribute('aria-label', t('Masuk', 'Sign in'));
    st.innerHTML = '<div class="wrap"><div class="u2-kartu u2-kudi" id="u2Kudi"><div class="u2-kudi-hd"><img src="maskot/kudi.svg" alt="" width="72" height="72">' +
      '<div><h2>' + t('Halo! Aku Kudi.', 'Hi! I am Kudi.') + '</h2><p>' +
      t('Masuk dengan kode dari pelatihmu supaya rating, petak pulau, dan tugasmu tersimpan.', 'Sign in with the code from your coach so your rating, island tile and homework are saved.') +
      '</p></div></div><button type="button" class="u2-tombol u2-tombol--emas" id="u2Masuk">' + t('Masuk', 'Sign in') + '</button></div></div>';
    peta.parentNode.insertBefore(st, peta.nextSibling);
    $('#u2Masuk').onclick = function () { var b = $('#bMasuk'); if (b) b.click(); };
    if (tema) {
      var c = d.createElement('p');
      c.id = 'u2Catatan';
      c.textContent = t('Tanpa masuk, hasil latihan hanya tersimpan di perangkat ini.', 'Without signing in, practice results stay on this device only.');
      tema.parentNode.insertBefore(c, tema.nextSibling);
    }
  }
  kartuTamu();
  kartuBot();
  /* kode lama memindah kartu lagi setiap kali lebar layar melewati 900px; pendengar ini terdaftar
     setelahnya, jadi penempatan v2 selalu menang */
  if (mqBot) {
    if (mqBot.addEventListener) mqBot.addEventListener('change', tata); else if (mqBot.addListener) mqBot.addListener(tata);
  }
  /* setelah masuk/keluar, kelas s-tamu/s-murid berganti: gambar ulang kartu */
  var sesi = root.className.match(/\bs-\w+/);
  if (window.MutationObserver) new MutationObserver(function () {
    var s = root.className.match(/\bs-\w+/);
    if (String(s) !== String(sesi)) { sesi = s; kartuBot(); if (/tamu/.test(String(s)) && window.__peta) window.__peta(); }
  }).observe(root, { attributes: true, attributeFilter: ['class'] });

  /* ---------- 3. rak Tema Puzzle ---------- */
  var NAMA_TEMA = { mat: ['Skakmat', 'Checkmates'], dasar: ['Taktik Dasar', 'Basic Tactics'], garis: ['Taktik Garis', 'Line Tactics'],
    lanjut: ['Taktik Lanjut', 'Advanced Tactics'], buka: ['Pembukaan', 'Openings'], akhir: ['Akhir Permainan', 'Endgames'], pro: ['Tantangan Master', 'Master Challenge'] };
  var URUT = ['mat', 'dasar', 'garis', 'lanjut', 'buka', 'akhir', 'pro'];   /* = urutan FAM di skrip Tema Puzzle lama */
  var jumlahTopik = {};
  var rak = $('#trow');
  function rapikanRak() {
    $$('.pz', rak).forEach(function (b) {
      if (b.getAttribute('data-u2')) return;
      var id = URUT[+b.getAttribute('data-i')];
      if (!id) return;
      var nm = NAMA_TEMA[id], segera = b.classList.contains('sg'), n = jumlahTopik[id];
      var kecil = EN ? (segera ? 'Coming soon' : (n ? n + ' topics' : '')) : (nm[1] + ' · ' + (segera ? 'Segera' : (n ? n + ' topik' : '')));
      b.setAttribute('data-u2', '1');
      b.classList.add('u2-tc');
      b.innerHTML = (segera ? '<span class="u2-pil u2-tc-pita">' + t('Segera', 'Soon') + '</span>' : '') +
        '<span class="u2-tc-pic">' + ikon('bidak-' + id) + '</span><span class="u2-tc-tx"><b>' + esc(EN ? nm[1] : nm[0]) + '</b><small>' + esc(kecil.replace(/ · $/, '')) + '</small></span>';
    });
  }
  if (rak) {
    /* jumlah topik per keluarga: indeks yang sama dengan yang dibaca kode lama (sudah ada di cache browser) */
    fetch('latihan/rak/indeks.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.rak) return;
      j.rak.forEach(function (r) { if (r.tahap <= 3) jumlahTopik[r.keluarga] = (jumlahTopik[r.keluarga] || 0) + 1; });
      $$('.pz', rak).forEach(function (b) { b.removeAttribute('data-u2'); });
      rapikanRak();
    }, function () {});
    amati(rak, rapikanRak);
    var h2 = $('#hTema');
    if (h2 && !$('.u2-jml', h2.parentNode)) {
      var j = d.createElement('span');
      j.className = 'u2-jml';
      j.textContent = t('7 tema', '7 themes');
      h2.parentNode.insertBefore(j, h2.nextSibling);
    }
  }

  /* ---------- 4. modal masuk: maskot Benteng bernama Beni ---------- */
  var mb = $('#mbody');
  amati(mb, function () {
    $$('#avs button[data-m=benteng] div', mb).forEach(function (x) { if (x.textContent !== 'Beni') x.textContent = 'Beni'; });
  });
})();
