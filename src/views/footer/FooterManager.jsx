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
  CFormSwitch,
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
import { cilColumns, cilHistory, cilPlus, cilReload, cilSave, cilTrash } from '@coreui/icons'
import { DEFAULT_PAGE_TEXTS } from '../../constants/defaultPageTexts'
import {
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_FOOTER_SOCIALS,
  buildSocialUrl,
  extractSocialHandle,
} from '../../constants/footerSocialPlatforms'
import FooterSocialFields from '../../components/FooterSocialFields'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { formatApiErrorMessage } from '../../services/apiClient'

const DEFAULT_SOCIALS = DEFAULT_FOOTER_SOCIALS
const DEFAULT_CONFIG = DEFAULT_FOOTER_CONFIG

const FooterManager = () => {
  const confirm = useConfirm()
  const {
    pageTexts,
    footerSocials,
    footerConfig,
    loading,
    error: cmsError,
    refreshAll,
    updatePageTexts,
    updateFooterSocials,
    resetFooterSocials,
  } = useCms()

  const [textDraft, setTextDraft] = useState(null)
  const [configDraft, setConfigDraft] = useState(null)
  const [socialsDraft, setSocialsDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [resetModalVisible, setResetModalVisible] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const isDirty = Boolean(textDraft || configDraft || socialsDraft)
  useUnsavedChanges(
    isDirty,
    'Anda memiliki perubahan pengaturan Footer yang belum disimpan. Jika meninggalkan atau memuat ulang halaman, isi field form akan hilang. Apakah Anda yakin?',
  )

  const activeFooterTexts = useMemo(
    () => ({
      tagline:
        textDraft?.tagline ?? pageTexts?.footer?.tagline ?? DEFAULT_PAGE_TEXTS.footer.tagline,
      contactInfo:
        textDraft?.contactInfo ??
        pageTexts?.footer?.contactInfo ??
        DEFAULT_PAGE_TEXTS.footer.contactInfo,
    }),
    [textDraft, pageTexts],
  )

  const activeConfig = useMemo(() => {
    const base = footerConfig || DEFAULT_CONFIG
    return {
      ...DEFAULT_CONFIG,
      ...base,
      ...(configDraft || {}),
      navLinks: configDraft?.navLinks || base.navLinks || DEFAULT_CONFIG.navLinks,
      bottomLinks: configDraft?.bottomLinks || base.bottomLinks || DEFAULT_CONFIG.bottomLinks,
    }
  }, [footerConfig, configDraft])

  const activeSocials = useMemo(() => {
    if (socialsDraft) return socialsDraft
    return Array.isArray(footerSocials) && footerSocials.length > 0
      ? footerSocials
      : DEFAULT_SOCIALS
  }, [socialsDraft, footerSocials])

  const patchConfig = (patch) => {
    setConfigDraft((prev) => ({
      ...(prev || activeConfig),
      ...patch,
    }))
  }

  const handleLinkChange = (listKey, index, field, value) => {
    const nextList = [...activeConfig[listKey]]
    nextList[index] = { ...nextList[index], [field]: value }
    patchConfig({ [listKey]: nextList })
  }

  const handleAddLink = (listKey) => {
    if (activeConfig[listKey].length >= 8) return
    patchConfig({
      [listKey]: [...activeConfig[listKey], { label: 'Tautan Baru', to: '/' }],
    })
  }

  const handleRemoveLink = (listKey, index) => {
    if (activeConfig[listKey].length <= 1) return
    patchConfig({
      [listKey]: activeConfig[listKey].filter((_, idx) => idx !== index),
    })
  }

  const handleSocialChange = (id, patch) => {
    setSocialsDraft((prev) => {
      const base = prev || activeSocials
      return base.map((item) => (item.id === id ? { ...item, ...patch } : item))
    })
  }

  const handleReload = async () => {
    if (isDirty) {
      const confirmed = await confirm({
        title: 'Konfirmasi Muat Ulang Pengaturan Footer',
        message:
          'Apakah Anda yakin ingin memuat ulang data? Reload akan menghapus isi field form footer yang belum disimpan.',
        confirmText: 'Ya, Muat Ulang',
        cancelText: 'Batal',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setTextDraft(null)
    setConfigDraft(null)
    setSocialsDraft(null)
    await refreshAll()
  }

  const handleSaveAll = async (e) => {
    e.preventDefault()
    const confirmed = await confirm({
      title: 'Konfirmasi Simpan Pengaturan Footer',
      message:
        'Apakah Anda yakin ingin menyimpan seluruh perubahan konten, tautan, dan sosial media pada Footer website?',
      confirmText: 'Ya, Simpan Footer',
      cancelText: 'Batal',
      confirmColor: 'primary',
    })
    if (!confirmed) return

    setSaving(true)
    setFeedback(null)

    try {
      const cleanItems = activeSocials.map((item) => {
        const cleanHandle = extractSocialHandle(item.id, item.username).trim() || item.label
        return {
          id: item.id,
          username: cleanHandle,
          url: buildSocialUrl(item.id, cleanHandle),
          enabled: Boolean(item.enabled),
        }
      })

      const cleanConfig = {
        brandSubtitle: activeConfig.brandSubtitle.trim() || DEFAULT_CONFIG.brandSubtitle,
        navTitle: activeConfig.navTitle.trim() || DEFAULT_CONFIG.navTitle,
        navLinks: activeConfig.navLinks
          .filter((l) => l.label.trim() && l.to.trim())
          .map((l) => ({ label: l.label.trim(), to: l.to.trim() })),
        visitTitle: activeConfig.visitTitle.trim() || DEFAULT_CONFIG.visitTitle,
        visitAddress: activeConfig.visitAddress.trim(),
        visitHours: activeConfig.visitHours.trim(),
        visitCtaLabel: activeConfig.visitCtaLabel.trim() || DEFAULT_CONFIG.visitCtaLabel,
        socialTitle: activeConfig.socialTitle.trim() || DEFAULT_CONFIG.socialTitle,
        showSocials: Boolean(activeConfig.showSocials),
        copyrightText: activeConfig.copyrightText.trim() || DEFAULT_CONFIG.copyrightText,
        bottomLinks: activeConfig.bottomLinks
          .filter((l) => l.label.trim() && l.to.trim())
          .map((l) => ({ label: l.label.trim(), to: l.to.trim() })),
      }

      await Promise.all([
        updatePageTexts({
          footer: {
            tagline: activeFooterTexts.tagline.trim() || DEFAULT_PAGE_TEXTS.footer.tagline,
            contactInfo:
              activeFooterTexts.contactInfo.trim() || DEFAULT_PAGE_TEXTS.footer.contactInfo,
          },
        }),
        updateFooterSocials({
          items: cleanItems,
          config: cleanConfig,
        }),
      ])

      setTextDraft(null)
      setConfigDraft(null)
      setSocialsDraft(null)
      setFeedback({
        color: 'success',
        text: 'Seluruh isi dan pengaturan sosial media Footer berhasil disimpan.',
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menyimpan pengaturan Footer.'),
      })
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmReset = async () => {
    setResetting(true)
    setFeedback(null)
    try {
      await Promise.all([
        resetFooterSocials(),
        updatePageTexts({
          footer: {
            tagline: DEFAULT_PAGE_TEXTS.footer.tagline,
            contactInfo: DEFAULT_PAGE_TEXTS.footer.contactInfo,
          },
        }),
      ])
      setTextDraft(null)
      setConfigDraft(null)
      setSocialsDraft(null)
      setResetModalVisible(false)
      setFeedback({
        color: 'info',
        text: 'Seluruh pengaturan Footer telah dikembalikan ke default.',
      })
    } catch (err) {
      setResetModalVisible(false)
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mereset pengaturan Footer.'),
      })
    } finally {
      setResetting(false)
    }
  }

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={7}>
          <h3 className="mb-1">Pengaturan Footer Website</h3>
          <p className="text-body-secondary mb-0">
            Kelola seluruh konten, tautan navigasi, informasi kunjungan, serta username sosial media
            yang tampil pada footer <code>eduwisata-page</code>.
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
        <CAlert color="danger" className="mb-3">
          {cmsError}
        </CAlert>
      )}

      {feedback && (
        <CAlert
          color={feedback.color}
          dismissible
          onClose={() => setFeedback(null)}
          className="mb-3"
        >
          {feedback.text}
        </CAlert>
      )}

      <CForm onSubmit={handleSaveAll}>
        {/* 1. Identitas & Hak Cipta */}
        <CCard className="mb-4">
          <CCardHeader className="d-flex align-items-center gap-2">
            <CIcon icon={cilColumns} />
            <strong>Kolom 1: Identitas Brand &amp; Bar Hak Cipta</strong>
          </CCardHeader>
          <CCardBody>
            <CRow className="g-3">
              <CCol md={6}>
                <CFormLabel htmlFor="footer-brand-sub">Sub-judul Brand</CFormLabel>
                <CFormInput
                  id="footer-brand-sub"
                  value={activeConfig.brandSubtitle}
                  onChange={(e) => patchConfig({ brandSubtitle: e.target.value })}
                  required
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel htmlFor="footer-hours-pill">Badge Jam Layanan (Kolom Brand)</CFormLabel>
                <CFormInput
                  id="footer-hours-pill"
                  value={activeFooterTexts.contactInfo}
                  onChange={(e) =>
                    setTextDraft({ ...activeFooterTexts, contactInfo: e.target.value })
                  }
                  required
                />
              </CCol>
              <CCol xs={12}>
                <CFormLabel htmlFor="footer-tagline">Tagline Singkat Brand</CFormLabel>
                <CFormTextarea
                  id="footer-tagline"
                  rows={2}
                  value={activeFooterTexts.tagline}
                  onChange={(e) => setTextDraft({ ...activeFooterTexts, tagline: e.target.value })}
                  required
                />
              </CCol>
              <CCol xs={12}>
                <CFormLabel htmlFor="footer-copyright">Teks Hak Cipta Bawah</CFormLabel>
                <CFormInput
                  id="footer-copyright"
                  value={activeConfig.copyrightText}
                  onChange={(e) => patchConfig({ copyrightText: e.target.value })}
                  required
                />
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        {/* 2. Kolom Navigasi & Tautan Bawah */}
        <CCard className="mb-4">
          <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <strong>Kolom 2: Navigasi Footer &amp; Tautan Utility Bawah</strong>
          </CCardHeader>
          <CCardBody>
            <CRow className="g-4">
              <CCol lg={7}>
                <div className="mb-3">
                  <CFormLabel htmlFor="footer-nav-title">Judul Kolom Navigasi</CFormLabel>
                  <CFormInput
                    id="footer-nav-title"
                    value={activeConfig.navTitle}
                    onChange={(e) => patchConfig({ navTitle: e.target.value })}
                    required
                  />
                </div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold">Daftar Tautan Navigasi</span>
                  <CButton
                    type="button"
                    color="secondary"
                    variant="outline"
                    size="sm"
                    disabled={activeConfig.navLinks.length >= 8}
                    onClick={() => handleAddLink('navLinks')}
                  >
                    <CIcon icon={cilPlus} className="me-1" />
                    Tambah Tautan
                  </CButton>
                </div>
                {activeConfig.navLinks.map((link, idx) => (
                  <div key={idx} className="d-flex gap-2 align-items-center mb-2">
                    <CFormInput
                      size="sm"
                      placeholder="Label menu"
                      value={link.label}
                      onChange={(e) => handleLinkChange('navLinks', idx, 'label', e.target.value)}
                      required
                    />
                    <CFormInput
                      size="sm"
                      placeholder="/rute atau https://..."
                      value={link.to}
                      onChange={(e) => handleLinkChange('navLinks', idx, 'to', e.target.value)}
                      required
                    />
                    <CButton
                      type="button"
                      color="danger"
                      variant="outline"
                      size="sm"
                      disabled={activeConfig.navLinks.length <= 1}
                      onClick={() => handleRemoveLink('navLinks', idx)}
                    >
                      <CIcon icon={cilTrash} />
                    </CButton>
                  </div>
                ))}
              </CCol>

              <CCol lg={5}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold">Tautan Kanan Bawah (Utility Bar)</span>
                  <CButton
                    type="button"
                    color="secondary"
                    variant="outline"
                    size="sm"
                    disabled={activeConfig.bottomLinks.length >= 6}
                    onClick={() => handleAddLink('bottomLinks')}
                  >
                    <CIcon icon={cilPlus} className="me-1" />
                    Tambah
                  </CButton>
                </div>
                {activeConfig.bottomLinks.map((link, idx) => (
                  <div key={idx} className="d-flex gap-2 align-items-center mb-2">
                    <CFormInput
                      size="sm"
                      placeholder="Label"
                      value={link.label}
                      onChange={(e) =>
                        handleLinkChange('bottomLinks', idx, 'label', e.target.value)
                      }
                      required
                    />
                    <CFormInput
                      size="sm"
                      placeholder="/rute"
                      value={link.to}
                      onChange={(e) => handleLinkChange('bottomLinks', idx, 'to', e.target.value)}
                      required
                    />
                    <CButton
                      type="button"
                      color="danger"
                      variant="outline"
                      size="sm"
                      disabled={activeConfig.bottomLinks.length <= 1}
                      onClick={() => handleRemoveLink('bottomLinks', idx)}
                    >
                      <CIcon icon={cilTrash} />
                    </CButton>
                  </div>
                ))}
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        {/* 3. Kolom Kunjungan & Alamat */}
        <CCard className="mb-4">
          <CCardHeader>
            <strong>Kolom 3: Informasi Kunjungan &amp; Alamat</strong>
          </CCardHeader>
          <CCardBody>
            <CRow className="g-3">
              <CCol md={6}>
                <CFormLabel htmlFor="footer-visit-title">Judul Kolom Kunjungan</CFormLabel>
                <CFormInput
                  id="footer-visit-title"
                  value={activeConfig.visitTitle}
                  onChange={(e) => patchConfig({ visitTitle: e.target.value })}
                  required
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel htmlFor="footer-visit-cta">Teks Link Peta &amp; Panduan</CFormLabel>
                <CFormInput
                  id="footer-visit-cta"
                  value={activeConfig.visitCtaLabel}
                  onChange={(e) => patchConfig({ visitCtaLabel: e.target.value })}
                  required
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel htmlFor="footer-visit-address">
                  Alamat Singkat (Kosongkan untuk pakai Teks Halaman Alamat)
                </CFormLabel>
                <CFormTextarea
                  id="footer-visit-address"
                  rows={2}
                  value={activeConfig.visitAddress}
                  onChange={(e) => patchConfig({ visitAddress: e.target.value })}
                  placeholder={
                    pageTexts?.address?.detailLocation || DEFAULT_PAGE_TEXTS.address.detailLocation
                  }
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel htmlFor="footer-visit-hours">
                  Jam Operasional (Kosongkan untuk pakai Teks Halaman Alamat)
                </CFormLabel>
                <CFormTextarea
                  id="footer-visit-hours"
                  rows={2}
                  value={activeConfig.visitHours}
                  onChange={(e) => patchConfig({ visitHours: e.target.value })}
                  placeholder={
                    pageTexts?.address?.detailHours || DEFAULT_PAGE_TEXTS.address.detailHours
                  }
                />
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        {/* 4. Kolom Sosial Media (Username & Switch Aktif/Nonaktif) */}
        <CCard className="mb-4">
          <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <strong>Kolom 4: Sosial Media Footer (Username Text)</strong>
              <div className="small text-body-secondary">
                Menampilkan akun sosial media berupa teks username dan dapat dinonaktifkan per
                platform atau seluruh bagian.
              </div>
            </div>
            <CFormSwitch
              id="footer-show-socials-master"
              label={<strong>Tampilkan Kolom Sosial Media</strong>}
              checked={Boolean(activeConfig.showSocials)}
              onChange={(e) => patchConfig({ showSocials: e.target.checked })}
            />
          </CCardHeader>
          <CCardBody>
            <div className="mb-3" style={{ maxWidth: '340px' }}>
              <CFormLabel htmlFor="footer-social-title">Judul Kolom Sosial Media</CFormLabel>
              <CFormInput
                id="footer-social-title"
                value={activeConfig.socialTitle}
                disabled={!activeConfig.showSocials}
                onChange={(e) => patchConfig({ socialTitle: e.target.value })}
                required={activeConfig.showSocials}
              />
            </div>

            <FooterSocialFields
              items={activeSocials}
              idPrefix="fm-social"
              masterDisabled={!activeConfig.showSocials}
              onChangeItem={handleSocialChange}
            />
          </CCardBody>
        </CCard>

        <div className="d-flex justify-content-end mb-4">
          <CButton type="submit" color="primary" size="lg" disabled={saving || resetting}>
            {saving ? (
              <>
                <CSpinner size="sm" className="me-2" /> Menyimpan Pengaturan Footer...
              </>
            ) : (
              <>
                <CIcon icon={cilSave} className="me-2" /> Simpan Seluruh Isi Footer
              </>
            )}
          </CButton>
        </div>
      </CForm>

      {/* Modal Reset Default */}
      <CModal visible={resetModalVisible} onClose={() => !resetting && setResetModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>Reset Pengaturan Footer ke Default</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Seluruh isi footer (tagline, tautan navigasi, informasi kunjungan, dan daftar username
          sosial media) akan dikembalikan ke pengaturan default. Lanjutkan?
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="outline"
            disabled={resetting}
            onClick={() => setResetModalVisible(false)}
          >
            Batal
          </CButton>
          <CButton color="warning" disabled={resetting} onClick={handleConfirmReset}>
            {resetting ? 'Mereset...' : 'Ya, Reset Footer'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default FooterManager
