// ===== ALAT BANTU =====
// $ = ambil elemen HTML; esc = amankan teks; uid = id acak;
// fmt = format rupiah; today = tanggal hari ini (YYYY-MM-DD)

export const $ = s => document.querySelector(s);

export const esc = x => String(x).replace(/[&<>"]/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;'
}[c]));

export const uid = () => Math.random().toString(36).slice(2, 9);

export const fmt = n => 'Rp ' + (Math.round(n) || 0).toLocaleString('id-ID');

export const fmtDate = (d = new Date()) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

export const today = () => fmtDate(new Date());

// Kecilkan foto bukti QRIS (maks 900px, JPEG) supaya hemat penyimpanan.
export function shrink(f) {
  return new Promise(res => {
    const im = new Image(), u = URL.createObjectURL(f);
    im.onload = () => {
      const k = Math.min(1, 900 / Math.max(im.width, im.height));
      const c = document.createElement('canvas');
      c.width = im.width * k;
      c.height = im.height * k;
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      res(c.toDataURL('image/jpeg', 0.7));
    };
    im.src = u;
  });
}
