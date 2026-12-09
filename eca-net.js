/* ECA net shim: kirim permintaan API lewat jalur same-origin (/api/ di Cloudflare Pages) bila tersedia,
 * dengan cadangan otomatis ke alamat Worker lama. Alasan: sebagian jaringan memblokir *.workers.dev,
 * padahal situs (pages.dev / github.io) tetap terbuka. Aman dimuat berulang. */
(function () {
  if (window.__ecaNet || !window.fetch) return;
  window.__ecaNet = 1;
  var LAMA = 'https://eca-api.equatorchess.workers.dev/', h = location.hostname, proksi = null;
  if (/\.pages\.dev$/.test(h)) proksi = location.origin + '/api/';
  else if (/\.github\.io$/.test(h)) proksi = 'https://equatorchess.pages.dev/api/';
  if (!proksi) return;
  var asli = window.fetch.bind(window), mati = false;
  window.fetch = function (input, init) {
    if (mati || typeof input !== 'string' || input.indexOf(LAMA) !== 0) return asli(input, init);
    var url = proksi + input.slice(LAMA.length);
    return asli(url, init).then(function (r) {
      var gagalProksi = r.headers.get('X-ECA-Proxy-Fail') === '1' || (r.status === 404 && !r.headers.get('X-ECA-Proxy'));
      if (gagalProksi) { mati = true; return asli(input, init); }
      return r;
    }, function () { mati = true; return asli(input, init); });
  };
})();
