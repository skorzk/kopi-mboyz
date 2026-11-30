// ===== CADANGAN DATA =====
import { store, applyState } from './state.js';
import { today } from './utils.js';

// Unduh semua data jadi file .json.
export async function backup(share) {
  const blob = new Blob([JSON.stringify(store.S)], { type: 'application/json' });
  const f = new File([blob], 'coffee-mboyz-backup-' + today() + '.json', { type: 'application/json' });
  if (share && navigator.canShare && navigator.canShare({ files: [f] })) {
    try {
      await navigator.share({
        files: [f],
        title: 'Kopi Mboyz Backup'
      });
      return;
    } catch (e) {
      if (e.name === 'AbortError')
        return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = f.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// Pulihkan data dari file .json cadangan.
export async function restoreBackup(file) {
  try {
    const o = JSON.parse(await file.text());
    if (!(o.menu && o.days))
      alert('File cadangan tidak valid');
    else if (confirm('Ganti semua data sekarang dengan cadangan ini?'))
      applyState(o);
  } catch (x) {
    alert('File cadangan tidak valid');
  }
}
