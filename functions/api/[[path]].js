// Proksi same-origin ke Worker eca-api, supaya browser murid cukup menghubungi
// equatorchess.pages.dev (jaringan tertentu memblokir *.workers.dev).
// Hanya jalur akar "/api/" yang diteruskan; /internal/ dan /bench/ milik Worker tidak terbuka.
const WORKER = "https://eca-api.equatorchess.workers.dev/";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Expose-Headers": "X-ECA-Proxy, X-ECA-Proxy-Fail",
  "Cache-Control": "no-store"
};

export async function onRequest({ request, env, params }) {
  const sub = [].concat(params.path || []).filter(Boolean);
  if (sub.length) return new Response("Tidak ditemukan.", { status: 404, headers: { ...CORS, "X-ECA-Proxy": "1" } });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method !== "GET" && request.method !== "POST") return new Response("Metode tidak didukung.", { status: 405, headers: { ...CORS, "X-ECA-Proxy": "1" } });
  try {
    const body = request.method === "POST" ? await request.text() : undefined;
    const init = { method: request.method, headers: { "Content-Type": request.headers.get("Content-Type") || "text/plain" }, body };
    // Bila ada service binding bernama ECA_API (Pages > Settings > Bindings), pakai itu; jika tidak, panggil alamat publik.
    const res = env && env.ECA_API ? await env.ECA_API.fetch(new Request(WORKER, init)) : await fetch(WORKER, init);
    const h = new Headers(CORS);
    h.set("Content-Type", res.headers.get("Content-Type") || "application/json; charset=utf-8");
    h.set("X-ECA-Proxy", "1");
    const isi = await res.arrayBuffer();
    // Galat platform Cloudflare (mis. "error code: 1042" bila Worker memanggil Worker lewat workers.dev) bukan jawaban Worker.
    const mentah = res.status >= 400 ? new TextDecoder().decode(isi.slice(0, 64)) : "";
    if (/^error code: \d+/i.test(mentah) || res.status === 404 || res.status === 502 || res.status === 503 || res.status === 504) h.set("X-ECA-Proxy-Fail", "1");
    return new Response(isi, { status: res.status, headers: h });
  } catch (e) {
    return new Response("Proksi gagal.", { status: 502, headers: { ...CORS, "X-ECA-Proxy": "1", "X-ECA-Proxy-Fail": "1" } });
  }
}
