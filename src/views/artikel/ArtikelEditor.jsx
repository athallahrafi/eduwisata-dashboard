import React, { useMemo, useState } from 'react'
import DOMPurify from 'dompurify'
import { useNavigate, useParams } from 'react-router-dom'
import PropTypes from 'prop-types'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCardImage,
  CCardText,
  CCardTitle,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilArrowLeft, cilFindInPage, cilImagePlus, cilSave, cilTrash } from '@coreui/icons'
import { useCms } from '../../context/CmsContext'
import { useAuth } from '../../context/AuthContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import RichTextEditor from '../../components/RichTextEditor'
import { formatApiErrorMessage } from '../../services/apiClient'
import { createSvgPlaceholder, formatDate, slugify, stripHtml } from '../../utils/cmsHelpers'

const ARTICLE_TOPICS = ['Profil Wisata', 'Edukasi', 'UMKM', 'Informasi', 'Kegiatan Desa', 'Umum']

const ArtikelEditor = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { articles, loading, addArticle, updateArticle, uploadImage } = useCms()
  const { user } = useAuth()

  const existingArticle = id ? articles.find((a) => a.id === id) : null
  const isEdit = Boolean(id)

  if (isEdit && loading && !existingArticle) {
    return (
      <div className="text-center py-5">
        <CSpinner color="primary" />
      </div>
    )
  }

  if (isEdit && !existingArticle) {
    return (
      <CCard>
        <CCardBody className="text-center py-5">
          <h4 className="mb-2">Artikel Tidak Ditemukan</h4>
          <p className="text-body-secondary mb-3">
            Artikel yang ingin Anda edit tidak tersedia atau telah dihapus.
          </p>
          <CButton color="primary" onClick={() => navigate('/artikel')}>
            <CIcon icon={cilArrowLeft} className="me-1" />
            Kembali ke Daftar Artikel
          </CButton>
        </CCardBody>
      </CCard>
    )
  }

  return (
    <ArtikelEditorInner
      key={id || 'new'}
      isEdit={isEdit}
      existingArticle={existingArticle}
      defaultAuthor={user?.name || 'Admin Eduwisata'}
      addArticle={addArticle}
      updateArticle={updateArticle}
      uploadImage={uploadImage}
      navigate={navigate}
    />
  )
}

const ArtikelEditorInner = ({
  isEdit,
  existingArticle,
  defaultAuthor,
  addArticle,
  updateArticle,
  uploadImage,
  navigate,
}) => {
  const confirm = useConfirm()

  const [initialFormData] = useState(() =>
    existingArticle
      ? {
          title: existingArticle.title || '',
          slug: existingArticle.slug || '',
          excerpt: existingArticle.excerpt || '',
          content: existingArticle.content || '',
          coverImage: existingArticle.coverImage || '',
          authorName: existingArticle.authorName || defaultAuthor,
          topic: existingArticle.topic || 'Umum',
          tagsInput: Array.isArray(existingArticle.tags) ? existingArticle.tags.join(', ') : '',
          status: existingArticle.status || 'DRAFT',
          publishedAt: existingArticle.publishedAt
            ? String(existingArticle.publishedAt).slice(0, 10)
            : new Date().toISOString().slice(0, 10),
        }
      : {
          title: '',
          slug: '',
          excerpt: '',
          content: '',
          coverImage: '',
          authorName: defaultAuthor,
          topic: 'Profil Wisata',
          tagsInput: '',
          status: 'DRAFT',
          publishedAt: new Date().toISOString().slice(0, 10),
        },
  )

  const [formData, setFormData] = useState(() => initialFormData)
  const [slugTouched, setSlugTouched] = useState(Boolean(existingArticle))
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [previewVisible, setPreviewVisible] = useState(false)

  const isDirty = useMemo(
    () => JSON.stringify(formData) !== JSON.stringify(initialFormData),
    [formData, initialFormData],
  )
  const { markSavedAndAllowNavigation } = useUnsavedChanges(
    isDirty,
    'Anda memiliki perubahan pada editor artikel yang belum disimpan. Jika meninggalkan atau memuat ulang halaman, isi field artikel akan hilang. Apakah Anda yakin?',
  )

  const handleTitleChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }))
  }

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const uploaded = await uploadImage(file)
      setFormData((prev) => ({ ...prev, coverImage: uploaded.url }))
    } catch (err) {
      setError(formatApiErrorMessage(err, 'Gagal mengunggah gambar sampul.'))
    } finally {
      setUploading(false)
    }
  }

  const saveArticleWithStatus = async (targetStatus) => {
    if (!formData.title.trim()) {
      setError('Judul artikel wajib diisi.')
      return
    }
    if (!stripHtml(formData.content)) {
      setError('Isi artikel tidak boleh kosong.')
      return
    }

    const tags = formData.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    const payload = {
      title: formData.title,
      slug: formData.slug,
      excerpt: formData.excerpt.trim() || `${stripHtml(formData.content).slice(0, 140)}...`,
      content: formData.content,
      coverImage: formData.coverImage,
      authorName: formData.authorName,
      topic: formData.topic,
      tags,
      status: targetStatus,
      publishedAt: formData.publishedAt || null,
    }

    if (isEdit) {
      const actionLabel =
        targetStatus === 'PUBLISHED'
          ? 'menyimpan dan mempublikasikan perubahan'
          : 'menyimpan perubahan sebagai Draft'
      const confirmed = await confirm({
        title: 'Konfirmasi Simpan Perubahan Artikel',
        message: `Apakah Anda yakin ingin ${actionLabel} pada artikel "${formData.title.trim()}"?`,
        confirmText:
          targetStatus === 'PUBLISHED' ? 'Ya, Simpan & Publikasikan' : 'Ya, Simpan Draft',
        cancelText: 'Batal',
        confirmColor: targetStatus === 'PUBLISHED' ? 'success' : 'primary',
      })
      if (!confirmed) return
    }

    setSubmitting(true)
    setError('')
    try {
      if (isEdit) {
        await updateArticle(existingArticle.id, payload)
      } else {
        await addArticle(payload)
      }
      markSavedAndAllowNavigation()
      navigate('/artikel')
    } catch (err) {
      setError(formatApiErrorMessage(err, 'Gagal menyimpan artikel.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    saveArticleWithStatus(formData.status)
  }

  const previewCover =
    formData.coverImage ||
    createSvgPlaceholder(formData.title.trim() || 'Sampul Artikel', '#0d9488', '#115e59')

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={8}>
          <CButton
            color="secondary"
            variant="ghost"
            size="sm"
            className="mb-2 ps-0"
            onClick={() => navigate('/artikel')}
          >
            <CIcon icon={cilArrowLeft} className="me-1" />
            Kembali ke Daftar Artikel
          </CButton>
          <h3 className="mb-1">{isEdit ? 'Edit Artikel' : 'Tulis Artikel Baru'}</h3>
          <p className="text-body-secondary mb-0">
            Susun konten berita, cerita UMKM, atau edukasi wisata untuk dipublikasikan di landing
            page.
          </p>
        </CCol>
        <CCol xs={12} md={4} className="text-md-end">
          <CButton color="info" variant="outline" onClick={() => setPreviewVisible(true)}>
            <CIcon icon={cilFindInPage} className="me-2" />
            Pratinjau Artikel
          </CButton>
        </CCol>
      </CRow>

      {error && (
        <CAlert color="danger" dismissible onClose={() => setError('')} className="mb-4">
          {error}
        </CAlert>
      )}

      <CForm onSubmit={handleSubmit}>
        <CRow className="g-4">
          <CCol lg={8}>
            <CCard className="mb-4">
              <CCardHeader className="fw-semibold">Konten Artikel</CCardHeader>
              <CCardBody>
                <div className="mb-3">
                  <CFormLabel htmlFor="art-title">
                    Judul Artikel <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    id="art-title"
                    size="lg"
                    maxLength={220}
                    placeholder="Masukkan judul artikel yang menarik..."
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <CFormLabel htmlFor="art-slug">Slug URL</CFormLabel>
                  <CFormInput
                    id="art-slug"
                    size="sm"
                    maxLength={240}
                    placeholder="judul-artikel-anda"
                    value={formData.slug}
                    onChange={(e) => {
                      setSlugTouched(true)
                      setFormData((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                    }}
                  />
                </div>

                <div className="mb-3">
                  <CFormLabel htmlFor="art-excerpt">
                    Ringkasan Singkat (Tampil di Kartu Artikel Landing Page)
                  </CFormLabel>
                  <CFormTextarea
                    id="art-excerpt"
                    rows={2}
                    maxLength={400}
                    placeholder="Tulis ringkasan singkat isi artikel (opsional, otomatis diambil dari isi jika kosong)..."
                    value={formData.excerpt}
                    onChange={(e) => setFormData((prev) => ({ ...prev, excerpt: e.target.value }))}
                  />
                  <div className="form-text text-end">{formData.excerpt.length}/400 karakter</div>
                </div>

                <div className="mb-0">
                  <CFormLabel>
                    Isi Artikel <span className="text-danger">*</span>
                  </CFormLabel>
                  <RichTextEditor
                    value={formData.content}
                    onChange={(html) => setFormData((prev) => ({ ...prev, content: html }))}
                    placeholder="Tulis cerita, panduan, atau berita Eduwisata Belik Ayu di sini..."
                  />
                </div>
              </CCardBody>
            </CCard>
          </CCol>

          <CCol lg={4}>
            <CCard className="mb-4">
              <CCardHeader className="fw-semibold">Pengaturan Publikasi</CCardHeader>
              <CCardBody>
                <div className="mb-3">
                  <CFormLabel htmlFor="art-status">Status</CFormLabel>
                  <CFormSelect
                    id="art-status"
                    value={formData.status}
                    onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published (Tayang)</option>
                  </CFormSelect>
                </div>

                <div className="mb-3">
                  <CFormLabel htmlFor="art-date">Tanggal Publikasi</CFormLabel>
                  <CFormInput
                    id="art-date"
                    type="date"
                    value={formData.publishedAt}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, publishedAt: e.target.value }))
                    }
                  />
                </div>

                <div className="mb-3">
                  <CFormLabel htmlFor="art-author">Penulis</CFormLabel>
                  <CFormInput
                    id="art-author"
                    maxLength={120}
                    value={formData.authorName}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, authorName: e.target.value }))
                    }
                  />
                </div>

                <div className="mb-3">
                  <CFormLabel htmlFor="art-topic">Topik / Kategori Artikel</CFormLabel>
                  <CFormSelect
                    id="art-topic"
                    value={formData.topic}
                    onChange={(e) => setFormData((prev) => ({ ...prev, topic: e.target.value }))}
                  >
                    {ARTICLE_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </CFormSelect>
                </div>

                <div className="mb-4">
                  <CFormLabel htmlFor="art-tags">Tags (pisahkan dengan koma)</CFormLabel>
                  <CFormInput
                    id="art-tags"
                    placeholder="eduwisata, umkm, wisata alam"
                    value={formData.tagsInput}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, tagsInput: e.target.value }))
                    }
                  />
                </div>

                {isEdit && existingArticle && (
                  <div className="small text-body-secondary border-top pt-3 mb-3">
                    <div>
                      Dibuat oleh:{' '}
                      <strong>
                        {existingArticle.createdByName || existingArticle.authorName || '-'}
                      </strong>
                    </div>
                    {existingArticle.updatedByName && (
                      <div>
                        Terakhir disunting: <strong>{existingArticle.updatedByName}</strong>
                      </div>
                    )}
                  </div>
                )}

                <div className="d-grid gap-2">
                  <CButton
                    color="success"
                    className="text-white"
                    type="button"
                    disabled={submitting || uploading}
                    onClick={() => saveArticleWithStatus('PUBLISHED')}
                  >
                    {submitting ? (
                      <>
                        <CSpinner size="sm" className="me-2" /> Menyimpan...
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilSave} className="me-2" />
                        {isEdit ? 'Simpan & Publikasikan' : 'Publikasikan Artikel'}
                      </>
                    )}
                  </CButton>
                  <CButton
                    color="secondary"
                    variant="outline"
                    type="button"
                    disabled={submitting || uploading}
                    onClick={() => saveArticleWithStatus('DRAFT')}
                  >
                    Simpan sebagai Draft
                  </CButton>
                </div>
              </CCardBody>
            </CCard>

            <CCard className="mb-4">
              <CCardHeader className="fw-semibold">Gambar Sampul Artikel</CCardHeader>
              <CCardBody>
                <img
                  src={previewCover}
                  alt="Preview sampul"
                  className="w-100 rounded border mb-3 object-fit-cover"
                  style={{ height: '160px' }}
                />
                <div className="mb-2">
                  <CFormLabel htmlFor="art-cover-url" className="small">
                    URL Gambar Sampul
                  </CFormLabel>
                  <CFormInput
                    id="art-cover-url"
                    size="sm"
                    placeholder="https://... atau unggah ke server"
                    value={formData.coverImage}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, coverImage: e.target.value }))
                    }
                  />
                </div>
                <div className="d-flex flex-wrap gap-2 mt-2">
                  <label className="btn btn-outline-primary btn-sm mb-0" htmlFor="art-cover-file">
                    {uploading ? (
                      <>
                        <CSpinner size="sm" className="me-1" /> Mengunggah...
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilImagePlus} className="me-1" />
                        Unggah Sampul
                      </>
                    )}
                  </label>
                  <input
                    id="art-cover-file"
                    type="file"
                    accept="image/*"
                    className="d-none"
                    disabled={uploading}
                    onChange={handleCoverUpload}
                  />
                  {formData.coverImage && (
                    <CButton
                      color="danger"
                      variant="ghost"
                      size="sm"
                      onClick={() => setFormData((prev) => ({ ...prev, coverImage: '' }))}
                    >
                      <CIcon icon={cilTrash} className="me-1" />
                      Hapus
                    </CButton>
                  )}
                </div>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CForm>

      {/* Modal Pratinjau Kartu & Halaman Artikel */}
      <CModal
        size="lg"
        scrollable
        visible={previewVisible}
        onClose={() => setPreviewVisible(false)}
      >
        <CModalHeader>
          <CModalTitle>Pratinjau Artikel</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <h6 className="text-body-secondary text-uppercase small mb-2">
            Tampilan Kartu di Landing Page
          </h6>
          <CCard className="mb-4 shadow-sm" style={{ maxWidth: '420px' }}>
            <CCardImage
              orientation="top"
              src={previewCover}
              alt={formData.title || 'Artikel'}
              style={{ height: '180px', objectFit: 'cover' }}
            />
            <CCardBody>
              <CCardTitle className="fs-6 fw-bold">
                {formData.title.trim() || 'Judul Artikel'}
              </CCardTitle>
              <CCardText className="small text-body-secondary">
                {formData.excerpt.trim() ||
                  stripHtml(formData.content).slice(0, 140) ||
                  'Ringkasan artikel akan tampil di sini.'}
              </CCardText>
              <span className="text-primary small fw-semibold">Baca Artikel</span>
            </CCardBody>
          </CCard>

          <hr />
          <h6 className="text-body-secondary text-uppercase small mb-3">Tampilan Penuh Artikel</h6>
          <div className="d-flex align-items-center gap-2 mb-2">
            <CBadge color="info">{formData.topic}</CBadge>
            <span className="small text-body-secondary">
              {formData.authorName} &middot; {formatDate(formData.publishedAt)}
            </span>
          </div>
          <h2 className="mb-3">{formData.title.trim() || 'Judul Artikel'}</h2>
          <div
            className="cms-article-preview"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(
                formData.content || '<p class="text-body-secondary">Belum ada isi artikel.</p>',
                { FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'] },
              ),
            }}
          />
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setPreviewVisible(false)}>
            Tutup Pratinjau
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

ArtikelEditorInner.propTypes = {
  isEdit: PropTypes.bool.isRequired,
  existingArticle: PropTypes.object,
  defaultAuthor: PropTypes.string.isRequired,
  addArticle: PropTypes.func.isRequired,
  updateArticle: PropTypes.func.isRequired,
  uploadImage: PropTypes.func.isRequired,
  navigate: PropTypes.func.isRequired,
}

export default ArtikelEditor
