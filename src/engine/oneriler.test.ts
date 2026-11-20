/**
 * Kaynak haritası önerilerinin testleri. Öneriler docs/kaynak-haritasi-yaklasim-analizi.md dosyasındadır.
 * Her öneri yeni alan ekler. Yeni alanlar isteğe bağlıdır ve hiçbir kontrolü açıp kapatmaz.
 */
import { describe, expect, it } from 'vitest'
import { DECISIONS } from '@/data/decisions'
import { STEPS } from '@/data/registry'
import type { Field } from '@/data/schema'
import { emptyPlan, type Decision, type PlanDoc } from '@/data/types'
import { migratePlan } from '@/store/planStore'
import { evaluateGate } from './gate'
import { CONFIDENCE_OPTIONS, dueRevisits } from './revisit'
import { DRIFT_COLUMNS, DRIFT_TITLE, driftRows, setDriftRows } from './drift'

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
