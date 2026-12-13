# Design Guidelines

## 1. Brand direction
- Brand: PIJAR KONVEKSI
- Target: Gen Z, komunitas, organisasi/kampus, dan pelanggan yang membutuhkan custom apparel.
- Arah visual awal: premium, tegas, hangat; dark hero + aksen amber; menonjolkan foto produk.
- Referensi visual: [cagleg.id](https://cagleg.id/) — analisis di `DESIGN_BRIEF.md`.
- Logo dan aset resmi: **belum ada** (tertunda; jangan tampilkan placeholder logo di production).

## 2. Prinsip desain
1. Produk menjadi fokus utama.
2. Informasi spesifikasi mudah dipindai.
3. CTA konsultasi mudah ditemukan.
4. Layout konsisten dan responsif.
5. Hindari dekorasi berlebihan yang mengganggu foto produk.

## 3. Design tokens — provisional (berdasarkan referensi cagleg.id)
| Token | Nilai awal | Status |
|---|---|---|
| Primary | `#d97706` (amber-600) | Provisional |
| Secondary | `#fbbf24` (amber-400) | Provisional |
| Background | `#faf7f2` | Provisional |
| Surface | `#ffffff` | Provisional |
| Text | `#171717` | Provisional |
| Muted text | `#52525b` | Provisional |
| Success/error | `#16a34a` / `#dc2626` | Provisional |
| Heading font | Archivo 800 | Sementara |
| Body font | Archivo | Sementara |

Jangan menganggap nilai placeholder sebagai warna final brand. Detail arah visual ada di `DESIGN_BRIEF.md`.

Status aset (per konfirmasi pemilik): logo, foto produk, foto galeri, warna brand, dan font **belum tersedia**. Gunakan placeholder netral saat development; jangan publikasikan placeholder ke production. Tentukan token warna/font setelah aset/arahan visual siap.

## 4. Komponen
- Header/navbar: logo, navigasi, CTA.
- Hero: headline, deskripsi, CTA, visual produk.
- Product card: gambar, nama, kategori, label harga opsional.
- Product detail: galeri, deskripsi, spesifikasi, CTA.
- Ready stock card: status stok, tombol marketplace.
- Section content-managed: hero, banner/CTA, intro.
- Service card: nama dan ringkasan layanan.
- Gallery grid dan lightbox.
- Footer: informasi usaha, navigasi, kontak.
- Admin sidebar/topbar.
- Form field, button, table, modal/dialog, toast.
- Error state 404/500.

## 5. Halaman yang harus dibuat di Figma
1. Homepage desktop dan mobile.
2. About dan Services.
3. Product listing desktop dan mobile.
4. Product detail desktop dan mobile.
5. Contact.
6. Admin login.
7. Admin dashboard.
8. Product list, create/edit form.
9. Category management.
10. Content/settings.
11. Gallery page desktop dan mobile + lightbox.
12. Halaman error 404/500.
13. Kebijakan privasi (opsional, dapat berupa halaman teks sederhana).

## 6. Figma handoff
- File Figma: `[URL]`
- Page/frame final: `[NAMA FRAME]`
- Variables/tokens: `[NAMA COLLECTION]`
- Components: `[DAFTAR]`
- Assets: `[LOKASI/EXPORT]`
- Font: `[DAFTAR]`
- Catatan implementasi: `[ISI]`

## 7. Responsive dan accessibility
- Uji lebar ponsel kecil, ponsel umum, tablet, laptop, desktop.
- Semua gambar memiliki alt text yang relevan.
- Form mempunyai label.
- Focus state terlihat.
- Kontras teks memadai.
- Jangan hanya mengandalkan warna untuk menyampaikan status.
- Sediakan hover, focus, disabled, loading, empty, error, dan success state.

## 8. SEO & konten
- Setiap halaman publik memiliki `title` unik (pola: `[Judul Halaman] — [Nama Usaha]`).
- Tambahkan meta description yang relevan (tanpa klaim yang belum terverifikasi).
- Gunakan satu `h1` per halaman dan heading hierarkis (`h2`, `h3`).
- Sediakan `sitemap.xml` dan `robots.txt`; daftarkan hanya halaman publik.
- URL memakai slug yang deskriptif dan stabil.
- Sertakan canonical URL dan Open Graph dasar untuk halaman produk/galeri bila memungkinkan.
- Jangan mengisi meta dengan klaim, harga, atau sertifikasi yang belum disetujui.

## 9. Optimasi gambar
- Simpan gambar dalam format modern (WebP/AVIF) atau sediakan fallback.
- Batasi dimensi maksimum (mis. lebar 1600px untuk gambar katalog).
- Sediakan beberapa ukuran untuk `srcset` pada halaman katalog/galeri.
- Gunakan `loading="lazy"` untuk gambar di bawah lipatan, tetap eksplisit `width`/`height`.
- Batas ukuran upload (mis. 5 MB) dan MIME yang diizinkan, divalidasi di server.

## 10. Strategi desain sebelum aset brand tersedia
1. Buat wireframe low-fidelity untuk homepage, about, services, katalog, detail produk, galeri, kontak, admin login, dan dashboard.
2. Gunakan design system netral yang **themeable**: token warna/font/radius di Tailwind config + CSS variables; font sistem/Inter sementara.
3. Bangun komponen dasar lebih dulu: button, input, card, navbar, footer, table, badge, serta state loading/empty/error/success.
4. Isi dengan konten placeholder bertanda `[PLACEHOLDER]`; jangan tampilkan placeholder di production.
5. Setelah logo/warna/font tersedia, ganti token dan lakukan iterasi hi-fi tanpa mengubah struktur komponen.
6. Catat link Figma/moodboard di §6 setelah tersedia.
7. Galeri homepage memakai marquee horizontal kanan→kiri; pause saat hover dan nonaktif saat `prefers-reduced-motion`.
