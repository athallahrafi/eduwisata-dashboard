import React, { useState } from 'react'
import PropTypes from 'prop-types'
import { OUTLET_BRAND_MAP } from '../utils/outletHelpers'

const BrandGlyph = ({ brand }) => {
  switch (brand) {
    case 'shopee':
      return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M8.5 8V6.8a3.5 3.5 0 0 1 7 0V8"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="4.5" y="8" width="15" height="12.5" rx="2.5" fill="#fff" fillOpacity="0.2" />
          <path
            d="M14.3 11.7c-.4-.6-1.2-1-2.2-1-1.3 0-2.2.6-2.2 1.5 0 2.1 4.6 1 4.6 3.5 0 1.2-1.1 2-2.6 2-1.3 0-2.2-.5-2.7-1.3"
            stroke="#fff"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'tokopedia':
      return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M8 8.5V7a4 4 0 0 1 8 0v1.5"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="4.5" y="8.5" width="15" height="11.5" rx="3" stroke="#fff" strokeWidth="1.9" />
          <circle cx="9.6" cy="14" r="1.4" fill="#fff" />
          <circle cx="14.4" cy="14" r="1.4" fill="#fff" />
        </svg>
      )
    case 'tiktok_shop':
      return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M14 4v9.2a3.3 3.3 0 1 1-2.5-3.2"
            stroke="#fff"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 6.5c.8 1.9 2.3 3.1 4.5 3.3"
            stroke="#25f4ee"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'blibli':
      return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M6.5 9.5a5.5 5.5 0 0 1 11 0v5a5.5 5.5 0 0 1-11 0v-5z"
            stroke="#fff"
            strokeWidth="2"
          />
          <circle cx="10.2" cy="12" r="1.2" fill="#fff" />
          <circle cx="13.8" cy="12" r="1.2" fill="#fff" />
        </svg>
      )
    case 'lazada':
      return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M12 19.5s-7-4.4-7-9.6A4 4 0 0 1 12 7a4 4 0 0 1 7 2.9c0 5.2-7 9.6-7 9.6z"
            fill="#f57224"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'bukalapak':
      return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M8.5 6h4.2a2.6 2.6 0 0 1 0 5.2H8.5V6zm0 5.2h4.9a2.9 2.9 0 0 1 0 5.8H8.5v-5.8z"
            stroke="#fff"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5z"
            stroke="#fff"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'offline_store':
      return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M4 9.5L5.8 5h12.4L20 9.5M5 9.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5M9.5 20v-5.5h5V20"
            stroke="#fff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'custom':
    default:
      return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M6.5 7.5L5 19h14l-1.5-11.5h-11zM9 7.5V6a3 3 0 0 1 6 0v1.5"
            stroke="#fff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

BrandGlyph.propTypes = {
  brand: PropTypes.string,
}

const OutletBrandIcon = ({ brand = 'custom', logoUrl = '', size = 24, name = '' }) => {
  const [imgFailed, setImgFailed] = useState(false)
  const preset = OUTLET_BRAND_MAP[brand] || OUTLET_BRAND_MAP.custom
  const showImage = Boolean(logoUrl && logoUrl.trim() && !imgFailed)

  if (showImage) {
    return (
      <img
        src={logoUrl}
        alt={name ? `Logo ${name}` : preset.label}
        onError={() => setImgFailed(true)}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          objectFit: 'contain',
          borderRadius: '6px',
          background: '#fff',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          flexShrink: 0,
        }}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '6px',
        backgroundColor: preset.color,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <BrandGlyph brand={preset.id} />
    </span>
  )
}

OutletBrandIcon.propTypes = {
  brand: PropTypes.string,
  logoUrl: PropTypes.string,
  size: PropTypes.number,
  name: PropTypes.string,
}

export default OutletBrandIcon
