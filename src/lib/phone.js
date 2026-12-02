import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from 'libphonenumber-js/min'

export const DEFAULT_PHONE_COUNTRY = 'LK'
export const PHONE_ERROR = 'Enter a valid phone number for the selected country'

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

export const DIAL_CODE_OPTIONS = getCountries()
  .map((code) => {
    const dial = `+${getCountryCallingCode(code)}`
    return { value: code, dial, label: `${regionNames.of(code) ?? code} (${dial})` }
  })
  .sort((a, b) => a.label.localeCompare(b.label))

export const isDialCountry = (code) => DIAL_CODE_OPTIONS.some((o) => o.value === code)

const parse = (value, country) => (value ? parsePhoneNumberFromString(value, country) : undefined)

// '' is "no number"; anything else must be a valid international number.
export const isValidPhone = (value) => !value || Boolean(parse(value)?.isValid())

// The number typed for `country` as E.164 (invalid input still yields a +number so validation can flag it).
export function toE164(country, national) {
  const text = national.trim()
  if (!text) return ''
  return parse(text, country)?.number ?? `+${getCountryCallingCode(country)}${text.replace(/\D/g, '')}`
}

// Splits a stored number into the picker's country and the national part.
export function splitPhone(value, fallbackCountry = DEFAULT_PHONE_COUNTRY) {
  const parsed = parse(value)
  if (!parsed) return { country: fallbackCountry, national: value ?? '' }
  return { country: parsed.country ?? fallbackCountry, national: parsed.formatNational() }
}

// '+94771234567' -> '+94 77 123 4567'; anything unparseable is shown as stored.
export const formatPhone = (value) => parse(value)?.formatInternational() ?? value ?? ''
