/**
 * Kaynak haritası önerilerinin testleri. Öneriler docs/kaynak-haritasi-yaklasim-analizi.md dosyasındadır.
 * Her öneri yeni alan ekler. Yeni alanlar isteğe bağlıdır ve hiçbir kontrolü açıp kapatmaz.
 */
import { describe, expect, it } from 'vitest'
import { DECISIONS } from '@/data/decisions'
import { buildDemoPlan } from '@/data/demo'
import { buildHandoffReport } from '@/reports/handoff'
import { evaluateReadiness } from './readiness'
import { STEPS } from '@/data/registry'
import type { Field } from '@/data/schema'
import { emptyPlan, type Decision, type PlanDoc } from '@/data/types'
import { migratePlan } from '@/store/planStore'
import { evaluateGate } from './gate'
import { CONFIDENCE_OPTIONS, dueRevisits } from './revisit'
import { DRIFT_COLUMNS, DRIFT_TITLE, driftRows, setDriftRows } from './drift'
import { moveFocusCalc, moveFocusCount, movesOf } from './strategy'

const columnsOf = (step: string, key: string): Field[] => {
  for (const sec of STEPS[step].sections) {
    const f = sec.fields.find((x) => x.key === key)
    if (f && f.type === 'repeater') return f.columns
  }
  throw new Error(`${step} ${key} bulunamadı`)
}
const criterion = (p: PlanDoc, gate: number, id: string) => evaluateGate(DECISIONS[gate - 1].gate, p).criteria[id]

describe('Öneri 3. Gözden geçiren kurul', () => {
  it('karar hakları tablosunda "Gözden geçiren" sütunu vardır ve zorunlu değildir', () => {
    const col = columnsOf('03', 'rights').find((c) => c.key === 'reviewer')
    expect(col?.label).toBe('Gözden geçiren')
    expect(col?.required).toBeFalsy()
  })
  it('sütun Kontrol 1 ölçütünü değiştirmez', () => {
    const p = emptyPlan('p', 'Plan')
    p.profile.team = 'ekip'
    p.steps['03'] = { values: { rights: [{ _id: 'a', gate: '1', owner: 'Ali' }] }, status: 'tamam', updatedAt: '' }
    const without = criterion(p, 1, 'hak')
    p.steps['03'].values.rights = [{ _id: 'a', gate: '1', owner: 'Ali', reviewer: 'Yönetim kurulu' }]
    expect(criterion(p, 1, 'hak')).toBe(without)
    expect(without).toBe(true)
  })
  it('gözden geçireni olmayan eski plan açılır ve veri kaybolmaz', () => {
    const p = emptyPlan('p', 'Plan')
    p.profile.team = 'ekip'
    p.steps['03'] = { values: { rights: [{ _id: 'a', gate: '5', owner: 'Ali', proposer: 'Ayşe' }] }, status: 'tamam', updatedAt: '' }
    const m = migratePlan(p)
    expect(m.steps['03'].values.rights).toEqual([{ _id: 'a', gate: '5', owner: 'Ali', proposer: 'Ayşe' }])
    expect(criterion(m, 1, 'hak')).toBe(true)
  })
})

describe('Öneri 5. Karar kaydına güven düzeyi ve bakış tarihi', () => {
  const decision = (patch: Partial<Decision>): Decision => ({ id: 'd1', gate: 1, scope: 'Yetki', criteria: [], suggested: 'ilerle', chosen: 'ilerle', reason: 'Gerekçe', retriesLeft: 1, decidedBy: 'Ali', decidedAt: '2026-11-01T10:00:00.000Z', revision: 1, ...patch })
  it('güven düzeyinin üç cevabı vardır', () => {
    expect(CONFIDENCE_OPTIONS.map((o) => o.label)).toEqual(['Eminim', 'Kısmen eminim', 'Emin değilim'])
  })
  it('bakış tarihi gelen karar listede görünür, gelmeyen görünmez', () => {
    const p = emptyPlan('p', 'Plan')
    p.decisions = [decision({ id: 'a', gate: 1, revisitAt: '2026-11-20' }), decision({ id: 'b', gate: 2, revisitAt: '2026-12-20' })]
    expect(dueRevisits(p, new Date('2026-11-20T09:00:00')).map((d) => d.id)).toEqual(['a'])
  })
  it('aynı kontrolde sonraki karar eski kararın yerini alır', () => {
    const p = emptyPlan('p', 'Plan')
    p.decisions = [decision({ id: 'a', gate: 1, revisitAt: '2026-11-10' }), decision({ id: 'b', gate: 1, decidedAt: '2026-11-15T10:00:00.000Z' })]
    expect(dueRevisits(p, new Date('2026-11-20T09:00:00'))).toEqual([])
  })
  it('liste kararı değiştirmez', () => {
    const p = emptyPlan('p', 'Plan')
    p.decisions = [decision({ id: 'a', revisitAt: '2026-11-01', confidence: 'degil' })]
    const before = JSON.stringify(p)
    dueRevisits(p, new Date('2026-11-20T09:00:00'))
    expect(JSON.stringify(p)).toBe(before)
  })
  it('yeni alanlar kontrol önerisini değiştirmez', () => {
    const p = emptyPlan('p', 'Plan')
    const def = DECISIONS[0].gate
    const before = evaluateGate(def, p)
    p.decisions = [decision({ confidence: 'emin', revisitAt: '2026-11-01' })]
    const after = evaluateGate(def, p)
    expect(after.suggested).toBe(before.suggested)
    expect(after.criteria).toEqual(before.criteria)
  })
  it('güven düzeyi ve bakış tarihi olmayan eski karar açılır', () => {
    const p = emptyPlan('p', 'Plan')
    p.decisions = [decision({ id: 'eski' })]
    const m = migratePlan(p)
    expect(m.decisions[0]).toEqual(decision({ id: 'eski' }))
    expect(dueRevisits(m, new Date('2026-11-20T09:00:00'))).toEqual([])
  })
})

describe('Öneri 6. Plan ile gerçekleşenin ayrımı', () => {
  it('iki liste vardır ve her satır "Neden?" diye sorar', () => {
    expect(DRIFT_TITLE).toEqual({ unplanned: 'Planda yoktu ama ortaya çıktı.', dropped: 'Planda vardı ama bıraktık.' })
    expect(DRIFT_COLUMNS.map((c) => c.label)).toContain('Neden?')
  })
  it('satır yazmak sürüm almaz ve hiçbir kararı eskitmez', () => {
    const p = emptyPlan('p', 'Plan')
    p.decisions = [{ id: 'd', gate: 6, scope: '', criteria: [], suggested: 'ilerle', chosen: 'ilerle', reason: 'G', retriesLeft: 1, decidedBy: 'Ali', decidedAt: '2026-11-01T00:00:00.000Z', revision: 1 }]
    const revision = p.revision
    const before = DECISIONS.map((d) => evaluateGate(d.gate, p).suggested)
    setDriftRows(p, 'unplanned', [{ _id: 'a', what: 'Yeni müşteri grubu geldi', why: 'Komşu ilçeden duyan oldu' }])
    setDriftRows(p, 'dropped', [{ _id: 'b', what: 'Öğle satışı', why: 'Kasa yetmedi' }])
    expect(driftRows(p, 'unplanned')).toHaveLength(1)
    expect(driftRows(p, 'dropped')[0].why).toBe('Kasa yetmedi')
    expect(p.revision).toBe(revision)
    expect(p.decisions[0].stale).toBeFalsy()
    expect(DECISIONS.map((d) => evaluateGate(d.gate, p).suggested)).toEqual(before)
  })
  it('listesi olmayan eski plan açılır ve boş liste gösterir', () => {
    const p = emptyPlan('p', 'Plan')
    const m = migratePlan(p)
    expect('planDrift' in m).toBe(false)
    expect(driftRows(m, 'unplanned')).toEqual([])
    expect(driftRows(m, 'dropped')).toEqual([])
  })
  it('bozuk liste boş sayılır', () => {
    const p = emptyPlan('p', 'Plan')
    ;(p as unknown as { planDrift: unknown }).planDrift = { unplanned: 'bozuk', dropped: [null, { _id: 'x', what: 'Tezgâh' }] }
    expect(driftRows(p, 'unplanned')).toEqual([])
    expect(driftRows(p, 'dropped')).toEqual([{ _id: 'x', what: 'Tezgâh' }])
  })
})

describe('Öneri 7. Keşif ve mevcut işi güçlendirme etiketi', () => {
  const moves = [
    { _id: 'a', move: 'Durakta satış', capability: 'Satış', focus: 'guclendirir' },
    { _id: 'b', move: 'Kurumsal kart', capability: 'Sözleşme', focus: 'dener' },
    { _id: 'c', move: 'Tezgâh', capability: 'Kurulum', focus: 'guclendirir' },
    { _id: 'd', move: 'Etiketsiz', capability: 'Bilgi' },
  ]
  it('hamle satırında iki değerli etiket vardır ve zorunlu değildir', () => {
    const col = columnsOf('S25', 'moves').find((c) => c.key === 'focus')
    expect(col?.required).toBeFalsy()
    expect(col && 'options' in col ? col.options.map((o) => o.label) : []).toEqual(['Mevcut işi güçlendirir', 'Yeni alan dener'])
  })
  it('yazılım iki etiketin sayısını gösterir, oran önermez', () => {
    expect(moveFocusCount({ moves })).toEqual({ guclendirir: 2, dener: 1, none: 1 })
    const calc = moveFocusCalc({ moves })
    expect(calc?.lines.join(' ')).toContain('2 hamle mevcut işi güçlendirir.')
    expect(calc?.lines.join(' ')).toContain('1 hamle yeni alan dener.')
    expect(calc?.lines.join(' ')).toContain('Oranı karar sahibi değerlendirir.')
    expect(JSON.stringify(calc)).not.toMatch(/olmalı|önerilir|yüzde/i)
  })
  it('etiket adımın tamamlanmasını ve denetimini değiştirmez', () => {
    const tagged = STEPS.S25.validate!({ moves }, emptyPlan('p', 'Plan'))
    const bare = STEPS.S25.validate!({ moves: moves.map(({ focus: _f, ...r }) => r) }, emptyPlan('p', 'Plan'))
    expect(tagged).toEqual(bare)
  })
  it('etiketi olmayan eski plan açılır ve hamleler kaybolmaz', () => {
    const p = emptyPlan('p', 'Plan')
    p.steps.S25 = { values: { moves: [{ _id: 'a', move: 'Durakta satış', capability: 'Satış', have: 'var' }] }, status: 'tamam', updatedAt: '' }
    const m = migratePlan(p)
    expect(movesOf(m)).toEqual([{ id: 'a', move: 'Durakta satış', serves: null, capability: 'Satış', have: 'var', focus: null }])
    expect(moveFocusCount(m.steps.S25.values)).toEqual({ guclendirir: 0, dener: 0, none: 1 })
  })
})

describe('Öneri 2. Sahip beklentisi kartı', () => {
  const OWNER_KEYS = ['ownerDividend', 'ownerDebtLimit', 'ownerNeverSell', 'ownerSociety']
  const section = () => STEPS['02'].sections.find((s) => s.title === 'Sahip beklentisi')
  it('Adım 02 isteğe bağlı bir "Sahip beklentisi" bölümü taşır', () => {
    const sec = section()
    expect(sec?.optional).toBe(true)
    expect(sec?.fields.filter((f) => f.type !== 'calc' && f.type !== 'info').map((f) => f.key)).toEqual(OWNER_KEYS)
    for (const key of OWNER_KEYS) expect(STEPS['02'].completeWhen).not.toContain(key)
  })
  it('kart risk sorusunu yeniden sormaz, mevcut alanları gösterir', () => {
    const calc = section()?.fields.find((f) => f.type === 'calc')
    expect(calc?.label).toBe('Sahipler hangi riski kabul etmez?')
    const p = emptyPlan('p', 'Plan')
    p.steps['01'] = { values: { redLines: 'Borçla büyümem.' }, status: 'taslak', updatedAt: '' }
    const values = { stopRules: [{ _id: 'r', rule: 'Kasa 3 aydan kısalırsa dururum.' }] }
    const result = calc && calc.type === 'calc' ? calc.compute(values, p) : null
    expect(result?.lines.join(' ')).toContain('Borçla büyümem.')
    expect(result?.lines.join(' ')).toContain('Kasa 3 aydan kısalırsa dururum.')
    /* Kartta risk için değer saklayan ayrı bir alan yoktur. Yalnız hesap kutusu vardır. */
    expect(section()?.fields.some((f) => f.type !== 'calc' && /risk/i.test(f.key))).toBe(false)
  })
  it('kart hiçbir kontrolü ve hazırlık önerisini değiştirmez', () => {
    const full = buildDemoPlan()
    const bare = buildDemoPlan()
    full.steps['02'].values = { ...full.steps['02'].values, ownerDividend: 'Kârın yüzde 20\'si', ownerDebtLimit: 'Yıllık cironun yarısı', ownerNeverSell: 'İlk atölye', ownerSociety: 'Mahalleden işçi alırız.' }
    for (const n of [1, 2, 3, 4, 5]) {
      const gate = DECISIONS[n - 1].gate
      expect(gate.criteria.map((c) => c.check(full))).toEqual(gate.criteria.map((c) => c.check(bare)))
    }
    expect(evaluateReadiness(full, { secondReader: 'Ayşe' }).suggested).toBe(evaluateReadiness(bare, { secondReader: 'Ayşe' }).suggested)
  })
  it('teslim raporu yazılan beklentiyi gösterir', () => {
    const p = buildDemoPlan()
    p.steps['02'].values = { ...p.steps['02'].values, ownerDividend: 'Kârın yüzde 20\'si', ownerNeverSell: 'İlk atölye' }
    const text = JSON.stringify(buildHandoffReport(p))
    expect(text).toContain('Sahiplerin kâr payı beklentisi: Kârın yüzde 20\'si')
    expect(text).toContain('Sahiplerin satmayacağı iş: İlk atölye')
  })
  it('beklentisi olmayan eski plan açılır ve Adım 02 tamam kalır', () => {
    const p = buildDemoPlan()
    const values = { ...p.steps['02'].values }
    const status = p.steps['02'].status
    const m = migratePlan(p)
    expect(m.steps['02'].values).toEqual(values)
    expect(m.steps['02'].status).toBe(status)
    expect(JSON.stringify(buildHandoffReport(m))).not.toContain('Sahiplerin')
  })
})
