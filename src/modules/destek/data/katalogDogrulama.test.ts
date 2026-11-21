/**
 * Doğrulama sonuçları katalogda durur. Kontrol 20 Kasım 2026 Cuma günü yapıldı.
 * Kaynak dosyalar: docs/moduller/dogrulama/grup-a.json, grup-b.json ve grup-c.json.
 * Test JSON kataloğunu okur. Bu katalog uygulamada ayrı bir dosya olarak iner.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { katalogHatalari } from './denetim'
import { programEtiketleri } from './etiketler'
import { PROGRAMLAR } from './programlar'
import type { Fact, FaydaTuru } from './tipler'
import { iliskiBul } from '../motor/kombinasyon'
import { gecerliDurum } from '../motor/tazelik'

const KONTROL = '2026-11-20'
const p = (id: string) => {
  const bulunan = PROGRAMLAR.find((x) => x.id === id)
  if (!bulunan) throw new Error(`${id} katalogda yok`)
  return bulunan
}

interface DogrulamaKaydi {
  id: string
  durum: 'dogrulandi' | 'degisti' | 'kaldirildi' | 'bulunamadi'
  faydalar: string[]
}
const DOGRULAMA: DogrulamaKaydi[] = ['a', 'b', 'c'].flatMap((g) => JSON.parse(readFileSync(`docs/moduller/dogrulama/grup-${g}.json`, 'utf8')) as DogrulamaKaydi[])
/** 21 Kasım 2026 araştırması bu iki eski kaydı kaynağından yeniden yazdı. Kimlikleri korundu. */
const YENIDEN_YAZILAN = ['eximbank', 'kosgebTekmer']
/** Eski iki kaydın bölünmesinden doğan yeni kayıtlar. */
const BOLUNEN = ['kosgebSegem', 'eximbankKisaVadeliAlacakSigortasi']
const arastirma = (dosya: string) => (JSON.parse(readFileSync(`docs/moduller/arastirma/${dosya}`, 'utf8')) as { kayitlar: { id: string; metinKontrol: string }[] }).kayitlar
const TICARET = arastirma('ticaret-bakanligi.json')
const TARIM = arastirma('tarim-turizm-il.json')
const FAYDA_ESI: Record<string, FaydaTuru> = {
  hibe: 'hibe', vergi_prim: 'vergi_sgk', faiz_destegi: 'faiz', geri_odemeli_kredi: 'kredi', ortaklik_yatirimi: 'ortaklik', kefalet: 'kefalet', hizmet_ayni: 'hizmet', destek_degil: 'destek_degil',
}

const kaynakli = <T,>(f: Fact<T> | undefined) => {
  expect(f?.state).toBe('kaynakli')
  return f as Extract<Fact<T>, { state: 'kaynakli' }>
}

describe('doğrulama sonuçları', () => {
  it('JSON katalog temizdir, eski 46 kayıt ve araştırmanın 111 kaydı katalogdadır', () => {
    expect(katalogHatalari(PROGRAMLAR)).toEqual([])
    // 46 eski kayıt, 2 bölünen kayıt, Ticaret Bakanlığının 35 kaydı ve tarım, turizm ve il araştırmasının 74 kaydı.
    expect(DOGRULAMA).toHaveLength(46)
    expect(TICARET).toHaveLength(35)
    expect(TARIM).toHaveLength(74)
    const beklenen = [...DOGRULAMA.map((d) => d.id), ...BOLUNEN, ...TICARET.map((k) => k.id), ...TARIM.map((k) => k.id)]
    expect(new Set(PROGRAMLAR.map((x) => x.id))).toEqual(new Set(beklenen))
    expect(PROGRAMLAR).toHaveLength(157)
  })

  it('doğrulanan programın kontrol günü 20 Kasım 2026, bulunamayan programınki 12 Ağustos 2026 olur', () => {
    for (const d of DOGRULAMA.filter((x) => !YENIDEN_YAZILAN.includes(x.id))) {
      const beklenen = d.durum === 'bulunamadi' ? '2026-08-12' : KONTROL
      expect(p(d.id).kaynak.asOf, d.id).toBe(beklenen)
    }
    // Eximbank kaydının kaynağı 20 Kasım 2026 günü bulunamadı. 21 Kasım 2026 araştırması kaynağı buldu.
    for (const id of [...YENIDEN_YAZILAN, ...BOLUNEN]) expect(p(id).kaynak.asOf, id).toBe('2026-11-21')
    expect(p('meslekOrgutleri').kaynak.asOf).toBe('2026-08-12')
  })

  it('eski serbest metinler eski kontrol gününü korur, araştırma metinleri kendi gününü taşır', () => {
    for (const d of DOGRULAMA.filter((x) => !YENIDEN_YAZILAN.includes(x.id))) expect(p(d.id).metinKontrol, d.id).toBe('2026-08-12')
    for (const id of [...YENIDEN_YAZILAN, ...BOLUNEN]) expect(p(id).metinKontrol, id).toBe('2026-11-21')
    for (const k of [...TICARET, ...TARIM]) expect(p(k.id).metinKontrol, k.id).toBe(k.metinKontrol)
  })

  it('kaynaklı alan kaynak adresi, alıntı ve kontrol gününü taşır', () => {
    const tavan = kaynakli(p('tubitak1501').tutar.tavan)
    expect(tavan.value).toBe(20_000_000)
    expect(tavan.sourceUrl).toMatch(/^https:\/\/tubitak\.gov\.tr\/sites\/default\/files\/2026-07\/1501_/)
    expect(tavan.alinti).toBe('* Proje başına TÜBİTAK katkısı 20 milyon TL ile sınırlandırılmıştır.')
    expect(tavan.asOf).toBe(KONTROL)
    expect(kaynakli(p('kosgebGirisimciA').tutar.tavan).value).toBe(2_250_000)
    expect(kaynakli(p('kosgebKuresel').tutar.tavan).value).toBe(75_000_000)
    expect(kaynakli(p('kosgebKuresel').tutar.metin).value).toBe('Kredi üst sınırı 75.000.000 TL. Alt sınır 30.000.000 TL.')
    expect(kaynakli(p('kosgebYapayZekaKredisi').tutar.metin).value).not.toMatch(/500\.000/)
  })

  it('hesapla bulunmuş tutar katalogda durmaz, proje bütçesi hibe sayılmaz', () => {
    // Kaynak proje bütçesinin üst sınırını yazar. Hibe bu bütçenin destek oranı kadardır. Uygulama hibeyi hesaplamaz.
    for (const [id, deger] of [['tubitak1507', 3_500_000], ['tubitak1707', 10_000_000], ['tubitak1711', 10_000_000], ['tubitak1702', 4_000_000]] as const) {
      const tavan = kaynakli(p(id).tutar.tavan)
      expect(tavan.value, id).toBe(deger)
      expect(tavan.asOf, id).toBe('2026-11-21')
      expect(p(id).tutar.tavanTuru, id).toBe('proje_butcesi')
      expect(p(id).tutar.paraBirimi, id).toBe('TRY')
    }
    // 1509 iki ayrı bütçe sınırı yazar. Tek tavan seçilmez. İki sınır tutar metninde durur.
    expect(p('tubitak1509').tutar.tavan.state).toBe('bilinmiyor')
    expect(p('tubitak1509').tutar.tavanTuru).toBe('oransal')
    expect(JSON.stringify(p('tubitak1507'))).not.toMatch(/2\.625\.000|2625000/)
  })

  it('doğrulanan her değer alıntı taşır, yalnız tablo hücresindeki değerler alıntısızdır', () => {
    // Doğrulama belgesi bu değerleri tablo hücresinde ya da birkaç satıra bölünmüş metinde buldu. Bu yüzden alıntı boş kaldı.
    const ALINTISIZ = ['istka.odemeBicimi', 'istka.tarihler[0].tarih', 'istka.tutar.metin', 'istka.tutar.oran', 'istka.tutar.tavan', 'kosgebDijitalDonusum.tutar.oran', 'techIstanbul.odemeBicimi']
    const bulunan: string[] = []
    const gez = (o: unknown, yol: string) => {
      if (Array.isArray(o)) o.forEach((x, i) => gez(x, `${yol}[${i}]`))
      else if (o && typeof o === 'object') {
        const f = o as Record<string, unknown>
        if (f.state === 'kaynakli' && f.asOf === KONTROL && !f.alinti) bulunan.push(yol)
        for (const [k, v] of Object.entries(f)) gez(v, `${yol}.${k}`)
      }
    }
    for (const d of DOGRULAMA) gez(p(d.id), d.id)
    expect(bulunan.sort()).toEqual(ALINTISIZ)
    // Tarım ve turizm araştırması bu değerlere alıntı yazmadı. Örneğin DAKA ve GEKA değerleri tablo hücresindedir.
    const ALINTISIZ_ARASTIRMA = [
      'dakaTd2026.tutar.metin', 'dakaTd2026.tutar.tavan', 'gekaTd2026.tutar.metin', 'gekaTd2026.tutar.tavan',
      'hazineFaizDestekliTarimKredisi.tutar.metin', 'hazineFaizDestekliTarimKredisi.tutar.tavan', 'markaTd2026.tutar.tavan',
      ...[0, 1, 2, 3, 4, 5].map((i) => `sinemaYapimDestekleri.tarihler[${i}].tarih`), 'ziraatGencKadinCiftciKredisi.odemeBicimi',
    ].sort()
    const arastirmaAlintisiz: string[] = []
    const gezYeni = (o: unknown, yol: string) => {
      if (Array.isArray(o)) o.forEach((x, i) => gezYeni(x, `${yol}[${i}]`))
      else if (o && typeof o === 'object') {
        const f = o as Record<string, unknown>
        if (f.state === 'kaynakli' && !f.alinti) arastirmaAlintisiz.push(yol)
        for (const [k, v] of Object.entries(f)) gezYeni(v, `${yol}.${k}`)
      }
    }
    for (const k of [...TICARET, ...TARIM]) gezYeni(p(k.id), k.id)
    expect(arastirmaAlintisiz.sort()).toEqual(ALINTISIZ_ARASTIRMA)
  })

  it('kaynaksız alan bilinmiyor kalır', () => {
    expect(p('tubitak1501').sure.degerlendirme.state).toBe('bilinmiyor')
    // 1702 ödeme biçimi 21 Kasım 2026 araştırmasında kaynağını buldu. Değerlendirme süresi bilinmiyor kalır.
    expect(kaynakli(p('tubitak1702').odemeBicimi).asOf).toBe('2026-11-21')
    expect(p('tubitak1702').sure.degerlendirme.state).toBe('bilinmiyor')
    expect(p('eic').tutar.oran).toBeUndefined()
    expect(p('tubitak1509').tutar.tavan.state).toBe('bilinmiyor')
  })

  it('resmî kaynaktaki süre ve ödeme biçimi işlenir', () => {
    const sure = kaynakli(p('kosgebGirisimciA').sure.degerlendirme)
    expect(sure.value).toMatch(/15 gün içinde/)
    expect(sure.value).toMatch(/Süre şu olayla başlar: Kurul Karar Formunun evrak kaydına alınması\.$/)
    expect(kaynakli(p('tubitak1501').odemeBicimi).value).toMatch(/^Harcama sonrası\./)
    expect(kaynakli(p('asgariUcretDestegi').odemeBicimi).value).toMatch(/^Mahsup\./)
  })

  it('kapanan çağrı "Kapandı", kaldırılan program "Kaldırıldı" olur', () => {
    for (const id of ['tubitak1501', 'tubitak1711', 'eureka1709', 'kosgebGirisimciA', 'kosgebKapasite', 'kosgebKuresel']) {
      expect(gecerliDurum(p(id), KONTROL), id).toBe('kapandi')
    }
    for (const id of ['tubitak1507', 'tubitak1707', 'istka', 'ttgv']) expect(gecerliDurum(p(id), KONTROL), id).toBe('acik')
    for (const id of ['tubitak1505', 'tubitak1702', 'tubitak1509', 'kosgebIsKurma']) expect(gecerliDurum(p(id), KONTROL), id).toBe('surekli')
    expect(p('kosgebIsletmeGelistirme').durum).toBe('kaldirildi')
    expect(gecerliDurum(p('kosgebIsletmeGelistirme'), KONTROL)).toBe('kaldirildi')
  })

  it('TEKMER kaydı iki programa bölünür, işletme ikisine de doğrudan başvuramaz', () => {
    // Ürün kararı 4. Kimlik kosgebTekmer korunur. Böylece eski başvurular kaybolmaz.
    const t = p('kosgebTekmer')
    expect(t.ad).toBe('Teknoloji Merkezi Destek Programı')
    expect(t.kaynak.url).toBe('https://www.kosgeb.gov.tr/site/tr/genel/detay/9297/teknoloji-merkezi-destek-programi')
    expect(t.kosullar).toContain('Bu programa işletme doğrudan başvuramaz.')
    expect(t.kosullar.join(' ')).toMatch(/TEKMER işletici kuruluşu ve teknoloji geliştirme bölgesi yönetici şirketi/)
    expect(kaynakli(t.tutar.metin).alinti).toMatch(/6\.506\.000/)
    // Eski kayıt SEGEM sayfasındaki oranı taşıyordu. Bu oran artık yalnız SEGEM kaydında durur.
    expect(t.tutar.oran).toBeUndefined()
    const s = p('kosgebSegem')
    expect(s.ad).toBe('Sektörel Gelişim Merkezi (SEGEM) Destek Programı')
    expect(s.kurum).toBe('KOSGEB')
    expect(s.kaynak.url).toBe('https://www.kosgeb.gov.tr/site/tr/genel/detay/9327/sektorel-gelisim-merkezi-segem-destek-programi')
    expect(s.kosullar[0]).toBe('Merkezden hizmet alan işletme bu programa doğrudan başvuramaz.')
    const tavan = kaynakli(s.tutar.tavan)
    expect([tavan.value, s.tutar.paraBirimi, s.tutar.tavanTuru]).toEqual([6_506_000, 'TRY', 'hibe_tavani'])
    expect(tavan.sourceUrl).toBe(s.kaynak.url)
    expect(kaynakli(s.tutar.oran).alinti).toBe('Destek oranı %100 olarak uygulanır.')
  })

  it('Eximbank kaydı doğru adını alır, alacak sigortası ayrı kayıt olur', () => {
    // Ürün kararı 2. Kimlik eximbank korunur.
    const e = p('eximbank')
    expect(e.ad).toBe('Türk Eximbank Reeskont Kredisi')
    expect(e.kaynak.url).toBe('https://www.eximbank.gov.tr/tr/urun-ve-hizmetlerimiz/krediler/kisa-vadeli-ihracat-kredileri/reeskont-kredisi')
    expect(kaynakli(e.odemeBicimi).alinti).toBe('kalan tutar TL olarak firma hesabına aktarılır.')
    expect(e.tutar.tavan.state).toBe('bilinmiyor')
    const s = p('eximbankKisaVadeliAlacakSigortasi')
    expect(s.ad).toBe('Kısa Vadeli Alacak Sigortası')
    expect(s.kurum).toBe('Türk Eximbank')
    expect(kaynakli(s.tutar.metin).alinti).toBe('Üst limit bulunmamaktadır.')
  })

  it('faydalar doğrulama sonucunu izler', () => {
    for (const d of DOGRULAMA) {
      if (d.durum === 'bulunamadi' || d.id === 'turkpatent') continue
      expect(p(d.id).faydalar, d.id).toEqual(d.faydalar.map((f) => FAYDA_ESI[f]))
    }
    expect(p('turkpatent').faydalar).toEqual(['hizmet'])
    expect(p('teknogirisimRozeti').faydalar).toEqual(['destek_degil'])
    expect(p('hit30').faydalar).toHaveLength(6)
  })

  it('araştırmanın her kaydı araştırmanın önerdiği faydaları taşır', () => {
    type Kayit = { id: string; faydalarOnerisi?: FaydaTuru[]; arastirma?: { faydalar: { value: FaydaTuru[] } }; bolge?: { iller: string[] } }
    const ham = (dosya: string) => (JSON.parse(readFileSync(`docs/moduller/arastirma/${dosya}`, 'utf8')) as { kayitlar: Kayit[] }).kayitlar
    for (const k of ham('ticaret-bakanligi.json')) expect(p(k.id).faydalar, k.id).toEqual(k.arastirma!.faydalar.value)
    for (const k of ham('tarim-turizm-il.json')) {
      expect(p(k.id).faydalar, k.id).toEqual(k.faydalarOnerisi)
      // Ürün kararı 7: il ya da bölge programı "Yalnız belli il veya bölge" etiketi alır.
      const etiket = programEtiketleri(k.id).find((e) => e.startsWith('Yalnız belli il veya bölge'))
      expect(etiket, k.id).toBe(k.bolge ? `Yalnız belli il veya bölge: ${k.bolge.iller.join(', ')}` : undefined)
    }
    expect(programEtiketleri('ckaTd2026')).toEqual(['Yalnız belli il veya bölge: Adana, Mersin'])
    expect(p('kosgebSegem').faydalar).toEqual(['hibe'])
    expect(p('eximbankKisaVadeliAlacakSigortasi').faydalar).toEqual(['hizmet'])
  })

  it('Ticaret Bakanlığı e-ihracat kaydı doğru adını alır', () => {
    expect(p('tbEIhracat').ad).toBe('E-ihracat destekleri (5986 sayılı Karar)')
  })

  it('bölge ve tek kuruma bağlı program etiketleri doğrulamadan gelir', () => {
    expect(programEtiketleri('istka')).toEqual(['Yalnız belli il veya bölge: İstanbul'])
    expect(programEtiketleri('techIstanbul')).toEqual(['Yalnız belli il veya bölge: İstanbul', 'Tek kuruma bağlı özel program'])
    expect(programEtiketleri('ekip')).toEqual(['Tek kuruma bağlı özel program'])
    expect(programEtiketleri('turkpatent')).toEqual([])
  })

  it('5746 ve 4691 kuralı 5746 sayılı Kanunun 4. maddesinin 5. fıkrasına dayanır ve yalnız aynı proje için kesindir', () => {
    // Ürün kararı 5. Araştırma: docs/moduller/arastirma/5746-4691.md
    for (const [a, b] of [['kanun5746', 'kanun4691'], ['kanun4691', 'kanun5746']]) {
      const kural = iliskiBul(p(a), p(b))!
      expect(kural.iliski.state === 'kaynakli' && kural.iliski.value).toBe('dislayici')
      expect(kural.iliski.sourceUrl).toBe('https://gib.gov.tr/mevzuat/kanun/485/madde/9874')
      expect(kural.dayanak).toBe('5746 sayılı Kanunun 4. maddesinin 5. fıkrası')
      expect(kural.kapsam).toBe('ayni_proje')
    }
    // Ar-Ge merkezi kuralı aynı fıkraya dayanır. Bu kural proje ayrımı yapmaz.
    const arge = iliskiBul(p('argeMerkezi'), p('kanun4691'))!
    expect(arge.dayanak).toBe('5746 sayılı Kanunun 4. maddesinin 5. fıkrası')
    expect(arge.kapsam).toBeUndefined()
    // Eski atıf 3. maddeyi gösteriyordu. Katalogda bu atıf kalmaz.
    expect(JSON.stringify(PROGRAMLAR)).not.toMatch(/5746 sayılı Kanunun 3\. maddesinin 5\. fıkrası/)
  })

  it('yalnız resmî alıntısı olan çift kaynaklı kural olur', () => {
    const kural = iliskiBul(p('kanun5746'), p('kanun4691'))
    expect(kural?.iliski.state === 'kaynakli' && kural.iliski.value).toBe('dislayici')
    expect(kural?.iliski.alinti).toMatch(/ayrıca yararlanamazlar/)
    expect(iliskiBul(p('kanun4691'), p('kanun5746'))?.iliski.value).toBe('dislayici')
    expect(iliskiBul(p('tubitak1501'), p('tubitak1507'))?.iliski.value).toBe('uyumlu')
    expect(iliskiBul(p('kosgebGirisimciA'), p('kosgebGirisimciB'))?.iliski.value).toBe('dislayici')
    expect(iliskiBul(p('tubitak1501'), p('kanun5746'))).toBeUndefined()
    for (const x of PROGRAMLAR) for (const k of x.kombinasyon) expect(k.iliski.alinti, `${x.id} ${k.digerProgramId}`).toBeTruthy()
  })

  it('alıntısı ya da kaynağı bozuk Fact denetimden geçmez', () => {
    const bozuk = structuredClone(p('tubitak1501'))
    ;(bozuk.tutar.metin as { alinti: unknown }).alinti = 5
    expect(katalogHatalari([bozuk]).join('\n')).toMatch(/alıntı/)
    const bozukMetin = structuredClone(p('tubitak1501'))
    ;(bozukMetin as { metinKontrol: string }).metinKontrol = '12.08.2026'
    expect(katalogHatalari([bozukMetin]).join('\n')).toMatch(/metinKontrol/)
  })
})
