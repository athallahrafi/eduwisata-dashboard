# Eduwisata Belik Ayu Admin Dashboard (`eduwisata-dashboard`)

Panel administrasi (CMS) berbasis web untuk mengelola konten, produk, media, pengguna, dan integrasi **Eduwisata Belik Ayu**. Ekosistem proyek terdiri dari tiga bagian:

1. **eduwisata-dashboard** *(direktori ini)* — Panel CMS Admin berbasis React + CoreUI.
2. **eduwisata-page** — Landing page publik berbasis React + Bootstrap + Leaflet.
3. **eduwisata-backend** — RESTful API menggunakan Express.js, Prisma ORM, PostgreSQL/Supabase, Supabase Storage, Zod v4, JWT, dan Swagger.

## Fitur Utama

- **Autentikasi & Keamanan Sesi:** Login JWT (HS256), Single-IP session dengan RTO 5 menit, pemantauan status online/ping, ganti profil & password, serta kontrol akses berbasis role (**ADMIN** & **EDITOR**).
- **Manajemen Konten & Katalog:** CRUD Kategori, Produk (termasuk atribut khusus **Anggrek** dan **Madu Lanceng**), Artikel (sanitasi HTML dengan `DOMPurify`), Testimoni & visibilitas, Mitra & urutan tampil, Teks Halaman, Tampilan (Carousel & Cover), dan Sosial Media Footer.
- **Media & Integrasi:** Unggah gambar (validasi magic bytes + konversi WebP ke Supabase Storage bucket `media-public`), pengaturan & sinkronisasi OAuth Instagram (khusus ADMIN), Notifikasi aktivitas, serta Pesan internal antar pengguna.

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router DOM 7, Redux & React-Redux 9
- **Basis UI:** CoreUI Free React Admin Template (`@coreui/react` 5, `@coreui/coreui` 5), Chart.js
- **Keamanan & Sanitasi:** DOMPurify (`dompurify`)
- **Backend API:** `eduwisata-backend` (Express 4, Prisma 6, PostgreSQL/Supabase, Supabase Storage)

## Struktur Folder Utama

```text
eduwisata-dashboard/
├── public/                    # Aset statis publik
├── src/                       # Kode sumber aplikasi React & apiClient.js
├── tests/                     # File pengujian frontend
├── .env.example               # Contoh konfigurasi variabel environment
├── LICENSE                    # Lisensi MIT asli bawaan CoreUI
├── README.md                  # Dokumentasi proyek
├── THIRD-PARTY-LICENSES.md    # Daftar kredit & lisensi pihak ketiga
├── package.json               # Daftar dependensi dan skrip NPM
├── vercel.json                # Konfigurasi SPA rewrite, outputDirectory (build), dan header keamanan Vercel
└── vite.config.mjs            # Konfigurasi Vite (dev port 3000, build outDir: build)
```

## Prasyarat

- **Node.js** (disarankan v22 LTS) dan **npm**
- Server **eduwisata-backend** sudah aktif (lokal di port `5000` atau deploy Render)

## Variabel Environment

Salin `.env.example` menjadi `.env`:

| Variabel | Wajib | Default Lokal | Nilai Produksi (Vercel) | Keterangan |
| :--- | :---: | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Ya | `http://localhost:5000/api/v1` | `https://eduwisata-belik-ayu-api.onrender.com/api/v1` | URL dasar REST API (wajib diakhiri `/api/v1`). |

> **Catatan keamanan:** Semua variabel `VITE_*` di-embed ke bundle JavaScript publik browser. Jangan pernah menyimpan secret backend, `JWT_SECRET`, atau kredensial database/Supabase di `.env` dashboard.

## Cara Menjalankan Secara Lokal

1. **Instal dependensi:**
   ```bash
   cd eduwisata-dashboard
   npm install
   ```
2. **Siapkan environment:**
   ```bash
   cp .env.example .env
   ```
   *(Windows CMD: `copy .env.example .env`)*
3. **Jalankan server development (port `3000`):**
   ```bash
   npm start
   ```
4. **Lint & Build produksi (output ke folder `build/`):**
   ```bash
   npm run lint
   npm run build
   npm run serve
   ```

## Deploy ke Vercel & Koneksi ke Backend Render

- **URL Produksi Dashboard:** `https://eduwisata-dashboard.vercel.app`
- **URL Produksi Backend API:** `https://eduwisata-belik-ayu-api.onrender.com`

1. **Konfigurasi di Vercel (`eduwisata-dashboard`):**
   - Root Directory: `eduwisata-dashboard`.
   - [`vercel.json`](./vercel.json) mengatur `outputDirectory: "build"`, SPA rewrite `/(.*) -> /index.html`, `X-Robots-Tag: noindex, nofollow`, dan header keamanan (`CSP-Report-Only` dengan `connect-src` mengarah ke `https://eduwisata-belik-ayu-api.onrender.com`).
   - Set Environment Variable di Vercel:
     ```env
     VITE_API_BASE_URL=https://eduwisata-belik-ayu-api.onrender.com/api/v1
     ```
   - Lakukan **Redeploy** setiap kali mengubah `VITE_API_BASE_URL`.
2. **Konfigurasi CORS di Backend Render (`eduwisata-backend`):**
   - Pastikan `CORS_ORIGINS` mencakup origin dashboard dan landing page tanpa trailing slash `/`:
     ```env
     CORS_ORIGINS=https://eduwisata-dashboard.vercel.app,https://eduwisata-page.vercel.app
     ```

## Kredit & Atribusi

Antarmuka awal proyek ini dikembangkan menggunakan komponen *open-source* dari **CoreUI**:

- **CoreUI Free React Admin Template** oleh creativeLabs Łukasz Holeczek  dirilis di bawah **MIT License**.
- **CoreUI Icons Free** (`@coreui/icons`)  ikon berlisensi **CC BY 4.0**, font berlisensi **SIL OFL 1.1**, dan kode berlisensi **MIT License**.

Rincian lengkap pemberitahuan hak cipta dan teks lisensi pihak ketiga tersedia di [THIRD-PARTY-LICENSES.md](./THIRD-PARTY-LICENSES.md).

## Lisensi

- **Kode Kustom & Modifikasi:** Copyright (c) 2026 **Tim KKN Universitas Ahmad Dahlan**. All rights reserved.
- **Basis Template CoreUI:** Tetap mengikuti **MIT License** asli yang disertakan pada file [LICENSE](./LICENSE).
- **Komponen Pihak Ketiga:** Mengikuti lisensi masing-masing sebagaimana tercantum di [THIRD-PARTY-LICENSES.md](./THIRD-PARTY-LICENSES.md).
