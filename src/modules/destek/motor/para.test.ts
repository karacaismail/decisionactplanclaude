/**
 * Ürün kararı 3: tutar ISO 4217 para birimiyle durur. Uygulama bir para birimini öbürüne çevirmez.
 */
import { describe, expect, it } from 'vitest'
import { katalogHatalari } from '../data/denetim'
import { PROGRAMLAR } from '../data/programlar'
import type { Program } from '../data/tipler'
import { PARA_BIRIMI_ADI, tavanKarsilastir, tutarYaz } from './para'

const p = (id: string) => PROGRAMLAR.find((x) => x.id === id)!

describe('para birimi', () => {
  it('tutar tr-TR biçimiyle ve para biriminin adıyla yazılır', () => {
    expect(tutarYaz(2_499_999, 'EUR')).toBe('€2.499.999 (avro)')
    expect(tutarYaz(6_506_000, 'TRY')).toBe('₺6.506.000 (Türk lirası)')
    expect(tutarYaz(1_500_000, 'USD')).toBe('$1.500.000 (ABD doları)')
    expect(Object.keys(PARA_BIRIMI_ADI)).toEqual(['TRY', 'EUR', 'USD'])
  })

  it('EIC ve Eurostars tutarı avro olarak durur ve liraya çevrilmez', () => {
    for (const [id, deger] of [['eic', 2_499_999], ['eureka1709', 600_000]] as const) {
      const { tavan, paraBirimi } = p(id).tutar
      expect(paraBirimi, id).toBe('EUR')
      expect(tavan.state === 'kaynakli' && tavan.value, id).toBe(deger)
      expect(tavan.alinti, id).toMatch(/EUR|Avro/)
      const metin = tutarYaz(deger, paraBirimi!)
      expect(metin, id).toMatch(/avro/)
      expect(metin, id).not.toMatch(/TL|₺|lira/)
    }
  })

  it('farklı para birimindeki tavanlar karşılaştırılmaz', () => {
    const eic = p('eic')
    const tubitak = p('tubitak1501')
    expect(tavanKarsilastir(eic, tubitak)).toBeUndefined()
    expect(tavanKarsilastir(tubitak, p('kosgebKuresel'))).toBeLessThan(0)
    expect(tavanKarsilastir(p('kosgebKuresel'), tubitak)).toBeGreaterThan(0)
    // Bilinmeyen tavan karşılaştırılmaz. Bilinmeyen bilgi sıfır sayılmaz.
    expect(tavanKarsilastir(tubitak, p('tubitak1509'))).toBeUndefined()
  })

  it('katalog denetimi para birimi olmayan ya da yanlış para birimli tutarı reddeder', () => {
    const bozuk = (degis: (x: Program) => void) => {
      // Tek kayıt denetlenir. Bu yüzden öteki programa giden kurallar çıkar.
      const x = { ...structuredClone(p('tubitak1501')), kombinasyon: [] } as Program
      degis(x)
      return katalogHatalari([x]).join('\n')
    }
    expect(bozuk(() => undefined)).toBe('')
    expect(bozuk((x) => { delete (x.tutar as { paraBirimi?: string }).paraBirimi })).toMatch(/para birimi/)
    expect(bozuk((x) => { (x.tutar as { paraBirimi: string }).paraBirimi = 'TL' })).toMatch(/para birimi/)
    // Alıntı avro diyor. Para birimi lira olamaz.
    expect(bozuk((x) => { (x.tutar.tavan as { alinti: string }).alinti = 'up to EUR 2.5M' })).toMatch(/para birimi/)
    expect(bozuk((x) => { (x as { faydaTavanlari: unknown }).faydaTavanlari = { hibe: x.tutar.tavan }; delete (x.tutar as { paraBirimi?: string }).paraBirimi })).toMatch(/para birimi/)
  })
})
