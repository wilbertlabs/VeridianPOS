// ===== DATA PRODUK DUMMY =====
// Gambar dari Unsplash (gratis, no-auth, ukuran 400x400)
let products = JSON.parse(localStorage.getItem('pos_products')) || [
  { id: 1,  name: 'Nasi Goreng',       cat: 'Makanan',  price: 25000, stock: 50,  img: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=400&h=400&fit=crop', active: true },
  { id: 2,  name: 'Mie Ayam',          cat: 'Makanan',  price: 20000, stock: 40,  img: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=400&fit=crop', active: true },
  { id: 3,  name: 'Ayam Bakar',        cat: 'Makanan',  price: 35000, stock: 20,  img: 'https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=400&h=400&fit=crop', active: true },
  { id: 4,  name: 'Soto Ayam',         cat: 'Makanan',  price: 22000, stock: 30,  img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=400&fit=crop', active: true },
  { id: 5,  name: 'Es Teh Manis',      cat: 'Minuman',  price: 5000,  stock: 100, img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=400&fit=crop', active: true },
  { id: 6,  name: 'Es Jeruk',          cat: 'Minuman',  price: 7000,  stock: 80,  img: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=400&fit=crop', active: true },
  { id: 7,  name: 'Kopi Hitam',        cat: 'Minuman',  price: 8000,  stock: 60,  img: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&h=400&fit=crop', active: true },
  { id: 8,  name: 'Jus Alpukat',       cat: 'Minuman',  price: 15000, stock: 25,  img: 'https://images.unsplash.com/photo-1638176066353-9c1c43899f90?w=400&h=400&fit=crop', active: true },
  { id: 9,  name: 'Keripik Singkong',  cat: 'Snack',    price: 10000, stock: 45,  img: 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=400&h=400&fit=crop', active: true },
  { id: 10, name: 'Pisang Goreng',     cat: 'Snack',    price: 12000, stock: 35,  img: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?w=400&h=400&fit=crop', active: true },
  { id: 11, name: 'Cireng',            cat: 'Snack',    price: 8000,  stock: 55,  img: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=400&fit=crop', active: true },
  { id: 12, name: 'Rokok Sampoerna',   cat: 'Lainnya',  price: 28000, stock: 100, img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=400&h=400&fit=crop', active: true },
];

// Helper: fallback image jika URL kosong
function getImg(p) {
  return p.img || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop';
}

let transactions = JSON.parse(localStorage.getItem('pos_transactions')) || [];
let cart = [];
let currentMethod = 'Tunai';
let dashChart = null, lapChart = null;

// ===== NAVIGATION =====
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    goToPage(item.dataset.page);
  });
});

function goToPage(page) {
  document.querySelectorAll('.nav-item').forEach(i => i.classList.toggle('active', i.dataset.page === page));
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
  if (page === 'dashboard') renderDashboard();
  if (page === 'kasir') renderKasir();
  if (page === 'produk') renderProdukTable();
  if (page === 'transaksi') renderTrxTable();
  if (page === 'laporan') renderLaporan();
}

// ===== HELPERS =====
function saveProducts() { localStorage.setItem('pos_products', JSON.stringify(products)); }
function saveTransactions() { localStorage.setItem('pos_transactions', JSON.stringify(transactions)); }
function rupiah(n) { return 'Rp ' + Math.round(n).toLocaleString('id-ID'); }
function todayStr() { return new Date().toISOString().split('T')[0]; }
function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }) + ' ' +
    d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + type + ' show';
  setTimeout(() => t.classList.remove('show'), 2800);
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ===== DASHBOARD =====
function renderDashboard() {
  const today = todayStr();
  document.getElementById('today-date').textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const todayTrx = transactions.filter(t => t.date === today);
  const revenue = todayTrx.reduce((s, t) => s + t.total, 0);
  const items = todayTrx.reduce((s, t) => s + t.items.reduce((a, i) => a + i.qty, 0), 0);

  document.getElementById('stat-revenue').textContent = rupiah(revenue);
  document.getElementById('stat-trx').textContent = todayTrx.length;
  document.getElementById('stat-items').textContent = items;

  const freq = {};
  todayTrx.forEach(t => t.items.forEach(i => { freq[i.name] = (freq[i.name] || 0) + i.qty; }));
  const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('stat-top').textContent = top ? top[0] : '—';

  const labels = [], data7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = d.toISOString().split('T')[0];
    labels.push(d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }));
    data7.push(transactions.filter(t => t.date === ds).reduce((s, t) => s + t.total, 0));
  }

  if (dashChart) dashChart.destroy();
  const ctx = document.getElementById('chartBar').getContext('2d');
  dashChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: data7,
        backgroundColor: data7.map((_, i) => i === 6 ? '#10b981' : 'rgba(16,185,129,0.25)'),
        borderRadius: 6,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 11 }, callback: v => 'Rp ' + (v / 1000).toFixed(0) + 'k' } }
      }
    }
  });

  const methods = {};
  transactions.forEach(t => { methods[t.method] = (methods[t.method] || 0) + t.total; });
  const colors = { Tunai: '#10b981', QRIS: '#3b82f6', Transfer: '#f59e0b' };
  const ml = document.getElementById('method-list');
  ml.innerHTML = Object.entries(methods).length
    ? Object.entries(methods).map(([m, v]) =>
        `<div class="method-item"><span class="method-name"><span class="method-dot" style="background:${colors[m] || '#94a3b8'}"></span>${m}</span><span class="method-val">${rupiah(v)}</span></div>`
      ).join('')
    : '<p style="color:var(--text3);font-size:.85rem;text-align:center;padding:12px 0">Belum ada transaksi</p>';

  const recent = [...transactions].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);
  const tbody = document.getElementById('dash-recent');
  tbody.innerHTML = recent.length
    ? recent.map((t, i) =>
        `<tr><td>#${String(i + 1).padStart(3, '0')}</td><td>${fmtTime(t.timestamp)}</td><td>${t.items.length} item</td><td style="color:var(--accent);font-weight:600">${rupiah(t.total)}</td><td><span class="badge badge-${t.method === 'Tunai' ? 'green' : t.method === 'QRIS' ? 'blue' : 'amber'}">${t.method}</span></td></tr>`
      ).join('')
    : '<tr><td colspan="5" style="text-align:center;color:var(--text3);padding:20px">Belum ada transaksi</td></tr>';
}

// ===== KASIR =====
let kasirCat = 'Semua';

function renderKasir() {
  const s = loadSettings();
  const ppnToggle = document.getElementById('ppn-toggle');
  if (ppnToggle) ppnToggle.checked = s.ppnDefault;

  const cats = ['Semua', ...new Set(products.map(p => p.cat))];
  const tabsEl = document.getElementById('category-tabs');
  tabsEl.innerHTML = cats.map(c =>
    `<button class="cat-tab ${c === kasirCat ? 'active' : ''}" onclick="setKasirCat('${c}')">${c}</button>`
  ).join('');
  renderProductGrid();
}

function setKasirCat(cat) {
  kasirCat = cat;
  renderKasir();
}

function filterKasirProducts() { renderProductGrid(); }

function renderProductGrid() {
  const q = (document.getElementById('kasir-search')?.value || '').toLowerCase();
  let list = products.filter(p => p.active);
  if (kasirCat !== 'Semua') list = list.filter(p => p.cat === kasirCat);
  if (q) list = list.filter(p => p.name.toLowerCase().includes(q));

  const grid = document.getElementById('product-grid');
  grid.innerHTML = list.length
    ? list.map(p =>
        `<div class="prod-card ${p.stock <= 0 ? 'out-of-stock' : ''}" onclick="${p.stock > 0 ? 'addToCart(' + p.id + ')' : ''}">
          <div class="prod-img-wrap">
            <img src="${getImg(p)}" alt="${p.name}" class="prod-img" loading="lazy"
              onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop'"/>
            ${p.stock <= 0 ? '<div class="prod-sold-out">Habis</div>' : ''}
          </div>
          <div class="prod-name">${p.name}</div>
          <div class="prod-price">${rupiah(p.price)}</div>
          <div class="prod-stock">Stok: ${p.stock}</div>
        </div>`
      ).join('')
    : '<p style="color:var(--text3);font-size:.85rem;grid-column:1/-1;text-align:center;padding:30px 0">Produk tidak ditemukan</p>';
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p || p.stock <= 0) return;
  const existing = cart.find(x => x.id === id);
  if (existing) {
    if (existing.qty >= p.stock) { showToast('Stok tidak mencukupi', 'error'); return; }
    existing.qty++;
  } else {
    cart.push({ id: p.id, name: p.name, price: p.price, img: getImg(p), qty: 1 });
  }
  updateCart();
  showToast(p.name + ' ditambahkan', 'success');
}

function changeQty(id, delta) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(x => x.id !== id);
  updateCart();
}

function removeFromCart(id) {
  cart = cart.filter(x => x.id !== id);
  updateCart();
}

function updateCart() {
  const container = document.getElementById('cart-items');
  if (cart.length === 0) {
    container.innerHTML = '<div class="cart-empty"><i class="fa-regular fa-face-smile-wink"></i><br>Belum ada item</div>';
    document.getElementById('cart-subtotal').textContent = 'Rp 0';
    document.getElementById('cart-total').textContent = 'Rp 0';
    document.getElementById('btn-pay').disabled = true;
    return;
  }

  container.innerHTML = cart.map(item =>
    `<div class="cart-item">
      <img src="${item.img}" alt="${item.name}" class="ci-img"
        onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop'"/>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">${rupiah(item.price)}</div>
      </div>
      <div class="ci-qty">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
      <button class="ci-del" onclick="removeFromCart(${item.id})"><i class="fa-solid fa-trash-can"></i></button>
    </div>`
  ).join('');

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const disc = parseFloat(document.getElementById('disc-input').value) || 0;
  const ppn = document.getElementById('ppn-toggle').checked;
  const afterDisc = subtotal * (1 - disc / 100);
  const total = ppn ? afterDisc * 1.11 : afterDisc;

  document.getElementById('cart-subtotal').textContent = rupiah(subtotal);
  document.getElementById('cart-total').textContent = rupiah(total);
  document.getElementById('btn-pay').disabled = false;
}

// ===== PAYMENT MODAL =====
function openPayModal() {
  const total = getCartTotal();
  document.getElementById('pay-total-show').textContent = rupiah(total);
  document.getElementById('cash-input').value = '';
  document.getElementById('kembalian-val').textContent = rupiah(0);
  document.getElementById('cash-group').style.display = 'block';
  document.getElementById('kembalian-row').style.display = 'flex';
  document.querySelectorAll('.method-btn').forEach(b => b.classList.toggle('active', b.dataset.method === 'Tunai'));
  currentMethod = 'Tunai';
  openModal('modal-pay');
}

function getCartTotal() {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const disc = parseFloat(document.getElementById('disc-input').value) || 0;
  const ppn = document.getElementById('ppn-toggle').checked;
  const afterDisc = subtotal * (1 - disc / 100);
  return ppn ? afterDisc * 1.11 : afterDisc;
}

function selectMethod(btn) {
  document.querySelectorAll('.method-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentMethod = btn.dataset.method;
  const isCash = currentMethod === 'Tunai';
  document.getElementById('cash-group').style.display = isCash ? 'block' : 'none';
  document.getElementById('kembalian-row').style.display = isCash ? 'flex' : 'none';
}

function calcChange() {
  const total = getCartTotal();
  const cash = parseFloat(document.getElementById('cash-input').value) || 0;
  const change = cash - total;
  const el = document.getElementById('kembalian-val');
  el.textContent = rupiah(Math.max(change, 0));
  el.style.color = change < 0 ? 'var(--red)' : 'var(--accent)';
}

function finishTransaction() {
  const total = getCartTotal();
  if (currentMethod === 'Tunai') {
    const cash = parseFloat(document.getElementById('cash-input').value) || 0;
    if (cash < total) { showToast('Uang kurang!', 'error'); return; }
  }

  cart.forEach(item => {
    const p = products.find(x => x.id === item.id);
    if (p) p.stock -= item.qty;
  });
  saveProducts();

  const trx = {
    id: 'TRX-' + Date.now(),
    timestamp: Date.now(),
    date: todayStr(),
    items: cart.map(i => ({ ...i })),
    subtotal: cart.reduce((s, i) => s + i.price * i.qty, 0),
    disc: parseFloat(document.getElementById('disc-input').value) || 0,
    ppn: document.getElementById('ppn-toggle').checked,
    total: Math.round(total),
    method: currentMethod,
    cash: currentMethod === 'Tunai' ? parseFloat(document.getElementById('cash-input').value) || 0 : total,
  };
  transactions.push(trx);
  saveTransactions();

  closeModal('modal-pay');
  showStruk(trx);

  cart = [];
  document.getElementById('disc-input').value = 0;
  document.getElementById('ppn-toggle').checked = false;
  updateCart();
  renderProductGrid();
  showToast('Transaksi berhasil!', 'success');
}

function showStruk(trx) {
  const s = loadSettings();
  const change = trx.method === 'Tunai' ? trx.cash - trx.total : 0;
  const now = new Date(trx.timestamp);
  const tglFormatted = now.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  const jamFormatted = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const logoLetter = (s.appName || 'V').charAt(0).toUpperCase();

  document.getElementById('struk-content').innerHTML = `
    <div class="struk">

      <!-- Logo & Header -->
      <div class="struk-logo">
        <div class="struk-logo-icon">${logoLetter}</div>
      </div>
      <div class="struk-header">
        <h3>${s.appName}</h3>
        <p class="struk-sub">${s.cabang}</p>
        <p class="struk-addr">${s.address} · ${s.phone}</p>
      </div>

      <hr class="struk-divider solid">

      <!-- Meta Info -->
      <div class="struk-meta"><span>No. Transaksi</span><span><b>${trx.id}</b></span></div>
      <div class="struk-meta"><span>Tanggal</span><span>${tglFormatted}</span></div>
      <div class="struk-meta"><span>Pukul</span><span>${jamFormatted}</span></div>
      <div class="struk-meta"><span>Kasir</span><span>${s.kasirNo}</span></div>

      <hr class="struk-divider">

      <!-- Items -->
      <div class="struk-section-label">Daftar Pembelian</div>
      ${trx.items.map((i, idx) => `
        <div class="struk-item">
          <div class="struk-item-name">${idx + 1}. ${i.name}</div>
          <div class="struk-item-detail">
            <span>${i.qty} x ${rupiah(i.price)}</span>
            <span><b>${rupiah(i.price * i.qty)}</b></span>
          </div>
        </div>
      `).join('')}

      <hr class="struk-divider">

      <!-- Summary -->
      <div class="struk-row"><span>Subtotal</span><span>${rupiah(trx.subtotal)}</span></div>
      ${trx.disc > 0 ? `<div class="struk-row"><span>Diskon (${trx.disc}%)</span><span>- ${rupiah(trx.subtotal * trx.disc / 100)}</span></div>` : ''}
      ${trx.ppn ? `<div class="struk-row"><span>PPN 11%</span><span>${rupiah(trx.subtotal * (1 - trx.disc / 100) * 0.11)}</span></div>` : ''}

      <!-- Total -->
      <div class="struk-row total-row"><span>TOTAL BAYAR</span><span>${rupiah(trx.total)}</span></div>

      <!-- Payment -->
      <div class="struk-row bold"><span>Metode Pembayaran</span><span>${trx.method}</span></div>
      ${trx.method === 'Tunai' ? `
        <div class="struk-row"><span>Uang Diterima</span><span>${rupiah(trx.cash)}</span></div>
        <div class="struk-row kembalian"><span>Kembalian</span><span>${rupiah(change)}</span></div>
      ` : ''}

      <hr class="struk-divider">

      <!-- Barcode placeholder -->
      <div class="struk-barcode">||||| |||| ||||| ||||| ||||<br>${trx.id}</div>

      <!-- Footer -->
      <div class="struk-footer">
        <p class="terima-kasih">Terima Kasih</p>
        <p>${s.footerMsg}</p>
        <p>Barang yang sudah dibeli tidak dapat dikembalikan.</p>
        <p style="margin-top:4px;color:#aaa;">— ${s.appName} v1.0 —</p>
      </div>

    </div>
  `;
  openModal('modal-struk');
  lastTrxForBT = trx;
  // reset BT status bar
  const bar = document.getElementById('bt-status-bar');
  if (bar && !btCharacteristic) bar.style.display = 'none';
  if (bar && btCharacteristic) setBTStatus('Terhubung: ' + (btDevice ? btDevice.name : 'Printer'), 'bluetooth_connected', true);
  if (s.autoPrint) setTimeout(() => window.print(), 400);
}

function printStruk() { window.print(); }

// ===== BLUETOOTH PRINTER (ESC/POS) =====
let btDevice = null;
let btCharacteristic = null;
let lastTrxForBT = null;

// ESC/POS command helpers
const ESC = 0x1B, GS = 0x1D;
function escCmd(...bytes) { return new Uint8Array(bytes); }

function escString(str) {
  // encode to latin-1 fallback
  const arr = [];
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    arr.push(c > 255 ? 63 : c); // '?' for non-latin
  }
  return new Uint8Array(arr);
}

function buildEscposReceipt(trx) {
  const s = loadSettings ? loadSettings() : {};
  const change = trx.method === 'Tunai' ? trx.cash - trx.total : 0;
  const now = new Date(trx.timestamp);
  const tgl = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  const jam = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const appName = (s.appName || 'VeridianPOS').toUpperCase();
  const cabang = s.cabang || 'Cabang Utama';
  const address = s.address || '';
  const kasirNo = s.kasirNo || 'Kasir #001';
  const footerMsg = s.footerMsg || 'Terima kasih sudah berbelanja!';

  const chunks = [];
  const push = (...arrs) => arrs.forEach(a => chunks.push(a));
  const line = (str) => push(escString(str + '\n'));
  const centerOn  = () => push(escCmd(ESC, 0x61, 0x01));
  const centerOff = () => push(escCmd(ESC, 0x61, 0x00));
  const boldOn    = () => push(escCmd(ESC, 0x45, 0x01));
  const boldOff   = () => push(escCmd(ESC, 0x45, 0x00));
  const dblWidthOn  = () => push(escCmd(GS, 0x21, 0x11));
  const dblWidthOff = () => push(escCmd(GS, 0x21, 0x00));
  const divider  = () => line('--------------------------------');
  const feed = (n = 1) => push(escCmd(ESC, 0x64, n));

  const padRow = (left, right, width = 32) => {
    const space = width - left.length - right.length;
    return left + ' '.repeat(Math.max(1, space)) + right;
  };

  // Init
  push(escCmd(ESC, 0x40)); // reset
  push(escCmd(ESC, 0x74, 0x00)); // charset PC437

  centerOn();
  dblWidthOn(); boldOn();
  line(appName);
  boldOff(); dblWidthOff();
  line(cabang);
  if (address) line(address);
  centerOff();

  divider();
  line(padRow('No:', trx.id));
  line(padRow('Tgl:', tgl + ' ' + jam));
  line(padRow('Kasir:', kasirNo));
  divider();

  boldOn(); line('ITEM PEMBELIAN'); boldOff();
  trx.items.forEach(i => {
    line(i.name.substring(0, 22));
    line(padRow('  ' + i.qty + ' x ' + rupiah(i.price), rupiah(i.price * i.qty)));
  });

  divider();
  line(padRow('Subtotal', rupiah(trx.subtotal)));
  if (trx.disc > 0) line(padRow('Diskon ' + trx.disc + '%', '- ' + rupiah(trx.subtotal * trx.disc / 100)));
  if (trx.ppn)      line(padRow('PPN 11%', rupiah(trx.subtotal * (1 - trx.disc/100) * 0.11)));

  boldOn(); dblWidthOn();
  line(padRow('TOTAL', rupiah(trx.total), 18));
  boldOff(); dblWidthOff();

  divider();
  line(padRow('Metode', trx.method));
  if (trx.method === 'Tunai') {
    line(padRow('Bayar', rupiah(trx.cash)));
    boldOn(); line(padRow('Kembali', rupiah(change))); boldOff();
  }
  divider();

  centerOn();
  line(footerMsg);
  line('Barang yg dibeli tidak dapat');
  line('dikembalikan.');
  centerOff();

  feed(4);
  push(escCmd(GS, 0x56, 0x41, 0x10)); // cut paper (partial cut)

  // Merge all chunks
  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  chunks.forEach(c => { out.set(c, offset); offset += c.length; });
  return out;
}

function setBTStatus(text, icon, showDisconnect) {
  const bar = document.getElementById('bt-status-bar');
  if (!bar) return;
  bar.style.display = '';
  document.getElementById('bt-status-text').textContent = text;
  document.getElementById('bt-status-icon').textContent = icon;
  const discBtn = document.getElementById('bt-disconnect-btn');
  if (discBtn) discBtn.style.display = showDisconnect ? '' : 'none';
}

async function connectBTPrinter() {
  if (!navigator.bluetooth) {
    showToast('Web Bluetooth tidak didukung. Gunakan Chrome/Edge.', 'error');
    return null;
  }
  try {
    setBTStatus('Mencari printer...', 'bluetooth_searching', false);
    btDevice = await navigator.bluetooth.requestDevice({
      filters: [{ services: ['000018f0-0000-1000-8000-00805f9b34fb'] }],
      optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb'],
    }).catch(async () => {
      // fallback: scan all devices
      return await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb',
          '00001101-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2'],
      });
    });

    setBTStatus('Menghubungkan ke ' + btDevice.name + '...', 'bluetooth_connected', false);
    const server = await btDevice.gatt.connect();

    // Try multiple known ESC/POS service UUIDs
    const serviceUUIDs = [
      '000018f0-0000-1000-8000-00805f9b34fb',
      'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
    ];
    const charUUIDs = [
      '00002af1-0000-1000-8000-00805f9b34fb',
      'bef8d6c9-9c21-4c9e-b632-bd58c1009f9f',
    ];

    let service = null, char = null;
    for (const sUUID of serviceUUIDs) {
      try { service = await server.getPrimaryService(sUUID); break; } catch {}
    }
    if (!service) {
      // try getting any available primary service
      const services = await server.getPrimaryServices();
      service = services[0];
    }
    for (const cUUID of charUUIDs) {
      try { char = await service.getCharacteristic(cUUID); break; } catch {}
    }
    if (!char) {
      const chars = await service.getCharacteristics();
      char = chars.find(c => c.properties.write || c.properties.writeWithoutResponse) || chars[0];
    }

    btCharacteristic = char;
    btDevice.addEventListener('gattserverdisconnected', () => {
      setBTStatus('Printer terputus', 'bluetooth_disabled', false);
      btCharacteristic = null;
    });

    setBTStatus('Terhubung: ' + btDevice.name, 'bluetooth_connected', true);
    showToast('Printer ' + btDevice.name + ' terhubung!', 'success');
    return char;
  } catch (err) {
    if (err.name !== 'NotFoundError') {
      showToast('Gagal terhubung: ' + err.message, 'error');
    }
    setBTStatus('Gagal terhubung ke printer', 'bluetooth_disabled', false);
    return null;
  }
}

async function disconnectBTPrinter() {
  if (btDevice && btDevice.gatt.connected) btDevice.gatt.disconnect();
  btDevice = null; btCharacteristic = null;
  setBTStatus('Printer diputuskan', 'bluetooth_disabled', false);
  showToast('Printer Bluetooth diputuskan', 'success');
}

async function printBluetooth() {
  const trx = lastTrxForBT;
  if (!trx) { showToast('Tidak ada data struk', 'error'); return; }

  if (!btCharacteristic) {
    const char = await connectBTPrinter();
    if (!char) return;
  }

  try {
    setBTStatus('Mengirim data ke printer...', 'print', false);
    const data = buildEscposReceipt(trx);
    const CHUNK = 512;
    for (let i = 0; i < data.length; i += CHUNK) {
      const chunk = data.slice(i, i + CHUNK);
      if (btCharacteristic.properties.writeWithoutResponse) {
        await btCharacteristic.writeValueWithoutResponse(chunk);
      } else {
        await btCharacteristic.writeValue(chunk);
      }
      await new Promise(r => setTimeout(r, 50));
    }
    setBTStatus('Berhasil cetak via ' + btDevice.name, 'bluetooth_connected', true);
    showToast('Struk berhasil dikirim ke printer!', 'success');
  } catch (err) {
    showToast('Gagal kirim ke printer: ' + err.message, 'error');
    setBTStatus('Gagal cetak. Coba hubungkan ulang.', 'bluetooth_disabled', false);
    btCharacteristic = null;
  }
}

// ===== PRODUK =====
function renderProdukTable() {
  const cats = ['', ...new Set(products.map(p => p.cat))];
  const catSel = document.getElementById('produk-cat');
  const curCat = catSel.value;
  catSel.innerHTML = cats.map(c => `<option value="${c}">${c || 'Semua Kategori'}</option>`).join('');
  catSel.value = curCat;

  const q = (document.getElementById('produk-search')?.value || '').toLowerCase();
  const cat = catSel.value;
  let list = products;
  if (q) list = list.filter(p => p.name.toLowerCase().includes(q));
  if (cat) list = list.filter(p => p.cat === cat);

  const tbody = document.getElementById('produk-tbody');
  tbody.innerHTML = list.map((p, i) =>
    `<tr>
      <td>${i + 1}</td>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <img src="${getImg(p)}" alt="${p.name}" style="width:40px;height:40px;object-fit:cover;border-radius:8px;flex-shrink:0;"
            onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop'"/>
          <span style="font-weight:600">${p.name}</span>
        </div>
      </td>
      <td><span class="badge badge-blue">${p.cat}</span></td>
      <td style="color:var(--accent);font-weight:600">${rupiah(p.price)}</td>
      <td>${p.stock} <span style="font-size:.75rem;color:var(--text3)">unit</span></td>
      <td><span class="badge ${p.active ? 'badge-green' : 'badge-red'}">${p.active ? 'Aktif' : 'Non-aktif'}</span></td>
      <td style="display:flex;gap:6px">
        <button class="act-btn" onclick="editProduk(${p.id})"><i class="fa-solid fa-pen"></i></button>
        <button class="act-btn danger" onclick="deleteProduk(${p.id})"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>`
  ).join('');
}

function openProdukModal(id) {
  document.getElementById('modal-produk-title').textContent = id ? 'Edit Produk' : 'Tambah Produk';
  document.getElementById('edit-id').value = id || '';
  switchImgTab('url');
  if (id) {
    const p = products.find(x => x.id === id);
    document.getElementById('p-name').value = p.name;
    document.getElementById('p-cat').value = p.cat;
    document.getElementById('p-price').value = p.price;
    document.getElementById('p-stock').value = p.stock;
    document.getElementById('p-img').value = p.img && !p.img.startsWith('data:') ? p.img : '';
    if (p.img) {
      setImgPreview(p.img);
    } else {
      clearImgPreview();
    }
  } else {
    document.getElementById('p-name').value = '';
    document.getElementById('p-price').value = '';
    document.getElementById('p-stock').value = '';
    document.getElementById('p-img').value = '';
    clearImgPreview();
  }
  openModal('modal-produk');
}

// ── Image tab switcher ──
let currentImgData = ''; // holds base64 or url

function switchImgTab(tab) {
  const urlPanel = document.getElementById('img-panel-url');
  const filePanel = document.getElementById('img-panel-file');
  const tabUrl = document.getElementById('img-tab-url');
  const tabFile = document.getElementById('img-tab-file');
  if (tab === 'url') {
    urlPanel.style.display = '';
    filePanel.style.display = 'none';
    tabUrl.className = 'flex-1 py-1.5 bg-primary text-on-primary transition-all text-xs font-semibold';
    tabFile.className = 'flex-1 py-1.5 bg-white text-slate-500 transition-all text-xs font-semibold';
  } else {
    urlPanel.style.display = 'none';
    filePanel.style.display = '';
    tabUrl.className = 'flex-1 py-1.5 bg-white text-slate-500 transition-all text-xs font-semibold';
    tabFile.className = 'flex-1 py-1.5 bg-primary text-on-primary transition-all text-xs font-semibold';
  }
}

function setImgPreview(src) {
  const wrap = document.getElementById('p-img-preview-wrap');
  const prev = document.getElementById('p-img-preview');
  prev.src = src;
  wrap.style.display = '';
  currentImgData = src;
}

function clearImgPreview() {
  document.getElementById('p-img-preview-wrap').style.display = 'none';
  document.getElementById('p-img-preview').src = '';
  document.getElementById('p-img').value = '';
  if (document.getElementById('p-img-file')) document.getElementById('p-img-file').value = '';
  currentImgData = '';
}

function editProduk(id) { openProdukModal(id); }

function previewImg() {
  const url = document.getElementById('p-img').value.trim();
  if (url) setImgPreview(url);
  else clearImgPreview();
}

function handleImgFile(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    showToast('Ukuran file maksimal 2MB!', 'error');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    setImgPreview(e.target.result);
  };
  reader.readAsDataURL(file);
}

function saveProduk() {
  const id = document.getElementById('edit-id').value;
  const name = document.getElementById('p-name').value.trim();
  const cat = document.getElementById('p-cat').value;
  const price = parseFloat(document.getElementById('p-price').value);
  const stock = parseInt(document.getElementById('p-stock').value);

  // Prioritize: file base64 > url input > existing > default
  let img = currentImgData ||
    document.getElementById('p-img').value.trim() ||
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop';

  if (!name || !price || isNaN(stock)) { showToast('Lengkapi semua field!', 'error'); return; }

  if (id) {
    const idx = products.findIndex(p => p.id == id);
    products[idx] = { ...products[idx], name, cat, price, stock, img };
  } else {
    products.push({ id: Date.now(), name, cat, price, stock, img, active: true });
  }
  saveProducts();
  closeModal('modal-produk');
  renderProdukTable();
  showToast(id ? 'Produk diperbarui' : 'Produk ditambahkan', 'success');
}

function deleteProduk(id) {
  if (!confirm('Hapus produk ini?')) return;
  products = products.filter(p => p.id !== id);
  saveProducts();
  renderProdukTable();
  showToast('Produk dihapus', 'success');
}

// ===== TRANSAKSI =====
function renderTrxTable() {
  const dateFilter = document.getElementById('trx-date').value;
  let list = [...transactions].sort((a, b) => b.timestamp - a.timestamp);
  if (dateFilter) list = list.filter(t => t.date === dateFilter);

  const tbody = document.getElementById('trx-tbody');
  tbody.innerHTML = list.length
    ? list.map(t =>
        `<tr>
          <td style="font-family:monospace;font-size:.8rem">${t.id}</td>
          <td>${fmtTime(t.timestamp)}</td>
          <td>${t.items.length} item</td>
          <td style="color:var(--accent);font-weight:600">${rupiah(t.total)}</td>
          <td><span class="badge badge-${t.method === 'Tunai' ? 'green' : t.method === 'QRIS' ? 'blue' : 'amber'}">${t.method}</span></td>
          <td><button class="act-btn" onclick='showTrxDetail(${JSON.stringify(t.id)})'><i class="fa-solid fa-eye"></i> Detail</button></td>
        </tr>`
      ).join('')
    : '<tr><td colspan="6" style="text-align:center;color:var(--text3);padding:24px">Tidak ada transaksi</td></tr>';
}

function showTrxDetail(id) {
  const t = transactions.find(x => x.id === id);
  if (!t) return;
  const change = t.method === 'Tunai' ? t.cash - t.total : 0;
  document.getElementById('trx-detail-content').innerHTML = `
    <div class="struk">
      <div class="struk-header">
        <h3>🏪 VeridianPOS</h3>
        <p>${fmtTime(t.timestamp)}</p>
        <p>${t.id}</p>
      </div>
      <hr class="struk-divider">
      ${t.items.map(i =>
        `<div class="struk-row"><span>${i.name} x${i.qty}</span><span>${rupiah(i.price * i.qty)}</span></div>`
      ).join('')}
      <hr class="struk-divider">
      <div class="struk-row"><span>Subtotal</span><span>${rupiah(t.subtotal)}</span></div>
      ${t.disc > 0 ? `<div class="struk-row"><span>Diskon ${t.disc}%</span><span>-${rupiah(t.subtotal * t.disc / 100)}</span></div>` : ''}
      ${t.ppn ? `<div class="struk-row"><span>PPN 11%</span><span>+${rupiah(t.subtotal*(1-t.disc/100)*0.11)}</span></div>` : ''}
      <div class="struk-row bold accent-row"><span>TOTAL</span><span>${rupiah(t.total)}</span></div>
      <hr class="struk-divider">
      <div class="struk-row"><span>Metode</span><span>${t.method}</span></div>
      ${t.method === 'Tunai' ? `<div class="struk-row"><span>Bayar</span><span>${rupiah(t.cash)}</span></div><div class="struk-row"><span>Kembalian</span><span>${rupiah(change)}</span></div>` : ''}
    </div>
  `;
  openModal('modal-trx-detail');
}

// ===== LAPORAN =====
function renderLaporan() {
  const period = document.getElementById('lap-period').value;
  const now = new Date();
  let filtered = [...transactions];

  if (period === 'today') {
    filtered = filtered.filter(t => t.date === todayStr());
  } else if (period === 'week') {
    const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 6);
    filtered = filtered.filter(t => new Date(t.timestamp) >= weekAgo);
  } else {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    filtered = filtered.filter(t => new Date(t.timestamp) >= monthStart);
  }

  const rev = filtered.reduce((s, t) => s + t.total, 0);
  const items = filtered.reduce((s, t) => s + t.items.reduce((a, i) => a + i.qty, 0), 0);
  document.getElementById('lap-rev').textContent = rupiah(rev);
  document.getElementById('lap-trx').textContent = filtered.length;
  document.getElementById('lap-avg').textContent = rupiah(filtered.length ? rev / filtered.length : 0);
  document.getElementById('lap-items').textContent = items;

  let labels = [], dataArr = [];
  if (period === 'today') {
    labels = ['00-04','04-08','08-12','12-16','16-20','20-24'];
    dataArr = [0,0,0,0,0,0];
    filtered.forEach(t => {
      const h = new Date(t.timestamp).getHours();
      dataArr[Math.floor(h / 4)] += t.total;
    });
  } else if (period === 'week') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      labels.push(d.toLocaleDateString('id-ID', { weekday: 'short' }));
      dataArr.push(filtered.filter(t => t.date === ds).reduce((s, t) => s + t.total, 0));
    }
  } else {
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      const ds = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;
      labels.push(String(i));
      dataArr.push(filtered.filter(t => t.date === ds).reduce((s, t) => s + t.total, 0));
    }
  }

  if (lapChart) lapChart.destroy();
  const ctx2 = document.getElementById('lapChart').getContext('2d');
  lapChart = new Chart(ctx2, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data: dataArr,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointRadius: 3,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 10 } } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b', font: { size: 10 }, callback: v => 'Rp ' + (v / 1000).toFixed(0) + 'k' } }
      }
    }
  });

  const freq = {};
  filtered.forEach(t => t.items.forEach(i => { freq[i.name] = (freq[i.name] || 0) + i.qty; }));
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const tl = document.getElementById('terlaris-list');
  tl.innerHTML = sorted.length
    ? sorted.map(([name, qty], idx) => {
        const p = products.find(x => x.name === name);
        return `<div class="terlaris-item">
          <span class="terlaris-rank">${idx + 1}</span>
          <img src="${p ? getImg(p) : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop'}" 
            style="width:32px;height:32px;object-fit:cover;border-radius:6px;flex-shrink:0;"
            onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop'"/>
          <span class="terlaris-name">${name}</span>
          <span class="terlaris-qty">${qty} unit</span>
        </div>`;
      }).join('')
    : '<p style="color:var(--text3);font-size:.85rem;text-align:center;padding:16px 0">Belum ada data</p>';
}

// ===== INIT =====
document.getElementById('today-date') && renderDashboard();
renderDashboard();

// ===== PENGATURAN =====
const defaultSettings = {
  appName: 'VeridianPOS',
  cabang: 'Cabang Utama',
  address: 'Jl. Contoh No. 1, Jakarta',
  phone: '(021) 000-0000',
  footerMsg: 'Atas kunjungan dan kepercayaan Anda',
  username: 'Admin',
  kasirNo: 'Kasir #001',
  ppnDefault: false,
  autoPrint: false,
};

function loadSettings() {
  return Object.assign({}, defaultSettings, JSON.parse(localStorage.getItem('pos_settings') || '{}'));
}

function saveSettingsData(s) {
  localStorage.setItem('pos_settings', JSON.stringify(s));
}

function applySettingsToUI(s) {
  // Sidebar brand
  const brandEl = document.getElementById('sidebar-brand');
  const cabangEl = document.getElementById('sidebar-cabang');
  const usernameEl = document.getElementById('sidebar-username');
  const kasirNoEl = document.getElementById('sidebar-kasir-no');
  const avatarEl = document.getElementById('sidebar-avatar');
  const topbarAvatarEl = document.getElementById('topbar-avatar');

  if (brandEl) brandEl.textContent = s.appName;
  if (cabangEl) cabangEl.textContent = s.cabang;
  if (usernameEl) usernameEl.textContent = s.username;
  if (kasirNoEl) kasirNoEl.textContent = s.kasirNo;

  const initial = (s.username || 'A').charAt(0).toUpperCase();
  if (avatarEl) avatarEl.textContent = initial;
  if (topbarAvatarEl) topbarAvatarEl.textContent = initial;

  // Page title
  document.title = s.appName + ' – Kasir Modern';
}

function renderPengaturan() {
  const s = loadSettings();
  document.getElementById('set-app-name').value = s.appName;
  document.getElementById('set-cabang').value = s.cabang;
  document.getElementById('set-address').value = s.address;
  document.getElementById('set-phone').value = s.phone;
  document.getElementById('set-footer-msg').value = s.footerMsg;
  document.getElementById('set-username').value = s.username;
  document.getElementById('set-kasir-no').value = s.kasirNo;
  document.getElementById('set-ppn-default').checked = s.ppnDefault;
  document.getElementById('set-auto-print').checked = s.autoPrint;
}

function savePengaturan() {
  const s = {
    appName: document.getElementById('set-app-name').value.trim() || defaultSettings.appName,
    cabang: document.getElementById('set-cabang').value.trim() || defaultSettings.cabang,
    address: document.getElementById('set-address').value.trim() || defaultSettings.address,
    phone: document.getElementById('set-phone').value.trim() || defaultSettings.phone,
    footerMsg: document.getElementById('set-footer-msg').value.trim() || defaultSettings.footerMsg,
    username: document.getElementById('set-username').value.trim() || defaultSettings.username,
    kasirNo: document.getElementById('set-kasir-no').value.trim() || defaultSettings.kasirNo,
    ppnDefault: document.getElementById('set-ppn-default').checked,
    autoPrint: document.getElementById('set-auto-print').checked,
  };
  saveSettingsData(s);
  applySettingsToUI(s);
  showToast('Pengaturan berhasil disimpan!', 'success');
}

function resetTransaksi() {
  if (!confirm('Hapus semua data transaksi? Aksi ini tidak bisa dibatalkan.')) return;
  transactions = [];
  saveTransactions();
  showToast('Semua transaksi dihapus', 'success');
}

function resetAllData() {
  if (!confirm('Reset SEMUA data (produk, transaksi, pengaturan)? Aksi ini tidak bisa dibatalkan.')) return;
  localStorage.clear();
  showToast('Semua data telah direset. Halaman akan dimuat ulang...', 'success');
  setTimeout(() => location.reload(), 1500);
}

// ── Patch goToPage to handle pengaturan & apply settings on load ──
const _origGoToPageApp = goToPage;
goToPage = function(page) {
  _origGoToPageApp(page);
  const pengEl = document.getElementById('page-pengaturan');
  if (pengEl) pengEl.classList.toggle('active', page === 'pengaturan');
  if (page === 'pengaturan') renderPengaturan();
};

// Apply settings on first load
applySettingsToUI(loadSettings());