/* ============================================================
   Pemutar homework "Lembar jawaban" (disetujui Rahma 26 Des 2026).
   Dimuat pr.html setelah mesin.js dan catatan.js; DATA (isi pr/<kode>.json) dan ECA_RT sudah ada di window.

   Alur: soal -> jawaban ditulis di lembar (salah dicoret) -> kertas penjelasan -> soal berikutnya -> lembar penuh.

   KONTRAK dengan sync.js (pengirim hasil, tidak diubah): fungsi global record(me) dan summary() dibungkus olehnya,
   dan ia membaca variabel global DATA, P, R, idx, LANG serta elemen #sum (h2 di dalamnya). Jangan ganti nama-nama itu.
   ============================================================ */
const $ = (id) => document.getElementById(id);
const amanHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const gerakSedikit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const simpan = {
  baca(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  tulis(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};

/* ===== kalimat antarmuka ===== */
const BUAH = { p: 'pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
const TEKS = {
  id: {
    kode: 'id', beranda: 'Kembali ke Beranda', tersimpan: 'Tersimpan otomatis', pelatih: 'Mode pelatih, hasil tidak dicatat', bahasa: 'Switch to English',
    suaraMati: 'Matikan suara', suaraNyala: 'Nyalakan suara', lembar: 'Lembar jawaban', nama: 'Nama', terisi: 'Terisi', bukaLembar: 'Buka lembar jawaban', tutupLembar: 'Tutup lembar',
    papan: 'Papan catur', dari: (n) => 'dari ' + n, soal: (n) => 'Soal ' + n, selesaiAria: ', selesai',
    w: 'White to move', b: 'Black to move', petunjuk: (n) => 'Petunjuk Kudi (' + n + ')', petunjukHp: (n) => 'Petunjuk (' + n + ')', lihatJawaban: 'Lihat jawaban', lewati: 'Lewati dulu', lewatiHp: 'Lewati',
    awalSub: 'Langkahmu kutulis di lembar jawaban.', separuh: 'Separuh lembar sudah terisi. Boleh istirahat sebentar.',
    salahQ: 'Belum tepat. Coba lagi!', hampirQ: 'Hampir! Ada langkah yang lebih kuat.', salahSub: (x) => x + ' tercatat sebagai jawabanmu di lembar. Alasannya bisa kamu lihat setelah soal ini selesai.',
    tidakBisa: 'Bidak itu tidak bisa ke sana.', lanjutSub: 'Lawan sudah menjawab. Sekarang giliranmu lagi.',
    p2: 'Gerakkan bidak di kotak hijau.', p3: 'Jalan dari kotak hijau ke kotak hijau.', promosi: 'Pilih bidak untuk promotion',
    awal: 'Ke posisi awal', mundur: 'Mundur satu langkah', maju: 'Maju satu langkah', akhir: 'Ke akhir variasi', kembali: 'Kembali', lanjut: 'Lanjut', berikut: 'Soal berikutnya', hasil: 'Lihat hasil',
    semua: 'Lihat semua', satu: 'Satu per satu', catatan: 'Catatan penjelasan', cekPaham: 'Cek paham', betul: 'Betul! ', hampir: 'Hampir. ',
    penjelasan: 'Penjelasan', partai: 'Di partai aslinya', variasi: 'Variasi', lanjutan: 'Lanjutan partai', langkahJudul: 'Langkah demi langkah', alasanJudul: 'Kenapa jitu?',
    altJudul: 'Jawabanmu juga benar', altIsi: 'juga benar. Penjelasan berikutnya memakai jawaban utama.', salahJudul: 'Kenapa jawabanmu salah',
    salahAwal: (x, k, ada) => 'Kamu menjawab ' + x + '. ' + (k === 'near' ? 'Masih masuk akal, tetapi ada langkah yang lebih kuat.' + (ada ? ' Kelanjutannya:' : '') : ada ? 'Ini balasan lawan:' : k === 'blunder' ? 'Langkah ini berbahaya.' : 'Lawan bisa membalas dengan kuat.'),
    penuh: 'Lembarmu penuh!', latih: (a) => 'Yang masih perlu dilatih: ' + a.join(' dan ') + '.', sempurna: 'Semua soal benar di jawaban pertama. Kamu siap ke set berikutnya!',
    bintang: 'Bintang', pertama: 'Benar di jawaban pertama', pertamaHp: 'Benar pertama', selesai: 'SELESAI', bagikan: 'Bagikan lembar', ulangi: (n) => 'Ulangi ' + n + ' soal yang sempat salah',
    terunduh: 'Gambar lembar tersimpan di perangkatmu.', gagalBagi: 'Lembar belum bisa dibagikan. Coba lagi, ya.', homework: 'Homework', set: 'Set', keBeranda: 'Ke Beranda',
  },
  en: {
    kode: 'en', beranda: 'Back to home', tersimpan: 'Saved automatically', pelatih: 'Coach mode, results are not recorded', bahasa: 'Ganti ke Bahasa Indonesia',
    suaraMati: 'Turn sound off', suaraNyala: 'Turn sound on', lembar: 'Answer sheet', nama: 'Name', terisi: 'Filled', bukaLembar: 'Open the answer sheet', tutupLembar: 'Close the sheet',
    papan: 'Chessboard', dari: (n) => 'of ' + n, soal: (n) => 'Puzzle ' + n, selesaiAria: ', done',
    w: 'White to move', b: 'Black to move', petunjuk: (n) => "Kudi's hint (" + n + ')', petunjukHp: (n) => 'Hint (' + n + ')', lihatJawaban: 'Show answer', lewati: 'Skip for now', lewatiHp: 'Skip',
    awalSub: 'I write your moves on the answer sheet.', separuh: 'Half of the sheet is filled. You can take a short break.',
    salahQ: 'Not quite. Try again!', hampirQ: 'Almost! There is a stronger move.', salahSub: (x) => x + ' is written on the sheet as your answer. You can see why after you finish this puzzle.',
    tidakBisa: 'That piece cannot go there.', lanjutSub: 'Your opponent has replied. Now it is your turn again.',
    p2: 'Move the piece on the green square.', p3: 'Go from the green square to the green square.', promosi: 'Choose a promotion piece',
    awal: 'To the starting position', mundur: 'Back one move', maju: 'Forward one move', akhir: 'To the end of the line', kembali: 'Back', lanjut: 'Next', berikut: 'Next puzzle', hasil: 'See results',
    semua: 'Show all', satu: 'One by one', catatan: 'Explanation notes', cekPaham: 'Quick check', betul: 'Right! ', hampir: 'Almost. ',
    penjelasan: 'Explanation', partai: 'In the original game', variasi: 'Variation', lanjutan: 'Game continuation', langkahJudul: 'Step by step', alasanJudul: 'Why does it work?',
    altJudul: 'Your answer is right too', altIsi: 'is right too. The next notes use the main answer.', salahJudul: 'Why your answer was wrong',
    salahAwal: (x, k, ada) => 'You answered ' + x + '. ' + (k === 'near' ? 'It is reasonable, but there is a stronger move.' + (ada ? ' It continues:' : '') : ada ? 'Your opponent replies:' : k === 'blunder' ? 'This move is dangerous.' : 'Your opponent can reply strongly.'),
    penuh: 'Your sheet is full!', latih: (a) => 'Still to practice: ' + a.join(' and ') + '.', sempurna: 'Every puzzle was right on the first answer. You are ready for the next set!',
    bintang: 'Stars', pertama: 'Right on the first answer', pertamaHp: 'First try', selesai: 'DONE', bagikan: 'Share the sheet', ulangi: (n) => 'Redo ' + n + (n === 1 ? ' puzzle you missed' : ' puzzles you missed'),
    terunduh: 'The sheet picture is saved on your device.', gagalBagi: 'The sheet could not be shared. Please try again.', homework: 'Homework', set: 'Set', keBeranda: 'Home',
  },
};
var LANG = simpan.baca('eca_lang') === 'en' ? 'en' : 'id';
let S = TEKS[LANG];

/* ===== keadaan ===== */
const P = DATA.puzzles;
const N = P.length;
let idx = 0;
/** Hasil PERTAMA tiap soal (dikirim sync.js); mengulang soal tidak mengubahnya. */
let R = [];
/** Isi lembar: { salah: [notasi], benar: [notasi], bintang, selesai, untuk: jawaban murid bagi catatan.js }. */
let baris = P.map(() => barisKosong());
/** Soal yang sedang/pernah dikerjakan; soal yang dilewati dilanjutkan dari sini. */
let kerja = [];
let cur = null;
let tampilan = 'soal'; // 'soal' | 'hasil'
function barisKosong() { return { salah: [], benar: [], bintang: 0, selesai: false, untuk: { salah: [], alt: '' } }; }

/* ===== suara Kudi (klip ElevenLabs di suara/) ===== */
let klip = null;
function kudi(kunci) {
  if (!AU.on || simpan.baca('eca_tts') === '0') return;
  try { if (klip) klip.pause(); klip = new Audio('suara/kudi_' + kunci + '_' + LANG + '.mp3'); const j = klip.play(); if (j && j.catch) j.catch(() => {}); } catch (e) {}
}
function bunyi(info) { AU.play(info.mate ? 'mate' : info.chk ? 'check' : info.cap ? 'cap' : info.castle ? 'castle' : info.promo ? 'promo' : info.pt === 'n' ? 'hoof' : 'move'); }

/* ===== papan: 64 petak (tombol) + lapisan bidak yang bergeser ===== */
const papan = (() => {
  const el = $('papanKotak');
  const petak = [];
  let balik = false;
  let bidak = []; // {ch, sq, el}
  const lapis = document.createElement('div');
  lapis.className = 'lapis';
  const tempat = (sq) => { const k = balik ? 63 - sq : sq; return [k & 7, k >> 3]; };
  const taruh = (o) => { const [x, y] = tempat(o.sq); o.el.style.transform = 'translate(' + x * 100 + '%,' + y * 100 + '%)'; };
  function bangun(b) {
    balik = b;
    el.innerHTML = '';
    petak.length = 0;
    for (let v = 0; v < 64; v++) {
      const sq = balik ? 63 - v : v;
      const t = document.createElement('button');
      t.type = 'button';
      t.dataset.sq = sq;
      t.setAttribute('data-nosfx', '');
      petak[sq] = t;
      el.appendChild(t);
    }
    lapis.innerHTML = '';
    bidak = [];
    el.appendChild(lapis);
    /* notasi di dalam petak: angka di kolom kiri, huruf di baris bawah (urutan tampilan v = baris*8 + kolom) */
    const tulis = (v, kelas, teks) => { const s = document.createElement('span'); s.className = kelas; s.textContent = teks; s.setAttribute('aria-hidden', 'true'); petak[balik ? 63 - v : v].appendChild(s); };
    for (let r = 0; r < 8; r++) tulis(r * 8, 'nb', balik ? r + 1 : 8 - r);
    for (let c = 0; c < 8; c++) tulis(56 + c, 'hf', 'abcdefgh'[balik ? 7 - c : c]);
  }
  /** Tampilkan posisi; bidak yang sama digeser, bukan digambar ulang. */
  function posisi(b, langsung) {
    const sisa = bidak.filter((o) => b[o.sq] !== o.ch);
    bidak = bidak.filter((o) => b[o.sq] === o.ch);
    const isi = {};
    bidak.forEach((o) => (isi[o.sq] = 1));
    lapis.classList.toggle('diam', !!langsung || gerakSedikit);
    const kurang = [];
    for (let s = 0; s < 64; s++) if (b[s] && !isi[s]) kurang.push(s);
    for (const s of kurang.slice()) {
      const j = sisa.findIndex((o) => o.ch === b[s]);
      if (j < 0) continue;
      const o = sisa.splice(j, 1)[0];
      o.sq = s;
      lapis.appendChild(o.el);
      taruh(o);
      bidak.push(o);
      kurang.splice(kurang.indexOf(s), 1);
    }
    sisa.forEach((o) => o.el.remove());
    for (const s of kurang) {
      const e = document.createElement('i');
      e.style.backgroundImage = 'url(bidak/' + (isW(b[s]) ? 'w' : 'b') + b[s].toLowerCase() + '.svg)';
      const o = { ch: b[s], sq: s, el: e };
      taruh(o);
      lapis.appendChild(e);
      bidak.push(o);
    }
    for (let s = 0; s < 64; s++) petak[s].setAttribute('aria-label', sqn(s) + (b[s] ? ' ' + (isW(b[s]) ? 'White ' : 'Black ') + BUAH[b[s].toLowerCase()] : ''));
  }
  /** Kelas tanda per petak: {lm:[..], sel:[..], gl, bad, rg, dot, cap, ck}. */
  function tanda(t) {
    for (let s = 0; s < 64; s++) {
      let c = 'sq ' + (((s >> 3) + s) % 2 ? 'sd' : 'sl');
      for (const k in t) if (t[k].includes(s)) c += ' ' + k;
      petak[s].className = c;
    }
  }
  const di = (e) => {
    const r = el.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * 8), y = Math.floor(((e.clientY - r.top) / r.height) * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return -1;
    return balik ? 63 - (y * 8 + x) : y * 8 + x;
  };
  /* ketuk-ketuk atau seret; petak juga bisa dipakai lewat papan ketik (Enter) */
  let seret = null;
  el.addEventListener('pointerdown', (e) => {
    const s = di(e);
    if (s < 0 || !bolehJalan()) return;
    if (!milikku(s)) return;
    const o = bidak.find((x) => x.sq === s);
    seret = { s, o, x: e.clientX, y: e.clientY, geser: false, sudah: cur.sel === s };
    pilih(s);
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
  });
  el.addEventListener('pointermove', (e) => {
    if (!seret || !seret.o) return;
    if (Math.hypot(e.clientX - seret.x, e.clientY - seret.y) > 7) seret.geser = true;
    if (!seret.geser) return;
    const r = el.getBoundingClientRect(), u = r.width / 8;
    seret.o.el.classList.add('angkat');
    seret.o.el.style.transform = 'translate(' + (e.clientX - r.left - u / 2) + 'px,' + (e.clientY - r.top - u / 2) + 'px)';
  });
  let abaikan = 0;
  const lepas = (e, batal) => {
    if (!seret) return;
    const d = seret;
    seret = null;
    if (d.o) { d.o.el.classList.remove('angkat'); taruh(d.o); }
    abaikan = Date.now();
    if (batal) return;
    const s = di(e);
    if (d.geser) { if (s >= 0 && s !== d.s) coba(d.s, s); }
    else if (d.sudah) pilih(-1);
  };
  el.addEventListener('pointerup', (e) => lepas(e, false));
  el.addEventListener('pointercancel', (e) => lepas(e, true));
  el.addEventListener('click', (e) => {
    if (e.detail && Date.now() - abaikan < 80) return;
    const t = e.target.closest('[data-sq]'), s = t ? +t.dataset.sq : di(e);
    if (s < 0 || !bolehJalan()) return;
    if (cur.sel >= 0 && cur.sel !== s && (!milikku(s) || rokade(cur.sel, s))) coba(cur.sel, s);
    else if (milikku(s)) pilih(s);
  });
  el.addEventListener('touchstart', (e) => { const s = e.touches.length === 1 ? di(e.touches[0]) : -1; if (s >= 0 && bolehJalan() && milikku(s)) e.preventDefault(); }, { passive: false });
  return { bangun, posisi, tanda, el };
})();
const bolehJalan = () => tampilan === 'soal' && cur && !cur.over && !cur.lock;
const milikku = (s) => { const x = cur.pos.b[s]; return !!x && isW(x) === (cur.pos.turn === 'w'); };
/** Ketuk/seret King ke Rook sendiri = castling. Mengembalikan petak tujuan King, atau 0. */
function rokade(f, t) {
  const b = cur.pos.b;
  if ((b[f] || '').toLowerCase() !== 'k' || (b[t] || '').toLowerCase() !== 'r' || isW(b[f]) !== isW(b[t])) return 0;
  const m = legal(cur.pos).find((x) => x.f === f && x.castle === (t > f ? 'K' : 'Q'));
  return m ? m.t : 0;
}
const petakLangkah = (m) => (m ? [m.f, m.t] : []);
const raja = (pos) => (inCheck(pos) ? [pos.b.indexOf(pos.turn === 'w' ? 'K' : 'k')] : []);
const langkahUci = (u) => (u ? { f: sqi(u.slice(0, 2)), t: sqi(u.slice(2, 4)) } : null);

/** Tanda papan selama soal dikerjakan. */
function tandaiSoal() {
  const g = cur.hl, a = cur.node && cur.node.a[0].u, t = { lm: petakLangkah(cur.last), ck: raja(cur.pos), sel: cur.sel >= 0 ? [cur.sel] : [], gl: [] };
  if (g > 1) t.gl.push(sqi(a.slice(0, 2)));
  if (g > 2) t.gl.push(sqi(a.slice(2, 4)));
  if (cur.bad >= 0) t.bad = [cur.bad];
  if (cur.sel >= 0) {
    const L = legal(cur.pos).filter((m) => m.f === cur.sel);
    t.cap = L.filter((m) => cur.pos.b[m.t] || m.ep).map((m) => m.t);
    t.dot = L.filter((m) => !cur.pos.b[m.t] && !m.ep).map((m) => m.t);
  }
  papan.tanda(t);
}
function pilih(s) { if (s >= 0 && s !== cur.sel) AU.play('tick'); cur.sel = s; tandaiSoal(); }

/* ===== waktu aktif (berhenti saat tab disembunyikan) ===== */
const lama = (m) => m.act + (m.t0 ? performance.now() - m.t0 : 0);
function henti(m) { if (m && m.t0) { m.act += performance.now() - m.t0; m.t0 = null; } }
document.addEventListener('visibilitychange', () => {
  if (!cur || cur.over || tampilan !== 'soal') return;
  if (document.hidden) henti(cur);
  else if (!cur.t0) cur.t0 = performance.now();
});

/* ===== mengerjakan soal ===== */
function start(i) {
  hentiPutar();
  if (cur && !cur.over) henti(cur);
  idx = i;
  tampilan = 'soal';
  tutupLembar();
  const p = P[i];
  if (baris[i].selesai) {
    if (!kerja[i]) return;
    cur = kerja[i];
    papan.bangun(p.side === 'b');
    gambar();
    bukaCatatan();
    return;
  }
  if (!kerja[i]) {
    const pos = parseFen(p.fen);
    kerja[i] = { p, pos, node: p.tree, step: 0, sel: -1, bad: -1, hl: 0, hints: 0, over: false, lock: false, act: 0, t0: null, t1: null, last: langkahUci(p.last), misses: [], played: [], log: [], pesan: '' };
  }
  cur = kerja[i];
  cur.lock = false;
  cur.bad = cur.sel = -1;
  cur.t0 = performance.now();
  papan.bangun(p.side === 'b');
  papan.posisi(cur.pos.b, true);
  tandaiSoal();
  gambar();
  scrollTo(0, 0);
  kudi(p.side === 'b' ? 'giliran_hitam' : 'giliran_putih');
}

/** Murid mencoba langkah dari petak f ke petak tq. */
async function coba(f, tq) {
  const me = cur;
  tq = rokade(f, tq) || tq;
  const L = legal(me.pos).filter((m) => m.f === f && m.t === tq);
  let m = L[0];
  me.sel = -1;
  if (!m) { AU.play('no'); me.pesan = 'tidak'; tandaiSoal(); gambarSoal(); return; }
  if (L.length > 1 && m.p) {
    me.lock = true;
    const jadi = await pilihPromosi(me.pos.turn);
    if (cur !== me) return;
    me.lock = false;
    if (!jadi) { tandaiSoal(); return; }
    m = L.find((x) => x.p === jadi);
  }
  if (me.t1 == null) me.t1 = lama(me);
  me.lock = true;
  const u = uciOf(m), san = sanOf(me.pos, m), ada = me.node.a.find((e) => e.u === u || e.u + 'q' === u);
  const no = (parseInt(me.p.fen.split(' ')[5] || '1', 10) || 1) + me.step;
  me.log.push({ s: no + (me.p.side === 'w' ? '. ' : '... ') + san, ok: !!ada, k: '' });
  const info = moveInfo(me.pos, m), baru = applyM(me.pos, m);
  papan.posisi(baru.b);
  bunyi(info);
  if (ada) return benar(me, ada, m, baru, san, info);
  salah(me, u, m, san);
}

async function benar(me, ada, m, baru, san, info) {
  me.pos = baru;
  me.last = m;
  me.played.push(ada.u);
  me.pesan = '';
  baris[idx].benar.push(san);
  tulis = idx;
  tandaiSoal();
  setTimeout(() => AU.play('ok', 1), info.cap || info.chk ? 170 : 130);
  gambarLembar();
  if (ada.r && ada.n && ada.full && !ada.mate) {
    await tunggu(750);
    if (cur !== me) return;
    const r = findM(me.pos, ada.r);
    bunyi(moveInfo(me.pos, r));
    me.pos = applyM(me.pos, r);
    me.last = r;
    me.played.push(ada.r);
    me.node = ada.n;
    me.step++;
    me.hl = 0;
    me.pesan = 'lanjut';
    me.lock = false;
    papan.posisi(me.pos.b);
    tandaiSoal();
    gambarSoal();
    return;
  }
  await tunggu(500);
  if (cur !== me) return;
  selesai(me, false);
}

function salah(me, u, m, san) {
  const w = me.node.w[u] || { k: 'bad', l: [] }, b = baris[idx];
  me.log[me.log.length - 1].k = { near: 'h', bad: 't', blunder: 'b' }[w.k] || 't';
  me.misses.push({ k: w.k, step: me.step + 1, u, san });
  b.salah.push(san);
  b.untuk.salah.push({ u, san, k: w.k, pre: me.played.slice(), l: w.l || [] });
  tulis = -1;
  me.bad = m.t;
  me.pesan = 'salah';
  tandaiSoal();
  setTimeout(() => AU.play('bad'), 120);
  kudi('coba_lagi');
  gambarLembar();
  gambarSoal();
  setTimeout(() => {
    if (cur !== me) return;
    me.bad = -1;
    me.lock = false;
    papan.posisi(me.pos.b);
    tandaiSoal();
  }, 900);
}

const bintangDari = (me) => Math.max(1, 3 - Math.min(2, me.hints + me.misses.length));

/** Catat hasil soal ini. Hanya hasil pertama yang masuk R (sync.js mengirimnya). Bentuk rekaman sama dengan pemutar lama. */
function record(me, dibuka) {
  henti(me);
  const s = baris[idx].bintang;
  const rec = {
    id: me.p.id,
    res: dibuka ? 'L' : me.misses.length ? 'K' : me.hints ? 'D' : 'M', // Lihat jawaban, Koreksi, Dibantu, Mandiri
    hints: me.hints,
    m: me.misses.map((x) => ({ near: 'h', bad: 't', blunder: 'b' })[x.k] || 't').join(''),
    fs: me.misses.length ? me.misses[0].step : 0,
    t1: Math.round((me.t1 == null ? lama(me) : me.t1) / 1000),
    tt: Math.round(lama(me) / 1000),
    stars: s,
    mv: me.log.map((x) => x.s + '|' + (x.ok ? '+' : x.k || 't')),
  };
  if (R[idx]) (R[idx].rep = R[idx].rep || []).push(s);
  else R[idx] = rec;
}

function selesai(me, dibuka) {
  const b = baris[idx], p = me.p;
  b.bintang = dibuka ? 0 : bintangDari(me);
  b.dibuka = dibuka;
  if (dibuka) b.benar = notasi(p.fen, p.main).filter((_, k) => k % 2 === 0 && k / 2 < p.steps).map((x) => x.replace(/^\d+\.+\s*/, ''));
  if (me.played[0] && me.played[0] !== p.main[0]) b.untuk.alt = me.played[0];
  b.selesai = true;
  me.over = true;
  me.sel = -1;
  record(me, dibuka);
  if (!dibuka) { AU.play('solved'); kudi('benar_' + (1 + Math.floor(Math.random() * 3))); }
  tulis = idx;
  gambar();
  bukaCatatan();
}

function petunjuk() {
  if (!bolehJalan()) return;
  if (cur.hl >= 3) { selesai(cur, true); return; }
  cur.hl++;
  cur.hints++;
  cur.pesan = 'petunjuk';
  AU.play('hint');
  tandaiSoal();
  gambarSoal();
}
/** Soal berikutnya yang belum selesai, -1 bila lembar sudah penuh. */
function berikutnya() { for (let k = 1; k <= N; k++) { const j = (idx + k) % N; if (!baris[j].selesai) return j; } return -1; }
function lanjutSoal() { const j = berikutnya(); if (j >= 0) start(j); else summary(); }

function pilihPromosi(warna) {
  return new Promise((ok) => {
    const o = document.createElement('div');
    o.className = 'promosi';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-label', S.promosi);
    o.innerHTML = '<b>' + S.promosi + '</b><div>' + ['q', 'r', 'b', 'n'].map((x) => '<button type="button" data-p="' + x + '"><img alt="" src="bidak/' + warna + x + '.svg">' + BUAH[x] + '</button>').join('') + '</div>';
    const tutup = (v) => { document.removeEventListener('keydown', esc); o.remove(); ok(v); };
    const esc = (e) => { if (e.key === 'Escape') tutup(''); };
    document.addEventListener('keydown', esc);
    /* ketukan yang menaruh pawn tidak boleh ikut memilih bidak */
    const siap = Date.now() + 250;
    o.addEventListener('click', (e) => { if (Date.now() < siap && e.detail) return; const b = e.target.closest('[data-p]'); if (b) tutup(b.dataset.p); else if (e.target === o) tutup(''); });
    $('papan').appendChild(o);
    o.querySelector('button').focus({ preventScroll: true });
  });
}

/* ===== kertas penjelasan ===== */
let catat = []; // catatan soal ini (catatan.js)
let ke = 0; // catatan yang sedang dibaca
let semua = false; // "Lihat semua"
let keLama = 0;
let jawabCek = null; // pilihan murid di "Cek paham"
let kursor = null; // { u, n, a: catatan asal, f: dipasang otomatis }
let putar = 0;
let sibukGulir = 0;
function hentiPutar() { clearTimeout(putar); }

function bukaCatatan() {
  catat = buatCatatan(cur.p, baris[idx].untuk, S);
  ke = 0;
  semua = false;
  jawabCek = null;
  $('kertas').innerHTML = '';
  mainkan(0);
}
/** Buka catatan ke-k lalu jalankan langkahnya di papan satu per satu. */
function mainkan(k) {
  hentiPutar();
  const c = catat[k];
  if (!c) return;
  ke = k;
  semua = false;
  jawabCek = null;
  kursor = c.langkah.length ? { ...c.dari } : { ...c.akhir, f: 1 };
  gambarCatatan(true);
  tampilKursor(k === 0);
  let j = 0;
  const satu = () => {
    if (j >= c.langkah.length) return;
    kursor = { ...c.langkah[j++], f: 1 };
    tampilKursor(false, j > 1 || k > 0);
    putar = setTimeout(satu, 800);
  };
  putar = setTimeout(satu, 450);
}
function loncat(m) { hentiPutar(); kursor = m; tampilKursor(false, true); }
/** Pasang posisi kursor di papan, tandai notasinya di kertas, dan aktif/matikan tombol navigasi. */
function tampilKursor(langsung, bersuara) {
  const p = cur.p, pos = posisiKe(p.fen, kursor.u, kursor.n), c = catat[ke];
  if (bersuara && kursor.n) { const q = posisiKe(p.fen, kursor.u, kursor.n - 1), m = findM(q, kursor.u[kursor.n - 1]); if (m) bunyi(moveInfo(q, m)); }
  papan.posisi(pos.b, langsung);
  papan.tanda({ lm: petakLangkah(langkahUci(kursor.n ? kursor.u[kursor.n - 1] : p.last)), ck: raja(pos), rg: !semua && kursor.f ? (kursor.petak || c.petak).map(sqi) : [] });
  const kunci = kursor.u.slice(0, kursor.n).join();
  const cocok = [...$('kertas').querySelectorAll('.lk')].filter((e) => e.dataset.k === kunci);
  const asal = kursor.a === undefined ? ke : kursor.a;
  const pas = kunci ? cocok.find((e) => +e.dataset.c === asal) || cocok[0] : null;
  $('kertas').querySelectorAll('.lk.on').forEach((e) => e.classList.remove('on'));
  if (pas) pas.classList.add('on');
  $('nAwal').disabled = $('nMundur').disabled = kursor.n <= 0;
  $('nMaju').disabled = $('nAkhir').disabled = kursor.n >= kursor.u.length;
  ikutiTanda(pas);
}
/** Kertas hanya bergulir bila tanda merah keluar dari pandangan. */
function ikutiTanda(e) {
  const w = $('kertas');
  if (!e || (kursor.f && (semua || Date.now() < sibukGulir || !e.closest('.kini')))) return;
  const a = e.getBoundingClientRect(), b = w.getBoundingClientRect();
  if (a.top - b.top < 4 || a.bottom > b.bottom - 6) w.scrollTop += a.top - b.top - w.clientHeight / 3;
}
function gulirKeCatatan(langsung) {
  const w = $('kertas');
  if (semua) { w.scrollTop = 0; return; }
  const e = w.querySelector('.kini');
  if (!e) return;
  const a = e.getBoundingClientRect(), b = w.getBoundingClientRect(), atas = a.top - b.top, bawah = a.bottom - b.top, H = w.clientHeight;
  let y = w.scrollTop;
  if (ke === 0) y = 0;
  else if (bawah - atas > H - 16 || atas < 0) y += atas - 6;
  else if (bawah > H - 10) y += bawah - H + 10;
  sibukGulir = Date.now() + 600;
  if (langsung || gerakSedikit || !w.scrollTo) w.scrollTop = y;
  else w.scrollTo({ top: y, behavior: 'smooth' });
}

const RX_STABILO = /((?:King|Queen|Rook|Bishop|Knight|pawn) [a-h][1-8]\b|\b[KQRBN]?x?[a-h][1-8]\b)/;
function htmlBlok(b, c) {
  let h = '';
  b.isi.forEach((t, k) => {
    if (t.m) {
      h += '<button type="button" class="lk' + (t.ans ? ' ya' : '') + (t.bad ? ' tidak' : '') + (b.isi[k + 1] && b.isi[k + 1].tempel ? ' dekat' : '') + '" data-c="' + c + '" data-n="' + t.m.n + '" data-u="' + t.m.u.join(' ') + '" data-k="' + t.m.u.slice(0, t.m.n).join() + '">' + amanHtml(t.tx) + '</button>';
      return;
    }
    if (k && !t.tempel) h += ' ';
    h += catat[c].khusus ? amanHtml(t.s) : t.s.split(RX_STABILO).map((x, i) => (i % 2 ? '<span class="stb">' + x + '</span>' : amanHtml(x))).join('');
    if (!t.rapat) h += ' ';
  });
  return '<div class="blok' + (b.dep ? ' var' : '') + '">' + h + '</div>';
}
function htmlTanya(c) {
  const z = c.tanya;
  let o = idx % 2 ? [z.salah, z.benar] : [z.benar, z.salah];
  if (jawabCek !== null) o = o.filter((x) => x === jawabCek || x === z.benar);
  return '<div class="cek kini"><h2 class="jd">' + c.judul + '</h2><div class="tny">' + amanHtml(z.q) + '</div>' +
    o.map((x) => '<button type="button" class="opsi' + (jawabCek === null ? '' : x === z.benar ? ' ya' : ' tidak') + '"' + (jawabCek === null ? '' : ' disabled') + '><i></i><span>' + amanHtml(x) + '</span></button>').join('') +
    (jawabCek === null ? '' : '<div aria-live="polite">' + (jawabCek === z.benar ? S.betul : S.hampir) + amanHtml(z.balas) + '</div>') + '</div>';
}
/** Judul ditulis lagi hanya bila catatan pindah pokok bahasan. */
function perluJudul(k, l) {
  if (!l || l.judul !== k.judul) return true;
  return k.dep > 0 && (l.dep !== k.dep || (!!k.mv[0] && !!l.mv[0] && k.mv[0].n <= l.mv[l.mv.length - 1].n));
}
function gambarCatatan(gulir) {
  const w = $('kertas'), akhir = ke === catat.length - 1, nTulis = catat.filter((c) => !c.tanya).length;
  w.innerHTML = catat.slice(0, ke + 1).map((c, j) => c.tanya ? htmlTanya(c) :
    '<div class="cat' + (j === ke || semua ? ' terang' : '') + (j === ke ? ' kini' : '') + '">' + (perluJudul(c, catat[j - 1]) ? '<h2 class="jd ' + c.warna + '">' + amanHtml(c.judul) + '</h2>' : '') + c.blok.map((b) => htmlBlok(b, j)).join('') + '</div>').join('');
  const tanya = !!catat[ke].tanya;
  $('lembarKertas').className = 'kertas' + (tanya || nTulis < 2 ? '' : ' adaTab') + (semua ? ' semua' : '');
  $('tab').hidden = tanya || nTulis < 2;
  $('tab').setAttribute('aria-pressed', String(semua));
  $('tabT').textContent = semua ? S.satu : S.semua;
  $('kbl').disabled = ke === 0;
  $('ljtT').textContent = akhir || (semua && ke >= catat.length - 1) ? (berikutnya() < 0 ? S.hasil : S.berikut) : S.lanjut;
  $('ljtN').textContent = akhir || semua ? '' : ke + 1 + '/' + catat.length;
  if (gulir) requestAnimationFrame(() => gulirKeCatatan(false));
}
function maju() {
  if (tampilan !== 'soal' || !cur || !cur.over) return;
  if (ke >= catat.length - 1) lanjutSoal();
  else mainkan(ke + 1);
}
$('tab').onclick = () => {
  hentiPutar();
  if (semua) { ke = keLama; semua = false; kursor = { ...catat[ke].akhir, f: 1 }; }
  else { keLama = ke; kursor = { ...catat[ke].akhir, a: ke }; ke = catat.length - (catat[catat.length - 1].tanya ? 2 : 1); semua = true; }
  gambarCatatan(true);
  tampilKursor(false);
};
$('kertas').addEventListener('click', (e) => {
  const b = e.target.closest('.lk');
  if (b) { loncat({ u: b.dataset.u.split(' '), n: +b.dataset.n, a: +b.dataset.c }); return; }
  const o = e.target.closest('.opsi');
  if (o && jawabCek === null) { jawabCek = o.querySelector('span').textContent; AU.play(jawabCek === catat[ke].tanya.benar ? 'ok' : 'no', 1); gambarCatatan(true); }
});
const geser = (n) => loncat({ u: kursor.u, n: Math.max(0, Math.min(kursor.u.length, n)), a: kursor.a });
$('nAwal').onclick = () => geser(0);
$('nMundur').onclick = () => geser(kursor.n - 1);
$('nMaju').onclick = () => geser(kursor.n + 1);
$('nAkhir').onclick = () => geser(kursor.u.length);
$('kbl').onclick = () => mainkan(ke - 1);
$('ljt').onclick = maju;
$('hint').onclick = petunjuk;
$('lewat').onclick = lanjutSoal;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') tutupLembar();
  if (tampilan !== 'soal' || !cur || !cur.over || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight' && kursor.n < kursor.u.length) geser(kursor.n + 1);
  if (e.key === 'ArrowLeft' && kursor.n > 0) geser(kursor.n - 1);
});

/* ===== lembar jawaban ===== */
let tulis = -1; // baris yang baru ditulis (beranimasi)
const bintangTeks = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
function htmlBaris(k, potongan) {
  const b = baris[k], kini = tampilan === 'soal' && k === idx;
  return '<button type="button" class="brs' + (k && k % 5 === 0 ? ' lima' : '') + (kini ? ' kini' : '') + '" data-i="' + k + '" aria-label="' + S.soal(k + 1) + (b.selesai ? S.selesaiAria : '') + '"' + (kini ? ' aria-current="true"' : '') + '><span class="no">' + (k + 1) + '</span><span class="isi">' +
    (b.salah.length ? '<s>' + amanHtml(b.salah[b.salah.length - 1]) + '</s>' : '') + (b.benar.length ? '<span class="tl' + (k === tulis ? ' baru' : '') + '">' + amanHtml(b.benar.join('  ')) + '</span>' : '') + (kini && !b.selesai ? '<i class="krs"></i>' : '') + '</span>' +
    (potongan ? '' : '<span class="btg">' + (b.selesai ? bintangTeks(b.bintang) : '') + '</span>') + '</button>';
}
const totalBintang = () => baris.reduce((a, b) => a + b.bintang, 0);
const terisi = () => baris.filter((b) => b.selesai).length;
function gambarLembar() {
  const semuaBaris = P.map((_, k) => htmlBaris(k)).join('');
  $('daftar').innerHTML = semuaBaris;
  $('strip').innerHTML = P.map((_, k) => htmlBaris(k, true)).join('');
  $('laciDaftar').innerHTML = semuaBaris;
  document.querySelectorAll('.jmlIsi').forEach((e) => (e.textContent = terisi() + '/' + N));
  document.querySelectorAll('.jmlBtg').forEach((e) => (e.textContent = totalBintang()));
  const s = $('strip').children[idx];
  if (s) $('strip').scrollLeft = s.offsetLeft - 90;
  const d = $('daftar').children[idx];
  if (d && $('daftar').scrollHeight > $('daftar').clientHeight + 2) $('daftar').scrollTop = d.offsetTop - $('daftar').clientHeight / 2;
}
document.addEventListener('click', (e) => { const b = e.target.closest('.brs'); if (b && !(cur && cur.lock && !cur.over)) start(+b.dataset.i); });
function bukaLembar() { $('laci').hidden = false; $('laciTutup').focus({ preventScroll: true }); }
function tutupLembar() { $('laci').hidden = true; }
$('bukaLembar').onclick = $('bukaLembar2').onclick = bukaLembar;
$('laciTutup').onclick = tutupLembar;
$('laci').addEventListener('click', (e) => { if (e.target === $('laci')) tutupLembar(); });

/* ===== gambar layar ===== */
function gambarSoal() {
  const p = cur.p, sisa = 3 - cur.hl;
  $('noSoal').textContent = S.soal(idx + 1);
  $('dariSoal').textContent = S.dari(N);
  $('giliran').className = 'glr ' + p.side;
  $('giliranT').textContent = S[p.side];
  let q = p.q, sub = '';
  const separuh = DATA.brk && terisi() === DATA.brk;
  if (separuh) sub = S.separuh;
  else if (!terisi() && !cur.log.length) sub = S.awalSub;
  if (cur.pesan === 'salah') { const x = cur.misses[cur.misses.length - 1]; q = x.k === 'near' ? S.hampirQ : S.salahQ; sub = S.salahSub(x.san); }
  if (cur.pesan === 'tidak') { q = S.tidakBisa; sub = p.q; }
  if (cur.pesan === 'lanjut') { q = DATA.txt[LANG].cont; sub = S.lanjutSub; }
  if (cur.pesan === 'petunjuk') { q = cur.hl === 1 ? (cur.step ? DATA.txt[LANG].deeper : p.hint) : cur.hl === 2 ? S.p2 : S.p3; sub = ''; }
  /* soal Homework v2 sering hanya "White to move.": cukup ditulis sekali, di baris giliran */
  const hanyaGiliran = q.replace(/\.$/, '') === S[p.side];
  $('kartuSoal').classList.toggle('salah', cur.pesan === 'salah');
  $('kartuSoal').classList.toggle('hanyaGiliran', hanyaGiliran);
  $('q').textContent = q;
  $('q').hidden = hanyaGiliran;
  $('sub').textContent = sub;
  $('sub').hidden = !sub;
  $('hintT').innerHTML = sisa ? '<span class="dsk">' + S.petunjuk(sisa) + '</span><span class="hp">' + S.petunjukHp(sisa) + '</span>' : S.lihatJawaban;
  $('lewat').hidden = berikutnya() === idx;
}
function gambar() {
  const selesaiSoal = cur && cur.over;
  document.body.className = tampilan === 'hasil' ? 'hasil' : selesaiSoal ? 'bahas' : 'kerja';
  $('main').hidden = tampilan === 'hasil';
  $('akhir').hidden = tampilan !== 'hasil';
  gambarLembar();
  if (tampilan === 'soal' && !selesaiSoal) gambarSoal();
}

/* ===== lembar penuh ===== */
/** Kode untuk layar: set homework Kurikulum v2 memakai V2-BT-03 di server, murid cukup melihat BT-03. */
function tampilKode() { return String(DATA.meeting).replace(/^V2-/i, ''); }
const judulSet = () => (LANG === 'en' ? DATA.topic_en : DATA.judul || DATA.topic);
/** Dibungkus sync.js: setelah ini ia mengirim ringkasan, menaruh tombol #ecaKembali setelah h2, dan kartu rating di awal #sum. */
function summary() {
  hentiPutar();
  tampilan = 'hasil';
  tulis = -1;
  gambar();
  const salahLagi = baris.map((b, k) => k).filter((k) => baris[k].salah.length || baris[k].dibuka);
  const pola = [...new Set(P.filter((p, k) => R[k] && (R[k].res === 'K' || R[k].res === 'L')).map((p) => p.pola))].slice(0, 2);
  const belah = N > 8 ? Math.ceil(N / 2) : N;
  $('hasilA').innerHTML = P.slice(0, belah).map((_, k) => htmlBaris(k)).join('');
  $('hasilB').innerHTML = P.slice(belah).map((_, k) => htmlBaris(k + belah)).join('');
  $('hasilB').hidden = belah >= N;
  document.documentElement.style.setProperty('--brs', belah);
  $('hasilInfo').textContent = judulSet() + ' · ' + S.set + ' ' + tampilKode() + ' · ' + tanggal();
  $('hasilBtg').textContent = totalBintang() + '/' + N * 3;
  $('hasilPertama').textContent = pertamaBenar() + '/' + N;
  $('sum').innerHTML = '<h2>' + S.penuh + '</h2><p class="saran">' + amanHtml(pola.length ? S.latih(pola) : S.sempurna) + '</p><button type="button" class="btn emas" id="bagi">' + IKON.bagi + '<span>' + S.bagikan + '</span></button><p id="bagiInfo" role="status" hidden></p>' +
    (salahLagi.length ? '<button type="button" class="btn krem" id="ulang">' + IKON.ulang + '<span>' + S.ulangi(salahLagi.length) + '</span></button>' : '');
  $('bagi').onclick = bagikan;
  if (salahLagi.length)
    $('ulang').onclick = () => {
      salahLagi.forEach((k) => { baris[k] = barisKosong(); kerja[k] = null; });
      start(salahLagi[0]);
    };
  AU.play('finish');
  scrollTo(0, 0);
}
const pertamaBenar = () => R.filter((r) => r && (r.res === 'M' || r.res === 'D')).length;
const tanggal = () => new Date().toLocaleDateString(LANG === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const IKON = {
  bagi: '<svg viewBox="0 0 24 24"><path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v7.500h14V12"/></svg>',
  ulang: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500"/></svg>',
};

/** Gambar lembar jawaban menjadi PNG untuk dibagikan. */
async function gambarLembarPng() {
  try { await Promise.all([document.fonts.load('40px "Patrick Hand"'), document.fonts.load('800 40px Gabarito')]); } catch (e) {}
  const kol = N > 8 ? 2 : 1, per = Math.ceil(N / kol), W = 1080, T = 64, m = 60, lebar = (W - 2 * m - 60 - (kol - 1) * 40) / kol, H = 460 + per * T + 90;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const tx = (s, x, y, f, w, rata) => { g.font = f; g.fillStyle = w; g.textAlign = rata || 'left'; g.fillText(s, x, y); return g.measureText(s).width; };
  const HD = 'Gabarito, sans-serif', PEN = '"Patrick Hand", cursive', ISI = 'Atkinson, sans-serif';
  g.fillStyle = '#7A6153';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#3B2B24';
  g.fillRect(0, 0, W, 110);
  tx('Equator Chess Academy', m, 70, '800 40px ' + HD, '#FFF8EC');
  tx(S.homework + ' ' + tampilKode(), W - m, 69, '30px ' + ISI, '#EBD9CC', 'right');
  g.fillStyle = '#D9C7AE';
  g.fillRect(m - 20, 150, W - 2 * m + 40, H - 200 + 10);
  g.fillStyle = '#FFF8EC';
  g.fillRect(m - 20, 150, W - 2 * m + 40, H - 200);
  const x0 = m + 10;
  tx(S.lembar, x0, 215, '800 44px ' + HD, '#2A1708');
  tx(judulSet() + ' · ' + tanggal(), x0, 258, '27px ' + ISI, '#6A5347');
  tx(S.nama, x0, 322, '27px ' + ISI, '#6A5347');
  tx(namaMurid(), x0 + 95, 322, '46px ' + PEN, '#23407A');
  P.forEach((p, k) => {
    const kx = x0 + Math.floor(k / per) * (lebar + 40), y = 350 + (k % per) * T, b = baris[k];
    g.fillStyle = '#E3D3BC';
    g.fillRect(kx, y, lebar, 2);
    tx(k + 1, kx + 24, y + 43, '700 25px ' + ISI, '#6A5347', 'center');
    let x = kx + 60;
    g.save();
    g.beginPath();
    g.rect(kx, y, lebar - 105, T);
    g.clip();
    if (b.salah.length) {
      const w = tx(b.salah[b.salah.length - 1], x, y + 45, '34px ' + PEN, '#A8362B');
      g.fillStyle = '#A8362B';
      g.fillRect(x - 3, y + 33, w + 6, 3);
      x += w + 18;
    }
    tx(b.benar.join('  '), x, y + 46, '40px ' + PEN, '#23407A');
    g.restore();
    tx(bintangTeks(b.bintang), kx + lebar - 4, y + 43, '28px sans-serif', '#8A6100', 'right');
  });
  const yb = 350 + per * T;
  g.fillStyle = '#A98F78';
  g.fillRect(x0, yb, W - 2 * m - 20, 3);
  let x = x0 + tx(S.bintang, x0, yb + 54, '27px ' + ISI, '#6A5347') + 14;
  x += tx(totalBintang() + '/' + N * 3, x, yb + 56, '46px ' + PEN, '#23407A') + 50;
  x += tx(S.pertama, x, yb + 54, '27px ' + ISI, '#6A5347') + 14;
  tx(pertamaBenar() + '/' + N, x, yb + 56, '46px ' + PEN, '#23407A');
  g.save();
  g.translate(W - m - 130, 215);
  g.rotate(-0.13);
  g.strokeStyle = '#A8362B';
  g.lineWidth = 6;
  g.strokeRect(-100, -38, 200, 68);
  tx(S.selesai, 0, 13, '800 38px ' + HD, '#A8362B', 'center');
  g.restore();
  return new Promise((ok, gagal) => c.toBlob((b) => (b ? ok(b) : gagal(new Error('png'))), 'image/png'));
}
async function bagikan() {
  const info = (s) => { $('bagiInfo').hidden = !s; $('bagiInfo').textContent = s; };
  info('');
  try {
    const nama = 'lembar-jawaban-' + DATA.meeting.toLowerCase() + '.png', blob = await gambarLembarPng();
    const file = typeof File === 'function' ? new File([blob], nama, { type: 'image/png' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: S.lembar + ' ' + tampilKode() });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nama;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    info(S.terunduh);
  } catch (e) {
    if (e && e.name === 'AbortError') return; // murid menutup menu bagikan
    info(S.gagalBagi);
  }
}

/* ===== kepala halaman, nama, bahasa, suara ===== */
function bacaJson(k) { try { return JSON.parse(simpan.baca(k) || 'null'); } catch (e) { return null; } }
function namaMurid() { const p = bacaJson('eca.token') && bacaJson('eca.profil'); return p && p.nama ? String(p.nama) : ''; }
function gambarSuara() { $('suara').setAttribute('aria-label', AU.on ? S.suaraMati : S.suaraNyala); $('suara').classList.toggle('mati', !AU.on); }
$('suara').onclick = () => { AU.set(!AU.on); if (!AU.on && klip) klip.pause(); gambarSuara(); };
$('bahasa').onclick = () => {
  LANG = LANG === 'en' ? 'id' : 'en';
  simpan.tulis('eca_lang', LANG);
  pasangBahasa();
  if (tampilan === 'hasil') { summary(); return; }
  gambar();
  if (cur.over) bukaCatatan();
};
function pasangBahasa() {
  S = TEKS[LANG];
  document.documentElement.lang = LANG;
  P.forEach((p) => Object.assign(p, p.i[LANG]));
  document.querySelectorAll('[data-t]').forEach((e) => (e.textContent = S[e.dataset.t]));
  document.querySelectorAll('[data-a]').forEach((e) => e.setAttribute('aria-label', S[e.dataset.a]));
  document.querySelectorAll('.nama').forEach((e) => (e.textContent = namaMurid()));
  $('judul').textContent = judulSet();
  $('kodeSet').innerHTML = S.homework + ' ' + tampilKode() + '<span class="dsk"> · ' + amanHtml(DATA.theme) + '</span>';
  $('bahasa').textContent = LANG.toUpperCase();
  const murid = !!bacaJson('eca.token');
  $('statusT').textContent = murid ? S.tersimpan : bacaJson('eca.pelatih') ? S.pelatih : '';
  $('status').hidden = !$('statusT').textContent;
  gambarSuara();
}
document.body.classList.toggle('panjang', N > 15);
document.documentElement.style.setProperty('--lebarLembar', P.some((p) => p.steps > 1) ? '236px' : '190px');
pasangBahasa();
start(0);
/* huruf tulisan tangan datang belakangan: betulkan gulungan kertas */
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (cur && cur.over && $('kertas').firstChild) gulirKeCatatan(true); });
