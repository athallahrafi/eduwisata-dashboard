import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { formatDate, formatRupiah, slugify, stripHtml } from '../src/utils/cmsHelpers.js'
import { diagnoseFetchError, resolveApiAssetUrl } from '../src/services/apiClient.js'
import {
  extractMaintenanceInfo,
  isMaintenanceErrorPayload,
  parseEnvBoolean,
} from '../src/utils/maintenance.js'

describe('eduwisata-dashboard CMS Helpers', () => {
  it('slugify converts Indonesian titles into clean URL slugs', () => {
    assert.equal(
      slugify('Paket Edukasi Tanam Padi & Outbound!'),
      'paket-edukasi-tanam-padi-outbound',
    )
    assert.equal(slugify('  Jamu   Kunyit Asam  '), 'jamu-kunyit-asam')
  })

  it('formatRupiah formats IDR currency cleanly', () => {
    const formatted = formatRupiah(45000)
    assert.match(formatted, /Rp\s?45\.000/)
  })

  it('stripHtml extracts plain text from rich editor HTML', () => {
    assert.equal(
      stripHtml('<h2>Judul</h2><p>Halo <strong>Belik Ayu</strong></p>'),
      'Judul Halo Belik Ayu',
    )
  })

  it('formatDate handles invalid and valid dates', () => {
    assert.equal(formatDate(''), '-')
    assert.notEqual(formatDate('2026-02-02T10:00:00.000Z'), '-')
  })
})

describe('apiClient diagnoseFetchError', () => {
  it('returns ABORTED when fetchError is AbortError', async () => {
    const abortErr = new Error('The operation was aborted')
    abortErr.name = 'AbortError'
    const result = await diagnoseFetchError(
      abortErr,
      'https://eduwisata-belik-ayu-api.onrender.com/api/v1',
    )
    assert.equal(result.code, 0)
    assert.equal(result.status, 'ABORTED')
  })

  it('returns NETWORK_OFFLINE without probing when navigator.onLine is false', async () => {
    let probed = false
    const result = await diagnoseFetchError(
      new TypeError('Failed to fetch'),
      'https://eduwisata-belik-ayu-api.onrender.com/api/v1',
      {
        navigator: { onLine: false },
        location: { origin: 'https://eduwisata-dashboard.vercel.app' },
        fetch: async () => {
          probed = true
          return {}
        },
      },
    )
    assert.equal(result.status, 'NETWORK_OFFLINE')
    assert.equal(probed, false)
  })

  it('returns CORS_ERROR when cross-origin no-cors probe to /health resolves', async () => {
    let probedUrl = ''
    let probedOptions = null
    const result = await diagnoseFetchError(
      new TypeError('Failed to fetch'),
      'https://eduwisata-belik-ayu-api.onrender.com/api/v1',
      {
        navigator: { onLine: true },
        location: { origin: 'https://eduwisata-dashboard.vercel.app' },
        fetch: async (url, options) => {
          probedUrl = url
          probedOptions = options
          return { type: 'opaque' }
        },
      },
    )
    assert.equal(probedUrl, 'https://eduwisata-belik-ayu-api.onrender.com/health')
    assert.equal(probedOptions?.mode, 'no-cors')
    assert.equal(result.status, 'CORS_ERROR')
    assert.match(result.message, /CORS/)
    assert.match(result.message, /https:\/\/eduwisata-belik-ayu-api\.onrender\.com/)
    assert.match(result.message, /https:\/\/eduwisata-dashboard\.vercel\.app/)
  })

  it('returns NETWORK_ERROR when cross-origin no-cors probe rejects', async () => {
    const result = await diagnoseFetchError(
      new TypeError('Failed to fetch'),
      'https://eduwisata-belik-ayu-api.onrender.com/api/v1',
      {
        navigator: { onLine: true },
        location: { origin: 'https://eduwisata-dashboard.vercel.app' },
        fetch: async () => {
          throw new TypeError('Network unreachable')
        },
      },
    )
    assert.equal(result.status, 'NETWORK_ERROR')
    assert.match(result.message, /jaringan/i)
  })

  it('returns NETWORK_ERROR without probing for same-origin requests', async () => {
    let probed = false
    const result = await diagnoseFetchError(
      new TypeError('Failed to fetch'),
      'https://eduwisata-dashboard.vercel.app/api/v1',
      {
        navigator: { onLine: true },
        location: { origin: 'https://eduwisata-dashboard.vercel.app' },
        fetch: async () => {
          probed = true
          return {}
        },
      },
    )
    assert.equal(result.status, 'NETWORK_ERROR')
    assert.equal(probed, false)
  })
})

describe('maintenance utility helpers', () => {
  it('parseEnvBoolean handles truthy and falsy env strings case-insensitively', () => {
    for (const val of [true, 'true', 'TRUE', '1', 'yes', ' on ']) {
      assert.equal(parseEnvBoolean(val), true)
    }
    for (const val of [false, '', '   ', 'false', '0', 'no', 'off', undefined, null]) {
      assert.equal(parseEnvBoolean(val), false)
    }
  })

  it('isMaintenanceErrorPayload detects HTTP 503 maintenance responses accurately', () => {
    assert.equal(isMaintenanceErrorPayload(503, null), true)
    assert.equal(isMaintenanceErrorPayload(503, { error: { status: 'UNAVAILABLE' } }), true)
    assert.equal(
      isMaintenanceErrorPayload(503, { error: { errors: [{ reason: 'maintenance' }] } }),
      true,
    )
    assert.equal(isMaintenanceErrorPayload(500, { error: { status: 'INTERNAL' } }), false)
    assert.equal(isMaintenanceErrorPayload(503, { error: { status: 'OTHER' } }), false)
  })

  it('extractMaintenanceInfo extracts message and estimate from backend error JSON', () => {
    const info = extractMaintenanceInfo({
      error: {
        message: 'Sedang upgrade database.',
        errors: [{ domain: 'system', reason: 'maintenance', estimate: '20 menit' }],
      },
    })
    assert.deepEqual(info, {
      message: 'Sedang upgrade database.',
      estimate: '20 menit',
    })
    assert.deepEqual(extractMaintenanceInfo(null), { message: '', estimate: '' })
  })

  it('resolveApiAssetUrl prefixes relative /api/ media paths against API origin', () => {
    assert.equal(
      resolveApiAssetUrl(
        '/api/instagram/media/post-1.jpg',
        'https://eduwisata-belik-ayu-api.onrender.com',
      ),
      'https://eduwisata-belik-ayu-api.onrender.com/api/instagram/media/post-1.jpg',
    )
    assert.equal(
      resolveApiAssetUrl(
        'https://example.supabase.co/storage/v1/object/public/media-public/instagram/cache/post-1.jpg',
        'https://eduwisata-belik-ayu-api.onrender.com',
      ),
      'https://example.supabase.co/storage/v1/object/public/media-public/instagram/cache/post-1.jpg',
    )
    assert.equal(
      resolveApiAssetUrl('data:image/svg+xml;utf8,<svg/>', 'https://api.example.com'),
      'data:image/svg+xml;utf8,<svg/>',
    )
  })
})
