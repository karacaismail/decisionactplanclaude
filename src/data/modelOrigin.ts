/** Kaynak doğrulaması, yöntemin etkisinin kanıtlandığı anlamına gelmez. */
export interface MethodOrigin {
  work: string
  author: string
  year: number | 'belirsiz'
  type: 'akademik' | 'standart' | 'uygulayıcı'
  /** false ise type geçici değerdir. Kaynak türü ekranda Belirsiz görünür. */
  typeVerified: boolean
  evidence: 'güçlü' | 'orta' | 'zayıf' | 'belirsiz'
  /** null ise ana eleştiri bulunamadı. Ekran bunu kısa bir notla söyler. */
  criticism: string | null
  verified: boolean
  referenceUrl: string | null
  /** Rapordaki karışık sonuçlar gibi, düzeyin tek başına taşımadığı açıklama. */
  evidenceNote?: string
}
