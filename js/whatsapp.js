// ===== LAPORAN WHATSAPP =====
import { NOMOR_WA } from './config.js';
import { store } from './state.js';
import { calc, fmtSold } from './calc.js';

// Ubah isi/format pesan di sini. Hasilnya dikirim lewat tombol ikon WhatsApp.
export function reportText(k) {
  const d = store.S.days[k], t = calc(d), P = store.S.prof || {};
  const n = v => Math.round(v).toLocaleString('id-ID');
  const lines = [
    'Nama : ' + '_' + (P.nama || '-') + '_',
    'Shift : ' + (P.shift || '-'),
    'Lokasi : ' + (P.lokasi || '-'),
    'Terjual : ' + fmtSold(t),
    'JUMLAH UANG SETORAN',
    'Tunai : ' + n(t.tunai),
    'QRIS : ' + n(t.qris),
    'Jumlah : ' + '_' + n(t.tunai + t.qris) + '_'
  ];
  if (t.needs > 0) {
    lines.push('Kebutuhan : ' + n(t.needs));
    for (const x of (d.needs || [])) {
      if (x.name || x.amt)
        lines.push('- ' + (x.name || 'Kebutuhan') + ' : ' + n(+x.amt || 0));
    }
  }
  return lines.join('\n');
}

export function sendWhatsApp(k) {
  window.open('https://wa.me/' + NOMOR_WA + '?text=' + encodeURIComponent(reportText(k)), '_blank', 'noopener');
}
