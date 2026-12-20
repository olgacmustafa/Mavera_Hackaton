# Adım V7 — hata odaklı özgün anlatım ve dinamik video

## Akış

* ui/adaptive7.js: yanlış yanıtı sayısal ilişkiyle karşılaştırır. Pisagor için doğrudan toplam, karekök öncesi değer ve fark ayrı hipotezlerdir. Diğer sorularda konu hata eşlemesi kaynak verisi ile model beslenir. Kişisel metin için Ollama'ya `personal` görevi gönderilir. Model dönen metin yanılgı, neden, doğru yöntem, benzetme ve kontrol alanlarından oluşur; içerik ekranda escape edilerek gösterilir. Matematiksel hesaplar ayrıca doğrulanmış sorudan veya yeni hesaplanan örnekten gelir.
* teacher.go / ogretmen.py: aynı yerel Qwen çağrısı, farklı görev şemaları. `personal` gerçek serbest öğretim metni, `scene` kısıtlı JSON sahne planı üretir. Ollama'nın internet adresi yoktur; loopback 11434'e bağlanır.
* ui/free7.js: desteklenen serbest soru biçimlerinde tam sayı girdileri parse edilir, güvenli hesap yapılır. Kod çalıştırma/eval yok. Sonuç doğrulanmış adımlara dönüştürülür. Çözüm bankadan alınmaz.
* ui/scenes7.js: modelin tema, sahne türü, animasyon hareketi, başlık, anlatım ve işlem adımı seçimlerini doğrular. Gerekli doğrulanmış adımlar eksik bırakılmaz. İzinli sahne türleri diagram, compare, formula, steps, recap; hareketler reveal, slide, pulse. Yerel plan model bağlantısı yoksa/plan geçersizse açıkça etiketlenir. Reddedilen model ses metni yerine doğrulanmış metin kullanılır; gerçek ve etkin JSON planları gösterilir.
* ui/render.js: her kare Canvas ile çizilir, yerel Piper WAV örnekleri seslendirilir, WebCodecs ile VP8 ve Opus kodlanır, WebM muxer bellekte yeni Blob üretir. Dosya kullanıcı tarafından indirilebilir. Şablon ve çizim bileşenleri programatik, model tarafından seçilen içerik ve düzen dinamiktir; ham video sentezi yapan görsel model değildir.

## Kısıtlar

Qwen 2.5 3B yerel, ayrı indirilir. Tek dil modeli çeşitli görevlerde sıralı kullanılır (Piper ayrı ses modelidir). Modelin pedagojik ve dilsel hataları olabilir. Metin kontrolü sayısal iddiaların bir kısmını sınırlar ama tüm semantik doğruluğu garanti etmez. Doğrulanmış matematik işlemleri ekranda ayrı verilir. Aynı konu için aynı çizim ilkeleri yeniden kullanılabilir. Yeni model senaryosunun farklı olması istenir ama garanti edilmez. Model kapalıyken dahi programatik çözüm/video kullanılabilir. Öğrenci notları uzun süreli veri dosyasına yazılmaz.
