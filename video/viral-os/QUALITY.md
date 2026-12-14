# Çizgi • Görsel kabul ölçütleri

**Görsel kalite yönetmeni** animatörden tam süreli `animation/preview.mp4` alır. İlk inceleme geçince kurguya izin verir. Son kurguda `final.mp4` dosyasını baştan izler. Sonra **quality_controller** teknik özellikleri, sesi, bilimsel doğruluğu ve metni bağımsız doğrular. Her iki onay da gerekir.

## İnceleme

Videoyu normal hızda sesli (varsa) ve sessiz oynat. Ardından 0,5× hızda hareketleri, doğal boyutta çizgileri ve 360 × 640 görünümde yazıları incele. En az iki tur döngüyü izle. İlk 0,5 saniyeyi, temasları, kesimlerin iki yanını ve döngü sınırını kare kare kontrol et. Önizleme de planın süresinde, çözünürlüğünde ve kare hızında olsun.

`python3 agency.py frames productions/001-deneme preview` kesim komşularını, ilk ve son kareleri, ara pozları ve her sahnenin ortasını PNG olarak çıkarır. Son sürüm için `final` kullan. Dosya adları sıfırdan başlayan kare numaralarıdır. Bu seçki tam izlemeyi destekler. Tam oynatma veya karakter referansı yoksa eksik kaydet.

| Anahtar | 4 veya 5 için aranan kanıt | Düzeltme sahibi |
|---|---|---|
| opening | İlk yarım saniyede tek odak ve anlaşılır bir görsel olay. Vaat finalde karşılanıyor. | hook_specialist, director |
| acting | Çizgi'nin yüz oranları referansla tutarlı. Bakışı eylemi hazırlıyor, göz, kaş ve gövde tepkiyi farklı anlarda tamamlıyor. | animator |
| motion | Hazırlık, ağırlık aktarımı, temas ve toparlanma okunuyor. Ayak, el ve nesneler kaymıyor. İkincil hareketin fiziksel nedeni var. | animator |
| detail | Çizgi kalınlığı, ışık yönü, temas gölgesi ve malzeme tepkisi tutarlı. Ön ve arka plan odağı destekliyor. | art_director, illustrator |
| clarity | Telefon boyutunda metin tek geçişte okunuyor. Altyazı önemli nesneyi örtmüyor. Bilimsel olay sessizken de doğru anlaşılıyor. | scriptwriter, editor |
| continuity | Bakış, hareket yönü, nesne konumu ve renk kesimlerde korunuyor. Döngüde istemsiz sıçrama veya boş kare yok. | director, editor |

## Karar

Her ölçüt 1–5 puan alır. 1 eksik, 2 belirgin kusurlu, 3 anlaşılır ama düzeltme gerekli, 4 yayın kalitesinde, 5 olağanüstü ve kanıtlı. İç kabul eşiği her başlıkta en az 4 ve sıfır açık kusurdur. Yanlış bilim, deforme karakter, okunmayan metin veya incelenmemiş bölüm varsa onay verme. Puanlar kanal içi değerlendirmedir.

`frames` komutu video özetini ve boş inceleme formunu ilgili kare klasöründe verir. Formu doldurup iş kökünde `visual-preview.json` veya `visual-final.json` olarak kaydet. Her kanıtta gerçek bir kare numarası ve o karede görülen özgül ayrıntıyı yaz. İnceleme tamamlandığında viewed alanlarını güncelle. Karar hazır, düzelt veya eksik olabilir. Kusurları issues listesine aşağıdaki biçimde ekle.

```json
{"time":"00:04.10–00:04.33","owner":"animator","finding":"Bardak hareket ederken parmaklar sabit kalıyor. Kavrama kopuyor.","fix":"El ve bardağı aynı tutuş noktasına bağla.","retest":"123–130 arasındaki karelerde parmak ile cam arasındaki mesafeyi izle."}
```

Yeni sürümü ayrı klasörde tut. Önceki kusurları aynı karelerde sınayıp komşu sahneleri de izle. Her iki rapor kendi videosunun SHA-256 değeriyle eşleşmeli. Teknik denetçi review.md içine ayrı satırda `SHA256: <final dosyasının özeti>` yazar ve en son satırı `Karar: hazır`, `Karar: düzelt` ya da `Karar: eksik` yapar. Teknik ve görsel denetçiler kendi kararlarını yazar.
