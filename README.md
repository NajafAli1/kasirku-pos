# KasirKu

KasirKu adalah aplikasi Point of Sale (POS) modern yang dibangun dengan React, Tailwind CSS, dan Supabase.

## 🚀 Live Demo

**URL**: https://kasirku-pos-swart.vercel.app

**Demo Credentials**:
- Email: `admin@kasirku.com`
- Password: `AdminKasir123!`

> Catatan: Aksi hapus data dinonaktifkan pada mode demo untuk menjaga ketersediaan data bagi pengunjung lain.

## Struktur Project

- `src/` - kode sumber aplikasi
- `src/components` - komponen UI yang dapat digunakan ulang
- `src/layouts` - tata letak halaman utama dan sidebar
- `src/pages` - halaman aplikasi
- `src/context` - konteks React untuk state global
- `src/services` - integrasi dengan Supabase dan API
- `src/routes` - konfigurasi routing aplikasi
- `src/hooks` - custom hooks reusable
- `src/styles` - gaya global tambahan

## Teknologi

- React.js
- Vite
- TypeScript
- Tailwind CSS
- React Router DOM
- Supabase
- React Icons

## Instalasi

1. Buka folder `C:\Users\User\OneDrive\Desktop\Sistem POS` di VS Code.
2. Salin file `.env.example` menjadi `.env.local`.
3. Tambahkan environment variable Supabase:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Jalankan:

```bash
npm install
npm run dev
```

## Struktur Dasar

Project ini telah menyiapkan:

- Routing dengan React Router DOM
- Autentikasi Supabase menggunakan context
- Layout dashboard modern dengan sidebar dan header
- Theme toggle dark mode
- Halaman placeholder untuk dashboard, kasir, produk, kategori, riwayat, dan profil

## Petunjuk

Buka folder proyek di VS Code:

`C:\Users\User\OneDrive\Desktop\Sistem POS`

Kemudian jalankan aplikasi dengan:

```bash
npm run dev
```
