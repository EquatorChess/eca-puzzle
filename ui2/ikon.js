/* UI v2 — IKON SVG (satu sumber). Dimuat di semua halaman (v2 = satu-satunya tampilan sejak 12 Des 2026).
   Pakai di JS: ECA_UI2.ikon('analisis')  -> '<svg class="u2-ikon" ...><use href="#u2-i-analisis"/></svg>'
   Sprite <svg> disisipkan sekali ke <body>. Id berawalan u2-i- supaya TIDAK sama dengan id elemen
   atau simbol bidak lama (wp..bk, matF, kudiS). Ikon garis memakai currentColor.
   Bidak tema (bidak-mat .. bidak-pro) satu warna: muka --u2-pf, garis --u2-pe (emas saat dipilih lewat CSS).
   Menambah ikon: tambahkan entri ke IKON di bawah (viewBox, isi SVG). Hanya SVG, jangan emoji/karakter. */
(function(){
"use strict";
var IKON={
"latihan": [
"0 0 24 24",
"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\"/><path d=\"M3 3h9v9H3zM12 12h9v9h-9z\" fill=\"currentColor\"/>"
],
"tugas": [
"0 0 24 24",
"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2.5\"/><path d=\"M9 4h6v3H9zM9 13l2 2 4-4\"/></g>"
],
"peringkat": [
"0 0 24 24",
"<path d=\"M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7M3 20h18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"belajar": [
"0 0 24 24",
"<path d=\"M2.5 9L12 4.5 21.5 9 12 13.5zM6.5 11.2V16c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3v-4.8M21.5 9v6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"menu": [
"0 0 24 24",
"<path d=\"M4 6.5h16M4 12h16M4 17.5h16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>"
],
"liga": [
"0 0 24 24",
"<path d=\"M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"saya": [
"0 0 24 24",
"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21a8 8 0 0 1 16 0\"/></g>"
],
"main": [
"0 0 24 24",
"<path d=\"M7 4v16l13-8z\" fill=\"currentColor\"/>"
],
"analisis": [
"0 0 24 24",
"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"M15.5 15.5L21 21M7.5 12l2-2.5 2 1.5 2-3\"/></g>"
],
"ganti": [
"0 0 24 24",
"<path d=\"M7 7h12l-3-3M17 17H5l3 3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"kunci": [
"0 0 24 24",
"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"><rect x=\"5\" y=\"10\" width=\"14\" height=\"11\" rx=\"2.5\"/><path d=\"M8 10V7a4 4 0 0 1 8 0v3\"/></g>"
],
"api": [
"0 0 24 24",
"<path d=\"M12.5 2c.6 3.2-1 4.8-2.6 6.6C8.2 10.4 7 12 7 14.4 7 17.5 9.2 20 12 20s5-2.5 5-5.6c0-1.6-.7-3-1.6-4.2-.3 1-.9 1.7-1.7 2 .5-3.4-.3-6.7-1.2-10.2z\" fill=\"currentColor\"/>"
],
"bawah": [
"0 0 24 24",
"<path d=\"M12 4v15M6 13l6 6 6-6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"wifi": [
"0 0 24 24",
"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M3 3l18 18\"/><circle cx=\"12\" cy=\"19\" r=\"1.2\" fill=\"currentColor\"/></g>"
],
"cek": [
"0 0 24 24",
"<path d=\"M5 12.5l4.5 4.5L19 7.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"luar": [
"0 0 24 24",
"<path d=\"M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"ulang": [
"0 0 24 24",
"<path d=\"M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"perisai": [
"0 0 24 24",
"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z\"/><path d=\"m9 12 2 2 4-4\"/></g>"
],
"bintang": [
"0 0 24 24",
"<path d=\"M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z\" fill=\"#FFC800\" stroke=\"#C79200\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>"
],
"bidak-mat": [
"-10 -10 220 260",
"<g transform=\"translate(100 198) scale(1.25) translate(-100 -126)\"><path d=\"M93 -6 H107 V8 H121 V22 H107 V50 H93 V22 H79 V8 H93 Z\" stroke-width=\"11.200\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><g transform=\"translate(100 198) scale(1.25) translate(-100 -126)\"><path d=\"M50 112 L40 52 L72 80 L100 46 L128 80 L160 52 L150 112 Z\" stroke-width=\"11.200\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><g transform=\"translate(100 198) scale(1.25) translate(-100 -126)\"><path d=\"M52 106 H148 V126 H52 Z\" stroke-width=\"11.200\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><g transform=\"translate(100 198) scale(1.25) translate(-100 -126)\"><path d=\"M93 -6 H107 V8 H121 V22 H107 V50 H93 V22 H79 V8 H93 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><g transform=\"translate(100 198) scale(1.25) translate(-100 -126)\"><path d=\"M50 112 L40 52 L72 80 L100 46 L128 80 L160 52 L150 112 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><g transform=\"translate(100 198) scale(1.25) translate(-100 -126)\"><path d=\"M52 106 H148 V126 H52 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><circle cx=\"85\" cy=\"159\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"87.5\" cy=\"156.5\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"115\" cy=\"159\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"117.5\" cy=\"156.5\" r=\"2.4\" fill=\"#fff\"/>"
],
"bidak-dasar": [
"-10 -10 220 260",
"<defs><clipPath id=\"cdasarF\"><path d=\"M60 200 A68.75 68.75 0 0 1 80 150 A87.5 87.5 0 0 1 32 142 A31.25 31.25 0 0 1 40 98 A175.0 175.0 0 0 0 95 48 L106 24 A6.25 6.25 0 0 1 118 24 L126 48 A75.0 75.0 0 0 1 153.43 70.08 A12.500 12.500 0 0 1 163.88 88.59 A12.500 12.500 0 0 1 168.71 109.28 A12.500 12.500 0 0 1 167.55 130.50 A12.500 12.500 0 0 1 162.81 151.26 A12.500 12.500 0 0 1 160.30 172.24 A225.0 225.0 0 0 0 160 200 Z\" transform=\"translate(5.4 6) scale(0.86)\"/></clipPath></defs><g transform=\"translate(5.4 6) scale(0.86)\"><path d=\"M60 200 A68.75 68.75 0 0 1 80 150 A87.5 87.5 0 0 1 32 142 A31.25 31.25 0 0 1 40 98 A175.0 175.0 0 0 0 95 48 L106 24 A6.25 6.25 0 0 1 118 24 L126 48 A75.0 75.0 0 0 1 153.43 70.08 A12.500 12.500 0 0 1 163.88 88.59 A12.500 12.500 0 0 1 168.71 109.28 A12.500 12.500 0 0 1 167.55 130.50 A12.500 12.500 0 0 1 162.81 151.26 A12.500 12.500 0 0 1 160.30 172.24 A225.0 225.0 0 0 0 160 200 Z\" stroke-width=\"16.28\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><path d=\"M57 176 H143 V204 H57 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M57 176 H143 V204 H57 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><g transform=\"translate(5.4 6) scale(0.86)\"><path d=\"M60 200 A68.75 68.75 0 0 1 80 150 A87.5 87.5 0 0 1 32 142 A31.25 31.25 0 0 1 40 98 A175.0 175.0 0 0 0 95 48 L106 24 A6.25 6.25 0 0 1 118 24 L126 48 A75.0 75.0 0 0 1 153.43 70.08 A12.500 12.500 0 0 1 163.88 88.59 A12.500 12.500 0 0 1 168.71 109.28 A12.500 12.500 0 0 1 167.55 130.50 A12.500 12.500 0 0 1 162.81 151.26 A12.500 12.500 0 0 1 160.30 172.24 A225.0 225.0 0 0 0 160 200 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><rect x=\"0\" y=\"146.5\" width=\"200\" height=\"7\" style=\"fill:var(--u2-pe,#2A1708)\" clip-path=\"url(#cdasarF)\"/><g transform=\"translate(5.4 6) scale(0.86)\"><circle cx=\"100\" cy=\"92\" r=\"9.375\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"38\" cy=\"120\" r=\"4.6875\" style=\"fill:var(--u2-pe,#2A1708)\"/></g>"
],
"bidak-garis": [
"-10 -10 220 260",
"<defs><clipPath id=\"cgarisF\"><path d=\"M79.0 122 H121.0 A125 125 0 0 0 145.0 200 H55.0 A125 125 0 0 0 79.0 122 Z\"/></clipPath></defs><path d=\"M100 18 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M100 32 C136 56 142 98 122 126 H78 C58 98 64 56 100 32 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M79.0 122 H121.0 A125 125 0 0 0 145.0 200 H55.0 A125 125 0 0 0 79.0 122 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M100 18 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M100 32 C136 56 142 98 122 126 H78 C58 98 64 56 100 32 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M79.0 122 H121.0 A125 125 0 0 0 145.0 200 H55.0 A125 125 0 0 0 79.0 122 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><rect x=\"0\" y=\"146.5\" width=\"200\" height=\"7\" style=\"fill:var(--u2-pe,#2A1708)\" clip-path=\"url(#cgarisF)\"/><path d=\"M88 66 L112 92\" style=\"stroke:var(--u2-pe,#2A1708)\" stroke-width=\"7\" stroke-linecap=\"round\"/><circle cx=\"85\" cy=\"104\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"87.5\" cy=\"101.5\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"115\" cy=\"104\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"117.5\" cy=\"101.5\" r=\"2.4\" fill=\"#fff\"/>"
],
"bidak-lanjut": [
"-10 -10 220 260",
"<g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M36 38 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" stroke-width=\"10.769\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M68 26 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" stroke-width=\"10.769\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M100 20 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" stroke-width=\"10.769\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M132 26 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" stroke-width=\"10.769\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M164 38 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" stroke-width=\"10.769\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M60 110 L36 46 L72 78 L68 34 L90 76 L100 28 L110 76 L132 34 L128 78 L164 46 L140 110 Z\" stroke-width=\"10.769\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M64 104 H136 L138 124 H62 Z\" stroke-width=\"10.769\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/></g><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M36 38 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M68 26 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M100 20 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M132 26 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M164 38 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M60 110 L36 46 L72 78 L68 34 L90 76 L100 28 L110 76 L132 34 L128 78 L164 46 L140 110 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><g transform=\"translate(100 198) scale(1.3) translate(-100 -124)\"><path d=\"M64 104 H136 L138 124 H62 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/></g><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><circle cx=\"85\" cy=\"158\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"87.5\" cy=\"155.5\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"115\" cy=\"158\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"117.5\" cy=\"155.5\" r=\"2.4\" fill=\"#fff\"/>"
],
"bidak-buka": [
"-10 -10 220 260",
"<defs><clipPath id=\"cbukaF\"><path d=\"M62.0 86 H138.0 A125 125 0 0 0 150.0 200 H50.0 A125 125 0 0 0 62.0 86 Z\"/></clipPath></defs><path d=\"M54 40 H74 V58 H90 V40 H110 V58 H126 V40 H146 V88 H54 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M62.0 86 H138.0 A125 125 0 0 0 150.0 200 H50.0 A125 125 0 0 0 62.0 86 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M54 40 H74 V58 H90 V40 H110 V58 H126 V40 H146 V88 H54 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M62.0 86 H138.0 A125 125 0 0 0 150.0 200 H50.0 A125 125 0 0 0 62.0 86 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><rect x=\"0\" y=\"146.5\" width=\"200\" height=\"7\" style=\"fill:var(--u2-pe,#2A1708)\" clip-path=\"url(#cbukaF)\"/><circle cx=\"85\" cy=\"122\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"87.5\" cy=\"119.5\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"115\" cy=\"122\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"117.5\" cy=\"119.5\" r=\"2.4\" fill=\"#fff\"/>"
],
"bidak-akhir": [
"-10 -10 220 260",
"<defs><clipPath id=\"cakhirF\"><path d=\"M81.0 120 H119.0 A125 125 0 0 0 142.0 200 H58.0 A125 125 0 0 0 81.0 120 Z\"/></clipPath></defs><path d=\"M100 96 m-34 0 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M81.0 120 H119.0 A125 125 0 0 0 142.0 200 H58.0 A125 125 0 0 0 81.0 120 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M100 96 m-34 0 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M81.0 120 H119.0 A125 125 0 0 0 142.0 200 H58.0 A125 125 0 0 0 81.0 120 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><rect x=\"0\" y=\"146.5\" width=\"200\" height=\"7\" style=\"fill:var(--u2-pe,#2A1708)\" clip-path=\"url(#cakhirF)\"/><circle cx=\"85\" cy=\"96\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"87.5\" cy=\"93.5\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"115\" cy=\"96\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"117.5\" cy=\"93.5\" r=\"2.4\" fill=\"#fff\"/>"
],
"bidak-pro": [
"-10 -10 220 260",
"<path d=\"M100.0 34.0 L120.0 84.5 L174.2 87.9 L132.3 122.5 L145.8 175.1 L100.0 146.0 L54.2 175.1 L67.7 122.5 L25.8 87.9 L80.0 84.5 Z\" stroke-width=\"11.2\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M70 168 H130 V204 H70 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" stroke-width=\"14\" stroke-linejoin=\"round\" style=\"fill:var(--u2-pe,#2A1708);stroke:var(--u2-pe,#2A1708)\"/><path d=\"M100.0 34.0 L120.0 84.5 L174.2 87.9 L132.3 122.5 L145.8 175.1 L100.0 146.0 L54.2 175.1 L67.7 122.5 L25.8 87.9 L80.0 84.5 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M70 168 H130 V204 H70 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><path d=\"M34 212 A12 12 0 0 1 46 200 H154 A12 12 0 0 1 166 212 V224 A12 12 0 0 1 154 236 H46 A12 12 0 0 1 34 224 Z\" style=\"fill:var(--u2-pf,#FFF8EC)\"/><circle cx=\"85\" cy=\"118\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"87.5\" cy=\"115.5\" r=\"2.4\" fill=\"#fff\"/><circle cx=\"115\" cy=\"118\" r=\"7.5\" style=\"fill:var(--u2-pe,#2A1708)\"/><circle cx=\"117.5\" cy=\"115.5\" r=\"2.4\" fill=\"#fff\"/>"
],
"awal": [
"0 0 24 24",
"<path d=\"M6 5v14M19 5l-9 7 9 7z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"mundur": [
"0 0 24 24",
"<path d=\"M17 5l-9 7 9 7z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"maju": [
"0 0 24 24",
"<path d=\"M7 5l9 7-9 7z\" fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"akhir": [
"0 0 24 24",
"<path d=\"M18 5v14M5 5l9 7-9 7z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"balik": [
"0 0 24 24",
"<path d=\"M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
],
"tutup": [
"0 0 24 24",
"<path d=\"M6 6l12 12M18 6L6 18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>"
],
"kanan": [
"0 0 24 24",
"<path d=\"M9 5l7 7-7 7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
]
};
var ns='http://www.w3.org/2000/svg';
function pasangSprite(){
  if(document.getElementById('u2-sprite'))return;
  var h='<svg xmlns="'+ns+'" id="u2-sprite" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">';
  Object.keys(IKON).forEach(function(k){h+='<symbol id="u2-i-'+k+'" viewBox="'+IKON[k][0]+'">'+IKON[k][1]+'</symbol>'});
  var d=document.createElement('div');d.innerHTML=h+'</svg>';document.body.insertBefore(d.firstChild,document.body.firstChild);
}
/* ikon(nama, kelasTambahan) -> string SVG (aria-hidden; beri label di elemen induknya) */
function ikon(n,c){
  if(!IKON[n]){if(window.console)console.warn('[ui2] ikon tidak dikenal:',n);return ''}
  var vb=IKON[n][0];
  return '<svg class="u2-ikon'+(c?' '+c:'')+'" viewBox="'+vb+'" aria-hidden="true" focusable="false"><use href="#u2-i-'+n+'"/></svg>';
}
var U=window.ECA_UI2;if(!U||typeof U!=='object')U=window.ECA_UI2={aktif:1};
U.ikon=ikon;
U.adaIkon=function(n){return !!IKON[n]};
if(document.body)pasangSprite();else document.addEventListener('DOMContentLoaded',pasangSprite);
})();
