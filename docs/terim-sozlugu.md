# Terim sözlüğü

Bu belge ekranda görünen terimlerin tek kaynağıdır. Kullanıcılar bazı eski terimleri anlamadı. Örneğin bir okur "Geçiş kapısı" sözünü tarihî bir saray kapısı sandı. Bu yüzden kullanıcı yeni terimleri 18 Kasım 2026 Çarşamba günü onayladı.

## Hangi metinlerde geçerli?

Yeni terimler görünen bütün metinlerde kullanılır:

- ekrandaki yazılar ve düğmeler,
- ekran okuyucu etiketleri,
- sayfa ve sekme başlıkları,
- raporlar ve indirilen dosyalar,
- yardım metinleri ve komut paleti,
- bu klasördeki güncel belgeler.

## Eski ve yeni terimler

| Eski terim | Yeni terim | Örnek |
|---|---|---|
| Geçiş kapısı | Hazırlık kontrolü | "Hazırlık kontrolünü aç" |
| Geçiş kararı | Hazırlık kararı | "Hazırlık kararı kaydedildi." |
| Kapı | Kontrol | "Kontrol 6", "beş temel kontrol" |
| Kapı kararı | Kontrol kararı | "Her kontrol kararı bir sürüm kaydeder." |
| Pist | Kasa süresi | "Kasa süresi 8 ay." |
| Devir raporu | Teslim raporu | "Strateje teslim raporu" |
| Doğrulama seviyesi | Kanıt düzeyi | "Kanıt düzeyi 3 / 5" |
| Hesap tutuyor | Hesap tutarlı | 5. düzeyin adı |
| Temel taşları | Temel sorular | "Strateji öncesi 20 temel soru" |

Ekleri elle yazın. Sözcüğü körü körüne değiştirmeyin. Örneğin "kapıyı geçti" sözü "kontrolü geçti" olur. "Geçiş kapısına git" sözü de "Hazırlık kontrolüne git" olur.

## Hedef takibi terimleri

Kullanıcı bu terimleri 19 Kasım 2026 Perşembe günü onayladı. Hedef takibi isteğe bağlı bir katmandır. Kurallar [OKR araştırma raporundadır](okr-arastirma-raporu.md).

| Terim | Anlamı | Örnek |
|---|---|---|
| Hedef takibi | Her 3 ayda hedef koyup her hafta sayı yazma yöntemi | "Hedef takibini aç" |
| Hedef | Ulaşmak istediğiniz durum | "Aylık kartla düzenli müşteri kazanmak." |
| Gösterge | Hedefe ne kadar yaklaştığınızı gösteren sayı | "Ödenen aylık kart sayısı" |
| Başlangıç değeri | Göstergenin bugünkü sayısı | "Başlangıç değeri: 7" |
| Varılacak sayı | Dönem sonunda ulaşmak istediğiniz sayı | "Varılacak sayı: 30" |
| İş | Göstergeyi yükseltmek için yapılan çalışma | "Tezgâhı kur" |
| Haftalık durum | Her hafta göstergenin yeni sayısını yazmak | "Haftalık durumu kaydet" |
| Kesin hedef | Tam ulaşılması beklenen hedef | "Kesin hedefte tam ulaşmak beklenir." |
| Zorlu hedef | Bilerek yüksek konan hedef | "Zorlu hedefte yüzde 70 iyi bir sonuçtur." |

İngilizce "OKR" adı ekranda yalnız bir yerde geçer. Bu yer, "Hedef takibi" kartının açıklamasıdır. "Anahtar sonuç" terimi kullanılmaz. Onun yerine "Gösterge" yazılır.

## Proje terimleri

Kullanıcı bu terimi 19 Kasım 2026 Perşembe günü onayladı. Proje yönetimi modülü bu terimi kullanır.

| Terim | Anlamı | Örnek |
|---|---|---|
| Görev | Projedeki küçük çalışma | "Görev ekle", "Henüz görev yok." |

Projenin çalışmalarına "iş" denmez. "İş" sözü strateji uygulamadaki işlerindir. Örneğin "Ana işler" ve "İlk 90 günün işleri" bu işlerdir. İki sözün ayrı kalması karışıklığı önler.

Adres değişmedi. Görev ekranının adresi yine `/projeler/<proje>/is/<görev>` biçimindedir. Eski bağlantılar çalışmaya devam eder.

`src/data/terimler.test.ts` testi proje modülünü de tarar. Projenin çalışmasına "iş" denirse test başarısız olur.

## Değişmeyen terimler

Kullanıcı şu terimleri olduğu gibi bıraktı:

- Stratej
- Dayanak
- Deneme hakkı

## Değişmeyen anlamlar

Bazı sözcükler başka bir anlam taşır. Bu sözcükler değişmez:

- "Sahte kapı" bir deneme yöntemidir. Henüz olmayan ürün için sayfa açılır.
- Karar 8'deki "devir" işin başka birine devridir. Örneğin "Devir ve kapanış" başlığı kalır.
- "Belirsizlik seviyesi" kanıt düzeyi değildir. Bu ad da kalır.
- Yöntem kitaplığındaki "kapı" gerçek kapıdır. Bu metinler `src/data/models.json` dosyasındadır.
- Kod denetimindeki "kapı" ürün kontrolü değildir. Örneğin "arayüz kapısı" ve "CSS mimari kapısı" adları kalır. Ayrıntı [kalite kapıları belgesindedir](kalite-kapilari.md).

## Kodda ne değişmez?

Kayıtlı planlar çalışmaya devam etmelidir. Bu yüzden şu adlar değişmez:

- kod adları, örneğin `gate` ve `HANDOFF_TITLE`,
- dosya adları, örneğin `devir.spec.ts`,
- adresler, örneğin `/gecis` ve `/devir`,
- kayıt alanları, örneğin `pist` ölçütünün anahtarı.

Eski kayıtlarda eski sürüm adı kalabilir. Örneğin eski bir sürümün adı "Geçiş kapısı: Planlamaya hazır" olabilir. Yazılım bu adları değiştirmez.

## Tarihsel belgeler

Belge haritasında "Tarihsel" yazan belgeler eski terimleri kullanır. Bu belgeler bir karar anını kaydeder. Bu yüzden değiştirilmez. Analiz raporları ve QA kanıtları da yazıldıkları günün terimlerini korur.

## Yöntem kökeni terimleri

Bu terimler yöntem kartında ve yöntem panelinde aynı anlamı taşır.

| Terim | Anlamı |
|---|---|
| Bu yöntem nereden geliyor? | Kaynağı, kanıtı ve eleştiriyi gösteren bölümün adı |
| Kaynak eser | Yöntemle ilişkisi belirlenen kitap, makale veya rehber |
| Eserin yazarı | Yalnız yayımlanmış eserin yazarı |
| Yayın yılı | Gösterilen kaynağın yılı. Yöntemin ilk ortaya çıktığı yıl olmayabilir. |
| Akademik | Araştırma veya bilimsel kuram kaynağı |
| Standart | Yetkili kuruluşun yayımladığı standart |
| Uygulayıcı | İş kitabı, meslek yazısı veya uygulama rehberi |
| Kanıt gücü | Yöntemin etkisini destekleyen araştırmanın gücü |
| Güçlü | Rapor, rastgele deney veya araştırmaları birleştiren çalışma buldu. |
| Orta | Rapor, sınırlamaları olan geniş bir çalışma buldu. |
| Zayıf | Raporun desteği vaka ve deneyimle sınırlı kaldı. |
| Belirsiz | Kanıt değerlendirilmedi, kaynak doğrulanmadı veya çalışmalar birbirini tutmadı. |
| Ana eleştiri | Yöntemin sınırını anlatan tek kısa cümle |
| Kaynak bilgisi doğrulandı. | Eser, yazar, yıl ve yöntemle ilişkisi kontrol edildi. |
| Kaynak bilgisi doğrulanmadı. | Kaynak kaydının doğrulaması tamamlanmadı. |
| Kaynak kaydını aç | Kontrol edilen yayına veya yayın kaydına giden bağlantı |

"Doğrulandı" sözü yöntemin etkili olduğunu söylemez.
Ekran bu ayrımı ayrıca açıklar.
Eseri belirsiz kayıtta kaynak satırları görünmez. Ekran "Bu yöntemin kaynağını henüz bulamadık." notunu gösterir.
Rapordaki "Karışık" düzeyinin açıklaması ekranda korunur.
Açıklama şudur: "Araştırmaların sonuçları birbirini tutmuyor."

## Test

`src/data/terimler.test.ts` testi eski terimleri arar. Test `src` klasörünü ve `index.html` dosyasını tarar. Yorumlara bakmaz. Görünen metinde eski terim kalırsa test başarısız olur.
