/**
 * RESTful API Client for Eduwisata Belik Ayu Backend
 *
 * Parses Google JSON Style Guide responses ({ apiVersion, data } / { apiVersion, error }).
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:5000/api/v1'

export const TOKEN_STORAGE_KEY = 'eduwisata_cms_token'

export class ApiClientError extends Error {
  constructor({ code = 500, status = 'INTERNAL', message = 'Terjadi kesalahan.', errors = [] }) {
    super(message)
    this.name = 'ApiClientError'
    this.code = code
    this.status = status
    this.errors = errors
  }
}

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export const setStoredToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage failures
  }
}

export const formatApiErrorMessage = (err, fallback = 'Permintaan gagal diproses.') => {
  if (!err) return fallback
  if (Array.isArray(err.errors) && err.errors.length > 0) {
    const details = err.errors
      .map((item) => item.message)
      .filter(Boolean)
      .join(' ')
    if (details) return `${err.message} (${details})`
  }
  return err.message || fallback
}

let unauthorizedListener = null
export const onUnauthorized = (listener) => {
  unauthorizedListener = listener
}

export const apiRequest = async (
  path,
  { method = 'GET', body, headers = {}, isFormData = false } = {},
) => {
  const token = getStoredToken()
  const requestHeaders = { ...headers }

  if (!isFormData && body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
  }
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiClientError({
      code: 0,
      status: 'UNAVAILABLE',
      message: 'Tidak dapat terhubung ke server backend. Pastikan server API berjalan.',
    })
  }

  let json = null
  try {
    json = await response.json()
  } catch {
    json = null
  }

  if (!response.ok || json?.error) {
    const errObj = json?.error || {}
    if (response.status === 401 && unauthorizedListener) {
      unauthorizedListener()
    }
    throw new ApiClientError({
      code: errObj.code || response.status,
      status: errObj.status || 'INTERNAL',
      message: errObj.message || `HTTP Error ${response.status}`,
      errors: Array.isArray(errObj.errors) ? errObj.errors : [],
    })
  }

  return json?.data
}
