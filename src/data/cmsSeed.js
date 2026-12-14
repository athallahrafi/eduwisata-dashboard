import { createSvgPlaceholder } from '../utils/cmsHelpers'

export const INITIAL_CATEGORIES = [
  {
    id: 'cat_eduwisata',
    name: 'Paket Eduwisata',
    slug: 'paket-eduwisata',
    color: 'success',
    description:
      'Paket kunjungan wisata edukasi alam, pertanian, dan budaya desa untuk sekolah maupun keluarga.',
    createdAt: '2026-01-10T08:00:00.000Z',
  },
  {
    id: 'cat_umkm',
    name: 'Produk UMKM',
    slug: 'produk-umkm',
    color: 'primary',
    description:
      'Produk olahan lokal warga desa berupa minuman herbal, madu, dan kerajinan tangan.',
    createdAt: '2026-01-12T08:00:00.000Z',
  },
  {
    id: 'cat_kuliner',
    name: 'Kuliner Tradisional',
    slug: 'kuliner-tradisional',
    color: 'warning',
    description: 'Sajian kuliner khas pedesaan berbahan alami dari kebun masyarakat setempat.',
    createdAt: '2026-01-14T08:00:00.000Z',
  },
  {
    id: 'cat_workshop',
    name: 'Workshop & Pelatihan',
    slug: 'workshop-pelatihan',
    color: 'info',
    description:
      'Kelas praktik langsung membatik ecoprint, pembuatan kompos, dan budidaya hidroponik.',
    createdAt: '2026-01-16T08:00:00.000Z',
  },
]

export const INITIAL_PRODUCTS = [
  {
    id: 'prod_tanam_padi',
    name: 'Paket Edukasi Tanam Padi & Outbound',
    slug: 'paket-edukasi-tanam-padi-outbound',
    categoryId: 'cat_eduwisata',
    price: 45000,
    unit: 'orang',
    stock: 100,
    status: 'ACTIVE',
    featured: true,
    image: createSvgPlaceholder('Tanam Padi & Outbound', '#198754', '#0d5030'),
    shortDescription:
      'Pengalaman belajar menanam padi di sawah tradisional lengkap dengan pemandu lokal dan permainan outbound.',
    description:
      'Paket edukasi sehari penuh yang dirancang untuk pelajar SD/SMP maupun keluarga. Peserta akan diajak mengenal proses bertani ramah lingkungan, menanam bibit padi secara langsung, serta menikmati permainan ketangkasan air di kawasan Belik Ayu.',
    createdAt: '2026-02-01T09:00:00.000Z',
    updatedAt: '2026-02-01T09:00:00.000Z',
  },
  {
    id: 'prod_jamu_kunyit',
    name: 'Jamu Kunyit Asam Belik Ayu',
    slug: 'jamu-kunyit-asam-belik-ayu',
    categoryId: 'cat_umkm',
    price: 15000,
    unit: 'botol 350ml',
    stock: 48,
    status: 'ACTIVE',
    featured: true,
    image: createSvgPlaceholder('Jamu Kunyit Asam', '#d97706', '#92400e'),
    shortDescription:
      'Minuman herbal segar olahan ibu-ibu PKK menggunakan rimpang kunyit pilihan tanpa bahan pengawet.',
    description:
      'Diproses secara higienis dari kunyit segar hasil kebun warga, dipadukan dengan asam jawa dan gula aren murni. Cocok sebagai oleh-oleh sehat khas Eduwisata Belik Ayu.',
    createdAt: '2026-02-05T09:00:00.000Z',
    updatedAt: '2026-02-05T09:00:00.000Z',
  },
  {
    id: 'prod_ecoprint',
    name: 'Workshop Membatik Ecoprint Daun Lokal',
    slug: 'workshop-membatik-ecoprint-daun-lokal',
    categoryId: 'cat_workshop',
    price: 75000,
    unit: 'peserta',
    stock: 30,
    status: 'ACTIVE',
    featured: true,
    image: createSvgPlaceholder('Workshop Ecoprint', '#0284c7', '#075985'),
    shortDescription:
      'Pelatihan mencetak motif daun alami di atas kain katun ramah lingkungan yang dapat dibawa pulang.',
    description:
      'Peserta mempelajari teknik pemilihan daun, proses mordanting, hingga teknik pounding dan pengukusan warna alami. Sudah termasuk kain totebag atau syal katun siap pakai.',
    createdAt: '2026-02-10T09:00:00.000Z',
    updatedAt: '2026-02-10T09:00:00.000Z',
  },
  {
    id: 'prod_nasi_liwet',
    name: 'Paket Kuliner Nasi Liwet Daun Pisang',
    slug: 'paket-kuliner-nasi-liwet-daun-pisang',
    categoryId: 'cat_kuliner',
    price: 30000,
    unit: 'porsi',
    stock: 60,
    status: 'ACTIVE',
    featured: false,
    image: createSvgPlaceholder('Nasi Liwet Tradisional', '#15803d', '#14532d'),
    shortDescription:
      'Sajian makan siang tradisional dengan nasi liwet gurih, ayam kampung panggang, urap sayur, dan sambal terasi.',
    description:
      'Disajikan hangat di pendopo utama dengan pemandangan sawah. Bisa dipesan untuk rombongan kunjungan maupun wisatawan keluarga.',
    createdAt: '2026-02-12T09:00:00.000Z',
    updatedAt: '2026-02-12T09:00:00.000Z',
  },
  {
    id: 'prod_anyaman_bambu',
    name: 'Keranjang Anyaman Bambu Serbaguna',
    slug: 'keranjang-anyaman-bambu-serbaguna',
    categoryId: 'cat_umkm',
    price: 40000,
    unit: 'pcs',
    stock: 20,
    status: 'DRAFT',
    featured: false,
    image: createSvgPlaceholder('Anyaman Bambu', '#6d28d9', '#4c1d95'),
    shortDescription:
      'Kerajinan anyaman bambu buatan pengrajin lokal yang kuat, estetik, dan ramah lingkungan.',
    description:
      'Terbuat dari bambu pilihan yang telah dikeringkan dan dianyam rapi oleh pengrajin desa. Ideal untuk wadah hampers oleh-oleh maupun dekorasi rumah.',
    createdAt: '2026-02-18T09:00:00.000Z',
    updatedAt: '2026-02-18T09:00:00.000Z',
  },
]

export const INITIAL_ARTICLES = [
  {
    id: 'art_belik_ayu',
    title: 'Mengenal Wisata Edukasi Alam di Belik Ayu',
    slug: 'mengenal-wisata-edukasi-alam-di-belik-ayu',
    excerpt:
      'Jelajahi sumber mata air jernih, area pertanian organik, dan kearifan lokal yang menjadi daya tarik utama Eduwisata Belik Ayu.',
    content: `<h2>Pesona Mata Air dan Edukasi Desa</h2>
<p><strong>Eduwisata Belik Ayu</strong> hadir sebagai ruang belajar terbuka yang memadukan kelestarian alam pedesaan dengan aktivitas edukatif bagi semua usia. Berawal dari mata air alami yang dijaga turun-temurun oleh warga, kawasan ini kini berkembang menjadi destinasi wisata berbasis komunitas.</p>
<h3>Kegiatan Utama Pengunjung</h3>
<ul>
  <li>Pengenalan ekosistem air dan konservasi sumber daya alam.</li>
  <li>Praktik bercocok tanam organik di lahan percontohan warga.</li>
  <li>Menikmati kuliner tradisional serta berbelanja produk UMKM lokal.</li>
</ul>
<blockquote>"Belajar langsung dari alam membuat anak-anak lebih peduli pada lingkungan dan pangan lokal."</blockquote>`,
    coverImage: createSvgPlaceholder('Wisata Edukasi Belik Ayu', '#198754', '#0f5132'),
    authorName: 'Tim KKN Belik Ayu',
    topic: 'Profil Wisata',
    tags: ['eduwisata', 'alam', 'belik ayu'],
    status: 'PUBLISHED',
    publishedAt: '2026-02-02',
    createdAt: '2026-02-02T10:00:00.000Z',
    updatedAt: '2026-02-02T10:00:00.000Z',
  },
  {
    id: 'art_panen_raya',
    title: 'Belajar Bertani Organik Bersama Siswa Sekolah Dasar',
    slug: 'belajar-bertani-organik-bersama-siswa-sd',
    excerpt:
      'Antusiasme puluhan siswa saat mengikuti program pengenalan kompos, penanaman bibit, hingga panen sayuran segar.',
    content: `<h2>Pengalaman Seru di Lahan Pertanian</h2>
<p>Akhir pekan lalu, Eduwisata Belik Ayu menerima kunjungan edukatif dari rombongan siswa sekolah dasar. Kegiatan diawali dengan pengenalan tanah subur dan pembuatan pupuk kompos dari limbah organik rumah tangga.</p>
<p>Setelah memahami dasar perawatan tanaman, para siswa turun langsung ke petak kebun untuk menanam bibit kangkung dan memanen tomat ceri bersama petani pendamping.</p>`,
    coverImage: createSvgPlaceholder('Bertani Organik', '#0d9488', '#115e59'),
    authorName: 'Siti Aminah',
    topic: 'Edukasi',
    tags: ['pertanian', 'sekolah', 'organik'],
    status: 'PUBLISHED',
    publishedAt: '2026-02-09',
    createdAt: '2026-02-09T10:00:00.000Z',
    updatedAt: '2026-02-09T10:00:00.000Z',
  },
  {
    id: 'art_umkm_herbal',
    title: 'Pemberdayaan UMKM Lokal Melalui Produk Olahan Herbal',
    slug: 'pemberdayaan-umkm-lokal-produk-herbal',
    excerpt:
      'Bagaimana kelompok ibu-ibu desa mengolah tanaman toga pekarangan menjadi minuman jamu kemasan yang diminati wisatawan.',
    content: `<h2>Dari Pekarangan Rumah ke Etalase Wisata</h2>
<p>Tanaman obat keluarga (TOGA) seperti kunyit, jahe merah, dan serai tumbuh subur di pekarangan warga Belik Ayu. Melalui pendampingan pengemasan dan standar kebersihan, kini produk jamu tradisional tampil lebih modern tanpa menghilangkan cita rasa aslinya.</p>`,
    coverImage: createSvgPlaceholder('UMKM Olahan Herbal', '#d97706', '#78350f'),
    authorName: 'Budi Santoso',
    topic: 'UMKM',
    tags: ['umkm', 'herbal', 'jamu'],
    status: 'PUBLISHED',
    publishedAt: '2026-02-15',
    createdAt: '2026-02-15T10:00:00.000Z',
    updatedAt: '2026-02-15T10:00:00.000Z',
  },
  {
    id: 'art_panduan_kunjungan',
    title: 'Panduan Berkunjung dan Fasilitas di Eduwisata Belik Ayu',
    slug: 'panduan-berkunjung-dan-fasilitas-belik-ayu',
    excerpt:
      'Informasi rute akses, jam operasional, area parkir, serta rekomendasi paket kegiatan untuk kunjungan rombongan.',
    content: `<h2>Persiapan Sebelum Berkunjung</h2>
<p>Eduwisata Belik Ayu buka setiap hari mulai pukul 08.00 hingga 17.00 WIB. Tersedia area parkir luas, pendopo pertemuan, mushola, serta toilet bersih untuk kenyamanan pengunjung rombongan.</p>`,
    coverImage: createSvgPlaceholder('Panduan Berkunjung', '#2563eb', '#1e3a8a'),
    authorName: 'Admin CMS',
    topic: 'Informasi',
    tags: ['panduan', 'fasilitas', 'kunjungan'],
    status: 'DRAFT',
    publishedAt: '2026-02-20',
    createdAt: '2026-02-20T10:00:00.000Z',
    updatedAt: '2026-02-20T10:00:00.000Z',
  },
]
