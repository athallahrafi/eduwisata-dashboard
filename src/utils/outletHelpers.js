export const OUTLET_BRAND_PRESETS = [
  {
    id: 'shopee',
    label: 'Shopee',
    color: '#ee4d2d',
    placeholder: 'https://shopee.co.id/nama-toko',
    allowInternalPath: false,
  },
  {
    id: 'tokopedia',
    label: 'Tokopedia',
    color: '#03ac0e',
    placeholder: 'https://www.tokopedia.com/nama-toko',
    allowInternalPath: false,
  },
  {
    id: 'tiktok_shop',
    label: 'TikTok Shop',
    color: '#111827',
    placeholder: 'https://www.tiktok.com/@nama-toko',
    allowInternalPath: false,
  },
  {
    id: 'blibli',
    label: 'Blibli',
    color: '#0095da',
    placeholder: 'https://www.blibli.com/merchant/nama-toko',
    allowInternalPath: false,
  },
  {
    id: 'lazada',
    label: 'Lazada',
    color: '#0f146d',
    placeholder: 'https://www.lazada.co.id/shop/nama-toko',
    allowInternalPath: false,
  },
  {
    id: 'bukalapak',
    label: 'Bukalapak',
    color: '#e31e52',
    placeholder: 'https://www.bukalapak.com/u/nama-toko',
    allowInternalPath: false,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    color: '#16a34a',
    placeholder: '0812-0000-0001 atau https://wa.me/6281200000001',
    allowInternalPath: false,
  },
  {
    id: 'offline_store',
    label: 'Outlet Resmi',
    color: '#2d4f3c',
    placeholder: '/alamat atau https://maps.google.com/?q=...',
    allowInternalPath: true,
  },
  {
    id: 'custom',
    label: 'Custom / Lainnya',
    color: '#8c4a7e',
    placeholder: 'https://toko-online-anda.com',
    allowInternalPath: false,
  },
]

export const OUTLET_BRAND_MAP = OUTLET_BRAND_PRESETS.reduce((acc, preset) => {
  acc[preset.id] = preset
  return acc
}, {})

export const normalizeOutletUrl = (brand, rawUrl) => {
  if (typeof rawUrl !== 'string') return ''
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''

  if (brand === 'whatsapp' && !/^https?:\/\//i.test(trimmed)) {
    const digits = trimmed.replace(/\D/g, '')
    if (digits.length >= 8 && digits.length <= 15) {
      const intlDigits = digits.startsWith('0') ? `62${digits.slice(1)}` : digits
      return `https://wa.me/${intlDigits}`
    }
  }

  return trimmed
}

export const isValidOutletUrl = (brand, rawUrl) => {
  const normalized = normalizeOutletUrl(brand, rawUrl)
  if (!normalized || normalized.length > 500) return false

  if (brand === 'offline_store' && normalized.startsWith('/') && !normalized.startsWith('//')) {
    return true
  }

  try {
    const parsed = new URL(normalized)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export const isValidLogoUrl = (value) => {
  if (typeof value !== 'string') return true
  const trimmed = value.trim()
  if (!trimmed) return true
  if ((trimmed.startsWith('/') && !trimmed.startsWith('//')) || trimmed.startsWith('data:image/')) {
    return true
  }
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export const buildOutletPayload = (formData = {}) => {
  const brand = OUTLET_BRAND_MAP[formData.brand] ? formData.brand : 'custom'
  const preset = OUTLET_BRAND_MAP[brand]
  const name =
    typeof formData.name === 'string' && formData.name.trim() ? formData.name.trim() : preset.label
  return {
    brand,
    name,
    url: normalizeOutletUrl(brand, formData.url || ''),
    logoUrl: typeof formData.logoUrl === 'string' ? formData.logoUrl.trim() : '',
    isActive: formData.isActive !== false,
  }
}
