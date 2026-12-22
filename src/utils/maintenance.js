const TRUTHY_VALUES = new Set(['true', '1', 'yes', 'on'])

export function parseEnvBoolean(raw) {
  if (typeof raw === 'boolean') return raw
  const normalized = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
  return TRUTHY_VALUES.has(normalized)
}

export function getEnvMaintenanceConfig(envObj = import.meta.env) {
  return {
    enabled: parseEnvBoolean(envObj?.VITE_MAINTENANCE_MODE),
    message:
      typeof envObj?.VITE_MAINTENANCE_MESSAGE === 'string'
        ? envObj.VITE_MAINTENANCE_MESSAGE.trim()
        : '',
    estimate:
      typeof envObj?.VITE_MAINTENANCE_ESTIMATE === 'string'
        ? envObj.VITE_MAINTENANCE_ESTIMATE.trim()
        : '',
  }
}

export function isMaintenanceErrorPayload(httpStatus, json) {
  if (httpStatus !== 503) return false
  const errorObj = json?.error
  if (!errorObj) return true
  if (errorObj.status === 'UNAVAILABLE') return true
  if (
    Array.isArray(errorObj.errors) &&
    errorObj.errors.some((item) => item?.reason === 'maintenance')
  ) {
    return true
  }
  return false
}

export function extractMaintenanceInfo(json) {
  const errorObj = json?.error || {}
  const errors = Array.isArray(errorObj.errors) ? errorObj.errors : []
  const withEstimate = errors.find(
    (item) => typeof item?.estimate === 'string' && item.estimate.trim(),
  )
  return {
    message: typeof errorObj.message === 'string' ? errorObj.message.trim() : '',
    estimate: withEstimate ? withEstimate.estimate.trim() : '',
  }
}
