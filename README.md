# Eduwisata Admin Dashboard

Panel administrasi berbasis web untuk mengelola platform **Eduwisata**. Repositori ini merupakan salah satu dari tiga bagian utama ekosistem proyek:

1. **Admin Dashboard** *(repositori ini)* — Antarmuka pengelolaan data berbasis React.
2. **Landing Page** — Antarmuka publik berbasis React.
3. **Backend API** — RESTful API menggunakan Express.js, Prisma ORM, PostgreSQL, dan dokumentasi Swagger.

## Fitur Utama

- Autentikasi dan manajemen sesi admin
- Ringkasan data pada halaman dashboard
- Pengelolaan konten dan data master (CRUD) terintegrasi ke RESTful API
- *[Tambahkan fitur spesifik lain yang Anda buat di sini]*

## Tech Stack

- **Frontend:** React.js, Vite
- **Basis UI:** CoreUI Free React Admin Template (dimodifikasi)
- **Integrasi Backend:** Express.js RESTful API, Prisma ORM, PostgreSQL, Swagger

## Struktur Folder Utama

```text
eduwisata-dashboard/
├── public/                    # Aset statis publik
├── src/                       # Kode sumber utama aplikasi React
├── tests/                     # File pengujian
├── .env.example               # Contoh konfigurasi variabel environment
├── LICENSE                    # Lisensi MIT asli bawaan CoreUI
├── README.md                  # Dokumentasi proyek
├── THIRD-PARTY-LICENSES.md    # Daftar kredit & lisensi pihak ketiga
├── package.json               # Daftar dependensi dan skrip NPM
└── vite.config.mjs            # Konfigurasi Vite
```

## Prasyarat

- **Node.js** (disarankan versi LTS) dan **npm**
- Server **Backend API Eduwisata** sudah aktif dan dapat diakses

## Cara Menjalankan Secara Lokal

1. **Clone repositori dan masuk ke folder proyek:**
   ```bash
   git clone <URL_REPO_ANDA>
   cd eduwisata-dashboard
   ```

2. **Install dependensi:**
   ```bash
   npm install
   ```

3. **Siapkan variabel environment:**
   Salin file `.env.example` menjadi `.env`, lalu sesuaikan nilainya (misalnya URL endpoint backend API).
   - Git Bash / macOS / Linux:
     ```bash
     cp .env.example .env
     ```
   - Windows (PowerShell / CMD):
     ```cmd
     copy .env.example .env
     ```

4. **Jalankan server development:**
   ```bash
   npm start
   ```
   *(Gunakan `npm run dev` apabila skrip pada `package.json` telah disesuaikan.)*

5. **Build untuk produksi:**
   ```bash
   npm run build
   ```
   Hasil *build* siap *deploy* akan tersimpan di dalam folder `build/`.

## Kredit & Atribusi

Antarmuka awal proyek ini dikembangkan menggunakan komponen *open-source* dari **CoreUI**:

- **CoreUI Free React Admin Template** oleh creativeLabs Łukasz Holeczek — dirilis di bawah **MIT License**.
- **CoreUI Icons Free** (`@coreui/icons`) — ikon berlisensi **CC BY 4.0**, font berlisensi **SIL OFL 1.1**, dan kode berlisensi **MIT License**.

Rincian lengkap pemberitahuan hak cipta dan teks lisensi pihak ketiga tersedia di [THIRD-PARTY-LICENSES.md](./THIRD-PARTY-LICENSES.md).

## Lisensi

- **Kode Kustom & Modifikasi:** Copyright (c) 2026 **[Nama Anda / Nama Tim / Perusahaan]**. All rights reserved. *(Sesuaikan kalimat ini dengan ketentuan penggunaan untuk klien atau pembeli bundle proyek Anda.)*
- **Basis Template CoreUI:** Tetap mengikuti **MIT License** asli yang disertakan pada file [LICENSE](./LICENSE).
- **Komponen Pihak Ketiga:** Mengikuti lisensi masing-masing sebagaimana tercantum di [THIRD-PARTY-LICENSES.md](./THIRD-PARTY-LICENSES.md).