const trimOrNull = (value) => {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed || null
}

const normalizeProductImages = (images) => {
  if (!Array.isArray(images)) return undefined
  const unique = []
  for (const item of images) {
    if (typeof item !== 'string') continue
    const trimmed = item.trim()
    if (!trimmed || unique.includes(trimmed)) continue
    unique.push(trimmed)
    if (unique.length >= 4) break
  }
  return unique
}

const buildOrchidAttributePayload = (raw) => ({
  localName: typeof raw.localName === 'string' ? raw.localName.trim() : '',
  scientificName: trimOrNull(raw.scientificName),
  orchidType: raw.orchidType,
  flowerColor: raw.flowerColor,
  flowerPattern: raw.flowerPattern,
  growthStage: raw.growthStage,
  bloomStatus: raw.bloomStatus,
  potSize: typeof raw.potSize === 'string' ? raw.potSize.trim() : '',
  careDifficulty: raw.careDifficulty,
  lightRequirement: raw.lightRequirement,
  careNotes: trimOrNull(raw.careNotes),
})

const buildHoneyAttributePayload = (raw) => ({
  beeSpecies: typeof raw.beeSpecies === 'string' ? raw.beeSpecies.trim() : '',
  nectarSource: typeof raw.nectarSource === 'string' ? raw.nectarSource.trim() : '',
  color: raw.color,
  taste: raw.taste,
  packageVolumeMl: Math.trunc(Number(raw.packageVolumeMl) || 0),
  packageType: raw.packageType,
  originLocation: typeof raw.originLocation === 'string' ? raw.originLocation.trim() : '',
  harvestDate: trimOrNull(raw.harvestDate),
  expiryDate: typeof raw.expiryDate === 'string' ? raw.expiryDate.trim() : raw.expiryDate,
  pirtNumber: trimOrNull(raw.pirtNumber),
  halalStatus: Boolean(raw.halalStatus),
  usageNote: trimOrNull(raw.usageNote),
})

export const buildProductApiPayload = (payload, { isUpdate = false } = {}) => {
  const images = normalizeProductImages(payload.images)
  const slug = trimOrNull(payload.slug)
  const status = isUpdate ? payload.status : payload.status || 'ACTIVE'

  const body = {
    name: typeof payload.name === 'string' ? payload.name.trim() : '',
    categoryId: payload.categoryId || null,
    price: Math.max(0, Math.trunc(Number(payload.price) || 0)),
    unit: (payload.unit || 'paket').trim(),
    stock: Math.max(0, Math.trunc(Number(payload.stock) || 0)),
    featured: Boolean(payload.featured),
    image: trimOrNull(payload.image) || (Array.isArray(images) && images[0]) || null,
    shortDescription: trimOrNull(payload.shortDescription),
    description: trimOrNull(payload.description),
  }

  if (slug) {
    body.slug = slug
  }

  if (status !== undefined) {
    body.status = status
  }

  if (images !== undefined) {
    body.images = images
  }

  if (payload.storageLocation !== undefined) {
    body.storageLocation = trimOrNull(payload.storageLocation)
  }

  if (payload.suitableFor !== undefined) {
    body.suitableFor = trimOrNull(payload.suitableFor)
  }

  if (payload.orchidAttribute && typeof payload.orchidAttribute === 'object') {
    body.orchidAttribute = buildOrchidAttributePayload(payload.orchidAttribute)
  }

  if (payload.honeyAttribute && typeof payload.honeyAttribute === 'object') {
    body.honeyAttribute = buildHoneyAttributePayload(payload.honeyAttribute)
  }

  return body
}
