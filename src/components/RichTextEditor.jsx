import React, { useEffect, useMemo, useRef, useState } from 'react'
import DOMPurify from 'dompurify'
import PropTypes from 'prop-types'
import { CButton, CButtonGroup, CFormInput, CFormTextarea, CInputGroup } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilBold,
  cilCode,
  cilDoubleQuoteSansLeft,
  cilImagePlus,
  cilItalic,
  cilLink,
  cilListNumbered,
  cilListRich,
} from '@coreui/icons'
import { formatApiErrorMessage } from '../services/apiClient'
import { uploadApi } from '../services/cmsApi'
import { stripHtml } from '../utils/cmsHelpers'

/**
 * RichTextEditor Component
 *
 * Lightweight, React 19-compatible WYSIWYG + HTML editor for writing CMS articles.
 */
const RichTextEditor = ({ value, onChange, placeholder }) => {
  const editorRef = useRef(null)
  const savedSelectionRef = useRef(null)
  const [mode, setMode] = useState('visual') // 'visual' | 'html'
  const [linkInputOpen, setLinkInputOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [imageError, setImageError] = useState('')

  const sanitizeHtml = (raw = '') =>
    DOMPurify.sanitize(raw, {
      FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
    })

  // Sync editor DOM when switching to visual mode or loading new content externally
  useEffect(() => {
    if (mode === 'visual' && editorRef.current) {
      const clean = sanitizeHtml(value || '')
      if (editorRef.current.innerHTML !== clean) {
        editorRef.current.innerHTML = clean
      }
    }
  }, [value, mode])

  const saveSelection = () => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0) {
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

  const emitVisualChange = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML)
    }
  }

  const execCommand = (command, arg = null) => {
    if (mode !== 'visual') return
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
      const uploaded = await uploadApi.image(file)
      const imageUrl = uploaded.url
      setImageError('')
      const safeAlt = String(file.name || 'Gambar')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
      const imgTag = sanitizeHtml(
        `<img src="${imageUrl}" alt="${safeAlt}" style="max-width:100%;height:auto;border-radius:6px;margin:8px 0;" />`,
      )
      if (mode === 'visual') {
        editorRef.current?.focus()
        restoreSelection()
        document.execCommand('insertHTML', false, imgTag)
        emitVisualChange()
      } else {
        onChange(`${value || ''}\n${imgTag}`)
      }
    } catch (err) {
      setImageError(formatApiErrorMessage(err, 'Gagal mengunggah gambar.'))
    }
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
        </div>

        <CButtonGroup size="sm" aria-label="Mode editor">
          <CButton
            type="button"
            color="primary"
            variant={mode === 'visual' ? undefined : 'outline'}
            onClick={() => setMode('visual')}
          >
            Visual
          </CButton>
          <CButton
            type="button"
            color="primary"
            variant={mode === 'html' ? undefined : 'outline'}
            onClick={() => setMode('html')}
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
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className="cms-rich-editor p-3 bg-body"
          data-placeholder={placeholder || 'Mulai tulis isi artikel di sini...'}
          onInput={emitVisualChange}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
        />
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
      <div className="bg-body-tertiary border-top px-3 py-2 d-flex justify-content-between small text-body-secondary">
        <span>
          {stats.words} kata &middot; {stats.chars} karakter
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
