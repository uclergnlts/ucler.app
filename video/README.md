# Videolar

**Çizgi · Reels ve Shorts** · Sosyal medya videoları için [açılış denemesi, sahne planı ve yayın öncesi kontrol listesi](REELS-SHORTS-2026-12-13.md#çizgi-için-kısa-açılış-denemesi).

[Viral OS · 20 ajanla Çizgi üretimi](viral-os/README.md) · [Görsel kalite kontrolü](viral-os/QUALITY.md)

## Uygulamadaki ders videoları

Videolar dikey 9:16 (1080×1920) ve 1-3 dakikadır (ilk 10 kimya videosu 45-60 saniye). Her video tek başına durur ve bir soruyla biter. Kuralların tamamı `docs/KARARLAR.md` dosyasında. Görsel stil ve hareket kuralları `STIL.md` dosyasında (KIM-01 standardı).

## Klasörler
- `senaryolar/`: Her video için bir `.md` dosyası (örnek: `KIM-01.md`). İçinde konuşma metni (ElevenLabs'a aynen yapıştırılır), görsel plan ve kapanış sorusu bulunur.
- `sablon/sahne.html`: **Onaylı video şablonu** (KIM-01, Üçler 2026-10-16: "tüm videoları bu şekilde yapacağız"). Yeni video için `kaynak/<KOD>/scene.html` olarak kopyalanır; yerleşim, yazı tipleri, altyazı ve hareket motoru aynen kalır, yalnızca sahneler, başlıklar, ders adı/rengi ve konuşma zamanları (`PH`, `S`, `DUR`) değişir. Kopyada yazı tipi bağlantısı `href="../../sablon/fonts-local.css"` olarak değiştirilir; böylece sahne kendi klasöründen açıldığında da Manrope ve Inter yüklenir.
- `kaynak/<KOD>/scene.html`: Her videonun kendi sahne dosyası.
- `sablon/style.html`: "Sade bilgi grafiği" stilinin örnek kareleri. Manrope + Inter, ızgaralı açık zemin, sabit altyazı şeridi (y 1405-1515), altında ilerleme çubuğu, kapanışta "DÜŞÜN" kartı. Ders vurgu rengi kimya için #d63c63, sarı vurgu #ffd95a.
- `sablon/shot.js`: Kare kare görüntü alma aracı. Sahneyi yerel bir sunucudan açar.
- `sablon/kopru.js`: Sahneyi `shot.js` ve HyperFrames ile çalıştıran köprü.
- `sablon/hf-render.sh`: HyperFrames ile doğrudan MP4.
- `manim/`: Manim stil dosyası (`ucler_stil.py`), yazı tipleri, örnek sahne ve kare üretme betiği (`kareler.sh`).
- `package.json`: Video araçları (HyperFrames, Three.js, PixiJS, Paper.js). Sitenin paketinden ayrıdır.
- `ornek/KIM-01-ornek-kareler.png`: Onaylanan stilin örneği.

## Senaryo kalıbı
| Süre | Bölüm |
|---|---|
| 0-5 sn | Kanca |
| 5-15 sn | Hikâye |
| 15-40 sn | Açıklama |
| 40-50 sn | Bağlantı |
| 50-60 sn | Düşündüren soru |

- Seslendirme (ElevenLabs "Damla - Energetic" sesi) saniyede yaklaşık 1,95 kelime okur. Bu yüzden metin **120-340 kelime** olmalı; rahat bir hedef 180-260 kelimedir (1,5-2,2 dk). KIM-01–KIM-10 100-115 kelimeydi.
- Sayılar seslendirme için yazıyla yazılır.
- Kodlar: `KIM-nn`, `FIZ-nn`, `BIY-nn`.

## Üretim
1. Üçler mp3 ve srt dosyasını gönderir.
2. Cümle zamanları sessizliklerden çıkarılır: `ffmpeg -i ses.mp3 -af silencedetect=n=-35dB:d=0.25 -f null -`
3. Sahne dosyası (`scene.html`) `window.render(t)` fonksiyonunu dışa açar ve t saniyedeki kareyi çizer.
4. Kareler sahne klasöründe alınır: `mkdir frames && NODE_PATH=$(npm root -g) node ../../sablon/shot.js frames <saniye>` (kontrol için tek kareler: `node ../../sablon/shot.js stills 1,10,30`).
5. Kareler sesle birleştirilir: `ffmpeg -framerate 30 -i frames/f%05d.jpg -i ses.mp3 -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -shortest -movflags +faststart cikti.mp4`

Ses ve video dosyaları depoya konmaz, çünkü çok büyükler.

**Kısa yol (HyperFrames):** Sahne `kopru.js` dosyasını yüklüyorsa ve sesi `<audio>` ile bağlıysa 4. ve 5. adımların yerine `bash video/sablon/hf-render.sh kaynak/<KOD>` tek komutla sesli MP4 üretir. Bir kez `cd video && npm install` gerekir.

**Animasyon kütüphaneleri:** Manim, PixiJS, Paper.js, Three.js ve HyperFrames'in ne zaman ve nasıl kullanılacağı `STIL.md` içindeki "Animasyon kütüphaneleri" bölümündedir.

## Siteye ekleme
Biten video video deposuna yüklenir ve `content/videolar.json` dosyasına konu ve kart numarasıyla yazılır. Ayrıntı: `docs/VIDEOLAR.md`.
- `sablon/hizala.py`: Senaryo metnini mp3'teki konuşma parçalarına (ffmpeg sessizlik tespiti) otomatik hizalar ve sahneye yapıştırılacak `DUR` ve `PH` satırlarını yazar. Kullanım: `python3 video/sablon/hizala.py ses.mp3 video/senaryolar/KIM-05.md "H iki O=>H₂O"` (isteğe bağlı değiştirmeler altyazıda yazıyla okunan formülleri simgeye çevirir). srt dosyası gerekmez.
