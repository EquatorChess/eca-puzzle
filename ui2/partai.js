/* ============================================================
   UI v2 — PARTAI MURID, SISI PELATIH (partai.html). Dimuat di semua halaman (v2 = satu-satunya tampilan sejak 12 Des 2026).
   Logika lama (masuk pelatih, daftar, putar ulang, analisis, catatan) tidak diubah. Berkas ini:
     1. header: logo negatif resmi + label PARTAI MURID
     2. baris daftar gaya mockup: avatar bot + kotak M/K/S, "Murid vs Bot (rating)", tanda mode Easy/Normal/Hard,
        jumlah petunjuk/undo, Dianalisis/Belum dianalisis, Ada catatan. SELURUH baris bisa diketuk.
     3. chip penyaring: Semua / Belum dianalisis / Ada catatan (menyaring daftar yang sudah dimuat)
   barisPartai/renderDaftar lama adalah fungsi tingkat atas, jadi dibungkus lewat window.<nama>.
   Variabel lama L, BOT_PER_SLUG, avatar, tgl, bukaDetail, bukaDaftar dibaca langsung (lingkup skrip global).
   ============================================================ */
(function () {
  'use strict';
  var U = window.ECA_UI2, d = document, W = window;
  if (!U || !d.documentElement.classList.contains('ui2') || !d.getElementById('barisP') || typeof W.barisPartai !== 'function') return;
  var ikon = U.ikon;
  function $(s) { return d.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 1. header ---------- */
  var bar = $('.hd .bar');
  if (bar && !$('.u2p-logo')) {
    var a = d.createElement('a'); a.className = 'u2p-logo'; a.href = 'index.html'; a.setAttribute('aria-label', 'Beranda');
    a.innerHTML = '<img src="logo.svg" alt="Equator Chess Academy" width="114" height="36">';
    bar.insertBefore(a, bar.firstChild);
  }
  var f = $('.fil'); if (f && !$('.u2p-cariIk')) f.insertAdjacentHTML('afterbegin', ikon('cari', 'u2p-cariIk'));

  /* ---------- 2. baris partai ---------- */
  var MODE = { easy: ['Easy', 'm-easy'], normal: ['Normal', 'm-normal'], hard: ['Hard', 'm-hard'] };
  var HS = { menang: ['M', 'menang'], kalah: ['K', 'kalah'], remis: ['S', 'seri'] };
  var asliBaris = W.barisPartai;
  W.barisPartai = function (p) {
    var r = asliBaris.apply(this, arguments);   // elemen lama: penangan klik/keyboard (buka detail) sudah terpasang
    var b = BOT_PER_SLUG[p.bot] || { nama: p.bot, slug: p.bot }, h = HS[p.hasil] || ['?', 'seri'], m = MODE[p.mode];
    var nama = p.nama || p.id_murid || L.nama || 'Murid';
    var tanda = [];
    if (m) tanda.push('<span class="' + m[1] + '">' + m[0] + '</span>');
    else if (p.mode == null && !p.hint && !p.undo) tanda.push('<span>Mode lama</span>');
    if (p.mode !== 'hard' && (p.hint || p.undo)) tanda.push('<span class="pakai" title="petunjuk dipakai">' + ikon('lampu') + (p.hint || 0) + '</span><span class="pakai" title="undo dipakai">' + ikon('undo') + (p.undo || 0) + '</span>');
    tanda.push(p.analisis ? '<span class="an">' + ikon('cek') + 'Dianalisis' + (p.akurasi != null ? ' · ' + esc(p.akurasi) + '%' : '') + '</span>' : '<span>Belum dianalisis</span>');
    if (p.catatan) tanda.push('<span class="cat">' + ikon('catatan') + 'Ada catatan</span>');
    r.innerHTML = '<span class="u2p-av"><img alt="" width="56" height="56" loading="lazy" src="' + esc(avatar(b.slug || p.bot)) + '"><span class="u2-hasil u2-hasil--' + h[1] + '" aria-label="' + esc(HASIL[p.hasil] || p.hasil) + '">' + h[0] + '</span></span>' +
      '<div class="tx"><b><button type="button" class="nm"></button> <span>vs ' + esc(b.nama) + ' (' + esc(p.rating_bot) + ')</span></b>' +
      '<small>' + esc(tgl(p.waktu)) + ' · murid ' + (p.warna === 'h' ? 'Hitam' : 'Putih') + ' · ' + Math.ceil((p.langkah || 0) / 2) + ' langkah</small>' +
      '<div class="u2p-tanda">' + tanda.join('') + '</div></div>' + ikon('kanan', 'u2r-chev');
    var nm = r.querySelector('.nm'); nm.textContent = nama;
    if (!L.murid && p.id_murid) { nm.title = 'Lihat semua partai murid ini'; nm.onclick = function (e) { e.stopPropagation(); bukaDaftar(p.id_murid, nama); }; }
    else nm.tabIndex = -1;
    r.setAttribute('aria-label', nama + ' vs ' + b.nama + ', ' + (HASIL[p.hasil] || p.hasil));
    r.dataset.an = p.analisis ? '1' : '0'; r.dataset.cat = p.catatan ? '1' : '0';
    return r;
  };

  /* ---------- 3. chip penyaring ---------- */
  var F = '';
  var chip = d.createElement('div'); chip.className = 'u2p-chip'; chip.setAttribute('role', 'group'); chip.setAttribute('aria-label', 'Saring partai');
  $('#barisP').parentNode.insertBefore(chip, $('#barisP'));
  chip.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; F = b.dataset.f; gambarChip(); };
  function gambarChip() {
    var it = L.items || [], nb = it.filter(function (p) { return !p.analisis; }).length, nc = it.filter(function (p) { return p.catatan; }).length;
    chip.innerHTML = [['', 'Semua'], ['belum', 'Belum dianalisis ' + nb], ['catatan', 'Ada catatan ' + nc]].map(function (c) {
      return '<button type="button" data-f="' + c[0] + '" aria-pressed="' + (F === c[0]) + '">' + c[1] + '</button>'; }).join('');
    var bp = $('#barisP'); bp.classList.toggle('f-belum', F === 'belum'); bp.classList.toggle('f-catatan', F === 'catatan');
  }
  var asliRender = W.renderDaftar;
  if (typeof asliRender === 'function') W.renderDaftar = function () { asliRender.apply(this, arguments); gambarChip(); };
  gambarChip();
  if (typeof L !== 'undefined' && L.items && L.items.length) W.renderDaftar();
})();
