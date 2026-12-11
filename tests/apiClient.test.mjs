import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { formatDate, formatRupiah, slugify, stripHtml } from '../src/utils/cmsHelpers.js'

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
