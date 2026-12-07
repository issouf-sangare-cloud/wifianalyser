(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const KEY = "wifiAnalyzerPro.devices.v1";
  const PROFILE = "wifiAnalyzerPro.profile.v1";
  let devices = load(KEY, []);
  let deferredInstall = null;
  const dialog = $("deviceDialog");

  function load(key, fallback) {
    try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; }
    catch (_) { return fallback; }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(devices)); render(); }
  function toast(message) {
    const el = $("toast"); el.textContent = message; el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2300);
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function render() {
    $("deviceCount").textContent = devices.length;
    $("knownCount").textContent = devices.filter(d => d.known).length;
    $("unknownCount").textContent = devices.filter(d => !d.known).length;
    const q = $("search").value.trim().toLowerCase(), filter = $("filter").value;
    const filtered = devices.filter(d => {
      const matches = [d.name,d.ip,d.mac,d.maker,d.type].join(" ").toLowerCase().includes(q);
      return matches && (filter === "all" || (filter === "known" ? d.known : !d.known));
    });
    $("empty").hidden = devices.length !== 0;
    $("deviceList").innerHTML = filtered.map(d => `
      <article class="device-card">
        <div class="device-top"><div><div class="device-name">${escapeHtml(d.name)}</div><div class="device-type">${escapeHtml(d.type)}${d.maker ? " · "+escapeHtml(d.maker):""}</div></div><span class="state ${d.known?"known":"unknown"}">${d.known?"Connu":"À vérifier"}</span></div>
        <div class="device-meta"><div>Adresse IP<b>${escapeHtml(d.ip || "Non renseignée")}</b></div><div>Adresse MAC<b>${escapeHtml(d.mac || "Non renseignée")}</b></div></div>
        ${d.notes ? `<p class="hint">${escapeHtml(d.notes)}</p>`:""}
        <div class="card-actions"><button class="small-btn" data-edit="${d.id}">Modifier</button><button class="small-btn" data-toggle="${d.id}">${d.known?"Marquer à vérifier":"Marquer connu"}</button><button class="small-btn danger" data-delete="${d.id}">Supprimer</button></div>
      </article>`).join("");
    $("deviceList").querySelectorAll("[data-edit]").forEach(b => b.onclick = () => openEdit(b.dataset.edit));
    $("deviceList").querySelectorAll("[data-toggle]").forEach(b => b.onclick = () => {
      const d=devices.find(x=>x.id===b.dataset.toggle); if(d){d.known=!d.known;save();}
    });
    $("deviceList").querySelectorAll("[data-delete]").forEach(b => b.onclick = () => {
      if(confirm("Supprimer cet appareil de l'inventaire ?")){devices=devices.filter(x=>x.id!==b.dataset.delete);save();toast("Appareil supprimé");}
    });
  }
  function openAdd() {
    $("deviceForm").reset(); $("editId").value=""; $("dialogTitle").textContent="Ajouter un appareil";
    dialog.showModal();
  }
  function openEdit(id) {
    const d=devices.find(x=>x.id===id); if(!d)return;
    $("editId").value=d.id; $("dialogTitle").textContent="Modifier l'appareil";
    $("deviceName").value=d.name; $("deviceIp").value=d.ip||""; $("deviceMac").value=d.mac||"";
    $("deviceType").value=d.type; $("deviceMaker").value=d.maker||""; $("deviceKnown").checked=!!d.known;
    $("deviceNotes").value=d.notes||""; dialog.showModal();
  }
  $("deviceForm").addEventListener("submit", e => {
    e.preventDefault();
    const name=$("deviceName").value.trim(); if(!name)return;
    const id=$("editId").value || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    const old=devices.find(d=>d.id===id);
    const d={id,name,ip:$("deviceIp").value.trim(),mac:$("deviceMac").value.trim(),type:$("deviceType").value,maker:$("deviceMaker").value.trim(),known:$("deviceKnown").checked,notes:$("deviceNotes").value.trim(),createdAt:old?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
    if(old) devices=devices.map(x=>x.id===id?d:x); else devices.unshift(d);
    localStorage.setItem(KEY,JSON.stringify(devices)); dialog.close(); render(); toast(old?"Appareil modifié":"Appareil ajouté");
  });
  $("addDevice").onclick=$("emptyAdd").onclick=openAdd;
  $("cancelDialog").onclick=()=>dialog.close();
  $("search").addEventListener("input",render); $("filter").addEventListener("change",render);

  function applyProfile() {
    const p=load(PROFILE,{});
    if(p.ssid)$("ssid").value=p.ssid;
    if(p.gateway)$("gateway").value=p.gateway;
    if(p.router)$("router").value=p.router;
  }
  $("saveNetwork").onclick=()=>{
    const gateway=$("gateway").value.trim();
    if(!/^(\d{1,3}\.){3}\d{1,3}$/.test(gateway)){toast("Adresse de box invalide");return;}
    localStorage.setItem(PROFILE,JSON.stringify({ssid:$("ssid").value.trim(),gateway,router:$("router").value.trim()}));
    toast("Profil réseau enregistré");
  };
  $("routerBtn").onclick=()=>{
    const gateway=$("gateway").value.trim();
    if(!/^(\d{1,3}\.){3}\d{1,3}$/.test(gateway)){toast("Adresse de box invalide");return;}
    window.open("http://"+gateway,"_blank","noopener");
  };

  function updateConnection() {
    const online=navigator.onLine;
    $("onlineState").textContent=online?"En ligne":"Hors ligne";
    $("onlineState").previousElementSibling.style.background=online?"var(--green)":"var(--red)";
    $("internetValue").textContent=online?"Réseau déclaré disponible":"Hors ligne";
    const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
    $("connectionType").textContent=c?.type||c?.effectiveType||"Non communiqué";
    $("downlink").textContent=c?.downlink?c.downlink+" Mb/s":"Non communiqué";
    $("saveData").textContent=typeof c?.saveData==="boolean"?(c.saveData?"Activée":"Désactivée"):"Non communiqué";
  }
  window.addEventListener("online",updateConnection); window.addEventListener("offline",updateConnection);
  if(navigator.connection) navigator.connection.addEventListener?.("change",updateConnection);

  $("installBtn").addEventListener("click",async()=>{
    if(!deferredInstall)return;
    deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall=null; $("installBtn").hidden=true;
  });
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false;});
  if("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
  }
  applyProfile(); updateConnection(); render();
})();
