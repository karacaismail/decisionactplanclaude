/**
 * Destek ve teşvik modülü. Bu modül numaralı üç aşamanın dışında durur.
 * Menüde ayrı ve numarasız bir grup olarak görünür.
 * Program listesi, eşleşme, belge listesi, gider rehberi, sözlük ve örgütler ekranı plan istemez. Başvuru ekranında kurum soruları plansız açılır. Kayıtlar açık plan ister.
 * Finansman görünümü açık plan ister. Görünüm planı yalnız okur.
 */
import type { ModuleManifest } from '@/platform/types'

const GROUP = 'Destek ve teşvik'

const manifest: ModuleManifest = {
  id: 'destek',
  title: 'Destek ve teşvik',
  schemaVersion: 1,
  cssPrefix: 'dt-',
  nav: [
    { to: '/destek', label: 'Destek programları', icon: 'handCoins', requiresPlan: false, group: GROUP },
    { to: '/destek/eslesme', label: 'Size uygun destekler', icon: 'target', requiresPlan: false, group: GROUP },
    { to: '/destek/secim', label: 'Destek seçimi', icon: 'kanban', requiresPlan: false, group: GROUP },
    { to: '/destek/basvurular', label: 'Başvurularım', icon: 'files', requiresPlan: false, group: GROUP },
    { to: '/destek/belgeler', label: 'Belge ve kanıt listesi', icon: 'clipboard', requiresPlan: false, group: GROUP },
    { to: '/destek/giderler', label: 'Gider rehberi', icon: 'receipt', requiresPlan: false, group: GROUP },
    { to: '/destek/finansman', label: 'Finansman görünümü', icon: 'chartBar', requiresPlan: true, group: GROUP },
    { to: '/destek/sozluk', label: 'Destek sözlüğü', icon: 'bookBookmark', requiresPlan: false, group: GROUP },
    { to: '/destek/orgutler', label: 'Meslek örgütleri ve birlikler', icon: 'folder', requiresPlan: false, group: GROUP },
  ],
  routes: [
    { path: '/destek', title: 'Destek ve teşvik programları', requiresPlan: false, load: () => import('./screens/DtProgramlarScreen') },
    { path: '/destek/eslesme', title: 'Size uygun destekler', requiresPlan: false, load: () => import('./screens/DtEslesmeScreen') },
    { path: '/destek/secim', title: 'Destek seçimi', requiresPlan: false, load: () => import('./screens/DtSecimScreen') },
    { path: '/destek/basvurular', title: 'Başvurularım', requiresPlan: false, load: () => import('./screens/DtBasvurularScreen') },
    { path: '/destek/belgeler', title: 'Belge ve kanıt listesi', requiresPlan: false, load: () => import('./screens/DtBelgelerScreen') },
    { path: '/destek/giderler', title: 'Gider rehberi', requiresPlan: false, load: () => import('./screens/DtGiderlerScreen') },
    { path: '/destek/finansman', title: 'Finansman görünümü', requiresPlan: true, load: () => import('./screens/DtFinansmanScreen') },
    { path: '/destek/sozluk', title: 'Destek sözlüğü', requiresPlan: false, load: () => import('./screens/DtSozlukScreen') },
    { path: '/destek/orgutler', title: 'Meslek örgütleri ve birlikler', requiresPlan: false, load: () => import('./screens/DtOrgutlerScreen') },
    { path: '/destek/:programId', title: 'Destek programı', requiresPlan: false, example: '/destek/ornek-program', load: () => import('./screens/DtProgramScreen') },
  ],
  lifecycle: () => import('./lifecycle'),
}

export default manifest
