/** Saf seçim motoru. Profil kurallarını ve kaynaklı gider bağlarını yeniden yazmaz. */
import { GIDER_KALEMLERI } from '../data/giderler'
import type { Fact, FaydaTuru, GiderEslesme, IsoTarih, Kombinasyon, Program } from '../data/tipler'
import { eslestir, tercihUymuyor, type Eslesme } from './eslestir'
import { giderAdaylari } from './gider'
import { BILINMEYEN_ILISKI, iliskiBul } from './kombinasyon'
import { KURALLAR } from './kurallar'
import type { DestekProfili, DestekTercihi } from './profil'

export interface SecimIhtiyaci {
  giderIdleri: readonly string[]
  faydalar: readonly FaydaTuru[]
  proje?: 'ayni' | 'farkli' | 'bilmiyorum'
}
export interface SecimKosulu {
  kosul: string
  durum: 'gecti' | 'kaldi' | 'bilinmiyor'
  neden: string
}
export interface SecimProgrami extends Eslesme {
  kosullar: SecimKosulu[]
  terciheUymuyor: boolean
}
type KaynakliIliski = Extract<Fact<Kombinasyon>, { state: 'kaynakli' }>
export interface SecimGrubu {
  id: string
  programIdleri: readonly [string, string]
  kapsam: 'program' | 'ayni_proje'
  etkin: boolean
  aciklama: string
  kaynak: KaynakliIliski
}
export interface SecimIliskisi {
  programIdleri: readonly [string, string]
  aciklama: string
  kaynak?: KaynakliIliski
}
export interface SecimSonucu {
  programlar: SecimProgrami[]
  gruplar: SecimGrubu[]
  iliskiler: SecimIliskisi[]
}

export const PROJE_UYARISI = 'Kural aynı proje için geçerlidir. Farklı projelerde birlikte kullanım bilinmiyor. Gelir İdaresinden yazılı görüş isteyin. Mali müşavirinize danışın.'
/** Konsey kararı G.5 ve docs/moduller/arastirma/5746-4691.md. Şirket genelinde yasak çıkarılmaz. */
const projeKapsamli = (a: string, b: string) => [a, b].includes('kanun4691') && [a, b].some((id) => id === 'kanun5746' || id === 'argeMerkezi')
const PROJE_KAYNAGI = 'https://www.sanayi.gov.tr/assets/pdf/mevzuat/TGBUygulamaYonetmeligi.pdf?1754897062037='

export function secimMotoru({ programlar, profil, ihtiyac, tercih = profil.tercih, bugun, giderEslesmeleri = [] }: {
  programlar: readonly Program[]
  profil: DestekProfili
  ihtiyac?: SecimIhtiyaci
  tercih?: DestekTercihi
  bugun: IsoTarih
  giderEslesmeleri?: readonly GiderEslesme[]
}): SecimSonucu {
  const giderler = (ihtiyac?.giderIdleri ?? []).map((id) => ({ id, ...giderAdaylari(id, giderEslesmeleri, programlar) }))
  const sonuclar: SecimProgrami[] = programlar.map((p) => {
    const e = eslestir(p, profil, bugun)
    const kurallar = KURALLAR[p.id]?.kurallar ?? []
    const kosullar: SecimKosulu[] = kurallar.map((k) => {
      const r = k.denetle(profil, bugun)
      return { kosul: k.kosul, durum: r.durum === 'kaldi' && !k.kesin ? 'bilinmiyor' : r.durum, neden: r.durum === 'gecti' ? 'Verdiğiniz bilgi bu koşulu karşılıyor.' : r.neden }
    })
    // Katalogdaki ek koşulların denetlendiği iddia edilmez.
    for (const kosul of p.kosullar) {
      if (!kurallar.some((k) => k.kosul === kosul)) kosullar.push({ kosul, durum: 'bilinmiyor', neden: 'Uygulama bu koşulu denetlemiyor. Kuruma sorun.' })
    }
    if (!kosullar.length) kosullar.push({ kosul: 'Program koşulları', durum: 'bilinmiyor', neden: BILINMEYEN_ILISKI })
    for (const g of giderler) {
      const haric = g.haric.find((x) => x.program.id === p.id)
      const aday = g.adaylar.find((x) => x.program.id === p.id)
      kosullar.push({ kosul: GIDER_KALEMLERI.find((x) => x.id === g.id)?.ad ?? 'Seçilen gider', durum: haric ? 'kaldi' : aday ? 'gecti' : 'bilinmiyor', neden: haric ? `Program bu gideri karşılamaz. ${haric.kanitlar.join('. ')}` : aday ? `Katalogdaki gider: ${aday.kanitlar.join('. ')}` : 'Katalogda bu giderin karşılığı bilinmiyor. Kuruma sorun.' })
    }
    const giderRet = giderler.some((g) => g.haric.some((x) => x.program.id === p.id))
    const belirsiz = kosullar.some((k) => k.durum === 'bilinmiyor')
    return { ...e, sonuc: giderRet ? 'uygun_degil' : e.sonuc === 'uygun' && belirsiz ? 'belki' : e.sonuc, kosullar, terciheUymuyor: tercihUymuyor(p, tercih) || Boolean(ihtiyac?.faydalar.length && !p.faydalar.some((f) => ihtiyac.faydalar.includes(f))) }
  })
  const adaylar = programlar.filter((p) => sonuclar.find((e) => e.programId === p.id)?.sonuc !== 'uygun_degil')
  const gruplar: SecimGrubu[] = []
  const iliskiler: SecimIliskisi[] = []
  adaylar.forEach((a, i) => adaylar.slice(i + 1).forEach((b) => {
    const ilk = iliskiBul(a, b)?.iliski
    const ters = iliskiBul(b, a)?.iliski
    const iliski = ilk ?? ters
    const programIdleri = [a.id, b.id] as const
    // Çelişki veya ikincil kaynak kesin kapatma nedeni olamaz.
    if (!iliski || iliski.state !== 'kaynakli' || iliski.ikincil || (ilk && ters && ilk.value !== ters.value)) {
      iliskiler.push({ programIdleri, aciklama: BILINMEYEN_ILISKI })
      return
    }
    if (iliski.value === 'dislayici') {
      const kapsam = projeKapsamli(a.id, b.id) || /aynı.*proje/iu.test(iliski.alinti ?? '') ? 'ayni_proje' : 'program'
      const kaynak = projeKapsamli(a.id, b.id) ? { ...iliski, sourceUrl: PROJE_KAYNAGI, alinti: 'aynı yazılım veya Ar-Ge veya tasarım projesi için' } : iliski
      const aciklama = kapsam === 'ayni_proje' ? PROJE_UYARISI : 'Bu iki programdan birini seçin. Diğer seçenek kapanır.'
      gruplar.push({ id: [...programIdleri].sort().join(':'), programIdleri, kapsam, etkin: kapsam === 'program' || ihtiyac?.proje === 'ayni', aciklama, kaynak })
      iliskiler.push({ programIdleri, aciklama, kaynak })
    } else {
      iliskiler.push({ programIdleri, aciklama: iliski.value === 'ayri_gider' ? 'Ayrı gider koşulunu kurumla doğrulayın.' : 'Birlikte kullanımın koşullarını kaynakta okuyun.', kaynak: iliski })
    }
  }))
  // Tercihler yalnız sıralamayı etkiler. Her program kendi sonuç grubunda kalır.
  sonuclar.sort((a, b) => Number(a.terciheUymuyor) - Number(b.terciheUymuyor))
  return { programlar: sonuclar, gruplar, iliskiler }
}

/** Son seçimi kişi yapar. Yalnız doğrudan kaynaklı komşular kapanır. */
export function secimiDegistir(once: readonly string[], id: string, secili: boolean, sonuc: SecimSonucu): string[] {
  const adaylar = new Set(sonuc.programlar.filter((p) => p.sonuc !== 'uygun_degil').map((p) => p.programId))
  const kalan = once.filter((x) => x !== id && adaylar.has(x))
  if (!secili || !adaylar.has(id)) return kalan
  const kapanan = new Set(sonuc.gruplar.filter((g) => g.etkin && g.programIdleri.includes(id)).flatMap((g) => [...g.programIdleri]))
  return [...kalan.filter((x) => !kapanan.has(x)), id]
}
