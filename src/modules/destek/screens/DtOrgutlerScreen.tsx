import '@/styles/ekran/DtOrgutlerScreen.css'
import { use, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Button, Select } from 'antd'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { PageHeader } from '@/components/PageHeader'
import { DtEtiket } from '../components/DtEtiket'
import { DtUyari } from '../components/DtUyari'
import {
  adlaYaz, ILISKI_ADI, KAPSAM_ADI, KAPSAMLAR, ORGUT_TURLERI, orgutSuz, TUR_ADI, TUR_BASLIGI, turlereGore,
  type Kapsam, type Orgut, type OrgutBagi, type OrgutBilgi, type OrgutTuru,
} from '../data/orgutVerisi'
import { katalogYukle, useBugun } from '../kancalar'
import { orgutYukle } from '../orgutYukle'
import { tarihYaz, tazelik } from '../motor/tazelik'

const BILINMIYOR = 'Bilinmiyor.'

/** Kaynak bağlantısı. Bilinmeyen bilgide bağlantı bakılacak resmî sayfayı açar. */
function Kaynak({ bilgi, ad }: { bilgi: OrgutBilgi<unknown>; ad: string }) {
  const metin = bilgi.state === 'kaynakli' ? `${ad} bilgisinin kaynağını açın` : `${ad} için resmî sayfaya bakın`
  return (
    <a className="dt-orgut-kaynak" href={bilgi.sourceUrl} target="_blank" rel="noopener noreferrer">
      {metin}<span className="dt-gizli"> Yeni sekmede açılır.</span>
    </a>
  )
}

/** Kaynaklı bilgi değeriyle görünür. Kaynağı olmayan bilgi "Bilinmiyor." yazar. */
function Bilgi({ bilgi, ad, deger }: { bilgi: OrgutBilgi<string>; ad: string; deger?: (v: string) => string }) {
  return (
    <>
      <p>{bilgi.state === 'kaynakli' ? (deger ? deger(bilgi.value) : bilgi.value) : BILINMIYOR}</p>
      {bilgi.state === 'kaynakli' && bilgi.not ? <p className="dt-orgut-not">Not: {bilgi.not}</p> : null}
      <Kaynak bilgi={bilgi} ad={ad} />
    </>
  )
}

function uyelikMetni(b: OrgutBilgi<boolean>): string {
  if (b.state !== 'kaynakli') return `Üyelik zorunlu mu? ${BILINMIYOR}`
  return b.value ? 'Üyelik zorunlu.' : 'Üyelik isteğe bağlı.'
}

function Bag({ bag, adlar }: { bag: OrgutBagi; adlar: ReadonlyMap<string, string> }) {
  const ad = bag.programId ? adlar.get(bag.programId) : undefined
  return (
    <li className="dt-orgut-bag">
      {bag.programId && ad ? (
        <Link className="dt-orgut-baglanti" to={`/destek/${bag.programId}`}>{ad}</Link>
      ) : (
        <p className="dt-orgut-vurgu">{bag.katalogdaYok ?? bag.programId}. Bu program katalogda henüz yok.</p>
      )}
      <div className="dt-orgut-etiketler"><DtEtiket>{ILISKI_ADI[bag.iliski]}</DtEtiket></div>
      <Bilgi bilgi={bag.bilgi} ad="Bağ" />
    </li>
  )
}

function OrgutKarti({ k, adlar, bugun }: { k: Orgut; adlar: ReadonlyMap<string, string>; bugun: string }) {
  const baslik = `dt-orgut-${k.id}`
  const eski = tazelik(k.kaynak.asOf, bugun).eski
  return (
    <article className="dt-orgut-karti" aria-labelledby={baslik}>
      <header className="dt-orgut-ust">
        <h3 id={baslik}>{k.ad}</h3>
        <div className="dt-orgut-etiketler">
          <DtEtiket>{TUR_ADI[k.tur]}</DtEtiket>
          <DtEtiket>Kapsam: {KAPSAM_ADI[k.kapsam.duzey]}</DtEtiket>
          {eski ? <DtEtiket ton="uyari">Eski bilgi</DtEtiket> : null}
        </div>
        <p>{k.kapsam.ornek}</p>
        {k.turNotu ? <p>{k.turNotu}</p> : null}
      </header>

      <section className="dt-orgut-bolum" aria-labelledby={`${baslik}-uyelik`}>
        <h4 id={`${baslik}-uyelik`}>Kimler üye olur?</h4>
        <Bilgi bilgi={k.kimlerUyeOlur} ad="Üyelik" />
        <p className="dt-orgut-vurgu">{uyelikMetni(k.uyelikZorunluMu)}</p>
        <Kaynak bilgi={k.uyelikZorunluMu} ad="Üyelik zorunluluğu" />
        {k.uyelikNotu ? <p className="dt-orgut-not">Not: {k.uyelikNotu}</p> : null}
        {k.ayrimNotu ? <Bilgi bilgi={k.ayrimNotu} ad="Oda ayrımı" /> : null}
      </section>

      {k.yapi?.length ? (
        <section className="dt-orgut-bolum" aria-labelledby={`${baslik}-yapi`}>
          <h4 id={`${baslik}-yapi`}>Kuruluşun yapısı</h4>
          <ul className="dt-orgut-liste">
            {k.yapi.map((b, i) => <li key={i}><Bilgi bilgi={b} ad={`Yapı ${i + 1}`} /></li>)}
          </ul>
        </section>
      ) : null}

      <section className="dt-orgut-bolum" aria-labelledby={`${baslik}-hizmet`}>
        <h4 id={`${baslik}-hizmet`}>İşletme neler alabilir?</h4>
        {k.hizmetler.length ? (
          <ul className="dt-orgut-liste">
            {k.hizmetler.map((h) => (
              <li key={h.ad}>
                <p className="dt-orgut-vurgu">{h.ad}</p>
                <Bilgi bilgi={h.bilgi} ad={h.ad} />
              </li>
            ))}
          </ul>
        ) : <p>{BILINMIYOR}</p>}
      </section>

      <section className="dt-orgut-bolum" aria-labelledby={`${baslik}-danisman`}>
        <h4 id={`${baslik}-danisman`}>Danışman ne yapar?</h4>
        <ol className="dt-orgut-adimlar">
          {k.danismanNasilKullanir.map((adim) => <li key={adim}>{adim}</li>)}
        </ol>
      </section>

      <section className="dt-orgut-bolum" aria-labelledby={`${baslik}-bag`}>
        <h4 id={`${baslik}-bag`}>Bağlı destek programları</h4>
        {k.destekProgramlariylaBag.length ? (
          <ul className="dt-orgut-liste">
            {k.destekProgramlariylaBag.map((b, i) => <Bag key={i} bag={b} adlar={adlar} />)}
          </ul>
        ) : <p>Bu kuruluşa bağlı bir destek programı bulunamadı.</p>}
        {k.bagNotu ? <p className="dt-orgut-not">Not: {adlaYaz(k.bagNotu, adlar)}</p> : null}
      </section>

      <footer className="dt-orgut-alt">
        <p>Resmî kaynak: {k.kaynak.ad}.</p>
        <a className="dt-orgut-dis" href={k.kaynak.url} target="_blank" rel="noopener noreferrer">
          Resmî kaynağı açın
          <ArrowSquareOut aria-hidden className="dt-orgut-ikon" />
          <span className="dt-gizli"> Yeni sekmede açılır.</span>
        </a>
        <p className="dt-orgut-kontrol">Son kontrol: {tarihYaz(k.kaynak.asOf)}</p>
        {eski ? <p>Bu bilgi eski olabilir. Kuruluşun sayfasını okuyun.</p> : null}
      </footer>
    </article>
  )
}

/**
 * Meslek örgütleri ve sektörel birlikler. Bu ekran plan istemez.
 * Danışman işletmenin hangi kuruluştan nasıl yararlanacağını burada görür.
 * Uygulama kuruluş için puan vermez. Bilinmeyen bilgi "Bilinmiyor." yazar.
 */
export default function DtOrgutlerScreen() {
  // İki dosya aynı anda istenir. Biri öbürünü beklemez.
  const katalogSozu = katalogYukle()
  const orgutSozu = orgutYukle()
  const programlar = use(katalogSozu)
  const veri = use(orgutSozu)
  const bugun = useBugun()
  const [tur, setTur] = useState<OrgutTuru>()
  const [kapsam, setKapsam] = useState<Kapsam>()

  const adlar = useMemo(() => new Map(programlar.map((p) => [p.id, p.ad])), [programlar])
  const gorunen = useMemo(() => orgutSuz(veri.kayitlar, { tur, kapsam }), [veri, tur, kapsam])
  const turler = ORGUT_TURLERI.filter((t) => veri.kayitlar.some((k) => k.tur === t))
  const kapsamlar = KAPSAMLAR.filter((d) => veri.kayitlar.some((k) => k.kapsam.duzey === d))
  const suzuldu = Boolean(tur || kapsam)
  const temizle = () => {
    setTur(undefined)
    setKapsam(undefined)
  }

  return (
    <div className="page dt-orgutler">
      <PageHeader
        title="Meslek örgütleri ve birlikler"
        kicker="Destek ve teşvik"
        description="Danışman işletmenin hangi kuruluştan nasıl yararlanacağını burada görür. Bu ekran için plan gerekmez."
      />
      <DtUyari />
      <p className="dt-orgutler-giris">Her bilgi resmî kaynağıyla birlikte durur. Kaynağı bulunamayan bilgi "Bilinmiyor." yazar.</p>

      <section className="dt-orgutler-filtre" aria-labelledby="dt-orgut-filtre">
        <h2 id="dt-orgut-filtre">Kuruluşları süzün</h2>
        <div className="dt-orgutler-alanlar">
          <div className="dt-orgutler-alan">
            <label htmlFor="dt-orgut-tur">Kuruluş türü</label>
            <Select<OrgutTuru> id="dt-orgut-tur" value={tur} onChange={setTur} allowClear placeholder="Bütün türler" options={turler.map((t) => ({ value: t, label: TUR_ADI[t] }))} />
          </div>
          <div className="dt-orgutler-alan">
            <label htmlFor="dt-orgut-kapsam">Kapsam</label>
            <Select<Kapsam> id="dt-orgut-kapsam" value={kapsam} onChange={setKapsam} allowClear placeholder="Bütün kapsamlar" options={kapsamlar.map((d) => ({ value: d, label: KAPSAM_ADI[d] }))} />
          </div>
        </div>
        {suzuldu ? <Button className="dt-orgutler-temizle" onClick={temizle}>Süzmeyi temizleyin</Button> : null}
      </section>

      <p role="status" className="dt-orgutler-sayi">{veri.kayitlar.length} kuruluştan {gorunen.length} tanesi görünüyor.</p>
      {gorunen.length ? turlereGore(gorunen).map((g) => (
        <section key={g.tur} className="dt-orgutler-grup" aria-labelledby={`dt-orgut-grup-${g.kayitlar[0].id}`}>
          <h2 id={`dt-orgut-grup-${g.kayitlar[0].id}`}>{TUR_BASLIGI[g.tur]}</h2>
          <ul className="dt-orgutler-liste">
            {g.kayitlar.map((k) => <li key={k.id}><OrgutKarti k={k} adlar={adlar} bugun={bugun} /></li>)}
          </ul>
        </section>
      )) : <p className="dt-orgutler-bos">Bu süzmeye uyan kuruluş yok. Süzmeyi temizleyip yeniden deneyin.</p>}
    </div>
  )
}
