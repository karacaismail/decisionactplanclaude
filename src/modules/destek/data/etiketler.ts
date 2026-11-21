/**
 * Program etiketleri. Kaynak: 20 Kasım 2026 Cuma günkü doğrulamanın "bolge" ve "ozelKurum" alanları.
 * Tarım, turizm ve il kayıtlarının bölgesi araştırmanın "bolge" alanından gelir. Değer ilin ya da illerin adıdır.
 * Bölgesel program yalnız belli bir il ya da bölgedeki başvuruya açıktır.
 * Tek kuruma bağlı özel program bir kurumun kendi işi için açtığı programdır. Örneğin deneme bir belediye ile yapılır.
 * "Destek değil" bilgisi fayda türünden gelir. Bu yüzden burada durmaz.
 */
const BOLGE: Readonly<Record<string, string>> = {
  istka: 'İstanbul',
  techIstanbul: 'İstanbul',
  /* Tarım, turizm ve il kayıtları. Kaynak: docs/moduller/arastirma/tarim-turizm-il.json, bolge alanı. */
  tkdkIpardM4Toy: 'Ankara',
  kdakpGencGirisimciBartin: 'Bartın',
  ahikaTarimTd2026: 'Aksaray, Kırıkkale, Kırşehir, Nevşehir, Niğde',
  ahikaSanayiTd2026: 'Aksaray, Kırıkkale, Kırşehir, Nevşehir, Niğde',
  ankarakaKirsalMdp2026: 'Ankara',
  ankarakaTurizmBaskentiTd2026: 'Ankara',
  ankarakaKirsalIsletmeTd2026: 'Ankara',
  ankarakaSaglikTurizmiTd2026: 'Ankara',
  bakaSogreenKobiguc2026: 'Antalya, Burdur, Isparta',
  bebkaTd2026: 'Bursa, Eskişehir, Bilecik',
  ckaTd2026: 'Adana, Mersin',
  ckaYonetimDanismanligiTd2026: 'Adana, Mersin',
  ckaFizibilite2026: 'Adana, Mersin',
  ckaSogreen2026: 'Adana, Mersin',
  dikaTd2026: 'Batman, Mardin, Siirt, Şırnak',
  dikaFizibilite2026: 'Batman, Mardin, Siirt, Şırnak',
  dogakaYesilDonusumTd2026: 'Hatay, Kahramanmaraş, Osmaniye',
  dakaTd2026: 'Van, Muş, Bitlis, Hakkari',
  dakaFizibilite2026: 'Van, Muş, Bitlis, Hakkari',
  dokaYoreselUrunTd2026: 'Trabzon, Ordu, Giresun, Rize, Artvin, Gümüşhane',
  dokaMaviEkonomiTd2026: 'Trabzon, Ordu, Giresun, Rize, Artvin, Gümüşhane',
  dokaTurizmTd2026: 'Trabzon, Ordu, Giresun, Rize, Artvin, Gümüşhane',
  dokaYalinDonusumTd2026: 'Trabzon, Ordu, Giresun, Rize, Artvin, Gümüşhane',
  markaYenilikciTarimFaizsizKredi2026: 'Kocaeli, Sakarya, Düzce, Bolu, Yalova',
  markaTd2026: 'Kocaeli, Sakarya, Düzce, Bolu, Yalova',
  markaFizibilite2026: 'Kocaeli, Sakarya, Düzce, Bolu, Yalova',
  markaKirsalMdp2026: 'Kocaeli, Sakarya, Düzce, Bolu, Yalova',
  fkaYonetimDanismanligiTd2026: 'Malatya, Elazığ, Bingöl, Tunceli',
  fkaFiratTuru: 'Malatya, Elazığ, Bingöl, Tunceli',
  fkaDisTicaretDanismanligi2026: 'Malatya, Elazığ, Bingöl, Tunceli',
  enhancerProHizlandirma: 'Elazığ, Malatya',
  enhancerProOrtaOlcekli: 'Elazığ, Malatya',
  gekaRekabetciSanayi2026: 'Aydın, Denizli, Muğla',
  gekaTd2026: 'Aydın, Denizli, Muğla',
  gekaSogep2026: 'Aydın, Denizli, Muğla',
  ikaAnadoludakilerTd2026: 'Gaziantep, Adıyaman, Kilis',
  izkaYesilDonusumTD: 'İzmir',
  karacadagTurgep: 'Diyarbakır, Şanlıurfa',
  karacadagImalatTD: 'Diyarbakır, Şanlıurfa',
  kuzkaSosgip: 'Kastamonu, Çankırı, Sinop',
  kuzkaTarimTD: 'Kastamonu, Çankırı, Sinop',
  kuzkaKdmTD: 'Kastamonu, Çankırı, Sinop',
  kuzkaDestinasyonTD: 'Kastamonu, Çankırı, Sinop',
  kudakaTD: 'Erzurum, Erzincan, Bayburt',
  kudakaAnadoludakiler: 'Erzurum, Erzincan, Bayburt',
  mevkaSkgTD: 'Konya, Karaman',
  oranImalatTD: 'Kayseri, Sivas, Yozgat',
  oranAnadoludakilerTD: 'Kayseri, Sivas, Yozgat',
  oranKesfet: 'Kayseri, Sivas, Yozgat',
  okaIhracatIkizTD: 'Samsun, Tokat, Çorum, Amasya',
  okaFizibilite: 'Samsun, Tokat, Çorum, Amasya',
  serkaFizibilite: 'Kars, Ağrı, Iğdır, Ardahan',
  trakyaGidaAlternatif: 'Tekirdağ, Edirne, Kırklareli',
  trakyaTarimTD02: 'Tekirdağ, Edirne, Kırklareli',
  trakyaTD01: 'Tekirdağ, Edirne, Kırklareli',
  zaferYkh: 'Afyonkarahisar, Kütahya, Manisa, Uşak',
  zaferSogreen: 'Afyonkarahisar, Kütahya, Manisa, Uşak',
  bakkaYonetimDanismanligiTD: 'Zonguldak, Karabük, Bartın',
  bakkaYerelUrunTD: 'Zonguldak, Karabük, Bartın',
  bakkaFizibilite: 'Zonguldak, Karabük, Bartın',
  gmkaYonetimDanismanligiTD: 'Balıkesir, Çanakkale',
}

const OZEL_KURUM = new Set(['techIstanbul', 'ekip'])

export const OZEL_KURUM_ETIKETI = 'Tek kuruma bağlı özel program'

export function programEtiketleri(id: string): string[] {
  const etiketler: string[] = []
  if (BOLGE[id]) etiketler.push(`Yalnız belli il veya bölge: ${BOLGE[id]}`)
  if (OZEL_KURUM.has(id)) etiketler.push(OZEL_KURUM_ETIKETI)
  return etiketler
}
