# AGENTS.md — Instruksi AI Agent

## Project context
Bangun website company profile dan katalog untuk usaha konveksi. Website memiliki area publik untuk calon pelanggan dan admin dashboard untuk pengelola. Tujuan utama adalah memperkenalkan usaha, menampilkan layanan/produk, dan mengarahkan calon pelanggan menghubungi usaha.

Baca `README.md` dan dokumen relevan di `docs/` sebelum melakukan perubahan. `docs/PRD.md` adalah sumber kebutuhan produk utama.

## Sumber kebenaran dan ketidakpastian
- Ikuti keputusan berstatus Approved.
- Teks `[SESUAIKAN]`, `[TBD]`, dan `[PERLU VALIDASI]` bukan fakta yang boleh dipublikasikan.
- Jangan mengarang nama legal, alamat, kontak, harga, bahan, gramasi, MOQ, kapasitas, estimasi waktu produksi, garansi, sertifikasi, atau testimoni.
- Jika informasi penting belum tersedia, gunakan placeholder yang jelas atau tanyakan kepada pengguna.
- Jika dokumen bertentangan, hentikan task terkait dan laporkan konflik.

## Baseline technology stack
- Frontend: React + TypeScript + Vite.
- Backend: Node.js + Express.js + TypeScript.
- Database: MySQL.
- ORM: Prisma.
- Styling: Tailwind CSS (perlu konfirmasi versi dan setup).
- API: REST JSON.
- Authentication: session-based dengan `express-session` + penyimpanan session di MySQL; password di-hash dengan argon2/bcrypt.
- Admin model: multi-admin tanpa role.
- Image storage: local disk di balik abstraksi `StorageService` (sesuai Hostinger Shared/Cloud); S3/MinIO dapat ditambahkan kelak tanpa mengubah business logic.
- Hosting: Hostinger Shared/Cloud Hosting (panel); backend Node.js dan MySQL dikelola lewat panel.
- Testing: Vitest/Jest untuk unit/integration sesuai stack dan Playwright untuk E2E (pilih setelah proof of concept).
- Repository: satu repository dengan frontend dan backend terpisah.
- Konten: homepage, about, services, katalog, detail produk, **galeri hasil produksi**, kontak, dan admin dashboard.

Stack di atas adalah baseline pembelajaran dan perlu diuji kompatibilitas versi package sebelum instalasi. Jangan mengganti stack tanpa persetujuan.

## Prinsip arsitektur
- Pisahkan frontend, backend, database, dan integrasi layanan eksternal.
- Pisahkan presentation/UI, business logic, dan data access.
- Gunakan validasi server-side untuk semua input.
- Jangan mempercayai validasi frontend sebagai satu-satunya perlindungan.
- Lindungi seluruh endpoint admin dengan autentikasi dan otorisasi.
- Gunakan migration untuk perubahan schema.
- Jangan menyimpan file gambar besar sebagai BLOB di database; simpan file di storage dan metadata/URL di database.
- Hindari abstraksi berlebihan dan dependency yang tidak diperlukan.

## Coding conventions
- Gunakan TypeScript strict.
- Hindari `any`; bila terpaksa, jelaskan alasannya.
- Gunakan nama variabel, fungsi, dan komponen yang deskriptif.
- Komponen React dibuat kecil dan memiliki tanggung jawab jelas.
- Jangan menduplikasi business rules di banyak tempat.
- Jangan menaruh secret, token, atau password dalam source code.
- Jangan mengembalikan stack trace atau detail internal kepada pengguna.
- Tangani loading, empty, success, dan error state.

## Workflow setiap task
1. Baca PRD, requirement, desain, API, dan task terkait.
2. Ringkas pemahaman dan acceptance criteria.
3. Buat rencana singkat dan sebutkan file yang kemungkinan berubah.
4. Kerjakan satu fitur/task dalam lingkup kecil.
5. Jalankan lint, typecheck, test, dan build yang tersedia.
6. Laporkan perubahan, perintah yang dijalankan, hasil, dan risiko yang belum selesai.
7. Perbarui dokumentasi jika keputusan atau implementasi berubah.

Jangan membuat seluruh aplikasi dalam satu prompt besar.

## Security rules
- Password harus di-hash dengan algoritma yang sesuai, bukan dienkripsi reversibel atau disimpan plain text.
- Gunakan cookie session yang aman (HttpOnly, Secure di production, SameSite sesuai kebutuhan).
- Terapkan rate limiting pada login.
- Validasi dan batasi tipe/ukuran file upload.
- Cegah akses lintas role dan IDOR.
- Lindungi operasi perubahan data dengan kontrol CSRF yang sesuai arsitektur.
- Rahasiakan environment variables.
- Jangan membuat endpoint registrasi publik untuk admin kecuali diminta secara eksplisit.

## Commands
Command berikut adalah baseline berdasarkan struktur `apps/web` + `apps/api`. Sesuaikan bila scaffold memakai npm workspace/pnpm dan verifikasi setelah instalasi:
- Install: `npm install`
- Development: `npm run dev`
- Lint: `npm run lint`
- Typecheck: `npm run typecheck`
- Test: `npm run test`
- Build: `npm run build`
- Migration: `npm run db:migrate` (development) / `npx prisma migrate deploy` (production)
- Seed: `npm run db:seed`

## Definition of done
Task dianggap selesai hanya jika acceptance criteria terpenuhi, pemeriksaan relevan lulus, tidak ada secret di commit, dan dokumentasi diperbarui.
