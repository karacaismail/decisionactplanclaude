import '@/styles/bilesen/ModelOrigin.css'
import type { MethodOrigin } from '@/data/modelOrigin'

const TYPES = { akademik: 'Akademik', standart: 'Standart', uygulayıcı: 'Uygulayıcı' }
const EVIDENCE = { güçlü: 'Güçlü', orta: 'Orta', zayıf: 'Zayıf', belirsiz: 'Belirsiz' }
const known = (text: string | number) => text === 'belirsiz' ? 'Belirsiz' : text

/** Kart ve yöntem paneli aynı kaynak bilgisini gösterir. */
export function ModelOrigin({ origin }: { origin: MethodOrigin }) {
  const unknownSource = origin.work === 'belirsiz'
  const showEvidence = !unknownSource || origin.evidence !== 'belirsiz'
  return (
    <section className="model-origin">
      <h3>Bu yöntem nereden geliyor?</h3>
      {unknownSource ? <p>Bu yöntemin kaynağını henüz bulamadık.</p> : null}
      {showEvidence || origin.criticism ? (
        <dl>
          {unknownSource ? null : (
            <>
              <div><dt>Kaynak eser</dt><dd>{origin.work}</dd></div>
              <div><dt>Eserin yazarı</dt><dd>{known(origin.author)}</dd></div>
              <div><dt>Yayın yılı</dt><dd>{known(origin.year)}</dd></div>
              <div><dt>Kaynak türü</dt><dd>{origin.typeVerified ? TYPES[origin.type] : 'Belirsiz'}</dd></div>
            </>
          )}
          {showEvidence ? <div><dt>Kanıt gücü</dt><dd>{EVIDENCE[origin.evidence]}</dd></div> : null}
          {origin.criticism ? <div><dt>Ana eleştiri</dt><dd>{origin.criticism}</dd></div> : null}
        </dl>
      ) : null}
      <div className="model-origin-notes">
        {origin.criticism ? null : <p>Ana eleştiriyi henüz bulamadık.</p>}
        {origin.year !== 'belirsiz' ? <p>Yıl, gösterilen esere aittir. Yöntemin ilk kullanım yılı olmayabilir.</p> : null}
        {origin.evidenceNote ? <p>{origin.evidenceNote}</p> : null}
        {unknownSource ? null : <p>{origin.verified ? 'Kaynak bilgisi doğrulandı.' : 'Kaynak bilgisi doğrulanmadı.'}</p>}
        {origin.verified ? <p>Bu doğrulama yöntemin etkisini kanıtlamaz.</p> : null}
      </div>
      {origin.referenceUrl ? (
        <a href={origin.referenceUrl} target="_blank" rel="noreferrer" aria-label={`Kaynak kaydını aç (yeni sekmede açılır): ${origin.work}`}>Kaynak kaydını aç (yeni sekmede açılır)</a>
      ) : null}
    </section>
  )
}
