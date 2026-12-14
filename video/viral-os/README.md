# Viral OS • Çizgi ile kısa bilim videoları

Codex'te proje kökünü aç. Klasördeki 20 profil talebe göre görev alır. Ana oturum işi yönetir. İş takibi yerel çalışır. Ücretli API, sürekli çalışan servis veya otomatik paylaşım yoktur.

> Ajansı topla. Çizgi ile üç mutfak bilimi fikri bul. En iyisini seçip 12 saniyelik İngilizce Reels hazırla. Detaylı 2D animasyon, ses efektleri ve açıklama istiyorum. Paylaşımı ben yapacağım.

[İş akışı](AGENTS.md) · [Profiller](../../.codex/agents) · [Kanal](channels.md) · [Kalite ölçütleri](QUALITY.md) · [Deney notları](memory/lessons.md)

## Kim ne yapar?

| Aşama | Roller | Devir |
|---|---|---|
| Araştırma | trend_hunter, competitor_analyst, audience_analyst | Kaynaklı eğilimler, rakip örnekleri, izleyici varsayımları |
| Seçim | idea_generator, hook_specialist, ceo | Fikirler, ilk kareler, tek test kararı |
| Hikâye | scriptwriter, voice_artist, director | Bilimsel kaynaklı metin, isteğe bağlı ses ve süreli plan |
| Tasarım | art_director, illustrator, animator | Karakter modeli, sahne varlıkları, hareketli önizleme |
| İnceleme | visual_quality_director | Önizleme için ilk rapor, montajdan sonra ayrı son rapor |
| Yapım | sound_designer, editor, quality_controller | Sesler, MP4, yeniden üretim komutu ve teknik kontrol |
| Teslim | marketing_manager, publisher | İki platform için İngilizce metin ve yayın taslağı |
| Öğrenme | data_analyst, learning_agent | Ölçümler ve bir sonraki test önerisi |

## Yerel kullanım

Python 3.11 veya üzeri gerekir. Video için FFmpeg ve ffprobe kullanılır. Taşınabilir pakette karakter hazırdır. GitHub kopyasında Çizgi için kendi `cizgi-karakter-kodu.zip` paketini `video/viral-os/references/` içine aç. Bu klasör Git dışında kalır.

```bash
cd video/viral-os
python3 agency.py doctor
python3 -m unittest -v
python3 agency.py new deneme "Çizgi ile bir mutfak deneyi" --research --seconds 12
python3 agency.py next productions/001-deneme
```

İlk işin numarası 001 olur. Sonraki komutlarda new çıktısındaki gerçek klasörü kullan. new yalnız planı ve görev dosyasını oluşturur. next sıradaki teslimi gösterir ve zorunlu kontrolleri çalıştırır. Üretimi Codex yönetir. Kontrol durursa kusuru gider ve yeniden çalıştır.

- Yalnız fikir, mevcut videonun açıklaması, mevcut senaryonun ses metni veya ölçüm analizi için sırasıyla `--mode idea`, `--mode copy`, `--mode voice` veya `--mode analysis` kullan. Mevcut girdi yolunu isteğe ekle.
- Konu belliyse `--chosen` kullan. Araştırma gerekiyorsa `--research` ekle.
- `--audio silent` tamamen sessizdir. `--audio sfx` efektlidir. `--audio voice` anlatım metninden sonra Üçler'in kaydını bekler.
- İş dosyaları productions/ altında kalır. Her sürüm için yeni iş aç. İlk kez ölçüm toplarken boş metrics.csv şablonunu private/metrics.csv olarak kopyala. Gerçek ölçümleri yalnız özel kopyada tut.

## Kontrol ve inceleme

```bash
python3 studio.py check examples/jump
python3 studio.py check examples/arrow
python3 agency.py frames productions/001-deneme preview
python3 studio.py check productions/001-deneme --video
python3 agency.py frames productions/001-deneme final
python3 studio.py stats private/metrics.csv
```

Son dört komut ilgili dosyalar oluştuğunda çalışır. Ok örneği 12 saniyelik örnek bir sahne planıdır. [Görsel kalite yönetmeni](QUALITY.md) her iki inceleme formunu tam izleyerek doldurur. Yazılım dosya eşleşmesini, puanları ve kayıtlı kanıt alanlarını doğrular. Sanatsal değerlendirme incelemeyi yapan kişiye veya ajana aittir.

Ölçümler kanal, platform, trafik türü, saat ve beş saniyelik süre grubuna göre ayrılır. Her video ve dönem için tek satır kullan. Bilinmeyen sayıları boş bırak. mixed ve unknown kayıtları karşılaştırma dışında kalır. watch_pct ortalama izleme süresinin video süresine oranını yüzde olarak verir. 1k alanları bin görüntüleme başına eylem sayısıdır.
