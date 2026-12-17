import React from 'react'
import PropTypes from 'prop-types'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormSwitch,
  CFormTextarea,
  CRow,
} from '@coreui/react'
import {
  BLOOM_STATUS_OPTIONS,
  CARE_DIFFICULTY_OPTIONS,
  FLOWER_COLOR_OPTIONS,
  FLOWER_PATTERN_OPTIONS,
  GROWTH_STAGE_OPTIONS,
  HONEY_COLOR_OPTIONS,
  HONEY_PACKAGE_TYPE_OPTIONS,
  HONEY_TASTE_OPTIONS,
  LIGHT_REQUIREMENT_OPTIONS,
  ORCHID_TYPE_OPTIONS,
} from '../constants/productAttributeOptions'

const ProductSpecificAttributesCard = ({
  categoryType,
  orchidData,
  honeyData,
  onOrchidChange,
  onHoneyChange,
}) => {
  if (categoryType === 'anggrek') {
    return (
      <CCard className="mb-4 border-success">
        <CCardHeader className="fw-semibold bg-success-subtle text-success-emphasis">
          Spesifikasi Produk Anggrek
        </CCardHeader>
        <CCardBody>
          <CRow className="g-3">
            <CCol md={6}>
              <CFormLabel htmlFor="orchid-local-name">
                Nama Umum / Lokal <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="orchid-local-name"
                maxLength={120}
                placeholder="Misal: Anggrek Bulan Putih"
                value={orchidData.localName}
                onChange={(e) => onOrchidChange({ localName: e.target.value })}
                required
              />
            </CCol>
            <CCol md={6}>
              <CFormLabel htmlFor="orchid-scientific-name">Nama Ilmiah (Opsional)</CFormLabel>
              <CFormInput
                id="orchid-scientific-name"
                maxLength={160}
                placeholder="Misal: Phalaenopsis amabilis"
                value={orchidData.scientificName}
                onChange={(e) => onOrchidChange({ scientificName: e.target.value })}
              />
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="orchid-type">
                Tipe Anggrek <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="orchid-type"
                value={orchidData.orchidType}
                onChange={(e) => onOrchidChange({ orchidType: e.target.value })}
              >
                {ORCHID_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="orchid-color">
                Warna Bunga <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="orchid-color"
                value={orchidData.flowerColor}
                onChange={(e) => onOrchidChange({ flowerColor: e.target.value })}
              >
                {FLOWER_COLOR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="orchid-pattern">
                Corak Bunga <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="orchid-pattern"
                value={orchidData.flowerPattern}
                onChange={(e) => onOrchidChange({ flowerPattern: e.target.value })}
              >
                {FLOWER_PATTERN_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="orchid-stage">
                Fase Pertumbuhan <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="orchid-stage"
                value={orchidData.growthStage}
                onChange={(e) => onOrchidChange({ growthStage: e.target.value })}
              >
                {GROWTH_STAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="orchid-bloom">
                Status Bunga <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="orchid-bloom"
                value={orchidData.bloomStatus}
                onChange={(e) => onOrchidChange({ bloomStatus: e.target.value })}
              >
                {BLOOM_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="orchid-pot">
                Ukuran Pot <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="orchid-pot"
                maxLength={60}
                placeholder="Misal: Pot 12 cm"
                value={orchidData.potSize}
                onChange={(e) => onOrchidChange({ potSize: e.target.value })}
                required
              />
            </CCol>
            <CCol md={6}>
              <CFormLabel htmlFor="orchid-difficulty">
                Tingkat Kesulitan Perawatan <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="orchid-difficulty"
                value={orchidData.careDifficulty}
                onChange={(e) => onOrchidChange({ careDifficulty: e.target.value })}
              >
                {CARE_DIFFICULTY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol md={6}>
              <CFormLabel htmlFor="orchid-light">
                Kebutuhan Cahaya <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="orchid-light"
                value={orchidData.lightRequirement}
                onChange={(e) => onOrchidChange({ lightRequirement: e.target.value })}
              >
                {LIGHT_REQUIREMENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol xs={12}>
              <CFormLabel htmlFor="orchid-notes">Catatan Perawatan Singkat (Opsional)</CFormLabel>
              <CFormTextarea
                id="orchid-notes"
                rows={2}
                maxLength={2000}
                placeholder="Tips penyiraman, media tanam, atau penempatan cahaya..."
                value={orchidData.careNotes}
                onChange={(e) => onOrchidChange({ careNotes: e.target.value })}
              />
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>
    )
  }

  if (categoryType === 'madu_lanceng') {
    return (
      <CCard className="mb-4 border-warning">
        <CCardHeader className="fw-semibold bg-warning-subtle text-warning-emphasis">
          Spesifikasi Produk Madu Lanceng
        </CCardHeader>
        <CCardBody>
          <CRow className="g-3">
            <CCol md={6}>
              <CFormLabel htmlFor="honey-bee">
                Spesies Lebah <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="honey-bee"
                maxLength={120}
                placeholder="Misal: Heterotrigona itama"
                value={honeyData.beeSpecies}
                onChange={(e) => onHoneyChange({ beeSpecies: e.target.value })}
                required
              />
            </CCol>
            <CCol md={6}>
              <CFormLabel htmlFor="honey-nectar">
                Sumber Nektar <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="honey-nectar"
                maxLength={120}
                placeholder="Misal: Multiflora Kelengkeng & Kopi"
                value={honeyData.nectarSource}
                onChange={(e) => onHoneyChange({ nectarSource: e.target.value })}
                required
              />
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="honey-color">
                Warna Madu <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="honey-color"
                value={honeyData.color}
                onChange={(e) => onHoneyChange({ color: e.target.value })}
              >
                {HONEY_COLOR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="honey-taste">
                Profil Rasa <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="honey-taste"
                value={honeyData.taste}
                onChange={(e) => onHoneyChange({ taste: e.target.value })}
              >
                {HONEY_TASTE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="honey-pack-type">
                Jenis Kemasan <span className="text-danger">*</span>
              </CFormLabel>
              <CFormSelect
                id="honey-pack-type"
                value={honeyData.packageType}
                onChange={(e) => onHoneyChange({ packageType: e.target.value })}
              >
                {HONEY_PACKAGE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="honey-volume">
                Volume Kemasan (ml) <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="honey-volume"
                type="number"
                min="1"
                value={honeyData.packageVolumeMl}
                onChange={(e) => onHoneyChange({ packageVolumeMl: e.target.value })}
                required
              />
            </CCol>
            <CCol md={8}>
              <CFormLabel htmlFor="honey-origin">
                Asal Kebun / Lokasi Panen <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="honey-origin"
                maxLength={160}
                placeholder="Misal: Kebun Belik Ayu, Gunungkidul"
                value={honeyData.originLocation}
                onChange={(e) => onHoneyChange({ originLocation: e.target.value })}
                required
              />
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="honey-harvest">Tanggal Panen (Opsional)</CFormLabel>
              <CFormInput
                id="honey-harvest"
                type="date"
                value={honeyData.harvestDate}
                onChange={(e) => onHoneyChange({ harvestDate: e.target.value })}
              />
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="honey-expiry">
                Kedaluwarsa / Best Before <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="honey-expiry"
                type="date"
                value={honeyData.expiryDate}
                onChange={(e) => onHoneyChange({ expiryDate: e.target.value })}
                required
              />
            </CCol>
            <CCol md={4}>
              <CFormLabel htmlFor="honey-pirt">No. PIRT / BPOM (Opsional)</CFormLabel>
              <CFormInput
                id="honey-pirt"
                maxLength={80}
                placeholder="Misal: P-IRT 2093403..."
                value={honeyData.pirtNumber}
                onChange={(e) => onHoneyChange({ pirtNumber: e.target.value })}
              />
            </CCol>
            <CCol xs={12}>
              <CFormSwitch
                id="honey-halal"
                label="Tersertifikasi Halal"
                checked={Boolean(honeyData.halalStatus)}
                onChange={(e) => onHoneyChange({ halalStatus: e.target.checked })}
              />
            </CCol>
            <CCol xs={12}>
              <CFormLabel htmlFor="honey-usage">
                Aturan Pakai &amp; Peringatan Konsumsi (Opsional)
              </CFormLabel>
              <CFormTextarea
                id="honey-usage"
                rows={2}
                maxLength={2000}
                placeholder="Misal: Simpan di suhu ruang. Tidak dianjurkan untuk bayi di bawah 1 tahun."
                value={honeyData.usageNote}
                onChange={(e) => onHoneyChange({ usageNote: e.target.value })}
              />
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>
    )
  }

  return null
}

ProductSpecificAttributesCard.propTypes = {
  categoryType: PropTypes.string,
  orchidData: PropTypes.object.isRequired,
  honeyData: PropTypes.object.isRequired,
  onOrchidChange: PropTypes.func.isRequired,
  onHoneyChange: PropTypes.func.isRequired,
}

export default ProductSpecificAttributesCard
