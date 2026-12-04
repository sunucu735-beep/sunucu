const $ = (selector) => document.querySelector(selector);
const chat = $("#chat");
const form = $("#chat-form");
const input = $("#message");
const send = $("#send");
const dialog = $("#settings");
const dot = $("#connection-dot");
const label = $("#connection-label");
const serverState = $("#server-state");
const serverOutput = $("#server-output");
const refreshServers = $("#refresh-servers");

const SUPABASE_URL = "https://pmhvieljthccnxgniqpy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Zq6O-6DhBpiUl6xDBCbxag_NvuUGLPS";
const FUNCTION_NAME = "nova-chat";

let supabaseClient;
let conversation = [];

function setStatus(text, ready = false) {
  label.textContent = text;
  dot.classList.toggle("ready", ready);
}

function message(text, who, isError = false) {
  $("#welcome")?.remove();
  const element = document.createElement("div");
  element.className = "message " + who + (isError ? " error" : "");
  if (who === "agent") {
    const heading = document.createElement("span");
    heading.className = "label";
    heading.textContent = "NOVA AI";
    element.append(heading);
  }
  element.append(document.createTextNode(text));
  chat.append(element);
  chat.scrollTop = chat.scrollHeight;
  return element;
}

async function getSupabase() {
  if (!supabaseClient) {
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
  }

  const { data, error } = await supabaseClient.auth.getSession();
  if (error) throw error;

  if (!data.session) {
    const { error: signInError } = await supabaseClient.auth.signInAnonymously();
    if (signInError) {
      throw new Error("Anonim giriş açılamadı. Supabase Dashboard > Authentication > Sign In / Providers bölümünde Anonymous Sign-Ins özelliğini aç.");
    }
  }

  return supabaseClient;
}

async function loadServers() {
  serverState.textContent = "Sunucu listesi yükleniyor…";
  serverOutput.textContent = "mcfreehost API yanıtı bekleniyor.";
  refreshServers.disabled = true;
  try {
    const client = await getSupabase();
    const { data, error } = await client.functions.invoke("mcfreehost-bridge", {
      body: { action: "servers_list" }
    });
    if (error) {
      let detail = error.message || "Hosting API isteği başarısız.";
      try {
        const body = await error.context.json();
        if (body?.error) detail = body.error;
      } catch (_) {}
      throw new Error(detail);
    }
    if (data?.error) throw new Error(data.error);
    const result = data?.result ?? data;
    serverOutput.textContent = JSON.stringify(result, null, 2);
    serverState.textContent = "Hosting API bağlantısı başarılı • Liste güncellendi";
    setStatus("Hosting API bağlı", true);
  } catch (error) {
    serverState.textContent = "Bağlantı kurulamadı";
    serverOutput.textContent = error.message || "Bilinmeyen bağlantı hatası.";
    setStatus("Hosting bağlantı hatası");
    console.error("Nova hosting check:", error);
  } finally {
    refreshServers.disabled = false;
  }
}

async function initialize() {
  setStatus("Supabase'e bağlanıyor…");
  try {
    await getSupabase();
    setStatus("Supabase oturumu hazır", true);
    await loadServers();
  } catch (error) {
    serverState.textContent = "Supabase bağlantısı kurulamadı";
    serverOutput.textContent = error.message || "Bilinmeyen bağlantı hatası.";
    setStatus("Bağlantı kontrolü başarısız");
  }
}

$("#settings-open").onclick = () => dialog.showModal();
refreshServers.addEventListener("click", loadServers);
$("#connection-open").onclick = () => dialog.showModal();

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    input.value = button.dataset.prompt;
    input.focus();
  });
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 150) + "px";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  input.value = "";
  input.style.height = "auto";
  message(text, "user");
  send.disabled = true;

  const pending = message("Gemini yanıtı hazırlanıyor…", "agent");

  try {
    const client = await getSupabase();
    const safeHistory = conversation
      .slice(-6)
      .map((item) => ({ role: item.role, content: String(item.content || "").slice(0, 1450) }));
    const messages = [...safeHistory, { role: "user", content: text.slice(0, 1450) }].slice(-8);
    const { data, error } = await client.functions.invoke(FUNCTION_NAME, {
      body: { messages }
    });

    if (error) {
      let detail = error.message || "Edge Function isteği başarısız.";
      try {
        const body = await error.context.json();
        if (body?.error) detail = body.error;
      } catch (_) {}
      throw new Error(detail);
    }

    if (data?.error) throw new Error(data.error);
    if (!data?.reply) throw new Error("Gemini boş yanıt döndürdü.");

    pending.remove();
    message(data.reply, "agent");
    conversation = [...messages, { role: "model", content: String(data.reply).slice(0, 1450) }].slice(-8);
    setStatus("Gemini bağlantısı çalışıyor", true);
  } catch (error) {
    pending.remove();
    message(error.message || "Bağlantı kurulamadı.", "agent", true);
    if (/Anonymous|anonim|authentication|JWT/i.test(error.message || "")) {
      setStatus("Anonim giriş ayarı gerekli");
    } else {
      setStatus("Bağlantı hatası");
    }
  } finally {
    send.disabled = false;
    input.focus();
  }
});

initialize();
