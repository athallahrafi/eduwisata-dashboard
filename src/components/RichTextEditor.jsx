import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { CButton, CButtonGroup, CFormInput, CFormTextarea, CInputGroup } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilActionRedo,
  cilActionUndo,
  cilBold,
  cilCode,
  cilDoubleQuoteSansLeft,
  cilImagePlus,
  cilItalic,
  cilLink,
  cilListNumbered,
  cilListRich,
} from '@coreui/icons'
import ArticleImageOverlay from './ArticleImageOverlay'
import { formatApiErrorMessage } from '../services/apiClient'
import { uploadApi } from '../services/cmsApi'
import {
  DEFAULT_IMAGE_WIDTH,
  applyImageMetaToFigure,
  buildArticleFigureHtml,
  clampImageWidth,
  ensureTrailingParagraph,
  getDirectBlocks,
  insertFigureAsDirectBlock,
  moveBlockToIndex,
  moveBlockVertically,
  readImageMetaFromElement,
  resolveWidthForAlign,
  sanitizeArticleContent,
  upgradeLegacyImgToFigure,
} from '../utils/articleHtml'
import { stripHtml } from '../utils/cmsHelpers'

const MAX_HISTORY = 30

/**
 * RichTextEditor Component
 *
 * Lightweight, React 19-compatible WYSIWYG + HTML editor with interactive
 * image resize & reposition controls via a React overlay outside contentEditable.
 */
const RichTextEditor = ({ value, onChange, placeholder }) => {
  const stageRef = useRef(null)
  const editorRef = useRef(null)
  const savedSelectionRef = useRef(null)
  const lastEmittedHtmlRef = useRef('')
  const selectedFigureRef = useRef(null)
  const popoverOpenRef = useRef(false)
  const historyRef = useRef({ past: [], future: [] })

  const [mode, setMode] = useState('visual') // 'visual' | 'html'
  const [linkInputOpen, setLinkInputOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [imageError, setImageError] = useState('')
  const [overlayState, setOverlayState] = useState({
    rect: null,
    stageWidth: 640,
    meta: { align: 'center', width: DEFAULT_IMAGE_WIDTH, alt: '', caption: '' },
    canMoveUp: false,
    canMoveDown: false,
  })
  const [dropLineTop, setDropLineTop] = useState(null)
  const [historyCounts, setHistoryCounts] = useState({ past: 0, future: 0 })

  const clearSelection = useCallback(() => {
    selectedFigureRef.current = null
    popoverOpenRef.current = false
    setDropLineTop(null)
    setOverlayState((prev) => (prev.rect ? { ...prev, rect: null } : prev))
  }, [])

  const syncOverlay = useCallback(() => {
    const figure = selectedFigureRef.current
    const editor = editorRef.current
    const stage = stageRef.current
    if (!figure || !editor || !stage || !editor.contains(figure) || mode !== 'visual') {
      clearSelection()
      return
    }
    const stageRect = stage.getBoundingClientRect()
    const figRect = figure.getBoundingClientRect()
    const imgEl = figure.querySelector('img')
    const targetRect = imgEl ? imgEl.getBoundingClientRect() : figRect
    const blocks = getDirectBlocks(editor)
    const idx = blocks.indexOf(figure)
    const meta = readImageMetaFromElement(figure)

    setOverlayState({
      rect: {
        top: targetRect.top - stageRect.top,
        left: targetRect.left - stageRect.left,
        width: targetRect.width,
        height: targetRect.height,
      },
      stageWidth: stageRect.width,
      meta,
      canMoveUp: idx > 0,
      canMoveDown: idx !== -1 && idx < blocks.length - 1,
    })
  }, [mode, clearSelection])

  const pushHistory = useCallback((snapshotHtml) => {
    const past = historyRef.current.past
    if (past[past.length - 1] === snapshotHtml) return
    past.push(snapshotHtml)
    if (past.length > MAX_HISTORY) past.shift()
    historyRef.current.future = []
    setHistoryCounts({ past: past.length, future: 0 })
  }, [])

  const emitVisualChange = useCallback(() => {
    if (!editorRef.current) return
    const nextHtml = editorRef.current.innerHTML
    lastEmittedHtmlRef.current = nextHtml
    onChange(nextHtml)
  }, [onChange])

  // Sync editor DOM when switching to visual mode or loading external content
  useEffect(() => {
    if (mode !== 'visual' || !editorRef.current) return
    const rawValue = value || ''
    if (rawValue === lastEmittedHtmlRef.current) return
    const clean = sanitizeArticleContent(rawValue)
    if (editorRef.current.innerHTML !== clean) {
      editorRef.current.innerHTML = clean
      lastEmittedHtmlRef.current = clean
      clearSelection()
    }
  }, [value, mode, clearSelection])

  // Keep overlay synced with editor scroll, window resize, and container resize
  useEffect(() => {
    if (mode !== 'visual') return undefined
    const editor = editorRef.current
    const onSync = () => syncOverlay()
    editor?.addEventListener('scroll', onSync, { passive: true })
    window.addEventListener('resize', onSync)
    let ro = null
    if (typeof ResizeObserver !== 'undefined' && editor) {
      ro = new ResizeObserver(onSync)
      ro.observe(editor)
    }
    return () => {
      editor?.removeEventListener('scroll', onSync)
      window.removeEventListener('resize', onSync)
      ro?.disconnect()
    }
  }, [mode, syncOverlay])

  // Keyboard shortcuts for selected image (Escape closes, Delete/Backspace removes)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (mode !== 'visual' || !selectedFigureRef.current) return
      if (popoverOpenRef.current) return
      const activeTag = document.activeElement?.tagName?.toLowerCase()
      if (activeTag === 'input' || activeTag === 'textarea') return

      if (e.key === 'Escape') {
        e.preventDefault()
        clearSelection()
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        const editor = editorRef.current
        if (!editor) return
        pushHistory(editor.innerHTML)
        selectedFigureRef.current.remove()
        ensureTrailingParagraph(editor)
        clearSelection()
        emitVisualChange()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode, clearSelection, emitVisualChange, pushHistory])

  const saveSelection = () => {
    const selection = window.getSelection()
    if (
      selection &&
      selection.rangeCount > 0 &&
      editorRef.current?.contains(selection.anchorNode)
    ) {
      savedSelectionRef.current = selection.getRangeAt(0)
    }
  }

  const restoreSelection = () => {
    const selection = window.getSelection()
    if (savedSelectionRef.current && selection) {
      selection.removeAllRanges()
      selection.addRange(savedSelectionRef.current)
    }
  }

  const execCommand = (command, arg = null) => {
    if (mode !== 'visual') return
    clearSelection()
    editorRef.current?.focus()
    restoreSelection()
    document.execCommand(command, false, arg)
    emitVisualChange()
    saveSelection()
  }

  const handleOpenLinkBar = () => {
    saveSelection()
    setLinkUrl('https://')
    setLinkInputOpen((prev) => !prev)
  }

  const handleApplyLink = () => {
    const trimmed = linkUrl.trim()
    if (trimmed) {
      execCommand('createLink', trimmed)
    }
    setLinkInputOpen(false)
    setLinkUrl('')
  }

  const handleInsertImageFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const uploaded = await uploadApi.image(file, 'articles')
      const imageUrl = uploaded.url
      setImageError('')
      const cleanHtml = sanitizeArticleContent(
        buildArticleFigureHtml({
          src: imageUrl,
          alt: file.name || 'Gambar',
          align: 'center',
          width: DEFAULT_IMAGE_WIDTH,
        }),
      )

      if (mode === 'visual' && editorRef.current) {
        pushHistory(editorRef.current.innerHTML)
        const temp = document.createElement('div')
        temp.innerHTML = cleanHtml
        const figure = temp.querySelector('figure')
        if (figure) {
          insertFigureAsDirectBlock(editorRef.current, figure, savedSelectionRef.current)
          emitVisualChange()
          selectedFigureRef.current = figure
          requestAnimationFrame(() => syncOverlay())
        }
      } else {
        onChange(`${value || ''}\n${cleanHtml}`)
      }
    } catch (err) {
      setImageError(formatApiErrorMessage(err, 'Gagal mengunggah gambar.'))
    }
  }

  const handleEditorClick = (e) => {
    if (mode !== 'visual' || !editorRef.current) return
    const clickedImg = e.target.closest('img')
    const clickedFig = e.target.closest('figure.edu-article-figure')
    if (clickedFig && editorRef.current.contains(clickedFig)) {
      selectedFigureRef.current = clickedFig
      syncOverlay()
      return
    }
    if (clickedImg && editorRef.current.contains(clickedImg)) {
      pushHistory(editorRef.current.innerHTML)
      const upgraded = upgradeLegacyImgToFigure(clickedImg, editorRef.current)
      if (upgraded) {
        selectedFigureRef.current = upgraded
        emitVisualChange()
        requestAnimationFrame(() => syncOverlay())
        return
      }
    }
    clearSelection()
  }

  const handleResizePreview = (nextWidth) => {
    const fig = selectedFigureRef.current
    if (!fig) return
    const align = readImageMetaFromElement(fig).align
    const effectiveAlign = align === 'full' ? 'center' : align
    applyImageMetaToFigure(fig, {
      align: effectiveAlign,
      width: clampImageWidth(nextWidth, effectiveAlign),
    })
    syncOverlay()
  }

  const handleResizeCommit = (nextWidth) => {
    const fig = selectedFigureRef.current
    const editor = editorRef.current
    if (!fig || !editor) return
    pushHistory(editor.innerHTML)
    const align = readImageMetaFromElement(fig).align
    const effectiveAlign = align === 'full' && nextWidth < 100 ? 'center' : align
    applyImageMetaToFigure(fig, {
      align: effectiveAlign,
      width: clampImageWidth(nextWidth, effectiveAlign),
    })
    emitVisualChange()
    requestAnimationFrame(() => syncOverlay())
  }

  const handleAlignChange = (nextAlign) => {
    const fig = selectedFigureRef.current
    const editor = editorRef.current
    if (!fig || !editor) return
    pushHistory(editor.innerHTML)
    const current = readImageMetaFromElement(fig)
    const nextWidth = resolveWidthForAlign(current.width, nextAlign)
    applyImageMetaToFigure(fig, { align: nextAlign, width: nextWidth })
    emitVisualChange()
    requestAnimationFrame(() => syncOverlay())
  }

  const handleMoveStep = (direction) => {
    const fig = selectedFigureRef.current
    const editor = editorRef.current
    if (!fig || !editor) return
    pushHistory(editor.innerHTML)
    if (moveBlockVertically(editor, fig, direction)) {
      emitVisualChange()
      fig.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      requestAnimationFrame(() => syncOverlay())
    }
  }

  const handleDragReorderStart = (e) => {
    const fig = selectedFigureRef.current
    const editor = editorRef.current
    const stage = stageRef.current
    if (!fig || !editor || !stage) return
    e.preventDefault()
    e.stopPropagation()

    let targetInsertIndex = null

    const computeDropTarget = (clientY) => {
      const blocks = getDirectBlocks(editor)
      const stageTop = stage.getBoundingClientRect().top
      if (blocks.length === 0) return { index: 0, lineTop: 8 }

      for (let i = 0; i < blocks.length; i += 1) {
        const bRect = blocks[i].getBoundingClientRect()
        const mid = bRect.top + bRect.height / 2
        if (clientY < mid) {
          return { index: i, lineTop: bRect.top - stageTop }
        }
      }
      const lastRect = blocks[blocks.length - 1].getBoundingClientRect()
      return { index: blocks.length, lineTop: lastRect.bottom - stageTop }
    }

    const onMove = (moveEvent) => {
      const result = computeDropTarget(moveEvent.clientY)
      targetInsertIndex = result.index
      setDropLineTop(result.lineTop)
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      setDropLineTop(null)
      if (targetInsertIndex !== null) {
        pushHistory(editor.innerHTML)
        if (moveBlockToIndex(editor, fig, targetInsertIndex)) {
          emitVisualChange()
          requestAnimationFrame(() => syncOverlay())
        }
      }
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  const handleMetaChange = ({ alt, caption }) => {
    const fig = selectedFigureRef.current
    const editor = editorRef.current
    if (!fig || !editor) return
    pushHistory(editor.innerHTML)
    applyImageMetaToFigure(fig, { alt, caption })
    emitVisualChange()
    requestAnimationFrame(() => syncOverlay())
  }

  const handleDeleteSelected = () => {
    const fig = selectedFigureRef.current
    const editor = editorRef.current
    if (!fig || !editor) return
    pushHistory(editor.innerHTML)
    fig.remove()
    ensureTrailingParagraph(editor)
    clearSelection()
    emitVisualChange()
  }

  const handleUndo = () => {
    const editor = editorRef.current
    if (!editor || historyRef.current.past.length === 0) return
    const current = editor.innerHTML
    const previous = historyRef.current.past.pop()
    historyRef.current.future.push(current)
    editor.innerHTML = sanitizeArticleContent(previous)
    clearSelection()
    emitVisualChange()
    setHistoryCounts({
      past: historyRef.current.past.length,
      future: historyRef.current.future.length,
    })
  }

  const handleRedo = () => {
    const editor = editorRef.current
    if (!editor || historyRef.current.future.length === 0) return
    const current = editor.innerHTML
    const next = historyRef.current.future.pop()
    historyRef.current.past.push(current)
    editor.innerHTML = sanitizeArticleContent(next)
    clearSelection()
    emitVisualChange()
    setHistoryCounts({
      past: historyRef.current.past.length,
      future: historyRef.current.future.length,
    })
  }

  const handleSwitchMode = (nextMode) => {
    clearSelection()
    setMode(nextMode)
  }

  const stats = useMemo(() => {
    const plain = stripHtml(value)
    const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0
    const readingMinutes = Math.max(1, Math.ceil(words / 200))
    return { words, chars: plain.length, readingMinutes }
  }, [value])

  return (
    <div className="border rounded overflow-hidden">
      {/* Toolbar */}
      <div className="bg-body-tertiary border-bottom p-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex flex-wrap align-items-center gap-1">
          <CButtonGroup size="sm" aria-label="Format heading">
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={() => execCommand('formatBlock', 'P')}
              title="Paragraf normal"
            >
              P
            </CButton>
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={() => execCommand('formatBlock', 'H2')}
              title="Judul Bagian (H2)"
            >
              H2
            </CButton>
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={() => execCommand('formatBlock', 'H3')}
              title="Sub Judul (H3)"
            >
              H3
            </CButton>
          </CButtonGroup>

          <CButtonGroup size="sm" aria-label="Format teks">
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={() => execCommand('bold')}
              title="Tebal (Bold)"
            >
              <CIcon icon={cilBold} />
            </CButton>
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={() => execCommand('italic')}
              title="Miring (Italic)"
            >
              <CIcon icon={cilItalic} />
            </CButton>
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={() => execCommand('underline')}
              title="Garis Bawah"
            >
              <span className="text-decoration-underline fw-semibold">U</span>
            </CButton>
          </CButtonGroup>

          <CButtonGroup size="sm" aria-label="Daftar dan kutipan">
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={() => execCommand('insertUnorderedList')}
              title="Daftar Poin"
            >
              <CIcon icon={cilListRich} />
            </CButton>
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={() => execCommand('insertOrderedList')}
              title="Daftar Bernomor"
            >
              <CIcon icon={cilListNumbered} />
            </CButton>
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={() => execCommand('formatBlock', 'BLOCKQUOTE')}
              title="Kutipan"
            >
              <CIcon icon={cilDoubleQuoteSansLeft} />
            </CButton>
          </CButtonGroup>

          <CButtonGroup size="sm" aria-label="Sisipkan media">
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual'}
              onClick={handleOpenLinkBar}
              title="Sisipkan Tautan"
            >
              <CIcon icon={cilLink} />
            </CButton>
            <label
              className="btn btn-outline-secondary btn-sm mb-0"
              title="Sisipkan Gambar ke Artikel"
            >
              <CIcon icon={cilImagePlus} />
              <input
                type="file"
                accept="image/*"
                className="d-none"
                onChange={handleInsertImageFile}
              />
            </label>
          </CButtonGroup>

          <CButtonGroup size="sm" aria-label="Undo dan redo aksi gambar">
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual' || historyCounts.past === 0}
              onClick={handleUndo}
              title="Batalkan aksi gambar terakhir"
            >
              <CIcon icon={cilActionUndo} />
            </CButton>
            <CButton
              type="button"
              color="secondary"
              variant="outline"
              disabled={mode !== 'visual' || historyCounts.future === 0}
              onClick={handleRedo}
              title="Ulangi aksi gambar"
            >
              <CIcon icon={cilActionRedo} />
            </CButton>
          </CButtonGroup>
        </div>

        <CButtonGroup size="sm" aria-label="Mode editor">
          <CButton
            type="button"
            color="primary"
            variant={mode === 'visual' ? undefined : 'outline'}
            onClick={() => handleSwitchMode('visual')}
          >
            Visual
          </CButton>
          <CButton
            type="button"
            color="primary"
            variant={mode === 'html' ? undefined : 'outline'}
            onClick={() => handleSwitchMode('html')}
          >
            <CIcon icon={cilCode} className="me-1" />
            HTML
          </CButton>
        </CButtonGroup>
      </div>

      {/* Inline Link Input */}
      {linkInputOpen && mode === 'visual' && (
        <div className="bg-body-secondary border-bottom p-2">
          <CInputGroup size="sm">
            <CFormInput
              placeholder="Masukkan URL tautan (contoh: https://eduwisata.id)"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
            />
            <CButton type="button" color="primary" onClick={handleApplyLink}>
              Terapkan Link
            </CButton>
            <CButton type="button" color="secondary" onClick={() => setLinkInputOpen(false)}>
              Batal
            </CButton>
          </CInputGroup>
        </div>
      )}

      {imageError && (
        <div className="bg-danger-subtle text-danger small px-3 py-2 border-bottom">
          {imageError}
        </div>
      )}

      {/* Editor Body */}
      {mode === 'visual' ? (
        <div ref={stageRef} className="cms-rich-editor-stage position-relative">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            className="cms-rich-editor p-3 bg-body"
            data-placeholder={placeholder || 'Mulai tulis isi artikel di sini...'}
            onInput={emitVisualChange}
            onClick={handleEditorClick}
            onKeyUp={saveSelection}
            onMouseUp={saveSelection}
          />
          <ArticleImageOverlay
            rect={overlayState.rect}
            stageWidth={overlayState.stageWidth}
            meta={overlayState.meta}
            canMoveUp={overlayState.canMoveUp}
            canMoveDown={overlayState.canMoveDown}
            dropLineTop={dropLineTop}
            onResizePreview={handleResizePreview}
            onResizeCommit={handleResizeCommit}
            onAlignChange={handleAlignChange}
            onMoveStep={handleMoveStep}
            onDragReorderStart={handleDragReorderStart}
            onMetaChange={handleMetaChange}
            onDelete={handleDeleteSelected}
            onPopoverOpenChange={(isOpen) => {
              popoverOpenRef.current = isOpen
            }}
          />
        </div>
      ) : (
        <CFormTextarea
          rows={14}
          className="border-0 rounded-0 font-monospace small"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="<p>Tulis HTML artikel di sini...</p>"
        />
      )}

      {/* Footer Info */}
      <div className="bg-body-tertiary border-top px-3 py-2 d-flex flex-wrap justify-content-between gap-2 small text-body-secondary">
        <span>
          {stats.words} kata &middot; {stats.chars} karakter
          {mode === 'visual' ? ' · Klik gambar untuk ubah ukuran & posisi' : ''}
        </span>
        <span>Estimasi baca: ~{stats.readingMinutes} menit</span>
      </div>
    </div>
  )
}

RichTextEditor.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
}

export default RichTextEditor
