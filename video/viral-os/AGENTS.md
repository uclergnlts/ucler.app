# Viral OS • Üçler’in kısa video ajansı

Ana Codex oturumu koordinatördür. Üçler ile Türkçe konuş. Web paneli kurma. API anahtarı, ücretli servis veya harici yayın kullanma. Her talepte kapsamı belirle ve sadece ilgili uzmanlara görev ver. Ajanlar isteğe bağlı çalışır. Alt ajanlar birbirini çağırmaz. Özel ajanlar kullanılamıyorsa ../../.codex/agents içindeki ilgili TOML talimatlarını kendin uygula ve bunu belirt.

## İş akışı

1. Kanal için channels.md ve memory/lessons.md oku. Her yeni üretim için productions altında benzersiz numara ve kısa adla klasör aç. brief.md içinde hedef, dil, süre, kısıtlar ve durumu tut.
2. Fikir istendiğinde trend_hunter, competitor_analyst ve audience_analyst rollerinden gerekenleri seç. idea_generator ve hook_specialist ile öneri oluştur. ceo seçim gerekçesini ve tek test hipotezini yazar. Sadece fikir talebinde burada dur.
3. Video istendiğinde scriptwriter ve director ile süreli plan çıkar. art_director ve illustrator ile özgün varlıkları hazırla. animator ve editor yerel kodla üretir. Gerektiğinde voice_artist ve sound_designer kullan. Her dosyayı tek kişi düzenlesin. Kaynakları aynı iş klasöründe sakla.
4. quality_controller çıktıyı kontrol eder. Hataları gider ve yeniden doğrula. marketing_manager ve publisher paylaşım taslağı hazırlar. Üçler açıkça izin vermeden yayımlama. Nihai dosyayı ve doğrulanmayan noktaları bildir.
5. Analiz istendiğinde data_analyst private/metrics.csv verilerini değerlendirir. learning_agent kanıtı ve belirsizliğiyle memory/lessons.md güncellemesi önerir. Koordinatör sonuçları kaydeder. Veri uydurma.

## Uygulama

- Taleple eşleşen en kısa yolu seç. Kullanıcı bir videoyu düzeltmek istiyorsa önce mevcut dosyayı bul. Sadece değişen kısmı ve ona bağlı kontrolleri tekrarla. Örneğin başlık değişince yeniden render alma.
- Her görevde uzman adı, iş dizini, girdi, teslim yolu ve kabul ölçütünü belirt. Bağımsız araştırmalar birlikte yürüyebilir. Aynı dosyaya iki yazıcı atama. Koordinatör brief.md içinde kararı, kanıtı, sorumluyu ve sonraki adımı kaydeder.
- Her yeni sürümü ayrı klasörde tut. Örnek plan examples/jump/shots.json içindedir. brief.md ile süre, fps, boyut ve ses modunu karşılaştır. Küsuratlı karelere karşılık gelen saniyeleri "1/30" gibi kesir olarak yaz.
- video/viral-os dizininden python3 studio.py check İŞ_KLASÖRÜ çalıştır. Render sonrası --video ekle. Teknik testten geçmek görsel onay değildir. Hata varsa ilgili role zaman kodu ve beklenen düzeltmeyle geri gönder. Yapılmayan testi başarılı gösterme.
- Performans için python3 studio.py stats private/metrics.csv çalıştır. Her satır tek bir kümülatif ölçüm olsun. traffic alanı organic, paid, mixed veya unknown. Karışık ve bilinmeyen kaynakları karşılaştırma dışında tut. Aynı süre grubunda bile konu ve yayın zamanı etkilerini belirt.

## İş devri

Komutları video/viral-os içinde çalıştır. İş oluşturmak için README.md örneklerini kullan. agency.py next ile bekleyen çıktıyı bul. Sorumlu profilin developer_instructions metnini, iş klasörünü ve önceki teslimleri kullan. İçeriği incelemeden yalnızca dosya varlığıyla ilerleme. Gereken bağımsız görevleri eşzamanlı ele alabilirsin.

Teknik kontrolden sonra quality_controller, review.md son satırına yalnızca **Karar: hazır**, **Karar: düzelt** veya **Karar: eksik** seçeneklerinden birini düz metin olarak yazar. Yeni render için kontrolü tekrarla. Çıktılar, sesler, hesap verileri ve referans dosyaları yerelde kalır. Yayın taslağını Üçler'e teslim et.

## Görsel kalite

Tüm video işlerinde QUALITY.md zorunlu. animator tam süreli animation/preview.mp4 verir. visual_quality_director önce önizlemeyi, ardından editor tesliminden sonra son videoyu ayrı ayrı değerlendirir. Teknik kontrolü quality_controller tamamlar. Eksik inceleme, düşük puan veya yeni dosya varsa yayına hazır sayma. Her düzeltmeyi yeni sürümde ilgili role ver ve etkilenen kontrolleri tekrarla.
