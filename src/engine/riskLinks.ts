/**
 * Riskin neyi etkilediği. Risk tablosu Adım 17'dedir. Hedef ise sonra 3.1 adımında yazılır.
 * Bu yüzden bağ iki yerde kurulur:
 * 1. Adım 17'de risk bir varsayıma (Adım 10) ya da bir yol adayına (Adım 18) bağlanır.
 * 2. 3.1 adımında hedef, risk tablosundaki risklere bağlanır.
 * Bağ hiçbir kontrolü açıp kapatmaz. Yazılım bağı kendisi kurmaz. 3.5 adımı bağlı riskleri gösterir.
 */
import type { Option } from '@/data/schema'
import type { PlanDoc } from '@/data/types'
import { rowIdOf } from './rowIds'

type Row = Record<string, unknown>
const rowsOf = (plan: PlanDoc, step: string, key: string): Row[] => {
  const list = plan.steps[step]?.values?.[key]
  return Array.isArray(list) ? list.filter((r): r is Row => typeof r === 'object' && r !== null) : []
}
const text = (x: unknown): string | null => (typeof x === 'string' && x.trim() ? x.trim() : null)

export type RiskTargetKind = 'hedef' | 'varsayim' | 'yol'
export const RISK_TARGET_LABEL: Record<RiskTargetKind, string> = { hedef: 'Hedef', varsayim: 'Varsayım', yol: 'Yol' }

/** Adım 17'deki "Bu risk neyi etkiler?" sorusunun seçenekleri. Değer "varsayim:<kimlik>" ya da "yol:<kimlik>" biçimindedir. */
export function riskTargetOptions(plan: PlanDoc): Option[] {
  const out: Option[] = []
  rowsOf(plan, '10', 'assumptions').forEach((r, i) => {
    const t = text(r.assumption)
    if (t) out.push({ value: `varsayim:${rowIdOf(r, '10', 'assumptions', i)}`, label: `${RISK_TARGET_LABEL.varsayim}: ${t}` })
  })
  rowsOf(plan, '18', 'paths').forEach((r, i) => {
    const t = text(r.name)
    if (t) out.push({ value: `yol:${rowIdOf(r, '18', 'paths', i)}`, label: `${RISK_TARGET_LABEL.yol}: ${t}` })
  })
  return out
}

/** Risk tablosundaki riskler. 3.1 adımındaki hedef bu risklerden seçer. */
export function riskOptions(plan: PlanDoc): Option[] {
  return rowsOf(plan, '17', 'risks')
    .map((r, i) => ({ value: rowIdOf(r, '17', 'risks', i), label: text(r.risk) }))
    .filter((o): o is Option => o.label !== null)
}

export interface RiskLink {
  kind: RiskTargetKind
  /** Hedefin, varsayımın ya da yolun metni. */
  target: string
  /** Bu hedefi, varsayımı ya da yolu etkileyen risklerin metni. */
  risks: string[]
}

/** Bağlı riskler. Silinmiş kayda giden bağ sayılmaz. Bağsız hedef, varsayım ve yol listede yer almaz. */
export function linkedRisks(plan: PlanDoc): RiskLink[] {
  const risks = rowsOf(plan, '17', 'risks').map((r, i) => ({ id: rowIdOf(r, '17', 'risks', i), text: text(r.risk), affects: text(r.affects) }))
  const byId = new Map(risks.filter((r) => r.text).map((r) => [r.id, r.text!]))
  const out: RiskLink[] = []
  const objective = text(plan.steps.U31?.values?.objective)
  const chosen = plan.steps.U31?.values?.objectiveRisks
  const goalRisks = (Array.isArray(chosen) ? chosen : []).map((id) => byId.get(String(id))).filter((x): x is string => Boolean(x))
  if (goalRisks.length) out.push({ kind: 'hedef', target: objective ?? 'Hedef henüz yazılmadı.', risks: goalRisks })
  for (const o of riskTargetOptions(plan)) {
    const hits = risks.filter((r) => r.text && r.affects === o.value).map((r) => r.text!)
    if (!hits.length) continue
    const kind = o.value.startsWith('varsayim:') ? 'varsayim' : 'yol'
    out.push({ kind, target: o.label.slice(RISK_TARGET_LABEL[kind].length + 2), risks: hits })
  }
  return out
}
