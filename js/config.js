// ===== PENGATURAN (boleh diubah) =====

// Menu awal saat aplikasi pertama kali dibuka (id harus unik).
// Menu juga bisa diubah dari tab "Menu" di dalam aplikasi.
export const MENU_AWAL = [
  { id: 'm1', name: 'barang_1', price: 10000 },
  { id: 'm2', name: 'barang_2', price: 12000 }
];

// Nama database di browser. JANGAN diganti kalau sudah ada data,
// kalau diganti, data lama tidak akan terbaca.
export const NAMA_DB = 'kasirkopi';

// Nomor tujuan WhatsApp. Kosongkan untuk memilih kontak sendiri,
// atau isi format internasional tanpa + (contoh: '6281234567890').
export const NOMOR_WA = '';

// Batas simpan riwayat harian (hari). Data lebih lama dari ini otomatis dihapus.
export const BATAS_RIWAYAT_HARI = 7;
