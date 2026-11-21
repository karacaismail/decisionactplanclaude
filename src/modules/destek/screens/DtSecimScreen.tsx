import '@/styles/ekran/DtSecimScreen.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Checkbox, Collapse, Select } from 'antd'
import { Link } from 'react-router'
import { PageHeader } from '@/components/PageHeader'
import { DtBasvuruEkle } from '../components/DtBasvuruEkle'
import { DtKaynak } from '../components/DtKaynak'
import { DtUyari } from '../components/DtUyari'
import { DtProfilAlani } from '../components/DtProfilAlani'
import { FAYDA_ADI, FAYDA_ETKISI } from '../data/faydalar'
import { GIDER_KALEMLERI } from '../data/giderler'
import type { FaydaTuru, Program } from '../data/tipler'
import { profilAlanKaydet, profilYukle, tercihKaydet } from '../depo'
import { OKUMA_HATASI, useBugun, useGiderEslesmeleri, useKatalog, usePlanYeri } from '../kancalar'
import { BOS_SONUC_METNI, DURUM_ADI, ISE_OZEL_YOK_METNI, SONUC_ADI, SORULAR, TERCIH_HISSE, TERCIH_KREDI } from '../metinler'
import { sonucNotu } from '../motor/eslestir'
import { BILMIYORUM, tarihSorulur, TEMEL_SORULAR, type Alan, type DestekProfili, type DestekTercihi } from '../motor/profil'
import { secimMotoru, secimiDegistir, type SecimIhtiyaci } from '../motor/secim'
import { eskiMetniGoster, gecerliDurum, metinKaynagi, tarihYaz } from '../motor/tazelik'
import { secimKaydet, secimYukle, type SecimKaydi } from '../secimDeposu'

const ADIMLAR = ['İşletme bilgileri', 'İhtiyaçlarınız', 'Sonuçlar', 'Seçiminiz', 'Seçim özeti']
const DURUM = { gecti: 'Karşılanıyor', kaldi: 'Karşılanmıyor', bilinmiyor: 'Bilinmiyor' }
const ACILIR = { popup: { root: 'dt-secim-acilir' } }
const BILINMEYEN = { value: BILMIYORUM, label: 'Bilmiyorum' }
const sayi = new Intl.NumberFormat('tr-TR')

function ProfilSorulari({ profil, degistir, bugun }: { profil: DestekProfili; degistir: (a: Alan, v: DestekProfili[Alan]) => void; bugun: string }) {
  const sorular = TEMEL_SORULAR.filter((a) => a !== 'kurulus' || tarihSorulur(profil))
  return <div className="dt-secim-sorular">{sorular.map((alan) => <section className="dt-secim-alan" key={alan}>
    <h3 id={`dt-secim-${alan}`}>{SORULAR[alan].baslik}</h3>
    <p>{SORULAR[alan].aciklama}</p>
    <DtProfilAlani alan={alan} taslak={profil[alan]} setTaslak={(v) => degistir(alan, v)} bugun={bugun} baslikId={`dt-secim-${alan}`} />
    <Button aria-label={`${SORULAR[alan].kisa} bilmiyorum`} onClick={() => degistir(alan, BILMIYORUM)}>Bilmiyorum</Button>
  </section>)}</div>
}

export default function DtSecimScreen() {
  const { yer, planId } = usePlanYeri()
  return <Secim key={yer} yer={yer} planId={planId} />
}

function Secim({ yer, planId }: { yer: string; planId?: string }) {
  const programlar = useKatalog()
  const giderEslesmeleri = useGiderEslesmeleri()
  const bugun = useBugun()
  const [profil, setProfil] = useState<DestekProfili>()
  const [kayit, setKayit] = useState<SecimKaydi>()
  const [okumaHatasi, setOkumaHatasi] = useState(false)
  const [yenileme, setYenileme] = useState(0)
  const [yazmalar, setYazmalar] = useState(0)
  const [hatalar, setHatalar] = useState<Record<string, () => Promise<unknown>>>({})
  const [basvuruId, setBasvuruId] = useState<string>()
  const baslik = useRef<HTMLHeadingElement>(null)
  const odakla = useRef(false)
  const canli = useRef(true)
  const yazmaSurumu = useRef(new Map<string, number>())
  useEffect(() => { canli.current = true; return () => { canli.current = false } }, [])
  useEffect(() => {
    let guncel = true
    Promise.all([profilYukle(yer, bugun), secimYukle(yer)]).then(([p, s]) => {
      if (guncel) { setProfil(p); setKayit(s); setOkumaHatasi(false) }
    }).catch(() => { if (guncel) setOkumaHatasi(true) })
    return () => { guncel = false }
  }, [yer, bugun, yenileme])
  useEffect(() => { if (odakla.current) baslik.current?.focus() }, [kayit?.adim])

  const yaz = (alan: string, is: () => Promise<unknown>) => {
    const surum = (yazmaSurumu.current.get(alan) ?? 0) + 1
    yazmaSurumu.current.set(alan, surum)
    setYazmalar((n) => n + 1)
    is().then(() => {
      if (canli.current && yazmaSurumu.current.get(alan) === surum) setHatalar((h) => { const s = { ...h }; delete s[alan]; return s })
    }).catch(() => {
      if (canli.current && yazmaSurumu.current.get(alan) === surum) setHatalar((h) => ({ ...h, [alan]: is }))
    }).finally(() => { if (canli.current) setYazmalar((n) => n - 1) })
  }
  const degistir = <K extends keyof SecimKaydi,>(key: K, deger: SecimKaydi[K]) => {
    setKayit((k) => k && { ...k, [key]: deger })
    yaz(key, () => secimKaydet(yer, { [key]: deger }))
  }
  const cevapla = (alan: Alan, v: DestekProfili[Alan]) => {
    setProfil((p) => ({ ...p, [alan]: v }))
    yaz(alan, () => profilAlanKaydet(yer, alan, v, bugun))
  }
  const tercih = (t: DestekTercihi) => {
    setProfil((p) => ({ ...p, tercih: t }))
    yaz('tercih', () => tercihKaydet(yer, t, bugun))
  }
  const sonuc = useMemo(() => secimMotoru({ programlar, profil: profil ?? {}, ihtiyac: kayit?.ihtiyac, bugun, giderEslesmeleri }), [programlar, profil, kayit?.ihtiyac, bugun, giderEslesmeleri])
  const harita = useMemo(() => new Map(programlar.map((p) => [p.id, p])), [programlar])
  if (!kayit || !profil) return <div className="page dt-secim"><PageHeader title="Destek seçimi" description="Bilgileriniz okunuyor." />{okumaHatasi ? <><p role="alert">{OKUMA_HATASI}</p><Button onClick={() => setYenileme((x) => x + 1)}>Yeniden deneyin</Button></> : null}</div>
  const hataVar = Object.keys(hatalar).length > 0
  const { adim, ihtiyac, secilenler } = kayit
  const gruplar = { uygun: sonuc.programlar.filter((p) => p.sonuc === 'uygun'), belki: sonuc.programlar.filter((p) => p.sonuc === 'belki'), uygunDegil: sonuc.programlar.filter((p) => p.sonuc === 'uygun_degil') }
  const adaylar = [...gruplar.uygun, ...gruplar.belki]
  const gecersiz = secilenler.filter((id) => !adaylar.some((p) => p.programId === id))
  const cakisiyor = sonuc.gruplar.filter((g) => g.etkin && g.programIdleri.every((id) => secilenler.includes(id)))
  const sorun = gecersiz.length > 0 || cakisiyor.length > 0
  const secilenProgramlar = secilenler.flatMap((id) => { const p = harita.get(id); return p && !gecersiz.includes(id) ? [p] : [] })
  const basvuru = secilenProgramlar.find((p) => p.id === basvuruId) ?? secilenProgramlar[0]
  const not = sonucNotu(gruplar, profil)
  const git = (n: number) => { odakla.current = true; degistir('adim', n) }
  const ihtiyacYaz = (d: Partial<SecimIhtiyaci>) => degistir('ihtiyac', { ...ihtiyac, ...d })
  const programSec = (id: string, secili: boolean) => degistir('secilenler', secimiDegistir(secilenler, id, secili, sonuc))
  const kosulMetni = (metin: string, p: Program) => eskiMetniGoster(metin, metinKaynagi(p), bugun)

  return <div className="page dt-secim">
    <PageHeader title="Destek seçimi" kicker="Destek ve teşvik" description="Koşullarınızı yazın. Destekleri inceleyip seçim yapın." />
    <DtUyari />
    <p className="dt-secim-ilerleme" role="status">5 adımın {sayi.format(adim)}. adımı</p>
    <p className="dt-secim-kayit" role={hataVar ? 'alert' : 'status'}>{hataVar ? 'Son değişiklikleriniz kaydedilemedi. Bu sayfadaki bilgileriniz duruyor. Sayfayı yenilemeden kaydı yeniden deneyin.' : yazmalar ? 'Bilgileriniz kaydediliyor.' : 'Bilgileriniz kaydedildi.'}</p>
    {hataVar ? <Button disabled={yazmalar > 0} onClick={() => Object.entries(hatalar).forEach(([a, is]) => yaz(a, is))}>Kaydı yeniden deneyin</Button> : null}
    <h2 ref={baslik} tabIndex={-1}>{ADIMLAR[adim - 1]}</h2>
    {adim === 1 ? <><p>Bilmediğiniz alanları boş bırakabilirsiniz. Bu cevaplar planınıza yazılmaz.</p><ProfilSorulari profil={profil} bugun={bugun} degistir={cevapla} /></> : null}
    {adim === 2 ? <>
      <section className="dt-secim-bolum"><h3>Hangi giderleriniz var?</h3><p>Seçtiğiniz giderlerin hepsini her programda ayrı denetleriz.</p><div className="dt-secim-kutular">{GIDER_KALEMLERI.map((g) => <Checkbox key={g.id} checked={ihtiyac.giderIdleri.includes(g.id)} onChange={(e) => ihtiyacYaz({ giderIdleri: e.target.checked ? [...ihtiyac.giderIdleri, g.id] : ihtiyac.giderIdleri.filter((id) => id !== g.id) })}>{g.ad}</Checkbox>)}</div></section>
      <section className="dt-secim-bolum"><h3>Hangi faydaları arıyorsunuz?</h3><p>Tercihleriniz uygunluğu değiştirmez. İstediğiniz faydalar önce gösterilir.</p><div className="dt-secim-kutular">{(Object.keys(FAYDA_ADI) as FaydaTuru[]).map((f) => <div key={f}><Checkbox checked={ihtiyac.faydalar.includes(f)} onChange={(e) => ihtiyacYaz({ faydalar: e.target.checked ? [...ihtiyac.faydalar, f] : ihtiyac.faydalar.filter((x) => x !== f) })}>{FAYDA_ADI[f]}</Checkbox><p>{FAYDA_ETKISI[f]}</p></div>)}</div></section>
      <section className="dt-secim-bolum"><h3>Tercihleriniz</h3><div className="dt-secim-kutular"><Checkbox checked={Boolean(profil.tercih?.krediIstemiyorum)} onChange={(e) => tercih({ ...profil.tercih, krediIstemiyorum: e.target.checked })}>{TERCIH_KREDI}</Checkbox><Checkbox checked={Boolean(profil.tercih?.hisseIstemiyorum)} onChange={(e) => tercih({ ...profil.tercih, hisseIstemiyorum: e.target.checked })}>{TERCIH_HISSE}</Checkbox></div></section>
    </> : null}
    {adim === 3 ? <>
      <p>Bu sonuç bir ön eşleşmedir. Kesin kararı kurum verir.</p>
      {not ? <p>{not === 'bos' ? BOS_SONUC_METNI : ISE_OZEL_YOK_METNI}</p> : null}
      {(['uygun', 'belki', 'uygun_degil'] as const).map((grup) => {
        const liste = gruplar[grup === 'uygun_degil' ? 'uygunDegil' : grup]
        return <section className="dt-secim-bolum" key={grup}><h3>{SONUC_ADI[grup]} ({sayi.format(liste.length)})</h3>{!liste.length ? <p>Bu grupta program yok.</p> : <Collapse ghost items={liste.map((e) => {
          const p = harita.get(e.programId)!
          return { key: p.id, label: p.ad, children: <div className="dt-secim-kosullar">
            <p>{p.kurum}. Başvuru durumu: {DURUM_ADI[gecerliDurum(p, bugun)]}.</p>
            {e.terciheUymuyor ? <p>Program seçtiğiniz fayda veya tercihe uymuyor.</p> : null}
            <ul>{e.kosullar.map((k, i) => <li key={i}><strong>{kosulMetni(k.kosul, p)}</strong><p>{DURUM[k.durum]}. {kosulMetni(k.neden, p)}</p></li>)}</ul>
            <p>Koşulların kontrol tarihi: {tarihYaz(p.metinKontrol)}.</p>
            <a href={p.kaynak.url} target="_blank" rel="noopener noreferrer">Koşulların kaynağını açın</a>
            <Link to={`/destek/${p.id}`}>Programı inceleyin</Link>
          </div> }
        })} />}</section>
      })}
    </> : null}
    {adim === 4 ? <>
      <p>Seçiminiz başvuru veya destek onayı değildir.</p>
      {sonuc.gruplar.some((g) => g.kapsam === 'ayni_proje') ? <section className="dt-secim-alan"><label htmlFor="dt-secim-proje">Bu vergisel teşvikleri hangi projeler için düşünüyorsunuz?</label><Select id="dt-secim-proje" classNames={ACILIR} virtual={false} value={ihtiyac.proje ?? BILMIYORUM} options={[BILINMEYEN, { value: 'ayni', label: 'Aynı proje' }, { value: 'farkli', label: 'Farklı projeler' }]} onChange={(proje) => ihtiyacYaz({ proje })} /></section> : null}
      <div className="dt-secim-gruplar">{sonuc.gruplar.map((g) => <section key={g.id} className="dt-secim-bolum"><h3>{g.programIdleri.map((id) => harita.get(id)?.ad).join(' ve ')}</h3><p>{g.aciklama}</p>{g.kapsam === 'ayni_proje' && !g.etkin ? <p>Proje kapsamı kesinleşmeden bu seçenekler kapanmaz.</p> : null}<DtKaynak fact={g.kaynak} ad="Birlikte kullanma" /></section>)}</div>
      <p>Diğer programların birlikte kullanımı bilinmiyor. Kuruma sorun.</p>
      {sorun ? <div role="alert"><p>Birlikte seçtiğiniz programları yeniden inceleyin. Kapanan veya uygun olmayan seçimi kaldırın.</p>{gecersiz.map((id) => <Button key={id} onClick={() => degistir('secilenler', secilenler.filter((x) => x !== id))}>{harita.get(id)?.ad ?? 'Katalogdan kaldırılan program'} seçimini kaldırın</Button>)}</div> : null}
      <ul className="dt-secim-programlar">{adaylar.map((e) => {
        const p = harita.get(e.programId)!
        const kapatan = sonuc.gruplar.filter((g) => g.etkin && g.programIdleri.includes(p.id) && g.programIdleri.some((id) => id !== p.id && secilenler.includes(id)))
        const secili = secilenler.includes(p.id)
        return <li key={p.id} data-program={p.id}>
          <Checkbox checked={secili} disabled={!secili && kapatan.length > 0} onChange={(ev) => programSec(p.id, ev.target.checked)}>{p.ad}</Checkbox>
          <p>{SONUC_ADI[e.sonuc]}. {DURUM_ADI[gecerliDurum(p, bugun)]}.</p>
          {e.terciheUymuyor ? <p>Program seçtiğiniz fayda veya tercihe uymuyor.</p> : null}
          {kapatan.map((g) => <div key={g.id}><p>{harita.get(g.programIdleri.find((id) => id !== p.id)!)?.ad} programını seçtiğiniz için bu seçenek kapalı.</p><DtKaynak fact={g.kaynak} ad="Kapanma nedeni" /></div>)}
          {!secili && kapatan.length ? <Button onClick={() => programSec(p.id, true)}>Bunun yerine bu programı seçin</Button> : null}
        </li>
      })}</ul>
    </> : null}
    {adim === 5 ? <div className="dt-secim-ozet">
      {sorun ? <div role="alert"><p>Seçimlerinizde çakışma veya uygun olmayan program var.</p><Button onClick={() => git(4)}>Seçimleri yeniden inceleyin</Button></div> : null}
      <section className="dt-secim-bolum"><h3>Seçtiğiniz programlar</h3>{secilenProgramlar.length ? <ul>{secilenProgramlar.map((p) => <li key={p.id}>{p.ad}</li>)}</ul> : <p>Program seçmek için geri dönün.</p>}</section>
      <section className="dt-secim-bolum"><h3>Kuruma soracağınız sorular</h3>{secilenProgramlar.map((p) => {
        const e = sonuc.programlar.find((x) => x.programId === p.id)!
        return <section key={p.id}><h4>{p.ad}</h4><p>Bu programın güncel başvuru koşullarını karşılıyor muyuz?</p><ul>{e.kosullar.filter((k) => k.durum === 'bilinmiyor').map((k, i) => <li key={i}>{kosulMetni(k.kosul, p)} Bu koşulu nasıl doğrularız?</li>)}</ul></section>
      })}{sonuc.iliskiler.filter((x) => x.programIdleri.every((id) => secilenler.includes(id))).map((x) => <section key={x.programIdleri.join(':')}><h4>{x.programIdleri.map((id) => harita.get(id)?.ad).join(' ve ')}</h4><p>{x.aciklama}</p><p>Bu programları birlikte hangi koşullarda kullanabiliriz?</p>{x.kaynak ? <DtKaynak fact={x.kaynak} ad="Birlikte kullanma" /> : null}</section>)}</section>
      {!planId ? <p>Başvuru listesi için bir plan açın. Plansız seçimleriniz bu alanda saklanır.</p> : basvuru && !sorun ? <>
        <section className="dt-secim-alan"><label htmlFor="dt-secim-basvuru">Başvuruya eklenecek program</label><Select id="dt-secim-basvuru" classNames={ACILIR} virtual={false} value={basvuru.id} options={secilenProgramlar.map((p) => ({ value: p.id, label: p.ad }))} onChange={setBasvuruId} /></section>
        <DtBasvuruEkle key={basvuru.id} program={basvuru} />
      </> : null}
    </div> : null}
    <nav className="dt-secim-eylemler" aria-label="Seçim adımları"><Button disabled={adim === 1} onClick={() => git(adim - 1)}>Geri</Button>{adim < 5 ? <Button type="primary" disabled={adim === 4 && sorun} onClick={() => git(adim + 1)}>İleri</Button> : null}</nav>
  </div>
}
