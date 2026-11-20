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
import { linkedRisks, riskOptions, riskTargetOptions } from './riskLinks'
import { LINK_GAP_KINDS, linkGaps } from './linkCheck'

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

describe('Öneri 4. Riski hedefe ve varsayıma bağlama', () => {
  it('Adım 17 risk satırı "Bu risk neyi etkiler?" diye sorar, seçenekler varsayım ve yol adayıdır', () => {
    const col = columnsOf('17', 'risks').find((c) => c.key === 'affects')
    expect(col?.label).toBe('Bu risk neyi etkiler?')
    expect(col?.required).toBeFalsy()
    const p = buildDemoPlan()
    const labels = riskTargetOptions(p).map((o) => o.label)
    expect(labels).toContain('Varsayım: Ruhsat 1 ayda çıkar.')
    expect(labels).toContain('Yol: Durakta kahve arabası')
    /* Adım 17'de hedef yoktur. Hedef 3.1 adımında yazılır. */
    expect(labels.some((l) => l.startsWith('Hedef'))).toBe(false)
  })
  it('3.1 hedefi "Bu hedefi hangi riskler etkiler?" diye sorar, seçim risk tablosundan gelir', () => {
    const f = STEPS.U31.sections.flatMap((s) => s.fields).find((x) => x.key === 'objectiveRisks')
    expect(f?.label).toBe('Bu hedefi hangi riskler etkiler?')
    expect(f?.required).toBeFalsy()
    expect(STEPS.U31.completeWhen).not.toContain('objectiveRisks')
    const p = buildDemoPlan()
    expect(riskOptions(p).map((o) => o.value)).toEqual(['risk-1', 'risk-2', 'risk-3', 'risk-4', 'risk-5', 'risk-6'])
    expect(riskOptions(p)[0].label).toBe('Sipariş az gelir.')
  })
  it('3.5 bağlı riskleri gösterir', () => {
    const p = buildDemoPlan()
    const risks = p.steps['17'].values.risks as Record<string, unknown>[]
    risks[2].affects = 'varsayim:varsayim-3'
    risks[1].affects = 'yol:yol-1'
    p.steps.U31 = { values: { objective: 'İlk 10 ödeyen müşteri', objectiveRisks: ['risk-1', 'risk-silindi'] }, status: 'taslak', updatedAt: '' }
    expect(linkedRisks(p)).toEqual([
      { kind: 'hedef', target: 'İlk 10 ödeyen müşteri', risks: ['Sipariş az gelir.'] },
      { kind: 'varsayim', target: 'Ruhsat 1 ayda çıkar.', risks: ['Ruhsat gecikir.'] },
      { kind: 'yol', target: 'Durakta kahve arabası', risks: ['Kahve çekirdeği fiyatı artar.'] },
    ])
  })
  it('bağ Kontrol 5 ölçütünü ve hazırlık önerisini değiştirmez', () => {
    const full = buildDemoPlan()
    const bare = buildDemoPlan()
    ;(full.steps['17'].values.risks as Record<string, unknown>[])[0].affects = 'yol:yol-1'
    full.steps.U31 = { values: { objectiveRisks: ['risk-1'] }, status: 'taslak', updatedAt: '' }
    bare.steps.U31 = { values: {}, status: 'taslak', updatedAt: '' }
    const gate = DECISIONS[4].gate
    expect(gate.criteria.map((c) => c.check(full))).toEqual(gate.criteria.map((c) => c.check(bare)))
    expect(evaluateReadiness(full, { secondReader: 'Ayşe' }).suggested).toBe(evaluateReadiness(bare, { secondReader: 'Ayşe' }).suggested)
  })
  it('bağı olmayan eski plan açılır, satırlar kalıcı kimlik alır', () => {
    const p = emptyPlan('p', 'Plan')
    p.steps['10'] = { values: { assumptions: [{ assumption: 'Ruhsat 1 ayda çıkar.' }] }, status: 'tamam', updatedAt: '' }
    p.steps['17'] = { values: { risks: [{ risk: 'Ruhsat gecikir.', likelihood: 2, impact: 2 }] }, status: 'tamam', updatedAt: '' }
    const m = migratePlan(p)
    expect(m.steps['17'].status).toBe('tamam')
    expect((m.steps['17'].values.risks as Record<string, unknown>[])[0]).toMatchObject({ risk: 'Ruhsat gecikir.', likelihood: 2, impact: 2 })
    expect(riskOptions(m)[0].value).toBe((m.steps['17'].values.risks as Record<string, unknown>[])[0]._id)
    expect(riskTargetOptions(m)[0].value).toBe(`varsayim:${(m.steps['10'].values.assumptions as Record<string, unknown>[])[0]._id}`)
    expect(linkedRisks(m)).toEqual([])
  })
})

describe('Öneri 1. Bağ denetimi', () => {
  const linked = (): PlanDoc => {
    const p = emptyPlan('p', 'Plan')
    p.steps['17'] = { values: { risks: [{ _id: 'risk-1', risk: 'Sipariş az gelir.', affects: 'yol:yol-1' }] }, status: 'tamam', updatedAt: '' }
    p.steps['18'] = { values: { paths: [{ _id: 'yol-1', name: 'Durakta satış' }] }, status: 'tamam', updatedAt: '' }
    p.steps.S25 = { values: { moves: [{ _id: 'h1', move: 'Tezgâh kur', serves: 'Durakta satışı başlatır', capability: 'Kurulum' }] }, status: 'tamam', updatedAt: '' }
    p.steps.U31 = { values: { objective: 'İlk 10 ödeyen müşteri', objectiveOwner: 'Ali', keyResults: [{ _id: 'g1', kr: 'Ödeyen müşteri', target: '10' }] }, status: 'tamam', updatedAt: '' }
    p.steps.U32 = { values: { now: [{ _id: 'i1', action: 'Tezgâhı sipariş et', owner: 'Ali', dueDate: '2026-12-01', move: 'h1' }] }, status: 'tamam', updatedAt: '' }
    p.steps.U33 = { values: { resources: [{ _id: 'k1', item: 'Tezgâh', budgetKurus: 100000 }] }, status: 'tamam', updatedAt: '' }
    return p
  }
  it('bütün bağlar yazılınca eksik bağ yoktur', () => {
    expect(linkGaps(linked())).toEqual([])
  })
  it('beş eksik bağı bulur, her biri için soru sorar', () => {
    const p = linked()
    p.steps.S25.values.moves = [{ _id: 'h1', move: 'Tezgâh kur', capability: 'Kurulum' }]
    p.steps.U32.values.now = [{ _id: 'i1', action: 'Tezgâhı sipariş et', owner: 'Ali', dueDate: '2026-12-01' }]
    p.steps.U31.values = { keyResults: [{ _id: 'g1', kr: 'Ödeyen müşteri', target: '10' }] }
    p.steps['17'].values.risks = [{ _id: 'risk-1', risk: 'Sipariş az gelir.' }]
    const gaps = linkGaps(p)
    expect(gaps.map((g) => g.kind)).toEqual(['hamle', 'is', 'gosterge', 'risk'])
    for (const g of gaps) expect(g.question).toMatch(/\?$/)
    const q = linked()
    q.steps.U31.values = { objective: 'İlk 10 ödeyen müşteri', keyResults: [{ _id: 'g1', kr: 'Ödeyen müşteri', target: '10' }] }
    q.steps.U33.values = { resources: [] }
    expect(linkGaps(q).map((g) => [g.kind, g.text])).toEqual([
      ['hedef', '"İlk 10 ödeyen müşteri" hedefinin sorumlusu yazılmadı.'],
      ['hedef', '"İlk 10 ödeyen müşteri" hedefi için kaynak yazılmadı.'],
    ])
  })
  it('hedefe bağlanan risk eksik sayılmaz, silinmiş kayda giden bağ eksik sayılır', () => {
    const p = linked()
    p.steps['17'].values.risks = [{ _id: 'risk-1', risk: 'Sipariş az gelir.', affects: 'yol:silindi' }, { _id: 'risk-2', risk: 'Ruhsat gecikir.' }]
    p.steps.U31.values.objectiveRisks = ['risk-2']
    expect(linkGaps(p).map((g) => g.text)).toEqual(['"Sipariş az gelir." riskinin neyi etkilediği yazılmadı.'])
  })
  it('vazgeçiş listede yoktur', () => {
    expect(LINK_GAP_KINDS).toEqual(['hamle', 'is', 'gosterge', 'hedef', 'risk'])
  })
  it('3.2 işi "Hangi ana hamleye hizmet ediyor?" diye sorar, seçim 2.5 adımından gelir', () => {
    const col = columnsOf('U32', 'now').find((c) => c.key === 'move')
    expect(col?.label).toBe('Hangi ana hamleye hizmet ediyor?')
    expect(col?.required).toBeFalsy()
    expect(col && col.type === 'select' && col.optionsFrom ? col.optionsFrom(linked()) : []).toEqual([{ value: 'h1', label: 'Tezgâh kur' }])
  })
  it('denetim hiçbir kontrolü durdurmaz ve planı değiştirmez', () => {
    const p = linked()
    p.steps.U32.values.now = [{ _id: 'i1', action: 'Bağsız iş', owner: 'Ali', dueDate: '2026-12-01' }]
    const before = JSON.stringify(p)
    const suggested = DECISIONS.map((d) => evaluateGate(d.gate, p).suggested)
    expect(linkGaps(p)).toHaveLength(1)
    expect(JSON.stringify(p)).toBe(before)
    expect(STEPS.U32.validate!(p.steps.U32.values, p)).toEqual([])
    const q = linked()
    expect(DECISIONS.map((d) => evaluateGate(d.gate, q).suggested)).toEqual(suggested)
  })
  it('yeni bağ alanları olmayan eski plan açılır, denetim yalnız eksik bağı gösterir', () => {
    const p = emptyPlan('p', 'Plan')
    p.steps.S25 = { values: { moves: [{ move: 'Tezgâh kur', serves: 'Satışı başlatır', capability: 'Kurulum' }] }, status: 'tamam', updatedAt: '' }
    p.steps.U32 = { values: { now: [{ action: 'Tezgâhı sipariş et', owner: 'Ali', dueDate: '2026-12-01' }] }, status: 'tamam', updatedAt: '' }
    const m = migratePlan(p)
    expect(m.steps.U32.status).toBe('tamam')
    expect(linkGaps(m).map((g) => g.kind)).toEqual(['is'])
  })
})
