export const FOOTER_SOCIAL_BASE_URLS = {
  instagram: 'https://instagram.com/',
  tiktok: 'https://tiktok.com/@',
  whatsapp: 'https://wa.me/',
  youtube: 'https://youtube.com/@',
  facebook: 'https://facebook.com/',
}

export const FOOTER_SOCIAL_PLACEHOLDERS = {
  instagram: 'naraksaberdampak.uad2026',
  tiktok: 'eduwisata.belikayu',
  whatsapp: '0812-0000-0001 atau 6281200000001',
  youtube: 'eduwisatabelikayu',
  facebook: 'eduwisatabelikayu',
}

const DOMAIN_PREFIX_PATTERNS = {
  instagram: /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/+/i,
  tiktok: /^(?:https?:\/\/)?(?:www\.)?tiktok\.com\/+@?/i,
  whatsapp: /^(?:https?:\/\/)?(?:wa\.me\/+|api\.whatsapp\.com\/send\/?\?phone=)/i,
  youtube: /^(?:https?:\/\/)?(?:www\.)?youtube\.com\/+@?/i,
  facebook: /^(?:https?:\/\/)?(?:www\.)?facebook\.com\/+/i,
}

export const extractSocialHandle = (id, rawValue) => {
  if (typeof rawValue !== 'string') return ''
  let cleaned = rawValue.replace(/^\s+/, '')
  const pattern = DOMAIN_PREFIX_PATTERNS[id]
  if (pattern) {
    cleaned = cleaned.replace(pattern, '')
  }
  cleaned = cleaned.replace(/^\/+/, '')
  if (id === 'whatsapp') {
    return cleaned
      .split(/[/?#]/)[0]
      .replace(/[^\d+\-\s]/g, '')
      .slice(0, 100)
  }
  return cleaned.split(/[?#]/)[0].replace(/^@+/, '').replace(/\/+$/, '').slice(0, 100)
}

export const buildSocialUrl = (id, rawUsername) => {
  const baseUrl = FOOTER_SOCIAL_BASE_URLS[id] || ''
  if (!baseUrl) return ''

  const handle = extractSocialHandle(id, rawUsername).trim()
  if (id === 'whatsapp') {
    const digits = handle.replace(/\D/g, '')
    if (!digits) return baseUrl
    const intlDigits = digits.startsWith('0') ? `62${digits.slice(1)}` : digits
    return `${baseUrl}${intlDigits}`
  }

  const slug = handle.replace(/\s+/g, '')
  return slug ? `${baseUrl}${slug}` : baseUrl
}

export const DEFAULT_FOOTER_SOCIALS = [
  {
    id: 'instagram',
    label: 'Instagram',
    baseUrl: FOOTER_SOCIAL_BASE_URLS.instagram,
    username: 'naraksaberdampak.uad2026',
    url: 'https://instagram.com/naraksaberdampak.uad2026',
    enabled: true,
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    baseUrl: FOOTER_SOCIAL_BASE_URLS.tiktok,
    username: 'eduwisata.belikayu',
    url: 'https://tiktok.com/@eduwisata.belikayu',
    enabled: true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    baseUrl: FOOTER_SOCIAL_BASE_URLS.whatsapp,
    username: '0812-0000-0001',
    url: 'https://wa.me/6281200000001',
    enabled: true,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    baseUrl: FOOTER_SOCIAL_BASE_URLS.youtube,
    username: 'eduwisatabelikayu',
    url: 'https://youtube.com/@eduwisatabelikayu',
    enabled: false,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    baseUrl: FOOTER_SOCIAL_BASE_URLS.facebook,
    username: 'eduwisatabelikayu',
    url: 'https://facebook.com/eduwisatabelikayu',
    enabled: false,
  },
]

export const DEFAULT_FOOTER_CONFIG = {
  brandSubtitle: 'Wisata Edukasi & UMKM',
  navTitle: 'Navigasi',
  navLinks: [
    { label: 'Beranda', to: '/' },
    { label: 'Produk & Paket', to: '/produk' },
    { label: 'Artikel Edukasi', to: '/artikel' },
    { label: 'Tentang Kami', to: '/tentang' },
    { label: 'Kemitraan CSR', to: '/kemitraan' },
  ],
  visitTitle: 'Kunjungan & Alamat',
  visitAddress: '',
  visitHours: '',
  visitCtaLabel: 'Lihat Peta & Panduan Akses',
  socialTitle: 'Sosial Media',
  showSocials: true,
  copyrightText: 'Seluruh hak cipta dilindungi.',
  bottomLinks: [
    { label: 'Katalog', to: '/produk' },
    { label: 'Lokasi Resmi', to: '/alamat' },
    { label: 'Kemitraan', to: '/kemitraan' },
  ],
}
