// NovaHost frontend + Supabase Auth / user-owned server records.
const SUPABASE_URL = "https://pmhvieljthccnxgniqpy.supabase.co";
const SUPABASE_KEY = "sb_publishable_Zq6O-6DhBpiUl6xDBCbxag_NvuUGLPS";
const supabase = window.supabase?.createClient ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const authOverlay = document.querySelector("#auth-overlay");
const authForm = document.querySelector("#auth-form");
const authMessage = document.querySelector("#auth-message");
const authSubmit = document.querySelector("#auth-submit");
const loginTab = document.querySelector("#mode-login");
const signupTab = document.querySelector("#mode-signup");
const authTitle = document.querySelector("#auth-title");
const authOpen = document.querySelector("#auth-open");
const authSignout = document.querySelector("#auth-signout");
const profileEmail = document.querySelector("#profile-email");
const createServer = document.querySelector("#create-server");
const hint = document.querySelector("#quick-hint");
const createOverlay = document.querySelector("#server-create-overlay");
const createForm = document.querySelector("#server-create-form");
const createMessage = document.querySelector("#server-create-message");
const createSubmit = document.querySelector("#server-create-submit");
const connectionMessage = "Bağlantı servisi yüklenemedi. Sayfayı yenile veya CDN bağlantını kontrol et.";
function openCreateModal() { createMessage.textContent = ""; createOverlay.hidden = false; }
function closeCreateModal() { createOverlay.hidden = true; }
document.querySelector("#server-create-close")?.addEventListener("click", closeCreateModal);
createOverlay?.addEventListener("click", e => { if (e.target === createOverlay) closeCreateModal(); });
let authMode = "login";
let currentUser = null;

function showAuth(mode = "login") {
  setAuthMode(mode);
  authMessage.textContent = "";
  authOverlay.hidden = false;
}
function hideAuth() { authOverlay.hidden = true; }
function setAuthMode(mode) {
  authMode = mode;
  loginTab.classList.toggle("selected", mode === "login");
  signupTab.classList.toggle("selected", mode === "signup");
  authTitle.textContent = mode === "login" ? "Paneline giriş yap" : "Ücretsiz hesap oluştur";
  authSubmit.textContent = mode === "login" ? "Giriş yap" : "Hesap oluştur";
  document.querySelector("#auth-password").autocomplete = mode === "login" ? "current-password" : "new-password";
}
authOpen?.addEventListener("click", () => showAuth(currentUser ? "login" : "login"));
authSignout?.addEventListener("click", async () => {
  if (!supabase) { showAuth("login"); return; }\n  const { error } = await supabase.auth.signOut();
  if (error) alert("Çıkış yapılamadı: " + error.message);
});
document.querySelector("#auth-close")?.addEventListener("click", hideAuth);
authOverlay?.addEventListener("click", event => { if (event.target === authOverlay) hideAuth(); });
loginTab?.addEventListener("click", () => setAuthMode("login"));
signupTab?.addEventListener("click", () => setAuthMode("signup"));

authForm?.addEventListener("submit", async event => {
  event.preventDefault();
  const email = document.querySelector("#auth-email").value.trim();
  const password = document.querySelector("#auth-password").value;
  authSubmit.disabled = true;
  authMessage.textContent = authMode === "login" ? "Giriş yapılıyor…" : "Hesap oluşturuluyor…";
  try {
    if (authMode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      if (data.session) {
        authMessage.textContent = "Hesabın oluşturuldu!";
      } else {
        authMessage.textContent = "Kayıt oluşturuldu. E-postana doğrulama bağlantısı geldiyse onaylayıp giriş yap.";
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      authMessage.textContent = "Giriş başarılı.";
      hideAuth();
    }
  } catch (error) {
    authMessage.textContent = error.message || "İşlem başarısız oldu.";
  } finally {
    authSubmit.disabled = false;
  }
});

async function loadUserServers() {
  const holder = document.querySelector("#user-server-list");
  if (!currentUser) {
    if (holder) holder.innerHTML = "";
    return;
  }
  const { data, error } = await supabase.from("game_servers")
    .select("id,server_name,game_type,status,server_address,software,minecraft_version,memory_mb,created_at")
    .order("created_at", { ascending: false });
  if (error) {
    hint.textContent = "Sunucu kayıtları yüklenemedi: " + error.message;
    return;
  }
  if (holder) holder.remove();
  const list = document.createElement("div");
  list.id = "user-server-list";
  list.style.marginTop = "15px";
  const panel = document.querySelector(".server-panel");
  if (!panel) return;
  data.forEach(server => {
    const row = document.createElement("div");
    row.className = "user-server-row";
    const info = document.createElement("div");
    const name = document.createElement("b");
    name.textContent = server.server_name;
    const meta = document.createElement("small");
    meta.textContent = (server.software || "paper").toUpperCase() + " · Minecraft " + (server.minecraft_version || "—") + " · " + ((server.memory_mb || 2048) / 1024) + " GB RAM · " + (server.server_address || "Adres henüz yok");
    info.append(name, meta);
    const state = document.createElement("span");
    state.textContent = server.status === "running" ? "Çalışıyor" : server.status === "created" ? "Kaydedildi" : server.status;
    row.append(info, state);
    list.append(row);
  });
  const anchor = panel.querySelector(".demo-note");
  anchor?.after(list);
  const serverCount = document.querySelector(".stats-grid .stat-card > strong");
  if (serverCount) serverCount.textContent = String(data.length).padStart(2, "0");
  if (data.length === 0) hint.textContent = "Hesabında henüz sunucu kaydı yok. “Sunucu kaydı oluştur” ile ilk kaydını ekleyebilirsin.";
}

createServer?.addEventListener("click", async () => {
  if (!currentUser) { showAuth("signup"); return; }\n  if (!supabase) { hint.textContent = connectionMessage; return; }
  openCreateModal();
});
createForm?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser) { closeCreateModal(); showAuth("login"); return; }\n  if (!supabase) { createMessage.textContent = connectionMessage; return; }
  createSubmit.disabled = true;
  createMessage.textContent = "Sunucu ayarları kaydediliyor…";
  const payload = {
    user_id: currentUser.id,
    server_name: document.querySelector("#server-name-input").value.trim(),
    game_type: "minecraft",
    software: document.querySelector("#server-software").value,
    minecraft_version: document.querySelector("#server-version").value,
    memory_mb: Number(document.querySelector("#server-memory").value),
    status: "created"
  };
  const { error } = await supabase.from("game_servers").insert(payload);
  createSubmit.disabled = false;
  if (error) {
    createMessage.textContent = "Kaydedilemedi: " + error.message;
    return;
  }
  createMessage.textContent = "Ayarlar kaydedildi. Barındırma sağlayıcısı bağlandığında bu ayarlarla gerçek sunucu oluşturulabilir.";
  hint.textContent = "Yapılandırma kaydedildi; gerçek oyun makinesi henüz oluşturulmadı.";
  await loadUserServers();
  window.setTimeout(closeCreateModal, 1000);
});

function updateAuthUI(user) {
  currentUser = user || null;
  if (profileEmail) profileEmail.textContent = user ? user.email : "Oturum açılmadı";
  if (authOpen) authOpen.hidden = !!user;
  if (authSignout) authSignout.hidden = !user;
  if (createServer) createServer.textContent = user ? "＋ Sunucu kaydı oluştur" : "＋ Giriş yap ve sunucu oluştur";
  loadUserServers();
}
supabase.auth.getSession().then(({ data }) => updateAuthUI(data.session?.user));
supabase.auth.onAuthStateChange((_event, session) => updateAuthUI(session?.user));

// Demo server controls are deliberately not presented as real hosting controls.
const state = document.querySelector("#state");
const metricStatus = document.querySelector("#metric-status");
const metricTag = document.querySelector("#metric-tag");
const note = document.querySelector("#note");
const start = document.querySelector("#start");
const stop = document.querySelector("#stop");
const restart = document.querySelector("#restart");
const copy = document.querySelector("#copy-address");
let demoRunning = false;
function renderDemo(next) {
  demoRunning = next;
  if (state) {
    state.innerHTML = next ? "<i style='background:#6bd8b3'></i> Demo: Açık" : "<i></i> Kapalı";
    state.style.color = next ? "#91e5c1" : "#f0c47a";
  }
  if (metricStatus) metricStatus.textContent = next ? "Demo açık" : "Kapalı";
  if (metricTag) {
    metricTag.textContent = next ? "Demo durumu" : "Çevrimdışı";
    metricTag.className = "tag " + (next ? "neutral" : "off");
  }
  if (start) start.disabled = next;
  if (stop) stop.disabled = !next;
  if (restart) restart.disabled = !next;
  if (note) note.textContent = "Demo modu: Bu düğme gerçek Minecraft sunucusunu başlatmaz. Sağlam bir sunucu sağlayıcısı/backend bağlantısı henüz kurulmadı.";
}
start?.addEventListener("click", () => renderDemo(true));
stop?.addEventListener("click", () => renderDemo(false));
restart?.addEventListener("click", () => { renderDemo(false); renderDemo(true); });
copy?.addEventListener("click", () => { hint.textContent = "Henüz gerçek sunucu adresi atanmadı."; });
["open-console","open-files","open-settings"].forEach(id => document.getElementById(id)?.addEventListener("click", () => {
  hint.textContent = "Bu bölüm, gerçek sunucu altyapısı bağlandığında etkinleşecek.";
}));
renderDemo(false);