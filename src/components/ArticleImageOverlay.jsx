import React, { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { CButton, CButtonGroup, CFormInput, CFormLabel } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilAlignCenter,
  cilAlignLeft,
  cilAlignRight,
  cilArrowBottom,
  cilArrowTop,
  cilFullscreen,
  cilMove,
  cilPencil,
  cilTrash,
  cilWrapText,
} from '@coreui/icons'
import {
  IMAGE_SIZE_PRESETS,
  IMAGE_WIDTH_MAX,
  IMAGE_WIDTH_MIN,
  clampImageWidth,
  isFloatAlign,
} from '../utils/articleHtml'

const ALIGN_BUTTONS = [
  { key: 'left', label: 'Kiri', icon: cilAlignLeft },
  { key: 'float-left', label: 'Float Kiri (teks di kanan)', icon: cilWrapText, flip: false },
  { key: 'center', label: 'Tengah', icon: cilAlignCenter },
  { key: 'float-right', label: 'Float Kanan (teks di kiri)', icon: cilWrapText, flip: true },
  { key: 'right', label: 'Kanan', icon: cilAlignRight },
  { key: 'full', label: 'Penuh 100%', icon: cilFullscreen },
]

const ArticleImageOverlay = ({
  rect,
  stageWidth,
  meta,
  canMoveUp,
  canMoveDown,
  dropLineTop,
  onResizePreview,
  onResizeCommit,
  onAlignChange,
  onMoveStep,
  onDragReorderStart,
  onMetaChange,
  onDelete,
  onPopoverOpenChange,
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [draftAlt, setDraftAlt] = useState(meta.alt || '')
  const [draftCaption, setDraftCaption] = useState(meta.caption || '')
  const [liveWidth, setLiveWidth] = useState(null)

  useEffect(() => {
    onPopoverOpenChange?.(popoverOpen)
  }, [popoverOpen, onPopoverOpenChange])

  const handleTogglePopover = () => {
    setPopoverOpen((prev) => {
      const next = !prev
      if (next) {
        setDraftAlt(meta.alt || '')
        setDraftCaption(meta.caption || '')
      }
      return next
    })
  }

  if (!rect && dropLineTop === null) return null

  const activeWidth = liveWidth ?? meta.width
  const placeBelow = rect ? rect.top < 110 : false
  const toolbarStyle = rect
    ? {
        top: placeBelow ? rect.top + rect.height + 10 : Math.max(8, rect.top - 96),
        left: Math.max(8, Math.min(rect.left, Math.max(8, stageWidth - 360))),
      }
    : undefined

  const startHandleResize = (corner) => (e) => {
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    const startWidthPx = rect.width
    const maxContainerWidth = Math.max(120, stageWidth - 32)
    const dir = corner === 'sw' ? -1 : 1
    let latestPercent = meta.width

    e.currentTarget.setPointerCapture?.(e.pointerId)

    const onMove = (moveEvent) => {
      const deltaPx = (moveEvent.clientX - startX) * dir
      const rawPct = ((startWidthPx + deltaPx) / maxContainerWidth) * 100
      const snapped = moveEvent.shiftKey ? Math.round(rawPct) : Math.round(rawPct / 5) * 5
      const nextPct = clampImageWidth(snapped, meta.align === 'full' ? 'center' : meta.align)
      latestPercent = nextPct
      setLiveWidth(nextPct)
      onResizePreview(nextPct)
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      setLiveWidth(null)
      onResizeCommit(latestPercent)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  const handleSaveMeta = (e) => {
    e.preventDefault()
    e.stopPropagation()
    onMetaChange({ alt: draftAlt.trim(), caption: draftCaption.trim() })
    setPopoverOpen(false)
  }

  const maxAllowedForSlider = isFloatAlign(meta.align) ? 65 : IMAGE_WIDTH_MAX

  return (
    <div className="cms-image-overlay-layer" aria-hidden="false">
      {dropLineTop !== null && (
        <div className="cms-image-drop-indicator" style={{ top: `${dropLineTop}px` }} />
      )}

      {rect && (
        <>
          <div
            className="cms-image-selection-box"
            style={{
              top: `${rect.top}px`,
              left: `${rect.left}px`,
              width: `${rect.width}px`,
              height: `${Math.max(44, rect.height)}px`,
            }}
          >
            <span className="cms-image-size-badge">{activeWidth}%</span>
            <button
              type="button"
              className="cms-image-resize-handle cms-image-resize-handle--sw"
              onPointerDown={startHandleResize('sw')}
              title="Tarik untuk ubah ukuran (tahan Shift untuk presisi 1%)"
              aria-label="Ubah ukuran dari kiri bawah"
            />
            <button
              type="button"
              className="cms-image-resize-handle cms-image-resize-handle--se"
              onPointerDown={startHandleResize('se')}
              title="Tarik untuk ubah ukuran (tahan Shift untuk presisi 1%)"
              aria-label="Ubah ukuran dari kanan bawah"
            />
          </div>

          <div
            className="cms-image-toolbar shadow-sm border rounded bg-body p-2"
            style={toolbarStyle}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex flex-wrap align-items-center gap-1 mb-1">
              <CButtonGroup size="sm" aria-label="Preset ukuran gambar">
                {IMAGE_SIZE_PRESETS.map((preset) => (
                  <CButton
                    key={preset}
                    type="button"
                    color="primary"
                    variant={activeWidth === preset ? undefined : 'outline'}
                    onClick={() => onResizeCommit(preset)}
                    title={`Ukuran ${preset}%`}
                  >
                    {preset}%
                  </CButton>
                ))}
              </CButtonGroup>

              <div className="d-inline-flex align-items-center gap-1 ms-1">
                <input
                  type="range"
                  className="form-range cms-image-width-slider"
                  min={IMAGE_WIDTH_MIN}
                  max={maxAllowedForSlider}
                  step={5}
                  value={Math.min(activeWidth, maxAllowedForSlider)}
                  onChange={(e) => {
                    const next = Number(e.target.value)
                    setLiveWidth(next)
                    onResizePreview(next)
                  }}
                  onMouseUp={(e) => {
                    const next = Number(e.currentTarget.value)
                    setLiveWidth(null)
                    onResizeCommit(next)
                  }}
                  onTouchEnd={(e) => {
                    const next = Number(e.currentTarget.value)
                    setLiveWidth(null)
                    onResizeCommit(next)
                  }}
                  aria-label="Slider lebar gambar persen"
                />
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-1">
              <CButtonGroup size="sm" aria-label="Posisi horizontal gambar">
                {ALIGN_BUTTONS.map((btn) => (
                  <CButton
                    key={btn.key}
                    type="button"
                    color="secondary"
                    variant={meta.align === btn.key ? undefined : 'outline'}
                    onClick={() => onAlignChange(btn.key)}
                    title={btn.label}
                  >
                    <CIcon
                      icon={btn.icon}
                      style={btn.flip ? { transform: 'scaleX(-1)' } : undefined}
                    />
                  </CButton>
                ))}
              </CButtonGroup>

              <CButtonGroup size="sm" aria-label="Pindah posisi vertikal">
                <CButton
                  type="button"
                  color="secondary"
                  variant="outline"
                  disabled={!canMoveUp}
                  onClick={() => onMoveStep('up')}
                  title="Pindah ke atas"
                >
                  <CIcon icon={cilArrowTop} />
                </CButton>
                <CButton
                  type="button"
                  color="secondary"
                  variant="outline"
                  disabled={!canMoveDown}
                  onClick={() => onMoveStep('down')}
                  title="Pindah ke bawah"
                >
                  <CIcon icon={cilArrowBottom} />
                </CButton>
                <CButton
                  type="button"
                  color="secondary"
                  variant="outline"
                  className="cms-image-drag-grip"
                  onPointerDown={onDragReorderStart}
                  title="Tahan & geser untuk memindahkan posisi antar paragraf"
                >
                  <CIcon icon={cilMove} />
                </CButton>
              </CButtonGroup>

              <CButtonGroup size="sm" aria-label="Aksi gambar">
                <CButton
                  type="button"
                  color="info"
                  variant={popoverOpen ? undefined : 'outline'}
                  onClick={handleTogglePopover}
                  title="Edit teks alt & caption"
                >
                  <CIcon icon={cilPencil} />
                </CButton>
                <CButton
                  type="button"
                  color="danger"
                  variant="outline"
                  onClick={onDelete}
                  title="Hapus gambar"
                >
                  <CIcon icon={cilTrash} />
                </CButton>
              </CButtonGroup>
            </div>

            {popoverOpen && (
              <div className="border-top mt-2 pt-2">
                <div className="mb-2">
                  <CFormLabel htmlFor="cms-img-alt" className="small mb-1">
                    Teks Alt (SEO & Aksesibilitas)
                  </CFormLabel>
                  <CFormInput
                    id="cms-img-alt"
                    size="sm"
                    value={draftAlt}
                    onChange={(e) => setDraftAlt(e.target.value)}
                    placeholder="Contoh: Kebun anggrek Eduwisata Belik Ayu"
                  />
                </div>
                <div className="mb-2">
                  <CFormLabel htmlFor="cms-img-caption" className="small mb-1">
                    Keterangan Foto (Caption opsional)
                  </CFormLabel>
                  <CFormInput
                    id="cms-img-caption"
                    size="sm"
                    value={draftCaption}
                    onChange={(e) => setDraftCaption(e.target.value)}
                    placeholder="Tampil di bawah gambar pada artikel"
                  />
                </div>
                <div className="d-flex justify-content-end gap-1">
                  <CButton
                    type="button"
                    size="sm"
                    color="secondary"
                    variant="ghost"
                    onClick={() => setPopoverOpen(false)}
                  >
                    Batal
                  </CButton>
                  <CButton type="button" size="sm" color="primary" onClick={handleSaveMeta}>
                    Terapkan
                  </CButton>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

ArticleImageOverlay.propTypes = {
  rect: PropTypes.shape({
    top: PropTypes.number.isRequired,
    left: PropTypes.number.isRequired,
    width: PropTypes.number.isRequired,
    height: PropTypes.number.isRequired,
  }),
  stageWidth: PropTypes.number.isRequired,
  meta: PropTypes.shape({
    align: PropTypes.string.isRequired,
    width: PropTypes.number.isRequired,
    alt: PropTypes.string,
    caption: PropTypes.string,
  }).isRequired,
  canMoveUp: PropTypes.bool.isRequired,
  canMoveDown: PropTypes.bool.isRequired,
  dropLineTop: PropTypes.number,
  onResizePreview: PropTypes.func.isRequired,
  onResizeCommit: PropTypes.func.isRequired,
  onAlignChange: PropTypes.func.isRequired,
  onMoveStep: PropTypes.func.isRequired,
  onDragReorderStart: PropTypes.func.isRequired,
  onMetaChange: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onPopoverOpenChange: PropTypes.func,
}

export default ArticleImageOverlay
