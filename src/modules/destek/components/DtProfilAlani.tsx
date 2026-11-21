import '@/styles/bilesen/DtProfilAlani.css'
import { Checkbox, InputNumber, Radio, Select } from 'antd'
import { AYLAR, IHRACAT_ADI, ISLETME_TURU_ADI, KURUCU_ADI, KURULUS_DURUMU_ADI, OLCEK_ADI } from '../metinler'
import { BILMIYORUM, EN_ESKI_KURULUS_YILI, ILLER, KURUCU_DURUMLARI, NACE_BOLUMLERI, type Alan, type DestekProfili, type KurucuDurumu, type NaceHarfi } from '../motor/profil'

type Taslak = DestekProfili[Alan] | undefined
const MENU = { getPopupContainer: (alan: HTMLElement) => alan.parentElement! }
const EVET_HAYIR = { evet: 'Evet', hayir: 'Hayır' }
const SECENEKLER = {
  kurulusDurumu: KURULUS_DURUMU_ADI,
  olcek: OLCEK_ADI,
  isletmeTuru: ISLETME_TURU_ADI,
  ihracat: IHRACAT_ADI,
  kosgeb: EVET_HAYIR,
  arge: EVET_HAYIR,
}

/** Tek sorunun denetimi. Her soru ayrı ekranda gelir. */
export function DtProfilAlani({ alan, taslak, setTaslak, bugun, baslikId = 'dt-soru-baslik' }: { alan: Alan; taslak: Taslak; setTaslak: (t: Taslak) => void; bugun: string; baslikId?: string }) {
  const [buYil, buAy] = bugun.split('-').map(Number)
  const yillar = Array.from({ length: buYil - EN_ESKI_KURULUS_YILI + 1 }, (_, i) => buYil - i)
  switch (alan) {
    case 'kurulus': {
      const k = (taslak && taslak !== BILMIYORUM ? taslak : {}) as { yil?: number; ay?: number }
      return (
        <div className="dt-profil-alanlar">
          <div className="dt-profil-alan">
            <label htmlFor="dt-soru-yil">Kuruluş yılı</label>
            <Select<number> {...MENU} id="dt-soru-yil" value={k.yil} placeholder="Yıl seçin" showSearch optionFilterProp="label" notFoundContent="Eşleşen yıl yok." options={yillar.map((y) => ({ value: y, label: String(y) }))} onChange={(yil) => setTaslak(k.ay && (yil < buYil || k.ay <= buAy) ? { yil, ay: k.ay } : { yil })} />
          </div>
          <div className="dt-profil-alan">
            <label htmlFor="dt-soru-ay">Kuruluş ayı</label>
            <Select<number> {...MENU} id="dt-soru-ay" value={k.ay ?? 0} virtual={false} options={[{ value: 0, label: 'Ayı bilmiyorum' }, ...AYLAR.map((ad, i) => ({ value: i + 1, label: ad, disabled: k.yil === buYil && i + 1 > buAy }))]} onChange={(ay) => setTaslak(k.yil ? (ay ? { yil: k.yil, ay } : { yil: k.yil }) : undefined)} disabled={!k.yil} />
          </div>
        </div>
      )
    }
    case 'calisan':
      return (
        <div className="dt-profil-alan">
          <label htmlFor="dt-soru-calisan">Sigortalı çalışan sayısı</label>
          <InputNumber<number> id="dt-soru-calisan" min={0} max={1_000_000} precision={0} inputMode="numeric" value={typeof taslak === 'number' ? taslak : null} onChange={(n) => setTaslak(n === null ? undefined : n)} />
        </div>
      )
    case 'faaliyet':
      return (
        <div className="dt-profil-alan">
          <label htmlFor="dt-soru-faaliyet">İş kolu</label>
          <Select<NaceHarfi[]> {...MENU} id="dt-soru-faaliyet" mode="multiple" virtual={false} placeholder="İş kolu seçin" showSearch optionFilterProp="label" notFoundContent="Eşleşen iş kolu yok." value={Array.isArray(taslak) ? (taslak as NaceHarfi[]) : []} options={NACE_BOLUMLERI.map((n) => ({ value: n.harf, label: `${n.harf}. ${n.ad}` }))} onChange={(v) => setTaslak(v.length ? v : undefined)} />
        </div>
      )
    case 'kurulusDurumu':
    case 'olcek':
    case 'isletmeTuru':
    case 'ihracat':
    case 'kosgeb':
    case 'arge':
      return <Radio.Group className="dt-profil-secenekler" aria-labelledby={baslikId} value={taslak} onChange={(e) => setTaslak(e.target.value as Taslak)} options={Object.entries(SECENEKLER[alan]).map(([value, label]) => ({ value, label }))} />
    case 'kurucu': {
      const secili = Array.isArray(taslak) ? (taslak as KurucuDurumu[]) : []
      return (
        <div className="dt-profil-secenekler" role="group" aria-labelledby={baslikId}>
          <Checkbox.Group className="dt-profil-secenekler" value={secili} onChange={(v) => setTaslak(v as KurucuDurumu[])} options={KURUCU_DURUMLARI.map((k) => ({ value: k, label: KURUCU_ADI[k] }))} />
          <Checkbox checked={Array.isArray(taslak) && secili.length === 0} onChange={(e) => setTaslak(e.target.checked ? [] : undefined)}>Hiçbiri</Checkbox>
        </div>
      )
    }
    case 'il':
      return (
        <div className="dt-profil-alan">
          <label htmlFor="dt-soru-il">İl</label>
          <Select<string> {...MENU} id="dt-soru-il" value={typeof taslak === 'string' && taslak !== BILMIYORUM ? taslak : undefined} placeholder="İl seçin" showSearch optionFilterProp="label" notFoundContent="Eşleşen il yok." options={ILLER.map((il) => ({ value: il, label: il }))} onChange={(il) => setTaslak(il)} />
        </div>
      )
  }
}
