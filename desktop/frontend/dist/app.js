const pages = {
  overview: {title:"Ringkasan", crumb:"RINGKASAN"},
  accounts: {title:"Akun WhatsApp", crumb:"WHATSAPP", description:"Kelola perangkat WhatsApp yang terhubung ke mesin GOWA.", features:["Tambah perangkat","Pindai kode QR","Status koneksi","Kelola beberapa akun"]},
  chats: {title:"Pesan & Chat", crumb:"WHATSAPP", description:"Ruang kerja percakapan untuk membaca dan mengelola pesan.", features:["Daftar percakapan","Kirim dan terima pesan","Lampiran media","Riwayat chat"]},
  contacts: {title:"Kontak", crumb:"WHATSAPP", description:"Kelola direktori kontak dan kelompok pelanggan.", features:["Impor CSV / Excel","Label dan kategori","Pencarian kontak","Ekspor daftar kontak"]},
  blast: {title:"Blast Pesan", crumb:"PEMASARAN", description:"Siapkan pengiriman pesan terarah ke daftar penerima yang Anda kelola.", features:["Pesan personalisasi","Impor penerima","Jeda dan batas pengiriman","Pratinjau sebelum kirim"]},
  campaigns: {title:"Kampanye Terjadwal", crumb:"PEMASARAN", description:"Rencanakan kampanye dan jadwal pengiriman pesan.", features:["Jadwal sekali kirim","Kampanye berulang","Template pesan","Riwayat kampanye"]},
  automation: {title:"Auto Reply & Chatbot", crumb:"PEMASARAN", description:"Atur balasan otomatis dan alur percakapan untuk pertanyaan umum.", features:["Aturan kata kunci","Pesan sambutan","Jam operasional","Integrasi AI"]},
  reports: {title:"Laporan", crumb:"MANAJEMEN", description:"Pantau aktivitas perangkat dan performa pengiriman.", features:["Statistik pesan","Aktivitas akun","Riwayat kampanye","Ekspor laporan"]},
  settings: {title:"Pengaturan", crumb:"MANAJEMEN", description:"Pengaturan aplikasi, penyimpanan, dan preferensi workspace.", features:["Preferensi aplikasi","Lokasi data","Backup dan restore","Pengaturan keamanan"]},
  updates: {title:"Pembaruan Aplikasi", crumb:"MANAJEMEN", description:"Pembaruan GO WABLAST Desktop akan dikelola terpisah dari pembaruan dashboard GOWA.", features:["Versi terpasang: 0.1.0","Kanal: Stable","Pemeriksaan pembaruan","Catatan rilis"]}
};

const title = document.getElementById("page-title");
const crumb = document.getElementById("crumb");
const content = document.getElementById("page-content");
const nav = document.getElementById("navigation");

function openPage(key) {
  const page = pages[key] || pages.overview;
  title.textContent = page.title;
  crumb.textContent = page.crumb;
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.page === key));
  if (key === "overview") {
    location.hash = "";
    content.innerHTML = overviewMarkup();
    return;
  }
  location.hash = key;
  content.innerHTML = `
    <div class="section-head"><div><h3>${page.title}</h3><p>Modul GO WABLAST</p></div><span class="date-pill">TAHAP PENGEMBANGAN</span></div>
    <article class="page-placeholder">
      <div class="eyebrow green">MODUL UI</div><h2>${page.title}</h2><p>${page.description}</p>
      <div class="feature-chips">${page.features.map(item => `<span>${item}</span>`).join("")}</div>
      <div class="notice" style="margin-top:22px"><span>✦</span><div><b>Antarmuka modul sedang disiapkan</b><p>Menu dan struktur navigasi sudah dibuat. Fungsinya akan dihubungkan ke endpoint API GOWA setelah kontrak API tiap fitur diverifikasi. Belum ada pesan yang dikirim dari halaman ini.</p></div></div>
    </article>`;
}

function overviewMarkup() {
  return `
    <div class="welcome"><div><div class="eyebrow green">WORKSPACE ANDA</div><h2>Selamat datang di GO WABLAST</h2><p>Kelola komunikasi WhatsApp dan aktivitas pemasaran dari satu tempat.</p></div><div class="welcome-mark">W</div></div>
    <div class="section-head"><div><h3>Ikhtisar</h3><p>Ringkasan aktivitas workspace Anda.</p></div><span class="date-pill">● Data lokal</span></div>
    <div class="stats">
      <article class="stat-card"><div class="stat-top"><span>Akun WhatsApp</span><b class="stat-icon">▣</b></div><strong>—</strong><small>Menunggu integrasi API</small></article>
      <article class="stat-card"><div class="stat-top"><span>Pesan terkirim</span><b class="stat-icon">➤</b></div><strong>—</strong><small>Menunggu integrasi API</small></article>
      <article class="stat-card"><div class="stat-top"><span>Kontak tersimpan</span><b class="stat-icon">♙</b></div><strong>—</strong><small>Menunggu integrasi API</small></article>
      <article class="stat-card"><div class="stat-top"><span>Kampanye aktif</span><b class="stat-icon">◷</b></div><strong>—</strong><small>Menunggu integrasi API</small></article>
    </div>
    <div class="dashboard-grid">
      <article class="panel"><div class="panel-head"><div><h3>Mulai gunakan GO WABLAST</h3><p>Langkah awal untuk menyiapkan workspace.</p></div><span class="tag">PANDUAN</span></div>
        <div class="steps"><div class="step"><span>1</span><div><b>Hubungkan akun WhatsApp</b><small>Tambahkan perangkat dan pindai kode QR.</small></div><button data-go="accounts">Buka</button></div><div class="step"><span>2</span><div><b>Kelola daftar kontak</b><small>Siapkan kontak untuk percakapan dan kampanye.</small></div><button data-go="contacts">Buka</button></div><div class="step"><span>3</span><div><b>Buat pesan pertama</b><small>Susun pesan dan atur penerimanya.</small></div><button data-go="blast">Buka</button></div></div>
      </article>
      <article class="panel backend-panel"><div class="panel-head"><div><h3>Status sistem</h3><p>Koneksi layanan pada perangkat ini.</p></div><span class="live-pill"><i></i> LOKAL</span></div>
        <div class="system-row"><span>Desktop</span><b><i class="ok-dot"></i> Berjalan</b></div><div class="system-row"><span>Mesin WhatsApp</span><b id="backend-status">Memeriksa…</b></div><div class="system-row"><span>Mode koneksi</span><b>127.0.0.1</b></div><div class="system-row"><span>Penyimpanan</span><b>Perangkat ini</b></div>
        <div class="note">Data dan sesi WhatsApp disimpan secara lokal di komputer Anda.</div>
      </article>
    </div>
    <div class="notice"><span>✦</span><div><b>Antarmuka GO WABLAST baru</b><p>Fondasi tampilan mandiri sudah aktif. Integrasi setiap menu dengan API GOWA akan dikerjakan bertahap tanpa mengubah mesin inti.</p></div></div>`;
}

nav.addEventListener("click", event => {
  const item = event.target.closest("[data-page]");
  if (item) openPage(item.dataset.page);
});
content.addEventListener("click", event => {
  const button = event.target.closest("[data-go]");
  if (button) openPage(button.dataset.go);
});

async function boot() {
  const startup = document.getElementById("startup");
  const fatal = document.getElementById("fatal");
  const app = window.go?.main?.App;
  if (!app) {
    document.getElementById("service-state").textContent = "Mode pratinjau UI";
    document.getElementById("connection-label").textContent = "Bridge desktop belum tersedia";
    document.getElementById("backend-status").textContent = "Belum terhubung";
    return;
  }
  startup.hidden = false;
  document.getElementById("app").hidden = true;
  try {
    const deadline = Date.now() + 95000;
    let backendURL = "";
    while (Date.now() < deadline) {
      backendURL = await app.GetBackendURL();
      if (backendURL) break;
      const error = await app.GetStartupError();
      if (error) throw new Error(error);
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    if (!backendURL) throw new Error("Layanan WhatsApp belum siap. Periksa backend.log di folder %APPDATA%\\GO WABLAST.");
    startup.hidden = true;
    document.getElementById("app").hidden = false;
    document.getElementById("service-state").textContent = "Layanan lokal aktif";
    document.getElementById("connection-label").textContent = "Mesin lokal aktif";
    document.getElementById("backend-status").innerHTML = '<i class="ok-dot"></i> Terhubung';
    document.getElementById("service-dot").style.background = "#42d59a";
    document.getElementById("connection-dot").style.background = "#42d59a";
    document.getElementById("connection-dot").style.boxShadow = "0 0 9px #42d59a70";
    const initial = location.hash.replace("#", "");
    if (pages[initial]) openPage(initial);
  } catch (error) {
    startup.hidden = true;
    fatal.hidden = false;
    document.getElementById("fatal-message").textContent = error?.message || String(error);
  }
}

window.addEventListener("DOMContentLoaded", boot);