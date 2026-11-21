/** Her bağ programın belge listesinde birebir geçen bir metne dayanır. */
interface ProgramBelgesi {
  programId: string
  ortakBelgeId: string
  kanitMetni: string
}

const bag = (programId: string, ortakBelgeId: string, kanitMetni: string): ProgramBelgesi => ({ programId, ortakBelgeId, kanitMetni })

export const PROGRAM_BELGELERI: readonly ProgramBelgesi[] = [
  bag('tubitak1501', 'k10', 'KOBİ beyannamesi'),
  bag('tubitak1501', 'k20', 'Ar-Ge personelinin kişi, ay ve proje listesi'),
  bag('tubitak1501', 'k25', 'Proforma faturalar'),
  bag('tubitak1507', 'k10', 'KOBİ beyannamesi'),
  bag('tubitak1707', 'k44', 'Şirketle bağı olan tarafların listesi'),
  bag('kosgebIsKurma', 'k1', 'Ticaret Sicil Gazetesi'),
  bag('kosgebGirisimciA', 'k1', 'Ticaret Sicil Gazetesi'),
  bag('kosgebGirisimciA', 'k10', 'KOBİ beyannamesi'),
  bag('kosgebIsletmeGelistirme', 'k10', 'KOBİ beyannamesi'),
  bag('kosgebIsletmeGelistirme', 'k8', 'Tescilli NACE kodu'),
  bag('kosgebKapasite', 'k10', 'KOBİ beyannamesi'),
  bag('tb10962Atilim', 'k32', 'Kurumdan alınmış yazılı ön sınıflandırma görüşü'),
  bag('tb10962Atilim', 'k14', 'Destek Yönetim Sistemi kaydı ve kullanıcı yetkilendirmesi'),
  bag('tb10962Atilim', 'k33', 'Yabancı müşteri sözleşmesi, faturası ve tahsilat kaydı'),
  bag('tb10962Atilim', 'k31', 'Kapsama alınma tarihini ve harcama tarihlerini gösteren tablo'),
  bag('teknogirisimRozeti', 'k1', 'Ticaret Sicil Gazetesi'),
  bag('teknogirisimRozeti', 'k10', 'KOBİ beyannamesi'),
  bag('kanun5746', 'k27', 'Ar-Ge personelinin ayrı bordrosu'),
  bag('vergi11257', 'k34', 'Hizmetin yurt dışında kullanıldığını gösteren belge'),
  bag('sgk4447', 'k37', 'Yeni çalışanın koşulları sağladığını gösteren liste'),
  bag('sgk4447', 'k38', 'Ortalama çalışan sayısı hesabı'),
  bag('iskurIep', 'k39', 'Katılımcıların ay ay listesi'),
]

export function programOrtakBelgeIdleri(programId: string, belgeler: readonly string[]): string[] {
  return [...new Set(PROGRAM_BELGELERI
    .filter((b) => b.programId === programId && belgeler.includes(b.kanitMetni))
    .map((b) => b.ortakBelgeId))]
}

export function programOrtakBelgeId(programId: string, kanitMetni: string): string | undefined {
  return PROGRAM_BELGELERI.find((b) => b.programId === programId && b.kanitMetni === kanitMetni)?.ortakBelgeId
}
