// ===== STATE APLIKASI =====
import { MENU_AWAL, BATAS_RIWAYAT_HARI } from './config.js';
import { fmtDate, today } from './utils.js';

function createInitialData() {
  return {
    menu: MENU_AWAL.map(m => ({ ...m })),   // daftar menu + harga
    days: {},                               // data per tanggal
    prof: { nama: '', lokasi: '', shift: '' }
  };
}

// Tema: 'light' = terang, 'dark' = gelap, null = ikuti sistem
export const getTheme = () => localStorage.getItem('theme');
export const setTheme = (t) => localStorage.setItem('theme', t || '');

// Data utama aplikasi (disimpan ke IndexedDB oleh save())
export const store = {
  S: createInitialData(),
  cur: today(),   // tanggal yang sedang dibuka
  tab: 'h',       // tab aktif: h = Hari ini, m = Menu, r = Riwayat
  get theme() { return getTheme() || null; },
  set theme(v) { setTheme(v); }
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

// Hapus riwayat yang lebih tua dari batas hari (default 7 hari).
export function pruneOldDays(maxDays = BATAS_RIWAYAT_HARI, now = new Date()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - maxDays);
  const cutoff = fmtDate(d);
  let changed = false;
  for (const k of Object.keys(store.S.days)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k < cutoff) {
      delete store.S.days[k];
      changed = true;
    }
  }
  if (store.cur < cutoff)
    store.cur = fmtDate(now);
  return changed;
}
