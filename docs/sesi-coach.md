# Sesi coach vs murid di satu perangkat

Situs menyimpan tiga sesi terpisah di localStorage:

| Kunci | Dipakai oleh | Dihapus saat |
|---|---|---|
| `eca.token` + `eca.profil` | murid | `keluarkan()` di index.html |
| `eca.mitra` | Ruang Coach ECA (mitra.html) | `keluar()` di mitra.html |
| `eca.pelatih` + `eca.coach` | mode pelatih di situs (dari "Lihat sebagai murid"/tautan `?mp=`) | tombol Keluar mode pelatih (`pelKeluar`) |

## Bug 26 Des 2026 (Safari tetap menampilkan halaman coach)
`keluar()` di mitra.html hanya menghapus `eca.mitra`, sehingga `eca.pelatih` tertinggal dan beranda tetap
dalam mode pelatih (kelas `s-pelatih`, panel pelatih, tombol Ruang Coach ECA). Pengecekan di index.html
(`cekPelatih`) mempertahankan kunci itu selama tokennya sah.

## Aturan sekarang
- Keluar dari Ruang Coach ECA menghapus ketiga kunci coach (`eca.mitra`, `eca.pelatih`, `eca.coach`).
- Keluar dari mode pelatih di situs juga menghapus `eca.mitra`.
- Masuk sebagai murid (`berhasil()`) mengakhiri sesi coach di perangkat itu.

## Langkah manual bila masih tersangkut
Buka situs, lalu di Safari: Pengaturan > Safari > Lanjutan > Data Situs Web > cari equatorchess > Hapus.

## Halaman darurat `/keluar` (26 Des 2026)
`keluar.html` menampilkan kunci `eca.*` yang tersimpan di perangkat, lalu tombolnya menghapus localStorage,
sessionStorage, cache, dan service worker, dan membuka beranda sebagai tamu. Dipakai bila mode pelatih tetap muncul
walau sudah keluar. Mode pelatih hanya bisa menyala lagi dari tautan berisi `#pelatih=<token>` (dibuat tombol
"Lihat sebagai murid"/"Partai murid" di Ruang Pelatih); sumbernya kini dicatat di `eca.pelatih.asal`
(`dari`, `ref`, `waktu`) agar kasus berulang bisa dilacak. Uji Chrome (permintaan API disimulasikan):
tautan `#pelatih=` menyalakan mode, Keluar mode pelatih mengosongkan localStorage, tautan polos berikutnya = tamu.
