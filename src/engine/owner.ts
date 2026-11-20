/**
 * Sahip beklentisi kartı (Adım 02). Şirketin sahipleri beklentilerini yazar.
 * Kart beş soru sorar. Risk sorusu başka iki alanda zaten sorulur. Kart bu soruyu yeniden sormaz, mevcut cevabı gösterir.
 * Kart hiçbir kontrolü açıp kapatmaz. Yazılım beklentiyi yorumlamaz.
 */
import type { CalcResult } from '@/data/schema'
import type { PlanDoc } from '@/data/types'

const text = (x: unknown): string | null => (typeof x === 'string' && x.trim() ? x.trim() : null)
const end = (s: string): string => (/[.!?]$/.test(s) ? s : `${s}.`)

/** "Sahipler hangi riski kabul etmez?" sorusunun mevcut cevabı. Cevap Adım 01 ve Adım 02'de yazılır. */
export function ownerRiskCalc(values: Record<string, unknown>, plan: PlanDoc): CalcResult {
  const redLines = text(plan.steps['01']?.values?.redLines)
  const rules = (Array.isArray(values.stopRules) ? values.stopRules : [])
    .map((r) => text((r as Record<string, unknown>)?.rule))
    .filter((r): r is string => Boolean(r))
  const lines = ['Bu soru burada yeniden sorulmaz. Cevap iki yerde yazılır.']
  lines.push(redLines ? `Adım 01, kırmızı çizgiler: ${end(redLines)}` : 'Adım 01\'de kırmızı çizgi henüz yazılmadı.')
  if (rules.length) for (const r of rules) lines.push(`Bu adımdaki durdurma kuralı: ${end(r)}`)
  else lines.push('Bu adımda durdurma kuralı henüz yazılmadı.')
  const count = rules.length + (redLines ? 1 : 0)
  return { value: count ? `${count} kayıt` : 'Henüz yazılmadı', lines }
}
