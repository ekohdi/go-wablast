const statusText = document.getElementById("status");
const loading = document.getElementById("loading");
const errorPanel = document.getElementById("error");
const dashboard = document.getElementById("dashboard");
const shell = document.querySelector(".shell");

dashboard.addEventListener("load", () => {
  shell.classList.add("dashboard-ready");
  loading.hidden = true;
  statusText.textContent = "Layanan lokal aktif";
});

async function boot() {
  try {
    if (!window.go?.main?.App) throw new Error("Bridge Wails tidak tersedia. Jalankan aplikasi desktop GO WABLAST.");
    const app = window.go.main.App;
    const url = await app.GetDashboardURL();
    if (url) {
      dashboard.src = url;
      dashboard.hidden = false;
      return;
    }
    const message = await app.GetStartupError();
    if (message) throw new Error(message);
    setTimeout(boot, 600);
  } catch (err) {
    loading.hidden = true;
    errorPanel.hidden = false;
    document.getElementById("error-message").textContent = err?.message || String(err);
    statusText.textContent = "Perlu perhatian";
  }
}
window.addEventListener("DOMContentLoaded", boot);
