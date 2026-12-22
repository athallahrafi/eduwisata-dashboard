/**
 * Application Routes Configuration
 *
 * Defines protected CMS routes in Eduwisata Belik Ayu Dashboard.
 *
 * @module routes
 */

import React from 'react'

// Dashboard
const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))

// CMS Eduwisata
const ProdukList = React.lazy(() => import('./views/produk/ProdukList'))
const ProdukForm = React.lazy(() => import('./views/produk/ProdukForm'))
const KategoriList = React.lazy(() => import('./views/kategori/KategoriList'))
const OutletList = React.lazy(() => import('./views/outlet/OutletList'))
const ArtikelList = React.lazy(() => import('./views/artikel/ArtikelList'))
const ArtikelEditor = React.lazy(() => import('./views/artikel/ArtikelEditor'))
const TestimoniList = React.lazy(() => import('./views/testimoni/TestimoniList'))
const TeksHalaman = React.lazy(() => import('./views/teks/TeksHalaman'))
const CarouselManager = React.lazy(() => import('./views/carousel/CarouselManager'))
const SampulManager = React.lazy(() => import('./views/sampul/SampulManager'))
const MitraList = React.lazy(() => import('./views/mitra/MitraList'))
const InstagramManager = React.lazy(() => import('./views/instagram/InstagramManager'))
const FooterManager = React.lazy(() => import('./views/footer/FooterManager'))
const ProfilPengguna = React.lazy(() => import('./views/pengguna/ProfilPengguna'))
const DaftarPengguna = React.lazy(() => import('./views/pengguna/DaftarPengguna'))

export const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  { path: '/produk', exact: true, name: 'Produk', element: ProdukList },
  { path: '/produk/tambah', name: 'Tambah Produk', element: ProdukForm },
  { path: '/produk/edit/:id', name: 'Ubah Produk', element: ProdukForm },
  { path: '/kategori', name: 'Kategori Produk', element: KategoriList },
  { path: '/outlet', name: 'Outlet Penjualan', element: OutletList },
  { path: '/artikel', exact: true, name: 'Artikel', element: ArtikelList },
  { path: '/artikel/tulis', name: 'Tulis Artikel', element: ArtikelEditor },
  { path: '/artikel/edit/:id', name: 'Edit Artikel', element: ArtikelEditor },
  { path: '/testimoni', name: 'Testimoni', element: TestimoniList, roles: ['ADMIN'] },
  { path: '/teks-halaman', name: 'Teks Halaman', element: TeksHalaman },
  { path: '/carousel', name: 'Carousel', element: CarouselManager },
  { path: '/sampul', name: 'Sampul Halaman', element: SampulManager },
  { path: '/mitra', name: 'Mitra & CSR', element: MitraList, roles: ['ADMIN'] },
  {
    path: '/instagram',
    name: 'Sosial Media Instagram',
    element: InstagramManager,
    roles: ['ADMIN'],
  },
  { path: '/footer', name: 'Pengaturan Footer', element: FooterManager, roles: ['ADMIN'] },
  { path: '/pengguna', exact: true, name: 'Pengguna', element: DaftarPengguna },
  { path: '/pengguna/profil', name: 'Profil Pengguna', element: ProfilPengguna },
  { path: '/pengguna/daftar', name: 'Daftar Pengguna', element: DaftarPengguna },
]

export default routes
