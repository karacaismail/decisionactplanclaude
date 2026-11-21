import { describe, expect, it } from 'vitest'
import { katalogHatalari } from '../data/denetim'
import { PROGRAMLAR } from '../data/programlar'
import { KOMBINASYONLAR, type KombinasyonKurali } from '../data/tipler'
import { AYNI_PROJE_METNI, KOMBINASYON_METNI, kombinasyonMetni } from '../metinler'
import { basvuruCiftleri, iliskiBul } from './kombinasyon'

const bul = (id: string) => PROGRAMLAR.find((p) => p.id === id)!
// Bu iki programın katalogda kaynaklı çifti yoktur.
const a = bul('tubitak1702')
const b = bul('tubitak1509')
const kural: KombinasyonKurali = {
  digerProgramId: b.id,
  iliski: { state: 'kaynakli', value: 'ayri_gider', sourceUrl: 'https://ornek.gov.tr', asOf: '2026-11-20', alinti: 'Aynı harcama için tek destek alınır.' },
  yonlu: false,
}

/**
 * 20 Kasım 2026 doğrulamasında resmî alıntısı olan 11 çift ve tarım, turizm araştırmasının 3 çifti. Sıra önemsizdir.
 * Turizm araştırmasının dördüncü çiftinde ilişki bilinmiyor. Bu çift katalogda kural olmaz.
 */
const KAYNAKLI_CIFTLER = [
  'kanun4691|kanun5746', 'argeMerkezi|kanun4691', 'tubitak1501|tubitak1507', 'kosgebGirisimciA|kosgebIsKurma', 'kosgebGirisimciB|kosgebIsKurma',
  'kosgebGirisimciA|kosgebGirisimciB', 'kgf|kosgebGirisimciA', 'kgf|kosgebKapasite', 'kgf|kosgebKuresel',
  'tb10962Atilim|tb10962Marka', 'tb10962Atilim|tb10962Surdurulebilirlik',
  'turizmKamuTasinmaziTahsisi|yatirimTesvik', 'turizmBelgesiTesvikleri|yesilYildizElektrikDestegi', 'sinemaYabanciFilmDestegi|sinemaYapimDestekleri',
].map((c) => c.split('|').sort().join('|')).sort()

describe('birlikte kullanma', () => {
  it('her ilişki türünün yalın açıklaması vardır', () => {
    for (const t of KOMBINASYONLAR) {
      expect(KOMBINASYON_METNI[t].baslik.length).toBeGreaterThan(0)
      expect(KOMBINASYON_METNI[t].aciklama).toMatch(/\.$/)
    }
  })

  it('5746 ve 4691 çifti kesin yasağı yalnız aynı proje için gösterir', () => {
    const kural = iliskiBul(bul('kanun5746'), bul('kanun4691'))!
    expect(kural.iliski.state).toBe('kaynakli')
    const metin = kombinasyonMetni(kural.iliski.state === 'kaynakli' ? kural.iliski.value : 'uyumlu', kural.kapsam)
    expect(metin).toBe(AYNI_PROJE_METNI)
    expect(metin.baslik).toBe('Aynı proje için birlikte kullanılamaz')
    expect(metin.aciklama).toMatch(/^Aynı proje için bu iki teşviki birlikte kullanamazsınız\./)
    expect(metin.aciklama).toMatch(/Gelir İdaresinden yazılı görüş isteyin\. Mali müşavirinize de danışın\.$/)
    // Genel "birlikte kullanılamaz" metni bütün şirket için yasak der. Bu çift bu metni almaz.
    expect(metin.aciklama).not.toMatch(/Birini seçmeniz gerekir/)
    expect(kombinasyonMetni('dislayici')).toBe(KOMBINASYON_METNI.dislayici)
    // Kapsam yalnız "birlikte kullanılamaz" kuralında anlam taşır.
    expect(kombinasyonMetni('uyumlu', 'ayni_proje')).toBe(KOMBINASYON_METNI.uyumlu)
    // Her cümle kısa kalır. Okur metni telefonda okur.
    for (const c of metin.aciklama.split(/(?<=\.)\s+/)) expect(c.split(/\s+/).length, c).toBeLessThanOrEqual(15)
  })

  it('katalogda yalnız resmî alıntısı olan çiftler bilinir, öteki çiftler bilinmiyor', () => {
    const bilinen = new Set<string>()
    for (const program of PROGRAMLAR) {
      for (const diger of PROGRAMLAR) {
        const k = iliskiBul(program, diger)
        if (k) bilinen.add([program.id, diger.id].sort().join('|'))
      }
    }
    expect([...bilinen].sort()).toEqual(KAYNAKLI_CIFTLER)
    const basvurular = ['tubitak1702', 'tubitak1509', 'eic', 'bks'].map((id) => ({ id, programId: id, programAdi: bul(id).ad }))
    const ciftler = basvuruCiftleri(basvurular, PROGRAMLAR)
    expect(ciftler).toHaveLength(6)
    expect(ciftler.every((c) => !c.iliski)).toBe(true)
  })

  it('kaynaklı simetrik kural iki yönde aynıdır, yönlü kural kendi yönünde okunur', () => {
    const program = { ...a, kombinasyon: [kural] }
    expect(iliskiBul(program, b)).toEqual(kural)
    expect(iliskiBul(b, program)).toEqual(kural)
    expect(iliskiBul(b, { ...program, kombinasyon: [{ ...kural, yonlu: true }] })).toBeUndefined()
  })

  it('kaynaksız kural denetimden ve eşleşmeden geçmez', () => {
    const program = { ...a, kombinasyon: [{ ...kural, iliski: { ...kural.iliski, sourceUrl: '' } }] }
    expect(katalogHatalari([program, b])).toContainEqual(expect.stringMatching(/kombinasyon.*kaynak/))
    expect(iliskiBul(program, b)).toBeUndefined()
  })

  it('katalogdan çıkmış programın adı korunur', () => {
    const basvurular = [{ id: 'eski', programId: 'silinmis', programAdi: 'Eski program' }, { id: b.id, programId: b.id, programAdi: b.ad }]
    const [cift] = basvuruCiftleri(basvurular, PROGRAMLAR)
    expect(cift.iliski).toBeUndefined()
    expect(cift.a.programAdi).toBe('Eski program')
  })
})

it('aynı gider kodu iki başvuruda varsa ortak gideri bildirir', () => {
  const ilk = { id: a.id, programId: a.id, programAdi: a.ad, giderKodlari: ['fatura23', 'calisan5'] }
  const ikinci = { id: b.id, programId: b.id, programAdi: b.ad, giderKodlari: ['calisan5'] }
  expect(basvuruCiftleri([ilk, ikinci], PROGRAMLAR)[0]).toMatchObject({ ortakGider: true })
  expect(basvuruCiftleri([ilk, { ...ikinci, giderKodlari: ['fatura24'] }], PROGRAMLAR)[0]).toMatchObject({ ortakGider: false })
})
