/* ============================================================
   UI v2 — RUANG PELATIH (Apps Script) + RUANG MITRA (mitra.html)
   Dimuat di semua halaman (v2 = satu-satunya tampilan sejak 12 Des 2026) (lihat ui2/pasang_ui2.py dan gas/pelatih/Kode.gs doGet).
   Prinsip sama dengan beranda.js: data, panggilan server (run/beriTugas/...), dan penangan klik lama
   TIDAK disalin. Berkas ini hanya mengganti cara menggambar beberapa bagian:
     1. header      : logo negatif resmi + label RUANG PELATIH/MITRA, chip nama
     2. menu        : menu samping desktop berkelompok + tab bawah HP (Beranda, Murid, Tugas, Kelas, Lainnya); Class Room dibuka di tab baru (26 Des)
     3. kepala      : judul tiap halaman, tombol utama dipindah ke kanan judul
     4. beranda     : sapaan, 4 statistik, Latihan terbaru (utama, kolom kiri lebar), Jawaban homework terbaru,
                      Partai lawan bot, Perlu dibantu (ringkas, kanan bawah) (permintaan Rahma 19 Des)
     5. murid       : daftar baris + chip kelas
     6. tugas       : daftar baris dengan bilah kemajuan; ketuk baris = tinjau jawaban murid (19 Des)
     6d. Belajar    : halaman kemajuan menu Belajar per murid + kartu di panel murid (24 Des)
     7. Beri tugas  : satu layar dua langkah: cari penerima, lalu Homework materi / Latihan tema (26 Des)
   Fungsi lama di-"bungkus" lewat window.<nama> (deklarasi function tingkat atas = properti window),
   jadi semua pemanggil lama otomatis memakai versi v2. Halaman Mitra yang lebih lama (tanpa fungsi
   tertentu) tetap jalan karena setiap pembungkus memeriksa fungsi aslinya ada.
   Semua baris yang bisa diketuk: area klik = SATU BARIS PENUH (catatan Rahma 11 Des).
   ============================================================ */
(function () {
  'use strict';
  var U = window.ECA_UI2, d = document, W = window;
  if (!U || !d.documentElement.classList.contains('ui2') || !d.getElementById('tabs') || !d.getElementById('beranda')) return;
  var ikon = U.ikon, dasar = U.dasar || '';
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function D() { return W.D; }
  var ASLI = {};
  ['tabs', 'buka', 'beranda', 'berandaLat', 'daftarMurid', 'gambarTugas', 'dialogTugas'].forEach(function (n) { if (typeof W[n] === 'function') ASLI[n] = W[n]; });
  /* peran internal 'Mitra' tampil sebagai 'Coach ECA' (nama tampilan saja) */
  function peran(r) { return r === 'Admin' ? 'Admin' : 'Coach ECA'; }
  var MITRA = function () { return W.MODE === 'mitra'; };

  /* ---------- pembantu tampilan ---------- */
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var BLN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function dua(n) { return ('0' + n).slice(-2); }
  function awalHari(t) { var x = new Date(t); x.setHours(0, 0, 0, 0); return x.getTime(); }
  /* "10.42" (hari ini), "kemarin", "9 Des" */
  function kapan(iso) {
    if (!iso) return '–'; var t = new Date(iso); if (isNaN(t)) return esc(iso);
    var h = Math.round((awalHari(Date.now()) - awalHari(t)) / 864e5);
    return h <= 0 ? dua(t.getHours()) + '.' + dua(t.getMinutes()) : h === 1 ? 'kemarin' : t.getDate() + ' ' + BLN3[t.getMonth()];
  }
  /* "aktif 2 jam lalu" */
  function lalu(iso) {
    if (!iso) return 'belum pernah aktif'; var t = new Date(iso).getTime(); if (isNaN(t)) return '';
    var m = Math.max(0, (Date.now() - t) / 6e4);
    if (m < 60) return 'aktif baru saja';
    if (m < 1440) return 'aktif ' + Math.floor(m / 60) + ' jam lalu';
    var h = Math.round((awalHari(Date.now()) - awalHari(t)) / 864e5);
    return h <= 1 ? 'aktif kemarin' : h < 7 ? 'aktif ' + h + ' hari lalu' : h < 30 ? 'aktif ' + Math.floor(h / 7) + ' minggu lalu' : 'aktif ' + Math.floor(h / 30) + ' bulan lalu';
  }
  function sapaan() { var j = new Date().getHours(); return j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam'; }
  function petaM() { var o = {}; (D().murid || []).forEach(function (m) { o[m.id] = m; }); return o; }
  /* avatar murid (maskot berwarna seperti tampilan lama) atau inisial bila tidak ada */
  function av(m, nama) {
    if (m && m.avatar && typeof W.avatar === 'function') return W.avatar(m.avatar).replace('class="av', 'class="u2r-av av');
    return '<span class="u2r-inisial" aria-hidden="true">' + esc(String(nama || (m && m.nama) || '?').charAt(0).toUpperCase()) + '</span>';
  }
  function situs() { return (D() && D().situs) || dasar || ''; }
  function kartuKepala(judul, kecil, kanan) {
    return '<div class="u2r-kartu-kepala"><h3>' + judul + '</h3>' + (kecil ? '<small>' + kecil + '</small>' : '') + (kanan ? '<span class="u2r-kanan">' + kanan + '</span>' : '') + '</div>';
  }

  /* ---------- 1. header ---------- */
  function pasangHeader() {
    var w = $('.top .w'); if (!w || $('.u2r-logo', w)) return;
    var a = d.createElement('div'); a.className = 'u2r-logo';
    a.innerHTML = '<img src="' + esc(dasar) + 'logo.svg" alt="Equator Chess Academy" width="120" height="38"><span id="u2rLabel">Ruang Pelatih</span>';
    w.insertBefore(a, w.firstChild);
    var tt = $('#mTutup'); if (tt) { tt.setAttribute('aria-label', 'Tutup'); tt.innerHTML = ikon('tutup'); }
    var seg = $('#bSegar'); if (seg) seg.innerHTML = ikon('ulang') + '<span>Segarkan</span>';
    var m = $('#masuk .card'); if (m && !$('.u2r-masuk-logo', m)) {
      var i = d.createElement('img'); i.className = 'u2r-masuk-logo'; i.src = dasar + 'logo.svg'; i.alt = 'Equator Chess Academy'; m.insertBefore(i, m.firstChild);
    }
  }
  function isiSiapa() {
    var s = $('#siapa'), x = D(); if (!s || !x) return;
    s.innerHTML = '<span class="u2r-inisial" aria-hidden="true">' + esc(String(x.pelatih.nama || '?').charAt(0)) + '</span><span>' + esc(x.pelatih.nama) + '</span><small class="small" style="display:none">' + esc(peran(x.pelatih.peran)) + '</small>';
    s.title = x.pelatih.nama + ' · ' + peran(x.pelatih.peran);
    var l = $('#u2rLabel'); if (l) l.textContent = MITRA() ? 'Ruang Coach ECA' : 'Ruang Pelatih';
  }

  /* ---------- 2. menu samping + tab bawah ---------- */
  var IK = { beranda: 'rumah', murid: 'murid', belajar: 'bintang', grup: 'grup', tugas: 'tugas', kelas: 'kelas', akses: 'kunci', musim: 'piala', liga: 'bola', pelatih: 'orang', coach: 'orang',
    classroom: 'latihan', partai: 'robot', situs: 'mata', 'x-lihat': 'mata', 'x-segar': 'ulang', 'x-keluar': 'keluar', 'x-lainnya': 'lainnya' };
  var NAMA = { coach: 'Coach ECA', pelatih: 'Akun coach & admin', classroom: 'Class Room', partai: 'Partai murid', situs: 'Situs puzzle', 'x-lihat': 'Lihat sebagai murid', 'x-segar': 'Segarkan data', 'x-keluar': 'Keluar', 'x-lainnya': 'Lainnya' };
  var LUAR = { classroom: 1, partai: 1, situs: 1, 'x-lihat': 1 };
  var UTAMA_HP = ['beranda', 'murid', 'tugas', 'kelas'];
  var DAFTAR = [];   // [{s, t}] dari tabs() asli (peran Admin/Mitra sudah dihitung di sana)
  function tombolMenu(s, t) {
    var n = NAMA[s] || t.replace(/\s*↗\s*$/, '');
    return '<button type="button" data-s="' + s + '" aria-pressed="' + (s === W.TAB_AKTIF) + '">' + ikon(IK[s] || 'kanan') + '<span>' + esc(n) + '</span>' +
      (LUAR[s] ? ikon('panah-luar') : '') + (s === 'beranda' ? '<span class="u2r-angka" id="u2rBuntu" hidden></span>' : '') + '</button>';
  }
  function bangunMenu() {
    var nav = $('#tabs'), kel = { UTAMA: [], ADMIN: [], TAUTAN: [], AKUN: [] };
    DAFTAR.forEach(function (x) {
      var g = /^(coach|akses|musim|liga|pelatih)$/.test(x.s) ? 'ADMIN' : /^(partai|situs)$/.test(x.s) ? 'TAUTAN' : 'UTAMA';
      kel[g].push(tombolMenu(x.s, x.t));
    });
    if (!MITRA()) kel.TAUTAN.push(tombolMenu('x-lihat', ''));
    kel.AKUN.push(tombolMenu('x-segar', ''));
    if (MITRA()) kel.AKUN.push(tombolMenu('x-keluar', ''));
    nav.innerHTML = Object.keys(kel).filter(function (k) { return kel[k].length; }).map(function (k) { return '<div class="u2r-lbl">' + k + '</div>' + kel[k].join(''); }).join('');
    var b = $('#u2rBawah');
    if (!b) { b = d.createElement('nav'); b.id = 'u2rBawah'; b.className = 'tabs u2r-bawah'; b.setAttribute('aria-label', 'Menu utama'); d.body.appendChild(b); }
    b.innerHTML = UTAMA_HP.filter(function (s) { return DAFTAR.some(function (x) { return x.s === s; }); }).map(function (s) {
      return '<button type="button" data-s="' + s + '" aria-pressed="' + (s === W.TAB_AKTIF) + '">' + ikon(IK[s]) + '<span>' + esc(NAMA[s] || DAFTAR.filter(function (x) { return x.s === s; })[0].t) + '</span>' + (s === 'beranda' ? '<span class="u2r-titik" id="u2rTitik" hidden></span>' : '') + '</button>';
    }).join('') + '<button type="button" data-s="x-lainnya" aria-pressed="false">' + ikon('lainnya') + '<span>Lainnya</span></button>';
    tandaLainnya();
  }
  function tandaLainnya() { var l = $('#u2rBawah [data-s="x-lainnya"]'); if (l) l.setAttribute('aria-pressed', String(UTAMA_HP.indexOf(W.TAB_AKTIF) < 0)); }
  function lembarLainnya() {
    var isi = DAFTAR.filter(function (x) { return UTAMA_HP.indexOf(x.s) < 0; }).map(function (x) { return [x.s, x.t]; });
    if (!MITRA()) isi.push(['x-lihat', '']);
    isi.push(['x-segar', '']); if (MITRA()) isi.push(['x-keluar', '']);
    var sc = d.createElement('div'); sc.className = 'u2-scrim'; sc.id = 'u2rLembar';
    sc.innerHTML = '<div class="u2-modal u2r-lembar" role="dialog" aria-modal="true" aria-labelledby="u2rLbJ"><div class="u2r-pegangan"></div><h2 id="u2rLbJ">Menu lainnya</h2><ul class="u2r-menu">' +
      isi.map(function (x) { return '<li><button type="button" data-s="' + x[0] + '">' + ikon(IK[x[0]] || 'kanan') + '<span>' + esc(NAMA[x[0]] || x[1].replace(/\s*↗\s*$/, '')) + (LUAR[x[0]] ? ' ↗' : '') + '</span>' + ikon('kanan') + '</button></li>'; }).join('') + '</ul></div>';
    function tutup() { sc.remove(); d.removeEventListener('keydown', esc_); }
    function esc_(e) { if (e.key === 'Escape') tutup(); }
    sc.addEventListener('click', function (e) { if (e.target === sc) tutup(); });
    sc._tutup = tutup;   // dipanggil penangan menu di bawah setelah item dipilih
    d.addEventListener('keydown', esc_);
    d.body.appendChild(sc); var f = $('button', sc); if (f) f.focus();
  }
  /* Class Room (class-room.html, panduan: kelas/README.md) dibuka seperti halaman Partai, dengan token pelatih di alamat.
     bukaSitus ada di Halaman.html (Apps Script) dan pesannya selalu menyebut "Partai murid", jadi namanya diganti di sini. */
  function bukaClassRoom(b) {
    var toast = W.toast, tautan = $('#kesitus');
    function pulih() { if (W.toast === ganti) W.toast = toast; }
    function ganti(s) {
      var a = [].slice.call(arguments); a[0] = String(s).replace(/(Halaman )?Partai murid/, 'Class Room');
      if (tautan) tautan.textContent = tautan.textContent.replace('Partai murid', 'Class Room');
      pulih(); return toast.apply(W, a);
    }
    if (toast) { W.toast = ganti; setTimeout(pulih, 9000); }
    W.bukaSitus(b, 'class-room.html');
  }
  /* semua klik menu (samping, bawah, lembar) lewat sini; dipasang di fase capture supaya penangan lama #tabs tidak ikut jalan */
  d.addEventListener('click', function (e) {
    var b = e.target.closest('#tabs [data-s], #u2rBawah [data-s], #u2rLembar [data-s]'); if (!b) return;
    e.stopPropagation();
    var lb = b.closest('#u2rLembar'); if (lb && lb._tutup) lb._tutup();
    if (!D()) return;
    var s = b.dataset.s;
    if (s === 'x-lainnya') return lembarLainnya();
    if (s === 'x-lihat') return $('#bSitus') && $('#bSitus').click();
    if (s === 'x-segar') return $('#bSegar') && $('#bSegar').click();
    if (s === 'x-keluar') return $('#bKeluar') && $('#bKeluar').click();
    if (s === 'situs') return W.bukaSitus(b);
    if (s === 'partai') return W.bukaSitus(b, 'partai.html');
    if (s === 'classroom') return bukaClassRoom(b);
    W.buka(s); W.scrollTo(0, 0);
  }, true);
  if (ASLI.tabs) W.tabs = function () {
    ASLI.tabs.apply(this, arguments);
    DAFTAR = $$('#tabs button').map(function (b) { return { s: b.dataset.s, t: b.textContent }; });
    var m = DAFTAR.map(function (x) { return x.s; }).indexOf('murid');   // tab Belajar milik v2, tepat setelah Murid
    if (m >= 0) DAFTAR.splice(m + 1, 0, { s: 'belajar', t: 'Belajar' });
    var br = DAFTAR.map(function (x) { return x.s; }).indexOf('beranda');   // Class Room tepat setelah Beranda, untuk semua pelatih dan mitra
    DAFTAR.splice(br + 1, 0, { s: 'classroom', t: 'Class Room' });
    var pl = DAFTAR.map(function (x) { return x.s; }).indexOf('pelatih');   // tab Coach ECA (Admin) tepat sebelum Akun coach & admin
    if (pl >= 0) { DAFTAR.splice(pl, 0, { s: 'coach', t: 'Coach ECA' }); pasangCoach(); }
    pasangBelajar(); bangunMenu(); isiSiapa(); kepalaSemua();
  };
  if (ASLI.buka) W.buka = function (s) { ASLI.buka.apply(this, arguments); tandaLainnya(); if (s === 'belajar') gambarBelajar(); if (s === 'coach') bukaCoach(); };

  /* ---------- 3. kepala halaman ---------- */
  var KEPALA = { murid: 'Murid', belajar: 'Belajar', grup: 'Grup', tugas: 'Tugas', kelas: 'Kelas', akses: 'Akses puzzle', musim: 'Musim', liga: 'Liga ECL', coach: 'Coach ECA', pelatih: 'Akun coach & admin' };
  var TOMBOL = { murid: '#bTambah', grup: '#gTambah', tugas: '#tBeri', pelatih: '#pTambah' };
  function kepalaSemua() {
    Object.keys(KEPALA).forEach(function (id) {
      var sec = d.getElementById(id); if (!sec || $('.u2r-kepala', sec)) return;
      var k = d.createElement('div'); k.className = 'u2r-kepala';
      k.innerHTML = '<div><h1>' + KEPALA[id] + '</h1><p id="u2rSub-' + id + '"></p></div>';
      var tb = TOMBOL[id] && $(TOMBOL[id]);
      if (tb) {
        var row = tb.parentNode, ket = $('span.muted', row);
        tb.innerHTML = ikon('tambah') + '<span>' + esc(tb.textContent) + '</span>'; k.appendChild(tb);
        if (ket && id !== 'murid') { $('p', k).textContent = ket.textContent; ket.remove(); }
        if (row && row.classList.contains('row') && !row.children.length) row.remove();
      }
      sec.insertBefore(k, sec.firstChild);
    });
    var r = $('#murid > .row'); if (r) r.classList.add('u2r-cari');
    pasangBeranda();
  }

  /* ---------- 4. beranda ---------- */
  var PARTAI = null, PARTAI_D = null;
  function pasangBeranda() {
    var sec = $('#beranda'); if (!sec || $('.u2r-dua', sec)) return;
    var kep = d.createElement('div'); kep.className = 'u2r-kepala';
    kep.innerHTML = '<div><h1 id="u2rSapa">Selamat datang</h1><p id="u2rTgl"></p></div><button class="btn pri" type="button" id="u2rBeri">' + ikon('tambah') + '<span>Beri tugas</span></button>';
    var stat = $('#stat'); stat.className = 'u2r-stat';
    var cBuntu = $('#buntu').closest('.card'), cHasil = $('#hasil').closest('.card'), lt = $('#latTerbaru'), cLat = lt ? lt.closest('.card') : null;
    var gridLama = cBuntu.parentNode, cCara = $$('.card', gridLama).filter(function (c) { return c !== cBuntu; })[0];
    var dua_ = d.createElement('div'); dua_.className = 'u2r-dua';
    var k1 = d.createElement('div'), k2 = d.createElement('div'); k1.className = k2.className = 'u2r-kolom';
    /* Kiri (lebar): Latihan terbaru lalu Jawaban homework. Kanan: Partai lawan bot lalu Perlu dibantu (ringkas).
       Di HP urutannya sama: Latihan, Homework, Partai, Perlu dibantu (paling jarang diperiksa, catatan Rahma 19 Des). */
    if (cLat) { cLat.id = 'u2rLatK'; k1.appendChild(cLat); } cHasil.id = 'u2rHasilK'; k1.appendChild(cHasil);
    var cP = d.createElement('div'); cP.className = 'card'; cP.id = 'u2rPartaiK';
    cP.innerHTML = kartuKepala('Partai lawan bot', '', '<button class="u2r-tautan" type="button" data-s2="partai">Buka ↗</button>') + '<div id="u2rPartai" class="load">Memuat…</div>';
    cBuntu.id = 'u2rBuntuK'; cBuntu.classList.add('u2r-kartu-ringkas');
    k2.appendChild(cP); k2.appendChild(cBuntu); dua_.appendChild(k1); dua_.appendChild(k2);
    sec.innerHTML = ''; sec.appendChild(kep); sec.appendChild(stat); sec.appendChild(dua_);
    if (cCara) { var ol = $('ol', cCara), det = d.createElement('details'); det.className = 'u2r-cara'; det.innerHTML = '<summary>' + ikon('info') + 'Cara pakai singkat</summary>'; if (ol) { ol.removeAttribute('style'); det.appendChild(ol); } sec.appendChild(det); }
    $('#u2rBeri').onclick = function () { W.dialogTugas(null); };
    cP.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s2="partai"], [data-pt]'); if (b && W.bukaSitus) W.bukaSitus(b, 'partai.html');
    });
  }
  function gambarStat() {
    var x = D(), r = x.ringkas || {}, aktifTugas = (x.tugas || []).filter(function (t) { return t.status !== 'Selesai'; }).length;
    $('#stat').innerHTML = [[r.aktif, 'Murid aktif 7 hari'], [r.soal, 'Soal dikerjakan 7 hari terakhir'], [r.murid, 'Murid terdaftar'], [aktifTugas, 'Tugas berjalan']]
      .map(function (s) { return '<div><b>' + esc(s[0] == null ? '–' : s[0]) + '</b><span>' + s[1] + '</span></div>'; }).join('');
    var n = new Date(); $('#u2rSapa').textContent = 'Selamat ' + sapaan() + ', ' + (x.pelatih.nama || 'Coach');
    $('#u2rTgl').textContent = HARI[n.getDay()] + ', ' + n.getDate() + ' ' + BULAN[n.getMonth()] + ' · ' + (r.murid || 0) + ' murid aktif';
    var nb = (x.buntu || []).length, a = $('#u2rBuntu'), t = $('#u2rTitik');
    if (a) { a.hidden = !nb; a.textContent = nb; } if (t) t.hidden = !nb;
  }
  /* Perlu dibantu: kartu ringkas, 3 murid dulu (jarang diperiksa, jangan memakan ruang); "Semua" membuka sisanya */
  var BUNTU_SEMUA = false, BUNTU_N = 3;
  function gambarBuntu() {
    var x = D(), M = petaM(), L = x.buntu || [], c = $('#buntu'), card = c.closest('.card'), h = $('h3', card);
    if (h && !$('.u2r-kartu-kepala', card)) h.outerHTML = kartuKepala('Perlu dibantu', '7 hari terakhir', '<span class="u2r-jml" id="u2rBuntuJ"></span><button class="u2r-tautan" type="button" id="u2rBuntuS"></button>');
    var j = $('#u2rBuntuJ'); if (j) { j.textContent = L.length + ' murid'; j.hidden = !L.length; }
    var tb = $('#u2rBuntuS'); if (tb) { tb.hidden = L.length <= BUNTU_N; tb.textContent = BUNTU_SEMUA ? 'Ringkas' : 'Semua'; tb.onclick = function () { BUNTU_SEMUA = !BUNTU_SEMUA; gambarBuntu(); }; }
    var V = BUNTU_SEMUA ? L : L.slice(0, BUNTU_N);
    c.className = ''; c.innerHTML = V.length ? '<ul class="u2r-baris u2r-ringkas">' + V.map(function (b) {
      var tanda = /^Akurasi/.test(b.alasan) ? 'Sulit' : /jawaban/i.test(b.alasan) ? 'Lihat jawaban' : '';
      return '<li data-m="' + esc(b.id) + '" role="button" tabindex="0">' + av(M[b.id], b.nama) + '<div class="u2r-tx"><b>' + esc(b.nama) + '</b>' + (tanda ? '<span class="u2r-tanda bad">' + tanda + '</span>' : '') + '<small>' + esc(b.alasan) + '</small></div>' + ikon('kanan', 'u2r-chev') + '</li>';
    }).join('') + '</ul>' + (!BUNTU_SEMUA && L.length > BUNTU_N ? '<p class="u2r-lagi small muted">+' + (L.length - BUNTU_N) + ' murid lagi</p>' : '') : '<div class="empty small">Tidak ada. Semua murid berjalan baik.</div>';
  }
  var HASIL_SEMUA = false;
  function gambarHasil() {
    var x = D(), M = petaM(), L = x.hasil || [], c = $('#hasil'), card = c.closest('.card'), h = $('h3', card);
    if (h && !$('.u2r-kartu-kepala', card)) h.outerHTML = kartuKepala('Jawaban homework terbaru', '', '<button class="u2r-tautan" type="button" id="u2rHasilS"></button>');
    var tb = $('#u2rHasilS'); if (tb) { tb.hidden = L.length <= 6; tb.textContent = HASIL_SEMUA ? 'Ringkas' : 'Semua'; tb.onclick = function () { HASIL_SEMUA = !HASIL_SEMUA; gambarHasil(); }; }
    var V = HASIL_SEMUA ? L : L.slice(0, 6);
    c.className = ''; c.innerHTML = V.length ? '<ul class="u2r-baris">' + V.map(function (r) {
      return '<li data-d="' + esc(r.id) + '|' + esc(r.kode) + '|' + esc(r.nama) + '|' + esc(r.waktu) + '" role="button" tabindex="0">' + av(M[r.id], r.nama) +
        '<div class="u2r-tx"><b>' + esc(r.nama) + '</b><small>' + esc(String(r.kode).toUpperCase()) + ' ' + esc(r.judul) + '</small></div>' +
        '<div class="u2r-ang"><b>' + esc(r.M) + '/' + esc(r.n) + '</b><small>' + kapan(r.waktu) + '</small></div></li>';
    }).join('') + '</ul>' : '<div class="empty">Belum ada jawaban homework. Muncul setelah murid menyelesaikan satu set puzzle.</div>';
  }
  /* Latihan terbaru: kartu UTAMA beranda (paling sering diperiksa Rahma), 8 sesi dulu, "Semua" = 15 sesi dari server */
  var LAT_SEMUA = false, LAT_N = 8;
  function gambarLat() {
    var c = $('#latTerbaru'); if (!c) return;
    var card = c.closest('.card'), h = $('h3', card), ket = $('p.small', card);
    if (h && !$('.u2r-kartu-kepala', card)) h.outerHTML = kartuKepala('Latihan terbaru', '', '<button class="u2r-tautan" type="button" id="u2rLatS"></button>');
    if (ket) ket.remove();
    var x = D(), M = petaM(), L = x.latihan || [];
    var tb = $('#u2rLatS'); if (tb) { tb.hidden = L.length <= LAT_N; tb.textContent = LAT_SEMUA ? 'Ringkas' : 'Semua'; tb.onclick = function () { LAT_SEMUA = !LAT_SEMUA; gambarLat(); }; }
    c.className = ''; c.innerHTML = L.length ? '<ul class="u2r-baris">' + (LAT_SEMUA ? L : L.slice(0, LAT_N)).map(function (s) {
      var ak = s.n ? Math.round(s.M / s.n * 100) : 0, mn = W.menitAktif ? W.menitAktif(s) : Math.max(1, Math.round((s.detik || 0) / 60));
      return '<li data-sl="' + esc(s.id) + '|' + esc(s.mulai) + '|' + esc(s.nama || '') + '" role="button" tabindex="0">' + av(M[s.id], s.nama) +
        '<div class="u2r-tx"><b>' + esc(s.nama) + '</b><small>Sesi Latihan · ' + esc(s.n) + ' soal · ' + mn + ' menit · ' + kapan(s.mulai) + '</small></div>' +
        '<div class="u2r-ang"><b>' + ak + '%</b><small>akurasi</small></div></li>';
    }).join('') + '</ul>' : '<div class="empty">Belum ada soal Latihan baru-baru ini.</div>';
  }
  /* kartu Partai lawan bot: 4 partai terbaru dari aksi partaiPelDaftar (token Ruang diterima Worker) */
  function avBot(slug) { return situs() + (slug === 'pino' || slug === 'kudi' ? 'maskot/' + slug + '.svg' : 'bot/avatar/' + slug + '.webp'); }
  function namaBot(slug) { return String(slug || '').split('-').map(function (k) { return k.charAt(0).toUpperCase() + k.slice(1); }).join(' '); }
  function gambarPartai() {
    var c = $('#u2rPartai'); if (!c) return;
    if (PARTAI_D !== D()) {
      PARTAI_D = D(); PARTAI = null; c.className = 'load'; c.textContent = 'Memuat…';
      if (!W.API_URL || !W.TP) { c.className = ''; c.innerHTML = '<div class="empty small">Buka daftar partai lewat tautan di atas.</div>'; return; }
      fetch(W.API_URL, { method: 'POST', body: JSON.stringify({ aksi: 'partaiPelDaftar', tp: W.TP }) }).then(function (r) { return r.json(); })
        .then(function (j) { PARTAI = j && j.ok ? j.partai || [] : 'galat'; gambarPartai(); }, function () { PARTAI = 'galat'; gambarPartai(); });
      return;
    }
    if (PARTAI === null) return;
    c.className = '';
    if (PARTAI === 'galat') { c.innerHTML = '<div class="empty small">Daftar partai belum bisa dimuat. Buka lewat tautan di atas.</div>'; return; }
    var HS = { menang: ['M', 'menang'], kalah: ['K', 'kalah'], remis: ['S', 'seri'] };
    c.innerHTML = PARTAI.length ? '<ul class="u2r-baris">' + PARTAI.slice(0, 4).map(function (p) {
      var h = HS[p.hasil] || ['?', 'seri'];
      return '<li data-pt="' + esc(p.id) + '" role="button" tabindex="0"><span class="u2r-hasil"><img alt="" src="' + esc(avBot(p.bot)) + '" loading="lazy"><span class="u2-hasil u2-hasil--' + h[1] + '">' + h[0] + '</span></span>' +
        '<div class="u2r-tx"><b>' + esc(p.nama || p.id_murid || 'Murid') + '</b><small>vs ' + esc(namaBot(p.bot)) + ' (' + esc(p.rating_bot) + ') · ' + Math.ceil((p.langkah || 0) / 2) + ' langkah · ' + kapan(p.waktu) + '</small></div>' + ikon('kanan', 'u2r-chev') + '</li>';
    }).join('') + '</ul>' : '<div class="empty small">Belum ada partai melawan bot.</div>';
  }
  if (ASLI.beranda) W.beranda = function () {
    if (!$('.u2r-dua')) return ASLI.beranda.apply(this, arguments);
    gambarStat(); gambarBuntu(); gambarHasil(); gambarLat(); gambarPartai();
  };
  if (ASLI.berandaLat) W.berandaLat = function () { if ($('.u2r-dua')) gambarLat(); else ASLI.berandaLat.apply(this, arguments); };

  /* ---------- 5. murid ---------- */
  if (ASLI.daftarMurid) W.daftarMurid = function () {
    var x = D(); if (!x) return;
    var fk = $('#fKelas'), k = fk.value, q = $('#fCari').value.toLowerCase(), M = x.murid || [];
    var non = M.filter(function (m) { return m.status === 'Nonaktif'; }).length, sub = $('#u2rSub-murid');
    if (sub) sub.textContent = M.length + ' murid' + (non ? ' · ' + non + ' nonaktif' : '');
    var chip = $('#u2rKelasChip');
    if (!chip) { chip = d.createElement('div'); chip.id = 'u2rKelasChip'; chip.className = 'u2r-chip'; chip.setAttribute('role', 'group'); chip.setAttribute('aria-label', 'Saring kelas');
      var r = $('#murid .u2r-cari'); r.parentNode.insertBefore(chip, r.nextSibling);
      chip.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; fk.value = b.dataset.k; W.daftarMurid(); }; }
    chip.innerHTML = [['', 'Semua', M.length]].concat((x.kelas || []).map(function (c) { return [c.nama, c.nama, M.filter(function (m) { return m.kelas === c.nama; }).length]; }))
      .filter(function (c) { return c[0] === '' || c[2]; }).map(function (c) { return '<button type="button" data-k="' + esc(c[0]) + '" aria-pressed="' + (c[0] === k) + '">' + esc(c[1]) + ' ' + c[2] + '</button>'; }).join('');
    var L = M.filter(function (m) { return (!k || m.kelas === k) && (!q || ((m.nama || '') + ' ' + (m.namaLengkap || '') + ' ' + (m.kode || '') + ' ' + m.id).toLowerCase().indexOf(q) > -1); });
    $('#daftarMurid').innerHTML = L.length ? '<ul class="u2r-baris">' + L.map(function (m) {
      var st = m.status === 'Nonaktif' ? '<span class="u2r-tanda bad">Nonaktif</span>' : m.pin ? '' : '<span class="u2r-tanda">Belum masuk</span>';
      var g = typeof W.grupNama === 'function' ? W.grupNama(m) : '';
      return '<li data-m="' + esc(m.id) + '">' + av(m) + '<div class="u2r-tx"><b>' + esc(m.nama) + '</b>' + st + '<small>' + esc(m.kelas) + (g && g !== '–' ? ' · ' + g : '') + '</small></div>' +
        '<div class="u2r-ang"><b>' + esc(m.rating) + '</b><small>' + lalu(m.terakhir) + '</small></div>' + ikon('kanan', 'u2r-chev') + '</li>';
    }).join('') + '</ul>' : '<div class="empty">' + (M.length ? 'Tidak ada murid yang cocok.' : 'Belum ada murid. Klik "Tambah murid".') + '</div>';
  };

  /* ---------- 6. tugas ---------- */
  if (ASLI.gambarTugas) W.gambarTugas = function () {
    var x = D(); if (!x || typeof W.petaPuzzle !== 'function') return ASLI.gambarTugas.apply(this, arguments);
    var P = W.petaPuzzle(), A = x.tugas.filter(function (t) { return t.status !== 'Selesai'; }), R = x.tugas.length - A.length, V = W.TG_SEMUA ? x.tugas : A;
    var sub = $('#u2rSub-tugas'); if (sub) sub.textContent = A.length + ' tugas aktif' + (R ? ' · ' + R + ' sudah ditinjau' : '') + '. Ketuk baris untuk melihat jawaban murid, lalu "Sudah ditinjau".';
    var bar = R ? '<label class="chk small" style="justify-content:flex-end"><input type="checkbox" id="tSemua"' + (W.TG_SEMUA ? ' checked' : '') + '> Tampilkan yang sudah ditinjau</label>' : '';
    $('#tDaftar').innerHTML = bar + (V.length ? '<ul class="u2r-baris u2r-tugas">' + V.map(function (t) {
      var p = P[t.kode] || { kode: t.kode, judul: '', soal: '' }, pc = t.dari ? Math.round(t.selesai / t.dari * 100) : 0, sdh = t.status === 'Selesai', siap = !sdh && t.dari > 0 && t.selesai >= t.dari;
      return '<li data-tg="' + esc(t.id) + '" role="button" tabindex="0" aria-label="Tinjau tugas ' + esc(t.namaTarget) + '"' + (sdh ? ' class="sdh"' : '') + '><div class="u2r-tx" style="flex:1 1 260px"><b>' + esc(t.namaTarget) + '</b><span class="u2r-tanda">' + esc(t.jenis) + '</span>' +
        (siap ? '<span class="u2r-tanda ok">Siap ditinjau</span>' : '') + '<small>' + W.labelPuzzle(p) + '</small><small>' + kapan(t.waktu) + (t.pemberi ? ' · oleh ' + esc(String(t.pemberi).split(' (')[0]) : '') + (t.catatan ? ' · ' + esc(t.catatan) : '') + '</small></div>' +
        '<div class="u2r-maju"><div class="u2-bilah"><i style="width:' + pc + '%"></i></div><small class="muted">' + t.selesai + ' dari ' + t.dari + ' murid selesai</small></div>' +
        '<div class="u2r-aksi">' + (sdh ? '<button class="btn" data-ts="' + esc(t.id) + '" data-on="0">Buka lagi</button>' : '<button class="btn pri" data-ts="' + esc(t.id) + '" data-on="1">' + ikon('cek') + 'Sudah ditinjau</button>') +
        '<button class="btn warn" data-bt="' + esc(t.id) + '">Batalkan</button></div>' + ikon('kanan', 'u2r-chev') + '</li>';
    }).join('') + '</ul>' : '<div class="empty">' + (x.tugas.length ? 'Semua tugas sudah ditinjau. Ketuk "Beri tugas" untuk tugas baru.' : 'Belum ada tugas aktif. Ketuk "Beri tugas".') + '</div>');
  };

  /* ---------- 6b. tinjau tugas: SATU BARIS PENUH bisa diketuk (catatan Rahma 19 Des) ----------
     Satu murid  -> langsung jawaban per soal (puzzle) atau panel murid (Latihan).
     Grup/Kelas  -> daftar murid penerima; ketuk murid = jawabannya, dengan tombol kembali ke daftar.
     Tombol di dalam baris (Sudah ditinjau, Batalkan) tetap berjalan sendiri dan tidak membuka tinjauan. */
  function penerima(t) {
    var x = D();
    if (t.jenis === 'Murid') return [t.target];
    if (t.jenis === 'Grup') { var g = (x.grup || []).filter(function (g) { return g.id === t.target; })[0]; return g ? g.anggota.slice() : []; }
    return (x.murid || []).filter(function (m) { return m.kelas === t.target && m.status !== 'Nonaktif'; }).map(function (m) { return m.id; });
  }
  /* hasil set puzzle terbaru murid untuk tugas ini (sejak tugas diberikan) dari D.hasil (80 terbaru, jadi bisa tidak lengkap) */
  function hasilTugas(t, id) {
    var w = new Date(t.waktu).getTime() || 0, kd = String(t.kode).toLowerCase();
    return (D().hasil || []).filter(function (r) { return r.id === id && String(r.kode).toLowerCase() === kd && (new Date(r.waktu).getTime() || 0) >= w; })[0] || null;
  }
  function tombolKembali(id) {
    var mi = $('#mIsi'); if (!mi || $('.u2r-kembali', mi)) return;
    var b = d.createElement('button'); b.type = 'button'; b.className = 'btn u2r-kembali'; b.innerHTML = ikon('kanan', 'u2r-balik') + '<span>Kembali ke tugas</span>';
    b.onclick = function () { tinjauTugas(id); };
    mi.insertBefore(b, mi.firstChild);
  }
  function bukaJawaban(t, idM, kembali) {
    var m = petaM()[idM] || { nama: idM }, lat = /^lat:/i.test(t.kode);
    if (lat) return latTugas(t, idM, kembali);
    if (typeof W.detailJawaban !== 'function') return; W.detailJawaban(idM, String(t.kode).toUpperCase(), m.nama);
    if (kembali) tombolKembali(t.id);
  }
  /* Tugas Latihan: langsung sesi Latihan murid pada topik itu sejak tugas diberikan (bukan profil panjang, catatan Rahma 19 Des) */
  function latTugas(t, idM, kembali) {
    var m = petaM()[idM] || { nama: idM }, q = String(t.kode).split(':'), rak = q[1], target = Number(q[2]) || 10;
    var w = new Date(t.waktu).getTime() || 0, nmRak = typeof W.namaRak === 'function' ? W.namaRak(rak) : rak;
    W.modal('<div class="u2r-lattg"><h2>' + esc(m.nama) + ' · Latihan ' + esc(nmRak) + '</h2><p class="small muted" id="u2rLtRingkas">Memuat sesi Latihan…</p><div id="u2rLtIsi" class="load">Memuat…</div>' +
      '<div class="u2r-aksi mt"><button class="btn" type="button" id="u2rLtProfil">' + ikon('orang') + '<span>Profil lengkap murid</span></button></div></div>');
    if (kembali) tombolKembali(t.id);
    $('#u2rLtProfil').onclick = function () { if (typeof W.panelMurid === 'function') W.panelMurid(idM); };
    function tampil(L) {
      var isi = $('#u2rLtIsi'), rk = $('#u2rLtRingkas'); if (!isi) return;
      var beda = {}, benar = 0, n = 0;
      var S = (L || []).filter(function (s) { return (s.mulaiMs || new Date(s.mulai).getTime()) >= w - 6e4 && (s.soal || []).some(function (x) { return x.rak === rak; }); });
      S.forEach(function (s) { s.soal.forEach(function (x) { if (x.rak !== rak || (new Date(x.waktu).getTime() || 0) < w) return; if (!beda[x.id]) { beda[x.id] = 1; n++; if (x.hasil === 'Benar sendiri') benar++; } }); });
      rk.textContent = Math.min(n, target) + ' dari ' + target + ' soal ' + nmRak + ' dikerjakan sejak tugas diberikan (' + kapan(t.waktu) + ')' + (n ? ' · ' + Math.round(benar / n * 100) + '% benar sendiri' : '');
      isi.className = '';
      isi.innerHTML = S.length ? '<ul class="u2r-baris" id="u2rLtSesi">' + S.map(function (s) {
        var k = s.soal.filter(function (x) { return x.rak === rak; }), b = k.filter(function (x) { return x.hasil === 'Benar sendiri'; }).length;
        return '<li data-sl="' + esc(idM) + '|' + esc(s.mulai) + '|' + esc(m.nama) + '" role="button" tabindex="0">' + av(petaM()[idM], m.nama) +
          '<div class="u2r-tx"><b>Sesi ' + kapan(s.mulai) + '</b><small>' + k.length + ' soal ' + esc(nmRak) + (s.n > k.length ? ' (dari ' + s.n + ' soal sesi)' : '') + ' · ' + (W.menitAktif ? W.menitAktif(s) : Math.max(1, Math.round((s.detik || 0) / 60))) + ' menit</small></div>' +
          '<div class="u2r-ang"><b>' + (k.length ? Math.round(b / k.length * 100) : 0) + '%</b><small>benar sendiri</small></div>' + ikon('kanan', 'u2r-chev') + '</li>';
      }).join('') + '</ul>' : '<div class="empty small">Belum ada soal ' + esc(nmRak) + ' yang dikerjakan sejak tugas ini diberikan.</div>';
      var ul = $('#u2rLtSesi'); if (ul) ul.addEventListener('click', function (e) {
        if (!e.target.closest('[data-sl]')) return;
        setTimeout(function () {   // bukaSesiLat (penangan lama [data-sl]) mengganti isi jendela; pasang tombol kembali ke daftar sesi ini
          var mi = $('#mIsi'); if (!mi || $('.u2r-kembali', mi)) return;
          var bk = d.createElement('button'); bk.type = 'button'; bk.className = 'btn u2r-kembali'; bk.innerHTML = ikon('kanan', 'u2r-balik') + '<span>Kembali</span>';
          bk.onclick = function () { latTugas(t, idM, kembali); }; mi.insertBefore(bk, mi.firstChild);
        }, 0);
      });
    }
    if (typeof W.run === 'function') W.run('latihan', [idM], function (L) { tampil(L); });
  }
  function tinjauTugas(id) {
    var x = D(); if (!x) return;
    var t = (x.tugas || []).filter(function (t) { return String(t.id) === String(id); })[0]; if (!t) return;
    var ids = penerima(t), lat = /^lat:/i.test(t.kode), M = petaM();
    if (t.jenis === 'Murid' && ids.length === 1) return bukaJawaban(t, ids[0], false);
    var p = (typeof W.petaPuzzle === 'function' ? W.petaPuzzle()[t.kode] : null) || { kode: t.kode, judul: '', soal: '' };
    var sdh = t.status === 'Selesai';
    var baris = ids.map(function (i) {
      var m = M[i] || { nama: i }, h = lat ? null : hasilTugas(t, i);
      return '<li data-tgm="' + esc(i) + '" role="button" tabindex="0">' + av(M[i], m.nama) + '<div class="u2r-tx"><b>' + esc(m.nama) + '</b>' +
        (h ? '<span class="u2r-tanda ok">Selesai</span>' : '') + '<small>' + (h ? esc(h.M) + '/' + esc(h.n) + ' benar sendiri · ' + kapan(h.waktu) : lat ? 'Lihat sesi Latihan murid' : 'Lihat jawaban per soal') + '</small></div>' + ikon('kanan', 'u2r-chev') + '</li>';
    }).join('');
    W.modal('<div class="u2r-tinjau"><h2>Tinjau tugas</h2><p class="small">' + (W.labelPuzzle ? W.labelPuzzle(p) : esc(t.kode)) + '</p>' +
      '<p class="small muted">' + esc(t.jenis) + ' ' + esc(t.namaTarget) + ' · ' + t.selesai + ' dari ' + t.dari + ' murid selesai · diberikan ' + kapan(t.waktu) + (t.catatan ? ' · ' + esc(t.catatan) : '') + '</p>' +
      (ids.length ? '<ul class="u2r-baris" id="u2rTgM">' + baris + '</ul>' : '<div class="empty small">Tidak ada murid penerima yang bisa kamu lihat.</div>') +
      '<div class="u2r-aksi mt">' + (sdh ? '<button class="btn" data-ts="' + esc(t.id) + '" data-on="0">Buka lagi</button>' : '<button class="btn pri" data-ts="' + esc(t.id) + '" data-on="1">' + ikon('cek') + 'Sudah ditinjau</button>') + '</div></div>');
    var ul = $('#u2rTgM'); if (ul) ul.addEventListener('click', function (e) { var li = e.target.closest('[data-tgm]'); if (li) bukaJawaban(t, li.dataset.tgm, true); });
    var ts = $('.u2r-tinjau [data-ts]'); if (ts) ts.addEventListener('click', function () { setTimeout(function () { $('#modal').classList.remove('on'); }, 0); });
  }
  W.u2rTinjauTugas = tinjauTugas;
  d.addEventListener('click', function (e) {
    var li = e.target.closest('#tDaftar li[data-tg]'); if (!li || e.target.closest('button, a, input, label, select')) return;
    tinjauTugas(li.dataset.tg);
  });
  /* Enter/Spasi pada baris yang bisa diketuk (role=button) = klik */
  d.addEventListener('keydown', function (e) {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.matches || !e.target.matches('.u2r-baris > li[role="button"]')) return;
    e.preventDefault(); e.target.click();
  });

  /* ---------- 6c. panel murid: homework dulu, Rapor per tema ringkas (catatan Rahma 19 Des) ----------
     Rapor per tema bisa puluhan baris; tampilkan 5 tema terlemah dulu (sudah diurutkan dari akurasi terendah),
     sisanya lewat tombol. Kartu "Set yang dikerjakan" (homework) dipindah ke atas kartu Latihan. */
  var RAPOR_N = 5;
  function ringkasRapor() {
    var pl = $('#pLat'); if (!pl) return;
    var h = $$('h3', pl).filter(function (x) { return /Rapor per tema/.test(x.textContent); })[0];
    var tb = h && $$('table', pl).filter(function (x) { return h.compareDocumentPosition(x) & 4; })[0];
    if (!tb || tb.dataset.u2r) return;
    tb.dataset.u2r = '1';
    var tr = $$('tr', tb).filter(function (r) { return !$('th', r); }); if (tr.length <= RAPOR_N) return;
    var buka = false, b = d.createElement('button'); b.type = 'button'; b.className = 'u2r-tautan u2r-rapor-s';
    function atur() { tr.forEach(function (r, i) { r.hidden = !buka && i >= RAPOR_N; }); b.textContent = buka ? 'Ringkas (5 tema terlemah)' : 'Tampilkan semua tema (' + tr.length + ')'; }
    b.onclick = function () { buka = !buka; atur(); }; atur();
    tb.parentNode.insertBefore(b, tb.nextSibling);
    var p = h.nextElementSibling; if (p && p.tagName === 'P') p.textContent = '5 tema terlemah dulu. Merah = perlu diasah, hijau = sudah kuat. Tema dengan minimal 3 soal diberi warna.';
  }
  if (typeof W.kartuLat === 'function') { var kartuLatA = W.kartuLat; W.kartuLat = function () { var r = kartuLatA.apply(this, arguments); setTimeout(ringkasRapor, 0); return r; }; }
  if (typeof W.panelMurid === 'function') {
    var panelA = W.panelMurid;
    W.panelMurid = function (id) {
      var r = panelA.apply(this, arguments);
      var set = $('#pSet'), lat = $('#pLat'), cs = set && set.closest('.card'), cl = lat && lat.closest('.card');
      if (cs && cl && cs.parentNode === cl.parentNode && cs.nextElementSibling !== cl) {
        cl.parentNode.insertBefore(cs, cl);
        var h = $('h3', cs); if (h) h.textContent = 'Homework yang dikerjakan';
      }
      kartuBelajar(id, cs || cl);
      return r;
    };
  }

  /* ---------- 6d. Belajar: kemajuan pelajaran Kudi (permintaan Rahma 24 Des) ----------
     Data: aksi `belajarPel` ({id, t, k: {'materi/pelajaran': bintang}}) + pelajaran/daftar.json di situs (urutan dan judul materi).
     Dimuat saat halaman Belajar atau panel murid dibuka, sekali per "Segarkan data" (objek D baru). */
  var LEVEL_BLJ = ['Starter', 'Beginner', 'Intermediate', 'Advanced', 'Elite'];   // urutan kelas, sama dengan LEVEL di pelajaran.js
  var BLJ = null, BLJ_D = null, BLJ_F = '', SEMINGGU = 7 * 864e5;
  function muatBelajar() {
    if (BLJ_D === D() && BLJ) return BLJ;
    BLJ_D = D();
    var daftar = fetch(situs() + 'pelajaran/daftar.json').then(function (r) { return r.json(); });
    var maju = fetch(W.API_URL, { method: 'POST', body: JSON.stringify({ aksi: 'belajarPel', tp: W.TP }) }).then(function (r) { return r.json(); });
    BLJ = Promise.all([daftar, maju]).then(function (a) {
      if (!a[1].ok) throw new Error('belajarPel');
      var dari = {}; a[1].murid.forEach(function (m) { dari[m.id] = m; });
      var materi = a[0].materi.filter(function (m) { return m.pel; });
      materi.forEach(function (m) { m.level = m.level || a[0].level; });   // daftar.json lama di cache browser: satu level untuk semua
      return { materi: materi, level: LEVEL_BLJ.filter(function (l) { return materi.some(function (x) { return x.level === l; }); }), dari: dari };
    });
    BLJ.catch(function () { BLJ = null; });   // gagal: dicoba lagi saat halaman dibuka lagi
    return BLJ;
  }
  /* ringkasan satu murid. Angkanya (tamat, kini, rinci) hanya untuk SATU level: level kelasnya, atau level berikutnya bila yang itu tamat;
     sama dengan levelMurid() di pelajaran.js. semua = rincian tiap level untuk dialog. */
  function hitungBelajar(b, id) {
    var m = b.dari[id], k = (m && m.k) || {}, kelas = LEVEL_BLJ.indexOf((petaM()[id] || {}).kelas);
    var semua = b.materi.map(function (x) {
      var bt = x.pel.map(function (p) { return k[x.id + '/' + p] || 0; }), n = bt.filter(Boolean).length, beres = n === x.pel.length;
      return { x: x, bt: bt, n: n, beres: beres };
    });
    var isi = function (l) { return semua.filter(function (r) { return r.x.level === l; }); };
    var kiniDari = function (l) { return isi(l).filter(function (r) { return !r.beres; })[0]; };
    var sampai = b.level.filter(function (l) { return LEVEL_BLJ.indexOf(l) <= kelas; }), mulai = Math.max(0, sampai.length - 1);
    var level = b.level.slice(mulai).filter(kiniDari)[0] || b.level[b.level.length - 1];
    var rinci = isi(level), kini = kiniDari(level), tamat = rinci.filter(function (r) { return r.beres; }).length;
    var st = !m ? 'belum' : !kini ? 'tamat' : Date.now() - m.t < SEMINGGU ? 'aktif' : 'berhenti';
    return { t: m ? m.t : 0, level: level, semua: semua, rinci: rinci, tamat: tamat, kini: kini, st: st };
  }
  var BLJ_ST = { aktif: ['Aktif minggu ini', ''], berhenti: ['Berhenti 7 hari+', 'bad'], belum: ['Belum mulai', ''], tamat: ['Tamat', 'ok'] };
  function posisiBelajar(h) {
    return h.st === 'belum' ? 'Belum membuka menu Belajar' : h.st === 'tamat' ? 'Semua materi selesai'
      : h.level + ' ' + h.kini.x.no + ': ' + esc(h.kini.x.judul.id) + ' · ' + h.kini.n + ' dari ' + h.kini.x.pel.length + ' pelajaran';
  }
  /* satu ruas = satu materi: emas penuh = selesai, emas muda = sedang dikerjakan */
  function ruasBelajar(h) {
    return '<div class="u2r-ruas" role="img" aria-label="' + h.tamat + ' dari ' + h.rinci.length + ' materi selesai">' +
      h.rinci.map(function (r) { return '<i class="' + (r.beres ? 'ya' : r.n ? 'kini' : '') + '"></i>'; }).join('') + '</div>';
  }
  function pasangBelajar() {
    if (d.getElementById('belajar')) return;
    var sec = d.createElement('section'), sesudah = d.getElementById('murid'); sec.id = 'belajar';
    sec.innerHTML = '<div class="u2r-stat" id="u2rBjStat"></div><div class="u2r-chip" id="u2rBjChip" role="group" aria-label="Saring kemajuan"></div><div class="card"><div id="u2rBjIsi" class="load">Memuat…</div></div>';
    sesudah.parentNode.insertBefore(sec, sesudah.nextSibling);
    $('#u2rBjChip').onclick = function (e) { var b = e.target.closest('button'); if (b) { BLJ_F = b.dataset.f; gambarBelajar(); } };
    $('#u2rBjIsi').addEventListener('click', function (e) { var li = e.target.closest('[data-bj]'); if (li) bukaBelajar(li.dataset.bj); });
  }
  function gambarBelajar() {
    var data = D(), c = $('#u2rBjIsi'); if (!data || !c) return;
    muatBelajar().then(function (b) {
      if (data !== D()) return;
      var L = (data.murid || []).filter(function (m) { return m.status !== 'Nonaktif'; }).map(function (m) { return { m: m, h: hitungBelajar(b, m.id) }; });
      var n = function (st) { return L.filter(function (x) { return x.h.st === st; }).length; }, mulai = L.length - n('belum');
      var rata = mulai ? L.reduce(function (a, x) { return a + x.h.tamat; }, 0) / mulai : 0;
      $('#u2rSub-belajar').textContent = b.level.map(function (l) { return l + ' ' + b.materi.filter(function (x) { return x.level === l; }).length + ' materi'; }).join(' · ') + '. Ketuk nama untuk melihat bintang tiap materi.';
      $('#u2rBjStat').innerHTML = [[mulai + '/' + L.length, 'Murid sudah mulai'], [n('aktif'), 'Aktif minggu ini'], [n('berhenti'), 'Berhenti 7 hari+'], [rata.toFixed(1).replace('.', ','), 'Rata-rata materi selesai']]
        .map(function (s) { return '<div><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join('');
      $('#u2rBjChip').innerHTML = [['', 'Semua', L.length]].concat(Object.keys(BLJ_ST).map(function (k) { return [k, BLJ_ST[k][0], n(k)]; }))
        .filter(function (x) { return x[2] || x[0] === BLJ_F; }).map(function (x) { return '<button type="button" data-f="' + x[0] + '" aria-pressed="' + (x[0] === BLJ_F) + '">' + x[1] + ' ' + x[2] + '</button>'; }).join('');
      var V = L.filter(function (x) { return !BLJ_F || x.h.st === BLJ_F; }).sort(function (a, b2) { return b2.h.t - a.h.t || String(a.m.nama).localeCompare(b2.m.nama); });
      c.className = ''; c.innerHTML = V.length ? '<ul class="u2r-baris u2r-belajar">' + V.map(function (x) {
        var m = x.m, h = x.h, tanda = h.st === 'berhenti' || h.st === 'tamat' ? '<span class="u2r-tanda ' + BLJ_ST[h.st][1] + '">' + BLJ_ST[h.st][0] + '</span>' : '';
        return '<li data-bj="' + esc(m.id) + '" role="button" tabindex="0" class="' + h.st + '">' + av(m) + '<div class="u2r-tx"><b>' + esc(m.nama) + '</b>' + tanda + '<small>' + esc(m.kelas) + ' · ' + posisiBelajar(h) + '</small></div>' +
          '<div class="u2r-bjm">' + ruasBelajar(h) + '</div><div class="u2r-ang"><b>' + h.tamat + '/' + h.rinci.length + '</b><small>' + (h.t ? kapan(h.t) : '–') + '</small></div>' + ikon('kanan', 'u2r-chev') + '</li>';
      }).join('') + '</ul>' : '<div class="empty">Tidak ada murid di kelompok ini.</div>';
    }).catch(function () { c.className = ''; c.innerHTML = '<div class="empty">Kemajuan Belajar belum bisa dimuat. Ketuk "Segarkan data", lalu coba lagi.</div>'; });
  }
  /* rincian satu murid: semua materi berurutan; tiap pelajaran satu bintang terbaik (piala = Latihan di akhir materi) */
  function bukaBelajar(id) {
    var m = petaM()[id]; if (!m) return;
    muatBelajar().then(function (b) {
      var h = hitungBelajar(b, id);
      $('#mIsi').innerHTML = '<div class="u2r-dlg-kepala">' + av(m) + '<div><h2>' + esc(m.nama) + ' · Belajar</h2><p>' + h.tamat + ' dari ' + h.rinci.length + ' materi ' + h.level + ' selesai' + (h.t ? ' · terakhir ' + kapan(h.t) : '') + '</p></div></div>' + ruasBelajar(h) +
        b.level.map(function (l) {
          /* level yang sedang dikerjakan, dan level lain yang sudah pernah disentuh */
          var R = h.semua.filter(function (r) { return r.x.level === l; });
          return l === h.level || R.some(function (r) { return r.n; }) ? '<h3 class="u2r-level">' + esc(l) + '</h3><ol class="u2r-materi">' + R.map(function (r) {
          var st = r.beres ? 'ya' : r === h.kini && h.t ? 'kini' : r.n ? 'kini' : '';
          return '<li class="' + st + '"><span class="u2r-no">' + (r.beres ? ikon('cek') : r.x.no) + '</span><div class="u2r-tx"><b>' + esc(r.x.judul.id) + '</b><small>' + (r.beres ? 'Selesai' : r.n ? r.n + ' dari ' + r.x.pel.length + ' pelajaran' : st ? 'Berikutnya' : 'Belum') + '</small></div>' +
            '<div class="u2r-bt">' + r.bt.map(function (n, i) { return '<span class="' + (n ? 'ya' : '') + '" title="' + (i === r.bt.length - 1 ? 'Latihan' : 'Pelajaran ' + (i + 1)) + ': ' + (n ? n + ' dari 3 bintang' : 'belum') + '">' + ikon(i === r.bt.length - 1 ? 'piala' : 'bintang') + (n || '–') + '</span>'; }).join('') + '</div></li>';
          }).join('') + '</ol>' : '';
        }).join('') + '<p class="u2r-kaki">' + ikon('bintang') + ' pelajaran · ' + ikon('piala') + ' Latihan akhir materi. Angkanya bintang terbaik, paling tinggi 3.</p><button class="btn" type="button" id="u2rBjProfil">Profil lengkap</button>';
      $('#u2rBjProfil').onclick = function () { W.panelMurid(id); };
      $('#modal').classList.add('on'); W.scrollTo(0, 0);
    }, function () { if (W.toast) W.toast('Kemajuan Belajar belum bisa dimuat. Coba lagi.', true); });
  }
  /* kartu ringkas di panel murid, di atas homework */
  function kartuBelajar(id, sebelum) {
    if (!sebelum || $('#u2rBjK')) return;
    var k = d.createElement('div'); k.className = 'card mt'; k.id = 'u2rBjK';
    k.innerHTML = kartuKepala('Belajar', '', '<button class="u2r-tautan" type="button">Lihat bintang</button>') + '<div class="load">Memuat…</div>';
    sebelum.parentNode.insertBefore(k, sebelum); $('button', k).onclick = function () { bukaBelajar(id); };
    muatBelajar().then(function (b) { var h = hitungBelajar(b, id); k.lastChild.className = ''; k.lastChild.innerHTML = ruasBelajar(h) + '<p class="small muted">' + h.tamat + ' dari ' + h.rinci.length + ' materi ' + h.level + ' · ' + posisiBelajar(h) + '</p>'; },
      function () { k.remove(); });
  }

  /* ---------- 6e. Coach ECA (Admin): murid per coach (permintaan Rahma 26 Des) ----------
     Kerangka halaman dibuat di sini; isi dan logika ada di coach.js (+ coach.css), dimuat malas saat tab dibuka pertama kali.
     Dokumen: docs/coach-eca/README.md. */
  var COACH_MUAT = null;
  function pasangCoach() {
    if (d.getElementById('coach')) return;
    var sec = d.createElement('section'), sebelum = d.getElementById('pelatih'); sec.id = 'coach';
    sec.innerHTML = '<div class="u2r-stat u2c-stat" id="u2cStat"></div><div class="u2c-grid"><aside class="u2c-kiri"><div class="u2c-cari" id="u2cCariWrap" hidden>' +
      '<input id="u2cCariCoach" type="search" placeholder="Cari coach" aria-label="Cari coach"></div><ul class="u2r-baris u2c-daftar" id="u2cDaftar"></ul></aside><div class="u2c-kanan" id="u2cRinci"></div></div>';
    sebelum.parentNode.insertBefore(sec, sebelum);
  }
  function muatCoach() {
    if (W.ECA_COACH) return Promise.resolve();
    if (!COACH_MUAT) COACH_MUAT = new Promise(function (ok, gagal) {
      var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = dasar + 'ui2/coach.css'; d.head.appendChild(l);
      var j = d.createElement('script'); j.src = dasar + 'ui2/coach.js'; j.onload = ok; j.onerror = function () { COACH_MUAT = null; gagal(); }; d.head.appendChild(j);
    });
    return COACH_MUAT;
  }
  function bukaCoach() {
    var data = D(); if (!data || !data.pelatih || data.pelatih.peran !== 'Admin') return;
    muatCoach().then(function () { if (data === D() && W.TAB_AKTIF === 'coach') W.ECA_COACH.gambar(); }, function () { W.toast('Tab Coach ECA gagal dimuat. Segarkan halaman.', true); });
  }

  /* ---------- 7. dialog Beri tugas ---------- */
  var RAKJ = null;
  /* ---- 8. Daftar puzzle di dialog Beri tugas / Akses (permintaan Rahma 26 Des: pengelompokan tidak membingungkan coach) ----
     Tiga bagian berurutan: (1) "Homework materi" = set v2-<kode materi> dari Kurikulum v2 (pemutar_pr/homework_v2), dipecah per level;
     (2) "Puzzle tema" = set Latihan bertema; (3) "Homework kelas lama" = PR Kelas sebelum Kurikulum v2.
     Menggantikan W.pilihPuzzle/labelPuzzle/tagPuzzle lama (fungsi lama di mitra.html dan gas/pelatih/Halaman.html tetap sebagai cadangan). */
  var LV = ['Starter', 'Beginner', 'Intermediate', 'Advanced', 'Elite'];
  function adaV2(p) { return /^v2-/i.test(String(p.kode)); }
  function kodeTampil(p) { return String(p.kode).replace(/^v2-/i, '').toUpperCase(); }
  function judulBersih(p) {   // set bertema: pakai nama tema Inggris (judul lamanya masih Indonesia, mis. "Serangan Ganda")
    return p.rak === 'Tema' && p.tema && p.level ? p.tema + ', Level ' + p.level : String(p.judul || '').replace(/^Homework [A-Za-z0-9-]+:\s*/, '');
  }
  if (typeof W.labelPuzzle === 'function') {
    var labelAsli = W.labelPuzzle;
    W.labelPuzzle = function (p) {
      if (!p || p.lat || !adaV2(p)) return labelAsli.apply(this, arguments);
      return '<b>' + esc(kodeTampil(p)) + '</b> · ' + esc(judulBersih(p)) + ' · ' + esc(p.soal) + ' soal';
    };
  }
  if (typeof W.tagPuzzle === 'function') {
    var tagAsli = W.tagPuzzle;
    W.tagPuzzle = function (p) { return p && adaV2(p) ? '' : tagAsli.apply(this, arguments); };   // level sudah ada di judul grup
  }
  function grupPuzzle(p) {   // -> [urutan bagian, urutan dalam bagian, judul grup]
    if (adaV2(p)) return [0, Math.max(0, LV.indexOf(p.kelas)), 'Homework materi · ' + (p.kelas || 'Lainnya')];
    if (p.rak === 'PR Kelas') return [2, 0, 'Homework kelas lama · ' + (p.keluarga || 'Lainnya')];
    return [1, 0, 'Puzzle tema · ' + (p.keluarga || 'Lainnya') + (p.tema ? ' · ' + p.tema : '')];
  }
  if (typeof W.pilihPuzzle === 'function') W.pilihPuzzle = function (box, cari, sel, info, onUbah) {
    var x = D(), q = String(cari || '').toLowerCase(), grup = {}, daftar = [];
    (x && x.puzzle || []).forEach(function (p) {
      if (q && (p.kode + ' ' + kodeTampil(p) + ' ' + p.judul + ' ' + p.tema + ' ' + p.keluarga + ' ' + p.kelas).toLowerCase().indexOf(q) < 0) return;
      var g = grupPuzzle(p), k = g[2];
      if (!grup[k]) { grup[k] = { o: g[0] * 10 + g[1], j: k, p: [] }; daftar.push(grup[k]); }
      grup[k].p.push(p);
    });
    daftar.sort(function (a, b) { return a.o - b.o || (a.j < b.j ? -1 : 1); });
    box.innerHTML = daftar.length ? daftar.map(function (g) {
      return '<div class="gp"><b class="small muted">' + esc(g.j) + ' (' + g.p.length + ')</b>' + g.p.sort(function (a, b) { return a.kode < b.kode ? -1 : 1; }).map(function (p) {
        var i = info ? info(p) : '';
        return '<label class="chk pz"><input type="checkbox" value="' + esc(p.kode) + '"' + (sel[p.kode] ? ' checked' : '') + '> <span>' + W.labelPuzzle(p) + ' ' + W.tagPuzzle(p) + '</span>' + (i ? '<span class="ket">' + i + '</span>' : '') + '</label>';
      }).join('') + '</div>';
    }).join('') : '<div class="empty small">Tidak ada puzzle yang cocok.</div>';
    box.onchange = function (e) { var c = e.target; if (c.type === 'checkbox') { if (c.checked) sel[c.value] = true; else delete sel[c.value]; if (onUbah) onUbah(); } };
  };
  function muatRakLengkap() {   // indeks rak dengan keluarga + ikon (muatRak() lama membuang keduanya)
    if (!RAKJ) RAKJ = fetch(situs() + 'latihan/rak/indeks.json').then(function (r) { return r.json(); }).catch(function () { RAKJ = null; return null; });
    return RAKJ;
  }
  /* ---------- 7. Beri tugas (rancang ulang 26 Des, permintaan Rahma) ----------
     Dua langkah dalam satu layar: kiri "Untuk siapa?" (cari nama), kanan "Tugas apa?" (Homework materi / Latihan tema).
     - Tidak ada penerima bawaan: pelatih harus memilih, supaya tugas tidak terkirim ke nama pertama di daftar.
     - Semua yang dipilih (homework maupun tema) tampil sebagai pil di bilah bawah, dan SEMUA pil itulah yang dikirim.
     - Desktop: dua kolom setinggi layar, daftar bergulir sendiri. HP: langkah 2 muncul setelah penerima dipilih.
     Server tidak berubah: aksi beriTugas {jenis, id, kode[], catatan}; Latihan memakai kode lat:<rak>:<jumlah>. */
  var JENIS_TUGAS = [
    ['hw', 'tugas', 'Homework materi', 'Soal tetap dari materi kelas. Semua murid mengerjakan soal yang sama.'],
    ['lat', 'latihan', 'Latihan tema', 'Kamu pilih tema dan jumlah soal. Soalnya menyesuaikan rating tiap murid.']
  ];
  var SET_LAMA = 'Set lama';
  function levelSet(p) { return adaV2(p) ? p.kelas : SET_LAMA; }   // penyaring daftar homework
  function namaEn(o) { return o.nama_en || o.nama || o.id; }       // istilah catur selalu Inggris (keputusan Rahma)
  function namaRakEn(r) { return r.id === 'campur' ? 'Mixed (semua tema)' : namaEn(r); }
  function cocok(teks, q) { teks = String(teks).toLowerCase(); return q.toLowerCase().split(/\s+/).every(function (k) { return teks.indexOf(k) >= 0; }); }

  if (ASLI.dialogTugas) W.dialogTugas = function (pre) {
    var x = D(); if (!x || typeof W.run !== 'function') return ASLI.dialogTugas.apply(this, arguments);
    pre = pre || {};
    var S = { siapa: pre.jenis || 'Murid', target: null, tipe: pre.rak ? 'lat' : 'hw', hw: {}, rak: {}, n: 10, level: null, levelManual: false }, RAKS = {};
    if (pre.rak) S.rak[pre.rak] = true;
    var ORANG = {
      Murid: x.murid.filter(function (m) { return m.status !== 'Nonaktif'; }).map(function (m) { return { id: m.id, nama: m.nama, ket: m.kelas + (m.rating ? ' · ' + m.rating : ''), cari: m.nama + ' ' + (m.namaLengkap || '') + ' ' + m.kelas, kelas: m.kelas }; })
        .sort(function (a, b) { return a.nama.localeCompare(b.nama); }),
      Grup: x.grup.map(function (g) { return { id: g.id, nama: g.nama, ket: g.anggota.length + ' murid' + (g.kelas ? ' · ' + g.kelas : ''), cari: g.nama + ' ' + g.kelas, kelas: g.kelas }; }),
      Kelas: x.kelas.map(function (k) { return { id: k.nama, nama: 'Kelas ' + k.nama, ket: x.murid.filter(function (m) { return m.kelas === k.nama && m.status !== 'Nonaktif'; }).length + ' murid', cari: k.nama, kelas: k.nama }; })
    };
    var PZ = {}; x.puzzle.forEach(function (p) { PZ[p.kode] = p; });
    var LEVEL = LV.concat(SET_LAMA).filter(function (l) { return x.puzzle.some(function (p) { return levelSet(p) === l; }); });

    W.modal('<div class="u2t"><h2>Beri tugas</h2><div class="u2t-kolom">' +
      '<section class="card u2t-siapa" aria-label="Untuk siapa"><h3>Untuk siapa?</h3>' +
        '<div class="u2t-dipilih"><span id="u2tDipilih"></span><button type="button" class="u2-tombol u2-tombol--kecil" id="u2tGanti">Ganti</button></div>' +
        '<div class="u2t-cariorang"><div class="u2t-seg" id="u2tSiapa">' + ['Murid', 'Grup'].concat(W.ADM ? ['Kelas'] : []).map(function (j) { return '<button type="button" data-v="' + j + '">' + j + '</button>'; }).join('') + '</div>' +
        '<input id="u2tCariOrang" type="search" autocomplete="off"></div><div class="u2t-daftar" id="u2tOrang"></div></section>' +
      '<section class="card u2t-apa" aria-label="Tugas apa"><h3>Tugas apa?</h3>' +
        '<div class="u2t-tipe" id="u2tTipe">' + JENIS_TUGAS.map(function (t) { return '<button type="button" data-v="' + t[0] + '">' + ikon(t[1]) + '<span><b>' + t[2] + '</b><small>' + t[3] + '</small></span></button>'; }).join('') + '</div>' +
        '<div class="u2t-panel" id="u2tHw"><input id="u2tCariHw" type="search" autocomplete="off" placeholder="Cari judul atau kode" aria-label="Cari homework">' +
          '<div class="u2t-level" id="u2tLevel" role="group" aria-label="Level"></div><div class="u2t-daftar" id="u2tSet"></div></div>' +
        '<div class="u2t-panel" id="u2tLat"><div class="u2t-baris"><input id="u2tCariRak" type="search" autocomplete="off" placeholder="Cari tema, mis. Fork" aria-label="Cari tema">' +
          '<div class="u2t-jumlah"><label for="u2tN">Soal per tema</label><button type="button" data-n="-5" aria-label="Kurangi 5 soal">−</button><input id="u2tN" type="number" min="3" max="50" value="10" inputmode="numeric"><button type="button" data-n="5" aria-label="Tambah 5 soal">+</button></div></div>' +
          '<div class="u2t-daftar" id="u2tRak"><div class="load">Memuat tema…</div></div></div></section></div>' +
      '<div class="u2t-kaki"><div class="u2t-pil" id="u2tPil" aria-live="polite"></div>' +
        '<div class="u2t-kirim"><input id="dCatatan" maxlength="200" placeholder="Catatan untuk murid (opsional), mis. kerjakan sebelum Sabtu" aria-label="Catatan untuk murid, opsional">' +
        '<button type="button" class="u2-tombol u2-tombol--emas" id="dKirim">' + ikon('kirim') + '<span id="u2tKirimT"></span></button></div></div></div>');
    var akar = $('.u2t');

    /* ---- langkah 1: penerima ---- */
    function gambarOrang() {
      var q = $('#u2tCariOrang').value.trim(), L = ORANG[S.siapa].filter(function (o) { return cocok(o.cari, q); });
      $('#u2tOrang').innerHTML = L.map(function (o) { return '<button type="button" class="u2t-orang" data-id="' + esc(o.id) + '"><b>' + esc(o.nama) + '</b><small>' + esc(o.ket) + '</small>' + ikon('cek') + '</button>'; }).join('') ||
        '<p class="u2t-kosong">' + (q ? 'Tidak ada yang cocok dengan "' + esc(q) + '".' : 'Belum ada ' + S.siapa.toLowerCase() + '.') + '</p>';
      tandai();
    }
    function gantiJenisOrang(v) {
      S.siapa = v; S.target = null; $('#u2tCariOrang').value = '';
      $('#u2tCariOrang').placeholder = 'Cari ' + (v === 'Murid' ? 'nama murid' : v.toLowerCase()); $('#u2tCariOrang').setAttribute('aria-label', $('#u2tCariOrang').placeholder);
      gambarOrang();
    }
    function pilihOrang(id) {
      S.target = ORANG[S.siapa].filter(function (o) { return o.id === id; })[0] || null;
      if (S.target && !S.levelManual) S.level = levelAwal(S.target.kelas);
      gambarSet();
    }
    /* Level daftar mengikuti kelas penerima; kelas tanpa homework (mis. Elite) memakai level terdekat di bawahnya. */
    function levelAwal(kelas) { for (var i = LV.indexOf(kelas); i >= 0; i--) if (LEVEL.indexOf(LV[i]) >= 0) return LV[i]; return LEVEL[0]; }
    function sudahDiberi(kode) { return !!S.target && x.tugas.some(function (t) { return t.kode === kode && t.jenis === S.siapa && t.target === S.target.id && t.status !== 'Selesai'; }); }

    /* ---- langkah 2a: homework materi ---- */
    function gambarSet() {
      var q = $('#u2tCariHw').value.trim(), grup = {}, urut = [];
      x.puzzle.forEach(function (p) {
        if (q ? !cocok(kodeTampil(p) + ' ' + p.judul + ' ' + p.tema + ' ' + p.keluarga, q) : levelSet(p) !== S.level) return;   // pencarian melihat semua level
        var g = grupPuzzle(p), k = g[2]; if (!grup[k]) { grup[k] = { o: g[0] * 10 + g[1], j: k, p: [] }; urut.push(grup[k]); } grup[k].p.push(p);
      });
      urut.sort(function (a, b) { return a.o - b.o || (a.j < b.j ? -1 : 1); });
      $('#u2tLevel').innerHTML = LEVEL.map(function (l) { return '<button type="button" data-l="' + esc(l) + '" aria-pressed="' + (!q && l === S.level) + '">' + esc(l) + '</button>'; }).join('');
      $('#u2tSet').innerHTML = urut.map(function (g) {
        return (q || S.level === SET_LAMA ? '<h4>' + esc(g.j) + '</h4>' : '') + g.p.sort(function (a, b) { return a.kode < b.kode ? -1 : 1; }).map(function (p) {
          return '<button type="button" class="u2t-set" data-k="' + esc(p.kode) + '"><i>' + ikon('cek') + '</i><span class="u2t-kode">' + esc(kodeTampil(p)) + '</span><b>' + esc(judulBersih(p)) + '</b>' +
            (sudahDiberi(p.kode) ? '<em>Sudah diberi</em>' : '') + '<small>' + esc(p.soal) + ' soal</small></button>';
        }).join('');
      }).join('') || '<p class="u2t-kosong">Tidak ada homework yang cocok.</p>';
      tandai();
    }

    /* ---- langkah 2b: Latihan tema ---- */
    function gambarRak(j) {
      if (!j) { $('#u2tRak').innerHTML = '<p class="u2t-kosong">Tema belum bisa dimuat. Coba tutup lalu buka lagi.</p>'; return; }
      j.rak.forEach(function (r) { RAKS[r.id] = r; });
      var q = $('#u2tCariRak').value.trim();
      $('#u2tRak').innerHTML = [{ id: 'campur', nama_en: 'Mixed' }].concat(j.keluarga).map(function (f) {
        var T = j.rak.filter(function (r) { return r.keluarga === f.id && cocok(namaRakEn(r) + ' ' + (r.nama || '') + ' ' + namaEn(f), q); }), ik = 'bidak-' + f.id;
        return T.length ? '<div class="u2t-fam"><h4>' + ikon(U.adaIkon(ik) ? ik : 'latihan') + esc(namaEn(f)) + '</h4><div>' + T.map(function (r) { return '<button type="button" data-r="' + esc(r.id) + '">' + esc(namaRakEn(r)) + '</button>'; }).join('') + '</div></div>' : '';
      }).join('') || '<p class="u2t-kosong">Tidak ada tema yang cocok.</p>';
      tandai();
    }
    function aturN(n) { S.n = Math.max(3, Math.min(50, Math.round(n) || 10)); $('#u2tN').value = S.n; tandai(); }

    /* ---- keadaan terpilih, pil, dan tombol kirim (satu tempat) ---- */
    function kodeTugas() { return Object.keys(S.hw).concat(Object.keys(S.rak).map(function (r) { return 'lat:' + r + ':' + S.n; })); }
    function tekan(sel, uji) { $$(sel, akar).forEach(function (b) { b.setAttribute('aria-pressed', String(!!uji(b.dataset))); }); }
    function tandai() {
      tekan('#u2tSiapa button', function (d) { return d.v === S.siapa; });
      tekan('#u2tTipe button', function (d) { return d.v === S.tipe; });
      tekan('[data-id]', function (d) { return S.target && d.id === S.target.id; });
      tekan('[data-k]', function (d) { return S.hw[d.k]; });
      tekan('[data-r]', function (d) { return S.rak[d.r]; });
      $('#u2tHw').hidden = S.tipe !== 'hw'; $('#u2tLat').hidden = S.tipe !== 'lat';
      akar.classList.toggle('ada-target', !!S.target);
      $('#u2tDipilih').innerHTML = S.target ? '<b>' + esc(S.target.nama) + '</b><small>' + esc(S.target.ket) + '</small>' : '';
      var pil = Object.keys(S.hw).map(function (k) { return ['k', k, 'Homework ' + kodeTampil(PZ[k]) + ' ' + judulBersih(PZ[k])]; })
        .concat(Object.keys(S.rak).map(function (r) { return ['r', r, 'Latihan ' + (RAKS[r] ? namaRakEn(RAKS[r]) : r) + ', ' + S.n + ' soal']; }));
      $('#u2tPil').innerHTML = pil.map(function (p) { return '<button type="button" data-x' + p[0] + '="' + esc(p[1]) + '" aria-label="Hapus ' + esc(p[2]) + '">' + esc(p[2]) + ikon('tutup') + '</button>'; }).join('');
      $('#u2tKirimT').textContent = !S.target ? 'Pilih ' + S.siapa.toLowerCase() + ' dulu' : !pil.length ? 'Pilih tugasnya dulu' : 'Beri ' + (pil.length > 1 ? pil.length + ' tugas' : 'tugas') + ' ke ' + S.target.nama;
      $('#dKirim').disabled = !S.target || !pil.length;
    }
    function balik(o, k) { if (o[k]) delete o[k]; else o[k] = true; tandai(); }

    /* ---- klik dan ketik ---- */
    akar.onclick = function (e) {
      var b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
      if (b.id === 'dKirim') return kirim(b);
      if (b.id === 'u2tGanti') { S.target = null; tandai(); return $('#u2tCariOrang').focus(); }
      if (b.closest('#u2tSiapa')) return gantiJenisOrang(d.v);
      if (b.closest('#u2tTipe')) { S.tipe = d.v; return tandai(); }
      if (d.id) return pilihOrang(d.id);
      if (d.l) { S.level = d.l; S.levelManual = true; $('#u2tCariHw').value = ''; gambarSet(); $('#u2tSet').scrollTop = 0; return; }
      if (d.k || d.xk) return balik(S.hw, d.k || d.xk);
      if (d.r || d.xr) return balik(S.rak, d.r || d.xr);
      if (d.n) return aturN(S.n + Number(d.n));
    };
    $('#u2tCariOrang').oninput = gambarOrang;
    $('#u2tCariOrang').onkeydown = function (e) { var a = $('#u2tOrang [data-id]'); if (e.key === 'Enter' && this.value.trim() && a) pilihOrang(a.dataset.id); };   // Enter = hasil teratas
    $('#u2tCariHw').oninput = function () { gambarSet(); $('#u2tSet').scrollTop = 0; };
    $('#u2tCariRak').oninput = function () { muatRakLengkap().then(gambarRak); };
    $('#u2tN').onchange = function () { aturN(+this.value); };
    function kirim(b) {
      aturN(+$('#u2tN').value); b.disabled = true;
      W.run('beriTugas', [{ jenis: S.siapa, id: S.target.id, kode: kodeTugas(), catatan: $('#dCatatan').value }], function (r) {
        W.toast(r.baru + ' tugas diberikan' + (r.dilewati ? ' (' + r.dilewati + ' sudah ada)' : ''));
        $('#modal').classList.remove('on'); W.buka('tugas'); W.segarkan();
      });
      setTimeout(function () { b.disabled = false; }, 6000);   // run() tidak memberi tahu bila gagal: buka lagi supaya bisa dicoba ulang
    }

    S.level = LEVEL[0];
    gantiJenisOrang(S.siapa); gambarSet(); muatRakLengkap().then(function (j) { if (akar.isConnected) gambarRak(j); });
    if (pre.id) { pilihOrang(pre.id); var t = $('#u2tOrang [aria-pressed=true]'); if (t) $('#u2tOrang').scrollTop = t.offsetTop - $('#u2tOrang').offsetTop; }
    else if (W.matchMedia('(min-width:900px)').matches) $('#u2tCariOrang').focus();
  };

  /* ---------- modal: sembunyikan tab bawah saat modal terbuka ---------- */
  var md = $('#modal');
  if (md && W.MutationObserver) new MutationObserver(function () { d.documentElement.classList.toggle('u2r-modal-buka', md.classList.contains('on')); }).observe(md, { attributes: true, attributeFilter: ['class'] });

  pasangHeader();
  /* bila data sudah termuat sebelum berkas ini berjalan (jarang: defer), gambar ulang sekarang */
  if (D() && ASLI.tabs) { W.tabs(); W.beranda(); if (ASLI.daftarMurid) W.daftarMurid(); if (ASLI.gambarTugas) W.gambarTugas(); }
})();
