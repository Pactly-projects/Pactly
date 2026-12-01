---
title: 'Mağaza görünen adını URL’den bağımsız düzenleme'
type: 'feature'
created: '2026-12-01'
status: 'in-progress'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Onaylı mağazalar görünen adlarını sonradan değiştiremiyor. Görünen adın güncellenmesi mevcut herkese açık profil bağlantısını değiştirmemeli.

**Approach:** Mağazanın kendi profil düzenleme akışına görünen ad alanı ekle. Güncellemeyi mevcut profil kaydının `displayName` alanına uygula; rota kimliği ve public URL sabit kalsın.

</frozen-after-approval>

## Implementation Notes

- Onaylı profil düzenleme servisi ve panel formu mevcut; fakat API route'u, panel mutation hook'u ve form state/submit işleyicisi eksik.
- Public adres `/providers/:id` biçiminde, profildeki sabit `id` ile yönlendirilir; ismi URL/slug olarak kullanma veya değiştirme.
- Başvuru doğrulaması mağaza adını 2–80 karakterle sınırlar; profil düzenleme doğrulaması da aynı sınırı uygulamalı.
- PR dalındaki rapor endpoint'inde kaydetme işlemi araya girmiş; doğru akış yalnızca shop report oluşturmalı. Schema'dan silinen shop report açıklaması geri konmalı.
- TypeScript'i durduran mevcut eksik kapanışlar `app.ts`, `migrations.ts` ve `services-availability.test.ts` içinde düzeltildi.
- Odaklı testler servis/API güncellemesini, kimliğin korunmasını ve geçersiz adın reddedilmesini kapsamalı. Eski istek şekli desteklenmeye devam etmeli.
- Ad düzenleme backend, veritabanı ve panel akışına eklendi; değişiklik `displayName` ile sınırlı ve var olan profil `id`'sini koruyor.
- Profil düzenleme başarılı olduğunda public provider ve saved-shop sorgu önbellekleri geçersiz kılınıyor; onaysız profillerin form alanları devre dışı.
- İlgili `esbuild` parse kontrolleri ve DB düzeyinde ad güncelleme/profil kimliği koruma kontrolü geçti. Uçtan uca test/typecheck, mevcut branch'teki eksik export ve frontend tip/handler hataları nedeniyle çalıştırılamadı.
- Çalışma dalı `origin/main`'in 48 commit gerisinde. Senkronizasyon için gereken stash işlemi reddedildiğinden, değişiklikler güncel `main` üzerine taşınmadı.

## Review Triage Log

- `medium` — Profil adı değişince public/saved-shop listeleri eski adı tutabilirdi; provider ve saved-shop sorguları artık geçersiz kılınıyor.
- `medium` — Onaysız mağaza düzenleme formu kullanılamaz API çağrısı yapabiliyordu; onaylanana kadar alanlar ve kaydetme düğmesi devre dışı.
- `medium` — Eski API istemcilerinin `displayName` göndermediği senaryo kapsam dışıydı; eski istek adı koruyan route testi eklendi.
- `medium` — HTTP üzerinden geçersiz yeni adın hata ayrıntısı ve değişmeyen kayıt test edilmiyordu; 400 yanıtı ile kayıt korunmasını doğrulayan test eklendi.
- `false` — Oturum süresi alanının sayıya çevrilmesi tek başına geçersiz veriyi kabul ettirmez; backend `Number.isInteger` ile reddediyor ve profil formu hata ayrıntısını gösteriyor.
- `medium` — Discovery/search cache'i yeniden adlandırma sonrası bayat kalabilirdi; `["providers"]` önekindeki tüm sorgular geçersiz kılınıyor.
