import libphonenumber from 'google-libphonenumber'

const { PhoneNumberUtil, PhoneNumberFormat } = libphonenumber
const phoneUtil = PhoneNumberUtil.getInstance()

export const DEFAULT_PHONE_COUNTRY = 'LK'
export const PHONE_ERROR = 'Invalid phone number'

// Region codes ('LK') that have phone metadata.
export const PHONE_REGIONS = new Set(phoneUtil.getSupportedRegions())

function parse(value) {
  try {
    return phoneUtil.parseAndKeepRawInput(value)
  } catch {
    return null
  }
}

// '' is "no number"; anything else must parse and be a valid number. Any parse error is invalid.
export function isValidPhone(value) {
  if (!value) return true
  const parsed = parse(value)
  try {
    return Boolean(parsed) && phoneUtil.isValidNumber(parsed)
  } catch {
    return false
  }
}

// '+94771234567' -> '+94 77 123 4567'; anything unparseable is shown as stored.
export function formatPhone(value) {
  if (!value) return value ?? ''
  const parsed = parse(value)
  return parsed ? phoneUtil.format(parsed, PhoneNumberFormat.INTERNATIONAL) : value
}
