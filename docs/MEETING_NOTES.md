# Meeting Notes & Decision Log

## Kickoff — 2026-12-05 (baseline 0.3.0 — Approved untuk development)
### Tujuan
Menyepakati kebutuhan website konveksi dan batasan MVP.

### Keputusan
1. Brand final: **PIJAR KONVEKSI**.
2. Website memiliki public pages dan admin dashboard.
3. Pengunjung diarahkan untuk konsultasi melalui kanal kontak, bukan checkout online.
4. Admin dapat mengelola produk, kategori, gambar, galeri, konten dasar, dan akun admin lain.
5. Model admin: multi-admin tanpa role.
6. Galeri hasil produksi termasuk MVP.
7. Harga: semua produk `CONTACT_FOR_PRICE` (hubungi untuk penawaran).
8. Stack: React + TypeScript + Vite, Express, MySQL, Prisma.
9. Auth: `express-session` + session store MySQL.
10. Image storage: local disk di balik abstraksi storage.
11. Hosting: Hostinger Shared/Cloud Hosting (panel).
12. Ready stock: pembelian diarahkan ke tautan marketplace; tidak ada checkout/payment di situs.
13. Stok ready stock: hanya status tersedia/habis (tanpa kuantitas).
14. Admin mengelola konten/tampilan per section (hero, banner, teks, visibilitas/urutan).
15. Auth admin: `express-session` + Prisma session store; dashboard aktif; CRUD menyusul bertahap.

### Hal yang harus dikonfirmasi
- [x] Nama brand final → PIJAR KONVEKSI.
- [ ] Logo dan identitas visual.
- [x] Kontak resmi → WA 081216301667; IG/TikTok @pijarkonveksi_; email pijar.konveksi80@gmail.com.
- [x] Alamat & jam operasional → Perum Puri Astapada Indah 2 Blok A3, Jombang, Jawa Timur; Senin–Sabtu 08.00–15.30.
- [x] Daftar layanan dan kategori → Seragam (kerja, sekolah, komunitas, olahraga), Kaos (komunitas, polo, hoodie), Jaket, Kemeja, Celana, Trining. Kategori: Seragam, Kaos, Jaket, Kemeja, Celana, Trining.
- [x] Data spesifikasi produk → bahan (Combed 30s/24s, Baby Tery, Flece, Drill, Kanvas, Taslan), ukuran S–XXXXL, teknik sablon/bordir, MOQ 100 pcs, warna custom, estimasi produksi per kategori.
- [x] Kebijakan penampilan harga → semua produk "hubungi untuk penawaran" (tanpa angka).
- [x] Admin tunggal atau multi-admin → multi-admin tanpa role.
- [ ] Foto produk/galeri yang boleh dipublikasikan.
- [x] Provider hosting → Hostinger Shared/Cloud.
- [x] Domain → sudah dibeli di Hostinger (nama domain dicatat saat konfigurasi).
- [x] Verifikasi Node.js/MySQL/SSL di paket Hostinger → Premium Web Hosting: Node.js/Express (long-running), MySQL/MariaDB 10.5, SSL aktif untuk pijarkonveksi.com. Tanpa WebSocket inbound, port kustom, Docker, Redis; request maks. 120 detik; tugas panjang via cron. Domain utama saat ini Laravel/PHP, belum ada deployment Node.js.
- [ ] Platform marketplace (Shopee/Tokopedia/TikTok Shop) dan data produk ready stock.
- [ ] Daftar section tampilan yang boleh diedit admin.

### Action items
| Tugas | Penanggung jawab | Tenggat | Status |
|---|---|---|---|
| Mengumpulkan profil dan kontak usaha | [ISI] | [ISI] | Todo |
| Mengumpulkan foto dan data produk/galeri | [ISI] | [ISI] | Todo |
| Menyetujui scope MVP | [ISI] | [ISI] | Todo |
| Membuat draft Figma (termasuk galeri & error pages) | [ISI] | [ISI] | Todo |
| Verifikasi Node.js/MySQL/SSL di paket Hostinger | [ISI] | [ISI] | Done |
