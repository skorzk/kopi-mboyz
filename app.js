/* =====================================================================
   KASIR KOPI - app.js (titik masuk aplikasi)
   Logika aplikasi sudah dipisah ke folder js/ supaya mudah diedit:
   - js/config.js   : Menu awal, nama database, nomor WhatsApp
   - js/state.js    : Data utama & tab/tanggal aktif
   - js/db.js       : Simpan & muat data (IndexedDB)
   - js/calc.js     : Rumus hitungan cup & uang
   - js/whatsapp.js : Format & kirim laporan WhatsApp
   - js/backup.js   : Unduh & pulihkan file cadangan JSON
   - js/views.js    : Tampilan tiap tab (Hari ini, Menu, Riwayat)
   - js/events.js   : Penanganan klik tombol & input
   - js/utils.js    : Alat bantu (format rupiah, tanggal, kompres foto)
   ===================================================================== */

import { load } from './js/db.js';
import { applyState } from './js/state.js';
import { bindEvents, render } from './js/events.js';

// ===== MULAI =====
// Dijalankan saat aplikasi dibuka: baca data, daftarkan service worker, tampilkan layar.
(async () => {
  applyState(await load());
  bindEvents();
  if ('serviceWorker' in navigator)
    navigator.serviceWorker.register('sw.js').catch(() => {
    });
  render();
})();
