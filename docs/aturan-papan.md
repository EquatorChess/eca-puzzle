# Aturan papan catur di situs (tetap, dari Rahma, 26 Des 2026)

1. **Notasi di DALAM petak, gaya chess.com**: angka (8..1) di pojok kiri atas petak kolom kiri, huruf (a..h) di pojok kanan bawah petak baris bawah. Jangan menaruh huruf/angka di jalur luar petak: itu mengecilkan papan.
2. **Papan selebar layar di HP** (edge-to-edge, tanpa margin sisa dan tanpa bingkai/outline), kecuali tinggi layar yang membatasi. Dasar ukuran: papan chess.com.
3. **Ukuran papan tidak boleh berubah** saat umpan balik (salah/petunjuk/benar) muncul. Bilah umpan balik memakai tinggi cadangan tetap (`--u2-dk` di `ui2/latihan.css`), bukan tinggi bilah yang diukur.
4. **Pengecualian: papan lesson Belajar** (`pelajaran.html`, kelas `.pl-papan`) punya variasi sendiri (notasi di jalur luar, bingkai tema).
5. Istilah catur di UI memakai bahasa Inggris (checkmate, castling, blunder).

## Di mana kodenya
| Halaman | Notasi | Lebar papan HP |
|---|---|---|
| `latihan.html` | `ui2/komponen.css` (`svg#bd>text`), buildBoard memindahkan `<text>` ke atas buah | `ui2/latihan.css` blok `@media (max-width:899px)` |
| `lawan-bot.html` | sama | `ui2/lawan-bot.css` |
| `partai.html` | sama | `ui2/partai.css` |
| `pr.html` (pemutar homework) | `pemutar/pr.js` `bangun()` menulis `.nb`/`.hf` di dalam tombol petak | `pemutar/pr.css` |
| `class-room.html` | `.krd` di `kelas/kelas.css` (hasil bangun; sumbernya `kelas/halaman/` di repo tools) | `ukurPapan` di `kelas/halaman/layar.js` (repo tools); bilah nilai engine rebah di bawah papan |

Setelah mengubah CSS/JS, perbarui `?v=` (8 hex pertama sha1 berkas) di html yang memuatnya.
