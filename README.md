# KLIKORA Studio

Website photobooth digital berbasis browser untuk pasar Indonesia.

## Arah Produk
- Mobile-first dan responsif.
- Berjalan melalui browser; pengguna tidak perlu memasang aplikasi.
- Menggunakan kamera perangkat setelah pengguna memberikan izin browser.
- Identitas visual playful dengan pendekatan desain hybrid.

## Teknologi
- React 18 + TypeScript
- Vite
- CSS responsif
- Lucide React

## Menjalankan secara lokal
```bash
npm install
npm run dev
```

Untuk memeriksa build produksi:
```bash
npm run build
npm run preview
```

## Status Implementasi
- [x] Fondasi React + TypeScript + Vite
- [x] Homepage responsif dan navigasi mobile
- [x] Bagian fitur, cara kerja, template, FAQ, dan footer
- [x] Akses kamera browser dan pratinjau langsung
- [x] Pengambilan 3 foto dengan hitung mundur
- [x] Pilihan tema frame dasar
- [x] Penyusunan dan unduh photostrip JPEG
- [x] Pengambilan ulang foto secara individual
- [x] Dua pilihan layout ekspor: classic strip dan 2 × 2 grid
- [x] Peningkatan kualitas ekspor JPEG
- [ ] Pengujian build dan kamera pada perangkat Android nyata

Catatan: fitur kamera dan ekspor sudah tersedia di source code, tetapi belum boleh dianggap teruji pada perangkat nyata sebelum build dan uji browser dilakukan.

## Checklist Pengujian Android (manual)

Pengujian kamera harus dilakukan melalui alamat HTTPS (atau localhost). Saat preview HTTPS tersedia dan disetujui, gunakan Chrome pada Android:

1. Buka website, pilih tombol untuk memulai photobooth, lalu izinkan akses kamera.
2. Pastikan pratinjau kamera depan tampil dan tombol kamera menunjukkan status siap.
3. Ambil tiga foto; pastikan hitung mundur berjalan dan ketiga hasil muncul di strip.
4. Ambil ulang foto pertama, kedua, dan/atau ketiga; pastikan hanya foto yang dipilih yang berubah.
5. Ganti frame dan coba kedua layout: Classic strip serta 2 × 2 grid.
6. Unduh hasil JPEG dan buka file untuk memastikan semua foto, susunan, dan panel branding tampil benar.
7. Hentikan kamera ketika hitung mundur sedang berjalan; pastikan pengambilan tertunda dibatalkan dan kamera berhenti.
8. Tutup studio saat kamera aktif, buka kembali, lalu pastikan kamera dapat dimulai lagi.
9. Uji izin kamera ditolak; pastikan pesan bantuan tampil dan halaman tetap dapat digunakan.
10. Ulangi setelah memuat ulang halaman dan setelah berpindah aplikasi sebentar.

Catat hasil setiap langkah sebagai lulus/gagal beserta tipe browser dan perangkat. Checklist ini belum dianggap lulus sebelum benar-benar dicoba pada perangkat Android.

## Prinsip Pengembangan
- Prioritas biaya Rp0 dan layanan gratis.
- Tidak menggunakan infrastruktur TemanAI Monitor atau Room Chat Kita.
- Tidak melakukan deployment tanpa persetujuan eksplisit.
