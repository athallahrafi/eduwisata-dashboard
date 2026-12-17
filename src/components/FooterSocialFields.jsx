import React from 'react'
import {
  CCol,
  CFormInput,
  CFormLabel,
  CFormSwitch,
  CInputGroup,
  CInputGroupText,
  CRow,
} from '@coreui/react'
import {
  FOOTER_SOCIAL_BASE_URLS,
  FOOTER_SOCIAL_PLACEHOLDERS,
  buildSocialUrl,
  extractSocialHandle,
} from '../constants/footerSocialPlatforms'

const FooterSocialFields = ({
  items,
  idPrefix = 'footer-social',
  masterDisabled = false,
  onChangeItem,
}) => {
  return (
    <CRow className="g-3">
      {items.map((item) => {
        const isDisabled = masterDisabled || !item.enabled
        const baseUrl = item.baseUrl || FOOTER_SOCIAL_BASE_URLS[item.id] || 'https://'
        const handleValue = extractSocialHandle(item.id, item.username)
        const resolvedUrl = buildSocialUrl(item.id, handleValue)

        return (
          <CCol xs={12} key={item.id}>
            <div className="border rounded p-3 bg-body-tertiary">
              <CRow className="g-3 align-items-center">
                <CCol md={3}>
                  <CFormSwitch
                    id={`${idPrefix}-switch-${item.id}`}
                    label={<strong className="ms-1">{item.label}</strong>}
                    checked={Boolean(item.enabled)}
                    disabled={masterDisabled}
                    onChange={(e) => onChangeItem(item.id, { enabled: e.target.checked })}
                  />
                </CCol>
                <CCol md={9}>
                  <CFormLabel
                    htmlFor={`${idPrefix}-user-${item.id}`}
                    className="small fw-semibold mb-1"
                  >
                    Username (URL Dasar Tetap)
                  </CFormLabel>
                  <CInputGroup size="sm">
                    <CInputGroupText className="font-monospace text-body-secondary">
                      {baseUrl}
                    </CInputGroupText>
                    <CFormInput
                      id={`${idPrefix}-user-${item.id}`}
                      value={handleValue}
                      disabled={isDisabled}
                      placeholder={FOOTER_SOCIAL_PLACEHOLDERS[item.id] || 'username'}
                      onChange={(e) => {
                        const cleanHandle = extractSocialHandle(item.id, e.target.value)
                        onChangeItem(item.id, {
                          username: cleanHandle,
                          url: buildSocialUrl(item.id, cleanHandle),
                        })
                      }}
                      required={!isDisabled}
                    />
                  </CInputGroup>
                  <div className="form-text mt-1">
                    {item.enabled && !masterDisabled ? (
                      <>
                        Link otomatis: <code>{resolvedUrl}</code>
                      </>
                    ) : (
                      'Platform dinonaktifkan dan tidak tampil di footer.'
                    )}
                  </div>
                </CCol>
              </CRow>
            </div>
          </CCol>
        )
      })}
    </CRow>
  )
}

export default FooterSocialFields
