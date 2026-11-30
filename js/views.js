// ===== TAMPILAN (HTML dibuat lewat JavaScript) =====
import { store, D } from './state.js';
import { esc, fmt } from './utils.js';
import { calc, fmtSold } from './calc.js';

// head() = judul + tombol Catatan & Edit di pojok kanan atas.
export function head(t) {
  const P = store.S.prof || {};
  const x = [
    P.nama,
    P.lokasi,
    P.shift
  ].filter(Boolean).join(' \xB7 ');
  const cnt = D().needs.length;
  return `<div class="r" style="align-items:flex-start"><div><h1 style="margin-bottom:2px">${ t }</h1>${ x ? `<div class="mut">${ esc(x) }</div>` : '' }</div><div class="r" style="margin:0;flex-shrink:0"><button class="g" style="color:var(--tx)" data-a="needs">Catatan${ cnt ? ` (${ cnt })` : '' }</button><button data-a="prof">Edit</button></div></div>`;
}

// Isi popup "Catatan kebutuhan" untuk tanggal yang sedang dibuka.
export function viewNeeds() {
  const d = D(), t = calc(d);
  return `<h2>Catatan kebutuhan</h2>
<div class="mut" style="margin-bottom:8px">Tanggal ${ esc(store.cur) } · mengurangi uang tunai</div>
${ d.needs.map(x => `<div class="r"><input placeholder="Kebutuhan" value="${ esc(x.name || '') }" data-c="nname" data-id="${ x.id }"><input type="number" inputmode="numeric" min="0" placeholder="Harga" style="width:110px" value="${ x.amt || '' }" data-c="namt" data-id="${ x.id }"><button class="g" data-a="delneed" data-id="${ x.id }">✕</button></div>`).join('') || '<div class="mut" style="margin:6px 0">Belum ada catatan kebutuhan.</div>' }
<div class="tot"><div class="r"><input id="nnm" placeholder="Nama (mis. Es batu, Tisu)"><input id="nap" type="number" inputmode="numeric" min="0" placeholder="Harga" style="width:110px"></div>
<button style="width:100%" data-a="addneed">+ Tambah kebutuhan</button></div>
<div class="r tot"><span>Total kebutuhan</span><b class="bad">${ fmt(t.needs) }</b></div>
<button class="g" style="width:100%;color:var(--tx);margin-top:8px" data-a="needsx">Tutup</button>`;
}

// Tab "Hari ini": cup, tombol +/- penjualan, bukti QRIS, hitungan uang.
export function viewH() {
  const { S, cur } = store;
  const d = D(), t = calc(d);
  const rows = S.menu.map(m => ({
    id: m.id,
    n: m.name,
    p: m.price
  }));
  for (const k in d.sales)
    if (!S.menu.find(m => m.id === k))
      rows.push({
        id: k,
        n: d.sales[k].n + ' (dihapus)',
        p: d.sales[k].p
      });
  return `${ head('\u2615 Kopi Mboyz') }
<div class="c"><input type="date" value="${ cur }" data-c="date"></div>
<div class="c"><h2>Cup</h2>
<div class="r"><span>Cup dibawa</span><input type="number" inputmode="numeric" min="0" style="width:110px" value="${ d.cups || '' }" placeholder="0" data-c="cups"></div>
<div class="r"><span>Cup terjual</span><b>${ fmtSold(t) }</b></div>
<div class="r tot"><span>Sisa cup (dibawa pulang)</span><span class="big ${ t.sisa < 0 ? 'bad' : '' }">${ t.sisa }</span></div>
${ t.sisa < 0 ? '<div class="bad mut">Terjual lebih banyak dari cup yang dibawa, cek lagi.</div>' : '' }</div>
<div class="c"><h2>Kopi terjual</h2>
${ rows.map(r => {
    const q = d.sales[r.id]?.q || 0;
    return `<div class="r"><div><b>${ esc(r.n) }</b><div class="mut">${ r.p > 0 ? fmt(r.p) : 'Free' }</div></div>
<div class="r" style="margin:0"><button class="q" data-a="dec" data-id="${ r.id }">−</button><span class="n">${ q }</span><button class="q" data-a="inc" data-id="${ r.id }">+</button></div></div>`;
  }).join('') || '<div class="mut">Belum ada menu. Tambah di tab Menu.</div>' }
</div>
<div class="c"><h2>Bukti QRIS</h2>
${ d.pays.map(p => `<div class="r"><img class="th" src="${ p.img }" data-a="view" data-id="${ p.id }" alt="Bukti">
<div style="flex:1"><input type="number" inputmode="numeric" placeholder="Nominal" value="${ p.amt || '' }" data-c="pamt" data-id="${ p.id }"><input placeholder="Catatan" value="${ esc(p.note || '') }" data-c="pnote" data-id="${ p.id }" style="margin-top:6px"></div>
<button class="g" data-a="delpay" data-id="${ p.id }">Hapus</button></div>`).join('') }
<label><input type="file" accept="image/*" data-c="file" style="display:none"><div class="r"><button style="width:100%" data-a="pick">+ Tambah screenshot bukti</button></div></label></div>
<div class="c"><h2>Hitungan uang</h2>
<div class="r"><span>Seharusnya didapat</span><span class="big">${ fmt(t.exp) }</span></div>
<div class="r"><span>Masuk lewat QRIS</span><b>${ fmt(t.qris) }</b></div>
${ t.needs > 0 ? `<div class="r"><span>Kebutuhan lain</span><b class="bad">− ${ fmt(t.needs) }</b></div>` : '' }
<div class="r tot"><span>Uang tunai yang harus ada</span><span class="big ${ t.tunai < 0 ? 'bad' : 'ok' }">${ fmt(t.tunai) }</span></div>
${ t.tunai < 0 ? '<div class="bad mut">Total QRIS &amp; kebutuhan lebih besar dari penjualan, cek nominal.</div>' : '' }</div>`;
}

// Tab "Menu": ubah nama/harga, tambah, hapus menu.
export function viewM() {
  const { S } = store;
  return `${ head('Menu &amp; Harga') }
<div class="c">${ S.menu.map(m => `<div class="r"><input value="${ esc(m.name) }" data-c="mname" data-id="${ m.id }"><input type="number" inputmode="numeric" style="width:120px" value="${ m.price }" data-c="mprice" data-id="${ m.id }"><button class="g" data-a="delmenu" data-id="${ m.id }">✕</button></div>`).join('') }</div>
<div class="c"><h2>Tambah menu</h2><div class="r"><input id="nn" placeholder="Nama"><input id="np" type="number" inputmode="numeric" min="0" placeholder="Harga" style="width:120px"></div><div class="mut" style="margin-bottom:8px">Isi harga 0 untuk item promo / free.</div><button data-a="addmenu" style="width:100%">Tambah</button></div>`;
}

// Tab "Riwayat": daftar hari yang sudah tercatat + tombol WhatsApp.
function viewR0() {
  const { S } = store;
  const ks = Object.keys(S.days).filter(k => {
    const d = S.days[k];
    return d.cups || d.pays.length || Object.keys(d.sales).length || (d.needs && d.needs.length);
  }).sort().reverse();
  return `${ head('Riwayat') }${ ks.map(k => {
    const t = calc(S.days[k]);
    return `<div class="c"><div class="r"><b>${ k }</b><button class="g" data-a="delday" data-id="${ k }">Hapus</button></div>
<div class="mut">Terjual ${ fmtSold(t) } · sisa cup ${ t.sisa }</div><div class="r"><span>Total</span><b>${ fmt(t.exp) }</b></div><div class="r"><span>QRIS / Tunai</span><span>${ fmt(t.qris) } / ${ fmt(t.tunai) }</span></div>
${ t.needs > 0 ? `<div class="r"><span>Kebutuhan</span><span class="bad">− ${ fmt(t.needs) }</span></div>` : '' }
<div class="r"><button data-a="open" data-id="${ k }" style="flex:1">Buka</button><button data-a="wa" data-id="${ k }" aria-label="Kirim ke WhatsApp" title="Kirim ke WhatsApp" style="display:flex;align-items:center;justify-content:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg></button></div></div>`;
  }).join('') || '<div class="c mut">Belum ada data.</div>' }`;
}

// viewR() = Riwayat + kartu cadangan data.
export function viewR() {
  return viewR0() + `<div class="c"><h2>Cadangan data</h2><div class="mut" style="margin-bottom:8px">Data tersimpan di HP ini saja. Simpan cadangan secara berkala.</div>
<button style="width:100%;margin-bottom:8px" data-a="exp">Unduh file cadangan</button>
<button class="g" style="width:100%" data-a="impick">Pulihkan dari file cadangan</button>
<input type="file" id="imp" accept=".json,application/json" data-c="imp" style="display:none"></div>`;
}
