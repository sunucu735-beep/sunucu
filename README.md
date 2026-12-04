# Nova AI — Minecraft Sunucu Asistanı

Nova AI, Supabase Edge Functions üzerinden Gemini API'ye bağlanan bir sohbet arayüzüdür.

## Dağıtılmış parçalar
- `index.html`, `ai.css`, `ai.js`: GitHub Pages sohbet arayüzü.
- Supabase Edge Function: `nova-chat` (JWT doğrulaması açık).
- Supabase kota tablosu ve fonksiyonu: kullanıcı başına 5 istek/dakika, proje genelinde 12 istek/dakika ve 100 istek/gün sınırı.
- Gemini model varsayılanı: `gemini-3.8-flash` (isteğe göre `GEMINI_MODEL` secret'ı ile değiştirilebilir).

## İlk kurulum
1. Supabase Dashboard → Authentication → Sign In / Providers bölümünden **Anonymous Sign-Ins** özelliğini etkinleştir.
2. Supabase Dashboard → Edge Functions → Secrets bölümüne `GEMINI_API_KEY` adında bir secret ekle ve Gemini API anahtarını değer olarak yapıştır.
3. Anahtarı GitHub'a, HTML/JS dosyalarına veya sohbet mesajına koyma.
4. GitHub Pages sitesini yenile ve Nova AI ile test mesajı gönder.

## Önemli sınırlar
- Bu sürüm Gemini sohbeti ve Minecraft konusunda öneriler verir; Minecraft sunucusuna henüz bağlı değildir.
- Sunucuyu başlatma/durdurma, konsol komutu çalıştırma, dosya değiştirme veya eklenti yükleme özelliği henüz yoktur.
- Gerçek sunucu kontrolü için ayrıca, kullanıcının sahip olduğu sunucuda çalışan yetkili bir agent ve güvenli bir kontrol API'si gerekir. Kritik ve veri kaybına yol açabilecek işlemler açık onay ve yedek gerektirir.
- Supabase kota limitleri ilk aşama korumasıdır; üretim kullanımı için ek kötüye kullanım korumaları ve izleme gerekir.
