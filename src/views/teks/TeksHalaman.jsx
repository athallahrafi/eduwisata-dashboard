import React, { useMemo, useState } from 'react'
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormTextarea,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CNav,
  CNavItem,
  CNavLink,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilHistory, cilReload, cilSave, cilText } from '@coreui/icons'
import { DEFAULT_PAGE_TEXTS } from '../../constants/defaultPageTexts'
import { useCms } from '../../context/CmsContext'
import { formatApiErrorMessage } from '../../services/apiClient'

const TABS = [
  {
    id: 'home',
    label: 'Beranda',
    description:
      'Judul dan deskripsi pengantar utama halaman Beranda (/). Untuk foto & keterangan carousel, gunakan menu Carousel.',
    groups: [
      {
        title: 'Header Utama Beranda',
        section: 'home',
        fields: [
          { key: 'pageTitle', label: 'Judul Halaman Utama', type: 'input' },
          { key: 'pageSubtitle', label: 'Deskripsi Pengantar Beranda', type: 'textarea', rows: 2 },
        ],
      },
    ],
  },
  {
    id: 'catalog',
    label: 'Produk & Artikel',
    description:
      'Judul dan teks deskripsi pengantar halaman Produk (/produk) dan Artikel (/artikel).',
    groups: [
      {
        title: 'Halaman Produk (/produk)',
        section: 'products',
        fields: [
          { key: 'pageTitle', label: 'Judul Halaman Produk', type: 'input' },
          { key: 'pageSubtitle', label: 'Deskripsi Halaman Produk', type: 'textarea', rows: 2 },
        ],
      },
      {
        title: 'Halaman Artikel (/artikel)',
        section: 'articles',
        fields: [
          { key: 'pageTitle', label: 'Judul Halaman Artikel', type: 'input' },
          { key: 'pageSubtitle', label: 'Deskripsi Halaman Artikel', type: 'textarea', rows: 2 },
        ],
      },
    ],
  },
  {
    id: 'about',
    label: 'Tentang',
    description: 'Narasi profil kawasan dan tiga pilar program di halaman Tentang (/tentang).',
    groups: [
      {
        title: 'Header & Profil Kawasan',
        section: 'about',
        fields: [
          { key: 'pageTitle', label: 'Judul Halaman Tentang', type: 'input' },
          { key: 'pageSubtitle', label: 'Subjudul Pengantar', type: 'textarea', rows: 2 },
          { key: 'profileHeading', label: 'Judul Bagian Profil', type: 'input' },
          { key: 'profileParagraph1', label: 'Paragraf Profil 1', type: 'textarea', rows: 4 },
          { key: 'profileParagraph2', label: 'Paragraf Profil 2', type: 'textarea', rows: 4 },
        ],
      },
      {
        title: 'Kartu Pilar Eduwisata',
        section: 'about',
        fields: [
          { key: 'pillar1Title', label: 'Judul Pilar 1', type: 'input' },
          { key: 'pillar1Description', label: 'Deskripsi Pilar 1', type: 'textarea', rows: 2 },
          { key: 'pillar2Title', label: 'Judul Pilar 2', type: 'input' },
          { key: 'pillar2Description', label: 'Deskripsi Pilar 2', type: 'textarea', rows: 2 },
          { key: 'pillar3Title', label: 'Judul Pilar 3', type: 'input' },
          { key: 'pillar3Description', label: 'Deskripsi Pilar 3', type: 'textarea', rows: 2 },
        ],
      },
    ],
  },
  {
    id: 'address',
    label: 'Alamat & Peta',
    description: 'Teks informasi peta, alamat lengkap, fasilitas, dan panduan akses (/alamat).',
    groups: [
      {
        title: 'Bagian Peta Lokasi',
        section: 'address',
        fields: [
          { key: 'mapTitle', label: 'Judul Peta Lokasi', type: 'input' },
          { key: 'mapSubtitle', label: 'Deskripsi Singkat Peta', type: 'textarea', rows: 2 },
        ],
      },
      {
        title: 'Alamat Lengkap & Informasi Kunjungan',
        section: 'address',
        fields: [
          { key: 'sectionTitle', label: 'Judul Bagian Alamat', type: 'input' },
          { key: 'sectionSubtitle', label: 'Subjudul Bagian Alamat', type: 'textarea', rows: 2 },
          { key: 'detailLocation', label: 'Alamat Lokasi', type: 'textarea', rows: 2 },
          { key: 'detailHours', label: 'Jam Operasional', type: 'input' },
          { key: 'detailContact', label: 'Kontak Informasi & Reservasi', type: 'input' },
          { key: 'detailFacilities', label: 'Fasilitas Area', type: 'textarea', rows: 2 },
        ],
      },
      {
        title: 'Panduan Akses & Titik Kumpul',
        section: 'address',
        fields: [
          { key: 'accessHeading', label: 'Judul Panduan Akses', type: 'input' },
          { key: 'accessParagraph1', label: 'Paragraf Panduan Akses 1', type: 'textarea', rows: 3 },
          { key: 'accessParagraph2', label: 'Paragraf Panduan Akses 2', type: 'textarea', rows: 3 },
          { key: 'meetingPointLabel', label: 'Label Titik Kumpul', type: 'input' },
          {
            key: 'meetingPointDescription',
            label: 'Keterangan Titik Kumpul',
            type: 'textarea',
            rows: 2,
          },
        ],
      },
    ],
  },
  {
    id: 'partnership',
    label: 'Kemitraan',
    description: 'Penjelasan program kemitraan dan ajakan kerja sama di halaman /kemitraan.',
    groups: [
      {
        title: 'Header & Program Kemitraan',
        section: 'partnership',
        fields: [
          { key: 'pageTitle', label: 'Judul Halaman Kemitraan', type: 'input' },
          { key: 'pageSubtitle', label: 'Deskripsi Pengantar', type: 'textarea', rows: 2 },
          { key: 'program1Title', label: 'Judul Program 1', type: 'input' },
          { key: 'program1Description', label: 'Deskripsi Program 1', type: 'textarea', rows: 2 },
          { key: 'program2Title', label: 'Judul Program 2', type: 'input' },
          { key: 'program2Description', label: 'Deskripsi Program 2', type: 'textarea', rows: 2 },
          { key: 'program3Title', label: 'Judul Program 3', type: 'input' },
          { key: 'program3Description', label: 'Deskripsi Program 3', type: 'textarea', rows: 2 },
        ],
      },
      {
        title: 'Ajakan Kerja Sama (CTA)',
        section: 'partnership',
        fields: [
          { key: 'ctaTitle', label: 'Judul Ajakan Kerja Sama', type: 'input' },
          {
            key: 'ctaDescription',
            label: 'Deskripsi Ajakan Kerja Sama',
            type: 'textarea',
            rows: 2,
          },
        ],
      },
    ],
  },
  {
    id: 'footer',
    label: 'Footer',
    description: 'Teks tagline dan jam layanan di bagian bawah seluruh halaman eduwisata-page.',
    groups: [
      {
        title: 'Teks Footer Website',
        section: 'footer',
        fields: [
          { key: 'tagline', label: 'Tagline Singkat Eduwisata', type: 'textarea', rows: 2 },
          { key: 'contactInfo', label: 'Informasi Kontak & Jam Layanan', type: 'input' },
        ],
      },
    ],
  },
]

const TeksHalaman = () => {
  const {
    pageTexts,
    loading,
    error: cmsError,
    refreshAll,
    updatePageTexts,
    resetPageTexts,
  } = useCms()

  const [activeTab, setActiveTab] = useState('home')
  const [edits, setEdits] = useState({})
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetModalVisible, setResetModalVisible] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const draft = useMemo(() => {
    const base = pageTexts || DEFAULT_PAGE_TEXTS
    const merged = {}
    for (const sectionKey of Object.keys(DEFAULT_PAGE_TEXTS)) {
      merged[sectionKey] = {
        ...DEFAULT_PAGE_TEXTS[sectionKey],
        ...(base[sectionKey] || {}),
        ...(edits[sectionKey] || {}),
      }
    }
    return merged
  }, [pageTexts, edits])

  const handleFieldChange = (section, fieldKey, value) => {
    setEdits((prev) => ({
      ...prev,
      [section]: {
        ...(prev?.[section] || {}),
        [fieldKey]: value,
      },
    }))
  }

  const handleReload = async () => {
    setEdits({})
    await refreshAll()
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    try {
      await updatePageTexts(draft)
      setEdits({})
      setFeedback({
        color: 'success',
        text: 'Teks halaman berhasil disimpan dan langsung diterapkan ke eduwisata-page.',
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menyimpan perubahan teks halaman.'),
      })
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmReset = async () => {
    setResetting(true)
    setFeedback(null)
    try {
      await resetPageTexts()
      setEdits({})
      setResetModalVisible(false)
      setFeedback({
        color: 'info',
        text: 'Seluruh teks halaman telah dikembalikan ke pengaturan default.',
      })
    } catch (err) {
      setResetModalVisible(false)
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mereset teks halaman.'),
      })
    } finally {
      setResetting(false)
    }
  }

  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0]

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={7}>
          <h3 className="mb-1">Manajemen Teks Halaman</h3>
          <p className="text-body-secondary mb-0">
            Ubah teks deskriptif dan naratif yang tampil pada seluruh halaman website publik (
            <code>eduwisata-page</code>).
          </p>
        </CCol>
        <CCol xs={12} md={5} className="text-md-end d-flex flex-wrap justify-content-md-end gap-2">
          <CButton color="secondary" variant="outline" onClick={handleReload} disabled={loading}>
            <CIcon icon={cilReload} className="me-1" />
            Muat Ulang
          </CButton>
          <CButton
            color="warning"
            variant="outline"
            onClick={() => setResetModalVisible(true)}
            disabled={saving || resetting}
          >
            <CIcon icon={cilHistory} className="me-1" />
            Reset Default
          </CButton>
        </CCol>
      </CRow>

      {cmsError && (
        <CAlert color="danger" className="mb-4">
          {cmsError}
        </CAlert>
      )}

      {feedback && (
        <CAlert
          color={feedback.color}
          dismissible
          onClose={() => setFeedback(null)}
          className="mb-4"
        >
          {feedback.text}
        </CAlert>
      )}

      <CCard className="mb-4">
        <CCardHeader className="pb-0 pt-3">
          <div className="d-flex align-items-center gap-2 fw-semibold mb-3">
            <CIcon icon={cilText} />
            <span>Pilih Bagian Halaman</span>
            {loading && <CSpinner size="sm" color="primary" />}
          </div>
          <CNav variant="tabs" role="tablist">
            {TABS.map((tab) => (
              <CNavItem key={tab.id}>
                <CNavLink
                  active={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{ cursor: 'pointer' }}
                >
                  {tab.label}
                </CNavLink>
              </CNavItem>
            ))}
          </CNav>
        </CCardHeader>

        <CCardBody>
          <p className="text-body-secondary small mb-4">{currentTab.description}</p>

          <CForm onSubmit={handleSave}>
            {currentTab.groups.map((group) => (
              <div key={group.title} className="border rounded p-3 p-md-4 mb-4 bg-body-tertiary">
                <h6 className="fw-bold mb-3">{group.title}</h6>
                <CRow className="g-3">
                  {group.fields.map((field) => {
                    const inputId = `page-text-${group.section}-${field.key}`
                    const value =
                      draft?.[group.section]?.[field.key] ??
                      DEFAULT_PAGE_TEXTS?.[group.section]?.[field.key] ??
                      ''
                    return (
                      <CCol xs={12} key={field.key}>
                        <CFormLabel htmlFor={inputId} className="fw-semibold">
                          {field.label}
                        </CFormLabel>
                        {field.type === 'textarea' ? (
                          <CFormTextarea
                            id={inputId}
                            rows={field.rows || 3}
                            maxLength={2000}
                            value={value}
                            onChange={(e) =>
                              handleFieldChange(group.section, field.key, e.target.value)
                            }
                            required
                          />
                        ) : (
                          <CFormInput
                            id={inputId}
                            maxLength={200}
                            value={value}
                            onChange={(e) =>
                              handleFieldChange(group.section, field.key, e.target.value)
                            }
                            required
                          />
                        )}
                      </CCol>
                    )
                  })}
                </CRow>
              </div>
            ))}

            <div className="d-flex justify-content-end gap-2">
              <CButton color="primary" type="submit" disabled={saving || resetting}>
                {saving ? (
                  <>
                    <CSpinner size="sm" className="me-2" /> Menyimpan...
                  </>
                ) : (
                  <>
                    <CIcon icon={cilSave} className="me-2" /> Simpan Perubahan
                  </>
                )}
              </CButton>
            </div>
          </CForm>
        </CCardBody>
      </CCard>

      {/* Modal Konfirmasi Reset */}
      <CModal visible={resetModalVisible} onClose={() => !resetting && setResetModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>Reset Teks Halaman ke Default</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <p className="mb-0">
            Apakah Anda yakin ingin mengembalikan seluruh teks penjelasan pada semua halaman ke teks
            default awal? Perubahan teks yang tersimpan saat ini akan ditimpa.
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="ghost"
            disabled={resetting}
            onClick={() => setResetModalVisible(false)}
          >
            Batal
          </CButton>
          <CButton color="warning" disabled={resetting} onClick={handleConfirmReset}>
            {resetting ? 'Mereset...' : 'Ya, Reset ke Default'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default TeksHalaman
