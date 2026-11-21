/**
 * Meslek örgütleri ve sektörel birlikler. Saf işlevlerdir.
 * Veri orgutler.json dosyasındadır. Dosya JavaScript paketine girmez. Ekran açılınca ayrı iner.
 * Her bilgi kaynağıyla ve son kontrol günüyle birlikte durur. Kaynağı olmayan bilgi "bilinmiyor" olur.
 * Kaynaktaki söz (alıntı) ekranda görünmez. Sözler araştırma dosyasında durur: docs/moduller/arastirma/meslek-orgutleri.json.
 * Uygulama örgüt için puan vermez ve tutar hesaplamaz.
 */
import { gecerliIsoTarih, httpsAdresMi } from '../motor/tazelik'
import { YASAK_ISARET } from './denetim'
import type { IsoTarih } from './tipler'

export const ORGUT_TURLERI = ['birlik', 'oda', 'borsa', 'OSB', 'kooperatif birliği', 'dernek', 'federasyon'] as const
export type OrgutTuru = (typeof ORGUT_TURLERI)[number]

export const KAPSAMLAR = ['ulusal', 'bölge', 'il', 'ilçe', 'sektör', 'sektör ve bölge'] as const
export type Kapsam = (typeof KAPSAMLAR)[number]

export const ILISKILER = ['ortak', 'program', 'yurutme', 'uyelik_kosulu', 'avantaj', 'belge', 'dislayici_olabilir', 'bilinmiyor'] as const
export type Iliski = (typeof ILISKILER)[number]

/** Kartta ve süzgeçte görünen tür adı. */
export const TUR_ADI: Record<OrgutTuru, string> = {
  birlik: 'Birlik',
  oda: 'Oda',
  borsa: 'Borsa',
  OSB: 'Organize sanayi bölgesi',
  'kooperatif birliği': 'Kooperatif birliği',
  dernek: 'Dernek',
  federasyon: 'Federasyon',
}

/** Tür grubunun başlığı. */
export const TUR_BASLIGI: Record<OrgutTuru, string> = {
  birlik: 'Birlikler ve üst kuruluşlar',
  oda: 'Odalar',
  borsa: 'Borsalar',
  OSB: 'Organize sanayi bölgeleri',
  'kooperatif birliği': 'Kooperatifler ve kooperatif birlikleri',
  dernek: 'Dernekler',
  federasyon: 'Federasyonlar',
}

export const KAPSAM_ADI: Record<Kapsam, string> = {
  ulusal: 'Ulusal',
  bölge: 'Bölge',
  il: 'İl',
  ilçe: 'İlçe',
  sektör: 'Sektör',
  'sektör ve bölge': 'Sektör ve bölge',
}

export const ILISKI_ADI: Record<Iliski, string> = {
  ortak: 'Kuruluş ortağıdır',
  program: 'Programı kuruluşun üyesi kullanır',
  yurutme: 'Programı kuruluş yürütür',
  uyelik_kosulu: 'Üyelik koşuldur',
  avantaj: 'Üyeye avantaj sağlar',
  belge: 'Kuruluş belge verir',
  dislayici_olabilir: 'Birlikte kullanılamayabilir',
  bilinmiyor: 'İlişki bilinmiyor',
}

/** Kaynaklı ya da bilinmeyen bilgi. Bilinmeyen bilgide sourceUrl bakılacak resmî sayfadır. */
export type OrgutBilgi<T> =
  | { state: 'kaynakli'; value: T; sourceUrl: string; asOf: IsoTarih; alinti?: string; not?: string }
  | { state: 'bilinmiyor'; value?: undefined; sourceUrl: string; asOf: IsoTarih; alinti?: undefined; not?: undefined }

export interface OrgutHizmeti {
  ad: string
  bilgi: OrgutBilgi<string>
}

export interface OrgutBagi {
  /** katalog.json kimliği. Katalogda olmayan program için null olur. */
  programId: string | null
  /** Katalogda olmayan programın adı. */
  katalogdaYok?: string
  iliski: Iliski
  bilgi: OrgutBilgi<string>
}

export interface Orgut {
  id: string
  ad: string
  tur: OrgutTuru
  kapsam: { duzey: Kapsam; ornek: string }
  kimlerUyeOlur: OrgutBilgi<string>
  uyelikZorunluMu: OrgutBilgi<boolean>
  uyelikNotu?: string
  turNotu?: string
  ayrimNotu?: OrgutBilgi<string>
  yapi?: OrgutBilgi<string>[]
  hizmetler: OrgutHizmeti[]
  danismanNasilKullanir: string[]
  destekProgramlariylaBag: OrgutBagi[]
  bagNotu?: string
  kaynak: { url: string; ad: string; asOf: IsoTarih }
}

export interface OrgutVerisi {
  aciklama: string
  asOf: IsoTarih
  kayitlar: Orgut[]
}

const KIMLIK = /^[a-zA-Z][a-zA-Z0-9]*$/
const YASAK_METNI = 'yasak işaret var. Noktalı virgül, uzun çizgi, ok ve eğik çizgi kullanılmaz.'

const nesneMi = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v)

function metinHatasi(metin: unknown, yer: string): string[] {
  if (typeof metin !== 'string' || !metin.trim()) return [`${yer}: metin boş.`]
  return YASAK_ISARET.test(metin) ? [`${yer}: ${YASAK_METNI}`] : []
}

function bilgiHatalari(bilgi: unknown, tur: 'metin' | 'evet_hayir', yer: string): string[] {
  if (!nesneMi(bilgi)) return [`${yer}: bilgi nesnesi yok.`]
  const e: string[] = []
  if (bilgi.state !== 'kaynakli' && bilgi.state !== 'bilinmiyor') e.push(`${yer}: state "${String(bilgi.state)}" tanınmıyor.`)
  if (typeof bilgi.sourceUrl !== 'string' || !bilgi.sourceUrl.startsWith('https:')) e.push(`${yer}: adres https ile başlamalı.`)
  else if (!httpsAdresMi(bilgi.sourceUrl)) e.push(`${yer}: adres geçersiz.`)
  if (!gecerliIsoTarih(bilgi.asOf)) e.push(`${yer}: son kontrol tarihi ISO biçiminde değil.`)
  if (bilgi.state === 'kaynakli') {
    if (tur === 'evet_hayir') {
      if (typeof bilgi.value !== 'boolean') e.push(`${yer}: kaynaklı bilginin değeri evet ya da hayır olmalı.`)
    } else if (typeof bilgi.value !== 'string' || !bilgi.value.trim()) e.push(`${yer}: kaynaklı bilginin değeri boş olamaz.`)
    else e.push(...metinHatasi(bilgi.value, yer))
    if (bilgi.alinti !== undefined && (typeof bilgi.alinti !== 'string' || !bilgi.alinti.trim())) e.push(`${yer}: alıntı boş olamaz.`)
    if (bilgi.not !== undefined) e.push(...metinHatasi(bilgi.not, `${yer}.not`))
  } else if (bilgi.state === 'bilinmiyor') {
    if (bilgi.value !== undefined) e.push(`${yer}: bilinmeyen bilginin değeri olmamalı.`)
    if (bilgi.alinti !== undefined) e.push(`${yer}: bilinmeyen bilgi alıntı taşımamalı.`)
  }
  return e
}

function secenekHatasi(deger: unknown, secenekler: readonly string[], yer: string): string[] {
  return typeof deger === 'string' && secenekler.includes(deger) ? [] : [`${yer}: "${String(deger)}" tanınmıyor.`]
}

function kayitHatalari(k: Record<string, unknown>, programKimlikleri: ReadonlySet<string> | undefined): string[] {
  const id = String(k.id)
  const yer = (alan: string) => `${id}.${alan}`
  const e: string[] = []
  e.push(...metinHatasi(k.ad, yer('ad')))
  e.push(...secenekHatasi(k.tur, ORGUT_TURLERI, yer('tur')))
  const kapsam = nesneMi(k.kapsam) ? k.kapsam : {}
  e.push(...secenekHatasi(kapsam.duzey, KAPSAMLAR, yer('kapsam.duzey')))
  e.push(...metinHatasi(kapsam.ornek, yer('kapsam.ornek')))
  e.push(...bilgiHatalari(k.kimlerUyeOlur, 'metin', yer('kimlerUyeOlur')))
  e.push(...bilgiHatalari(k.uyelikZorunluMu, 'evet_hayir', yer('uyelikZorunluMu')))
  for (const alan of ['uyelikNotu', 'turNotu', 'bagNotu']) {
    if (k[alan] !== undefined) e.push(...metinHatasi(k[alan], yer(alan)))
  }
  if (k.ayrimNotu !== undefined) e.push(...bilgiHatalari(k.ayrimNotu, 'metin', yer('ayrimNotu')))
  if (k.yapi !== undefined) {
    if (!Array.isArray(k.yapi)) e.push(`${yer('yapi')}: liste olmalı.`)
    else k.yapi.forEach((b, i) => e.push(...bilgiHatalari(b, 'metin', yer(`yapi[${i}]`))))
  }
  if (!Array.isArray(k.hizmetler)) e.push(`${yer('hizmetler')}: liste olmalı.`)
  else k.hizmetler.forEach((h: unknown, i) => {
    const hizmet = nesneMi(h) ? h : {}
    e.push(...metinHatasi(hizmet.ad, yer(`hizmetler[${i}].ad`)))
    e.push(...bilgiHatalari(hizmet.bilgi, 'metin', yer(`hizmetler[${i}].bilgi`)))
  })
  if (!Array.isArray(k.danismanNasilKullanir) || !k.danismanNasilKullanir.length) e.push(`${yer('danismanNasilKullanir')}: en az bir adım gerekir.`)
  else k.danismanNasilKullanir.forEach((adim: unknown, i) => e.push(...metinHatasi(adim, yer(`danismanNasilKullanir[${i}]`))))
  if (!Array.isArray(k.destekProgramlariylaBag)) e.push(`${yer('destekProgramlariylaBag')}: liste olmalı.`)
  else k.destekProgramlariylaBag.forEach((b: unknown, i) => {
    const bag = nesneMi(b) ? b : {}
    const bagYeri = yer(`destekProgramlariylaBag[${i}]`)
    if (bag.programId === null) {
      if (typeof bag.katalogdaYok !== 'string' || !bag.katalogdaYok.trim()) e.push(`${bagYeri}: katalogda olmayan programın adı yazılmalı.`)
      else e.push(...metinHatasi(bag.katalogdaYok, `${bagYeri}.katalogdaYok`))
    } else if (typeof bag.programId !== 'string' || !KIMLIK.test(bag.programId)) e.push(`${bagYeri}: program kimliği geçersiz.`)
    else if (programKimlikleri && !programKimlikleri.has(bag.programId)) e.push(`${bagYeri}: "${bag.programId}" katalogda yok.`)
    e.push(...secenekHatasi(bag.iliski, ILISKILER, `${bagYeri}.iliski`))
    e.push(...bilgiHatalari(bag.bilgi, 'metin', `${bagYeri}.bilgi`))
  })
  const kaynak = nesneMi(k.kaynak) ? k.kaynak : {}
  if (!httpsAdresMi(kaynak.url)) e.push(`${yer('kaynak.url')}: https kaynak gerekir.`)
  e.push(...metinHatasi(kaynak.ad, yer('kaynak.ad')))
  if (!gecerliIsoTarih(kaynak.asOf)) e.push(`${yer('kaynak.asOf')}: son kontrol tarihi ISO biçiminde değil.`)
  return e
}

/**
 * Örgüt verisini denetler. Hata listesi Türkçe döner.
 * programKimlikleri verilirse her bağın kimliği katalogda aranır.
 */
export function orgutHatalari(veri: unknown, programKimlikleri?: ReadonlySet<string>): string[] {
  if (!nesneMi(veri) || !Array.isArray(veri.kayitlar)) return ['Örgüt dosyası bozuk. Kayıt listesi yok.']
  const hatalar: string[] = []
  if (!gecerliIsoTarih(veri.asOf)) hatalar.push('asOf: son kontrol tarihi ISO biçiminde değil.')
  const kimlikler = new Set<string>()
  for (const k of veri.kayitlar as unknown[]) {
    if (!nesneMi(k)) {
      hatalar.push('Kayıt nesne değil.')
      continue
    }
    if (typeof k.id !== 'string' || !KIMLIK.test(k.id)) hatalar.push(`${String(k.id)}: kimlik yalnız harf ve rakamdan oluşmalı.`)
    else if (kimlikler.has(k.id)) hatalar.push(`${k.id}: aynı kimlik iki kez var.`)
    kimlikler.add(String(k.id))
    hatalar.push(...kayitHatalari(k, programKimlikleri))
  }
  return hatalar
}

/** İndirilen dosyayı okur. Kayıt listesi yoksa hata verir. Alan denetimini birim testi yapar. */
export function orgutVerisiOku(veri: unknown): OrgutVerisi {
  if (!nesneMi(veri) || !Array.isArray(veri.kayitlar)) throw new Error('Örgüt dosyası bozuk.')
  return veri as unknown as OrgutVerisi
}

export interface OrgutSuzgeci {
  tur?: OrgutTuru
  kapsam?: Kapsam
}

export function orgutSuz(kayitlar: readonly Orgut[], s: OrgutSuzgeci): Orgut[] {
  return kayitlar.filter((k) => (!s.tur || k.tur === s.tur) && (!s.kapsam || k.kapsam.duzey === s.kapsam))
}

/** Kayıtları türe göre gruplar. Gruplar ORGUT_TURLERI sırasıyla dizilir. Boş grup çıkmaz. */
export function turlereGore(kayitlar: readonly Orgut[]): { tur: OrgutTuru; kayitlar: Orgut[] }[] {
  return ORGUT_TURLERI.map((tur) => ({ tur, kayitlar: kayitlar.filter((k) => k.tur === tur) })).filter((g) => g.kayitlar.length > 0)
}

/** Nottaki program kimliğini programın adıyla değiştirir. Kimlik tam kelime olarak eşleşir. */
export function adlaYaz(metin: string, adlar: ReadonlyMap<string, string>): string {
  return metin.replace(/[A-Za-z][A-Za-z0-9]*/g, (kelime) => {
    const ad = adlar.get(kelime)
    return ad ? `"${ad}"` : kelime
  })
}
