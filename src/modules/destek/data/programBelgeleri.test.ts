import { describe, expect, it } from 'vitest'
import { DYS_BELGELERI, programDysBelgeleri } from './kanitlar'
import { ORTAK_BELGELER } from './ortakBelgeler'
import { PROGRAM_BELGELERI } from './programBelgeleri'
import { PROGRAMLAR } from './programlar'

describe('program belge bağları', () => {
  it('her bağ gerçek bir programa, birebir katalog metnine ve ortak belgeye gider', () => {
    expect(PROGRAM_BELGELERI.length).toBeGreaterThan(0)
    const belgeler = new Set(ORTAK_BELGELER.map((b) => b.id))
    const baglar = new Set<string>()
    for (const { programId, ortakBelgeId, kanitMetni } of PROGRAM_BELGELERI) {
      expect(PROGRAMLAR.find((p) => p.id === programId)?.belgeler, programId).toContain(kanitMetni)
      expect(belgeler.has(ortakBelgeId), ortakBelgeId).toBe(true)
      const anahtar = JSON.stringify([programId, ortakBelgeId, kanitMetni])
      expect(baglar.has(anahtar), anahtar).toBe(false)
      baglar.add(anahtar)
    }
    expect(PROGRAMLAR.find((p) => p.id === 'kosgebGirisimciA')?.ortakBelgeIdleri).toContain('k1')
  })

  it('DYS ekleri yalnız kapsam içindeki mevcut programlarda gösterilir', () => {
    expect(DYS_BELGELERI).toHaveLength(6)
    expect(programDysBelgeleri('tb10962Atilim')).toEqual(DYS_BELGELERI)
    expect(programDysBelgeleri('tb10962Marka')).toEqual(DYS_BELGELERI)
    expect(programDysBelgeleri('tb10962Surdurulebilirlik')).toEqual(DYS_BELGELERI)
    expect(programDysBelgeleri('tbEIhracat')).toEqual(DYS_BELGELERI)
    expect(programDysBelgeleri('tb10962Yeni')).toHaveLength(0)
    expect(programDysBelgeleri('tubitak1507')).toHaveLength(0)
    for (const belge of DYS_BELGELERI) {
      expect(new URL(belge.indirmeAdresi).origin).toBe('https://ticaret.gov.tr')
    }
  })
})
