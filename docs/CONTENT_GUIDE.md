# Panduan Pengelolaan Konten (Admin)

Dokumen ini menjelaskan cara mengubah teks/tampilan website lewat **Admin → Konten** tanpa mengubah kode.

## 1. Struktur konten
Konten disimpan per **halaman** dan **bagian**:

| Halaman (`pageKey`) | Section (`sectionKey`) | Label di admin | Yang diatur | Form |
|---|---|---|---|---|
| `home` | `hero` | Beranda — Hero | Judul utama, deskripsi, pills, 2 CTA | Terpandu |
| `home` | `readyStock` | Beranda — Ready Stock | Judul, deskripsi, CTA ready stock | Terpandu |
| `home` | `gallery` | Beranda — Galeri | Judul & deskripsi galeri bergulir | Terpandu |
| `about` | `intro` | Tentang — Intro | Judul & paragraf pembuka | Terpandu |
| `services` | `intro` | Layanan — Intro | Judul & deskripsi pembuka | Terpandu |
| `services` | `list` | Layanan — Daftar Layanan | Daftar layanan (satu per baris) | Terpandu |
| `contact` | `intro` | Kontak — Intro | Judul & deskripsi pembuka | Terpandu |

Selain daftar di atas, admin bisa membuat **Custom section** (mode lanjutan JSON), tetapi section custom **belum otomatis tampil** di halaman publik kecuali halaman tersebut membaca `sectionKey` itu.

## 2. Cara edit (terpandu)
1. Login → menu **Konten**.
2. Pilih halaman di tombol atas: `home`, `about`, `services`, `contact`.
3. Pilih bagian pada dropdown **Bagian yang diedit**.
   - Label dengan tanda **“sudah ada”** berarti konten sudah pernah dibuat.
   - Label **“belum ada”** berarti akan dibuat saat disimpan.
4. Isi form (judul, deskripsi, CTA, dll). Untuk **Beranda — Hero**, Anda juga bisa mengedit **pills**, **fakta singkat**, dan **media (foto/video)**.
5. Atur **Urutan** dan centang **Tampilkan section**.
6. Klik **Simpan / Simpan Perubahan**.
7. Buka halaman publik dan refresh untuk melihat hasilnya.

### Arti tombol
- **Buat/Edit** — membuka form bagian tersebut.
- **Sembunyikan/Tampilkan** — mengubah `isVisible` tanpa menghapus konten.
- **Hapus** — menghapus section dari database.
- **+ Custom** — membuat section bebas (mode JSON lanjutan).
- **Reset** — mengembalikan form ke nilai tersimpan/default.

## 3. Visibilitas & fallback
- `isVisible = true` → section dikirim ke halaman publik.
- `isVisible = false` → section tidak dikirim; halaman memakai teks default.
- Jika section belum ada, halaman juga memakai teks default (tidak error).
- Urutan tampil mengikuti `sortOrder`.

## 4. Mode JSON lanjutan
Gunakan **hanya** untuk custom section. Bagian resmi sudah punya form.

### Aturan JSON
- Harus berupa **objek** `{ ... }`.
- String memakai **tanda kutip ganda** `"..."`.
- Antar-field dipisah **koma**, tanpa koma di akhir.
- URL harus diawali `http://`, `https://`, atau path internal `/`.
- Maksimal 50 KB. Ditolak jika mengandung `<script>` atau `javascript:`.

### Contoh
```json
{
  "title": "Promo Akhir Tahun",
  "description": "Diskon untuk pemesanan seragam.",
  "ctaLabel": "Konsultasi",
  "ctaUrl": "https://wa.me/6281216301667"
}
```

### Kesalahan umum
- Memakai kutip tunggal `'` → tidak valid.
- Koma berlebih di akhir field terakhir → tidak valid.
- Lupa koma antar-field → tidak valid.
- Menulis array `[ ... ]` padahal form mengharapkan objek → ditolak.
- URL `javascript:...` → ditolak (`422`).

## 5. Bagaimana perubahan sampai ke publik
1. Admin menyimpan section → tersimpan di tabel `PageContent`.
2. Halaman publik memanggil `GET /api/content/:pageKey`.
3. Hanya section `isVisible=true` yang dikirim, diurutkan `sortOrder`.
4. Komponen halaman memakai nilainya; jika kosong → fallback.

## 6. Troubleshooting
| Masalah | Solusi |
|---|---|
| Perubahan tidak tampil | Pastikan tersimpan, `isVisible` dicentang, lalu refresh halaman. |
| Judul ganda/aneh | Hapus isi field lalu ketik ulang (jangan menambah di belakang teks lama). |
| JSON tidak valid | Periksa kutip ganda, koma, dan kurung kurawal. |
| Custom section tidak muncul | Memang belum dibaca halaman; gunakan bagian resmi atau minta wiring section tersebut. |
| Gambar tidak tampil | Upload ulang di form Produk/Galeri; pastikan format JPEG/PNG/WebP. |

## 7. Spesifikasi produk & MOQ
Spesifikasi **global** diedit di **Admin → Pengaturan → Spesifikasi produk**:
- **Bahan**: satu item per baris (mis. `Cotton Combed 30s`).
- **Ukuran**: satu item per baris (`S`, `M`, `L`, …).
- **Teknik**: satu item per baris (`Sablon`, `Bordir`).
- **Minimal order (pcs)**: angka, mis. `100`.
- **Estimasi produksi**: pasangan kategori + jumlah hari; bisa tambah/hapus baris.
- **Foto panduan ukuran**: upload/ganti/hapus gambar tabel ukuran (panjang badan/lengan).

Nilai ini dipakai di:
- Beranda (pills, fakta singkat, section “Bahan, ukuran, dan ketentuan”).
- Halaman Layanan (spesifikasi & tabel estimasi).
- Fallback spesifikasi pada detail produk.

Catatan:
- Spesifikasi **khusus satu produk** tetap diatur di **Admin → Produk → Spesifikasi** (baris label-value).
- MOQ di sini bersifat global; mengubahnya akan mengubah teks “Minimal order … pcs” di situs.

## 8. Galeri & informasi klien
Di **Admin → Galeri**, isi:
- **Judul** — nama pekerjaan/produk.
- **Nama klien/instansi** (opsional) — ditampilkan sebagai label kecil di kartu.
- **Deskripsi** — ditampilkan di halaman `/gallery` dan ringkas di marquee beranda.
- **Gambar/URL + alt text**, produk terkait, urutan, status.

Contoh deskripsi yang informatif:
> Seragam kerja 120 pcs untuk PT Contoh Sejahtera, bahan Drill, bordir logo perusahaan.

Saran:
- Tampilkan nama/logo klien **hanya jika sudah mendapat izin**.
- Jika belum ada izin, gunakan deskripsi generik: “Seragam perusahaan manufaktur di Jombang”.
- Jangan mencantumkan data pribadi (nomor telepon/alamat) di deskripsi.

## 9. Hero homepage: pills, fakta, dan media
- **Pills**: badge kecil di bawah judul (pisahkan dengan koma).
- **Fakta singkat**: label/nilai di bawah CTA (mis. Minimal order — 100 pcs).
  - Kosongkan untuk memakai nilai otomatis dari **Pengaturan** (MOQ, estimasi produksi, kategori, ukuran).
- **Media utama**:
  - **Gambar**: upload (JPEG/PNG/WebP) atau tempel URL.
  - **Video**: tempel URL YouTube atau MP4; poster video opsional (upload gambar).
  - Upload file video langsung belum disediakan; gunakan URL video.

## 10. Kategori & katalog
- **Kategori** dikelola di Admin → Kategori. Kategori baru langsung tampil di homepage (tidak harus punya produk dulu).
- **Katalog** memiliki tab **Custom Order** dan **Ready Stock**; filter kategori tetap tersedia.
- Produk ready stock hanya tampil di tab Ready Stock (dan halaman `/ready-stock`).
- **Daftar layanan** di halaman Layanan diatur di Konten → Layanan — Daftar Layanan.
