# Nova AI — Minecraft Sunucu Ajanı

Eski hosting kontrol paneli kaldırıldı. Bu depo yalnızca Nova AI sohbet arayüzüne odaklanır.

## Şu anki kapsam
- index.html, ai.css, ai.js: AI sohbet arayüzü.
- Arayüz, yapılandırılan backend adresine POST /api/chat gönderir; istek gövdesi { "message": "..." } biçimindedir.
- Backend yanıtı { "reply": "AI yanıtı" } biçiminde olmalıdır.
- GitHub Pages yalnızca statik site sunar; gerçek model ve Minecraft ajanı sunucu tarafında çalışmalıdır.
- AI API anahtarını asla tarayıcıya veya açık GitHub deposuna koyma.

## Gerçek Minecraft ajanı için
Backend'de AI sağlayıcısı, Minecraft bot bağlantısı (ör. Mineflayer) ve sunucunun yetkili konsol/RCON/hosting bağlantısı gerekir. Sağlayıcının desteklemediği API erişimini varsayma. Kimlik doğrulama, sunucu sahipliği kontrolü, işlem kayıtları ve kritik komutlarda onay ekle.

Bu commit AI-only arayüzü hazırlar; gerçek AI/backend veya Minecraft bağlantısı henüz kurulmuş değildir.