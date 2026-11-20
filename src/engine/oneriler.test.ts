/**
 * Kaynak haritası önerilerinin testleri. Öneriler docs/kaynak-haritasi-yaklasim-analizi.md dosyasındadır.
 * Her öneri yeni alan ekler. Yeni alanlar isteğe bağlıdır ve hiçbir kontrolü açıp kapatmaz.
 */
import { describe, expect, it } from 'vitest'
import { DECISIONS } from '@/data/decisions'
import { STEPS } from '@/data/registry'
import type { Field } from '@/data/schema'
import { emptyPlan, type PlanDoc } from '@/data/types'
import { migratePlan } from '@/store/planStore'
import { evaluateGate } from './gate'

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
