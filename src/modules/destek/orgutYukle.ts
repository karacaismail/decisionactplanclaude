/**
 * Meslek örgütleri dosyasını yükler.
 * Dosya JavaScript değildir. Aynı kökenden inen statik bir JSON dosyasıdır.
 * Dosya yalnız örgütler ekranı açılınca bir kez iner. İlk açılışta inmez.
 */
import { use } from 'react'
import orgutAdresi from './data/orgutler.json?url'
import { orgutVerisiOku, type OrgutVerisi } from './data/orgutVerisi'

let orgutler: Promise<OrgutVerisi> | undefined

/** Dosyayı bir kez yükler. Yükleme hata verirse sonraki istek yeniden dener. */
export function orgutYukle(): Promise<OrgutVerisi> {
  orgutler ??= fetch(orgutAdresi).then(async (yanit) => {
    if (!yanit.ok) throw new Error(`Örgüt dosyası indirilemedi. Durum: ${yanit.status}.`)
    return orgutVerisiOku(await yanit.json())
  }).catch((error: unknown) => {
    orgutler = undefined
    throw error
  })
  return orgutler
}

/** Örgüt verisini okur. Yüklenirken ekranın bekleme görünümü çizilir. */
export function useOrgutler(): OrgutVerisi {
  return use(orgutYukle())
}
