# Destek kataloğunda eksik veriler

Araştırma kesiti 21 Kasım 2026 Cumartesi.

46 kayıt içinde `bilinmiyor` durumundaki 143 alan incelendi. 27 alana kaynaklı bilgi bulundu. 116 alan bilinmiyor olarak kaldı. 21 ek bulgu, bir aşamanın süresini veya belli bir koşuldaki tutarı açıklıyor. [Alanlar, alıntılar ve kaynaklar](eksik-veriler.json).

| Alan | Kaynaklı | Bilinmiyor |
| --- | ---: | ---: |
| `sure.degerlendirme` | 0 | 39 |
| `sure.ilkOdeme` | 0 | 46 |
| `tutar.tavanTL` | 5 | 30 |
| `odemeBicimi` | 7 | 0 |
| `tutar.metin` | 15 | 1 |

## Kayıt değişiklikleri

- Türk Eximbank, Reeskont Kredisi ile ihracatçıları ve döviz kazandırıcı hizmet sunan firmaları finanse eder. `eximbank` kaydı için **Türk Eximbank Reeskont Kredisi** adı önerilir. Banka kredi tahsisini firma bazında yapar. [Türk Eximbank Reeskont Kredisi](https://www.eximbank.gov.tr/tr/urun-ve-hizmetlerimiz/krediler/kisa-vadeli-ihracat-kredileri/reeskont-kredisi).
- **Kısa Vadeli Alacak Sigortası** ayrı bir kayıt olarak önerilir. Sigorta, kısa vadeli ihracat alacaklarını ticari ve politik risklere karşı güvenceye alır. Ürün dizininde ayrıca 12 kredi ve sigorta ürününün bağlantısı bulunur. [Türk Eximbank ürün dizini](eksik-veriler.json).
- **Teknoloji Merkezi Destek Programı** teknoloji merkezinin kuruluşunu, performansını ve hızlandırma faaliyetlerini destekler. KOSGEB, başvuran ve gider koşullarını bileşene göre belirler. KOSGEB 2026 yılı için her bileşene yıllık 6.506.000 TRY sınırı uygular. [KOSGEB Teknoloji Merkezi Destek Programı](https://www.kosgeb.gov.tr/site/tr/genel/detay/9297/teknoloji-merkezi-destek-programi).
- **Sektörel Gelişim Merkezi (SEGEM) Destek Programı** işletici kuruluşlara yöneliktir. KOSGEB, uygun model fabrikalar ile sektörel merkezlerin program kapsamındaki giderlerini destekler. KOSGEB 2026 yılı için işletici kuruluş başına yıllık 6.506.000 TRY sınırı uygular. [KOSGEB SEGEM Destek Programı](https://www.kosgeb.gov.tr/site/tr/genel/destekdetay/9327/sektorel-gelisim-merkezi-segem-destek-programi).

## Para birimleri

Katalogda dört kayıtta sekiz döviz tutarı bulunur. Tutarların para birimi ve kapsamı JSON dosyasındadır. [Para birimi önerileri](eksik-veriler.json).

| Kayıt | Para birimi | Tutarın kapsamı |
| --- | --- | --- |
| `eureka1709` | EUR | Türk ortak için 600.000 EUR ve ortaklı başvuru için 850.000 EUR proje bütçesi |
| `eic` | EUR | Katalogda 2.500.000 EUR hibe ve 1.000.000–10.000.000 EUR yatırım aralığı |
| `tb10962Marka` | USD | Son üç takvim yılı için yıllık ortalama 1.500.000 USD gelir eşiği |
| `hit30` | USD | HIT-Çip için 5.000.000.000 USD ve HIT-Ar-Ge için 1.000.000.000 USD çağrı bütçesi |

EIC'nin 2027 çalışma programı standart hibe tavanını 2.499.999 EUR olarak belirler. Program, gerekçeli karma finansman başvurularında daha yüksek hibe öngörebilir. [Avrupa Yenilik Konseyi çalışma programı](https://eic.ec.europa.eu/document/download/ed9ab103-1ffb-4d5f-a6ad-168ac3b36900_en?filename=EIC-2027-Work-Programme.pdf).

## Açık sorular

- Kurumlar başvurudan karara ve ilk ödemeye kadar hangi süreyi taahhüt ediyor? KOSGEB ön kontrol süreleri ve TÜBİTAK ödeme aşamaları gibi kısmi bilgiler JSON dosyasındadır.
- Türk Eximbank, başvurana hangi kredi ve sigorta limitini tahsis ediyor? KGF, başvuranı hangi kefalet paketinde değerlendiriyor?
- Gelir İdaresi, aynı şirketin ayrı projelerinde ve çakışmayan personel sürelerinde birlikte kullanımı hangi koşullarda kabul ediyor? [5746 ve 4691 araştırması](5746-4691.md).
