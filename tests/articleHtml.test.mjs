import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildArticleFigureHtml,
  clampImageWidth,
  normalizeImageAlign,
  resolveWidthForAlign,
  sanitizeStyleAttribute,
} from '../src/utils/articleHtml.js'

describe('articleHtml helper utilities (resize & reposition)', () => {
  it('normalizes valid aligns and falls back to center for invalid values', () => {
    for (const align of ['left', 'float-left', 'center', 'float-right', 'right', 'full']) {
      assert.equal(normalizeImageAlign(align), align)
    }
    assert.equal(normalizeImageAlign('invalid'), 'center')
    assert.equal(normalizeImageAlign(''), 'center')
  })

  it('clamps widths between 20 and 100, caps floats at 65, and forces full to 100', () => {
    assert.equal(clampImageWidth(5, 'center'), 20)
    assert.equal(clampImageWidth(150, 'center'), 100)
    assert.equal(clampImageWidth(85, 'float-left'), 65)
    assert.equal(clampImageWidth(90, 'float-right'), 65)
    assert.equal(clampImageWidth(45, 'full'), 100)
    assert.equal(clampImageWidth('abc', 'center'), 75)
  })

  it('auto-adjusts width to 50% when switching a wide image to float-*', () => {
    assert.equal(resolveWidthForAlign(100, 'float-left'), 50)
    assert.equal(resolveWidthForAlign(75, 'float-right'), 50)
    assert.equal(resolveWidthForAlign(40, 'float-left'), 40)
    assert.equal(resolveWidthForAlign(40, 'full'), 100)
  })

  it('builds canonical escaped figure HTML with optional figcaption', () => {
    const html = buildArticleFigureHtml({
      src: 'https://media.eduwisata.id/articles/2026/12/a.webp',
      alt: 'Foto "Anggrek" <Desa>',
      caption: 'Keterangan <b>aman</b>',
      align: 'float-left',
      width: 90,
    })
    assert.ok(html.includes('class="edu-article-figure edu-img-align-float-left"'))
    assert.ok(html.includes('data-align="float-left"'))
    assert.ok(html.includes('data-width="65"'))
    assert.ok(html.includes('style="width: 65%;"'))
    assert.ok(html.includes('alt="Foto &quot;Anggrek&quot; &lt;Desa&gt;"'))
    assert.ok(
      html.includes(
        '<figcaption class="edu-article-figcaption">Keterangan &lt;b&gt;aman&lt;/b&gt;</figcaption>',
      ),
    )
  })

  it('whitelists safe inline styles and strips malicious CSS declarations', () => {
    assert.equal(
      sanitizeStyleAttribute(
        'figure',
        'position: fixed; width: 60%; background: url(javascript:1)',
      ),
      'width: 60%',
    )
    assert.equal(
      sanitizeStyleAttribute('img', 'max-width: 100%; height: auto; border-radius: 6px; top: 0'),
      'max-width: 100%; height: auto; border-radius: 6px',
    )
    assert.equal(sanitizeStyleAttribute('div', 'color: red'), '')
  })
})
