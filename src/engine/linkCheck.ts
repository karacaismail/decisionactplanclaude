/**
 * Bağ denetimi. Strateji zincirindeki eksik bağları listeler.
 * Yazılım beş eksik bağı arar:
 * 1. Seçime bağı yazılmayan ana hamle (2.5).
 * 2. Ana hamleye bağlanmayan iş (3.2).
 * 3. Hedefe bağlanmayan gösterge (3.1).
 * 4. Sorumlusu ya da kaynağı yazılmayan hedef (3.1 ve 3.3).
 * 5. Hedefi, varsayımı ya da yolu etkilemeyen risk (Adım 17 ve 3.1).
 * Vazgeçiş listede yoktur. 2.4 adımı vazgeçişi zaten zorunlu tutar.
 * Yazılım bağı kendisi kurmaz. Bağın yanlış olduğuna da karar vermez. Liste hiçbir kontrolü durdurmaz.
 */
import type { PlanDoc } from '@/data/types'
import { riskOptions, riskTargetOptions } from './riskLinks'
import { goalOf, movesOf, resourcesOf, tasksOf } from './strategy'
import { rowIdOf } from './rowIds'

export type LinkGapKind = 'hamle' | 'is' | 'gosterge' | 'hedef' | 'risk'
export const LINK_GAP_KINDS: LinkGapKind[] = ['hamle', 'is', 'gosterge', 'hedef', 'risk']

export interface LinkGap {
  kind: LinkGapKind
  /** Eksik bağı anlatan tam cümle. */
  text: string
  /** Kullanıcıya sorulan soru. */
  question: string
  /** Bağın kurulacağı adım. */
  step: string
}

const text = (x: unknown): string | null => (typeof x === 'string' && x.trim() ? x.trim() : null)

export function linkGaps(plan: PlanDoc): LinkGap[] {
  const gaps: LinkGap[] = []
  const moves = movesOf(plan)
  for (const m of moves) if (!m.serves) gaps.push({ kind: 'hamle', text: `"${m.move}" hamlesinin seçime bağı yazılmadı.`, question: 'Bu hamle seçime nasıl hizmet eder?', step: 'S25' })

  const moveIds = new Set(moves.map((m) => m.id))
  const taskRows = plan.steps.U32?.values ?? {}
  for (const key of ['now', 'next', 'later'] as const) {
    const raw = Array.isArray(taskRows[key]) ? (taskRows[key] as Record<string, unknown>[]) : []
    const links = new Map(raw.map((r, i) => [rowIdOf(r, 'U32', key, i), text(r?.move)]))
    for (const t of tasksOf(plan, key)) {
      const move = links.get(t.id)
      if (!move || !moveIds.has(move)) gaps.push({ kind: 'is', text: `"${t.action}" işi hiçbir ana hamleye bağlanmadı.`, question: 'Bu iş hangi ana hamleye hizmet ediyor?', step: 'U32' })
    }
  }

  const goal = goalOf(plan)
  if (!goal.objective) {
    for (const g of goal.indicators) gaps.push({ kind: 'gosterge', text: `"${g.name}" göstergesi hiçbir hedefe bağlanmadı.`, question: 'Bu gösterge hangi hedefi ölçüyor?', step: 'U31' })
  } else {
    if (!text(plan.steps.U31?.values?.objectiveOwner)) gaps.push({ kind: 'hedef', text: `"${goal.objective}" hedefinin sorumlusu yazılmadı.`, question: 'Bu hedefin sorumlusu kim?', step: 'U31' })
    const funded = resourcesOf(plan).some((r) => r.budgetKurus !== null || r.people)
    if (!funded) gaps.push({ kind: 'hedef', text: `"${goal.objective}" hedefi için kaynak yazılmadı.`, question: 'Bu hedefe hangi para ya da insan ayrıldı?', step: 'U33' })
  }

  const targets = new Set(riskTargetOptions(plan).map((o) => o.value))
  const chosen = plan.steps.U31?.values?.objectiveRisks
  const goalRisks = new Set((Array.isArray(chosen) ? chosen : []).map(String))
  const risks = (Array.isArray(plan.steps['17']?.values?.risks) ? plan.steps['17'].values.risks : []) as Record<string, unknown>[]
  const affects = new Map(risks.map((r, i) => [rowIdOf(r, '17', 'risks', i), text(r?.affects)]))
  for (const r of riskOptions(plan)) {
    const a = affects.get(r.value)
    if ((a && targets.has(a)) || goalRisks.has(r.value)) continue
    gaps.push({ kind: 'risk', text: `"${r.label}" riskinin neyi etkilediği yazılmadı.`, question: 'Bu risk neyi etkiler?', step: '17' })
  }
  return gaps
}
