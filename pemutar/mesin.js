/* ============================================================
   Pemutar homework: MESIN CATUR MINI + SUARA PAPAN (tanpa DOM halaman).
   Diturunkan dari pemutar lama tanpa perubahan aturan.
   posisi = { b: 64 petak ('P', 'n', '' ...; 0 = a8, 63 = h1), turn, cast, ep }.
   parseFen, legal, findM(pos, uci), applyM(pos, langkah), sanOf, toFen, moveInfo; AU.play('move' | 'cap' | 'check' ...).
   ============================================================ */
const F = 'abcdefgh';
const sqn = (i) => F[i & 7] + (8 - (i >> 3));
const sqi = (n) => (8 - +n[1]) * 8 + F.indexOf(n[0]);
/* ===== mesin catur mini ===== */
function parseFen(fen) {
  const p = fen.split(' ');
  const b = Array(64).fill('');
  let r = 0,
    c = 0;
  for (const ch of p[0]) {
    if (ch === '/') {
      r++;
      c = 0;
    } else if (/\d/.test(ch)) c += +ch;
    else {
      b[r * 8 + c] = ch;
      c++;
    }
  }
  return { b, turn: p[1], cast: p[2] === '-' ? '' : p[2], ep: p[3] === '-' ? -1 : sqi(p[3]) };
}
const isW = (ch) => ch && ch === ch.toUpperCase();
const KN = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ],
  KG = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ];
const DG = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ],
  ST = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
function attacked(pos, s, by) {
  const b = pos.b,
    r = s >> 3,
    c = s & 7,
    W = by === 'w';
  const at = (rr, cc, set) => {
    if (rr < 0 || rr > 7 || cc < 0 || cc > 7) return false;
    const x = b[rr * 8 + cc];
    return x && isW(x) === W && set.includes(x.toLowerCase());
  };
  const pr = W ? r + 1 : r - 1;
  if (at(pr, c - 1, ['p']) || at(pr, c + 1, ['p'])) return true;
  for (const [d, e] of KN) if (at(r + d, c + e, ['n'])) return true;
  for (const [d, e] of KG) if (at(r + d, c + e, ['k'])) return true;
  for (const [set, ds] of [
    [['b', 'q'], DG],
    [['r', 'q'], ST],
  ])
    for (const [d, e] of ds) {
      let rr = r + d,
        cc = c + e;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const x = b[rr * 8 + cc];
        if (x) {
          if (isW(x) === W && set.includes(x.toLowerCase())) return true;
          break;
        }
        rr += d;
        cc += e;
      }
    }
  return false;
}
function pseudo(pos) {
  const b = pos.b,
    W = pos.turn === 'w',
    out = [];
  for (let s = 0; s < 64; s++) {
    const x = b[s];
    if (!x || isW(x) !== W) continue;
    const t = x.toLowerCase(),
      r = s >> 3,
      c = s & 7;
    if (t === 'p') {
      const d = W ? -1 : 1,
        st = W ? 6 : 1,
        pr = W ? 0 : 7;
      const add = (to, extra) => {
        if (to >> 3 === pr) for (const p of ['q', 'r', 'b', 'n']) out.push({ f: s, t: to, p, ...extra });
        else out.push({ f: s, t: to, ...extra });
      };
      const o = s + d * 8;
      if (r + d >= 0 && r + d < 8 && !b[o]) {
        add(o);
        if (r === st && !b[o + d * 8]) out.push({ f: s, t: o + d * 8 });
      }
      for (const e of [-1, 1]) {
        const cc = c + e;
        if (cc < 0 || cc > 7 || r + d < 0 || r + d > 7) continue;
        const to = (r + d) * 8 + cc;
        if (b[to] && isW(b[to]) !== W) add(to);
        else if (to === pos.ep) out.push({ f: s, t: to, ep: true });
      }
    } else if (t === 'n' || t === 'k') {
      for (const [d, e] of t === 'n' ? KN : KG) {
        const rr = r + d,
          cc = c + e;
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const to = rr * 8 + cc;
        if (!b[to] || isW(b[to]) !== W) out.push({ f: s, t: to });
      }
      if (t === 'k') {
        const hr = W ? 7 : 0,
          K = W ? 'K' : 'k',
          Q = W ? 'Q' : 'q',
          en = W ? 'b' : 'w';
        if (s === hr * 8 + 4 && !attacked(pos, s, en)) {
          if (
            pos.cast.includes(K) &&
            !b[hr * 8 + 5] &&
            !b[hr * 8 + 6] &&
            b[hr * 8 + 7] === (W ? 'R' : 'r') &&
            !attacked(pos, hr * 8 + 5, en) &&
            !attacked(pos, hr * 8 + 6, en)
          )
            out.push({ f: s, t: hr * 8 + 6, castle: 'K' });
          if (
            pos.cast.includes(Q) &&
            !b[hr * 8 + 3] &&
            !b[hr * 8 + 2] &&
            !b[hr * 8 + 1] &&
            b[hr * 8] === (W ? 'R' : 'r') &&
            !attacked(pos, hr * 8 + 3, en) &&
            !attacked(pos, hr * 8 + 2, en)
          )
            out.push({ f: s, t: hr * 8 + 2, castle: 'Q' });
        }
      }
    } else {
      const ds = t === 'b' ? DG : t === 'r' ? ST : DG.concat(ST);
      for (const [d, e] of ds) {
        let rr = r + d,
          cc = c + e;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const to = rr * 8 + cc;
          if (b[to]) {
            if (isW(b[to]) !== W) out.push({ f: s, t: to });
            break;
          }
          out.push({ f: s, t: to });
          rr += d;
          cc += e;
        }
      }
    }
  }
  return out;
}
function applyM(pos, m) {
  const b = pos.b.slice(),
    x = b[m.f],
    W = isW(x);
  let cast = pos.cast,
    ep = -1;
  b[m.t] = m.p ? (W ? m.p.toUpperCase() : m.p) : x;
  b[m.f] = '';
  if (m.ep) b[m.t + (W ? 8 : -8)] = '';
  if (m.castle) {
    const hr = W ? 7 : 0;
    if (m.castle === 'K') {
      b[hr * 8 + 5] = b[hr * 8 + 7];
      b[hr * 8 + 7] = '';
    } else {
      b[hr * 8 + 3] = b[hr * 8];
      b[hr * 8] = '';
    }
  }
  if (x.toLowerCase() === 'p' && Math.abs(m.t - m.f) === 16) ep = (m.f + m.t) / 2;
  const rm = (s) => {
    if (s === 60) cast = cast.replace(/[KQ]/g, '');
    if (s === 4) cast = cast.replace(/[kq]/g, '');
    if (s === 63) cast = cast.replace('K', '');
    if (s === 56) cast = cast.replace('Q', '');
    if (s === 7) cast = cast.replace('k', '');
    if (s === 0) cast = cast.replace('q', '');
  };
  rm(m.f);
  rm(m.t);
  return { b, turn: W ? 'b' : 'w', cast, ep };
}
function legal(pos) {
  const me = pos.turn;
  return pseudo(pos).filter((m) => {
    const n = applyM(pos, m);
    const k = n.b.indexOf(me === 'w' ? 'K' : 'k');
    return !attacked(n, k, me === 'w' ? 'b' : 'w');
  });
}
const uciOf = (m) => sqn(m.f) + sqn(m.t) + (m.p || '');
function findM(pos, u) {
  const L = legal(pos);
  return L.find((m) => uciOf(m) === u) || L.find((m) => uciOf(m) === u + 'q');
}
function inCheck(pos) {
  const k = pos.b.indexOf(pos.turn === 'w' ? 'K' : 'k');
  return k >= 0 && attacked(pos, k, pos.turn === 'w' ? 'b' : 'w');
}
function moveInfo(pos, m) {
  const n = applyM(pos, m),
    chk = inCheck(n);
  return {
    cap: !!(pos.b[m.t] || m.ep),
    chk,
    castle: !!m.castle,
    promo: !!m.p,
    mate: chk && legal(n).length === 0,
    pt: pos.b[m.f].toLowerCase(),
  };
}
/* ===== suara (Web Audio, disintesis, tanpa berkas) ===== */
const AU = (() => {
  let ctx = null,
    out = null,
    noise = null,
    on = true,
    unlocked = false;
  try {
    on = localStorage.getItem('eca_snd') !== '0';
  } catch (e) {}
  function init() {
    if (ctx) return ctx;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 14;
    comp.ratio.value = 8;
    comp.attack.value = 0.002;
    comp.release.value = 0.18;
    out = ctx.createGain();
    out.gain.value = 1.5;
    out.connect(comp);
    comp.connect(ctx.destination);
    const n = ctx.sampleRate;
    noise = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function wake() {
    const c = init();
    if (!c) return;
    if (c.state !== 'running') c.resume().catch(() => {});
    if (!unlocked) {
      try {
        const s = c.createBufferSource();
        s.buffer = c.createBuffer(1, 1, 22050);
        s.connect(c.destination);
        s.start(0);
        unlocked = true;
      } catch (e) {}
    }
  }
  function ready() {
    if (!on) return null;
    const c = init();
    if (!c) return null;
    if (c.state !== 'running') c.resume().catch(() => {});
    return c;
  }
  function tone(f, t, d, o = {}) {
    const c = ctx,
      { type = 'sine', g = 0.5, to = null, lp = 0, a = 0.004 } = o;
    const os = c.createOscillator(),
      ga = c.createGain();
    os.type = type;
    os.frequency.setValueAtTime(f, t);
    if (to) os.frequency.exponentialRampToValueAtTime(to, t + d);
    ga.gain.setValueAtTime(0.0001, t);
    ga.gain.exponentialRampToValueAtTime(g, t + a);
    ga.gain.exponentialRampToValueAtTime(0.0001, t + d);
    let n = os;
    if (lp) {
      const fl = c.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = lp;
      os.connect(fl);
      n = fl;
    }
    n.connect(ga);
    ga.connect(out);
    os.start(t);
    os.stop(t + d + 0.05);
  }
  function nz(t, d, o = {}) {
    const c = ctx,
      { f = 1500, q = 0.9, g = 0.5, type = 'bandpass' } = o;
    const s = c.createBufferSource();
    s.buffer = noise;
    const fl = c.createBiquadFilter();
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q;
    const ga = c.createGain();
    ga.gain.setValueAtTime(0.0001, t);
    ga.gain.exponentialRampToValueAtTime(g, t + 0.003);
    ga.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl);
    fl.connect(ga);
    ga.connect(out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + d + 0.02);
  }
  const tock = (t, k = 1) => {
    nz(t, 0.07, { f: 2000, q: 0.7, g: 0.7 * k });
    nz(t, 0.05, { f: 700, q: 0.6, g: 0.5 * k });
    tone(190, t, 0.1, { g: 0.9 * k, to: 85 });
  };
  const S = {
    move(t) {
      tock(t);
    },
    hoof(t) {
      tock(t, 0.9);
      tock(t + 0.1, 0.6);
      tone(260, t + 0.1, 0.06, { g: 0.25, to: 150 });
    },
    cap(t) {
      nz(t, 0.16, { f: 1100, q: 0.5, g: 1 });
      tone(140, t, 0.2, { g: 1, to: 55 });
      tock(t + 0.075, 0.7);
    },
    castle(t) {
      tock(t);
      tock(t + 0.13, 0.8);
    },
    promo(t) {
      tock(t);
      [523, 659, 784, 1047].forEach((f, i) => tone(f, t + 0.1 + i * 0.07, 0.25, { type: 'triangle', g: 0.4 }));
    },
    check(t) {
      tock(t);
      tone(1320, t + 0.05, 0.45, { g: 0.28, type: 'triangle' });
      tone(1980, t + 0.05, 0.3, { g: 0.14 });
    },
    mate(t) {
      S.cap(t);
      tone(1568, t + 0.08, 0.7, { g: 0.3, type: 'triangle' });
      tone(2349, t + 0.08, 0.5, { g: 0.15 });
      tone(98, t + 0.05, 0.5, { g: 0.6, to: 60 });
    },
    ok(t, n = 1) {
      const k = Math.min(Math.max(n, 1), 8) - 1,
        b = 659.25 * Math.pow(2, (k * 2) / 12);
      tone(b, t, 0.22, { type: 'triangle', g: 0.7 });
      tone(b * 2, t, 0.2, { g: 0.18 });
      tone(b * 1.498, t + 0.1, 0.4, { type: 'triangle', g: 0.7 });
      tone(b * 2.996, t + 0.1, 0.3, { g: 0.16 });
      nz(t + 0.1, 0.12, { f: 6000, q: 2, g: 0.08 });
    },
    solved(t) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, t + i * 0.085, 0.55, { type: 'triangle', g: 0.6 });
        tone(f * 2, t + i * 0.085, 0.35, { g: 0.14 });
      });
      nz(t + 0.3, 0.3, { f: 7000, q: 3, g: 0.1 });
    },
    bad(t) {
      tone(207, t, 0.26, { type: 'sawtooth', g: 0.55, to: 155, lp: 1100 });
      tone(155, t + 0.15, 0.42, { type: 'sawtooth', g: 0.6, to: 92, lp: 800 });
      nz(t, 0.12, { f: 300, q: 0.5, g: 0.6 });
    },
    no(t) {
      tone(250, t, 0.09, { type: 'square', g: 0.22, lp: 700 });
      tone(215, t + 0.1, 0.12, { type: 'square', g: 0.22, lp: 700 });
    },
    hint(t) {
      tone(880, t, 0.12, { type: 'triangle', g: 0.45 });
      tone(1318, t + 0.08, 0.18, { type: 'triangle', g: 0.45 });
    },
    tick(t) {
      tone(1100, t, 0.04, { type: 'triangle', g: 0.3 });
    },
    finish(t) {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => {
        tone(f, t + i * 0.11, 0.7, { type: 'triangle', g: 0.55 });
        tone(f / 2, t + i * 0.11, 0.5, { g: 0.25 });
      });
      tone(1046.5, t + 0.75, 1.2, { type: 'triangle', g: 0.5 });
      tone(1318.5, t + 0.75, 1.2, { type: 'triangle', g: 0.4 });
      tone(1568, t + 0.75, 1.2, { type: 'triangle', g: 0.35 });
      nz(t + 0.7, 0.6, { f: 8000, q: 2, g: 0.12 });
    },
  };
  function play(name, arg) {
    const c = ready();
    if (!c) return;
    try {
      S[name](c.currentTime + 0.02, arg);
    } catch (e) {}
  }
  function set(v) {
    on = v;
    try {
      localStorage.setItem('eca_snd', v ? '1' : '0');
    } catch (e) {}
  }
  return {
    play,
    wake,
    set,
    get on() {
      return on;
    },
  };
})();
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((ev) =>
  addEventListener(ev, () => AU.wake(), { capture: true, passive: true }),
);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) AU.wake();
});
const buzz = (p) => {
  try {
    navigator.vibrate && navigator.vibrate(p);
  } catch (e) {}
};
/* ===== bantu: FEN, SAN, tautan Lichess ===== */
function toFen(pos) {
  let s = '';
  for (let r = 0; r < 8; r++) {
    let e = 0;
    for (let c = 0; c < 8; c++) {
      const x = pos.b[r * 8 + c];
      if (!x) e++;
      else {
        if (e) {
          s += e;
          e = 0;
        }
        s += x;
      }
    }
    if (e) s += e;
    if (r < 7) s += '/';
  }
  return s + ' ' + pos.turn + ' ' + (pos.cast || '-') + ' ' + (pos.ep >= 0 ? sqn(pos.ep) : '-') + ' 0 1';
}
function sanOf(pos, m) {
  const x = pos.b[m.f],
    pt = x.toLowerCase();
  let s;
  if (m.castle) s = m.castle === 'K' ? 'O-O' : 'O-O-O';
  else {
    const cap = pos.b[m.t] || m.ep;
    if (pt === 'p') s = (cap ? sqn(m.f)[0] + 'x' : '') + sqn(m.t) + (m.p ? '=' + m.p.toUpperCase() : '');
    else {
      let d = '';
      const o = legal(pos).filter((q) => q.t === m.t && q.f !== m.f && pos.b[q.f] === x);
      if (o.length) {
        const sf = o.some((q) => (q.f & 7) === (m.f & 7)),
          sr = o.some((q) => q.f >> 3 === m.f >> 3);
        d = !sf ? sqn(m.f)[0] : !sr ? sqn(m.f)[1] : sqn(m.f);
      }
      s = pt.toUpperCase() + d + (cap ? 'x' : '') + sqn(m.t);
    }
  }
  const n = applyM(pos, m);
  if (inCheck(n)) s += legal(n).length ? '+' : '#';
  return s;
}

/** Notasi bernomor untuk deret UCI dari FEN: ["42... Nf3+", "43. Kg2", "43... Nxh2"]. Semua langkah diberi nomor. */
function notasi(fen, ucis) {
  let p = parseFen(fen),
    n = parseInt(fen.split(' ')[5] || '1', 10) || 1;
  const out = [];
  for (const u of ucis) {
    const m = findM(p, u);
    if (!m) break;
    out.push(n + (p.turn === 'w' ? '. ' : '... ') + sanOf(p, m));
    if (p.turn === 'b') n++;
    p = applyM(p, m);
  }
  return out;
}
/** Posisi setelah n langkah pertama dari deret UCI. */
function posisiKe(fen, ucis, n) {
  let p = parseFen(fen);
  for (let k = 0; k < n && k < ucis.length; k++) {
    const m = findM(p, ucis[k]);
    if (!m) break;
    p = applyM(p, m);
  }
  return p;
}
