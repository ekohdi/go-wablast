const pages = {
 overview:{title:"Ringkasan",crumb:"RINGKASAN"},
 accounts:{title:"Akun WhatsApp",crumb:"WHATSAPP",description:"Tambah perangkat WhatsApp, pindai QR, dan pantau status koneksi."},
 chats:{title:"Pesan & Chat",crumb:"WHATSAPP",description:"Modul percakapan belum diaktifkan."},
 contacts:{title:"Kontak",crumb:"WHATSAPP",description:"Modul kontak belum diaktifkan."},
 blast:{title:"Blast Pesan",crumb:"PEMASARAN",description:"Modul blast belum diaktifkan."},
 campaigns:{title:"Kampanye Terjadwal",crumb:"PEMASARAN",description:"Modul kampanye belum diaktifkan."},
 automation:{title:"Auto Reply & Chatbot",crumb:"PEMASARAN",description:"Modul otomatisasi belum diaktifkan."},
 reports:{title:"Laporan",crumb:"MANAJEMEN",description:"Modul laporan belum diaktifkan."},
 settings:{title:"Pengaturan",crumb:"MANAJEMEN",description:"Pengaturan aplikasi akan tersedia setelah modul inti selesai."},
 updates:{title:"Pembaruan Aplikasi",crumb:"MANAJEMEN",description:"Pembaruan otomatis dalam aplikasi belum diaktifkan."}
};
const title=document.getElementById("page-title"),crumb=document.getElementById("crumb"),content=document.getElementById("page-content"),nav=document.getElementById("navigation");
let backendURL="",refreshTimer=null;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path,options={}) {
 const response=await fetch(backendURL+path,{...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});
 let data={};try{data=await response.json()}catch{}
 if(!response.ok||data.code==="ERROR")throw new Error(data.message||("HTTP "+response.status));
 return data.results??data;
}
function stopRefresh(){if(refreshTimer){clearInterval(refreshTimer);refreshTimer=null}}
function openPage(key){
 stopRefresh();const page=pages[key]||pages.overview;title.textContent=page.title;crumb.textContent=page.crumb;
 document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.page===key));
 location.hash=key==="overview"?"":key;
 if(key==="overview"){content.innerHTML=overviewMarkup();return}
 if(key==="accounts"){renderAccounts();return}
 content.innerHTML='<div class="section-head"><div><h3>'+esc(page.title)+'</h3><p>'+esc(page.description)+'</p></div><span class="date-pill">BELUM AKTIF</span></div><article class="page-placeholder"><h2>Fitur belum tersedia</h2><p>Halaman ini belum dihubungkan ke API. Kami tidak menampilkan tombol palsu atau mengklaim fitur sudah berjalan.</p></article>';
}
function overviewMarkup(){return `
<div class="welcome"><div><div class="eyebrow green">WORKSPACE ANDA</div><h2>Selamat datang di GO WABLAST</h2><p>Kelola komunikasi WhatsApp dari satu aplikasi.</p></div><div class="welcome-mark">W</div></div>
<div class="section-head"><div><h3>Ikhtisar</h3><p>Ringkasan sistem lokal.</p></div><span class="date-pill">● Perangkat ini</span></div>
<div class="dashboard-grid"><article class="panel"><div class="panel-head"><div><h3>Mulai gunakan GO WABLAST</h3><p>Hubungkan WhatsApp untuk memulai.</p></div></div><div class="steps"><div class="step"><span>1</span><div><b>Hubungkan akun WhatsApp</b><small>Tambahkan perangkat dan pindai QR.</small></div><button data-go="accounts">Buka</button></div></div></article>
<article class="panel"><div class="panel-head"><div><h3>Status sistem</h3><p>Koneksi layanan lokal.</p></div><span class="live-pill"><i></i> LOKAL</span></div><div class="system-row"><span>Desktop</span><b><i class="ok-dot"></i> Berjalan</b></div><div class="system-row"><span>Mesin WhatsApp</span><b id="backend-status">Terhubung</b></div><div class="system-row"><span>Versi</span><b>0.1.0</b></div></article></div>`}
async function renderAccounts(){
 content.innerHTML=`<div class="section-head"><div><h3>Perangkat WhatsApp</h3><p>Tambah akun dan pindai QR dari WhatsApp di ponsel.</p></div><span class="date-pill">API GOWA</span></div>
 <div class="device-toolbar"><input id="device-id" maxlength="40" placeholder="Nama perangkat, contoh: utama"><button class="action-btn primary" id="add-device">＋ Tambah perangkat</button><button class="action-btn" id="refresh-devices">Muat ulang</button></div>
 <div id="device-message"></div><div id="device-list" class="device-list">Memuat daftar perangkat…</div><div id="qr-area"></div>`;
 document.getElementById("add-device").onclick=addDevice;document.getElementById("refresh-devices").onclick=loadDevices;
 await loadDevices();
}
function message(text,error=false){const el=document.getElementById("device-message");if(el)el.innerHTML='<div class="'+(error?"inline-error":"inline-success")+'">'+esc(text)+'</div>'}
async function loadDevices(){
 const box=document.getElementById("device-list");if(!box)return;
 try{
  const result=await api("/devices?page=1&limit=100");
  const rows=Array.isArray(result)?result:(result.data||result.items||[]);
  if(!rows.length){box.innerHTML='<article class="page-placeholder"><h2>Belum ada perangkat</h2><p>Masukkan nama perangkat di atas lalu tekan Tambah perangkat.</p></article>';return}
  box.innerHTML=rows.map(d=>`<article class="device-card"><div class="device-info"><b>${esc(d.display_name||d.id||d.device_id)}</b><small>ID: ${esc(d.id||d.device_id)} · ${esc(d.jid||"Belum login")}</small></div><span class="status-chip ${d.is_connected||d.state==="CONNECTED"?"connected":""}">${d.is_connected||d.state==="CONNECTED"?"Terhubung":esc(d.state||"Belum terhubung")}</span><div class="device-actions"><button class="action-btn primary" data-login="${esc(d.id||d.device_id)}">Tampilkan QR</button><button class="action-btn" data-status="${esc(d.id||d.device_id)}">Periksa status</button></div></article>`).join("");
  box.querySelectorAll("[data-login]").forEach(b=>b.onclick=()=>showQR(b.dataset.login));
  box.querySelectorAll("[data-status]").forEach(b=>b.onclick=()=>checkStatus(b.dataset.status));
 }catch(e){box.innerHTML='<div class="inline-error">Gagal memuat perangkat: '+esc(e.message)+'. Periksa koneksi API dan izin akses lokal.</div>'}
}
async function addDevice(){
 const input=document.getElementById("device-id"),id=(input.value||"").trim().toLowerCase().replace(/[^a-z0-9_-]/g,"-");
 if(!id){message("Isi nama perangkat terlebih dahulu.",true);return}
 const button=document.getElementById("add-device");button.disabled=true;
 try{await api("/devices",{method:"POST",body:JSON.stringify({device_id:id})});message("Perangkat "+id+" berhasil ditambahkan.");input.value="";await loadDevices();await showQR(id)}
 catch(e){message("Tidak bisa menambah perangkat: "+e.message,true)}
 finally{button.disabled=false}
}
async function showQR(id){
 const area=document.getElementById("qr-area");area.innerHTML='<div class="page-placeholder">Meminta kode QR…</div>';
 try{
  const result=await api("/devices/"+encodeURIComponent(id)+"/login");
  area.innerHTML='<div class="qr-wrap"><img alt="Kode QR WhatsApp" src="'+esc(result.qr_link)+'"><div><h3>Pindai kode QR</h3><p>Buka WhatsApp di ponsel → Perangkat tertaut → Tautkan perangkat, lalu pindai QR ini. Kode QR memiliki masa berlaku terbatas.</p><button class="action-btn" id="check-after-qr">Periksa status koneksi</button></div></div>';
  document.getElementById("check-after-qr").onclick=()=>checkStatus(id);
 }catch(e){area.innerHTML='<div class="inline-error">Gagal membuat QR: '+esc(e.message)+'</div>'}
}
async function checkStatus(id){
 try{const s=await api("/devices/"+encodeURIComponent(id)+"/status");message((s.is_connected?"Perangkat sudah terhubung.":s.is_logged_in?"Login aktif, menunggu koneksi.":"Belum terhubung.")+" Status: "+JSON.stringify(s));await loadDevices()}
 catch(e){message("Gagal memeriksa status: "+e.message,true)}
}
nav.addEventListener("click",e=>{const item=e.target.closest("[data-page]");if(item)openPage(item.dataset.page)});
content.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)openPage(b.dataset.go)});
async function boot(){
 const startup=document.getElementById("startup"),fatal=document.getElementById("fatal"),app=window.go?.main?.App;
 if(!app){document.getElementById("service-state").textContent="Bridge desktop belum tersedia";return}
 startup.hidden=false;document.getElementById("app").hidden=true;
 try{
  const deadline=Date.now()+95000;
  while(Date.now()<deadline){backendURL=await app.GetBackendURL();if(backendURL)break;const error=await app.GetStartupError();if(error)throw new Error(error);await new Promise(r=>setTimeout(r,500))}
  if(!backendURL)throw new Error("Layanan WhatsApp belum siap. Periksa backend.log.");
  startup.hidden=true;document.getElementById("app").hidden=false;
  document.getElementById("service-state").textContent="Layanan lokal aktif";document.getElementById("connection-label").textContent="Mesin lokal aktif";
  document.getElementById("backend-status").textContent="Terhubung";
  const initial=location.hash.slice(1);openPage(pages[initial]?initial:"overview");
 }catch(e){startup.hidden=true;fatal.hidden=false;document.getElementById("fatal-message").textContent=e.message||String(e)}
}
window.addEventListener("DOMContentLoaded",boot);
