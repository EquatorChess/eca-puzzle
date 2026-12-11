/* UI v2 — MATERI (halaman kursus). Dimuat defer setelah ikon.js + sesi.js.
   SUARA KUDI: mengganti suara robot peramban (speechSynthesis) dengan klip suara Kudi baru dari ElevenLabs
   (suara/kudi_<kunci>_<id|en>.mp3, sama dengan latihan). Hanya hal penting yang diucapkan, bukan seluruh teks soal:
     - soal baru / tombol speaker gelembung : "Putih jalan" / "Hitam jalan" (kudi_giliran_putih / _hitam)
     - lembar umpan balik benar             : kudi_benar_1..3 (acak)
     - lembar umpan balik salah             : kudi_coba_lagi
   Mengikuti sakelar suara Kudi di menu halaman (eca_tts). Klip yang tidak ada = diam (tidak ada suara robot).
   Cara: TTS.say (milik halaman, dipanggil speak/speakQ) diganti; TTS dan cur adalah variabel global halaman. */
(function () {
  'use strict';
  var d = document, audio = null;
  function lang() { try { return LANG === 'en' ? 'en' : 'id'; } catch (e) { return 'id'; } }
  function nyala() { try { return localStorage.getItem('eca_tts') !== '0'; } catch (e) { return true; } }
  function main(kunci) {
    if (!nyala()) return;
    try { if (audio) { audio.pause(); audio = null; } } catch (e) {}
    var a = new Audio('suara/kudi_' + kunci + '_' + lang() + '.mp3');
    audio = a;
    var p = a.play(); if (p && p.catch) p.catch(function () {});
  }
  function giliran() { try { return cur && cur.p && cur.p.side === 'b' ? 'giliran_hitam' : 'giliran_putih'; } catch (e) { return 'giliran_putih'; } }
  var T; try { T = TTS; } catch (e) { T = null; }
  if (T) {
    T.say = function (tx, tombol) {
      /* hanya panggilan dari soal/tombol speaker (speakQ memberi #bSpk); teks umpan balik panjang dilewati */
      if (tombol && tombol.id === 'bSpk') {
        main(giliran());
        tombol.classList.add('talk'); setTimeout(function () { tombol.classList.remove('talk'); }, 1200);
      }
    };
  }
  var sheet = d.getElementById('sheet'), terakhir = '';
  if (sheet) new MutationObserver(function () {
    var c = sheet.className, kunci = '';
    if (!/\bshow\b/.test(c)) { terakhir = ''; return; }
    if (/\bok\b/.test(c)) kunci = 'ok'; else if (/\bno\b/.test(c)) kunci = 'no';
    if (!kunci || c === terakhir) return;
    terakhir = c;
    main(kunci === 'ok' ? 'benar_' + (1 + Math.floor(Math.random() * 3)) : 'coba_lagi');
  }).observe(sheet, { attributes: true, attributeFilter: ['class'] });
})();
