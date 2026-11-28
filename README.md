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

## Prinsip Pengembangan
- Prioritas biaya Rp0 dan layanan gratis.
- Tidak menggunakan infrastruktur TemanAI Monitor atau Room Chat Kita.
- Tidak melakukan deployment tanpa persetujuan eksplisit.
