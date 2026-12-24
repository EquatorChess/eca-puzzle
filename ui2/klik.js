/* ============================================================
   UI v2 — SUARA KLIK untuk semua tombol dan tautan (Rahma, 24 Des 2026: situs terlalu sunyi).
   Menggantikan klik lama (site/klik.js, sangat pelan); pasang_ui2.py mematikan yang lama di halaman yang memuat berkas ini.
   latihan.html punya suara kliknya sendiri (SX). Menghormati sakelar suara murid (localStorage eca_snd = 0).
   Memakai 'click', bukan 'pointerdown': di HP hanya ketukan selesai yang diizinkan membuka suara.
   ============================================================ */
(function () {
  'use strict';
  var ctx = null,
    akhir = 0;
  function nyala() {
    try {
      return localStorage.getItem('eca_snd') !== '0';
    } catch (e) {
      return true;
    }
  }
  function nada(t, dari, ke, lama, keras) {
    var o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(dari, t);
    o.frequency.exponentialRampToValueAtTime(ke, t + lama);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(keras, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + lama + 0.02);
  }
  function klik() {
    var n = Date.now();
    if (!nyala() || n - akhir < 60) return;
    akhir = n;
    try {
      if (!ctx) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return;
        ctx = new C();
      }
      var bunyi = function () {
        var t = ctx.currentTime + 0.005;
        nada(t, 520, 880, 0.07, 0.38);
        nada(t + 0.035, 1040, 1320, 0.06, 0.16);
      };
      if (ctx.state === 'running') bunyi();
      else ctx.resume().then(bunyi, function () {});
    } catch (e) {}
  }
  addEventListener(
    'click',
    function (e) {
      var el = e.target && e.target.closest && e.target.closest('button,a[href],[role=button],[role=tab],summary,.btn,[data-go]');
      if (el && !el.disabled && el.getAttribute('aria-disabled') !== 'true' && !el.hasAttribute('data-nosfx')) klik();
    },
    { capture: true, passive: true },
  );
})();
