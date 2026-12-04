(() => {
"use strict";
const $ = (selector) => document.querySelector(selector);
const hint = $("#quick-hint");
const note = $("#note");
const supabaseUrl = "https://pmhvieljthccnxgniqpy.supabase.co";
const supabaseKey = "sb_publishable_Zq6O-6DhBpiUl6xDBCbxag_NvuUGLPS";
const client = window.supabase?.createClient ? window.supabase.createClient(supabaseUrl, supabaseKey) : null;
let user = null;
let mode = "login";

function say(message) {
  if (hint) hint.textContent = message;
  if (note) note.textContent = message;
}
function showModal(id) {
  const el = $(id);
  if (el) el.hidden = false;
}
function hideModal(id) {
  const el = $(id);
  if (el) el.hidden = true;
}
function authMode(next) {
  mode = next;
  $("#mode-login")?.classList.toggle("selected", next === "login");
  $("#mode-signup")?.classList.toggle("selected", next === "signup");
  if ($("#auth-title")) $("#auth-title").textContent = next === "login" ? "Paneline giriş yap" : "Ücretsiz hesap oluştur";
  if ($("#auth-submit")) $("#auth-submit").textContent = next === "login" ? "Giriş yap" : "Hesap oluştur";
}
function updateUser(next) {
  user = next || null;
  if ($("#profile-email")) $("#profile-email").textContent = user?.email || "Oturum açılmadı";
  if ($("#auth-open")) $("#auth-open").hidden = !!user;
  if ($("#auth-signout")) $("#auth-signout").hidden = !user;
  if ($("#create-server")) $("#create-server").textContent = user ? "＋ Sunucu kaydı oluştur" : "＋ Giriş yap ve sunucu oluştur";
  loadServers();
}
async function loadServers() {
  const old = $("#user-server-list");
  if (old) old.remove();
  if (!client || !user) return;
  const { data, error } = await client.from("game_servers")
    .select("id,server_name,game_type,status,server_address,software,minecraft_version,memory_mb,created_at")
    .order("created_at", { ascending: false });
  if (error) { say("Kayıtları yüklerken hata: " + error.message); return; }
  const list = document.createElement("div");
  list.id = "user-server-list";
  list.style.marginTop = "14px";
  (data || []).forEach(server => {
    const row = document.createElement("div");
    row.className = "user-server-row";
    const info = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = server.server_name;
    const details = document.createElement("small");
    details.textContent = (server.software || "paper").toUpperCase() + " • MC " + (server.minecraft_version || "—") + " • " + ((server.memory_mb || 2048) / 1024) + " GB • " + (server.server_address || "Adres atanmadı");
    const status = document.createElement("span");
    status.textContent = server.status === "created" ? "Ayar kaydedildi" : server.status;
    info.append(title, details); row.append(info, status); list.append(row);
  });
  $(".server-panel .demo-note")?.after(list);
  const count = $(".stats-grid .stat-card > strong");
  if (count) count.textContent = String((data || []).length).padStart(2, "0");
  if (!data?.length) say("Henüz sunucu kaydın yok. Sunucu oluştur düğmesiyle ayarlarını ekle.");
}
$("#auth-open")?.addEventListener("click", () => { authMode("login"); showModal("#auth-overlay"); });
$("#auth-close")?.addEventListener("click", () => hideModal("#auth-overlay"));
$("#mode-login")?.addEventListener("click", () => authMode("login"));
$("#mode-signup")?.addEventListener("click", () => authMode("signup"));
$("#auth-overlay")?.addEventListener("click", e => { if (e.target.id === "auth-overlay") hideModal("#auth-overlay"); });
$("#auth-signout")?.addEventListener("click", async () => {
  if (!client) return say("Supabase SDK bağlantısı yüklenmedi; internet bağlantını kontrol et.");
  const { error } = await client.auth.signOut();
  if (error) say("Çıkış hatası: " + error.message);
});
$("#auth-form")?.addEventListener("submit", async e => {
  e.preventDefault();
  if (!client) return $("#auth-message").textContent = "Supabase SDK yüklenemedi. Sayfayı Ctrl+F5 ile yenile.";
  const email = $("#auth-email").value.trim();
  const password = $("#auth-password").value;
  const submit = $("#auth-submit");
  submit.disabled = true;
  $("#auth-message").textContent = "İşleniyor…";
  try {
    const result = mode === "signup"
      ? await client.auth.signUp({ email, password })
      : await client.auth.signInWithPassword({ email, password });
    if (result.error) throw result.error;
    if (mode === "signup" && !result.data.session) {
      $("#auth-message").textContent = "Kayıt oluşturuldu. E-posta doğrulaması açıksa gelen kutunu kontrol et.";
    } else {
      $("#auth-message").textContent = "Başarılı!";
      hideModal("#auth-overlay");
    }
  } catch (err) {
    $("#auth-message").textContent = err.message || "Bir hata oluştu.";
  } finally { submit.disabled = false; }
});
$("#create-server")?.addEventListener("click", () => {
  if (!user) { authMode("signup"); showModal("#auth-overlay"); return; }
  if (!client) return say("Supabase bağlantısı yüklenemedi.");
  $("#server-create-message").textContent = "";
  showModal("#server-create-overlay");
});
$("#server-create-close")?.addEventListener("click", () => hideModal("#server-create-overlay"));
$("#server-create-overlay")?.addEventListener("click", e => { if (e.target.id === "server-create-overlay") hideModal("#server-create-overlay"); });
$("#server-create-form")?.addEventListener("submit", async e => {
  e.preventDefault();
  if (!user || !client) return $("#server-create-message").textContent = "Önce giriş yap ve bağlantıyı kontrol et.";
  const button = $("#server-create-submit");
  button.disabled = true;
  const record = {
    user_id: user.id,
    server_name: $("#server-name-input").value.trim(),
    game_type: "minecraft",
    software: $("#server-software").value,
    minecraft_version: $("#server-version").value,
    memory_mb: Number($("#server-memory").value),
    status: "created"
  };
  try {
    const { error } = await client.from("game_servers").insert(record);
    if (error) throw error;
    $("#server-create-message").textContent = "Ayarların kaydedildi. Bu henüz gerçek oyun makinesi oluşturmaz.";
    say("Minecraft ayarları hesabına kaydedildi. Gerçek sunucu için oyun barındırma backend'i gerekiyor.");
    await loadServers();
    window.setTimeout(() => hideModal("#server-create-overlay"), 1400);
  } catch (err) {
    $("#server-create-message").textContent = "Kayıt hatası: " + err.message;
  } finally { button.disabled = false; }
});

// Her kontrol tıklanabilir; henüz bağlı olmayan işlemler durumu açıkça bildirir.
$("#start")?.addEventListener("click", () => say("Sunucu başlatılamıyor: henüz Minecraft host/backend bağlı değil. Ayarların korunuyor."));
$("#stop")?.addEventListener("click", () => say("Durdurma işlemi için önce gerçek sunucu sağlayıcısı bağlanmalı."));
$("#restart")?.addEventListener("click", () => say("Yeniden başlatma işlemi için gerçek sunucu sağlayıcısı bağlanmalı."));
$("#copy-address")?.addEventListener("click", async () => {
  const address = $("#address")?.textContent?.trim();
  if (!address || address === "Henüz atanmadı") return say("Gerçek sunucu adresi henüz atanmadı.");
  try { await navigator.clipboard.writeText(address); say("Sunucu adresi kopyalandı."); }
  catch { say("Adres kopyalanamadı; adresi seçip kopyalayabilirsin."); }
});
$("#open-console")?.addEventListener("click", () => say("Konsol, oyun makinesi ve güvenli komut API'si bağlandığında açılacak."));
$("#open-files")?.addEventListener("click", () => say("Dosya yöneticisi, gerçek sunucu depolaması bağlandığında açılacak."));
$("#open-settings")?.addEventListener("click", () => { showModal("#server-create-overlay"); say("Sunucu ayarlarını buradan düzenleyebilirsin."); });
document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", e => {
  const target = $(link.getAttribute("href"));
  if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth", block: "start" }); }
}));
if (client) {
  client.auth.getSession().then(({ data }) => updateUser(data.session?.user)).catch(() => updateUser(null));
  client.auth.onAuthStateChange((_event, session) => updateUser(session?.user));
} else {
  updateUser(null);
  say("Supabase kitaplığı/CDN yüklenemedi. İnternet bağlantısını kontrol edip Ctrl+F5 yap.");
}
})();