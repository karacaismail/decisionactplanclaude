import '@/styles/bilesen/DtFaydalar.css'
import { FAYDA_ADI, FAYDA_ETKISI, KATILIMCI_ETKISI } from '../data/faydalar'
import { programEtiketleri } from '../data/etiketler'
import { SOZLUK } from '../data/sozluk'
import type { FaydaTuru, Program } from '../data/tipler'
import { tutarYaz } from '../motor/para'
import { alanMetni } from '../motor/tazelik'
import { DtEtiket } from './DtEtiket'

const TERIM: Partial<Record<FaydaTuru, string>> = {
  hibe: 'hibe',
  vergi_sgk: 'tesvik',
  kredi: 'kredi',
  ortaklik: 'ortaklikYatirimi',
  kefalet: 'kefalet',
}

export function DtFaydalar({ program, bugun }: { program: Program; bugun: string }) {
  return (
    <>
      {programEtiketleri(program.id).map((etiket) => <DtEtiket key={etiket}>{etiket}</DtEtiket>)}
      {program.faydalar.map((fayda) => {
        const terim = SOZLUK.find((t) => t.id === TERIM[fayda])
        const eskiTavan = program.faydalar.length === 1
          && ((fayda === 'hibe' && program.tutar.tavanTuru === 'hibe_tavani')
            || (fayda === 'kredi' && program.tutar.tavanTuru === 'kredi_anaparasi'))
          ? program.tutar.tavan : undefined
        const tavan = program.faydaTavanlari?.[fayda] ?? eskiTavan
        /* Tutar kendi para biriminde yazılır. Para birimi yoksa tutar yazılmaz. Uygulama çeviri yapmaz. */
        const paraBirimi = program.tutar.paraBirimi
        return (
          <div key={fayda}>
            {terim ? (
              <details className="dt-fayda-terim">
                <summary><DtEtiket>{FAYDA_ADI[fayda]}</DtEtiket></summary>
                <p>{terim.anlam}</p>
              </details>
            ) : <DtEtiket>{FAYDA_ADI[fayda]}</DtEtiket>}
            <p>{program.kategori === 'katilimciya_odeme' && fayda === 'hizmet' ? KATILIMCI_ETKISI : FAYDA_ETKISI[fayda]}</p>
            {tavan && paraBirimi ? <p>Üst sınır: {alanMetni(tavan, bugun, (value) => tutarYaz(value, paraBirimi))}</p> : null}
          </div>
        )
      })}
    </>
  )
}
