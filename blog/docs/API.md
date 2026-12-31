# Blog API

Base URL: `NEXT_PUBLIC_API_URL` (ör. `http://localhost:3000`)

## Health

- `GET /api/health` — `{ status, db }` servis ve veritabanı durumu

## Cron / ops

- `GET|POST /api/cron/db-backup` — haftalık DB yedeği (Vercel Cron; `Authorization: Bearer $CRON_SECRET`). Ayrıntı: [db-backup-restore.md](./db-backup-restore.md)

## İletişim

- `POST /api/contact` — `{ name, email, message }` iletişim formu (rate limit; Resend gerekli)

## Auth

- `POST /api/auth/register` — kayıt
- `POST /api/auth/forgot-password` — `{ email, locale? }` şifre sıfırlama e-postası (Resend; dev’de `resetUrl` dönebilir)
- `POST /api/auth/reset-password` — `{ token, password, passwordConfirm }`
- `POST /api/auth/[...nextauth]` — NextAuth (giriş/çıkış)

## Blog

- `GET /api/blog?page&limit&q&tag&category` — yayınlanmış yazılar (`limit` en fazla sayfa boyutu seçeneklerinin en büyüğü; arama dışındakiler önbellekten)
- `GET /api/blog/[id]` — yazı detayı
- `POST /api/blog/add` — yazı oluştur (moderatör+, body: `tags`, `categories` virgüllü string)
- `PATCH /api/blog/[id]` — güncelle
- `DELETE /api/blog/[id]` — soft delete
- `GET /api/blog/admin` — tüm yazılar (SUPER_ADMIN)

## Yorumlar

- `GET /api/blog/[id]/comments` — onaylı yorumlar
- `POST /api/blog/[id]/comments` — yorum ekle (auth, `PENDING`)
- `GET /api/admin/comments` — bekleyen yorumlar (SUPER_ADMIN)
- `PATCH /api/admin/comments` — `{ id, status: APPROVED|REJECTED }`
- `POST /api/comments/[id]/reaction` — `{ type: LIKE|DISLIKE }` (auth)

## Kullanıcı

- `PATCH /api/user/profile` — profil güncelle
- `PATCH /api/user/password` — şifre değiştir

## Taksonomi

Önbellekten sunulur, yazılar değişince yenilenir.

- `GET /api/tags`
- `GET /api/categories`
- `GET /api/languages`

## Ana site (`home/`) için

Önbellekten sunulur, ayarlardan değiştirilince yenilenir.

- `GET /api/public/contact` — iletişim e-postaları
- `GET /api/public/resume` — varsayılan CV; yoksa 404

## Projeler

- `GET /api/projects` — yayınlanmış projeler
- `GET /api/projects/admin` — tüm projeler (SUPER_ADMIN)
- `POST /api/projects/admin` — proje oluştur
- `PATCH /api/projects/[id]` — proje güncelle
- `DELETE /api/projects/[id]` — soft delete

## Upload

- `POST /api/uploadthing` — UploadThing handler
- `POST /api/uploadthing/delete` — `{ fileKey }` orphan dosya silme (auth)
