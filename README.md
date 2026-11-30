# Kasir Kopi (PWA)

## Isi folder
| File | Fungsi | Kapan diedit |
|---|---|---|
| index.html | Kerangka halaman (popup Edit, menu bawah) | tambah popup/elemen baru |
| style.css | Warna, ukuran, tampilan | ganti warna/tema |
| app.js | Titik masuk aplikasi (muat data, pasang event, render) | jarang |
| js/config.js | Pengaturan awal (`MENU_AWAL`, `NAMA_DB`, `NOMOR_WA`) | ubah menu/nomor WA default |
| js/state.js | State utama (`store`, `D`, `applyState`) | tambah data baru di state |
| js/db.js | Simpan & baca database IndexedDB | ubah penyimpanan |
| js/calc.js | Rumus hitungan penjualan, sisa cup, tunai | ubah rumus hitungan |
| js/whatsapp.js | Format & kirim laporan WhatsApp (`reportText`) | ubah teks WhatsApp |
| js/backup.js | Ekspor & impor file cadangan `.json` | ubah format cadangan |
| js/views.js | Tampilan HTML per tab (`head`, `viewH`, `viewM`, `viewR`) | ubah tampilan/tombol |
| js/events.js | Penanganan klik tombol, input, dan render layar | tambah aksi tombol/input |
| js/utils.js | Alat bantu (`$`, `esc`, `uid`, `fmt`, `today`, `shrink`) | jarang |
| sw.js | Cache untuk offline | naikkan `VERSI` tiap update; daftar file baru di `FILES` |
| manifest.json | Nama & ikon aplikasi saat diinstal | ganti nama/warna |
| icon-*.png | Ikon aplikasi | ganti gambar |

## Yang sering diubah
- Menu & harga awal + nomor WA: `js/config.js`
- Isi pesan WhatsApp: `reportText` di `js/whatsapp.js`
- Rumus hitungan: `calc` di `js/calc.js`
- Warna: bagian `:root` di `style.css`

## Cara update di GitHub
1. Edit file di teks editor, simpan.
2. Kalau mengubah file HTML / CSS / JS: ubah `VERSI` di `sw.js` (dan tambah path file baru ke `FILES` jika membuat file baru).
3. Di repo: Upload file yang berubah > Commit.
4. Tunggu 1-2 menit, buka aplikasi, tutup, buka lagi sekali.

## Tes di komputer
Jangan klik ganda `index.html` (ES module dan mode offline butuh server HTTP). Jalankan server lokal:
`python3 -m http.server 8000` lalu buka http://localhost:8000

## Data
Disimpan di IndexedDB browser (database `kasirkopi`). Pakai tab Riwayat > Unduh file cadangan.
