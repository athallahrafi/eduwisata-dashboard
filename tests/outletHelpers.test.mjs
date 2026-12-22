import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  OUTLET_BRAND_PRESETS,
  buildOutletPayload,
  isValidLogoUrl,
  isValidOutletUrl,
  normalizeOutletUrl,
} from '../src/utils/outletHelpers.js'

describe('outletHelpers', () => {
  it('includes major Indonesian e-commerce presets plus whatsapp, offline_store, and custom', () => {
    const ids = OUTLET_BRAND_PRESETS.map((p) => p.id)
    for (const required of [
      'shopee',
      'tokopedia',
      'tiktok_shop',
      'blibli',
      'lazada',
      'bukalapak',
      'whatsapp',
      'offline_store',
      'custom',
    ]) {
      assert.ok(ids.includes(required), `Missing preset: ${required}`)
    }
  })

  it('normalizes raw WhatsApp numbers to wa.me links', () => {
    assert.equal(normalizeOutletUrl('whatsapp', '0812-3456-7890'), 'https://wa.me/6281234567890')
    assert.equal(normalizeOutletUrl('whatsapp', '6281200000001'), 'https://wa.me/6281200000001')
    assert.equal(
      normalizeOutletUrl('shopee', 'https://shopee.co.id/toko'),
      'https://shopee.co.id/toko',
    )
  })

  it('validates outlet URLs per brand and blocks javascript: URLs', () => {
    assert.equal(isValidOutletUrl('shopee', 'https://shopee.co.id/eduwisata'), true)
    assert.equal(isValidOutletUrl('shopee', '/alamat'), false)
    assert.equal(isValidOutletUrl('offline_store', '/alamat'), true)
    assert.equal(isValidOutletUrl('offline_store', '//evil.com'), false)
    assert.equal(isValidOutletUrl('custom', 'javascript:alert(1)'), false)
    assert.equal(isValidOutletUrl('whatsapp', '081200000001'), true)
    assert.equal(isValidOutletUrl('whatsapp', '123'), false)
  })

  it('validates logo URLs safely', () => {
    assert.equal(isValidLogoUrl(''), true)
    assert.equal(isValidLogoUrl('/media/outlets/logo.webp'), true)
    assert.equal(isValidLogoUrl('https://cdn.example.com/logo.png'), true)
    assert.equal(isValidLogoUrl('javascript:alert(1)'), false)
    assert.equal(isValidLogoUrl('//evil.com/x.png'), false)
  })

  it('builds sanitized outlet payload with fallback label name', () => {
    const payload = buildOutletPayload({
      brand: 'tokopedia',
      name: '   ',
      url: '  https://www.tokopedia.com/belikayu  ',
      logoUrl: '  ',
      isActive: true,
    })
    assert.deepEqual(payload, {
      brand: 'tokopedia',
      name: 'Tokopedia',
      url: 'https://www.tokopedia.com/belikayu',
      logoUrl: '',
      isActive: true,
    })
  })
})
