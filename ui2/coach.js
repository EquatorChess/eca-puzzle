/* ============================================================
   UI v2 — "COACH ECA" (Admin): atur dan pantau murid tiap coach.
   Permintaan Rahma 26 Des 2026. Dokumen lengkap: docs/coach-eca/README.md.

   Dimuat malas oleh ruang.js (muatCoach) saat tab "Coach ECA" pertama kali dibuka, jadi tidak perlu mengubah Halaman.html (Apps Script).
   Hanya untuk Admin. Tidak punya data sendiri: semuanya dihitung dari window.D (hasil aksi muatAwal) yang sudah ada:
     D.daftarPelatih  [{id, nama, peran, status, kode, pin}]      semua pelatih (peran internal 'Admin' atau 'Mitra'; tampil "Coach ECA")
     D.grup           [{id, nama, pelatih:[{id,nama}], anggota:[idMurid]}]   hanya grup AKTIF
     D.murid          [{id, nama, kelas, status, rating, terakhir, ...}]
   Hubungan coach-murid (tanpa tabel baru): murid X milik coach C bila X anggota sebuah grup aktif yang pelatihnya memuat C.
   Tulis lewat satu aksi Worker: W.run('coachMurid', [{op:'tambah'|'pindah'|'lepas', coach, ke, murid:[...], grup}]) (worker/src/pelatih/coach.js).

   Bagian: 1 turunan data · 2 gambar halaman (daftar coach + rincian) · 3 dialog (tambah, pindah, lepas) · 4 penangan klik.
   Semua baris bisa diketuk di SATU BARIS PENUH (aturan Rahma). Istilah catur tetap bahasa Inggris.
   ============================================================ */
(function () {
  'use strict';
  var W = window, d = document, U = W.ECA_UI2;
  if (!U || !U.ikon) return;
  var ikon = U.ikon, TANPA = '_tanpa';
  var S = { pilih: '', cariCoach: '', cariMurid: '', dipilih: {}, tambah: { cari: '', saring: '', dipilih: {} } };
  function $(s, r) { return (r || d).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function D() { return W.D; }
  function nol(o) { return Object.keys(o).length; }
  function inisial(n) { return '<span class="u2r-inisial" aria-hidden="true">' + esc(String(n || '?').charAt(0).toUpperCase()) + '</span>'; }
  function cocok(teks, q) { return !q || String(teks).toLowerCase().indexOf(q.toLowerCase()) >= 0; }
  function namaPeran(p) { return p.peran === 'Admin' ? 'Admin' : 'Coach ECA'; }

  /* ---------- 1. turunan data ---------- */
  /** Hitung semuanya dari D. coach = pelatih aktif yang boleh memegang murid: semua Mitra, dan Admin hanya bila memegang grup. */
  function turunan() {
    var data = D(), aktif = function (m) { return m.status !== 'Nonaktif'; };
    var muridAktif = (data.murid || []).filter(aktif), peta = {}; muridAktif.forEach(function (m) { peta[m.id] = m; });
    var coachDari = {}, grupCoach = {}, per = {};   // coachDari[idMurid] = [idPelatih]; grupCoach[idPelatih] = [grup]
    (data.grup || []).forEach(function (g) {
      (g.pelatih || []).forEach(function (p) { (grupCoach[p.id] = grupCoach[p.id] || []).push(g); });
      (g.anggota || []).forEach(function (id) {
        if (!peta[id]) return;
        (g.pelatih || []).forEach(function (p) {
          var l = coachDari[id] = coachDari[id] || []; if (l.indexOf(p.id) < 0) l.push(p.id);
          (per[p.id] = per[p.id] || {})[id] = 1;
        });
      });
    });
    var coach = (data.daftarPelatih || []).filter(function (p) { return p.status !== 'Nonaktif' && (p.peran !== 'Admin' || grupCoach[p.id]); }).map(function (p) {
      return { p: p, grup: grupCoach[p.id] || [], murid: Object.keys(per[p.id] || {}).map(function (id) { return peta[id]; }).sort(urut) };
    }).sort(function (a, b) { return a.p.nama.localeCompare(b.p.nama); });
    var tanpa = muridAktif.filter(function (m) { return !(coachDari[m.id] || []).length; }).sort(urut);
    return { coach: coach, tanpa: tanpa, coachDari: coachDari, peta: peta, muridAktif: muridAktif,
      pel: (data.daftarPelatih || []).reduce(function (o, p) { o[p.id] = p; return o; }, {}) };
  }
  function urut(a, b) { return String(a.nama).localeCompare(String(b.nama)); }
  function namaCoachDari(T, id, kecuali) {
    return (T.coachDari[id] || []).filter(function (x) { return x !== kecuali; }).map(function (x) { return T.pel[x] ? T.pel[x].nama : x; }).join(', ');
  }

  /* ---------- 2. gambar halaman ---------- */
  function gambar() {
    var sec = $('#coach'), data = D(); if (!sec || !data) return;
    var T = turunan(), pilih = S.pilih;
    if (pilih !== TANPA && !T.coach.some(function (c) { return c.p.id === pilih; })) pilih = S.pilih = (T.tanpa.length ? TANPA : (T.coach[0] ? T.coach[0].p.id : ''));
    var sub = $('#u2rSub-coach'); if (sub) sub.textContent = 'Atur murid tiap Coach ECA dan pantau siapa yang belum punya coach. Coach hanya melihat murid di grup yang ia pegang.';
    var rata = T.coach.length ? (T.coach.reduce(function (a, c) { return a + c.murid.length; }, 0) / T.coach.length) : 0;
    $('#u2cStat').innerHTML = [[T.coach.length, 'Coach ECA aktif'], [T.muridAktif.length, 'Murid aktif'], [T.tanpa.length, 'Murid tanpa coach', T.tanpa.length ? 'bad' : ''],
      [rata.toFixed(1).replace('.', ','), 'Rata-rata murid per coach']].map(function (x) { return '<div' + (x[2] ? ' class="u2c-' + x[2] + '"' : '') + '><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('');
    sec.classList.toggle('u2c-rinci', !!S.rinci);

    var L = T.coach.filter(function (c) { return cocok(c.p.nama, S.cariCoach); });
    $('#u2cCariWrap').hidden = T.coach.length < 7;
    $('#u2cDaftar').innerHTML = '<li role="button" tabindex="0" data-uc="' + TANPA + '" class="u2c-tanpa" aria-pressed="' + (pilih === TANPA) + '">' + ikon('murid') +
      '<div><b>Murid tanpa coach</b><small>' + (T.tanpa.length ? 'Perlu ditetapkan ke coach' : 'Semua murid sudah punya coach') + '</small></div><span class="u2c-n' + (T.tanpa.length ? ' bad' : '') + '">' + T.tanpa.length + '</span></li>' +
      L.map(function (c) {
        return '<li role="button" tabindex="0" data-uc="' + esc(c.p.id) + '" aria-pressed="' + (pilih === c.p.id) + '">' + inisial(c.p.nama) + '<div><b>' + esc(c.p.nama) + '</b><small>' + namaPeran(c.p) + ' · ' + c.grup.length + ' grup</small></div>' +
          '<span class="u2c-n">' + c.murid.length + '</span>' + ikon('kanan', 'u2r-chev') + '</li>';
      }).join('') + (L.length ? '' : '<li class="u2c-kosong">Tidak ada coach yang cocok.</li>');
    gambarRinci(T, pilih);
  }

  function gambarRinci(T, pilih) {
    var box = $('#u2cRinci'), c = pilih === TANPA ? null : T.coach.filter(function (x) { return x.p.id === pilih; })[0];
    var murid = (pilih === TANPA ? T.tanpa : c ? c.murid : []).filter(function (m) { return cocok(m.nama + ' ' + m.kelas, S.cariMurid); });
    var semua = pilih === TANPA ? T.tanpa : c ? c.murid : [];
    Object.keys(S.dipilih).forEach(function (id) { if (!semua.some(function (m) { return m.id === id; })) delete S.dipilih[id]; });   // pilihan murid yang sudah tidak ada di daftar dibuang
    var n = nol(S.dipilih), kepala;
    if (!pilih) { box.innerHTML = '<div class="u2c-kosong">Belum ada coach. Tambahkan lewat tab "Akun coach &amp; admin".</div>'; return; }
    if (c) {
      kepala = '<div class="u2c-kep"><button type="button" class="btn u2c-balik" data-aksi="balik">' + ikon('kanan', 'u2r-balik') + '<span>Semua coach</span></button>' +
        '<div class="u2c-judul">' + inisial(c.p.nama) + '<div><h2>' + esc(c.p.nama) + '</h2><p>' + namaPeran(c.p) + ' · ' + c.murid.length + ' murid · ' + c.grup.length + ' grup' +
        (c.p.kode ? ' · kode masuk <span class="kode">' + esc(c.p.kode) + '</span>' : '') + '</p></div></div>' +
        '<button type="button" class="btn pri" data-aksi="tambah">' + ikon('tambah') + '<span>Tambah murid</span></button></div>' +
        '<div class="u2c-grup">' + (c.grup.length ? c.grup.map(function (g) {
          var lain = (g.pelatih || []).filter(function (p) { return p.id !== c.p.id; }).map(function (p) { return p.nama; });
          return '<span class="u2c-pil">' + esc(g.nama) + ' · ' + (g.anggota || []).length + (lain.length ? ' <i>bersama ' + esc(lain.join(', ')) + '</i>' : '') + '</span>';
        }).join('') : '<span class="u2c-ket">Belum memegang grup. Menambah murid akan membuat grup "Murid ' + esc(c.p.nama) + '" otomatis.</span>') + '</div>';
    } else {
      kepala = '<div class="u2c-kep"><button type="button" class="btn u2c-balik" data-aksi="balik">' + ikon('kanan', 'u2r-balik') + '<span>Semua coach</span></button>' +
        '<div class="u2c-judul">' + ikon('murid') + '<div><h2>Murid tanpa coach</h2><p>' + T.tanpa.length + ' murid aktif belum ada di grup yang dipegang coach mana pun</p></div></div></div>';
    }
    var bar = n ? '<div class="u2c-bar" role="group" aria-label="Tindakan untuk murid terpilih"><b>' + n + ' dipilih</b>' +
      '<button type="button" class="btn pri" data-aksi="pindah">' + (c ? 'Pindahkan ke coach lain' : 'Tetapkan ke coach') + '</button>' +
      (c ? '<button type="button" class="btn warn" data-aksi="lepas">Lepas dari coach</button>' : '') +
      '<button type="button" class="btn" data-aksi="batal">Batal</button></div>' : '';
    box.innerHTML = kepala + '<div class="u2c-cari"><input id="u2cCariMurid" type="search" placeholder="Cari murid di daftar ini" value="' + esc(S.cariMurid) + '" aria-label="Cari murid"><button type="button" class="btn" data-aksi="semua">' +
      (murid.length && murid.every(function (m) { return S.dipilih[m.id]; }) ? 'Hapus semua pilihan' : 'Pilih semua') + '</button></div>' + bar +
      '<ul class="u2r-baris u2c-murid">' + (murid.length ? murid.map(function (m) {
        var lain = c ? namaCoachDari(T, m.id, c.p.id) : '';
        return '<li role="button" tabindex="0" data-um="' + esc(m.id) + '" aria-pressed="' + !!S.dipilih[m.id] + '"><span class="u2c-cek" aria-hidden="true"></span><div><b>' + esc(m.nama) + '</b>' +
          '<small>' + esc(m.kelas) + (m.rating ? ' · rating ' + esc(m.rating) : '') + (lain ? ' · juga dengan ' + esc(lain) : '') + '</small></div></li>';
      }).join('') : '<li class="u2c-kosong">' + (S.cariMurid ? 'Tidak ada murid yang cocok.' : c ? 'Belum ada murid. Klik "Tambah murid".' : 'Semua murid aktif sudah punya coach.') + '</li>') + '</ul>';
    var ci = $('#u2cCariMurid'); if (ci && S.fokusCari) { ci.focus(); ci.setSelectionRange(ci.value.length, ci.value.length); }
  }

  /* ---------- 3. dialog ---------- */
  function tutup() { var m = $('#modal'); if (m) m.classList.remove('on'); }
  function hasil(r, untuk) {
    var t = r.ditambah ? r.ditambah + ' murid ' + (untuk ? 'ditambahkan ke ' + untuk : 'ditambahkan') : r.dilepas + ' murid dilepas';
    if (r.dilewati && r.dilewati.length) t += '. ' + r.dilewati.length + ' murid masih ada di grup bersama; atur lewat tab Grup';
    W.toast(t + '.');
  }
  function kirim(o, untuk, tombol) {
    if (tombol) tombol.disabled = true;
    W.run('coachMurid', [o], function (r) { hasil(r, untuk); S.dipilih = {}; tutup(); W.segarkan(); });
    if (tombol) setTimeout(function () { tombol.disabled = false; }, 6000);   // run() tidak memberi tahu bila gagal: buka lagi supaya bisa dicoba ulang
  }
  /** Dialog Tambah murid ke coach C: cari, saring (semua / tanpa coach), centang banyak sekaligus. */
  function dialogTambah(idCoach) {
    var T = turunan(), c = T.coach.filter(function (x) { return x.p.id === idCoach; })[0]; if (!c) return;
    var A = S.tambah = { cari: '', saring: '', dipilih: {} };
    var sudah = {}; c.murid.forEach(function (m) { sudah[m.id] = 1; });
    var grupSendiri = c.grup.filter(function (g) { return (g.pelatih || []).length === 1; });
    W.modal('<div class="u2c-dlg"><h2>Tambah murid ke ' + esc(c.p.nama) + '</h2><p class="small muted">Centang murid yang akan dipegang coach ini. Murid yang sudah punya coach lain akan punya dua coach; untuk memindahkan, pakai "Pindahkan".</p>' +
      '<div class="u2c-cari"><input id="u2cTCari" type="search" placeholder="Cari nama atau kelas" aria-label="Cari murid"></div>' +
      '<div class="u2r-chip" id="u2cTSaring" role="group" aria-label="Saring"><button type="button" data-f="" aria-pressed="true">Semua</button><button type="button" data-f="tanpa" aria-pressed="false">Tanpa coach</button></div>' +
      '<ul class="u2r-baris u2c-murid u2c-dlg-daftar" id="u2cTDaftar"></ul>' +
      (grupSendiri.length > 1 ? '<label class="u2c-isian">Masukkan ke grup <select id="u2cTGrup">' + grupSendiri.map(function (g) { return '<option value="' + esc(g.id) + '">' + esc(g.nama) + '</option>'; }).join('') + '</select></label>' : '') +
      '<div class="row mt"><button type="button" class="btn pri" id="u2cTKirim" disabled>Tambahkan</button><button type="button" class="btn" id="u2cTBatal">Batal</button></div></div>');
    function isi() {
      var L = T.muridAktif.filter(function (m) { return !sudah[m.id] && cocok(m.nama + ' ' + m.kelas, A.cari) && (A.saring !== 'tanpa' || !(T.coachDari[m.id] || []).length); }).sort(urut);
      $('#u2cTDaftar').innerHTML = L.length ? L.map(function (m) {
        var lain = namaCoachDari(T, m.id);
        return '<li role="button" tabindex="0" data-um="' + esc(m.id) + '" aria-pressed="' + !!A.dipilih[m.id] + '"><span class="u2c-cek" aria-hidden="true"></span><div><b>' + esc(m.nama) + '</b><small>' + esc(m.kelas) +
          (lain ? ' · coach: ' + esc(lain) : ' · belum punya coach') + '</small></div></li>';
      }).join('') : '<li class="u2c-kosong">Tidak ada murid yang cocok.</li>';
      var n = nol(A.dipilih), k = $('#u2cTKirim'); k.disabled = !n; k.textContent = n ? 'Tambahkan ' + n + ' murid' : 'Tambahkan';
    }
    $('#u2cTCari').oninput = function () { A.cari = this.value; isi(); };
    $('#u2cTSaring').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; A.saring = b.dataset.f;
      [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); isi();
    };
    $('#u2cTDaftar').onclick = function (e) { var li = e.target.closest('[data-um]'); if (!li) return; if (A.dipilih[li.dataset.um]) delete A.dipilih[li.dataset.um]; else A.dipilih[li.dataset.um] = 1; isi(); };
    $('#u2cTBatal').onclick = tutup;
    $('#u2cTKirim').onclick = function () { var g = $('#u2cTGrup'); kirim({ op: 'tambah', coach: idCoach, murid: Object.keys(A.dipilih), grup: g ? g.value : '' }, c.p.nama, this); };
    isi(); if (W.matchMedia('(min-width:900px)').matches) $('#u2cTCari').focus();
  }
  /** Pilih coach tujuan (pindah, atau tetapkan murid tanpa coach). */
  function dialogPindah(asal) {
    var T = turunan(), ids = Object.keys(S.dipilih); if (!ids.length) return;
    var tujuan = T.coach.filter(function (x) { return x.p.id !== asal; }), pilihan = '';
    W.modal('<div class="u2c-dlg"><h2>' + (asal === TANPA ? 'Tetapkan' : 'Pindahkan') + ' ' + ids.length + ' murid ke…</h2>' +
      (asal === TANPA ? '' : '<p class="small muted">Murid dilepas dari grup khusus ' + esc(T.pel[asal] ? T.pel[asal].nama : '') + ' lalu dimasukkan ke grup coach tujuan. Grup bersama beberapa coach tidak diubah.</p>') +
      '<ul class="u2r-baris u2c-murid" id="u2cPDaftar">' + tujuan.map(function (c) {
        return '<li role="button" tabindex="0" data-uc="' + esc(c.p.id) + '" aria-pressed="false"><span class="u2c-radio" aria-hidden="true"></span><div><b>' + esc(c.p.nama) + '</b><small>' + c.murid.length + ' murid · ' + c.grup.length + ' grup</small></div></li>';
      }).join('') + '</ul><div class="row mt"><button type="button" class="btn pri" id="u2cPKirim" disabled>Pilih coach tujuan</button><button type="button" class="btn" id="u2cPBatal">Batal</button></div></div>');
    $('#u2cPDaftar').onclick = function (e) {
      var li = e.target.closest('[data-uc]'); if (!li) return; pilihan = li.dataset.uc;
      [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', String(x === li)); });
      var k = $('#u2cPKirim'); k.disabled = false; k.textContent = (asal === TANPA ? 'Tetapkan' : 'Pindahkan') + ' ke ' + T.pel[pilihan].nama;
    };
    $('#u2cPBatal').onclick = tutup;
    $('#u2cPKirim').onclick = function () {
      kirim(asal === TANPA ? { op: 'tambah', coach: pilihan, murid: ids } : { op: 'pindah', coach: asal, ke: pilihan, murid: ids }, T.pel[pilihan].nama, this);
    };
  }
  /** Konfirmasi lepas (tanpa dialog bawaan browser). */
  function dialogLepas(asal) {
    var T = turunan(), ids = Object.keys(S.dipilih), nama = T.pel[asal] ? T.pel[asal].nama : ''; if (!ids.length) return;
    W.modal('<div class="u2c-dlg"><h2>Lepas ' + ids.length + ' murid dari ' + esc(nama) + '?</h2><p>Murid dikeluarkan dari grup khusus ' + esc(nama) + ' dan menjadi <b>murid tanpa coach</b> (bila tidak ada coach lain). ' +
      'Murid, hasil, tugas, dan akses puzzle <b>tidak dihapus</b>. Grup yang dipegang bersama coach lain tidak diubah.</p>' +
      '<div class="row mt"><button type="button" class="btn warn" id="u2cLKirim">Lepas ' + ids.length + ' murid</button><button type="button" class="btn" id="u2cLBatal">Batal</button></div></div>');
    $('#u2cLBatal').onclick = tutup;
    $('#u2cLKirim').onclick = function () { kirim({ op: 'lepas', coach: asal, murid: ids }, '', this); };
  }

  /* ---------- 4. penangan klik (satu penangan untuk seluruh halaman) ---------- */
  function ketuk(e) {
    var t = e.target, el;
    if ((el = t.closest('#u2cDaftar [data-uc]'))) { S.pilih = el.dataset.uc; S.dipilih = {}; S.cariMurid = ''; S.rinci = true; gambar(); W.scrollTo(0, 0); return; }
    if ((el = t.closest('#u2cRinci [data-um]'))) {
      var id = el.dataset.um; if (S.dipilih[id]) delete S.dipilih[id]; else S.dipilih[id] = 1; S.fokusCari = false; gambar(); return;
    }
    if (!(el = t.closest('#u2cRinci [data-aksi]'))) return;
    var a = el.dataset.aksi;
    if (a === 'balik') { S.rinci = false; gambar(); return; }
    if (a === 'tambah') return dialogTambah(S.pilih);
    if (a === 'pindah') return dialogPindah(S.pilih);
    if (a === 'lepas') return dialogLepas(S.pilih);
    if (a === 'batal') { S.dipilih = {}; gambar(); return; }
    if (a === 'semua') {
      var T = turunan(), semua = (S.pilih === TANPA ? T.tanpa : (T.coach.filter(function (c) { return c.p.id === S.pilih; })[0] || { murid: [] }).murid).filter(function (m) { return cocok(m.nama + ' ' + m.kelas, S.cariMurid); });
      var penuh = semua.length && semua.every(function (m) { return S.dipilih[m.id]; });
      semua.forEach(function (m) { if (penuh) delete S.dipilih[m.id]; else S.dipilih[m.id] = 1; }); gambar();
    }
  }
  function pasang() {
    var sec = $('#coach'); if (!sec || sec._coach) return; sec._coach = true;
    sec.addEventListener('click', ketuk);
    sec.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute('role') === 'button') { e.preventDefault(); ketuk(e); } });
    sec.addEventListener('input', function (e) {
      if (e.target.id === 'u2cCariMurid') { S.cariMurid = e.target.value; S.fokusCari = true; gambar(); }
      if (e.target.id === 'u2cCariCoach') { S.cariCoach = e.target.value; gambar(); }
    });
  }
  W.ECA_COACH = { gambar: function () { pasang(); gambar(); }, turunan: turunan };
})();
