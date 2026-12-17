export const ORCHID_TYPE_OPTIONS = [
  { value: 'spesies', label: 'Spesies (Alami)' },
  { value: 'hibrida', label: 'Hibrida (Silangan)' },
]

export const FLOWER_COLOR_OPTIONS = [
  { value: 'putih', label: 'Putih' },
  { value: 'ungu', label: 'Ungu' },
  { value: 'kuning', label: 'Kuning' },
  { value: 'merah_muda', label: 'Merah Muda' },
  { value: 'merah', label: 'Merah' },
  { value: 'oranye', label: 'Oranye' },
  { value: 'hijau', label: 'Hijau' },
  { value: 'multiwarna', label: 'Multiwarna' },
  { value: 'lainnya', label: 'Lainnya' },
]

export const FLOWER_PATTERN_OPTIONS = [
  { value: 'polos', label: 'Polos' },
  { value: 'bintik', label: 'Bintik / Totol' },
  { value: 'garis', label: 'Bergaris' },
  { value: 'gradasi', label: 'Gradasi' },
]

export const GROWTH_STAGE_OPTIONS = [
  { value: 'seedling', label: 'Seedling (Bibit)' },
  { value: 'remaja', label: 'Remaja' },
  { value: 'dewasa', label: 'Dewasa' },
  { value: 'siap_berbunga', label: 'Siap Berbunga (Spike)' },
]

export const BLOOM_STATUS_OPTIONS = [
  { value: 'berbunga', label: 'Sedang Berbunga' },
  { value: 'kuncup', label: 'Kuncup (Spike)' },
  { value: 'belum_berbunga', label: 'Belum Berbunga' },
]

export const CARE_DIFFICULTY_OPTIONS = [
  { value: 'pemula', label: 'Pemula (Mudah)' },
  { value: 'menengah', label: 'Menengah' },
  { value: 'ahli', label: 'Ahli / Kolektor' },
]

export const LIGHT_REQUIREMENT_OPTIONS = [
  { value: 'rendah', label: 'Rendah (Teduh)' },
  { value: 'sedang', label: 'Sedang (Paranet)' },
  { value: 'tinggi', label: 'Tinggi (Terang)' },
]

export const HONEY_COLOR_OPTIONS = [
  { value: 'kuning_bening', label: 'Kuning Bening' },
  { value: 'kuning_keemasan', label: 'Kuning Keemasan' },
  { value: 'cokelat', label: 'Cokelat' },
  { value: 'cokelat_tua', label: 'Cokelat Tua' },
]

export const HONEY_TASTE_OPTIONS = [
  { value: 'asam_segar', label: 'Asam Segar' },
  { value: 'manis_asam', label: 'Manis Asam' },
  { value: 'manis', label: 'Manis' },
]

export const HONEY_PACKAGE_TYPE_OPTIONS = [
  { value: 'botol_kaca', label: 'Botol Kaca' },
  { value: 'botol_plastik', label: 'Botol Plastik' },
  { value: 'sachet', label: 'Sachet' },
]

export const EMPTY_ORCHID_ATTRIBUTE = {
  localName: '',
  scientificName: '',
  orchidType: 'spesies',
  flowerColor: 'putih',
  flowerPattern: 'polos',
  growthStage: 'dewasa',
  bloomStatus: 'berbunga',
  potSize: 'Pot 12 cm',
  careDifficulty: 'pemula',
  lightRequirement: 'sedang',
  careNotes: '',
}

export const EMPTY_HONEY_ATTRIBUTE = {
  beeSpecies: 'Heterotrigona itama',
  nectarSource: 'Multiflora',
  color: 'cokelat',
  taste: 'asam_segar',
  packageVolumeMl: 250,
  packageType: 'botol_kaca',
  originLocation: 'Kebun Belik Ayu, Gunungkidul',
  harvestDate: '',
  expiryDate: '',
  pirtNumber: '',
  halalStatus: false,
  usageNote: '',
}

export const resolveProductCategoryType = (category) => {
  if (!category) return null
  if (category.type === 'anggrek' || category.type === 'madu_lanceng') {
    return category.type
  }
  const slug = String(category.slug || category.name || '').toLowerCase()
  if (slug.includes('anggrek')) return 'anggrek'
  if (slug.includes('madu')) return 'madu_lanceng'
  return null
}

const toMap = (list) => Object.fromEntries(list.map((opt) => [opt.value, opt.label]))

export const ATTRIBUTE_LABELS = {
  orchidType: toMap(ORCHID_TYPE_OPTIONS),
  flowerColor: toMap(FLOWER_COLOR_OPTIONS),
  flowerPattern: toMap(FLOWER_PATTERN_OPTIONS),
  growthStage: toMap(GROWTH_STAGE_OPTIONS),
  bloomStatus: toMap(BLOOM_STATUS_OPTIONS),
  careDifficulty: toMap(CARE_DIFFICULTY_OPTIONS),
  lightRequirement: toMap(LIGHT_REQUIREMENT_OPTIONS),
  honeyColor: toMap(HONEY_COLOR_OPTIONS),
  honeyTaste: toMap(HONEY_TASTE_OPTIONS),
  packageType: toMap(HONEY_PACKAGE_TYPE_OPTIONS),
}

export const toDateInputValue = (value) => {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toISOString().slice(0, 10)
}
