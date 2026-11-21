import { programDysBelgeleri } from '../data/kanitlar'
import { DtBelgeIndirme } from './DtKaynak'

export function DtDysBelgeleri({ programId }: { programId: string }) {
  const belgeler = programDysBelgeleri(programId)
  if (!belgeler.length) return null
  return (
    <>
      <p>Destek Yönetim Sistemindeki işleminize uygun eki seçin.</p>
      <ul>
        {belgeler.map((b) => (
          <li key={b.id}>
            <DtBelgeIndirme ad={b.ad} adres={b.indirmeAdresi} />
            <p>{b.neden}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
