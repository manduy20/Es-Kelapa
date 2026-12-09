
const state = {
  menu: [],
  transaksi: [],
  keranjang: {},
  metode: "Tunai",
  transaksiAktif: null,
  loading: false
};

const rupiah = angka => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
}).format(Number(angka) || 0);

const el = id => document.getElementById(id);

const waktuSekarang = () => new Date().toLocaleTimeString("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false
});

function tanggalLokal() {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function tanggalTransaksi(t) {
  if (!t.tanggal) return "";
  const d = new Date(`${String(t.tanggal).slice(0, 10)}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? String(t.tanggal)
    : d.toLocaleDateString("id-ID");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

function detailItems(transaksi) {
  try {
    const parsed = typeof transaksi.detail === "string"
      ? JSON.parse(transaksi.detail)
      : transaksi.detail;

    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.items)) return parsed.items;
  } catch (_) {}

  return [];
}

function ambilCatatan(transaksi) {
  try {
    const detail = typeof transaksi.detail === "string"
      ? JSON.parse(transaksi.detail)
      : transaksi.detail;

    return detail?.catatan || "";
  } catch (_) {
    return "";
  }
}

function tampilToast(pesan, error = false) {
  const toast = el("toast");
  toast.textContent = pesan;
  toast.classList.toggle("error", error);
  toast.classList.add("show");

  window.clearTimeout(tampilToast.timer);

  tampilToast.timer = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Permintaan gagal (${response.status})`);
  }

  return data;
}

async function muatUlangData() {
  try {
    const data = await api("/api/state");

    state.menu = data.menu || [];
    state.transaksi = data.transaksi || [];

    renderSemua();
    tampilToast("Data berhasil dimuat dari database");
  } catch (err) {
    console.error(err);

    el("menu-list").innerHTML = `
      <div class="error-state">
        Gagal mengambil data dari server:
        ${escapeHtml(err.message)}.
        Pastikan server dan MySQL aktif.
      </div>`;

    tampilToast("Gagal memuat data: " + err.message, true);
  }
}

function renderSemua() {
  renderMenu();
  renderKeranjang();
  renderRiwayat();
  renderRekap();

  el("current-date").textContent = tanggalLokal();
}

function renderMenu() {
  if (!state.menu.length) {
    el("menu-list").innerHTML =
      '<div class="empty-state">Menu belum tersedia di database.</div>';
    return;
  }

  el("menu-list").innerHTML = state.menu.map(item => {
    const qty = state.keranjang[item.id] || 0;

    return `
      <div class="menu-item ${qty ? "selected" : ""}">
        <div class="menu-info">
          <h3>${escapeHtml(item.nama)}</h3>
          <span>${rupiah(item.harga)}</span>
        </div>

        <div class="qty">
          <button type="button"
            aria-label="Kurangi ${escapeHtml(item.nama)}"
            onclick="ubahQty(${Number(item.id)},-1)">−</button>

          <span>${qty}</span>

          <button type="button"
            class="plus"
            aria-label="Tambah ${escapeHtml(item.nama)}"
            onclick="ubahQty(${Number(item.id)},1)">+</button>
        </div>
      </div>`;
  }).join("");
}

function ubahQty(id, perubahan) {
  const baru = Math.max(
    0,
    (state.keranjang[id] || 0) + perubahan
  );

  if (baru) {
    state.keranjang[id] = baru;
  } else {
    delete state.keranjang[id];
  }

  renderMenu();
  renderKeranjang();
}

function itemKeranjang() {
  return state.menu
    .filter(m => state.keranjang[m.id] > 0)
    .map(m => ({
      id: Number(m.id),
      nama: m.nama,
      harga: Number(m.harga),
      jumlah: Number(state.keranjang[m.id]),
      subtotal: Number(m.harga) * Number(state.keranjang[m.id])
    }));
}

function totalPorsi() {
  return itemKeranjang().reduce(
    (sum, item) => sum + item.jumlah, 0
  );
}

function totalHarga() {
  return itemKeranjang().reduce(
    (sum, item) => sum + item.subtotal, 0
  );
}

function renderKeranjang() {
  const items = itemKeranjang();

  el("cart-items").innerHTML = items.length
    ? items.map(item => `
        <div class="cart-row">
          <span>${escapeHtml(item.nama)} × ${item.jumlah}</span>
          <strong>${rupiah(item.subtotal)}</strong>
        </div>
      `).join("")
    : '<div class="empty">Belum ada pesanan. Pilih menu terlebih dahulu.</div>';

  el("total-porsi").textContent = totalPorsi();
  el("total-harga").textContent = rupiah(totalHarga());

  hitungKembalian();
}

function selectPayment(metode) {
  state.metode = metode;

  el("pay-tunai").classList.toggle("active", metode === "Tunai");
  el("pay-qris").classList.toggle("active", metode === "QRIS");

  el("tunai-box").classList.toggle("hidden", metode !== "Tunai");
  el("qris-box").classList.toggle("hidden", metode !== "QRIS");

  hitungKembalian();
}

function setCash(nominal) {
  el("uang-diterima").value = nominal;
  hitungKembalian();
}

function setExactCash() {
  el("uang-diterima").value = totalHarga();
  hitungKembalian();
}

function hitungKembalian() {
  const total = totalHarga();
  const bayar = Number(el("uang-diterima")?.value || 0);

  el("uang-kembalian").textContent =
    rupiah(Math.max(0, bayar - total));
}

async function prosesTransaksi() {
  if (state.loading) return;

  const items = itemKeranjang();

  if (!items.length) {
    return tampilToast("Pilih menu terlebih dahulu", true);
  }

  const total = totalHarga();

  const bayar = state.metode === "Tunai"
    ? Number(el("uang-diterima").value || 0)
    : total;

  if (state.metode === "Tunai" && bayar < total) {
    return tampilToast("Uang diterima belum mencukupi", true);
  }

  const btn = el("btn-proses");

  state.loading = true;
  btn.disabled = true;
  btn.textContent = "Menyimpan...";

  const catatan = el("catatan-pesanan").value.trim();

  const payload = {
    waktu: waktuSekarang(),
    detail: JSON.stringify({
      items: items,
      catatan: catatan
    }),
    totalPorsi: totalPorsi(),
    totalHarga: total,
    metode: state.metode,
    uangBayar: bayar,
    kembalian: Math.max(0, bayar - total)
  };

  try {
    const hasil = await api("/api/transaksi", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    state.transaksiAktif = {
      kode: hasil.kode,
      ...payload,
      tanggal: hasil.tanggal ||
        new Date().toISOString().slice(0, 10)
    };

    state.keranjang = {};

    el("catatan-pesanan").value = "";
    el("uang-diterima").value = "";

    await muatDataTanpaToast();

    tampilkanStruk(state.transaksiAktif);

    tampilToast("Transaksi berhasil disimpan ke database");

  } catch (err) {
    console.error(err);

    tampilToast(
      "Transaksi gagal disimpan: " + err.message,
      true
    );

  } finally {
    state.loading = false;
    btn.disabled = false;
    btn.textContent = "Simpan & Cetak Struk";

    renderMenu();
    renderKeranjang();
  }
}

async function muatDataTanpaToast() {
  const data = await api("/api/state");

  state.menu = data.menu || [];
  state.transaksi = data.transaksi || [];

  renderSemua();
}

function tampilkanStruk(t) {
  const items = detailItems(t);
  const catatan = ambilCatatan(t);

  const metaTanggal = t.tanggal
    ? tanggalTransaksi(t)
    : tanggalLokal();

  el("struk-meta").innerHTML = `
    <div>No. Transaksi: ${escapeHtml(t.kode || "-")}</div>
    <div>Tanggal: ${escapeHtml(metaTanggal)}</div>
    <div>Waktu: ${escapeHtml(t.waktu || "-")}</div>
    <div>Pembayaran: ${escapeHtml(t.metode || "-")}</div>
  `;

  el("struk-items").innerHTML = items.length
    ? items.map(i => `
        <div class="struk-row">
          <span>${escapeHtml(i.nama)} × ${Number(i.jumlah)}</span>
          <span>${rupiah(i.subtotal ?? (i.harga * i.jumlah))}</span>
        </div>
      `).join("")
    : `<div>${escapeHtml(t.detail || "Detail pesanan")}</div>`;

  if (catatan) {
    el("struk-items").innerHTML += `
      <div class="struk-row">
        <strong>Catatan:</strong>
        <span>${escapeHtml(catatan)}</span>
      </div>
    `;
  }

  el("struk-summary").innerHTML = `
    <div class="struk-row">
      <span>Total</span>
      <strong>${rupiah(t.totalHarga)}</strong>
    </div>

    <div class="struk-row">
      <span>Bayar</span>
      <span>${rupiah(t.uangBayar)}</span>
    </div>

    <div class="struk-row">
      <span>Kembalian</span>
      <span>${rupiah(t.kembalian)}</span>
    </div>
  `;

  el("struk-modal").classList.remove("hidden");
}

function cetakStruk() {
  if (!state.transaksiAktif) {
    return tampilToast("Tidak ada struk untuk dicetak", true);
  }

  window.print();
}

function simpanKeRiwayat() {
  el("struk-modal").classList.add("hidden");

  switchTab("riwayat");

  tampilToast("Transaksi tersimpan di riwayat transaksi");
}

function tutupStruk() {
  el("struk-modal").classList.add("hidden");
}

function switchTab(tab) {
  document.querySelectorAll(".panel").forEach(panel => {
    panel.classList.remove("active");
  });

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });

  const panel = el(`tab-${tab}`);

  if (panel) {
    panel.classList.add("active");
  }

  if (tab === "riwayat" || tab === "rekap") {
    muatDataTanpaToast().catch(err => {
      tampilToast(
        "Gagal memperbarui data: " + err.message,
        true
      );
    });
  }
}

function renderRiwayat() {
  const data = [...state.transaksi];

  el("riwayat-count").textContent =
    `${data.length} Transaksi`;

  el("riwayat-list").innerHTML = data.length
    ? data.map(t => `
        <div class="log-item">
          <div>
            <strong>Transaksi #${escapeHtml(t.kode)}</strong><br>

            <small>
              ${escapeHtml(tanggalTransaksi(t))}
              • ${escapeHtml(t.waktu)}
              • ${escapeHtml(t.metode)}
            </small><br>

            <span>${escapeHtml(ringkasanDetail(t))}</span>
          </div>

          <div class="trx-actions">
            <strong>${rupiah(t.totalHarga)}</strong>

            <button type="button"
              class="btn-mini"
              onclick="lihatStruk('${escapeHtml(t.kode)}')">
              Lihat Struk
            </button>
          </div>
        </div>
      `).join("")
    : '<div class="empty-state">Belum ada transaksi tersimpan.</div>';
}

function ringkasanDetail(t) {
  const items = detailItems(t);
  const catatan = ambilCatatan(t);

  const ringkasan = items.length
    ? items.map(i => `${i.nama} (${i.jumlah})`).join(", ")
    : "Detail transaksi tersedia";

  return catatan
    ? `${ringkasan} • Catatan: ${catatan}`
    : ringkasan;
}

function lihatStruk(kode) {
  const t = state.transaksi.find(
    x => String(x.kode) === String(kode)
  );

  if (!t) {
    return tampilToast("Data transaksi tidak ditemukan", true);
  }

  state.transaksiAktif = t;
  tampilkanStruk(t);
}

function transaksiHariIni() {
  const today = new Date();

  const ymd = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(
    today.getDate()
  ).padStart(2, "0")}`;

  return state.transaksi.filter(
    t => String(t.tanggal).slice(0, 10) === ymd
  );
}

function renderRekap() {
  const data = transaksiHariIni();

  const tunai = data
    .filter(t => t.metode === "Tunai")
    .reduce((s, t) => s + Number(t.totalHarga), 0);

  const qris = data
    .filter(t => t.metode === "QRIS")
    .reduce((s, t) => s + Number(t.totalHarga), 0);

  const omzet = tunai + qris;

  el("rekap-jumlah-order").textContent = data.length;
  el("rekap-total-omzet").textContent = rupiah(omzet);
  el("rekap-tunai").textContent = rupiah(tunai);
  el("rekap-qris").textContent = rupiah(qris);

  el("transaksi-list").innerHTML = data.length
    ? data.map(t => `
        <div class="log-item">
          <div>
            <strong>#${escapeHtml(t.kode)}</strong><br>

            <small>
              ${escapeHtml(t.waktu)}
              • ${escapeHtml(t.metode)}
            </small><br>

            ${escapeHtml(ringkasanDetail(t))}
          </div>

          <strong>${rupiah(t.totalHarga)}</strong>
        </div>
      `).join("")
    : '<div class="empty-state">Belum ada transaksi hari ini.</div>';
}

function unduhExcel() {
  const data = transaksiHariIni();

  const rows = data.map(t => `
    <tr>
      <td>${escapeHtml(t.kode)}</td>
      <td>${escapeHtml(tanggalTransaksi(t))}</td>
      <td>${escapeHtml(t.waktu)}</td>
      <td>${escapeHtml(ringkasanDetail(t))}</td>
      <td>${escapeHtml(t.metode)}</td>
      <td>${Number(t.totalHarga)}</td>
    </tr>
  `).join("");

  const table = `
    <table border="1">
      <tr>
        <th>Kode</th>
        <th>Tanggal</th>
        <th>Waktu</th>
        <th>Pesanan</th>
        <th>Metode</th>
        <th>Total</th>
      </tr>
      ${rows}
    </table>
  `;

  const blob = new Blob(
    ["\ufeff", table],
    { type: "application/vnd.ms-excel;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = `rekap-kasir-${new Date().toISOString().slice(0, 10)}.xls`;
  a.click();

  URL.revokeObjectURL(url);
}

document.addEventListener("DOMContentLoaded", () => {
  el("current-date").textContent = tanggalLokal();
  muatUlangData();
});
