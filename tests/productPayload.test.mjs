import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { buildProductApiPayload } from '../src/utils/productPayload.js'

describe('buildProductApiPayload', () => {
  it('preserves orchidAttribute with exact 11 keys, images (deduped, max 4), storageLocation, and suitableFor', () => {
    const result = buildProductApiPayload({
      name: '  Anggrek Bulan Putih  ',
      slug: '  anggrek-bulan-putih  ',
      categoryId: 'cat_anggrek',
      price: '125000.9',
      unit: ' pot ',
      stock: '10',
      featured: 1,
      image: '  ',
      images: [
        ' https://example.com/1.webp ',
        'https://example.com/1.webp',
        '',
        'https://example.com/2.webp',
        'https://example.com/3.webp',
        'https://example.com/4.webp',
        'https://example.com/5.webp',
      ],
      storageLocation: '  Teras Teduh  ',
      suitableFor: '  Koleksi  ',
      shortDescription: '  Anggrek cantik  ',
      description: '  Deskripsi lengkap  ',
      orchidAttribute: {
        id: 'oa_should_strip',
        productId: 'prod_should_strip',
        createdAt: '2026-01-01',
        localName: '  Anggrek Bulan  ',
        scientificName: '   ',
        orchidType: 'spesies',
        flowerColor: 'putih',
        flowerPattern: 'polos',
        growthStage: 'dewasa',
        bloomStatus: 'berbunga',
        potSize: '  Pot 12 cm  ',
        careDifficulty: 'pemula',
        lightRequirement: 'sedang',
        careNotes: '  Siram secukupnya  ',
      },
    })

    assert.equal(result.name, 'Anggrek Bulan Putih')
    assert.equal(result.slug, 'anggrek-bulan-putih')
    assert.equal(result.categoryId, 'cat_anggrek')
    assert.equal(result.price, 125000)
    assert.equal(result.unit, 'pot')
    assert.equal(result.stock, 10)
    assert.equal(result.status, 'ACTIVE')
    assert.equal(result.featured, true)
    assert.deepEqual(result.images, [
      'https://example.com/1.webp',
      'https://example.com/2.webp',
      'https://example.com/3.webp',
      'https://example.com/4.webp',
    ])
    assert.equal(result.image, 'https://example.com/1.webp')
    assert.equal(result.storageLocation, 'Teras Teduh')
    assert.equal(result.suitableFor, 'Koleksi')
    assert.equal(result.shortDescription, 'Anggrek cantik')
    assert.equal(result.description, 'Deskripsi lengkap')
    assert.deepEqual(Object.keys(result.orchidAttribute).sort(), [
      'bloomStatus',
      'careDifficulty',
      'careNotes',
      'flowerColor',
      'flowerPattern',
      'growthStage',
      'lightRequirement',
      'localName',
      'orchidType',
      'potSize',
      'scientificName',
    ])
    assert.deepEqual(result.orchidAttribute, {
      localName: 'Anggrek Bulan',
      scientificName: null,
      orchidType: 'spesies',
      flowerColor: 'putih',
      flowerPattern: 'polos',
      growthStage: 'dewasa',
      bloomStatus: 'berbunga',
      potSize: 'Pot 12 cm',
      careDifficulty: 'pemula',
      lightRequirement: 'sedang',
      careNotes: 'Siram secukupnya',
    })
    assert.equal('honeyAttribute' in result, false)
  })

  it('preserves honeyAttribute with exact 12 keys, coerced volume, boolean halalStatus, and nullable optional fields', () => {
    const result = buildProductApiPayload({
      name: 'Madu Lanceng',
      categoryId: 'cat_madu',
      price: 85000,
      unit: 'botol',
      stock: 5,
      honeyAttribute: {
        id: 'ha_should_strip',
        productId: 'prod_should_strip',
        beeSpecies: '  Heterotrigona itama  ',
        nectarSource: '  Multiflora  ',
        color: 'cokelat',
        taste: 'asam_segar',
        packageVolumeMl: '250.8',
        packageType: 'botol_kaca',
        originLocation: '  Gunungkidul  ',
        harvestDate: '   ',
        expiryDate: ' 2028-10-01 ',
        pirtNumber: '',
        halalStatus: 1,
        usageNote: '  Simpan di suhu ruang  ',
      },
    })

    assert.deepEqual(Object.keys(result.honeyAttribute).sort(), [
      'beeSpecies',
      'color',
      'expiryDate',
      'halalStatus',
      'harvestDate',
      'nectarSource',
      'originLocation',
      'packageType',
      'packageVolumeMl',
      'pirtNumber',
      'taste',
      'usageNote',
    ])
    assert.deepEqual(result.honeyAttribute, {
      beeSpecies: 'Heterotrigona itama',
      nectarSource: 'Multiflora',
      color: 'cokelat',
      taste: 'asam_segar',
      packageVolumeMl: 250,
      packageType: 'botol_kaca',
      originLocation: 'Gunungkidul',
      harvestDate: null,
      expiryDate: '2028-10-01',
      pirtNumber: null,
      halalStatus: true,
      usageNote: 'Simpan di suhu ruang',
    })
    assert.equal('orchidAttribute' in result, false)
  })

  it('omits orchidAttribute and honeyAttribute for general products without specific attributes', () => {
    const result = buildProductApiPayload({
      name: 'Paket Eduwisata',
      slug: '   ',
      categoryId: '',
      price: -100,
      stock: -5,
      orchidAttribute: null,
      honeyAttribute: null,
    })

    assert.equal(result.name, 'Paket Eduwisata')
    assert.equal('slug' in result, false)
    assert.equal(result.categoryId, null)
    assert.equal(result.price, 0)
    assert.equal(result.stock, 0)
    assert.equal(result.unit, 'paket')
    assert.equal('orchidAttribute' in result, false)
    assert.equal('honeyAttribute' in result, false)
    assert.equal('storageLocation' in result, false)
    assert.equal('suitableFor' in result, false)
  })

  it('preserves empty images array on update when clearing images and omits images when undefined', () => {
    const cleared = buildProductApiPayload(
      {
        name: 'Produk Tanpa Foto',
        images: [],
        image: null,
      },
      { isUpdate: true },
    )
    assert.deepEqual(cleared.images, [])
    assert.equal(cleared.image, null)
    assert.equal('status' in cleared, false)

    const omitted = buildProductApiPayload(
      {
        name: 'Produk Tanpa Key Images',
        status: 'DRAFT',
      },
      { isUpdate: true },
    )
    assert.equal('images' in omitted, false)
    assert.equal(omitted.status, 'DRAFT')
  })
})
