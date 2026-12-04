/* NovaHost compatibility assistant.
   This browser-side helper analyzes the EXISTING server profile; it does not provision
   another server or execute arbitrary console commands. A real LLM/host control API
   must be connected server-side before automated changes can be safely applied. */
(() => {
  "use strict";
  if (document.getElementById("nova-ai-launch")) return;
  const style = document.createElement("style");
  style.textContent = `
    #nova-ai-launch{position:fixed;right:22px;bottom:22px;z-index:9998;border:0;border-radius:18px;padding:14px 18px;background:#8b5cf6;color:white;font-weight:800;box-shadow:0 12px 38px #0005;cursor:pointer}
    #nova-ai-panel{position:fixed;right:22px;bottom:82px;width:min(390px,calc(100vw - 28px));max-height:75vh;overflow:auto;z-index:9999;background:#111827;color:#f8fafc;border:1px solid #374151;border-radius:20px;padding:18px;box-shadow:0 20px 60px #0008;font:14px/1.5 system-ui}
    #nova-ai-panel[hidden]{display:none}#nova-ai-panel h3{margin:0 0 5px;font-size:20px}#nova-ai-panel p{color:#cbd5e1}#nova-ai-panel label{display:block;margin:12px 0 5px;color:#cbd5e1}#nova-ai-panel textarea{box-sizing:border-box;width:100%;min-height:92px;background:#0b1220;color:white;border:1px solid #475569;border-radius:10px;padding:10px;font:inherit}#nova-ai-panel button{cursor:pointer;border:0;border-radius:10px;padding:10px 13px;margin-top:10px;font-weight:700}#nova-ai-submit{background:#8b5cf6;color:white}#nova-ai-close{float:right;background:#293548;color:white}#nova-ai-result{white-space:pre-wrap;background:#0b1220;border-radius:12px;padding:12px;margin-top:12px;color:#e2e8f0}#nova-ai-panel .ai-warning{font-size:12px;color:#fbbf24}`;
  document.head.appendChild(style);
  const launch=document.createElement("button");launch.id="nova-ai-launch";launch.type="button";launch.textContent="✦ Sunucu AI";
  const panel=document.createElement("section");panel.id="nova-ai-panel";panel.hidden=true;panel.setAttribute("aria-label","Mevcut sunucu uyumluluk asistanı");
  panel.innerHTML='<button id="nova-ai-close" type="button">Kapat</button><h3>NovaHost Sunucu AI</h3><p>Yeni sunucu açmadan mevcut sunucunun yazılımına ve sürümüne göre yardımcı olur.</p><label for="nova-ai-prompt">Ne yapmak istiyorsun?</label><textarea id="nova-ai-prompt" placeholder="Örn: Paper 1.21.4 sunucuma ekonomi ve koruma eklentileri öner"></textarea><button id="nova-ai-submit" type="button">Uyumluluğu analiz et</button><div id="nova-ai-result" aria-live="polite">Mevcut sunucu ayarları okununca sonuç burada görünür.</div><p class="ai-warning">Bu sürüm uyumluluk önerisi üretir; sunucuda işlem yapmaz. Otomatik kurulum için güvenli sunucu API bağlantısı gerekir.</p>';
  document.body.append(launch,panel);
  launch.addEventListener("click",()=>panel.hidden=!panel.hidden);
  panel.querySelector("#nova-ai-close").addEventListener("click",()=>panel.hidden=true);
  panel.querySelector("#nova-ai-submit").addEventListener("click",()=>{
    const prompt=panel.querySelector("#nova-ai-prompt").value.trim();
    const software=document.querySelector("#server-software")?.value||"paper";
    const version=document.querySelector("#server-version")?.value||"bilinmiyor";
    const name=document.querySelector("#server-name-input")?.value||"Mevcut sunucu";
    const result=panel.querySelector("#nova-ai-result");
    if(!prompt){result.textContent="Önce yapmak istediğini yaz.";return;}
    const compatible={
      paper:["Paper","Purpur","Spigot"],
      purpur:["Purpur","Paper","Spigot"],
      spigot:["Spigot","Paper"],
      vanilla:["Vanilla (eklenti desteklemez)"],
      fabric:["Fabric modları ve Fabric API gerektiren modlar"],
      forge:["Forge modları"],
      neoforge:["NeoForge modları"]
    };
    const label=software.charAt(0).toUpperCase()+software.slice(1);
    const textPrompt=prompt.toLocaleLowerCase("tr");
    let advice="";
    if(/plugin|eklenti|eklent/i.test(textPrompt)){
      advice=software==="vanilla"
        ?"Vanilla Bukkit/Paper eklentilerini çalıştırmaz. Eklenti istiyorsan mevcut dünyanı yedekleyip Paper/Purpur'a geçiş planı gerekir; burada sunucunu değiştirmiyorum."
        :label+" için Bukkit/Paper eklenti ailesini seç. Her eklentinin "+version+" desteği ve bağımlılıkları ayrıca doğrulanmalı.";
    } else if(/mod|fabric|forge/i.test(textPrompt)){
      advice=["fabric","forge","neoforge"].includes(software)
        ?label+" mod yükleyicisini kullan. Mod dosyalarının tam Minecraft sürümü ve yükleyici sürümü aynı olmalı."
        :"Mevcut "+label+" profili mod yükleyicisi değil. Mod isteği için Fabric/Forge/NeoForge uyumluluğu değerlendirilir; mevcut sunucuda dönüşüm yapmadan önce yedek gerekir.";
    } else {
      advice="İsteğini mevcut "+label+" "+version+" profiline göre değerlendir: önce yedek al, sonra sürümle uyumlu yapılandırmayı test ortamında doğrula.";
    }
    result.textContent="Sunucu profili: "+name+"\nYazılım: "+label+"\nMinecraft: "+version+"\n\nUyumluluk: "+(compatible[software]||[label]).join(" / ")+"\n\nÖneri: "+advice+"\n\nNot: Bu analiz tarayıcı içindeki kural tabanlı önizlemedir; gerçek yapay zekâ modeli veya sunucu kontrolü henüz bağlı değil.";
  });
})();
