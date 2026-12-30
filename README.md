# 2027

2027'nin her günü bir kutucuk. 365 kutucuk birlikte "2027" yazar: günü işaretle, zinciri kırma.

Her gün için: psikolojik sağlık ve fiziksel sağlık çabası (1-10), okunan sayfa, ekran süresi.

**Uygulama:** https://emrebalic.github.io/2027/

- Telefonda ana ekrana eklenince uygulama gibi açılır, internetsiz de çalışır.
- Girilenler yalnızca kullanılan cihazda, tarayıcının kendi deposunda durur. Hiçbir sunucuya gönderilmez.
- "Yedek" düğmesi verileri bir dosyaya kaydeder ve geri yükler.

Derleme adımı yok: `index.html`, `style.css`, `app.js`. Bir dosya değişince `sw.js` içindeki sürümü (`v1`) artır, yoksa telefonlar eski sürümü gösterir.
