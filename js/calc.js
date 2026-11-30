// ===== HITUNGAN =====

// calc(d) menghitung: terjual (berbayar), free (harga 0), sisa cup, penjualan kotor (gross),
// total kebutuhan, total seharusnya didapat (gross - kebutuhan), total QRIS, dan tunai.
// Rumus: exp = gross - needs; tunai = exp - qris.
export function calc(d) {
  let sold = 0, free = 0, gross = 0;
  for (const k in d.sales) {
    const s = d.sales[k];
    if (+s.p > 0) {
      sold += s.q;
      gross += s.q * s.p;
    } else {
      free += s.q;
    }
  }
  const qris = (d.pays || []).reduce((a, p) => a + (+p.amt || 0), 0);
  const needs = (d.needs || []).reduce((a, x) => a + (+x.amt || 0), 0);
  const exp = gross - needs;
  return {
    sold,
    free,
    gross,
    exp,
    qris,
    needs,
    sisa: d.cups - (sold + free),
    tunai: exp - qris
  };
}

// Format tampilan cup terjual: misal "22" atau "22+1free" jika ada item gratis.
export const fmtSold = t => t.free > 0 ? `${ t.sold }+${ t.free }free` : String(t.sold);
