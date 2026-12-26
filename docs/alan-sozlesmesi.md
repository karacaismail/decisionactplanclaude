# Alan sözleşmesi

Kontrol motoru ve raporlar bu alan adlarını okur. Adım tanımları bu adları aynen kullanır. Başka alan eklenebilir. Bu adlar değiştirilemez.

Bir kontrol yalnız kendi adımlarını ve önceki adımları okur. Sıra [süreç haritasındadır](surec-haritasi.md). Hazırlık kontrolü ve teslim raporu yalnız Adım 00 ile Adım 18 arasını okur.

Alan adları kod adıdır ve değişmez. Ekranda görünen terimler [terim sözlüğündedir](terim-sozlugu.md). Örneğin `pist` anahtarı kalır. Ekranda "Kasa süresi" yazar.

Her adımın cevapları `plan.steps["NN"].values` altında durur. Adım 00 ve Adım 02 özel durumdur. Adım 00 `plan.profile` nesnesine yazar. Adım 02 hem kendi cevaplarına hem `plan.limits` nesnesine yazar.

| Adım | Alan | Tür | Ne için okunur? |
|---|---|---|---|
| 00 | customer, offering, regulation, team, teamSize, funding, market, start, paid, needsPremises, smallReversible, marketplaceSeller, marketplaceBuyer, description | profile | Koşullar ve Kontrol 1 |
| 01 | whys | repeater, satır alanı `why` | Kontrol 1 |
| 01 | exitDirection | segmented | Kontrol 1 |
| 01 | fitDomain, fitStory, fitAccess, fitSkill | rate 1 ile 5 | Kontrol 1 uyum puanı |
| 01 | partners | repeater | Rapor |
| 02 | successSentence | text | Rapor |
| 02 | stopRules | repeater, satır alanı `rule` | Kontrol 1, rapor |
| 02 | monthlyBurnKurus, cashKurus, budgetKurus | money | Kasa süresi, sınırlar, Kontrol 1, 4, 5 |
| 02 | deadline | date | Sınırlar |
| 02 | retriesPerDecision | number | Deneme hakkı |
| 02 | hoursPerWeek | number | Süre uyarısı |
| 02 | extraIncome | toggle | Kontrol 1 beklet satırı |
| 03 | rights | repeater | Kontrol 1 |
| 06 | interviews | repeater, satır alanları `person, role, recognizes (toggle), spendsToday (toggle), lastEvent, frequency, loss, ladder (evidenceLadder), quote` | Kontrol 2 |
| 07 | repeatMeasure, effortMeasure, lossMeasure | measure | Kontrol 2 |
| 08 | behavior, accessPath | textarea | Kontrol 2 ve 3 |
| 09 | reachNotes | textarea | Kontrol 3 |
| 09 | somCustomers, targetCustomers | number | Kontrol 3 pazar ölçütü |
| 11 | options | repeater, ilk satır sabit "Bugünkü yöntem", satır alanı `name` | Kontrol 3 |
| 11 | currentMethodWins | toggle | Kontrol 3 beklet satırı |
| 12 | skills | repeater, satır alanları `skill, plan (select: yap, satinAl, ortak, yok), partnerConfirmed (toggle)` | Kontrol 3 |
| 14 | mode | segmented: ucretli, ucretsiz | Kontrol 4 |
| 14 | canInvoice | toggle | Kontrol 4 |
| 14 | budgetOwner | text | Kontrol 4 |
| 14 | deliveryAuthorized | toggle | Kontrol 4 |
| 15 | threshold | threshold | Kontrol 4 |
| 15 | offers | repeater, satır alanları `person, result (select: kabul, ret), ladder (evidenceLadder), reason` | Kontrol 4 |
| 16 | contributionMid | money | Kontrol 5 |
| 16 | paymentDays | repeater, satır alanları `date, balanceAfterKurus (money)` | Kontrol 5, kasa grafiği |
| 17 | risks | repeater, satır alanları `risk, likelihood (rate 1 ile 3), impact (rate 1 ile 3), trigger, response, owner` | Kontrol 5 |
| 04 | factorNotes | repeater, satır alanları `factor, change, effect (select: firsat, tehdit), action` | Adım 18 durum özeti |
| 02 | horizon | textarea, isteğe bağlı | Teslim raporu, sınırlar |
| 09 | failedAttempts | repeater, satır alanları `who, what, why, difference` | Teslim raporu |
| 10 | assumptions | repeater. Yeni satır alanı `affectsPath` isteğe bağlıdır. | Teslim raporu |
| 12 | strengths | repeater, satır alanları `name, valuable, rare, hardToCopy, organized (select: evet, hayir), basis` | Adım 12 tamamlama kuralı, Adım 16 güç listesi, Adım 18 durum özeti, teslim raporu |
| 12 | bottleneck, bottleneckLimit, bottleneckAlt | text, isteğe bağlı | Teslim raporu, sınırlar |
| 12 | groupResource, groupTerms, groupDecider, groupDemand, groupExpectation, groupAutonomy, groupBasis | yalnız grup profilinde | Teslim raporu |
| 15 | validRequests, matchedRequests, registeredSellers, activeSellers, matchHours | number, yalnız pazar yeri profilinde | Teslim raporu |
| 15 | participants, beneficiaries, benefitNote | yalnız ücretsiz hizmette | Teslim raporu |
| 16 | commitmentsKnown (segmented: var, yok, bilinmiyor), spentKurus, commitments (repeater: `what, amountKurus, dueDate, basis`) | isteğe bağlı | Serbest bütçe hesabı, teslim raporu |
| 08 | blockerPerson | text, isteğe bağlı | Teslim raporu |
| 17 | dependencies (chips), dependencyNote | isteğe bağlı | Teslim raporu, sınırlar |
| 17 | dissents | repeater, satır alanları `who, about, view, response (select: kabul, suruyor, bekliyor)` | Teslim raporu |
| 17 | worstCase | textarea, isteğe bağlı | Teslim raporu, sınırlar, "En kötü durum" |
| 17 | stakeholders | repeater, isteğe bağlı, satır alanları `who, effect (select), how, plan` | Teslim raporu, "İşi etkileyen kişiler" |
| 04 | uncertainty1Level, uncertainty2Level | select, isteğe bağlı | Teslim raporu, belirsizlik seviyesi |
| 18 | crossSO, crossWO, crossST, crossWT | textarea, isteğe bağlı | Teslim raporu |
| 18 | crux, cruxWhy, cruxPaths, cruxAlt, cruxSplit, cruxEvidence, cruxCounter | metin ve kanıt bağı, isteğe bağlı | Teslim raporu |
| 18 | successConditions | repeater, satır alanları `condition, paths, measure, baseline, threshold, thresholdWhen (select: once, sonra), owner, support, counter, comment` | Teslim raporu |
| 18 | pathLinks | repeater, satır alanları `path, a, b, relation (select: destekliyor, celisiyor, bilinmiyor), reason` | Teslim raporu |
| 18 | paths | repeater, satır alanları `name, where, how, revenue, vehicle (select: kendimiz, satinAl, ortak), giveUp, evidence, evidenceIds (kanıt bağı), origin (select: so, wo, st, wt, baska), cost, reversible`. İlk satır "Bugünkü durumu sürdürmek"tir. | Kontrol 5, hazırlık kontrolü, teslim raporu |
| 18 | pathScores, counterMove | puanlama ve textarea | Teslim raporu |
| 18 | openDecisions | repeater, satır alanları `question, alternatives, basis, owner, dueDate, reversalCost, door` | Teslim raporu |
| S21 (2.1) | diagnosis, diagnosisWhy | text ve textarea | Strateji oluşturmanın bitişi, yönetici raporu |
| S21 (2.1) | setAside | textarea, isteğe bağlı | Yalnız kayıt |
| S22 (2.2) | options | repeater, satır alanları `name, what, source (select: hazirlik, yeni), difference` | Strateji oluşturmanın bitişi, 2.3 adımının denetimi |
| S23 (2.3) | tests | repeater, satır alanları `option, mustBeTrue, weakest, how, result (select: destek, karsi, sinanmadi)` | Strateji oluşturmanın bitişi |
| S23 (2.3) | fit | scoreMatrix, isteğe bağlı, dört ölçüt | Yalnız kayıt |
| 19 (2.4) | chosenPath, choiceReason, givenUp | text ve textarea | Strateji oluşturmanın bitişi, yönetici raporu, aksiyon planı |
| 19 (2.4) | winningAim, playField | text ve textarea | Adımın tamamlanması, yönetici raporu |
| S25 (2.5) | moves | repeater, satır alanları `move, serves, capability, have (select: var, kurulacak, disaridan)` | Strateji oluşturmanın bitişi, yönetici raporu |
| 20 (çıkış kontrolü) | qualityCheck | checklist, 5 madde | Strateji oluşturmanın bitişi |
| 20 (çıkış kontrolü) | approvedBy, approvedAt | text ve date | Strateji oluşturmanın bitişi |
| U31 (3.1) | objective | text | Yalnız kayıt. Aksiyon planı bu alanı okumaz. |
| U31 (3.1) | keyResults | repeater, satır alanları `kr, baseline, target` | Adımın denetimi |
| U32 (3.2) | now, next, later | repeater, satır alanları `action, owner, dueDate` | Aksiyon planı, 3.3 adımının önerisi |
| U33 (3.3) | resources | repeater, satır alanları `item, budgetKurus (money), people` | Kaynak hesabı |
| U33 (3.3) | resourceOwner, resourceShift | text ve textarea | Adımın tamamlanması |
| 21 | buildWeeks | number | Adım 21 uyarısı |
| 22 | measure1, measure2, measure3, benefitMeasure | measure | Kontrol 6 |
| 22 | harmLimit | text | Rapor |
| 24 | results | repeater, satır alanları `channel, costKurus (money), reached, tried, paying` | Kontrol 7 |
| 25 | harmObserved | toggle | Kontrol 6 |
| 25 | pivotObserved | select: geriDonmuyor, beklenmedikAmac, odemeYok, yok | Kontrol 6 |
| 25 | hasIdeas | toggle | Kontrol 6 |
| 26 | cyclesDone | number | Kontrol 7 |
| 28 | signal | segmented: var, yok, bilinmiyor | Kontrol 7 |
| 29 | ltvKurus, cacKurus | money | Kontrol 7 |
| 29 | trendUp, cashFalling | toggle | Kontrol 7 |
| 31 | done | checklist | Kontrol 7 |
| 32 | delayGrowing | toggle | Kontrol 7 |
| 33 | direction | segmented: buyut, surdur, devret, kapat | Kontrol 8 |
| 33 | trialResult | segmented: ayni, farkli, bilinmiyor | Kontrol 8 |
| 33 | cashHolds | toggle | Kontrol 8 |
| 34 | acceptedInWriting | toggle | Kontrol 8 |

Para alanları kuruş cinsinden tam sayı tutar. Örneğin 1.250,50 TL için 125050.

## Adım kimlikleri ve kodlar

Strateji oluşturma ve strateji uygulama adımları ekranda alt aşama koduyla görünür. Veride ise kimlikleriyle durur.

| Kimlik | Ekrandaki kod | Ad |
|---|---|---|
| S21 | 2.1 | Teşhis |
| S22 | 2.2 | Seçenekler |
| S23 | 2.3 | Sınama |
| 19 | 2.4 | Seçim ve vazgeçiş |
| S25 | 2.5 | Ana hamleler ve gerekli yetkinlikler |
| 20 | Çıkış kontrolü | Strateji belgesi |
| U31 | 3.1 | Hedef ve gösterge |
| U32 | 3.2 | Ana işler ve sorumlular |
| U33 | 3.3 | Kaynak ve bütçe |

Öteki adımlar ekranda "Adım" sözüyle ve numarasıyla görünür. Örneğin "Adım 12".

## Strateji gözden geçirme kaydı

Kayıtlar `plan.strategyReviews` dizisinde durur. Son kayıt geçerlidir.

| Alan | Tür | Anlamı |
|---|---|---|
| holds | evet, kismen, hayir | "Seçim hâlâ doğru mu?" sorusunun cevabı |
| decision | surdur, duzelt, yenidenAc | Karar sahibinin kararı |
| reason | metin, en az 20 karakter | Gerekçe |
| evidence | metin, isteğe bağlı | Kararın dayandığı gözlem ya da sayı |
| decidedBy, decidedAt | metin ve tarih | Karar sahibi ve karar zamanı |

## Sürüm 3 taşıması

Eski kayıtta hedef ve iş alanları Adım 19'da durur. Yazılım açılışta bu alanları taşır:

- `objective` ve `keyResults` alanları U31 adımına geçer.
- `now`, `next`, `later` ve `weeklyBottleneck` alanları U32 adımına geçer.

Yeni adımda değer varsa yazılım üstüne yazmaz. İçe alınan eski dosya da aynı taşımadan geçer.

## Hedef takibi kaydı

Hedef takibi isteğe bağlıdır. Kayıt `plan.okr` alanında durur. Kayıt profilde, sınırlarda ya da U31 adımında durmaz. Kurallar [OKR araştırma raporundadır](okr-arastirma-raporu.md).

Hiçbir kontrol bu alanı okumaz. Hazırlık ölçütleri, kümeler, bakılmayan alanlar ve teslim raporu da okumaz. `src/engine/okr-yalitim.test.ts` testi bunu sınar. Bu alanı yalnız aksiyon planı okur. Hedef takibi kapalıysa aksiyon planında bu bölüm görünmez. Hiç hedef yazılmadıysa da bölüm görünmez.

| Alan | Tür | Anlamı |
|---|---|---|
| enabled | evet ya da hayır | Hedef takibi açık mı? Kayıt yoksa hedef takibi kapalıdır. |
| changedAt | tarih | Anahtarın son değiştiği an |
| periods | liste | Dönemler. Bir dönem 3 aydır. Son dönem kapanmadıysa açık dönemdir. |
| periods[].objectives | liste, en çok 3 | Hedefler. Satır alanları `id, title, kind (kesin, zorlu), owner, sourceMove, indicators` |
| objectives[].indicators | liste, en çok 5 | Göstergeler. Satır alanları `id, name, baseline, target, unit, owner, checkIns` |
| indicators[].checkIns | liste | Haftalık durum. Satır alanları `at, value, confidence (evet, belki, hayir), note` |
| periods[].taskLinks | nesne | 3.2 adımındaki iş ile göstergenin bağı. Anahtar işin satır kimliğidir. |
| periods[].closedAt, learned | tarih ve metin | Dönemin kapandığı an ve öğrenilen |

Kurallar şunlardır:

1. Başlangıç değeri ve varılacak sayı ya sayıdır ya da boştur. Sayı olmayan değer boş sayılır.
2. Anahtar karar sürümünü artırmaz. Anahtar hiçbir kararı eskitmez.
3. Anahtar kapanınca kayıt silinmez. Plan dosyası indirilince kayıt dosyaya girer.
4. Bozuk kayıt açılışta atılır. Plan reddedilmez. Şema sürümü değişmez.

## Yöntem kökeni

Katalogdaki 128 yöntemin kökeni `src/data/models.json` dosyasındaki `origin` alanında durur.
Bu bilgi plan cevaplarına yazılmaz. Planın veri sürümü değişmez.
Tür tanımı `src/data/modelOrigin.ts` dosyasındadır.

| Alan | İzinli değer | Anlamı |
|---|---|---|
| `work` | Metin ya da `belirsiz` | Atıf yapılan eserin adı |
| `author` | Metin ya da `belirsiz` | Yayımlanmış eserin yazarı |
| `year` | Pozitif tam sayı ya da `belirsiz` | Atıf yapılan yayının yılı |
| `type` | `akademik`, `standart`, `uygulayıcı` | Kaynak yayının türü |
| `typeVerified` | `true` ya da `false` | Kaynak türü doğrulandı mı? |
| `evidence` | `güçlü`, `orta`, `zayıf`, `belirsiz` | Yöntemin etkisine ilişkin kanıt gücü |
| `criticism` | Tek kısa cümle ya da `null` | Ana eleştiri ya da uygulama sınırı |
| `verified` | `true` ya da `false` | Eser, yazar, yıl ve yöntemle ilişkisi doğrulandı mı? |
| `referenceUrl` | HTTPS bağlantısı ya da `null` | Kontrol edilen kaynak kaydı |
| `evidenceNote` | İsteğe bağlı metin | Kanıt değerlendirmesinin kaynağı ve sınırı |

Yıl, yöntemin ilk ortaya çıktığı yıl olmak zorunda değildir.
Örneğin Scrum kaydı, 2020 tarihli rehbere dayanır.
Kaynak kaydı doğrulanmış olsa da yöntemin etkisi belirsiz olabilir.
Doğrulama, başarı sözü değildir.

Eser, yazar veya yıl belirsizse `verified` değeri `false` olur.
Doğrulanmış kayıtta kaynak bağlantısı zorunludur.
Kaynağı bulunamayan kayıtta `uygulayıcı` geçici bir türdür.
Bu kaydın `typeVerified` değeri `false` olur. Eseri belirsiz kayıtta ekran eser, yazar, yıl ve tür satırlarını göstermez.
Bu kayıtta kanıt gücü de belirsizse kanıt satırı görünmez.
Ekran bu kayıtta "Bu yöntemin kaynağını henüz bulamadık." notunu gösterir.
Ana eleştiri bulunamadıysa `criticism` değeri `null` olur. Ekran "Ana eleştiriyi henüz bulamadık." notunu gösterir.
Tüketiciler `typeVerified` değerini kontrol etmeden türü gerçek kaynak bilgisi sayamaz.
Bu değer `false` ise tür sınıflamasına katılmaz.
Kaynak bulunduğunda ekip bu geçici türü yeniden değerlendirir.
Doğrulanmış kaynak kaydında `typeVerified` değeri de `true` olmalıdır.

Kanıt değerlendirmesi [Güvenilir strateji yöntemleri raporunu](<../reports/Güvenilir strateji yöntemleri.md>) izler.
Raporun "Karışık" düzeyi `belirsiz` olarak saklanır.
Karışık düzeydeki yöntemlerde ekran "Araştırmaların sonuçları birbirini tutmuyor." açıklamasını gösterir.
Eşleştirme, raporun ayrıntılı "Tablo B" değerlendirmesini esas alır.
Rapordaki sonraki özet tablo farklı düzeyler verir. Bu fark teslim notunda açıklanır.
Porter için de fark vardır. Ayrıntılı tablo kanıtı incelenmemiş sayar. Sonraki açıklama vaka kanıtından söz eder.
Raporda sonuç kanıtı incelenmeyen yöntemler de `belirsiz` kalır.
Rapor dışındaki eleştiriler uygulama sınırı yorumudur. Bunlar araştırma sonucu olarak sunulmaz.
Bu yöntemlerin kanıt gücü ayrıca değerlendirilene kadar `belirsiz` kalır.

Popüler iş kitapları ve meslek rehberleri `uygulayıcı` türündedir.
Hakemli araştırmalar ve akademik kuram eserleri `akademik` türündedir.
Tür, yazarın mesleğine göre belirlenmez. Atıf yapılan yayının amacı ve biçimi esas alınır.
Porter'ın iş kitabı uygulayıcı kaydıdır. Festinger'in kuram eseri akademik kayıttır.
Bir rehberin resmî olması, rehberi kendiliğinden standart yapmaz.
ISO kaydı eklenirse yalnız standardın adı ve numarası yazılır.
Standart maddeleri kopyalanmaz.

Kart ve panel aynı `ModelOrigin` bileşenini kullanır.
`MethodsScreen` kartı, `ModelChips` ise paneli açar.
Yeni bölüm mevcut tasarım tokenlarını kullanır. Renk ve boyut sabitlenmez.
Kabul genişliği önce 320 CSS px olur. Okunabilir metin 14 CSS px altına inmez.
Kaynak bağlantısı ortak klavye odağı ve hareket kurallarını kullanır.

Bu komutlar veri sözleşmesini ve görünümü sınar:

```bash
npm run test -- src/data/modelOrigin.test.ts src/components/ModelOrigin.test.tsx
npm run lint
npm run test:unit
PLAYWRIGHT_PORT=5198 npm run test:e2e -- tests/yontem-kokeni.spec.ts --project=chromium-320 --workers=1
```

Tarayıcı kontrolünün çalışmaması geçerli sonuç sayılmaz.
Sonuçlar [Öneri 8 teslim notundadır](qa/yontem-kokeni.md).

