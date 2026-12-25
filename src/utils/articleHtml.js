import DOMPurify from 'dompurify'

export const IMAGE_WIDTH_MIN = 20
export const IMAGE_WIDTH_MAX = 100
export const FLOAT_MAX_WIDTH = 65
export const FLOAT_DEFAULT_WIDTH = 50
export const DEFAULT_IMAGE_WIDTH = 75
export const IMAGE_SIZE_PRESETS = [25, 50, 75, 100]
export const ARTICLE_IMAGE_ALIGNS = ['left', 'float-left', 'center', 'float-right', 'right', 'full']

const VALID_ALIGNS = new Set(ARTICLE_IMAGE_ALIGNS)
const ALLOWED_FIGURE_CLASSES = new Set([
  'edu-article-figure',
  ...ARTICLE_IMAGE_ALIGNS.map((align) => `edu-img-align-${align}`),
])
const ALLOWED_FIGCAPTION_CLASSES = new Set(['edu-article-figcaption'])

const IMG_STYLE_RULES = {
  'max-width': /^100%$/,
  width: /^(?:100|[2-9]\d)%$/,
  height: /^auto$/,
  'border-radius': /^\d+(?:\.\d+)?(?:px|rem)$/,
  margin: /^(?:0|\d+(?:\.\d+)?(?:px|rem)|auto)(?:\s+(?:0|\d+(?:\.\d+)?(?:px|rem)|auto)){0,3}$/,
}

const FIGURE_STYLE_RULES = {
  width: /^(?:100|[2-9]\d)%$/,
}

export const isFloatAlign = (align) => align === 'float-left' || align === 'float-right'

export const normalizeImageAlign = (rawAlign = '') => {
  const clean = String(rawAlign || '')
    .trim()
    .toLowerCase()
  return VALID_ALIGNS.has(clean) ? clean : 'center'
}

export const clampImageWidth = (rawWidth, align = 'center') => {
  const safeAlign = normalizeImageAlign(align)
  if (safeAlign === 'full') return 100
  const parsed = Number.parseInt(String(rawWidth ?? ''), 10)
  const base = Number.isFinite(parsed) ? parsed : DEFAULT_IMAGE_WIDTH
  const max = isFloatAlign(safeAlign) ? FLOAT_MAX_WIDTH : IMAGE_WIDTH_MAX
  return Math.min(Math.max(base, IMAGE_WIDTH_MIN), max)
}

export const resolveWidthForAlign = (currentWidth, nextAlign) => {
  const safeAlign = normalizeImageAlign(nextAlign)
  if (safeAlign === 'full') return 100
  const parsed = Number.parseInt(String(currentWidth ?? ''), 10)
  const base = Number.isFinite(parsed) ? parsed : DEFAULT_IMAGE_WIDTH
  if (isFloatAlign(safeAlign) && base > FLOAT_MAX_WIDTH) {
    return FLOAT_DEFAULT_WIDTH
  }
  return clampImageWidth(base, safeAlign)
}

export const buildFigureClassName = (align = 'center') =>
  `edu-article-figure edu-img-align-${normalizeImageAlign(align)}`

export const escapeHtmlAttr = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

export const escapeHtmlText = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const sanitizeStyleAttribute = (tagName = '', rawStyle = '') => {
  const tag = String(tagName || '').toLowerCase()
  const rules = tag === 'figure' ? FIGURE_STYLE_RULES : tag === 'img' ? IMG_STYLE_RULES : null
  if (!rules || !rawStyle) return ''

  const kept = []
  for (const decl of String(rawStyle).split(';')) {
    const colonIdx = decl.indexOf(':')
    if (colonIdx === -1) continue
    const prop = decl.slice(0, colonIdx).trim().toLowerCase()
    const val = decl.slice(colonIdx + 1).trim()
    const pattern = rules[prop]
    if (pattern && pattern.test(val)) {
      kept.push(`${prop}: ${val}`)
    }
  }
  return kept.join('; ')
}

export const buildArticleFigureHtml = ({
  src,
  alt = 'Gambar',
  caption = '',
  align = 'center',
  width = DEFAULT_IMAGE_WIDTH,
} = {}) => {
  const safeAlign = normalizeImageAlign(align)
  const safeWidth = clampImageWidth(width, safeAlign)
  const safeSrc = escapeHtmlAttr(src || '')
  const safeAlt = escapeHtmlAttr(alt || 'Gambar')
  const trimmedCaption = String(caption || '').trim()
  const captionHtml = trimmedCaption
    ? `<figcaption class="edu-article-figcaption">${escapeHtmlText(trimmedCaption)}</figcaption>`
    : ''

  return `<figure class="${buildFigureClassName(safeAlign)}" data-align="${safeAlign}" data-width="${safeWidth}" style="width: ${safeWidth}%;"><img src="${safeSrc}" alt="${safeAlt}" loading="lazy" />${captionHtml}</figure>`
}

const normalizeSanitizedArticleDom = (html) => {
  if (typeof DOMParser === 'undefined' || !html) return html
  const doc = new DOMParser().parseFromString(html, 'text/html')

  doc.querySelectorAll('figure').forEach((fig) => {
    const alignFromClass = (fig.getAttribute('class') || '')
      .split(/\s+/)
      .find((cls) => cls.startsWith('edu-img-align-'))
      ?.replace('edu-img-align-', '')
    const align = normalizeImageAlign(fig.getAttribute('data-align') || alignFromClass)
    const widthMatch = String(fig.getAttribute('style') || '').match(
      /(?:^|;)\s*width\s*:\s*(\d{1,3})%/i,
    )
    const width = clampImageWidth(
      fig.getAttribute('data-width') || widthMatch?.[1] || (align === 'full' ? 100 : 75),
      align,
    )
    fig.setAttribute('class', buildFigureClassName(align))
    fig.setAttribute('data-align', align)
    fig.setAttribute('data-width', String(width))
    fig.setAttribute('style', `width: ${width}%;`)
  })

  doc.querySelectorAll('figcaption').forEach((cap) => {
    cap.setAttribute('class', 'edu-article-figcaption')
    cap.removeAttribute('style')
  })

  doc.querySelectorAll('img').forEach((img) => {
    const safeStyle = sanitizeStyleAttribute('img', img.getAttribute('style') || '')
    if (safeStyle) {
      img.setAttribute('style', safeStyle)
    } else {
      img.removeAttribute('style')
    }
    const loading = img.getAttribute('loading')
    if (loading && loading !== 'lazy' && loading !== 'eager') {
      img.removeAttribute('loading')
    }
    const rawClass = img.getAttribute('class') || ''
    if (rawClass) {
      const kept = rawClass.split(/\s+/).filter((cls) => cls === 'edu-article-img')
      if (kept.length > 0) img.setAttribute('class', kept.join(' '))
      else img.removeAttribute('class')
    }
  })

  // Pastikan class berbahaya pada figure tidak lolos
  doc.querySelectorAll('[class]').forEach((el) => {
    const tag = el.tagName.toLowerCase()
    if (tag === 'figure') {
      const kept = el
        .getAttribute('class')
        .split(/\s+/)
        .filter((cls) => ALLOWED_FIGURE_CLASSES.has(cls))
      el.setAttribute('class', kept.join(' '))
    } else if (tag === 'figcaption') {
      const kept = el
        .getAttribute('class')
        .split(/\s+/)
        .filter((cls) => ALLOWED_FIGCAPTION_CLASSES.has(cls))
      el.setAttribute('class', kept.join(' '))
    }
  })

  return doc.body.innerHTML
}

export const sanitizeArticleContent = (raw = '') => {
  const input = String(raw || '')
  if (typeof window === 'undefined' || typeof DOMPurify?.sanitize !== 'function') {
    return input
  }
  const cleaned = DOMPurify.sanitize(input, {
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form', 'style'],
    ADD_TAGS: ['figure', 'figcaption'],
    ADD_ATTR: ['data-align', 'data-width', 'loading'],
    ALLOW_DATA_ATTR: false,
  })
  return normalizeSanitizedArticleDom(cleaned)
}

export const getTopLevelBlock = (editorEl, node) => {
  if (!editorEl || !node) return null
  let current = node.nodeType === 1 ? node : node.parentElement
  while (current && current !== editorEl) {
    if (current.parentElement === editorEl) return current
    current = current.parentElement
  }
  return null
}

export const getDirectBlocks = (editorEl) => {
  if (!editorEl) return []
  return Array.from(editorEl.children)
}

export const readImageMetaFromElement = (el) => {
  if (!el) {
    return { align: 'center', width: DEFAULT_IMAGE_WIDTH, alt: '', caption: '' }
  }
  const figure = el.tagName === 'FIGURE' ? el : el.closest('figure.edu-article-figure')
  const img = el.tagName === 'IMG' ? el : figure?.querySelector('img')
  const captionEl = figure?.querySelector('figcaption')

  const alignFromClass = figure
    ? (figure.getAttribute('class') || '')
        .split(/\s+/)
        .find((cls) => cls.startsWith('edu-img-align-'))
        ?.replace('edu-img-align-', '')
    : ''
  const align = normalizeImageAlign(
    figure?.getAttribute('data-align') || alignFromClass || 'center',
  )
  const styleWidthMatch = String(figure?.getAttribute('style') || '').match(
    /(?:^|;)\s*width\s*:\s*(\d{1,3})%/i,
  )
  const rawWidth =
    figure?.getAttribute('data-width') ||
    styleWidthMatch?.[1] ||
    (align === 'full' ? 100 : DEFAULT_IMAGE_WIDTH)

  return {
    align,
    width: clampImageWidth(rawWidth, align),
    alt: img?.getAttribute('alt') || '',
    caption: captionEl?.textContent || '',
  }
}

export const applyImageMetaToFigure = (figureEl, meta = {}) => {
  if (!figureEl) return
  const current = readImageMetaFromElement(figureEl)
  const nextAlign = normalizeImageAlign(meta.align ?? current.align)
  const nextWidth = clampImageWidth(meta.width ?? current.width, nextAlign)
  const nextAlt = meta.alt !== undefined ? String(meta.alt) : current.alt
  const nextCaption = meta.caption !== undefined ? String(meta.caption).trim() : current.caption

  figureEl.setAttribute('class', buildFigureClassName(nextAlign))
  figureEl.setAttribute('data-align', nextAlign)
  figureEl.setAttribute('data-width', String(nextWidth))
  figureEl.setAttribute('style', `width: ${nextWidth}%;`)
  figureEl.setAttribute('contenteditable', 'false')

  const img = figureEl.querySelector('img')
  if (img) {
    img.setAttribute('alt', nextAlt)
    img.setAttribute('loading', 'lazy')
    img.removeAttribute('style')
  }

  let capEl = figureEl.querySelector('figcaption')
  if (nextCaption) {
    if (!capEl) {
      capEl = figureEl.ownerDocument.createElement('figcaption')
      capEl.setAttribute('class', 'edu-article-figcaption')
      figureEl.appendChild(capEl)
    } else {
      capEl.setAttribute('class', 'edu-article-figcaption')
    }
    capEl.textContent = nextCaption
  } else if (capEl) {
    capEl.remove()
  }
}

export const ensureTrailingParagraph = (editorEl) => {
  if (!editorEl) return null
  const last = editorEl.lastElementChild
  if (!last || last.tagName === 'FIGURE') {
    const p = editorEl.ownerDocument.createElement('p')
    p.appendChild(editorEl.ownerDocument.createElement('br'))
    editorEl.appendChild(p)
    return p
  }
  return last
}

export const upgradeLegacyImgToFigure = (imgEl, editorEl) => {
  if (!imgEl || !editorEl) return null
  const existingFig = imgEl.closest('figure.edu-article-figure')
  if (existingFig && editorEl.contains(existingFig)) {
    applyImageMetaToFigure(existingFig, {})
    return existingFig
  }

  const doc = editorEl.ownerDocument
  const figure = doc.createElement('figure')
  const imgClone = imgEl.cloneNode(true)
  imgClone.removeAttribute('style')
  imgClone.setAttribute('loading', 'lazy')
  figure.appendChild(imgClone)
  applyImageMetaToFigure(figure, {
    align: 'center',
    width: DEFAULT_IMAGE_WIDTH,
    alt: imgEl.getAttribute('alt') || 'Gambar',
    caption: '',
  })

  const topBlock = getTopLevelBlock(editorEl, imgEl)
  if (!topBlock) {
    editorEl.appendChild(figure)
  } else if (topBlock === imgEl) {
    editorEl.replaceChild(figure, imgEl)
  } else {
    imgEl.remove()
    topBlock.insertAdjacentElement('afterend', figure)
    if (
      topBlock.tagName === 'P' &&
      !topBlock.textContent.trim() &&
      !topBlock.querySelector('img')
    ) {
      topBlock.remove()
    }
  }

  ensureTrailingParagraph(editorEl)
  return figure
}

export const insertFigureAsDirectBlock = (editorEl, figureEl, selectionRange = null) => {
  if (!editorEl || !figureEl) return null
  figureEl.setAttribute('contenteditable', 'false')

  if (selectionRange && editorEl.contains(selectionRange.commonAncestorContainer)) {
    const block = getTopLevelBlock(editorEl, selectionRange.commonAncestorContainer)
    if (block) {
      block.insertAdjacentElement('afterend', figureEl)
      if (block.tagName === 'P' && !block.textContent.trim() && !block.querySelector('img')) {
        block.remove()
      }
    } else {
      editorEl.appendChild(figureEl)
    }
  } else {
    editorEl.appendChild(figureEl)
  }

  ensureTrailingParagraph(editorEl)
  return figureEl
}

export const moveBlockVertically = (editorEl, blockEl, direction) => {
  if (!editorEl || !blockEl || blockEl.parentElement !== editorEl) return false
  if (direction === 'up') {
    const prev = blockEl.previousElementSibling
    if (!prev) return false
    editorEl.insertBefore(blockEl, prev)
    return true
  }
  if (direction === 'down') {
    const next = blockEl.nextElementSibling
    if (!next) return false
    next.insertAdjacentElement('afterend', blockEl)
    ensureTrailingParagraph(editorEl)
    return true
  }
  return false
}

export const moveBlockToIndex = (editorEl, blockEl, insertBeforeIndex) => {
  if (!editorEl || !blockEl || blockEl.parentElement !== editorEl) return false
  const blocks = getDirectBlocks(editorEl)
  const currentIndex = blocks.indexOf(blockEl)
  if (currentIndex === -1) return false

  const bounded = Math.min(Math.max(0, insertBeforeIndex), blocks.length)
  if (bounded === currentIndex || bounded === currentIndex + 1) return false

  const reference = blocks[bounded] || null
  editorEl.insertBefore(blockEl, reference)
  ensureTrailingParagraph(editorEl)
  return true
}
