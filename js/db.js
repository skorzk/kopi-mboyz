// ===== DATABASE (IndexedDB) =====
import { NAMA_DB } from './config.js';

// idb() membuka database, load() membaca data saat aplikasi dibuka, save() menyimpan setiap ada perubahan.
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(NAMA_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export async function load() {
  try {
    const d = await idb();
    return await new Promise(res => {
      const q = d.transaction('kv').objectStore('kv').get('s');
      q.onsuccess = () => res(q.result);
      q.onerror = () => res(null);
    });
  } catch (e) {
    return null;
  }
}

export async function save(data) {
  try {
    const d = await idb();
    d.transaction('kv', 'readwrite').objectStore('kv').put(data, 's');
  } catch (e) {
  }
}
