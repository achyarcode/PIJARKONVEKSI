# Design Brief — PIJAR KONVEKSI

## Metadata
- Versi: 0.1.0
- Status: Draft desain (untuk implementasi T-006 & halaman publik)
- Referensi utama: [cagleg.id](https://cagleg.id/)
- Dokumen terkait: `DESIGN_GUIDELINES.md`, `SITEMAP.md`, `PRD.md`

## 1. Tujuan desain
Membangun kesan **premium, profesional, dan terpercaya** untuk usaha konveksi, tanpa mengorbankan kejelasan informasi produk dan kemudahan konsultasi via WhatsApp.

## 2. Analisis referensi (cagleg.id)
### Yang kuat dari referensi
- **Kontras berani**: hero gelap (zinc/black) dengan aksen kuning/amber dan glow lembut.
- **Tipografi besar**: heading ekstra-bold, hierarki jelas; kombinasi sans tegas + aksen serif.
- **Section rhythm**: hero → social proof → layanan → portofolio → klien → testimoni → artikel → CTA → footer.
- **Komponen konsisten**: pill badge, kartu `rounded-3xl`, tombol pill, hover lift.
- **Bukti sosial**: statistik, logo klien, testimoni, aktivitas media sosial.
- **Konversi**: CTA jelas berulang + floating WhatsApp.

### Yang perlu diadaptasi (bukan ditiru mentah)
- Jangan salin layout, aset, teks, atau statistik referensi.
- Jangan tampilkan klaim/angka yang belum terverifikasi (mis. "500+ klien", "4.9 rating").
- Kurangi marquee berlebihan agar tetap ringan dan mudah dibaca.
- Sesuaikan konten dengan fakta PIJAR (MOQ 100 pcs, estimasi produksi, bahan, ukuran, teknik).

## 3. Arah visual PIJAR
- **Karakter**: premium, tegas, hangat, rapi (mencerminkan "Pijar" = percikan api).
- **Mode warna**: section terang (warm off-white) + section gelap (near-black) untuk aksen.
- **Aksen**: amber/gold sebagai warna utama sementara (provisional).
- **Bentuk**: sudut besar (`rounded-2xl`/`rounded-3xl`), pill untuk badge/tombol.
- **Foto**: menjadi fokus; selama aset belum ada, gunakan **placeholder gradien** dengan label "Foto menyusul" (jangan gambar palsu).
- **Motion**: halus dan hemat (hover lift, fade), hormati `prefers-reduced-motion`.

## 4. Design token (provisional)
| Token | Nilai | Catatan |
|---|---|---|
| Brand/primary | `#d97706` (amber-600) | ganti setelah brand color final |
| Brand hover | `#b45309` (amber-700) | |
| Accent ringan | `#fbbf24` (amber-400) | untuk eyebrow/ikon |
| Background terang | `#faf7f2` (warm off-white) | |
| Surface | `#ffffff` | |
| Dark surface | `#0a0a0a` / `#171717` | hero/footer |
| Text utama | `#171717` | |
| Text muted | `#52525b` | |
| Border | `#e5e5e5` | |
| Font sans | Archivo, system-ui | sementara |
| Font display | Archivo 800 | heading |
| Font serif aksen | Playfair Display | opsional, kata aksen |
| Radius | `rounded-xl`/`2xl`/`3xl` | |

## 5. Wireframe halaman

### 5.1 Home
```text
[ Nav sticky: logo | Beranda Layanan Katalog Galeri Kontak | CTA WhatsApp ]

[ HERO gelap, 2 kolom ]
  kiri:  eyebrow "KONVEKSI & CUSTOM APPAREL"
         H1 besar (tagline)
         pill: MOQ 100 pcs · Sablon & Bordir · S–XXXXL · Warna Custom
         paragraf deskripsi
         [Konsultasi via WhatsApp] [Lihat Katalog]
         fakta: 100 pcs MOQ | 5–14 hari | 6 kategori | S–XXXXL
  kanan: visual placeholder produk (gradien + label)

[ LAYANAN: 6 kartu kategori ]
[ SPESIFIKASI: bahan, ukuran, teknik, estimasi produksi ]
[ GALERI preview: 4 tile placeholder + CTA lihat galeri ]
[ CTA banner amber: "Mulai produksi..." + WhatsApp ]
[ Footer gelap ]
[ Floating WhatsApp ]
```

### 5.2 About
```text
[ Header halaman ]
[ Deskripsi resmi usaha ]
[ Lokasi & jam (kartu) ] [ Nilai/komitmen dari deskripsi ]
[ CTA WhatsApp ]
```

### 5.3 Services
```text
[ Header ]
[ Grid 11 layanan ]
[ Tabel estimasi produksi per kategori ]
[ Spesifikasi bahan/ukuran/teknik/MOQ ]
[ CTA ]
```

### 5.4 Katalog
```text
[ Header + notice "produk contoh" ]
[ Filter kategori (pill) ]
[ Grid kartu produk: visual placeholder, nama, kategori, ringkasan, "Hubungi untuk penawaran" ]
[ Empty state bila kosong ]
```

### 5.5 Detail produk
```text
[ Breadcrumb ]
[ 2 kolom: visual placeholder | nama, kategori, ringkasan, CTA WhatsApp ]
[ Deskripsi + spesifikasi (label-value) ]
[ Estimasi produksi terkait ]
[ Produk lain (opsional) ]
```

### 5.6 Galeri
```text
[ Header ]
[ Grid tile placeholder (masonry/simple) ]
[ Empty state + CTA ]
```

### 5.7 Kontak
```text
[ Header ]
[ Kartu kontak: WhatsApp, Instagram, TikTok, email ]
[ Alamat + jam + peta (embed) ]
[ CTA WhatsApp ]
```

### 5.8 404
```text
[ Kode 404 besar + pesan + tombol ke Beranda/Katalog ]
```

### 5.9 Ready stock
```text
[ Header "Ready Stock" ]
[ grid kartu: visual, nama, kategori, status tersedia/habis ]
[ CTA "Beli di Marketplace" (aktif hanya jika stok tersedia + URL valid) ]
[ empty state bila belum ada ]
```

### 5.10 Admin — kelola konten/tampilan
```text
[ Menu Konten ]
[ Pilih halaman: home/about/services/contact ]
[ Form section: teks, gambar, CTA, visibilitas, urutan ]
[ Preview / Simpan ]
[ Verifikasi halaman publik ]
```

## 6. Inventaris komponen
- Container, Section, SectionHeading.
- Button (primary/secondary/ghost) & link button.
- Badge/Pill.
- Card (produk, layanan, info).
- PlaceholderVisual (gambar belum tersedia).
- ProductCard.
- EmptyState.
- SiteHeader (dengan menu mobile), SiteFooter.
- FloatingWhatsApp.
- Form field (untuk admin, nanti).

## 7. Konten & batasan
- Gunakan fakta PIJAR yang sudah dikonfirmasi.
- Harga: selalu "Hubungi untuk penawaran".
- Produk/galeri: gunakan data contoh yang ditandai `[PLACEHOLDER]` sampai admin mengisi.
- Jangan menampilkan logo/foto/klaim yang belum ada.

## 8. Responsif & aksesibilitas
- Mobile-first; breakpoint `sm`, `md`, `lg`.
- Menu mobile yang dapat dioperasikan keyboard.
- Kontras teks memadai; fokus terlihat.
- Alt text pada gambar nyata; placeholder diberi label yang jelas.
- Hormati `prefers-reduced-motion`.

## 9. Pertanyaan terbuka
- Warna brand final dan font resmi.
- Logo dan foto produk/galeri.
- Apakah perlu section testimoni? (butuh testimoni asli, belum tersedia).
