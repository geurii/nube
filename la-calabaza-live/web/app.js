const $ = (id) => document.getElementById(id);
const dancer = $("dancer");
const queue = [];
let clips = {};
let lastEventId = 0;
let isPlaying = false;
let isArmed = false;
let soundOn = false;
let giftCount = 0;
let likeCount = 0;
let eventCount = 0;
let toastTimer = null;

function toast(message) {
  const node = $("toast");
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("show"), 2800);
}
function setStatus(message, state) {
  $("statusText").textContent = message;
  const badge = $("connectionBadge");
  badge.textContent = state === "connected" ? "CONECTADO" : state === "connecting" ? "CONECTANDO" : state === "error" ? "ERROR" : "SIN CONECTAR";
  badge.classList.toggle("online", state === "connected");
  $("connectBtn").disabled = state === "connecting" || state === "connected" || state === "stopping";
  $("disconnectBtn").disabled = state !== "connected" && state !== "connecting";
}
async function api(url, options) {
  const response = await fetch(url, options || {});
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Error de comunicación");
  return data;
}
async function loadClips() {
  try {
    clips = await api("/api/clips");
    [1,2,3].forEach((n) => {
      const item = clips[String(n)];
      $("clip" + n).textContent = item.available ? "Listo: " + item.name : "Todavía no cargada";
    });
  } catch (err) { toast("No pude leer los vídeos guardados."); }
}
async function uploadClip(slot, file) {
  if (!file) return;
  const form = new FormData();
  form.append("video", file);
  toast("Guardando vídeo de coreografía " + slot + "…");
  try {
    const result = await api("/api/upload/" + slot, {method:"POST", body:form});
    await loadClips();
    toast(result.message);
  } catch (err) { toast(err.message); }
}
[1,2,3].forEach((n) => {
  $("file" + n).addEventListener("change", (event) => uploadClip(n, event.target.files[0]));
});

function aliases(slot) {
  const raw = $("map" + slot).value || "";
  return raw.split(",").map((x) => normalize(x)).filter(Boolean);
}
function normalize(value) {
  return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}
function mapGift(name) {
  const gift = normalize(name);
  for (const slot of [1,2,3]) {
    if (aliases(slot).some((alias) => gift === alias || gift.includes(alias))) return slot;
  }
  return null;
}
function showFeed(text, detail) {
  const feed = $("feed");
  const empty = feed.querySelector(".feed-empty");
  if (empty) empty.remove();
  const item = document.createElement("div");
  item.className = "feed-item";
  item.textContent = text;
  const sub = document.createElement("small");
  sub.textContent = detail || new Date().toLocaleTimeString();
  item.appendChild(sub);
  feed.prepend(item);
  while (feed.children.length > 30) feed.removeChild(feed.lastChild);
}
function flash() {
  const el = $("flash");
  el.classList.remove("hit");
  void el.offsetWidth;
  el.classList.add("hit");
}
function enqueueDance(slot, user, giftName) {
  if (!clips[String(slot)] || !clips[String(slot)].available) {
    toast("Falta cargar el vídeo de la coreografía " + slot + ".");
    $("dancerName").textContent = "FALTA EL VÍDEO " + slot;
    $("dancerCaption").textContent = "Carga el clip en el panel de la derecha";
    return;
  }
  queue.push({slot, user: user || "Invitado", giftName: giftName || "Regalo"});
  if (queue.length > 8) queue.splice(8);
  playNext();
}
function playNext() {
  if (isPlaying || queue.length === 0) return;
  const next = queue.shift();
  const item = clips[String(next.slot)];
  if (!item || !item.available) { playNext(); return; }
  isPlaying = true;
  $("idle").style.display = "none";
  dancer.style.display = "block";
  $("dancerName").textContent = "COREOGRAFÍA " + next.slot + " · " + next.giftName.toUpperCase();
  $("dancerCaption").textContent = next.user + " activó el baile";
  flash();
  dancer.loop = false;
  dancer.muted = !soundOn;
  dancer.src = item.url + "?t=" + Date.now();
  const p = dancer.play();
  if (p && typeof p.catch === "function") {
    p.catch(() => {
      isPlaying = false;
      toast("Pulsa Activar sonido/escenario antes del LIVE.");
      $("idle").style.display = "flex";
      dancer.style.display = "none";
    });
  }
}
dancer.addEventListener("ended", () => {
  isPlaying = false;
  if (queue.length) playNext();
  else {
    dancer.style.display = "none";
    $("idle").style.display = "flex";
    $("dancerName").textContent = "EL ESCENARIO ESTÁ LISTO";
    $("dancerCaption").textContent = "Cada regalo activa una coreografía";
  }
});
dancer.addEventListener("error", () => {
  isPlaying = false;
  toast("No se pudo reproducir ese vídeo. Prueba MP4 vertical.");
});

function processEvent(event) {
  eventCount += 1;
  $("eventsCount").textContent = String(eventCount);
  if (event.type === "gift") {
    giftCount += Number(event.quantity || 1);
    $("giftsCount").textContent = String(giftCount);
    const name = event.gift_name || "Regalo";
    showFeed("🎁 " + (event.user || "Alguien") + " envió " + name + " x" + (event.quantity || 1));
    const slot = mapGift(name);
    if (slot) enqueueDance(slot, event.user, name);
    else toast("Nuevo regalo: " + name + " (todavía sin coreografía asignada)");
  } else if (event.type === "like") {
    likeCount += Number(event.count || 1);
    $("likesCount").textContent = String(likeCount);
    showFeed("❤️ " + (event.user || "Alguien") + " dio likes +" + (event.count || 1));
  } else if (event.type === "comment") {
    showFeed("💬 " + (event.user || "Alguien") + ": " + (event.comment || ""));
    $("dancerCaption").textContent = (event.user || "Alguien") + ": " + (event.comment || "");
  } else if (event.type === "system") {
    showFeed("ℹ️ " + (event.message || "Evento del sistema"));
  } else if (event.type === "error") {
    showFeed("⚠️ " + (event.message || "Error de conexión"));
  }
}
async function poll() {
  try {
    const status = await api("/api/status");
    setStatus(status.message + (status.error ? " · " + status.error : ""), status.state);
    const data = await api("/api/events?since=" + lastEventId);
    for (const event of data.events) {
      processEvent(event);
      lastEventId = Math.max(lastEventId, Number(event.id || 0));
    }
  } catch (err) {
    setStatus("El panel local no responde. Cierra y vuelve a abrir INICIAR.bat.", "error");
  }
}
$("connectBtn").addEventListener("click", async () => {
  const username = $("username").value.trim();
  if (!username) { toast("Escribe tu @usuario de TikTok."); return; }
  try {
    const result = await api("/api/connect", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username})});
    toast(result.message);
    await poll();
  } catch (err) { toast(err.message); }
});
$("disconnectBtn").addEventListener("click", async () => {
  try { const r = await api("/api/disconnect", {method:"POST"}); toast(r.message); await poll(); }
  catch (err) { toast(err.message); }
});
$("saveMapBtn").addEventListener("click", () => {
  [1,2,3].forEach((n) => localStorage.setItem("calabaza_map_" + n, $("map" + n).value));
  toast("Mapa de regalos guardado en esta laptop.");
});
[1,2,3].forEach((n) => {
  const saved = localStorage.getItem("calabaza_map_" + n);
  if (saved) $("map" + n).value = saved;
  document.querySelector('[data-demo="' + n + '"]').addEventListener("click", () => {
    eventCount += 1;
    $("eventsCount").textContent = String(eventCount);
    giftCount += 1;
    $("giftsCount").textContent = String(giftCount);
    showFeed("🧪 Prueba local: regalo de ejemplo para coreografía " + n, "SIMULACIÓN · NO ES UN REGALO REAL");
    enqueueDance(n, "Prueba local", ["", "Rosa", "Dona", "Galaxia"][n]);
  });
});
$("stopBtn").addEventListener("click", () => {
  queue.length = 0;
  dancer.pause();
  dancer.removeAttribute("src");
  dancer.load();
  isPlaying = false;
  dancer.style.display = "none";
  $("idle").style.display = "flex";
  $("dancerName").textContent = "ESCENARIO DETENIDO";
  $("dancerCaption").textContent = "Pulsa una prueba o espera otro regalo";
});
$("fullscreenBtn").addEventListener("click", async () => {
  document.body.classList.add("live-mode");
  try {
    if ($("stage").requestFullscreen) await $("stage").requestFullscreen();
  } catch (err) { toast("Modo pantalla activado. Pulsa F11 si no ocupa toda la pantalla."); }
});
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) document.body.classList.remove("live-mode");
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") document.body.classList.remove("live-mode");
});
$("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;
  dancer.muted = !soundOn;
  $("soundBtn").textContent = soundOn ? "🔊 Silenciar" : "🔇 Activar sonido";
  if (soundOn) {
    if (dancer.src) dancer.play().catch(() => {});
    toast("Sonido activado. Comprueba el volumen del portátil.");
  } else toast("Sonido silenciado.");
});
loadClips();
poll();
setInterval(poll, 800);
