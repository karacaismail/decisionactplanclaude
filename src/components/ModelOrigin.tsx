import '@/styles/bilesen/ModelOrigin.css'
import type { MethodOrigin } from '@/data/modelOrigin'

const TYPES = { akademik: 'Akademik', standart: 'Standart', uygulayıcı: 'Uygulayıcı' }
const EVIDENCE = { güçlü: 'Güçlü', orta: 'Orta', zayıf: 'Zayıf', belirsiz: 'Belirsiz' }
const known = (text: string | number) => text === 'belirsiz' ? 'Belirsiz' : text

/** Kart ve yöntem paneli aynı kaynak bilgisini gösterir. */
export function ModelOrigin({ origin }: { origin: MethodOrigin }) {
  /* Kaynağı bilinmeyen kayıtta boş satırlar yerine yalnız durum notu görünür. */
  const unknownSource = origin.work === 'belirsiz'
  return (
    <section className="model-origin">
      <h3>Bu yöntem nereden geliyor?</h3>
      <dl>
        {unknownSource ? null : (
          <>
            <div><dt>Kaynak eser</dt><dd>{origin.work}</dd></div>
            <div><dt>Eserin yazarı</dt><dd>{known(origin.author)}</dd></div>
            <div><dt>Yayın yılı</dt><dd>{known(origin.year)}</dd></div>
            <div><dt>Kaynak türü</dt><dd>{origin.typeVerified ? TYPES[origin.type] : 'Belirsiz'}</dd></div>
          </>
        )}
        {unknownSource && origin.evidence === 'belirsiz' ? null : (
          <div><dt>Kanıt gücü</dt><dd>{EVIDENCE[origin.evidence]}</dd></div>
        )}
        <div><dt>Ana eleştiri</dt><dd>{origin.criticism}</dd></div>
      </dl>
      {origin.year !== 'belirsiz' ? <p>Yıl, gösterilen esere aittir. Yöntemin ilk kullanım yılı olmayabilir.</p> : null}
      {origin.evidenceNote ? <p>{origin.evidenceNote}</p> : null}
      <p>{origin.verified ? 'Kaynak bilgisi doğrulandı.' : 'Kaynak bilgisi doğrulanmadı.'}</p>
      {origin.verified ? <p>Bu doğrulama yöntemin etkisini kanıtlamaz.</p> : null}
      {origin.referenceUrl ? (
        <a href={origin.referenceUrl} target="_blank" rel="noreferrer">Kaynak kaydını aç (yeni sekmede açılır)</a>
      ) : null}
    </section>
  )
}
