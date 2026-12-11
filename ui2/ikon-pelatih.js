/* UI v2 — IKON TAMBAHAN untuk halaman pelatih (Ruang Pelatih, Ruang Mitra, partai.html, mode pelatih beranda).
   Dimuat SETELAH ikon.js. Ikon dasar tetap di ikon.js; berkas ini hanya menambah sprite kedua
   (id u2-i-<nama>) lalu memperluas ECA_UI2.ikon() supaya nama di bawah juga dikenal.
   Dipisah dari ikon.js supaya thread lain yang menambah ikon dasar tidak bertabrakan.
   Menambah ikon: entri nama: [viewBox, isi SVG] dengan currentColor. Hanya SVG, jangan emoji. */
(function(){
"use strict";
var U=window.ECA_UI2;if(!U||typeof U.ikon!=='function')return;
var G='fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
var IKON={
"rumah":["0 0 24 24","<path d=\"M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z\" "+G+"/>"],
"murid":["0 0 24 24","<g "+G+"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5\"/><circle cx=\"17\" cy=\"9\" r=\"2.7\"/><path d=\"M16.5 14.6c2.6.2 4.4 1.9 5 4.9\"/></g>"],
"grup":["0 0 24 24","<g "+G+"><rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"13.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"3.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"13.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"2\"/></g>"],
"kelas":["0 0 24 24","<g "+G+"><path d=\"M2 9.5L12 5l10 4.5-10 4.5z\"/><path d=\"M6 11.5v4.5c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5M22 9.5v5\"/></g>"],
"lainnya":["0 0 24 24","<g fill=\"currentColor\"><circle cx=\"5\" cy=\"12\" r=\"2.2\"/><circle cx=\"12\" cy=\"12\" r=\"2.2\"/><circle cx=\"19\" cy=\"12\" r=\"2.2\"/></g>"],
"piala":["0 0 24 24","<g "+G+"><path d=\"M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3.5M8 20.5h8M9.5 17.5h5\"/></g>"],
"bola":["0 0 24 24","<g "+G+"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z\"/></g>"],
"orang":["0 0 24 24","<g "+G+"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4.5 21c.8-4.3 3.7-6.5 7.5-6.5s6.7 2.2 7.5 6.5\"/></g>"],
"robot":["0 0 24 24","<g "+G+"><rect x=\"4\" y=\"7.5\" width=\"16\" height=\"12\" rx=\"3\"/><path d=\"M12 7.5V4.5M9 13h.01M15 13h.01M9.5 16.5h5\"/></g>"],
"mata":["0 0 24 24","<g "+G+"><path d=\"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></g>"],
"keluar":["0 0 24 24","<g "+G+"><path d=\"M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l-4 4 4 4M11 12h10\"/></g>"],
"tambah":["0 0 24 24","<path d=\"M12 5v14M5 12h14\" "+G+" stroke-width=\"2.6\"/>"],
"kirim":["0 0 24 24","<path d=\"M21 3L10 14M21 3l-7 18-4-7-7-4z\" "+G+"/>"],
"info":["0 0 24 24","<g "+G+"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6M12 7.5h.01\"/></g>"],
"cari":["0 0 24 24","<g "+G+"><circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"M15.5 15.5L21 21\"/></g>"],
"catatan":["0 0 24 24","<g "+G+"><path d=\"M5 4h14v12l-4 4H5z\"/><path d=\"M8.5 9h7M8.5 12.5h4.5\"/></g>"],
"lampu":["0 0 24 24","<g "+G+"><path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"/></g>"],
"undo":["0 0 24 24","<g "+G+"><path d=\"M9 14L4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 0 11H11\"/></g>"],
"kiri":["0 0 24 24","<path d=\"M15 5l-7 7 7 7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"],
"panah-luar":["0 0 24 24","<path d=\"M8 16L16 8M9 8h7v7\" "+G+" stroke-width=\"2.4\"/>"]
};
var ns='http://www.w3.org/2000/svg';
function pasang(){
  if(document.getElementById('u2-sprite-pelatih'))return;
  var h='<svg xmlns="'+ns+'" id="u2-sprite-pelatih" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">';
  Object.keys(IKON).forEach(function(k){h+='<symbol id="u2-i-'+k+'" viewBox="'+IKON[k][0]+'">'+IKON[k][1]+'</symbol>'});
  var d=document.createElement('div');d.innerHTML=h+'</svg>';document.body.insertBefore(d.firstChild,document.body.firstChild);
}
var dasar=U.ikon,ada=U.adaIkon;
U.ikon=function(n,c){
  if(!IKON[n])return dasar(n,c);
  return '<svg class="u2-ikon'+(c?' '+c:'')+'" viewBox="'+IKON[n][0]+'" aria-hidden="true" focusable="false"><use href="#u2-i-'+n+'"/></svg>';
};
U.adaIkon=function(n){return !!IKON[n]||(ada?ada(n):false)};
if(document.body)pasang();else document.addEventListener('DOMContentLoaded',pasang);
})();
