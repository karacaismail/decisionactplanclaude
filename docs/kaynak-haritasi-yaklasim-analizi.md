# Kaynak haritasındaki yaklaşımlar ürüne nasıl yarar?

Belge 20 Kasım 2026 Cuma günü yazıldı. Ürün sahibi aynı gün sekiz önerinin hepsini onayladı. Önerilen sıra da onaylandı. Her önerinin durumu kendi başlığının altında yazar.

İncelenen metnin adı "Stratejik Yönetim Yazılımı İçin Akademik ve Kurumsal Kaynak Haritası"dır. Ürün sahibi bu metni 16 Kasım 2026 Pazartesi günü verdi. Metin 170 kaynak, 15 düşünce okulu ve bir veri modeli önerir.

## 1. Kısa cevap

Metindeki yaklaşımların çoğu üründe zaten var. Örneğin teşhis, vazgeçiş, ön ölüm analizi ve karşı görüş kodda durur.

Üründe eksik olan asıl şey bağlardır. Bir işin hangi seçime hizmet ettiği her zaman görünmüyor. Bir riskin hangi hedefi etkilediği de görünmüyor.

Bu belge sekiz ek önerir. Ekler ürünün temel kuralını bozmaz. Yazılım yine yol seçmez. Yazılım yalnız eksik bağı gösterir ve soru sorar.

Metnin bazı parçaları ürüne alınmamalıdır. Örneğin 19 halkalı veri modeli ürünün üç ana kümesini değiştirir. Bu parçalar 7. bölümde gerekçesiyle durur.

## 2. Değerlendirmede kullanılan ölçütler

Her yaklaşım altı soruyla değerlendirildi:

1. Yaklaşım "Yazılım yol seçmez" kuralını koruyor mu?
2. Yaklaşım 50 ile 499 çalışanlı aile şirketi üreticisine yarıyor mu?
3. Yaklaşım telefonda kullanılabilir mi?
4. Yaklaşım sunucusuz, yerel veriyle çalışabilir mi?
5. Yaklaşım ana küme kuralını bozuyor mu? Kural [süreç haritasının](surec-haritasi.md) 1. bölümündedir.
6. Yaklaşımın dayanağı doğrulanabilir mi?

Bir yaklaşım 1. ya da 5. soruda geçemezse ürüne alınmaz.

## 3. Üründe zaten olanlar

Aşağıdaki yaklaşımlar üründe vardır. Bunlar için yeni iş gerekmez.

| Yaklaşım | Kaynak | Üründe nerede? |
|---|---|---|
| Teşhis, yol gösteren ilke, tutarlı eylem | Rumelt, 2011 | 2.1 Teşhis ve 2.5 Ana hamleler |
| Seçim ve vazgeçiş | Porter, 1996 | 2.4 Seçim ve vazgeçiş |
| Nerede oynanır, nasıl kazanılır | Lafley ve Martin, 2013 | 2.4 adımındaki saha ve kazanma hedefi |
| Ne doğru olmalı? | Lafley ve Martin, 2013 | 2.3 Sınama ve başarı koşulları |
| Ön ölüm analizi | Klein, 2007 | Adım 17 "Risk ve ön ölüm analizi" |
| Karşı görüş | Kahneman, Lovallo ve Sibony, 2011 | Karar kaydındaki karşı görüş alanı |
| Kararı yeniden açma koşulu | Kaynak metnin karar kaydı önerisi | Karar kaydındaki "yeniden açma" alanı |
| Geri dönülemez taahhüt | Ghemawat, 1991 | Adım 17 "Geri dönülemez kararlar" |
| Rakip tepkisi | Schelling, 1960 | Adım 18 "Rakip tepkisi" |
| Kaynak ve güçlü yön sınaması | Barney, 1991 | Adım 12 "Güçlü yönler" |
| Darboğaz | Goldratt, 1984 | Adım 12 "Darboğaz" |
| Karar hakları | Fama ve Jensen, 1983 | Adım 03 "Karar hakları" |
| Tek ve çift döngülü öğrenme | Argyris ve Schön, 1978 | 3.5 adımındaki "Düzelt" ve "Yeniden aç" kararları |
| Az sayıda temel hedef | OKR yöntemi ve OECD, 2024 (p54-s018) | Hedef takibi. En çok 3 hedef ve 5 gösterge vardır. |

## 4. Önerilen sekiz ek

Ekler faydaya göre sıralandı. İlk dört ek OECD rehberiyle doğrudan bağlıdır. OECD birim kimlikleri [OECD bulgu belgesinde](oecd-kit-rehberi-bulgulari.md) açıklanır.

İş büyüklüğü üç düzeyde yazıldı. "Küçük" bir alan ya da bir soru ekler. "Orta" bir kural ya da birkaç ekran değiştirir. "Büyük" veri modelini değiştirir.

### Öneri 1. Bağ denetimi

**Durum.** Uygulandı. İki bağ için yeni alan gerekti. 3.2 adımındaki iş artık bir ana hamle seçer. 3.1 adımındaki hedef artık bir sorumlu yazar. Hedefin kaynağı 3.3 adımındaki kaynak satırlarından okunur.

**Ne yapılır?** Yazılım strateji zincirindeki eksik bağları listeler. Yazılım beş eksik bağı arar:

1. Hiçbir seçime hizmet etmeyen ana hamle.
2. Hiçbir ana hamleye bağlanmayan iş.
3. Hiçbir hedefe bağlanmayan gösterge.
4. Sorumlusu ya da kaynağı olmayan hedef.
5. Hiçbir hedefi ya da varsayımı etkilemeyen risk.

Vazgeçiş bu listede yoktur. 2.4 adımı vazgeçişi zaten zorunlu tutar.

**Yazılım neyi yapmaz?** Yazılım bağı kendisi kurmaz. Yazılım bağın yanlış olduğuna da karar vermez. Bağı kullanıcı kurar.

**Neden?** OECD rehberi kurulun göstergeleri ve ana riskleri stratejiyle birlikte kurmasını ister (p64-s012). Rehber az sayıda temel hedefi ve hedefler arasındaki ödünleşimi açıklamayı da ister (p54-s018). Kaplan ve Norton strateji haritasında hedefleri neden ve sonuç bağıyla kurar. Porter seçimin bir vazgeçişle birlikte geldiğini söyler.

**Nerede?** "Strateji uygulama" ekranında bir liste olarak durur. Hiçbir kontrolü durdurmaz.

**İlişkili not.** [Geliştirme karar notlarının](gelistirme-karar-notlari.md) 2. notu aynı yöne gider. Not 2 işi istenen sonuca bağlar. Bu öneri Not 2'nin kapsamını genişletir.

**İş büyüklüğü.** Orta.

### Öneri 2. Sahip beklentisi kartı

**Durum.** Uygulandı. Kart Adım 02'de isteğe bağlı bir bölümdür. Adım 02 ile Adım 01 karşılaştırıldı. 3. soru iki alanla örtüşür. Bu alanlar Adım 01'deki kırmızı çizgiler ve Adım 02'deki durdurma kurallarıdır. Kart bu soruyu yeniden sormaz. Kart bu iki alanı gösterir. Öteki dört soru yeni alandır.

**Ne yapılır?** Şirketin sahipleri beklentilerini yazar. Aile şirketinde sahip aile ya da ortaklardır. Kart beş soru sorar:

1. Sahipler yıllık ne kadar kâr payı bekliyor?
2. Şirket en çok ne kadar borçlanabilir?
3. Sahipler hangi riski kabul etmez?
4. Sahipler hangi işi hiçbir koşulda satmaz?
5. Sahiplerin çevre ve toplum beklentisi nedir?

**Neden?** OECD rehberi sahibin beklentilerini açıkça koymasını ister. Bu beklentiler mali hedefi, sermaye yapısını, risk sınırını ve sürdürülebilirliği kapsar (p37-s020). Getiri hedefi şirketin risk durumunu yansıtmalıdır (p47-s013). Aile şirketinde aile bu beklentileri çoğu zaman yazmaz. Sonra yönetim ile aile arasında anlaşmazlık çıkar. Jensen ve Meckling bu sorunu vekâlet sorunu olarak anlatır.

**Nerede?** Karar 1'in içinde durur. Adım 02 "Başarı tanımı, durdurma kuralları ve kaynak sınırı" adımına yakındır. Uygulamadan önce iki adımın alanları karşılaştırılır. Aynı soru iki yerde sorulmaz.

**İş büyüklüğü.** Orta.

### Öneri 3. Gözden geçiren kurul

**Durum.** Uygulandı.

**Ne yapılır?** Karar hakları tablosuna bir sütun eklenir. Sütunun adı "Gözden geçiren"dir. Örneğin yönetim kurulu, aile konseyi ya da belediye meclisi bu sütuna yazılır.

**Yazılım neyi yapmaz?** Gözden geçiren kişi karar vermez. Karar sahibi yine seçer ve kaydeder.

**Neden?** OECD rehberi kurulun stratejiyi gözden geçirmesini ve yön vermesini ister (p64-s009). Rehber kurul gözetimi, riski yöneten kişiler ve bağımsız güvence arasında görev ayrımı da ister (p58-s017). ISO 37000:2021 yöneten kurulun rolünü ayrıca tanımlar.

**Nerede?** Adım 03 "Karar hakları" tablosunda durur.

**İş büyüklüğü.** Küçük.

### Öneri 4. Riski hedefe ve varsayıma bağlama

**Durum.** Uygulandı. Risk tablosu Adım 17'dedir. Hedef sonra 3.1 adımında yazılır. Bu yüzden Adım 17'de risk yalnız bir varsayıma ya da bir yol adayına bağlanır. Hedef ile risk bağı 3.1 adımında kurulur. Hedef "Bu hedefi hangi riskler etkiler?" diye sorar. Seçim risk tablosundan gelir.

**Ne yapılır?** Risk tablosunun her satırına bir soru eklenir: "Bu risk neyi etkiler?" Kullanıcı bir hedef, bir varsayım ya da bir yol seçer. 3.5 adımında bağlı riskler görünür.

**Neden?** OECD rehberi risk yönetimini hedeflere ulaşmanın parçası sayar (p58-s011). Önemli riskler raporlanmazsa yanlış stratejik kararlar verilebilir (p56-s017, p56-s018). ISO 31000:2018 ve COSO ERM 2017 riski strateji belirlemeyle birlikte ele alır.

**Nerede?** Adım 17 "Risk tablosu" ve 3.5 adımı.

**İş büyüklüğü.** Orta.

### Öneri 5. Karar kaydına güven düzeyi ve bakış tarihi

**Durum.** Uygulandı.

**Ne yapılır?** Karar kaydına iki alan eklenir:

1. "Bu karardan ne kadar eminsiniz?" Üç cevap vardır: "Eminim", "Kısmen eminim" ve "Emin değilim".
2. "Bu karara ne zaman yeniden bakılacak?" Kullanıcı bir tarih yazar.

Bakış tarihi gelince yazılım kararı listede gösterir. Yazılım kararı değiştirmez.

**Neden?** Tetlock ve Gardner güven düzeyini yazmanın tahminleri iyileştirdiğini gösterir. Sonradan güven ile sonuç karşılaştırılabilir.

**Dikkat.** İnceleme aralığı henüz seçilmedi. Bu konu [geliştirme karar notlarının](gelistirme-karar-notlari.md) 1. açık sorusudur. Bu öneri sabit aralık koymaz. Tarihi kullanıcı yazar.

**İş büyüklüğü.** Küçük.

### Öneri 6. Plan ile gerçekleşenin ayrımı

**Durum.** Uygulandı.

**Ne yapılır?** 3.5 adımına iki liste eklenir:

1. "Planda yoktu ama ortaya çıktı." Örneğin yeni bir müşteri grubu kendiliğinden geldi.
2. "Planda vardı ama bıraktık." Örneğin bir ana hamle durduruldu.

Her satırda "Neden?" sorusu vardır.

**Neden?** Mintzberg ve Waters 1985'te planlanan strateji ile gerçekleşen stratejinin farklı olduğunu gösterdi. Bu iki liste öğrenmeyi kayda geçirir.

**İş büyüklüğü.** Küçük.

### Öneri 7. Keşif ve mevcut işi güçlendirme etiketi

**Durum.** Uygulandı.

**Ne yapılır?** 2.5 adımındaki her ana hamleye bir etiket eklenir. Etiketin iki değeri vardır: "Mevcut işi güçlendirir" ve "Yeni alan dener". Yazılım iki etiketin sayısını gösterir.

**Yazılım neyi yapmaz?** Yazılım doğru oranı söylemez. Oranı karar sahibi değerlendirir.

**Neden?** March 1991'de bir sorunu gösterdi. Kısa vadede mevcut işi güçlendirmek daha hızlı ödül getirir. Bu yüzden yeni alan arayışı zamanla söner.

**İş büyüklüğü.** Küçük.

### Öneri 8. Yöntem kökeni

**Ne yapılır?** Yöntem kataloğundaki 128 yöntemin her birine beş bilgi eklenir:

1. Kaynak eser ve yazarı.
2. Yayın yılı.
3. Kaynağın türü. Tür "akademik", "standart" ya da "uygulayıcı" olur.
4. Kanıt gücü.
5. Ana eleştiri.

Yöntem kartında "Bu yöntem nereden geliyor?" bölümü görünür.

**Neden?** Kaynak metnin ana ilkesi budur: akademik kuram ile standart aynı türden sayılmamalıdır. [Güvenilir strateji yöntemleri raporu](<../reports/Güvenilir strateji yöntemleri.md>) 17 çerçevenin kanıt gücünü zaten yazdı. Bu öneri o işi bütün kataloğa yayar.

**Lisans kuralı.** ISO standartlarının metni ücretlidir ve telifle korunur. Katalog yalnız standardın adını ve numarasını taşır. Standardın maddeleri kopyalanmaz. OECD rehberi ise CC BY 4.0 lisanslıdır. Bu rehberden atıfla uyarlama yapılabilir.

**İş büyüklüğü.** Orta. İşin çoğu içerik yazımıdır.

## 5. Önerilen sıra

Ekler bu sırayla yapılabilir:

1. Öneri 3 ve Öneri 5. İkisi de küçüktür. İkisi de mevcut tabloya alan ekler.
2. Öneri 6 ve Öneri 7. İkisi de küçüktür.
3. Öneri 2 ve Öneri 4. İkisi de veri bağı kurar.
4. Öneri 1. Bağ denetimi önceki bağlara dayanır.
5. Öneri 8. Bu iş içerik yazımıdır ve ayrı yürüyebilir.

Her ek önce başarısız olan bir testle başlar. Sonra kod yazılır.

## 6. Ertelenen yaklaşımlar

Bu yaklaşımlar yararlıdır. Ama bugün ürüne alınmamalıdır.

| Yaklaşım | Neden ertelendi? | Ne zaman bakılır? |
|---|---|---|
| Kamu değeri ve kamu hizmeti yükümlülüğü | Kamu kurumları ikincil hedeftir. | Belediye denemesi başlayınca |
| Dört başlıklı açıklama raporu | IFRS S1 ve S2 bu dört başlığı kullanır. İlk müşteriye uygulanıp uygulanmadığı doğrulanmadı. | Türkiye sürdürülebilirlik raporlama yükümlülüğü doğrulanınca |
| Bilgi grafı | Sunucu gerektirir. Ürün bugün sunucusuzdur. | Frappe 16 sunucu sürümüyle |
| Geri besleme ve gecikme nesneleri | Sistem düşüncesi değerlidir. Ama telefonda zor kullanılır. | Bağ denetimi oturduktan sonra |
| Dinamik yetenekler | 2.5 adımı gerekli yetkinliği zaten sorar. | Öneri 7 uygulandıktan sonra |

## 7. Ürüne alınmaması önerilenler

1. **19 halkalı veri modeli.** Model ürünün üç ana kümesini değiştirir. Ana küme kuralı bunu engeller.
2. **170 kaynaklık kataloğun uygulamaya gömülmesi.** Katalog bir belge olarak kalmalıdır. Uygulama yalnız kullandığı yöntemlerin kökenini taşır.
3. **Askeri strateji ve oyun kuramının ayrı nesneleri.** Rakip tepkisi ve taahhüt üründe zaten var. Ayrı nesneler telefon ekranını kalabalık yapar.
4. **Popüler iş kitapları ve anı kitapları.** Kaynak metin de bunları çekirdeğe almıyor.
5. **ISO standartlarının metinleri.** Bu metinler telifle korunur.

## 8. Kaynak metindeki doğrulama sorunları

Kaynak metin ürüne aktarılmadan önce dört sorun çözülmelidir.

1. **Atıf işaretleri bozuk.** Metindeki atıf işaretleri bağlantı taşımıyor. Hangi iddianın hangi kaynaktan geldiği bu yüzden izlenemiyor.
2. **Doğrulanmamış yeni sürümler.** Metin bazı yeni sürümlerden söz ediyor. Örnekler ISO 9001:2026, ISO 30414:2025 ve PMBOK'un 8. baskısıdır. Bu bilgiler bu incelemede doğrulanmadı. Ürüne girmeden önce yayımlayanın sitesinden doğrulanmalıdır.
3. **Yazar adı karışıklığı.** Metin üç benzer adı doğru biçimde ayırıyor. Bu ayrım kaynak kaydında korunmalıdır.
4. **Tek kaynaklı iddialar.** Metindeki "doğrulandı" notları tek bir aramaya dayanıyor. Asıl eser okunmadan iddia ürüne yazılmamalıdır.

## 9. Ürün sahibine sorulan kararlar

1. Sekiz önerinin hangileri uygulansın?
2. Uygulama 5. bölümdeki sırayla mı yapılsın?
3. Ertelenen yaklaşımlar 6. bölümdeki gibi mi kalsın?

Onay gelmeden kod değişmez.

## Denetim notu

- Belge kaynak metnin 331 satırının hepsi okunarak yazıldı.
- Üründeki karşılıklar `src/data/steps` klasöründen, `src/engine` klasöründen ve [süreç haritasından](surec-haritasi.md) doğrulandı.
- OECD birim kimlikleri `.oecd-calisma/corpus/units.jsonl` dosyasından doğrulandı. Bu dosya depoda değildir. Kimlikler [OECD kaynak haritasında](oecd-kaynak-haritasi.md) da geçer.
- Kaynak metindeki akademik eserlerin asıl metni bu incelemede okunmadı.
- Gerçek okurla denenmedi.
