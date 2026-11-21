/**
 * Meslek örgütleri verisi. Araştırma 21 Kasım 2026 Cumartesi günü yapıldı.
 * Kaynak: docs/moduller/arastirma/meslek-orgutleri.json. Uygulama orgutler.json dosyasını ayrı indirir.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import ORGUTLER from './orgutler.json'
import KATALOG from './katalog.json'
import { adlaYaz, KAPSAMLAR, ORGUT_TURLERI, orgutHatalari, orgutSuz, orgutVerisiOku, turlereGore, type OrgutVerisi } from './orgutVerisi'

const programKimlikleri = new Set((KATALOG as { id: string }[]).map((p) => p.id))
const kopya = (): OrgutVerisi => JSON.parse(JSON.stringify(ORGUTLER)) as OrgutVerisi

describe('meslek örgütleri verisi', () => {
  it('19 kayıt denetimden temiz geçer', () => {
    expect(ORGUTLER.kayitlar).toHaveLength(19)
    expect(orgutHatalari(ORGUTLER, programKimlikleri)).toEqual([])
  })

  /*
   * Uygulama dosyası araştırma dosyasından türer. Kaynaktaki sözler ekranda görünmez.
   * Bu yüzden sözler yalnız araştırma dosyasında durur. Araştırmadaki her kaynaklı bilgi bir söz taşır.
   * Uygulama yalnız https kaynak kabul eder. 21 Kasım 2026 Cumartesi günü üç adres denendi.
   * Kalibrasyon sitesi https ile açıldı. Kaynaktaki iki söz https sayfada da bulundu.
   * Muayene sitesi https ile açılmadı. Bu yüzden periyodik kontrol bilgisi bilinmiyor oldu.
   */
  it('uygulamadaki dosya araştırma dosyasından yalnız sözler ve üç adres düzeltmesiyle ayrılır', () => {
    const arastirma = JSON.parse(readFileSync('docs/moduller/arastirma/meslek-orgutleri.json', 'utf8')) as OrgutVerisi
    const sozsuz: string[] = []
    const sozleriCikar = (o: unknown, yol: string) => {
      if (Array.isArray(o)) o.forEach((v, i) => sozleriCikar(v, `${yol}[${i}]`))
      else if (o && typeof o === 'object') {
        const n = o as Record<string, unknown>
        if (n.state === 'kaynakli' && (typeof n.alinti !== 'string' || !n.alinti.trim())) sozsuz.push(yol)
        delete n.alinti
        for (const [k, v] of Object.entries(n)) sozleriCikar(v, `${yol}.${k}`)
      }
    }
    sozleriCikar(arastirma.kayitlar, 'kayitlar')
    expect(sozsuz, 'Araştırmadaki kaynaklı bilgi kaynaktaki sözü taşımalı').toEqual([])
    arastirma.aciklama += ' Kaynaktaki sözler docs/moduller/arastirma/meslek-orgutleri.json dosyasında durur.'
    const mmo = arastirma.kayitlar.find((k) => k.id === 'makinaMuhendisleriOdasi')!
    expect(mmo.hizmetler[0].bilgi.sourceUrl).toBe('http://www.mmomuayene.org/')
    mmo.hizmetler[0].bilgi = { state: 'bilinmiyor', sourceUrl: 'https://www.mmo.org.tr/', asOf: '2026-11-21' }
    for (const i of [1, 2]) {
      expect(mmo.hizmetler[i].bilgi.sourceUrl).toBe('http://www.kalmem.org/')
      mmo.hizmetler[i].bilgi.sourceUrl = 'https://kalmem.org/'
    }
    expect(ORGUTLER).toEqual(arastirma)
  })

  it('her tür ve kapsam tanınır', () => {
    for (const k of ORGUTLER.kayitlar) {
      expect(ORGUT_TURLERI).toContain(k.tur)
      expect(KAPSAMLAR).toContain(k.kapsam.duzey)
    }
  })

  it('kaynaklı bilginin değeri, adresi ve tarihi olmalı', () => {
    const v = kopya()
    v.kayitlar[0].hizmetler[0].bilgi = { state: 'kaynakli', value: '', sourceUrl: 'http://ornek.gov.tr', asOf: '21.11.2026' } as never
    const hatalar = orgutHatalari(v, programKimlikleri)
    expect(hatalar).toContain('tobb.hizmetler[0].bilgi: kaynaklı bilginin değeri boş olamaz.')
    expect(hatalar).toContain('tobb.hizmetler[0].bilgi: adres https ile başlamalı.')
    expect(hatalar).toContain('tobb.hizmetler[0].bilgi: son kontrol tarihi ISO biçiminde değil.')
  })

  it('bilinmeyen bilgi değer taşımaz', () => {
    const v = kopya()
    v.kayitlar[0].uyelikZorunluMu = { state: 'bilinmiyor', value: true, sourceUrl: 'https://www.tobb.org.tr/', asOf: '2026-11-21' } as never
    expect(orgutHatalari(v, programKimlikleri)).toContain('tobb.uyelikZorunluMu: bilinmeyen bilginin değeri olmamalı.')
  })

  it('üyelik zorunluluğu evet ya da hayır olur', () => {
    const v = kopya()
    v.kayitlar[1].uyelikZorunluMu = { state: 'kaynakli', value: 'evet', sourceUrl: 'https://www.mevzuat.gov.tr/', asOf: '2026-11-21' } as never
    expect(orgutHatalari(v, programKimlikleri)).toContain('ticaretSanayiOdasi.uyelikZorunluMu: kaynaklı bilginin değeri evet ya da hayır olmalı.')
  })

  it('katalogda olmayan program kimliği reddedilir', () => {
    const v = kopya()
    v.kayitlar[0].destekProgramlariylaBag[0].programId = 'yokBoyleProgram'
    expect(orgutHatalari(v, programKimlikleri)).toContain('tobb.destekProgramlariylaBag[0]: "yokBoyleProgram" katalogda yok.')
  })

  it('kimliği olmayan bağ katalogdaki adı yazar', () => {
    const v = kopya()
    const bag = v.kayitlar.flatMap((k) => k.destekProgramlariylaBag).find((b) => b.programId === null)!
    delete bag.katalogdaYok
    expect(orgutHatalari(v, programKimlikleri).some((h) => h.endsWith('katalogda olmayan programın adı yazılmalı.'))).toBe(true)
  })

  it('tanınmayan tür, kapsam ve ilişki reddedilir', () => {
    const v = kopya()
    v.kayitlar[0].tur = 'kulüp' as never
    v.kayitlar[0].kapsam.duzey = 'dünya' as never
    v.kayitlar[0].destekProgramlariylaBag[0].iliski = 'dost' as never
    const hatalar = orgutHatalari(v, programKimlikleri)
    expect(hatalar).toContain('tobb.tur: "kulüp" tanınmıyor.')
    expect(hatalar).toContain('tobb.kapsam.duzey: "dünya" tanınmıyor.')
    expect(hatalar).toContain('tobb.destekProgramlariylaBag[0].iliski: "dost" tanınmıyor.')
  })

  it('ekran metninde yasak işaret olamaz', () => {
    const v = kopya()
    v.kayitlar[0].danismanNasilKullanir[0] = 'Odayı arayın; belgeyi isteyin.'
    expect(orgutHatalari(v, programKimlikleri)).toContain('tobb.danismanNasilKullanir[0]: yasak işaret var. Noktalı virgül, uzun çizgi, ok ve eğik çizgi kullanılmaz.')
  })

  it('danışman adımı olmayan kayıt reddedilir', () => {
    const v = kopya()
    v.kayitlar[0].danismanNasilKullanir = []
    expect(orgutHatalari(v, programKimlikleri)).toContain('tobb.danismanNasilKullanir: en az bir adım gerekir.')
  })

  it('aynı kimlik iki kez olamaz', () => {
    const v = kopya()
    v.kayitlar[1].id = 'tobb'
    expect(orgutHatalari(v, programKimlikleri)).toContain('tobb: aynı kimlik iki kez var.')
  })

  it('bozuk dosya okunmaz', () => {
    expect(() => orgutVerisiOku([])).toThrow('Örgüt dosyası bozuk.')
    expect(() => orgutVerisiOku({ kayitlar: {} })).toThrow('Örgüt dosyası bozuk.')
    expect(orgutVerisiOku(ORGUTLER).kayitlar).toHaveLength(19)
  })
})

describe('örgüt listesi', () => {
  const kayitlar = (ORGUTLER as OrgutVerisi).kayitlar

  it('türe göre gruplar sabit sırayla dizilir ve kayıt kaybolmaz', () => {
    const gruplar = turlereGore(kayitlar)
    expect(gruplar.map((g) => g.tur)).toEqual(ORGUT_TURLERI.filter((t) => kayitlar.some((k) => k.tur === t)))
    expect(gruplar.flatMap((g) => g.kayitlar)).toHaveLength(19)
  })

  it('tür ve kapsam süzgeci birlikte çalışır', () => {
    expect(orgutSuz(kayitlar, {}).length).toBe(19)
    expect(orgutSuz(kayitlar, { tur: 'oda' }).map((k) => k.id)).toEqual(['ticaretSanayiOdasi', 'esnafOdasi', 'makinaMuhendisleriOdasi'])
    expect(orgutSuz(kayitlar, { tur: 'oda', kapsam: 'ulusal' }).map((k) => k.id)).toEqual(['makinaMuhendisleriOdasi'])
    expect(orgutSuz(kayitlar, { tur: 'borsa', kapsam: 'ulusal' })).toEqual([])
  })

  it('nottaki program kimliği programın adıyla yazılır', () => {
    const adlar = new Map([['tb10962Atilim', 'Hizmet ihracatı atılım programı']])
    expect(adlaYaz('Katalog tb10962Atilim için rapor yazıyor.', adlar)).toBe('Katalog "Hizmet ihracatı atılım programı" için rapor yazıyor.')
    expect(adlaYaz('Katalog tb10962AtilimX için yazıyor.', adlar)).toBe('Katalog tb10962AtilimX için yazıyor.')
  })
})
