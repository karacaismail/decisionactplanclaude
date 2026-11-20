/**
 * Plan ile gerçekleşenin ayrımı (alt aşama 3.5).
 * Planlanan strateji ile gerçekleşen strateji ayrı olabilir. İki liste bu farkı kayda geçirir.
 * Liste hiçbir kontrolü açıp kapatmaz. Liste sürüm almaz ve hiçbir kararı eskitmez.
 * Yazılım listeyi yorumlamaz. Satırları kullanıcı yazar.
 */
import type { Field } from '@/data/schema'
import type { DriftKind, DriftRow, PlanDoc } from '@/data/types'

export const DRIFT_KINDS: DriftKind[] = ['unplanned', 'dropped']

export const DRIFT_TITLE: Record<DriftKind, string> = {
  unplanned: 'Planda yoktu ama ortaya çıktı.',
  dropped: 'Planda vardı ama bıraktık.',
}

export const DRIFT_EXAMPLE: Record<DriftKind, string> = {
  unplanned: 'Örneğin yeni bir müşteri grubu kendiliğinden geldi.',
  dropped: 'Örneğin bir ana hamle durduruldu.',
}

export const DRIFT_COLUMNS: Field[] = [
  { key: 'what', type: 'text', label: 'Ne oldu?' },
  { key: 'why', type: 'text', label: 'Neden?' },
]

const isRow = (x: unknown): x is DriftRow => typeof x === 'object' && x !== null && !Array.isArray(x) && typeof (x as DriftRow)._id === 'string'

/** Listenin satırları. Liste yoksa ya da bozuksa boş liste döner. */
export function driftRows(plan: PlanDoc, kind: DriftKind): DriftRow[] {
  const list = (plan.planDrift as Record<string, unknown> | undefined)?.[kind]
  return Array.isArray(list) ? list.filter(isRow) : []
}

/** Listeyi yazar. Sürüm almaz ve kararları eskitmez. */
export function setDriftRows(plan: PlanDoc, kind: DriftKind, rows: DriftRow[]): void {
  const other = DRIFT_KINDS.find((k) => k !== kind)!
  plan.planDrift = { [kind]: rows, [other]: driftRows(plan, other) } as Record<DriftKind, DriftRow[]>
}
