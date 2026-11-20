/**
 * Karar kaydındaki güven düzeyi ve yeniden bakış tarihi.
 * Tarihi karar sahibi yazar. Yazılım sabit bir aralık koymaz. Ayrıntı: docs/gelistirme-karar-notlari.md, Not 4.
 * Yazılım kararı değiştirmez. Tarihi gelen kararı yalnız listede gösterir.
 */
import type { Confidence, Decision, PlanDoc } from '@/data/types'

export const CONFIDENCE_LABEL: Record<Confidence, string> = { emin: 'Eminim', kismen: 'Kısmen eminim', degil: 'Emin değilim' }
export const CONFIDENCE_OPTIONS = (Object.keys(CONFIDENCE_LABEL) as Confidence[]).map((value) => ({ value, label: CONFIDENCE_LABEL[value] }))

/** Yerel takvimde günün tarihi. Örneğin "2026-11-20". */
const localDay = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/**
 * Bakış tarihi bugün ya da daha önce olan kontrol kararları.
 * Her kontrolün yalnız son kararı sayılır. Sonraki karar eski kararın yerini alır.
 */
export function dueRevisits(plan: PlanDoc, now = new Date()): Decision[] {
  const today = localDay(now)
  const latest = new Map<number, Decision>()
  for (const d of plan.decisions) {
    const prev = latest.get(d.gate)
    if (!prev || d.decidedAt > prev.decidedAt) latest.set(d.gate, d)
  }
  return [...latest.values()]
    .filter((d) => typeof d.revisitAt === 'string' && d.revisitAt.slice(0, 10) <= today)
    .sort((a, b) => (a.revisitAt as string).localeCompare(b.revisitAt as string))
}
