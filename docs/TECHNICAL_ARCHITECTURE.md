# Technical Architecture

## 1. Keputusan arsitektur awal
**Keputusan:** modular monolith dengan frontend dan backend terpisah dalam satu repository (monorepo sederhana).

Alasan:
- Peserta dapat mempelajari pemisahan client-server dan REST API.
- Frontend dan backend dapat dikembangkan serta diuji secara terpisah.
- Belum membutuhkan microservices.
- Struktur masih cukup sederhana untuk project pembelajaran.

## 2. Baseline technology stack
| Layer | Pilihan awal | Alasan | Status |
|---|---|---|---|
| Frontend | React + TypeScript + Vite | Ekosistem luas dan pemisahan frontend jelas | Selected |
| Backend | Node.js + Express + TypeScript | Memperlihatkan konsep server dan API | Selected |
| Styling | Tailwind CSS | Utility-first dan konsistensi UI | Selected |
| Database | MySQL | Relational data produk, kategori, admin | Selected |
| ORM | Prisma | Schema, query bertipe, migration | Selected |
| API | REST JSON | Mudah dipelajari dan diuji | Selected |
| Auth | `express-session` + MySQL session store | Session server-side, cocok untuk admin dashboard | Selected |
| Image storage | Local disk di balik `StorageService` | Sesuai Hostinger Shared/Cloud; portabel ke S3 kelak | Selected |
| Testing | Vitest/Jest + Playwright | Unit/integration dan browser E2E | Needs validation |
| Deployment | Hostinger Shared/Cloud (panel) + MySQL | Sudah berlangganan; kelola via panel | Selected |

Versi dependency harus ditentukan dari dokumentasi resmi dan diuji kompatibilitasnya saat project dibuat. Jangan mengunci versi berdasarkan tutorial lama.

## 3. System context
Visitor browser → React frontend → Express REST API → Prisma → MySQL.

Admin browser → React admin UI → protected Express API → authentication/session middleware → service/business logic → Prisma → MySQL.

Image upload: Admin → API validasi → `StorageService` (local disk pada filesystem Hostinger) → metadata URL disimpan ke database.

Catatan hosting: paket **Hostinger Premium Web Hosting** mendukung Node.js/Express (proses long-running), MySQL/MariaDB 10.5, dan SSL. Keterbatasan: tidak ada WebSocket inbound, port kustom, Docker, Redis, atau Python; request maksimum **120 detik**; tugas panjang harus lewat **cron job**. Tidak ada object storage S3 native, sehingga upload disimpan pada filesystem backend di balik abstraksi storage. Aplikasi harus membaca `process.env.PORT` (port ditentukan panel, bukan kustom). Jika kelak pindah ke VPS/object storage, cukup ganti adapter `StorageService` tanpa mengubah business logic.

Catatan domain: `pijarkonveksi.com` saat ini menjalankan Laravel/PHP dan belum ada deployment Node.js. Rencanakan subdomain terpisah untuk aplikasi baru (mis. `app.pijarkonveksi.com`/`api.pijarkonveksi.com`) agar situs lama tidak terganggu, lalu arahkan domain utama saat siap.

## 4. Struktur repository yang disarankan
```text
konveksi-web/
├── apps/
│   ├── web/                 # React frontend
│   │   └── src/
│   │       ├── app/
│   │       ├── components/
│   │       ├── features/
│   │       ├── layouts/
│   │       ├── lib/
│   │       ├── hooks/
│   │       └── types/
│   └── api/                 # Express backend
│       └── src/
│           ├── config/
│           ├── middlewares/
│           ├── modules/
│           │   ├── auth/
│           │   ├── admin-users/
│           │   ├── products/
│           │   ├── categories/
│           │   ├── gallery/
│           │   ├── content/
│           │   └── settings/
│           ├── services/
│           ├── utils/
│           └── app.ts
├── packages/
│   └── shared/              # Tipe/schema bersama jika diperlukan
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── docs/
├── AGENTS.md
├── .env.example
├── .gitignore
└── package.json
```

Tidak harus membuat shared package di awal jika belum ada kebutuhan. Mulai sederhana, lalu refactor ketika pola penggunaan sudah jelas.

## 5. Tanggung jawab layer
- UI/components: tampilan dan interaksi.
- Feature modules: komponen dan alur berdasarkan domain.
- Routes/controllers: menerima HTTP request dan mengembalikan response.
- Services: business rules.
- Data access/Prisma: query database.
- Middleware: autentikasi, authorization, validasi, error handling.

## 6. Environment variables
Contoh nama saja, nilai disimpan lokal/hosting dan tidak di-commit:
- `NODE_ENV`
- `API_PORT`
- `DATABASE_URL`
- `SESSION_SECRET`
- `SESSION_TTL` (opsional)
- `WEB_ORIGIN`
- `VITE_API_BASE_URL`
- `STORAGE_DRIVER` (mis. `local`)
- `STORAGE_LOCAL_DIR` (folder upload pada filesystem Hostinger)
- `PUBLIC_BASE_URL` (basis URL untuk membentuk URL publik gambar)
- `UPLOAD_MAX_SIZE` (byte)
- `UPLOAD_ALLOWED_MIME` (daftar MIME yang diizinkan)

Jika kelak memakai object storage, tambahkan `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `STORAGE_BUCKET`.

## 7. Architecture decision records
### ADR-001 — Frontend/backend terpisah
- Status: Accepted
- Context: tujuan pembelajaran mencakup client-server dan API.
- Decision: React frontend dan Express backend.
- Alternatives: Next.js full-stack.
- Consequences: lebih banyak konfigurasi dan deployment, tetapi konsep API lebih eksplisit.

### ADR-002 — MySQL dan Prisma
- Status: Accepted
- Context: data produk, kategori, admin, dan konten memiliki relasi.
- Decision: MySQL dengan Prisma.
- Consequences: perlu memahami schema dan migration; cek dukungan versi Prisma yang dipakai.

### ADR-003 — Modular monolith
- Status: Accepted
- Context: skala MVP kecil-menengah.
- Decision: satu backend terstruktur per domain, bukan microservices.
- Consequences: deployment dan debugging lebih sederhana.

### ADR-004 — Autentikasi session-based
- Status: Selected
- Context: admin dashboard kecil, butuh logout valid dan proteksi API.
- Decision: `express-session` + **custom `PrismaSessionStore`** (tabel `sessions`), password bcrypt, rate limiting login.
- Alternatives: JWT stateless di cookie, auth pihak ketiga.
- Consequences: butuh tabel session, konfigurasi cookie/CORS, dan rate limiting login. CSRF mutasi admin memakai token session + header `x-csrf-token`.

### ADR-005 — Storage lokal di balik abstraksi
- Status: Selected
- Context: Hostinger Shared/Cloud tidak menyediakan object storage S3 native.
- Decision: simpan file di filesystem backend melalui `StorageService`; database hanya menyimpan URL/metadata.
- Alternatives: S3/MinIO (butuh VPS/layanan eksternal), BLOB di database (ditolak).
- Consequences: perlu backup folder upload bersama database; portabilitas terjaga lewat adapter.

### ADR-006 — Hosting Hostinger Premium Web Hosting
- Status: Selected
- Context: usaha sudah berlangganan Hostinger; paket Premium mendukung Node.js/Express, MySQL/MariaDB, dan SSL.
- Decision: deploy backend Node.js + MySQL pada paket Premium; frontend statis dan/atau backend di subdomain.
- Alternatives: VPS, PaaS eksternal.
- Consequences: tidak ada WebSocket inbound/port kustom/Docker/Redis; request maks. 120 detik; tugas panjang via cron. Domain utama `pijarkonveksi.com` masih Laravel, jadi butuh subdomain atau penggantian saat siap.

## 8. Risiko teknis
- Session/cookie lintas origin memerlukan konfigurasi CORS dan cookie yang benar.
- Upload gambar memerlukan batas ukuran, validasi MIME/isi, dan strategi backup folder upload.
- **Hostinger Premium Web Hosting**: Node.js/Express long-running didukung, tetapi tanpa WebSocket inbound, port kustom, Docker, Redis; request maks. 120 detik. Rancang endpoint tetap singkat; tugas berat (mis. pemrosesan gambar massal) lewat cron.
- **Domain**: `pijarkonveksi.com` masih Laravel/PHP; gunakan subdomain untuk aplikasi baru sampai siap mengganti, dan pastikan SSL subdomain berhasil.
- Filesystem shared hosting tidak dirancang untuk skala multi-instance; jika traffic tumbuh, pertimbangkan VPS + object storage.
- Deployment frontend/backend terpisah memerlukan konfigurasi URL API, CORS, dan HTTPS.
- Jangan mengandalkan route protection frontend saja; API harus memvalidasi session/role.
