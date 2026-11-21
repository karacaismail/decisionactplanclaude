/**
 * Gider ile program arasındaki bağlar. Bu dosya yalnız veridir.
 * Her bağ katalogdaki bir gider metnine birebir dayanır. Metin programın uygunGider ya da haricGider listesindedir.
 * Dizi sırası kullanılmaz. Metin değişirse giderEslesmeleri.test.ts testi bağın koptuğunu söyler.
 * Bağlar 20 Kasım 2026 Cuma günü katalog metninden elle çıkarıldı. Katalogda açıkça geçmeyen bağ eklenmedi.
 * Örneğin "Genel işletme giderleri" kira ya da hammadde diye yazmaz. Bu yüzden kira ve hammadde hiçbir programa bağlanmadı.
 * Bir harcamayı kısıtlayan koşullu metinler de bağ olmadı. Örneğin "Aynı faturanın başka programda kullanılan kısmı" böyledir.
 */
/** Test ve araç girişi. Ekranlar bu tabloyu ayrı JSON dosyasından yükler. */
import veri from './giderEslesmeleri.json'
import type { GiderEslesme } from './tipler'

export const GIDER_ESLESMELERI = veri as readonly GiderEslesme[]
