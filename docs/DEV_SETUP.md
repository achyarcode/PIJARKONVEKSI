# Setup Development di Laptop Baru

Panduan menyalakan ulang project ini di mesin lain setelah repo di-push ke GitHub.
Semua langkah di bawah sudah diverifikasi pada Windows 11 + PowerShell.

Repository: `https://github.com/achyarcode/PIJARKONVEKSI`

## 1. Prasyarat

| Tool | Versi teruji | Catatan |
|---|---|---|
| Git | 2.56.x | Wajib |
| Node.js | v26.14.0 (npm 11.21.3) | Minimal Node 20 LTS |
| MySQL/MariaDB | Laragon 8.4 | `root` tanpa password di `127.0.0.1:3306` |
| GitHub CLI (opsional) | 2.106.x | Memudahkan `git push` tanpa token manual |

Install cepat di Windows (winget):

```powershell
winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
winget install --id Schniz.fnm -e --source winget --accept-package-agreements --accept-source-agreements
winget install --id GitHub.cli -e --source winget --accept-package-agreements --accept-source-agreements
```

Jika memakai `fnm`, aktifkan Node lebih dulu di setiap sesi terminal:

```powershell
fnm install 26.14.0
fnm use 26.14.0
node --version
```

## 2. Clone repo

```powershell
git clone https://github.com/achyarcode/PIJARKONVEKSI.git
cd PIJARKONVEKSI
```

Proyek ini **tidak perlu** ditaruh di `C:\laragon\www`.

## 3. Login GitHub (sekali saja per laptop)

```powershell
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git
```

Setelah `gh auth setup-git`, `git push`/`git pull` memakai kredensial gh dari
Windows Credential Manager/keyring — tidak perlu menempel token lagi.

## 4. Install dependency

```powershell
npm install
```

Repo memakai npm workspaces (`apps/web`, `apps/api`), jadi satu `npm install`
di root sudah memasang dependency frontend dan backend sekaligus.

## 5. Buat file `.env`

`.env` **tidak** ikut di git (berisi secret). Buat ulang dari template:

```powershell
Copy-Item .env.example .env
notepad .env
```

Nilai yang wajib disesuaikan:

| Variable | Nilai lokal |
|---|---|
| `DATABASE_URL` | `mysql://root@127.0.0.1:3306/pijar_konveksi` |
| `SESSION_SECRET` | string acak panjang (jangan pakai contoh) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | akun admin hasil seed |
| `WEB_ORIGIN` | `http://localhost:5173,http://localhost:4173` |
| `VITE_API_BASE_URL` | `http://localhost:4000` |
| `PUBLIC_BASE_URL` | `http://localhost:4000` |

## 6. Siapkan database

1. Buka Laragon → **Start All** (MySQL harus jalan).
2. Buat database kosong:

```powershell
mysql -u root -e "CREATE DATABASE IF NOT EXISTS pijar_konveksi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

3. Generate Prisma client, jalankan migration, lalu seed:

```powershell
npm run db:generate
npx prisma migrate deploy
npm run db:seed
```

`migrate deploy` dipakai agar tidak butuh shadow database.
Untuk membuat migration baru saat mengubah `prisma/schema.prisma`, gunakan
`npm run db:migrate` (butuh shadow database).

## 7. Jalankan

```powershell
npm run dev
```

- Web: `http://localhost:5173`
- API: `http://localhost:4000` (cek `GET /api/health`)
- Admin: `http://localhost:5173/admin/login`

Akun seed: `admin@pijarkonveksi.local` / `AdminPijar123!` — **ganti sebelum production**.

Tanpa MySQL, frontend tetap jalan memakai data contoh (fallback) dan endpoint
data API mengembalikan `503 DATABASE_UNAVAILABLE`.

## 8. Yang TIDAK ikut git (perlu dipindah manual)

| Path | Alasan | Cara pindah |
|---|---|---|
| `.env` | Berisi secret | Salin manual / buat ulang dari `.env.example` |
| `apps/api/uploads/` | Upload gambar, sengaja di-ignore | Salin folder via flashdisk/cloud jika data lama masih dipakai |
| `node_modules/` | Berukuran besar | Cukup `npm install` di laptop baru |
| Database MySQL | Data lokal | Cukup migration + seed, atau `mysqldump` untuk data nyata |

Jika hanya ingin melanjutkan koding, **cukup langkah 1–7**. Penyalinan
`uploads/` hanya perlu bila masih memakai gambar hasil upload di database lama.

## 9. Perintah harian

```powershell
npm run dev        # web + api bersamaan
npm run lint
npm run typecheck
npm run test
npm run build
npm run sitemap    # regenerate sitemap dari database
npm run db:studio  # Prisma Studio
```

## 10. Troubleshooting

| Gejala | Penyebab & solusi |
|---|---|
| `git`/`node`/`npm` tidak dikenali | PATH belum ter-refresh. Tutup-buka terminal, atau jalankan `fnm use 26.14.0`. |
| `P1001: Can't reach database server` | MySQL Laragon belum Start All, atau port bukan `3306`. |
| `PrismaClientInitializationError` | `npm run db:generate` belum dijalankan setelah `npm install`. |
| `503 DATABASE_UNAVAILABLE` | Sama seperti di atas; cek `DATABASE_URL` di `.env`. |
| `npm install` gagal di `prisma`/`esbuild` | Script install diblokir; jalankan ulang tanpa `--ignore-scripts`. |
| Gambar produk 404 | File `apps/api/uploads/` belum disalin dari laptop lama. |
| Push ditolak `403` | Belum login/scope kurang; ulangi `gh auth login` dengan scope `repo`. |

## 11. Checklist pindah laptop

- [ ] Git, Node.js, MySQL (Laragon) terpasang
- [ ] `git clone` berhasil
- [ ] `gh auth login` + `gh auth setup-git` selesai
- [ ] `npm install` tanpa error
- [ ] `.env` dibuat dari `.env.example` dan diisi
- [ ] Database `pijar_konveksi` dibuat
- [ ] `db:generate` → `migrate deploy` → `db:seed` sukses
- [ ] `npm run dev` → web & API hidup
- [ ] Login admin berhasil
- [ ] `npm run lint` dan `npm run typecheck` lulus
