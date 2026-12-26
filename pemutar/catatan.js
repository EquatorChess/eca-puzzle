/* ============================================================
   Pemutar homework: PENJELASAN menjadi CATATAN di kertas.
   Teks penjelasan TIDAK PERNAH dipotong atau diringkas (aturan Rahma); hanya dibagi menjadi beberapa catatan.

   buatCatatan(p, J, S) -> [catatan]
     p = satu soal dari pr/<kode>.json (teks bahasa aktif sudah ada di p.title, p.exp, p.bt, ...)
     J = jawaban murid { salah: [{u, san, k, pre, l}], alt: uci atau '' }
     S = kalimat antarmuka (TEKS[bahasa] di pr.js)
   catatan = {
     judul, warna ('good' | 'err' | ''), dep (kedalaman variasi),
     blok: [{ dep, isi: [{ s: teks } atau { m: langkah, tx: notasi, ans, bad }] }],
     dari, langkah: [langkah], akhir,   langkah = { u: [uci dari posisi soal], n: jumlah yang sudah dijalankan }
     petak: ['f3', ...]                 petak yang disebut, dilingkari di papan (langkah boleh punya petak sendiri)
     tanya: { q, benar, salah, balas }  hanya catatan "Cek paham"
   }
   Dua sumber: exp (Beginner/Intermediate: idea, steps, why) dan bk + bt (buku: langkah, komentar, variasi bersarang).
   ============================================================ */
const BATAS = 150; // kira-kira huruf per catatan; dibagi hanya di akhir kalimat
const TANDA = { mistake: '?', blunder: '??', inaccurate: '?!', great: '!', brilliant: '!!', interesting: '!?' };
const NILAI = {
  '=': '=', '~': '∞', '+=': '⩲', '=+': '⩱', '+/-': '±', '-/+': '∓', '+-': '+−', '-+': '−+',
  att: '→', attb: '→', comp: '=∞', compb: '=∞', only: '□',
};
const RX_PETAK = /[a-h][1-8]\b/g;
const RX_SAN = /(?:[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|(?<![a-h\d])[a-h][1-8]|O-O-O|O-O)(?:=[QRBN])?[+#]?/g;
const tanpaNomor = (s) => s.replace(/^\d+\.+\s*/, '');
const polos = (s) => tanpaNomor(s).replace(/[+#!?]/g, '');
/** Pecah teks di akhir kalimat. Potongan disambung lagi dengan spasi saat ditampilkan, jadi isinya utuh. */
const kalimat = (s) => s.split(/(?<=[.!?)”])\s+(?=[A-Z“])/);

function buatCatatan(p, J, S) {
  const utama = p.main;
  const out = [];
  const jawab = {
    judul: p.title,
    warna: 'good',
    dep: 0,
    blok: [],
    mv: [{ u: utama, n: 1 }],
    khusus: 1,
  };
  out.push(jawab);
  if (J.alt) out.push(catatanAlt(p, J.alt, S));
  out.push(...catatanSalah(p, J.salah, S));
  if (p.bk) {
    jawab.blok.push({ dep: 0, isi: [{ s: p.sol.replace(/^(Jawabannya|The answer is) /, '') }] });
    out.push(...catatanBuku(p, S));
  } else {
    const L = notasi(p.fen, utama);
    const lanjutan = catatanLangkah(p, L, S);
    jawab.blok.push({ dep: 0, isi: isiPintar(p.exp.idea, utama, L, 1) });
    if (!p.exp.idea && lanjutan.length) satukan(jawab, lanjutan.shift());
    out.push(...lanjutan);
  }
  lengkapi(out, { u: utama, n: 0 });
  if (p.cp) {
    const [q, benar, salah, balas] = p.cp[S.kode] || p.cp.id;
    const pos = { u: utama, n: 1 };
    out.push({ judul: S.cekPaham, warna: '', dep: 0, blok: [], mv: [], dari: pos, akhir: pos, langkah: [], petak: [], tanya: { q, benar, salah, balas } });
  }
  return out;
}

/** Soal tanpa `idea` (semua Homework v2): penjelasan pertama langsung ditulis di catatan jawaban.
    Tanpa ini catatan pertama hanya berisi notasi, dan murid bisa lewat tanpa membaca alasannya. */
function satukan(jawab, c) {
  const awal = c.blok[0].isi[0];
  const adaJawaban = c.mv.some((m) => m.n === 1) || (awal.m && awal.m.n === 1);
  if (adaJawaban) jawab.blok = c.blok; // notasi jawaban sudah ada di dalam penjelasannya
  else jawab.blok.push(...c.blok);
  if (c.mv.length) jawab.mv = c.mv;
  jawab.perLangkah = c.perLangkah && adaJawaban;
  jawab.judul = jawab.judul || c.judul;
  jawab.khusus = 0; // petak dilingkari dan kata kunci distabilo, sama seperti catatan penjelasan biasa
}

/** Murid menjawab dengan langkah lain yang juga benar. */
function catatanAlt(p, alt, S) {
  const L = notasi(p.fen, [alt]);
  const u = [alt];
  return { judul: S.altJudul, warna: 'good', dep: 0, khusus: 1, mv: [{ u, n: 1 }], blok: [{ dep: 0, isi: [{ m: { u, n: 1 }, tx: L[0], ans: true }, { s: S.altIsi }] }] };
}

/** "Kenapa jawabanmu salah": jawaban salah pertama diputar di papan, jawaban salah lain menyusul di catatan kedua. */
function catatanSalah(p, salah, S) {
  const beda = salah.filter((x, i) => salah.findIndex((y) => y.u === x.u && y.pre.length === x.pre.length) === i);
  const blok = (x) => {
    const u = x.pre.concat(x.l.length ? x.l.slice(0, 6) : [x.u]);
    const L = notasi(p.fen, u);
    const isi = [{ s: S.salahAwal(x.san, x.k, u.length > x.pre.length + 1) }];
    const mv = [];
    for (let n = x.pre.length + 1; n <= L.length; n++) {
      const m = { u, n };
      mv.push(m);
      isi.push({ m, tx: L[n - 1] + (n === x.pre.length + 1 ? '?' : ''), bad: n === x.pre.length + 1 });
    }
    return { b: { dep: 0, isi }, mv };
  };
  if (!beda.length) return [];
  const satu = blok(beda[0]);
  const out = [{ judul: S.salahJudul, warna: 'err', dep: 0, khusus: 1, blok: [satu.b], mv: satu.mv }];
  if (beda.length > 1) out.push({ judul: S.salahJudul, warna: 'err', dep: 0, khusus: 1, blok: beda.slice(1).map((x) => blok(x).b), mv: [] });
  return out;
}

/** Beginner/Intermediate: urutan langkah lalu alasan. */
function catatanLangkah(p, L, S) {
  const out = [];
  let c = null;
  const tambah = (judul, isi, mv, panjang) => {
    if (!c || c.judul !== judul || c.pj + panjang > BATAS) {
      c = { judul, warna: '', dep: 0, blok: [], mv: [], pj: 0, perLangkah: judul === S.langkahJudul };
      out.push(c);
    }
    c.blok.push({ dep: 0, isi, mv });
    c.mv.push(...mv);
    c.pj += panjang;
  };
  let sudah = 0;
  for (const s of p.exp.steps) {
    const mv = [];
    for (let n = sudah + 1; n <= s.p; n++) mv.push({ u: p.main, n });
    sudah = Math.max(sudah, s.p);
    tambah(S.langkahJudul, isiPintar(s.t, p.main, L, s.p), mv, s.t.length);
  }
  for (const w of p.exp.why) tambah(S.alasanJudul, isiPintar(w, p.main, L, 0), [], w.length);
  return out;
}

/** Teks biasa menjadi potongan: notasi yang ada di jalur jawaban bisa diketuk. `wajib` = langkah yang harus tampil. */
function isiPintar(teks, u, L, wajib) {
  teks = teks.replace(/\{sq:([a-h][1-8])\}/g, '$1');
  const isi = [];
  let akhir = 0;
  let ada = false;
  const pakai = {};
  for (const x of teks.matchAll(RX_SAN)) {
    const n = L.findIndex((l, k) => !pakai[k] && polos(l) === polos(x[0]) && (/[KQRBNxO]/.test(x[0]) || k + 1 === wajib)) + 1;
    if (!n || (/^[a-h][1-8]/.test(x[0]) && !/^(?:[\d. ]*)$/.test(teks.slice(0, x.index)))) continue;
    pakai[n - 1] = 1;
    if (n === wajib) ada = true;
    /* (?<![a-h]): "dari e7. Rf8+" memuat petak e7, bukan nomor langkah 7. */
    const sebelum = teks.slice(akhir, x.index).replace(/(?<![a-h\d])\d+\.+\s*$/, '');
    if (sebelum.trim()) isi.push({ s: sebelum.trim(), rapat: /[(“]$/.test(sebelum) });
    isi.push({ m: { u, n }, tx: L[n - 1], ans: n === 1 });
    akhir = x.index + x[0].length;
  }
  const sisa = teks.slice(akhir);
  if (sisa.trim()) isi.push({ s: sisa.trim(), tempel: /^[.,:;!?)”]/.test(sisa) });
  if (wajib && !ada && L[wajib - 1]) isi.unshift({ m: { u, n: wajib }, tx: L[wajib - 1], ans: wajib === 1 });
  return isi;
}

/** Penjelasan buku (bk.doc): ["m", garis, ply], ["c", kunci komentar], ["v", [...variasi]]. */
function catatanBuku(p, S) {
  const G = p.bk.lines;
  const out = [];
  let c = null;
  const awal = p.bk.doc.find((x) => x[0] === 'm');
  const jenis = awal ? G[awal[1]].k : 'main';
  const baru = (dep) => {
    c = { judul: dep ? S.variasi : jenis === 'game' ? S.partai : S.penjelasan, warna: '', dep, blok: [], mv: [], pj: 0, buku: 1, dariPartai: !dep && jenis === 'game' };
    out.push(c);
  };
  const blok = (dep) => {
    let b = c.blok[c.blok.length - 1];
    if (!b || b.dep !== dep || b.tutup) c.blok.push((b = { dep, isi: [] }));
    return b;
  };
  const tutup = () => {
    if (c && c.blok.length) c.blok[c.blok.length - 1].tutup = 1;
  };
  const adaTeks = (d) => d.some((x) => x[0] === 'c' || (x[0] === 'v' && adaTeks(x[1])));
  const jalan = (d, dep) => {
    d.forEach((x, i) => {
      if (x[0] === 'c') {
        for (const s of kalimat(p.bt[x[1]] || '')) {
          const penuh = c && c.pj && c.pj + s.length > BATAS && (c.selesai || !c.blok.length) && s.length > 30;
          if (!c || penuh || (c.mv.length > 8 && !c.teks)) baru(dep);
          blok(dep).isi.push({ s });
          c.pj += s.length;
          c.teks = 1;
          c.selesai = /[.!?)”]$/.test(s);
        }
      } else if (x[0] === 'v') {
        const h = adaTeks(x[1]);
        if (h || !c || c.pj > BATAS * 0.6) baru(dep + 1);
        else tutup();
        jalan(x[1], dep + 1);
        if (h) c = null;
        else tutup();
      } else {
        const g = G[x[1]];
        const n = x[2];
        let deret = 0;
        while (d[i + deret] && d[i + deret][0] === 'm') deret++;
        if (!c || (c.teks && c.selesai && c.pj + deret * 6 > BATAS * 0.75 && !c.diDeret)) baru(dep);
        c.diDeret = deret > 1;
        const isi = blok(dep).isi;
        const lalu = isi[isi.length - 1];
        const lab = g.lab[n - 1];
        const m = { u: g.u, n };
        c.mv.push(m);
        c.pj += 6;
        const nomor = !/^\d/.test(lab) && !(lalu && lalu.m) ? g.nb[n - 1] + ' ' : '';
        const ev = g.evs[n - 1];
        isi.push({
          m,
          tx: nomor + lab + (TANDA[g.marks[n - 1]] || '') + (ev ? ' ' + (NILAI[ev] || ev) : ''),
          ans: n === 1 && g.u[0] === p.main[0],
          bad: /mistake|blunder/.test(g.marks[n - 1]),
        });
      }
    });
  };
  jalan(p.bk.doc, 0);
  out.forEach((k, j) => {
    if (!k.teks && !k.dep && j > 0) k.judul = S.lanjutan;
  });
  return out;
}

/** Hitung posisi awal, langkah yang diputar otomatis, posisi akhir, dan petak yang dilingkari. */
function lengkapi(out, mula) {
  let lalu = mula;
  const sejalur = (a, b) => b.n === a.n + 1 && b.u.slice(0, a.n).join() === a.u.slice(0, a.n).join();
  for (const k of out) {
    const f = k.mv[0];
    if (f) {
      const deret = [f];
      for (const m of k.mv.slice(1)) {
        if (sejalur(deret[deret.length - 1], m)) deret.push(m);
        else break;
      }
      k.dari = { u: f.u, n: f.n - 1 };
      k.langkah = deret.length > 10 ? deret.slice(0, 1) : deret;
      k.akhir = k.langkah[k.langkah.length - 1];
    } else {
      k.dari = k.akhir = lalu;
      k.langkah = [];
    }
    lalu = k.mv[k.mv.length - 1] || lalu;
    k.petak = [];
    if (k.khusus) continue;
    for (const b of k.blok) {
      const q = b.isi.flatMap((t) => (t.s && t.s.match(RX_PETAK)) || []);
      k.petak = [...new Set(k.petak.concat(q))];
      /* "Langkah demi langkah": tiap langkah hanya melingkari petak dari kalimatnya sendiri */
      if (k.perLangkah) k.langkah = k.langkah.map((m) => (b.mv.includes(m) ? { ...m, petak: q } : m));
    }
    if (k.perLangkah && k.langkah.length) k.akhir = k.langkah[k.langkah.length - 1];
  }
}
