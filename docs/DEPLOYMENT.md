# Deployment & Operations

## 1. Environment
| Environment | Tujuan | Data |
|---|---|---|
| Local | Pengembangan | Dummy |
| Staging | Uji penerimaan | Test |
| Production | Website publik | Data usaha sebenarnya |

### Local development (Laragon)
- MySQL Laragon 8.4 di `127.0.0.1:3306`, user `root` (default tanpa password).
- `DATABASE_URL="mysql://root@127.0.0.1:3306/pijar_konveksi"`.
- Jalankan `npx prisma migrate deploy` lalu `npm run db:seed`.
- `WEB_ORIGIN` mencakup `http://localhost:5173` dan `http://localhost:4173` (dev + preview).
- Project tidak perlu ditaruh di `C:\laragon\www`; jalankan lewat `npm run dev`.

## 2. Komponen hosting
Hosting: **Hostinger Premium Web Hosting** — sudah berlangganan.
- Frontend React: build statis (`dist`) disajikan dari domain/subdomain; SPA rewrite diarahkan ke `index.html`.
- Backend Express: aplikasi Node.js lewat panel Hostinger; mendukung proses long-running (server Express), tetapi **tanpa port kustom** — baca `process.env.PORT` yang diberikan panel.
- Database: MySQL/MariaDB (MariaDB 10.5) dari panel Hostinger.
- Image storage: folder filesystem pada akun Hostinger (`STORAGE_LOCAL_DIR`) di balik `StorageService`.
- Domain: `pijarkonveksi.com` sudah dibeli & SSL aktif, tetapi saat ini menjalankan **Laravel/PHP** dan belum ada deployment Node.js.
- HTTPS: SSL aktif untuk `pijarkonveksi.com`.
- Batasan paket: tanpa WebSocket inbound, Docker, Redis, Python; request maksimum **120 detik**; tugas panjang harus memakai **cron job**.

Rencana domain: jalankan aplikasi baru di **subdomain** (mis. `app.pijarkonveksi.com` untuk frontend dan `api.pijarkonveksi.com` untuk backend) agar situs Laravel tetap berjalan; arahkan domain utama saat aplikasi siap. Catatan: SSL untuk `pijarkonveksi.ac.id` dan `tehibukota.pijarkonveksi.ac.id` masih gagal (masalah konfigurasi sertifikat, bukan keterbatasan paket).

## 3. Environment variables
Contoh nama:
- `NODE_ENV`
- `PORT` / `API_PORT`
- `DATABASE_URL`
- `SESSION_SECRET`
- `SESSION_TTL` (opsional)
- `WEB_ORIGIN`
- `VITE_API_BASE_URL`
- `STORAGE_DRIVER` (mis. `local`)
- `STORAGE_LOCAL_DIR`
- `PUBLIC_BASE_URL`
- `UPLOAD_MAX_SIZE`
- `UPLOAD_ALLOWED_MIME`

Jangan commit nilai secret. `.env.example` hanya berisi nama variable dan placeholder.

## 4. Deployment checklist (Hostinger)
1. Review kode dan dokumentasi.
2. Jalankan lint, typecheck, test, dan build secara lokal.
3. Tentukan penempatan: subdomain baru (`app`/`api.pijarkonveksi.com`) agar Laravel lama tetap jalan.
4. Buat database MySQL/MariaDB dan user lewat panel; catat `DATABASE_URL`.
5. Set environment variables di panel Node.js app (termasuk `PORT` dari panel, `WEB_ORIGIN`, `PUBLIC_BASE_URL`).
6. Jalankan `npx prisma generate` dan `npx prisma migrate deploy` pada environment production.
7. Jalankan `npm run sitemap` (setelah katalog final), lalu build frontend (`npm run build`) dan arahkan document root/subdomain ke hasil build.
8. Deploy backend Node.js app; pastikan start command benar dan proses long-running berjalan (tanpa port kustom).
9. Konfigurasi CORS, cookie (`Secure`, `SameSite`), subdomain, dan SSL (pastikan sertifikat subdomain berhasil).
10. Buat folder `STORAGE_LOCAL_DIR` dengan permission benar dan pastikan dapat diakses sebagai URL publik.
11. Jalankan `npm run db:seed` (kategori, produk contoh, business settings, admin) atau buat akun admin pertama melalui proses aman.
12. Verifikasi homepage, galeri, katalog, login, CRUD, upload, dan halaman 404/500.
13. Periksa log, `sitemap.xml`/`robots.txt`, dan backup.
14. Pastikan SPA rewrite tidak menangkap `sitemap.xml`, `robots.txt`, `/uploads`, dan asset statis; halaman `/admin` diarahkan ke SPA.

## 5. Security/operations
- Batasi akses database.
- Gunakan HTTPS.
- Gunakan cookie secure di production.
- Backup database **dan folder upload** secara berkala (gambar tidak tersimpan di database).
- Uji restore untuk database dan folder upload.
- Target awal: RPO ≤ 24 jam, RTO ≤ 8 jam (konfirmasi dengan pemilik).
- Jaga endpoint tetap di bawah batas request 120 detik; tugas berat/pemrosesan massal lewat cron job.
- Jangan expose endpoint debug.
- Rotasi secret jika terjadi kebocoran.
- Perbarui dependency secara terencana.
- Jika analitik dipasang, pastikan sesuai kebijakan privasi dan tidak invasif.

## 6. Rollback
Dokumentasikan versi rilis sebelumnya, prosedur redeploy, dan strategi menangani migration yang tidak kompatibel. Jangan menganggap rollback kode otomatis membatalkan perubahan data.
