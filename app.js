const state=document.querySelector("#state");
const metricStatus=document.querySelector("#metric-status");
const metricTag=document.querySelector("#metric-tag");
const note=document.querySelector("#note");
const start=document.querySelector("#start");
const stop=document.querySelector("#stop");
const restart=document.querySelector("#restart");
const copy=document.querySelector("#copy-address");
const hint=document.querySelector("#quick-hint");
let running=false;
function renderDemo(next){
 running=next;
 state.innerHTML=next?"<i style='background:#6bd8b3'></i> Demo: Açık":"<i></i> Kapalı";
 state.style.color=next?"#91e5c1":"#f0c47a";
 metricStatus.textContent=next?"Demo açık":"Kapalı";
 metricTag.textContent=next?"Demo durumu":"Çevrimdışı";
 metricTag.className="tag "+(next?"neutral":"off");
 start.disabled=next;stop.disabled=!next;restart.disabled=!next;
 note.textContent="Demo modu: Bu işlem gerçek Minecraft sunucusunu çalıştırmaz. Sunucu sağlayıcısı API'si henüz bağlanmadı.";
}
start.addEventListener("click",()=>renderDemo(true));
stop.addEventListener("click",()=>renderDemo(false));
restart.addEventListener("click",()=>{renderDemo(false);renderDemo(true);});
copy.addEventListener("click",()=>{hint.textContent="Henüz gerçek sunucu adresi atanmadı.";});
["open-console","open-files","open-settings"].forEach(id=>document.getElementById(id).addEventListener("click",()=>{hint.textContent="Bu bölüm, güvenli sunucu altyapısı bağlandığında kullanıma açılacak.";}));
renderDemo(false);