import { describe, expect, it } from 'vitest'
import { GIDER_ESLESMELERI } from '../data/giderEslesmeleri'
import { PROGRAMLAR } from '../data/programlar'
import type { Program } from '../data/tipler'
import { eslestir } from './eslestir'
import type { DestekProfili } from './profil'
import { secimMotoru, secimiDegistir } from './secim'

const BUGUN = '2026-11-21'
const p = (id: string) => PROGRAMLAR.find((x) => x.id === id)!
const profiller: [string, DestekProfili][] = [
  ['kurulmamış girişim', { kurulusDurumu: 'kurulmadi', olcek: 'mikro', isletmeTuru: 'secilmedi' }],
  ['3 kişilik kafe', { kurulusDurumu: 'kuruldu', kurulus: { yil: 2025 }, calisan: 3, olcek: 'mikro', isletmeTuru: 'sahis', faaliyet: ['I'] }],
  ['200 kişilik üretici', { kurulusDurumu: 'kuruldu', kurulus: { yil: 2010 }, calisan: 200, olcek: 'orta', isletmeTuru: 'limited', faaliyet: ['C'] }],
  ['büyük işletme', { kurulusDurumu: 'kuruldu', calisan: 600, olcek: 'buyuk', isletmeTuru: 'anonim', faaliyet: ['C'] }],
  ['tarım işletmesi', { kurulusDurumu: 'kuruldu', calisan: 8, olcek: 'kucuk', isletmeTuru: 'sahis', faaliyet: ['A'] }],
]

describe('destek seçim motoru', () => {
  it.each(profiller)('%s mevcut eşleşmeyi korur ve her programı açıklar', (_, profil) => {
    const r = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, programlar: PROGRAMLAR, profil, bugun: BUGUN })
    expect(r.programlar).toHaveLength(PROGRAMLAR.length)
    for (const x of r.programlar) {
      expect(x.sonuc).toBe(eslestir(p(x.programId), profil, BUGUN).sonuc)
      expect(x.kosullar.length).toBeGreaterThan(0)
      expect(x.kosullar.every((k) => k.neden && k.kosul)).toBe(true)
    }
  })

  it.each([{}, { olcek: 'bilmiyorum' } satisfies DestekProfili])('bilinmeyen cevap uygun olmaz: %j', (profil) => {
    expect(secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, programlar: PROGRAMLAR, profil, bugun: BUGUN }).programlar.some((x) => x.sonuc === 'uygun')).toBe(false)
  })

  it('tercihler uygunluğu değiştirmez', () => {
    const girdi = { programlar: PROGRAMLAR, profil: {}, bugun: BUGUN }
    const once = secimMotoru(girdi)
    const sonra = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, ...girdi, tercih: { krediIstemiyorum: true, hisseIstemiyorum: true } })
    expect(sonra.programlar.map((x) => [x.programId, x.sonuc]).sort()).toEqual(once.programlar.map((x) => [x.programId, x.sonuc]).sort())
    expect(sonra.programlar.find((x) => x.programId === 'eximbank')?.terciheUymuyor).toBe(true)
  })

  it('hariç gideri aday yapmaz, karşılığı olmayan gideri bilinmiyor bırakır', () => {
    const r = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, programlar: [p('tubitak1501')], profil: {}, bugun: BUGUN, ihtiyac: { giderIdleri: ['argeDisiPersonel'], faydalar: [] } })
    expect(r.programlar[0].sonuc).toBe('uygun_degil')
    expect(r.programlar[0].kosullar.some((k) => k.neden.includes('Satış, pazarlama'))).toBe(true)
    const bos = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, programlar: [p('tubitak1501')], profil: {}, bugun: BUGUN, ihtiyac: { giderIdleri: ['kira'], faydalar: [] } })
    expect(bos.programlar[0].sonuc).toBe('belki')
    expect(bos.programlar[0].kosullar.some((k) => k.durum === 'bilinmiyor' && k.kosul.includes('kirası'))).toBe(true)
  })

  it('kaynaklı dışlayan çifti tek seçim grubu yapar', () => {
    const r = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, programlar: [p('kosgebGirisimciA'), p('kosgebGirisimciB')], profil: {}, bugun: BUGUN })
    expect(r.gruplar).toHaveLength(1)
    expect(r.gruplar[0]).toMatchObject({ etkin: true, programIdleri: ['kosgebGirisimciA', 'kosgebGirisimciB'] })
    expect(r.gruplar[0].kaynak.sourceUrl).toMatch(/^https:/)
    expect(secimiDegistir(['kosgebGirisimciA'], 'kosgebGirisimciB', true, r)).toEqual(['kosgebGirisimciB'])
  })

  it('kaynaksız ve ikincil ilişki hiçbir seçeneği kapatmaz', () => {
    for (const ikincil of [false, true]) {
      const a: Program = { ...p('kosgebGirisimciA'), kombinasyon: [{ digerProgramId: 'kosgebGirisimciB', yonlu: false, iliski: ikincil
        ? { state: 'kaynakli', value: 'dislayici', sourceUrl: 'https://example.com', asOf: BUGUN, ikincil: true }
        : { state: 'bilinmiyor', sourceUrl: '', asOf: BUGUN } }] }
      const b: Program = { ...p('kosgebGirisimciB'), kombinasyon: [] }
      const r = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, programlar: [a, b], profil: {}, bugun: BUGUN })
      expect(r.gruplar).toHaveLength(0)
      expect(r.iliskiler[0].aciklama).toBe('Bilinmiyor. Kuruma sorun.')
      expect(secimiDegistir([a.id], b.id, true, r)).toEqual([a.id, b.id])
    }
  })

  it('aynı proje doğrulanmadan 5746 ve 4691 şirket genelinde kapanmaz', () => {
    const girdi = { programlar: [p('kanun5746'), p('kanun4691')], profil: {}, bugun: BUGUN }
    for (const proje of ['bilmiyorum', 'farkli'] as const) {
      const r = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, ...girdi, ihtiyac: { giderIdleri: [], faydalar: [], proje } })
      expect(r.gruplar[0]).toMatchObject({ kapsam: 'ayni_proje', etkin: false })
      expect(r.gruplar[0].aciklama).toContain('Mali müşavirinize')
      expect(secimiDegistir(['kanun5746'], 'kanun4691', true, r)).toHaveLength(2)
    }
    const r = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, ...girdi, ihtiyac: { giderIdleri: [], faydalar: [], proje: 'ayni' } })
    expect(r.gruplar[0].etkin).toBe(true)
    expect(secimiDegistir(['kanun5746'], 'kanun4691', true, r)).toEqual(['kanun4691'])
  })

  it('bir koşulu tutmayan aday seçim grubuna girmez', () => {
    const r = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, programlar: [p('kosgebGirisimciA'), p('kosgebGirisimciB')], profil: { kurulus: { yil: 2000 } }, bugun: BUGUN })
    expect(r.gruplar).toHaveLength(0)
    expect(secimiDegistir([], 'kosgebGirisimciA', true, r)).toEqual([])
  })

  it('geçişli olmayan ilişkiden yeni yasak üretmez', () => {
    const make = (id: string, diger: string[]): Program => ({ ...p('kgf'), id, kombinasyon: diger.map((digerProgramId) => ({ digerProgramId, yonlu: false, iliski: { state: 'kaynakli', value: 'dislayici', sourceUrl: 'https://www.kosgeb.gov.tr', asOf: BUGUN } })) })
    const r = secimMotoru({ giderEslesmeleri: GIDER_ESLESMELERI, programlar: [make('a', ['b']), make('b', ['c']), make('c', [])], profil: {}, bugun: BUGUN })
    expect(r.gruplar).toHaveLength(2)
    expect(secimiDegistir(['a'], 'c', true, r)).toEqual(['a', 'c'])
  })
})
