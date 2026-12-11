/* ============================================================
   UI v2 — RUANG PELATIH (Apps Script) + RUANG MITRA (mitra.html)
   Dimuat di semua halaman (v2 = satu-satunya tampilan sejak 12 Des 2026) (lihat ui2/pasang_ui2.py dan gas/pelatih/Kode.gs doGet).
   Prinsip sama dengan beranda.js: data, panggilan server (run/beriTugas/...), dan penangan klik lama
   TIDAK disalin. Berkas ini hanya mengganti cara menggambar beberapa bagian:
     1. header      : logo negatif resmi + label RUANG PELATIH/MITRA, chip nama
     2. menu        : menu samping desktop berkelompok + tab bawah HP (Beranda, Murid, Tugas, Kelas, Lainnya)
     3. kepala      : judul tiap halaman, tombol utama dipindah ke kanan judul
     4. beranda     : sapaan, 4 statistik, Perlu dibantu, Hasil terbaru, Latihan terbaru, Partai lawan bot
     5. murid       : daftar baris + chip kelas
     6. tugas       : daftar baris dengan bilah kemajuan
     7. Beri tugas  : dialog baru (Jenis, Untuk default Murid, tema Latihan + topik spesifik)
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
    s.innerHTML = '<span class="u2r-inisial" aria-hidden="true">' + esc(String(x.pelatih.nama || '?').charAt(0)) + '</span><span>' + esc(x.pelatih.nama) + '</span><small class="small" style="display:none">' + esc(x.pelatih.peran) + '</small>';
    s.title = x.pelatih.nama + ' · ' + x.pelatih.peran;
    var l = $('#u2rLabel'); if (l) l.textContent = MITRA() ? 'Ruang Mitra' : 'Ruang Pelatih';
  }

  /* ---------- 2. menu samping + tab bawah ---------- */
  var IK = { beranda: 'rumah', murid: 'murid', grup: 'grup', tugas: 'tugas', kelas: 'kelas', akses: 'kunci', musim: 'piala', liga: 'bola', pelatih: 'orang',
    partai: 'robot', situs: 'mata', 'x-lihat': 'mata', 'x-segar': 'ulang', 'x-keluar': 'keluar', 'x-lainnya': 'lainnya' };
  var NAMA = { pelatih: 'Pelatih & mitra', partai: 'Partai murid', situs: 'Situs puzzle', 'x-lihat': 'Lihat sebagai murid', 'x-segar': 'Segarkan data', 'x-keluar': 'Keluar', 'x-lainnya': 'Lainnya' };
  var LUAR = { partai: 1, situs: 1, 'x-lihat': 1 };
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
      var g = /^(akses|musim|liga|pelatih)$/.test(x.s) ? 'ADMIN' : /^(partai|situs)$/.test(x.s) ? 'TAUTAN' : 'UTAMA';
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
    W.buka(s); W.scrollTo(0, 0);
  }, true);
  if (ASLI.tabs) W.tabs = function () {
    ASLI.tabs.apply(this, arguments);
    DAFTAR = $$('#tabs button').map(function (b) { return { s: b.dataset.s, t: b.textContent }; });
    bangunMenu(); isiSiapa(); kepalaSemua();
  };
  if (ASLI.buka) W.buka = function (s) { ASLI.buka.apply(this, arguments); tandaLainnya(); };

  /* ---------- 3. kepala halaman ---------- */
  var KEPALA = { murid: 'Murid', grup: 'Grup', tugas: 'Tugas', kelas: 'Kelas', akses: 'Akses puzzle', musim: 'Musim', liga: 'Liga ECL', pelatih: 'Pelatih & mitra' };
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
    k1.appendChild(cBuntu); if (cLat) k1.appendChild(cLat); k2.appendChild(cHasil);
    var cP = d.createElement('div'); cP.className = 'card'; cP.id = 'u2rPartaiK';
    cP.innerHTML = kartuKepala('Partai lawan bot', '', '<button class="u2r-tautan" type="button" data-s2="partai">Buka ↗</button>') + '<div id="u2rPartai" class="load">Memuat…</div>';
    k2.appendChild(cP); dua_.appendChild(k1); dua_.appendChild(k2);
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
  function gambarBuntu() {
    var x = D(), M = petaM(), L = x.buntu || [], c = $('#buntu'), card = c.closest('.card'), h = $('h3', card);
    if (h && !$('.u2r-kartu-kepala', card)) h.outerHTML = kartuKepala('Perlu dibantu', '7 hari terakhir', '<span class="u2r-jml" id="u2rBuntuJ"></span>');
    var j = $('#u2rBuntuJ'); if (j) { j.textContent = L.length + ' murid'; j.hidden = !L.length; }
    c.className = ''; c.innerHTML = L.length ? '<ul class="u2r-baris">' + L.map(function (b) {
      var tanda = /^Akurasi/.test(b.alasan) ? 'Sulit' : /jawaban/i.test(b.alasan) ? 'Lihat jawaban' : '';
      return '<li data-m="' + esc(b.id) + '">' + av(M[b.id], b.nama) + '<div class="u2r-tx"><b>' + esc(b.nama) + '</b>' + (tanda ? '<span class="u2r-tanda bad">' + tanda + '</span>' : '') + '<small>' + esc(b.alasan) + '</small></div><span class="btn" aria-hidden="true">Lihat</span></li>';
    }).join('') + '</ul>' : '<div class="empty small">Tidak ada. Semua murid berjalan baik.</div>';
  }
  var HASIL_SEMUA = false;
  function gambarHasil() {
    var x = D(), M = petaM(), L = x.hasil || [], c = $('#hasil'), card = c.closest('.card'), h = $('h3', card);
    if (h && !$('.u2r-kartu-kepala', card)) h.outerHTML = kartuKepala('Hasil terbaru', '', '<button class="u2r-tautan" type="button" id="u2rHasilS"></button>');
    var tb = $('#u2rHasilS'); if (tb) { tb.hidden = L.length <= 6; tb.textContent = HASIL_SEMUA ? 'Ringkas' : 'Semua'; tb.onclick = function () { HASIL_SEMUA = !HASIL_SEMUA; gambarHasil(); }; }
    var V = HASIL_SEMUA ? L : L.slice(0, 6);
    c.className = ''; c.innerHTML = V.length ? '<ul class="u2r-baris">' + V.map(function (r) {
      return '<li data-d="' + esc(r.id) + '|' + esc(r.kode) + '|' + esc(r.nama) + '|' + esc(r.waktu) + '">' + av(M[r.id], r.nama) +
        '<div class="u2r-tx"><b>' + esc(r.nama) + '</b><small>' + esc(String(r.kode).toUpperCase()) + ' ' + esc(r.judul) + '</small></div>' +
        '<div class="u2r-ang"><b>' + esc(r.M) + '/' + esc(r.n) + '</b><small>' + kapan(r.waktu) + '</small></div></li>';
    }).join('') + '</ul>' : '<div class="empty">Belum ada hasil. Hasil muncul setelah murid menyelesaikan satu set puzzle.</div>';
  }
  function gambarLat() {
    var c = $('#latTerbaru'); if (!c) return;
    var card = c.closest('.card'), h = $('h3', card), ket = $('p.small', card);
    if (h && !$('.u2r-kartu-kepala', card)) h.outerHTML = kartuKepala('Latihan terbaru');
    if (ket) ket.remove();
    var x = D(), M = petaM(), L = x.latihan || [];
    c.className = ''; c.innerHTML = L.length ? '<ul class="u2r-baris">' + L.slice(0, 6).map(function (s) {
      var ak = s.n ? Math.round(s.M / s.n * 100) : 0, mn = W.menitAktif ? W.menitAktif(s) : Math.max(1, Math.round((s.detik || 0) / 60));
      return '<li data-sl="' + esc(s.id) + '|' + esc(s.mulai) + '|' + esc(s.nama || '') + '">' + av(M[s.id], s.nama) +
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
    var sub = $('#u2rSub-tugas'); if (sub) sub.textContent = A.length + ' tugas aktif' + (R ? ' · ' + R + ' sudah ditinjau' : '') + '. Setelah kamu periksa, ketuk "Sudah ditinjau".';
    var bar = R ? '<label class="chk small" style="justify-content:flex-end"><input type="checkbox" id="tSemua"' + (W.TG_SEMUA ? ' checked' : '') + '> Tampilkan yang sudah ditinjau</label>' : '';
    $('#tDaftar').innerHTML = bar + (V.length ? '<ul class="u2r-baris u2r-tugas">' + V.map(function (t) {
      var p = P[t.kode] || { kode: t.kode, judul: '', soal: '' }, pc = t.dari ? Math.round(t.selesai / t.dari * 100) : 0, sdh = t.status === 'Selesai', siap = !sdh && t.dari > 0 && t.selesai >= t.dari;
      return '<li' + (sdh ? ' class="sdh"' : '') + '><div class="u2r-tx" style="flex:1 1 260px"><b>' + esc(t.namaTarget) + '</b><span class="u2r-tanda">' + esc(t.jenis) + '</span>' +
        (siap ? '<span class="u2r-tanda ok">Siap ditinjau</span>' : '') + '<small>' + W.labelPuzzle(p) + '</small><small>' + kapan(t.waktu) + (t.pemberi ? ' · oleh ' + esc(String(t.pemberi).split(' (')[0]) : '') + (t.catatan ? ' · ' + esc(t.catatan) : '') + '</small></div>' +
        '<div class="u2r-maju"><div class="u2-bilah"><i style="width:' + pc + '%"></i></div><small class="muted">' + t.selesai + ' dari ' + t.dari + ' murid selesai</small></div>' +
        '<div class="u2r-aksi">' + (sdh ? '<button class="btn" data-ts="' + esc(t.id) + '" data-on="0">Buka lagi</button>' : '<button class="btn pri" data-ts="' + esc(t.id) + '" data-on="1">' + ikon('cek') + 'Sudah ditinjau</button>') +
        '<button class="btn warn" data-bt="' + esc(t.id) + '">Batalkan</button></div></li>';
    }).join('') + '</ul>' : '<div class="empty">' + (x.tugas.length ? 'Semua tugas sudah ditinjau. Ketuk "Beri tugas" untuk tugas baru.' : 'Belum ada tugas aktif. Ketuk "Beri tugas".') + '</div>');
  };

  /* ---------- 7. dialog Beri tugas ---------- */
  var RAKJ = null;
  function muatRakLengkap() {   // indeks rak dengan keluarga + ikon (muatRak() lama membuang keduanya)
    if (!RAKJ) RAKJ = fetch(situs() + 'latihan/rak/indeks.json').then(function (r) { return r.json(); }).catch(function () { RAKJ = null; return null; });
    return RAKJ;
  }
  if (ASLI.dialogTugas) W.dialogTugas = function (pre) {
    var x = D(); if (!x || typeof W.run !== 'function' || typeof W.pilihPuzzle !== 'function') return ASLI.dialogTugas.apply(this, arguments);
    var S = { tipe: pre && pre.rak ? 'lat' : 'puzzle', jenis: (pre && pre.jenis) || 'Murid', sel: {}, fam: null, rak: {} };   // Untuk: default satu murid (komentar Rahma)
    if (pre && pre.rak) S.rak[pre.rak] = true;
    var J = [['Murid', 'Murid'], ['Grup', 'Grup']].concat(W.ADM ? [['Kelas', 'Kelas']] : []);
    W.modal('<div class="u2r-dlg"><div class="u2r-dlg-kepala"><div><h2>Beri tugas</h2><p id="u2dUntuk"></p></div></div>' +
      '<div class="card"><span class="u2-lbl">Jenis</span><div class="u2r-seg" id="u2dTipe"><button type="button" data-v="puzzle">Puzzle</button><button type="button" data-v="lat">Latihan</button></div>' +
      '<span class="u2-lbl">Untuk</span><div class="u2r-seg" id="u2dJenis">' + J.map(function (j) { return '<button type="button" data-v="' + j[0] + '">' + j[1] + '</button>'; }).join('') + '</div>' +
      '<select id="dTarget" class="mt" aria-label="Penerima tugas"></select></div>' +
      '<div class="card" id="u2dPz"><div class="u2r-kartu-kepala"><h3>Pilih puzzle</h3><small class="u2r-kanan" id="dJum">0 dipilih</small></div>' +
      '<input id="dCari" type="search" placeholder="M1-03 atau Garpu" aria-label="Cari puzzle" class="mt"><div id="dPuzzle" class="u2r-pz"></div></div>' +
      '<div class="card" id="u2dLat" hidden><h3>Pilih tema Latihan</h3><div class="u2r-tema mt" id="u2dFam" role="group" aria-label="Tema"><div class="load">Memuat tema…</div></div>' +
      '<span class="u2-lbl" id="u2dTopikL"></span><div class="u2r-topik" id="u2dTopik" role="group"></div>' +
      '<span class="u2-lbl">Jumlah soal per topik</span><input id="dN" type="number" min="3" max="50" value="10" inputmode="numeric">' +
      '<p class="small muted">Murid membuka topik itu di Latihan. Tugas selesai setelah mengerjakan jumlah soal berbeda yang kamu tentukan. Tiap topik yang dipilih menjadi satu tugas.</p></div>' +
      '<div class="card"><span class="u2-lbl">Catatan untuk murid (opsional)</span><textarea id="dCatatan" maxlength="200" placeholder="Mis. kerjakan sebelum Sabtu"></textarea></div>' +
      '<div class="u2r-kirim"><button type="button" class="u2-tombol u2-tombol--emas" id="dKirim">' + ikon('kirim') + '<span id="u2dKirimT">Beri tugas</span></button></div></div>');
    var tg = $('#dTarget');
    function seg(id, v) { $$('#' + id + ' button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); }); }
    function isiTarget() {
      var o = S.jenis === 'Grup' ? x.grup.map(function (g) { return [g.id, g.nama + ' (' + g.anggota.length + ' murid)', g.nama]; })
        : S.jenis === 'Murid' ? x.murid.filter(function (m) { return m.status !== 'Nonaktif'; }).map(function (m) { return [m.id, m.nama + ' · ' + m.kelas, m.nama]; })
        : x.kelas.map(function (k) { return [k.nama, 'Kelas ' + k.nama, 'kelas ' + k.nama]; });
      tg.innerHTML = o.length ? o.map(function (v) { return '<option value="' + esc(v[0]) + '" data-n="' + esc(v[2]) + '">' + esc(v[1]) + '</option>'; }).join('') : '<option value="">(belum ada)</option>';
      if (pre && pre.id && S.jenis === pre.jenis) tg.value = pre.id;
      label();
    }
    function label() {
      var op = tg.options[tg.selectedIndex], n = op && op.value ? op.getAttribute('data-n') : '';
      $('#u2dUntuk').textContent = n ? 'Untuk ' + op.textContent : 'Pilih penerimanya';
      var jml = S.tipe === 'lat' ? Object.keys(S.rak).length : Object.keys(S.sel).length;
      $('#u2dKirimT').textContent = (S.tipe === 'lat' ? 'Beri latihan' : 'Beri tugas') + (n ? ' ke ' + n : '') + (jml > 1 ? ' (' + jml + ')' : '');
      $('#dJum').textContent = Object.keys(S.sel).length + ' dipilih';
    }
    function tipe(v) { S.tipe = v; seg('u2dTipe', v); $('#u2dPz').hidden = v !== 'puzzle'; $('#u2dLat').hidden = v !== 'lat'; label(); }
    function gambarPz() { W.pilihPuzzle($('#dPuzzle'), $('#dCari').value, S.sel, null, label); }
    function gambarTema(j) {
      if (!j) { $('#u2dFam').innerHTML = '<div class="empty small">Tema belum bisa dimuat. Coba tutup lalu buka lagi.</div>'; return; }
      /* istilah catur selalu bahasa Inggris (keputusan Rahma): pakai nama_en dari indeks rak */
      var fams = [{ id: 'campur', nama_en: 'Mixed' }].concat(j.keluarga), rakF = {};
      function nmEn(x) { return x.nama_en || x.nama || x.id; }
      j.rak.forEach(function (r) { (rakF[r.keluarga] = rakF[r.keluarga] || []).push(r); });
      fams = fams.filter(function (f) { return rakF[f.id]; });
      if (!S.fam) { var awal = Object.keys(S.rak)[0]; S.fam = awal ? (j.rak.filter(function (r) { return r.id === awal; })[0] || {}).keluarga : null; }
      $('#u2dFam').innerHTML = fams.map(function (f) {
        var n = rakF[f.id].filter(function (r) { return S.rak[r.id]; }).length, ik = U.adaIkon('bidak-' + f.id) ? 'bidak-' + f.id : 'latihan';
        return '<button type="button" data-f="' + esc(f.id) + '" aria-pressed="' + (S.fam === f.id) + '"><span class="u2r-bidak">' + ikon(ik) + '</span><b>' + esc(nmEn(f)) + '</b><small>' +
          (n ? n + ' topik dipilih' : rakF[f.id].length + ' topik') + '</small></button>';
      }).join('');
      var T = S.fam ? rakF[S.fam] || [] : [], fn = nmEn(fams.filter(function (f) { return f.id === S.fam; })[0] || {});
      $('#u2dTopikL').textContent = S.fam ? 'Topik spesifik (' + fn + ', boleh pilih lebih dari satu)' : 'Pilih tema dulu';
      $('#u2dTopik').innerHTML = T.map(function (r) { var on = !!S.rak[r.id]; return '<button type="button" data-r="' + esc(r.id) + '" aria-pressed="' + on + '">' + (on ? ikon('cek') : '') + esc(nmEn(r)) + '</button>'; }).join('');
      label();
    }
    $('#u2dTipe').onclick = function (e) { var b = e.target.closest('button'); if (b) tipe(b.dataset.v); };
    $('#u2dJenis').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; S.jenis = b.dataset.v; pre = null; seg('u2dJenis', S.jenis); isiTarget(); };
    tg.onchange = label;
    $('#dCari').oninput = gambarPz;
    $('#u2dFam').onclick = function (e) { var b = e.target.closest('[data-f]'); if (!b) return; S.fam = b.dataset.f; muatRakLengkap().then(function (j) {
      if (j && S.fam === 'campur') j.rak.forEach(function (r) { if (r.keluarga === 'campur') S.rak[r.id] = true; }); gambarTema(j); }); };
    $('#u2dTopik').onclick = function (e) { var b = e.target.closest('[data-r]'); if (!b) return; if (S.rak[b.dataset.r]) delete S.rak[b.dataset.r]; else S.rak[b.dataset.r] = true; muatRakLengkap().then(gambarTema); };
    seg('u2dJenis', S.jenis); isiTarget(); gambarPz(); tipe(S.tipe); muatRakLengkap().then(gambarTema);
    $('#dKirim').onclick = function () {
      var b = this, n = Math.max(3, Math.min(50, +$('#dN').value || 10));
      var kode = S.tipe === 'lat' ? Object.keys(S.rak).map(function (r) { return 'lat:' + r + ':' + n; }) : Object.keys(S.sel);
      if (!tg.value) { W.toast('Pilih penerimanya dulu.', true); return; }
      if (!kode.length) { W.toast(S.tipe === 'lat' ? 'Pilih minimal satu topik Latihan.' : 'Pilih minimal satu puzzle.', true); return; }
      b.disabled = true;
      W.run('beriTugas', [{ jenis: S.jenis, id: tg.value, kode: kode, catatan: $('#dCatatan').value }], function (r) {
        b.disabled = false; W.toast(r.baru + ' tugas diberikan' + (r.dilewati ? ' (' + r.dilewati + ' sudah ada)' : ''));
        $('#modal').classList.remove('on'); W.buka('tugas'); W.segarkan();
      });
      setTimeout(function () { b.disabled = false; }, 6000);
    };
  };

  /* ---------- modal: sembunyikan tab bawah saat modal terbuka ---------- */
  var md = $('#modal');
  if (md && W.MutationObserver) new MutationObserver(function () { d.documentElement.classList.toggle('u2r-modal-buka', md.classList.contains('on')); }).observe(md, { attributes: true, attributeFilter: ['class'] });

  pasangHeader();
  /* bila data sudah termuat sebelum berkas ini berjalan (jarang: defer), gambar ulang sekarang */
  if (D() && ASLI.tabs) { W.tabs(); W.beranda(); if (ASLI.daftarMurid) W.daftarMurid(); if (ASLI.gambarTugas) W.gambarTugas(); }
})();
