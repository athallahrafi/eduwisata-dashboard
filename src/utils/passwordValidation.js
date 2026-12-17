export const PASSWORD_HINT_TEXT =
  'Minimal 10 karakter, mengandung huruf besar, huruf kecil, dan angka.'

/**
 * Validate password strength matching backend passwordPolicy.js rules.
 * Returns an Indonesian error string if invalid, or empty string if valid.
 */
export const validateStrongPassword = (password = '') => {
  if (password.length < 10) return 'Password minimal 10 karakter.'
  if (password.length > 100) return 'Password maksimal 100 karakter.'
  if (!/[a-z]/.test(password)) return 'Password harus mengandung minimal 1 huruf kecil.'
  if (!/[A-Z]/.test(password)) return 'Password harus mengandung minimal 1 huruf besar.'
  if (!/[0-9]/.test(password)) return 'Password harus mengandung minimal 1 angka.'
  return ''
}
