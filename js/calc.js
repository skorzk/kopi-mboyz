// ===== HITUNGAN =====

// calc(d) menghitung: terjual (berbayar), free (harga 0), sisa cup, total seharusnya, total QRIS, total kebutuhan, dan tunai.
// Rumus tunai = total seharusnya - total QRIS - total kebutuhan.
export function calc(d) {
  let sold = 0, free = 0, exp = 0;
  for (const k in d.sales) {
    const s = d.sales[k];
    if (+s.p > 0) {
      sold += s.q;
      exp += s.q * s.p;
    } else {
      free += s.q;
    }
  }
  const qris = (d.pays || []).reduce((a, p) => a + (+p.amt || 0), 0);
  const needs = (d.needs || []).reduce((a, x) => a + (+x.amt || 0), 0);
  return {
    sold,
    free,
    exp,
    qris,
    needs,
    sisa: d.cups - (sold + free),
    tunai: exp - qris - needs
  };
}

// Format tampilan cup terjual: misal "22" atau "22+1free" jika ada item gratis.
export const fmtSold = t => t.free > 0 ? `${ t.sold }+${ t.free }free` : String(t.sold);
