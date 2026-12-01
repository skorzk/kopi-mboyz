// ===== RENDER & EVENT =====
import { store, D, pruneOldDays, getTheme, setTheme } from './state.js';
import { $, uid, today, shrink } from './utils.js';
import { save } from './db.js';
import { backup, restoreBackup } from './backup.js';
import { sendWhatsApp } from './whatsapp.js';
import { viewH, viewM, viewR, viewNeeds } from './views.js';

// Theme toggle functionality
function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.setAttribute('data-theme', 'dark');
    document.getElementById('theme-toggle').classList.add('on');
  } else if (theme === 'light') {
    root.removeAttribute('data-theme');
    document.getElementById('theme-toggle').classList.remove('on');
  } else {
    root.removeAttribute('data-theme');
    document.getElementById('theme-toggle').classList.remove('on');
  }
}

function toggleTheme() {
  const current = getTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  setTheme(next);
  applyTheme(next);
}

let timerRender = null;

function tundaRender() {
  clearTimeout(timerRender);
  timerRender = setTimeout(render, 300);
}

// render() menggambar ulang layar sesuai tab aktif (dan isi popup catatan jika sedang terbuka).
export function render() {
  clearTimeout(timerRender);
  const y = scrollY;
  const { tab } = store;
  $('#app').innerHTML = tab === 'h' ? viewH() : tab === 'm' ? viewM() : viewR();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  const nf = $( '#nf' );
  // Apply initial theme
  applyTheme(store.theme);
  if (nf && nf.style.display === 'flex')
    $('#nfc').innerHTML = viewNeeds();
  scrollTo(0, y);
}

// Semua tombol (yang punya data-a / data-t) & input (data-c) ditangani di sini.
export function bindEvents() {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && pruneOldDays()) {
      save(store.S);
      render();
    }
  });

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-t],[data-a]');
    if (!t)
      return;
    
    // Theme toggle
    if (t.id === 'theme-toggle') {
      toggleTheme();
      return;
    }
    
    if (t.dataset.t) {
      store.tab = t.dataset.t;
      render();
      return;
    }

    const a = t.dataset.a, id = t.dataset.id, d = D();
    const { S } = store;

    if (a === 'pick') {
      e.preventDefault();
      document.querySelector('input[type=file]').click();
      return;
    }
    if (a === 'close') {
      $('#ov').style.display = 'none';
      return;
    }
    if (a === 'exp') {
      backup();
      return;
    }
    if (a === 'wa') {
      sendWhatsApp(id);
      return;
    }
    if (a === 'prof') {
      const P = S.prof || {};
      $('#pn').value = P.nama || '';
      $('#pl').value = P.lokasi || '';
      $('#ps').value = P.shift || '';
      $('#pf').style.display = 'flex';
      return;
    }
    if (a === 'profx') {
      $('#pf').style.display = 'none';
      return;
    }
    if (a === 'profok') {
      S.prof = {
        nama: $('#pn').value.trim(),
        lokasi: $('#pl').value.trim(),
        shift: $('#ps').value.trim()
      };
      $('#pf').style.display = 'none';
      save(S);
      render();
      return;
    }
    if (a === 'needs') {
      $('#nfc').innerHTML = viewNeeds();
      $('#nf').style.display = 'flex';
      return;
    }
    if (a === 'needsx') {
      $('#nf').style.display = 'none';
      return;
    }
    if (a === 'impick') {
      $('#imp').click();
      return;
    }
    if (a === 'view') {
      const pay = d.pays.find(p => p.id === id);
      if (pay) {
        $('#ovi').src = pay.img;
        $('#ov').style.display = 'flex';
      }
      return;
    }

    if (a === 'inc' || a === 'dec') {
      const m = S.menu.find(x => x.id === id);
      const s = d.sales[id] || (d.sales[id] = {
        q: 0,
        n: m ? m.name : '?',
        p: m ? m.price : 0
      });
      if (m) {
        s.n = m.name;
        s.p = m.price;
      }
      s.q = Math.max(0, s.q + (a === 'inc' ? 1 : -1));
      if (!s.q)
        delete d.sales[id];
    } else if (a === 'delpay') {
      if (!confirm('Hapus bukti ini?'))
        return;
      d.pays = d.pays.filter(p => p.id !== id);
    } else if (a === 'addmenu') {
      const n = $('#nn').value.trim(), p = +$('#np').value;
      if (!n)
        return;
      S.menu.push({
        id: uid(),
        name: n,
        price: p || 0
      });
    } else if (a === 'delmenu') {
      if (!confirm('Hapus menu ini? Data penjualan lama tetap tersimpan.'))
        return;
      S.menu = S.menu.filter(m => m.id !== id);
    } else if (a === 'delday') {
      if (!confirm('Hapus data hari ' + id + '?'))
        return;
      delete S.days[id];
    } else if (a === 'delneed') {
      if (!confirm('Hapus catatan kebutuhan ini?'))
        return;
      d.needs = d.needs.filter(x => x.id !== id);
    } else if (a === 'addneed') {
      const name = $('#nnm').value.trim(), amt = Math.max(0, +$('#nap').value || 0);
      if (!name && !amt)
        return;
      d.needs.push({
        id: uid(),
        name: name || 'Kebutuhan',
        amt
      });
    } else if (a === 'open') {
      store.cur = id;
      store.tab = 'h';
    }

    save(S);
    render();
  });

  // Semua isian (input) yang punya data-c ditangani di sini:
  // tanggal, jumlah cup, nominal QRIS, nama/harga menu, upload foto, impor cadangan.
  document.addEventListener('change', async e => {
    const t = e.target, c = t.dataset.c, id = t.dataset.id;
    if (!c)
      return;
    const d = D();
    const { S } = store;

    if (c === 'date') {
      store.cur = t.value || today();
    } else if (c === 'cups')
      d.cups = Math.max(0, +t.value || 0);
    else if (c === 'pamt') {
      const pay = d.pays.find(p => p.id === id);
      if (pay) pay.amt = +t.value || 0;
    } else if (c === 'pnote') {
      const pay = d.pays.find(p => p.id === id);
      if (pay) pay.note = t.value;
    } else if (c === 'mname') {
      const m = S.menu.find(x => x.id === id);
      if (m) m.name = t.value.trim() || 'Menu';
    } else if (c === 'mprice') {
      const m = S.menu.find(x => x.id === id);
      if (m) m.price = +t.value || 0;
    } else if (c === 'nname') {
      const x = d.needs.find(n => n.id === id);
      if (x) x.name = t.value.trim() || 'Kebutuhan';
    } else if (c === 'namt') {
      const x = d.needs.find(n => n.id === id);
      if (x) x.amt = Math.max(0, +t.value || 0);
    } else if (c === 'imp' && t.files[0]) {
      await restoreBackup(t.files[0]);
      t.value = '';
    } else if (c === 'file' && t.files[0]) {
      const img = await shrink(t.files[0]);
      d.pays.push({
        id: uid(),
        img,
        amt: 0,
        note: '',
        t: Date.now()
      });
    }

    save(store.S);
    // Isian teks/angka: gambar ulang DITUNDA sebentar. Kalau langsung, ketukan
    // pertama pada tombol (misal +) setelah mengetik bisa hilang karena
    // elemennya keburu diganti. Tombol apa pun yang ditekan akan memanggil render() sendiri.
    if (['cups', 'pamt', 'pnote', 'mname', 'mprice', 'nname', 'namt'].includes(c))
      tundaRender();
    else
      render();
  });
}
