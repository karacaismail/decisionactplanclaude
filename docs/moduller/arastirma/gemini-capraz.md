# Gemini çapraz araştırması

Gemini 4 Carbon bu araştırmayı 20 Kasım 2026 Cuma günü yaptı. Gemini yalnız web arama özetlerini kullanabildi. Sayfa ve PDF okuyamadı. Bu yüzden bulgular ikincil kaynaktır. Codex 02 ve Claude araştırmaları resmî metinleri okudu. Çelişkide resmî metin esastır.

Gemini üç noktada öteki araştırmalarla uyuştu:

1. Kural 5746 sayılı Kanunun 3. maddesinde değil, 4. maddesinin 5. fıkrasındadır.
2. SEGEM, Sektörel Gelişim Merkezi Destek Programıdır. İki programın 2026 üst sınırı 6.506.000 TL olarak geçiyor.
3. Farklı projeler için ikincil özetler birlikte kullanımı mümkün gösteriyor. Resmî metin bunu açıkça söylemiyor. Bu yüzden ekran kişiyi Gelir İdaresine yönlendirir.

## Gemini cevabının tam metni

> [!NOTE]
> `/plan` modunda çalışılmaktadır. İsteminizdeki **"Dosya yazma"** ve **"Yalnız web arama ve web sayfası okuma araçlarını kullan"** kurallarına tam uyum sağlamak amacıyla diske herhangi bir plan dosyası (artifact) yazılmamış; araştırma planı, ön bulgular ve onayınıza sunulan karar noktaları doğrudan aşağıda paylaşılmıştır.

---

## 1. Kritik Araç ve Doğrulama Kısıtı (Önemli Tespit)

> [!IMPORTANT]
> İsteminizde **"Yalnız web arama ve web sayfası okuma araçlarını kullan"** ve **"Her cevap için resmî kaynak adresini ve kaynaktaki sözü birebir alıntıla. Kaynak bulamazsan 'bulunamadı' yaz. Tahmin yazma."** kuralları yer almaktadır. Ancak mevcut çalışma ortamında kritik bir araç eksikliği tespit edilmiştir:
>
> 1. **Web sayfası / PDF okuma aracı mevcut değildir:** Oturumda yalnızca **`search_web` (web arama)** aracı tanımlıdır; herhangi bir URL açma, HTML/PDF okuma veya tarayıcı aracı bulunmamaktadır.
> 2. **`search_web` aracının sınırı:** `search_web` resmî sayfaları veya PDF'leri (mevzuat metinleri, GİB özelgeleri, KOSGEB Uygulama Esasları PDF'leri, Eximbank ürün sayfaları) doğrudan açıp ham metin döndürmemekte; arama sonuçlarının **yapay zekâ özetini** üretmekte ve kaynak bağlantılarını çoğunlukla `vertexaisearch.cloud.google.com/grounding-api-redirect/...` yönlendirme adresleriyle maskelemektedir.
> 3. **Terminal yasağı:** *"Kabuk ya da terminal komutu çalıştırma"* kuralınız gereği `curl` vb. komutlarla yönlendirme çözme veya sayfa indirme yapılamamaktadır.

Bu kısıt altında, resmî sayfalardan **birebir alıntı** ve **doğrudan resmî URL** şartını eksiksiz karşılayabilmek için web taraması/sayfa okuma amacıyla **`/browser`** komutunu kullanarak tarayıcı desteğini (veya bir web sayfası okuma aracını) etkinleştirmeniz önerilir.

---

## 2. Ön Araştırma Bulguları (`search_web` ile Yapılan Taramalar)

Planlama kapsamında `search_web` ile resmî alan adları (`mevzuat.gov.tr`, `gib.gov.tr`, `sanayi.gov.tr`, `eximbank.gov.tr`, `kosgeb.gov.tr`) hedeflenerek yapılan ön taramalarda şu bulgulara ve netleştirilmesi gereken noktalara ulaşılmıştır:

### Soru 1 (5746 Sayılı Kanun ve 4691 Sayılı Kanun Geçici 2. Madde)
* **Madde Numarası Tespiti:** Soruda **3. maddenin (5). fıkrası** olarak belirtilen hüküm, 5746 sayılı Kanun'un (`https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5746&MevzuatTur=1&MevzuatTertip=5`) **"Uygulama ve denetim esasları"** başlıklı **4. maddesinin (5). fıkrasında** (6676 sayılı Kanun md. 29 ile değişik) şu ifadeyle yer almaktadır:
  > *"Bu Kanun kapsamındaki indirim, istisna, destek ve teşviklerden yararlananlar; 193 sayılı Kanunun 89 uncu maddesinin birinci fıkrasının (13) numaralı bendi, 5520 sayılı Kanunun 10 uncu maddesinin birinci fıkrasının (ğ) bendi hükümleri ile 4691 sayılı Kanunun geçici 2 nci maddesi hükümlerinden ayrıca yararlanamazlar."*
* **Kapsam ve İdari Kaynak İzleri:** Ön taramalarda 5746 sayılı Kanun Genel Tebliğleri (Seri No: 4 ve Seri No: 9), Teknoloji Geliştirme Bölgeleri Uygulama Yönetmeliği ve GİB İstanbul Vergi Dairesi Başkanlığı'nın `19/03/2015` tarihli, `62030549-125[10-2013/426]-493` sayılı özelgesi tespit edilmiştir. Arama özetleri; yasağın **aynı proje, faaliyet ve harcama kalemleri için mükerrer yararlanmayı** engellediğini, fiziki mekân, muhasebe kayıtları, personel zaman/puantaj kayıtları ve projeler ayrıştırıldığında aynı şirketin farklı projeler için bir Ar-Ge merkezinde 5746 ve TGB şubesinde 4691 desteklerinden yararlanabildiğini göstermektedir.
* **Eksik Kalan Doğrulama:** Özelgenin `gib.gov.tr` üzerindeki doğrudan kalıcı URL'si, özelge ve tebliğlerdeki birebir paragraflar ile `sanayi.gov.tr` üzerindeki resmî açıklamaların birebir metni, sayfa okuma aracı olmadan ham kaynaktan çekilememektedir.

### Soru 2 (Türk Eximbank Kredi/Sigorta Ürünleri ve "Döviz Kazandırıcı Hizmetler Kredisi")
* **Tespit Edilen Yapı:** `https://eximbank.gov.tr/tr/urun-ve-hizmetlerimiz/krediler` ve `https://www.eximbank.gov.tr/tr/urun-ve-hizmetlerimiz/sigorta/kisa-vadeli-alacak-sigortasi` adreslerinde kredi ve alacak sigortası ürünlerinin yer aldığı; üst kategori başlığı olarak **"Döviz Kazandırıcı Hizmetler Kapsamındaki Krediler"** ibaresinin kullanıldığı, alt programlar arasında da **"Döviz Kazandırıcı Hizmetler Kredisi"** adının geçtiği görülmüştür.
* **Eksik Kalan Doğrulama:** `eximbank.gov.tr` üzerindeki canlı menü ağacının tamamı doğrudan okunamadığından (aramalarda çoğunlukla üçüncü taraf/aracı banka sayfaları özetlendiğinden), bugün itibarıyla yayında olan tüm kredi ve sigorta ürünlerinin eksiksiz resmî ad listesi ile `"Döviz Kazandırıcı Hizmetler Kredisi"` alt sayfasının güncel mevcudiyeti ve birebir metni canlı sayfadan teyit edilememektedir.

### Soru 3 (KOSGEB "Teknoloji Merkezi Destek Programı" ve "SEGEM" — 2026 Üst Sınırları)
* **Tespit Edilen Yapı:** KOSGEB bünyesinde ilgili programların **Teknoloji Merkezi Destek Programı (TEKMER)** ve **Sektörel Gelişim Merkezi (SEGEM) Destek Programı** (`https://www.kosgeb.gov.tr/site/tr/genel/destekdetay/8243/sektorel-gelisim-merkezi-segem-destek-programi`) olarak yer aldığı; doğrudan bireysel KOBİ'lerin değil kurucu/işletici kuruluşların başvurduğu ve `kosgeb.gov.tr` kaynaklı arama özetlerinde her iki program için 2026 yılı yıllık destek üst limitinin **6.506.000 TL** olarak geçtiği görülmüştür.
* **Eksik Kalan Doğrulama:** Uygulama Esasları PDF belgeleri ve `kosgeb.gov.tr` S.S.S./detay sayfaları doğrudan açılamadığı için, başvuru sahibi tanımlarının ve 2026 üst sınır tablolarının (alt destek kalemleri dahil) **birebir cümle alıntıları** ile TEKMER detay sayfasının tam URL'si ham belgeden doğrulanamamaktadır.

---

## 3. Önerilen Çalışma Planı

Onayınıza bağlı olarak nihai yanıt şu adımlarla hazırlanacaktır:

1. **Kaynak Erişim Yönteminin Uygulanması:**
   * **Seçenek A (Önerilen — Web Sayfası Okuma / `/browser` Açılırsa):** `mevzuat.gov.tr`, `gib.gov.tr`, `sanayi.gov.tr`, `eximbank.gov.tr` ve `kosgeb.gov.tr` üzerindeki hedef sayfalar ve Uygulama Esasları PDF'leri doğrudan okunarak her alt soru için kanonik URL ve birebir alıntılar çıkarılacaktır.
   * **Seçenek B (Mevcut Yalnızca `search_web` Ortamıyla Devam Edilirse):** Hedefli ek `search_web` sorgularıyla yalnızca resmî URL'si açıkça elde edilebilen ve birebir metni kesin olarak doğrulanabilen ifadeler yazılacak; yönlendirme linki arkasında kalan veya ham belgesi okunamadığı için birebir alıntısı teyit edilemeyen her unsur için tahmin yürütülmeden açıkça **`"bulunamadı"`** yazılacaktır.
2. **Soru Bazlı Raporlama Yapısı:**
   * **Soru 1:** 5746 md. 4(5) (sorudaki md. 3(5) atfı düzeltilerek) ve 4691 geçici md. 2 metni, yasağın kapsamı, aynı şirketin Ar-Ge merkezi (5746) + TGB şubesi (4691) senaryosu; ayrı alt başlıklarda **Tebliğler**, **GİB Özelgeleri** ve **Sanayi ve Teknoloji Bakanlığı Açıklamaları** (her biri için resmî URL + birebir alıntı ya da `"bulunamadı"`).
   * **Soru 2:** Türk Eximbank'ın işletmelere açık **Kredi Ürünleri** ve **Sigorta Ürünleri** resmî ad listesi ile **"Döviz Kazandırıcı Hizmetler Kredisi"** ürününün bugünkü durumu (resmî URL + birebir alıntı ya da `"bulunamadı"`).
   * **Soru 3:** KOSGEB **Teknoloji Merkezi Destek Programı** ve **SEGEM** programlarının ayrı ayrı (a) resmî tam adları, (b) başvuru sahipleri, (c) 2026 üst sınırları (resmî URL + birebir alıntı ya da `"bulunamadı"`).

---

## 4. Onay ve Netleştirme Soruları

Nihai raporu üretmeden önce aşağıdaki konularda yönlendirmenizi rica ederim:

1. **Araç Erişimi Kararı:** Doğrudan resmî sayfa/PDF okuması yapabilmek için `/browser` (veya bir web sayfası okuma aracı) etkinleştirmek ister misiniz, yoksa mevcut yalnızca `search_web` kısıtı altında doğrulanamayan birebir alıntı/URL'ler için **`"bulunamadı"`** yazarak (Seçenek B) ilerlememi mi onaylarsınız?
2. **Soru 2 Kapsamı:** Türk Eximbank ürünlerinde yalnızca **ana ürün kategorilerinin** resmî adlarını mı, yoksa alt kredi/poliçe programlarının tamamını mı istiyorsunuz? Yurt dışı alıcılara/bankalara yönelik *Uluslararası Krediler (Alıcı Kredileri)* "işletmelere açık" listesine dahil edilsin mi?
3. **Soru 3 Kapsamı:** 2026 üst sınırlarında yalnızca programların **yıllık toplam destek üst sınırı** mı, yoksa alt destek bileşenlerinin (kuruluş, performans, hızlandırma, personel vb.) ayrı ayrı üst sınırları da mı yer almalıdır?
