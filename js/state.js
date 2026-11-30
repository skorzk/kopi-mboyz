// ===== STATE APLIKASI =====
import { MENU_AWAL } from './config.js';
import { today } from './utils.js';

function createInitialData() {
  return {
    menu: MENU_AWAL.map(m => ({ ...m })),   // daftar menu + harga
    days: {},                               // data per tanggal
    prof: { nama: '', lokasi: '', shift: '' }
  };
}

// Data utama aplikasi (disimpan ke IndexedDB oleh save())
export const store = {
  S: createInitialData(),
  cur: today(),   // tanggal yang sedang dibuka
  tab: 'h'        // tab aktif: h = Hari ini, m = Menu, r = Riwayat
};

// Pastikan struktur data lengkap saat dimuat atau dipulihkan dari cadangan.
export function applyState(s) {
  if (s && s.menu && s.days)
    store.S = s;
  if (!store.S.prof)
    store.S.prof = { nama: '', lokasi: '', shift: '' };
}

// D() = data hari yang sedang dibuka (dibuat otomatis kalau belum ada).
export const D = (k = store.cur) => {
  const d = store.S.days[k] || (store.S.days[k] = {
    cups: 0,
    sales: {},
    pays: [],
    needs: []
  });
  if (!Array.isArray(d.needs))
    d.needs = [];
  return d;
};
