# Veritabanı yedekleme ve geri yükleme

## Ne işe yarar?

Haftalık Vercel Cron (`0 3 * * 0` UTC) iki şey üretir:

1. **Full DB yedeği** (`db-backup-YYYY-MM-DD`) — felaket kurtarma / restore
2. **Public snapshot** (`public-snapshot-latest`) — secret’sız okuma kopyası (blog, proje, dil, taxonomy, site owner). DB kapalıyken public GET’ler buradan beslenir.

Neon compute hours bitince admin/yazma yine çalışmaz; public sayfalar önbellekteki son hâliyle, önbellekte yoksa son snapshot ile okunur kalır. Full restore için yine yeni Postgres + dump gerekir.

## Otomatik yedek

| Öğe | Değer |
|-----|--------|
| Endpoint | `GET` / `POST` `/api/cron/db-backup` |
| Schedule | Pazar ~03:00 UTC (Hobby’de saat içinde kayabilir) |
| Auth | `Authorization: Bearer ${CRON_SECRET}` |
| Full saklama | Son 4 haftalık + ayın 1’i yedeklerinden son 3 |
| Son yedek | **En güncel full yedek asla silinmez** |
| Public snapshot | Unique id ile yüklenir; en son 2 tutulur; **önce silme yok** |

UploadThing silinen `customId`’yi hemen yeniden kullanmaya izin vermez. Bu yüzden her yedek `db-backup-YYYY-MM-DD-<unique>` alır; yüklemeden önce silme yapılmaz.

### Şifreleme

Full yedek, yüklenmeden önce AES-256-GCM ile şifrelenir (`.json.gz.enc`). Anahtar `BACKUP_ENCRYPTION_KEY`, o yoksa `NEXTAUTH_SECRET` değişkeninden türetilir. **Anahtarı parola yöneticisinde de sakla:** kaybolursa yedek açılamaz, değişirse eski yedekler için eski anahtar gerekir.

Bu değişiklikten önce yüklenen `.json.gz` yedekler şifresizdir.

### Gerekli env (Vercel)

- `CRON_SECRET` — güçlü rastgele string; Vercel Cron bunu Bearer olarak gönderir
- `UPLOADTHING_TOKEN` — zaten kullanılıyor
- `BACKUP_ENCRYPTION_KEY` — `openssl rand -base64 32`; boşsa `NEXTAUTH_SECRET` kullanılır
- `UPLOADTHING_PRIVATE_FILES` — UploadThing’de özel dosya açıksa `true`
- `POSTGRES_PRISMA_URL` / `POSTGRES_URL_NON_POOLING`

### Manuel tetikleme

```powershell
curl.exe -X POST "https://blog.tunahanipek.com/api/cron/db-backup" `
  -H "Authorization: Bearer $env:CRON_SECRET"
```

Başarıda `{ ok: true, customId, bytes, publicSnapshot, pruned, rowCounts }` döner.

## Yedeği indirme

1. UploadThing dashboard’da `db-backup-*.json.gz.enc` (eskiler `.json.gz`) veya `public-snapshot-latest.json.gz` bul, veya
2. Sunucuda `UTApi.getSignedURL(customId, { keyType: 'customId' })` kullan.

Dosyayı elle açman gerekmez: geri yükleme betiği `.json.gz.enc`, `.json.gz` ve `.json` biçimlerini okur.

## Geri yükleme (özet)

Prisma mantıksal dump kullanıldığı için `pg_restore` **yok**.

1. Yeni (veya boş) Postgres oluştur (Supabase / Neon yeni proje / VPS / Docker).
2. Hedef DB URL’lerini `.env` / Vercel’e yaz:
   - `POSTGRES_PRISMA_URL`
   - `POSTGRES_URL_NON_POOLING`
3. Şemayı kur:

```bash
cd blog
yarn db:migrate:deploy
```

4. Dump’ı içe aktar:

```bash
# Şifreli yedek için, yedeği alan ortamdaki anahtar gerekir
BACKUP_ENCRYPTION_KEY=… yarn db:restore-backup path/to/db-backup-YYYY-MM-DD.json.gz.enc
```

Script tabloları FK sırasıyla `createMany` ile yazar; `_BlogToTag` / `_BlogToCategory` join’lerini ve Comment self-relation’ı iki geçişte bağlar.

5. Vercel’de env kaydet → **yeniden dağıt**. Public sayfalar içerik panelden değişene kadar önbellekte kalır; veritabanına doğrudan yazılan kayıtlar (restore, `yarn seed`, elle SQL) ancak yeni dağıtımla görünür.
6. `GET /api/health` ile `db: ok` doğrula.

## Notlar

- Full dump içinde API anahtarları, hash’lenmiş şifreler ve webhook secret’ları vardır; dosyayı gizli tut.
- Public snapshot’ta şifre / OAuth / AI key / webhook secret **yok**.
- UploadThing uygulama ayarında mümkünse dosyaları private tut; indirme için signed URL kullan.
- Aynı gün ikinci full yedek aynı `customId`’yi değiştirir (önce silinir, yeniden yüklenir).
- Neon compute tükenmişken Cron fail eder; UploadThing’teki son başarılı full yedek + public snapshot kalır.
