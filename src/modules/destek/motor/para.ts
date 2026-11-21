/**
 * Para birimi ve tutar yazımı. Saf işlevlerdir.
 * Ürün kararı 3: para birimi ISO 4217 koduyla durur. Uygulama bir para birimini öbürüne çevirmez.
 * Farklı para birimindeki tutarlar birbiriyle karşılaştırılmaz ve toplanmaz.
 */
import type { ParaBirimi, Program } from '../data/tipler'

/** Para biriminin okurun bildiği adı. Simge tek başına yetmez. Örneğin "€" yanına "avro" yazılır. */
export const PARA_BIRIMI_ADI: Readonly<Record<ParaBirimi, string>> = {
  TRY: 'Türk lirası',
  EUR: 'avro',
  USD: 'ABD doları',
}

const BICIM = new Map<ParaBirimi, Intl.NumberFormat>()

function bicim(paraBirimi: ParaBirimi): Intl.NumberFormat {
  let b = BICIM.get(paraBirimi)
  if (!b) {
    b = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: paraBirimi, minimumFractionDigits: 0, maximumFractionDigits: 0 })
    BICIM.set(paraBirimi, b)
  }
  return b
}

/** Tutarı kendi para biriminde yazar. Örneğin "€2.499.999 (avro)". */
export function tutarYaz(deger: number, paraBirimi: ParaBirimi): string {
  return `${bicim(paraBirimi).format(deger)} (${PARA_BIRIMI_ADI[paraBirimi]})`
}

/**
 * İki programın tavanını karşılaştırır. Süzgeç ve sıralama bu işlevi kullanır.
 * Tavanlardan biri bilinmiyorsa ya da para birimleri farklıysa sonuç yoktur.
 * Sonuç eksi ise ilk programın tavanı küçüktür.
 */
export function tavanKarsilastir(a: Pick<Program, 'tutar'>, b: Pick<Program, 'tutar'>): number | undefined {
  const x = a.tutar.tavan
  const y = b.tutar.tavan
  if (x.state !== 'kaynakli' || y.state !== 'kaynakli') return undefined
  if (!a.tutar.paraBirimi || a.tutar.paraBirimi !== b.tutar.paraBirimi) return undefined
  return x.value - y.value
}
