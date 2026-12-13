# Implementation Plan

## Cara kerja
Kerjakan per vertical slice: satu fitur diselesaikan dari UI, API, database, sampai test sebelum berpindah ke fitur besar berikutnya.

## Definition of Ready
Task siap dikerjakan jika tujuan, scope, acceptance criteria, desain/data dependency, dan skenario test sudah jelas.

## Epics dan urutan implementasi
| ID | Epic | Task | Priority | Dependency | Status |
|---|---|---|---|---|---|
| T-001 | Setup | Inisialisasi repository dan workspace | Must | - | Done |
| T-002 | Setup | Setup React + TypeScript + Vite | Must | T-001 | Done |
| T-003 | Setup | Setup Express + TypeScript | Must | T-001 | Done |
| T-004 | Setup | Setup MySQL dan Prisma | Must | T-001 | Done (MySQL Laragon + migration + seed) |
| T-005 | Setup | Konfigurasi env, lint, format, typecheck | Must | T-002,T-003 | Done |
| T-006 | Design system | Implementasi token dan komponen dasar | Must | Desain Figma | Done (token provisional + komponen) |
| T-007 | Public | Layout, navbar, footer | Must | T-006 | Done |
| T-008 | Public | Homepage | Must | T-007 | Done (statis) |
| T-009 | Public | About dan Services | Must | T-007 | Done (statis) |
| T-010 | Products | Model kategori, produk, gambar, spesifikasi | Must | T-004 | Done (schema+migration+seed) |
| T-011 | Products | Public catalog dan detail | Must | T-010,T-007 | Done (API+UI terverifikasi dengan MySQL) |
| T-012 | Admin | Authentication dan protected API | Must | T-003,T-004 | Done (login/logout/me + dashboard) |
| T-013 | Admin | Dashboard layout | Should | T-012 | Done |
| T-014 | Admin | CRUD kategori | Must | T-012,T-010 | Done |
| T-015 | Admin | CRUD produk dan spesifikasi | Must | T-014 | Done (termasuk ready stock) |
| T-016 | Admin | Upload gambar (StorageService lokal) | Must | T-003, ADR-005 | Done |
| T-017 | Admin | Pengaturan kontak/konten | Should | T-012 | Done |
| T-018 | Quality | Integration dan E2E test | Must | Fitur inti (T-007..T-017, T-021..T-024) | Todo |
| T-019 | Release | Deployment staging/production (Hostinger) | Must | T-018 | Todo |
| T-020 | Release | Dokumentasi penggunaan admin | Should | T-019 | Todo |
| T-021 | Gallery | Model galeri | Must | T-004 | Done |
| T-022 | Admin | CRUD galeri + status | Must | T-012, T-021 | Done |
| T-023 | Public | Halaman galeri publik | Must | T-021, T-007 | Done (API+UI; foto masih placeholder) |
| T-024 | Admin | Manajemen akun admin (multi-admin) | Should | T-012 | Done |
| T-025 | Quality | SEO dasar, sitemap.xml, robots.txt, halaman 404/500 | Should | T-007 | Done |
| T-026 | Release | Halaman kebijakan privasi | Should | T-007 | Done |
| T-027 | Products | Ready stock: schema, status stok, URL marketplace | Must | T-010 | Done (schema+API+UI) |
| T-028 | Public | Halaman ready stock + CTA marketplace | Must | T-027, T-007 | Done |
| T-029 | Content | Endpoint konten publik + seed konten section | Must | T-004 | Done |
| T-030 | Admin | Kelola konten/tampilan per section | Must | T-012, T-029 | Done |
| T-031 | Admin | CRUD produk termasuk field ready stock | Must | T-012, T-027 | Done |

## Template task untuk AI Agent
### T-[ID] — [Nama task]
- Goal:
- Dokumen yang wajib dibaca:
- Scope:
- Out of scope:
- Acceptance criteria:
- File/module terkait:
- Test yang harus dijalankan:
- Risiko/dependency:

## Definition of Done
- [ ] Sesuai PRD dan acceptance criteria.
- [ ] Validasi input tersedia.
- [ ] Error/loading/empty state ditangani.
- [ ] Test relevan ditambahkan/dijalankan.
- [ ] Lint dan typecheck lulus.
- [ ] Tidak ada secret di source control.
- [ ] Dokumentasi diperbarui.
- [ ] Hasil direview manusia.
