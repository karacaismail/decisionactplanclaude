/** Akış planın içine yazılmaz. Destek deposunun mevcut yaşam döngüsüne katılır. */
import { moduleStore } from '@/platform/kv'
import { FAYDA_ADI } from './data/faydalar'
import { GIDER_KALEMLERI } from './data/giderler'
import type { FaydaTuru } from './data/tipler'
import { MODUL_ID } from './depo'
import type { SecimIhtiyaci } from './motor/secim'

export interface SecimKaydi {
  adim: number
  ihtiyac: SecimIhtiyaci
  secilenler: string[]
}
const nesne = (x: unknown): Record<string, unknown> => x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {}
const liste = (x: unknown) => Array.isArray(x) ? [...new Set(x.filter((v): v is string => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(v)))].slice(0, 500) : []

export function secimOku(deger: unknown): SecimKaydi {
  const v = nesne(deger)
  const i = nesne(v.ihtiyac)
  return {
    adim: typeof v.adim === 'number' && Number.isInteger(v.adim) && v.adim >= 1 && v.adim <= 5 ? v.adim : 1,
    ihtiyac: {
      giderIdleri: liste(i.giderIdleri).filter((id) => GIDER_KALEMLERI.some((g) => g.id === id)),
      faydalar: liste(i.faydalar).filter((id): id is FaydaTuru => Object.hasOwn(FAYDA_ADI, id)),
      ...(i.proje === 'ayni' || i.proje === 'farkli' || i.proje === 'bilmiyorum' ? { proje: i.proje } : {}),
    },
    secilenler: liste(v.secilenler),
  }
}

export async function secimYukle(yer: string): Promise<SecimKaydi> {
  return secimOku(await moduleStore(MODUL_ID).get(`${yer}/secim`))
}

let kuyruk: Promise<unknown> = Promise.resolve()
/** Alan değişikliği son kayıtla birleşir. Profil ve başvurulara dokunulmaz. */
export function secimKaydet(yer: string, degisiklik: Partial<SecimKaydi>): Promise<void> {
  const yaz = async () => {
    const sonraki = secimOku({ ...await secimYukle(yer), ...degisiklik })
    await moduleStore(MODUL_ID).set(`${yer}/secim`, sonraki)
  }
  const sonuc = kuyruk.then(yaz, yaz)
  kuyruk = sonuc.catch(() => undefined)
  return sonuc
}
