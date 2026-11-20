/**
 * Veri sözleşmesi. Tek JSON belgesi tarayıcıda saklanır.
 * Tutarlar kuruş cinsinden tam sayıdır. Tarihler ISO metnidir.
 */

export type Customer = 'tuketici' | 'isletme' | 'kamu' | 'pazarYeri'
export type Offering = 'dijital' | 'fiziksel' | 'hizmet' | 'donanim'
export type Regulation = 'dusuk' | 'yuksek'
export type Team = 'tekKurucu' | 'ekip'
export type Funding = 'kendi' | 'dis'
export type Market = 'varOlan' | 'yeni'
export type Start = 'sifirdan' | 'devralma'
export type Entry = 'yeni' | 'devralma' | 'acil'

export interface Profile {
  customer?: Customer
  marketplaceSeller?: 'tuketici' | 'isletme'
  marketplaceBuyer?: 'tuketici' | 'isletme'
  offering?: Offering
  regulation?: Regulation
  team?: Team
  teamSize?: number
  funding?: Funding
  market?: Market
  start?: Start
  needsPremises?: boolean
  paid?: boolean
  smallReversible?: boolean
  /** İş bir gruba ya da holdinge bağlı mı? Yalnız ilgili soruları açar. */
  group?: boolean
  description?: string
}

export type Outcome = 'durdur' | 'beklet' | 'yenidenDene' | 'yonDegistir' | 'kosulluIlerle' | 'ilerle'

export const OUTCOME_LABEL: Record<Outcome, string> = {
  durdur: 'Durdur',
  beklet: 'Beklet',
  yenidenDene: 'Yeniden dene',
  yonDegistir: 'Yön değiştir',
  kosulluIlerle: 'Koşullu ilerle',
  ilerle: 'İlerle',
}

export type EvidenceKind = 'gozlem' | 'tahmin' | 'varsayim'
export type ValueStatus = 'olculdu' | 'bilinmiyor' | 'uygulanmiyor'

export interface Evidence {
  id: string
  title: string
  kind: EvidenceKind
  /** Kanıt merdiveni basamağı 1 (ödeme) ile 7 (kurucu kanaati). */
  ladder: number
  date?: string
  source?: string
  group?: string
  counterFinding?: string
  attachmentName?: string
  linkedSteps: string[]
  createdAt: string
  updatedAt: string
}

export interface Measure {
  name: string
  unit: string
  period?: string
  baseline?: number | null
  threshold?: number | null
  basis?: string
  isGuess?: boolean
  status: ValueStatus
  value?: number | null
  naReason?: string
  numerator?: number | null
  denominator?: number | null
}

export interface ConditionalPermit {
  scope: string
  amountKurus: number
  deadline: string
  owner: string
  closingEvidence: string
  issuedAt: string
  closedAt?: string
}

/** Plan ile gerçekleşenin ayrımı. "unplanned": planda yoktu ama ortaya çıktı. "dropped": planda vardı ama bıraktık. */
export type DriftKind = 'unplanned' | 'dropped'
export type DriftRow = Record<string, unknown> & { _id: string; what?: string; why?: string }

/** Karar kaydındaki güven düzeyi. */
export type Confidence = 'emin' | 'kismen' | 'degil'

export interface Decision {
  id: string
  gate: number
  scope: string
  criteria: { id: string; label: string; met: boolean | null; note?: string }[]
  suggested: Outcome
  chosen: Outcome
  reason: string
  counterView?: string
  secondOpinion?: string
  conditional?: ConditionalPermit
  retriesLeft: number
  decidedBy: string
  decidedAt: string
  reopenWhen?: string
  /** Karar sahibi bu karardan ne kadar emin? İsteğe bağlıdır. Hiçbir kontrol okumaz. */
  confidence?: Confidence
  /** Karara yeniden bakılacak gün. Örneğin "2027-02-01". İsteğe bağlıdır. Hiçbir kontrol okumaz. */
  revisitAt?: string
  revision: number
  /** Dayandığı veri sonradan değiştiyse karar yeniden incelenmeyi bekler. */
  stale?: boolean
}

/** Sınır ve eşik değişiklikleri kayda geçer. Tek kurucuda artış ikinci görüş ister. */
export interface ChangeRecord {
  id: string
  step: string
  key: string
  label: string
  before: unknown
  after: unknown
  at: string
  needsReview: boolean
  reviewer?: string
  reviewedAt?: string
}

export type TaskStatus = 'taslak' | 'acik' | 'bitti' | 'iptal'

export interface Task {
  id: string
  action: string
  sourceDecisionId?: string
  sourceStep?: string
  owner?: string
  dueDate?: string
  dependsOn?: string[]
  acceptance?: string
  status: TaskStatus
  reopenEvent?: string
  createdAt: string
  updatedAt: string
}

export interface Limits {
  successSentence?: string
  stopRules?: { rule: string }[]
  monthlyBurnKurus?: number | null
  cashKurus?: number | null
  budgetKurus?: number | null
  deadline?: string
  retriesPerDecision?: number | null
  hoursPerWeek?: number | null
}

export type StepValues = Record<string, unknown>

export interface StepRecord {
  values: StepValues
  status: 'bos' | 'taslak' | 'tamam' | 'atlandi'
  skipReason?: string
  updatedAt: string
}

export interface Revision {
  id: string
  label: string
  createdAt: string
  snapshot: string
}

export interface OutputVersion {
  id: string
  kind: 'yonetici' | 'aksiyon'
  revision: number
  createdAt: string
}

export type TransitionOutcome = 'hazir' | 'kosullu' | 'degil'
export const TRANSITION_LABEL: Record<TransitionOutcome, string> = {
  hazir: 'Planlamaya hazır',
  kosullu: 'Koşullu hazır',
  degil: 'Henüz hazır değil',
}

/** Stratejiyi sınama ve yenileme kararı (alt aşama 3.5). */
export type RenewalDecision = 'surdur' | 'duzelt' | 'yenidenAc'
export const RENEWAL_LABEL: Record<RenewalDecision, string> = { surdur: 'Sürdür', duzelt: 'Düzelt', yenidenAc: 'Yeniden aç' }
/** "Seçim hâlâ doğru mu?" sorusunun cevabı. */
export type ChoiceHolds = 'evet' | 'kismen' | 'hayir'
export const HOLDS_LABEL: Record<ChoiceHolds, string> = { evet: 'Evet, seçim hâlâ doğru', kismen: 'Kısmen doğru', hayir: 'Hayır, seçim artık doğru değil' }

/** Strateji gözden geçirme kaydı. Yazılım karar vermez. Karar sahibi kaydeder. */
export interface StrategyReview {
  id: string
  decidedAt: string
  decidedBy: string
  holds: ChoiceHolds
  decision: RenewalDecision
  reason: string
  /** Kararın dayandığı gözlem ya da sayı. */
  evidence?: string
  /** "Yeniden aç" kararında silinen onay. Örneğin "Kurucu, 2026-11-15". */
  clearedApproval?: string
  revision: number
}

/** Hazırlık kontrolü kaydı. Yazılım önerir, karar sahibi kaydeder. */
export interface TransitionRecord {
  id: string
  outcome: TransitionOutcome
  suggested: TransitionOutcome
  reason: string
  decidedBy: string
  decidedAt: string
  /** Karar sahibi dayanakları incelediğini işaretledi. */
  reviewed: boolean
  secondOpinion?: string
  /** Koşullu hazır: yalnız bu konu planlanır. */
  conditional?: { topic: string; openQuestion: string; owner: string; deadline: string }
  mandatoryMet: number
  mandatoryTotal: number
  supportingMet: number
  supportingTotal: number
  level: number
  revision: number
  stale?: boolean
}

/*
 * Hedef takibi. İsteğe bağlı katmandır. İngilizce adı OKR'dir.
 * Kayıt `plan.okr` alanında durur. Hiçbir kontrol, hazırlık ölçütü ya da teslim raporu bu alanı okumaz.
 * Kurallar docs/okr-arastirma-raporu.md dosyasındadır.
 */

/** "Dönem sonunda bu sayıya ulaşır mısınız?" sorusunun cevabı. */
export type OkrConfidence = 'evet' | 'belki' | 'hayir'
/** Kesin hedefe tam ulaşılması beklenir. Zorlu hedef bilerek yüksek konur. */
export type OkrKind = 'kesin' | 'zorlu'

/** Haftalık durum. Bugünkü sayı, tahmin ve isteğe bağlı not. */
export interface OkrCheckIn {
  at: string
  value: number
  confidence: OkrConfidence
  note?: string
}

/** Gösterge. Başlangıç değeri ve varılacak sayı bilinmiyorsa null olur. Sayı uydurulmaz. */
export interface OkrIndicator {
  id: string
  name: string
  baseline: number | null
  target: number | null
  unit?: string
  owner?: string
  checkIns: OkrCheckIn[]
}

export interface OkrObjective {
  id: string
  title: string
  kind?: OkrKind
  owner?: string
  /** Hedef bir ana hamleden yazıldıysa hamlenin adı. */
  sourceMove?: string
  indicators: OkrIndicator[]
}

/** Varsayılan dönem 3 aydır. Kapanan dönem öğrenileni taşır. */
export interface OkrPeriod {
  id: string
  startsAt: string
  endsAt: string
  objectives: OkrObjective[]
  /** 3.2 adımındaki iş → hizmet ettiği gösterge. Anahtar işin satır kimliğidir. */
  taskLinks?: Record<string, string>
  closedAt?: string
  learned?: string
}

export interface OkrState {
  enabled: boolean
  changedAt: string
  periods: OkrPeriod[]
}

export interface PlanDoc {
  schemaVersion: '1.0'
  id: string
  name: string
  currency: 'TRY'
  entry?: Entry
  shortPath: boolean
  revision: number
  createdAt: string
  updatedAt: string
  lastLocation?: string
  profile: Profile
  limits: Limits
  steps: Record<string, StepRecord>
  evidence: Evidence[]
  decisions: Decision[]
  tasks: Task[]
  revisions: Revision[]
  outputs: OutputVersion[]
  takeover?: Record<string, unknown>
  /** Stratejik planlamaya hazırlık kararları. Son kayıt geçerlidir. */
  transitions?: TransitionRecord[]
  /** Strateji gözden geçirme kayıtları. Son kayıt geçerlidir. */
  strategyReviews?: StrategyReview[]
  /**
   * Stratejisi eski sürümde tamamlanan plan. Eski sürümde strateji iki adımdı.
   * Bu plan yeni alt aşamalar boş olsa da strateji uygulamada kalır. "Yeniden aç" kararı bu izni kaldırır.
   */
  legacyStrategy?: { migratedAt: string }
  /** Örnek plan: ekranları tanıtır, raporda "Örnek" damgası taşır. */
  example?: boolean
  changes?: ChangeRecord[]
  /** Hedef takibi. Kayıt yoksa hedef takibi kapalıdır. Anahtar kapanınca kayıt silinmez. */
  okr?: OkrState
  /** Plan ile gerçekleşenin ayrımı. İsteğe bağlıdır. Hiçbir kontrol okumaz. Ayrıntı: src/engine/drift.ts */
  planDrift?: Partial<Record<DriftKind, DriftRow[]>>
}

export function emptyPlan(id: string, name: string): PlanDoc {
  const now = new Date().toISOString()
  return {
    schemaVersion: '1.0',
    id,
    name,
    currency: 'TRY',
    shortPath: false,
    revision: 0,
    createdAt: now,
    updatedAt: now,
    profile: {},
    limits: {},
    steps: {},
    evidence: [],
    decisions: [],
    tasks: [],
    revisions: [],
    outputs: [],
    changes: [],
    transitions: [],
  }
}
