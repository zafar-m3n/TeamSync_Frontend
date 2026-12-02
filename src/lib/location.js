import countryList from 'react-select-country-list'
import { getCountryCallingCode, isSupportedCountry, parsePhoneNumberFromString } from 'libphonenumber-js/min'

// Countries: ISO 3166-1 alpha-2 codes that also have a dial code (the backend accepts the same).
const countries = countryList()

export const COUNTRY_OPTIONS = countries.getData().filter((c) => isSupportedCountry(c.value))

const COUNTRY_CODES = new Set(COUNTRY_OPTIONS.map((c) => c.value))

export const isCountryCode = (code) => COUNTRY_CODES.has(code)

// 'LK' -> 'Sri Lanka'; an unknown value is shown as stored.
export const countryName = (code) => (code && countries.getLabel(code)) || code || ''

// Phones
export const DEFAULT_PHONE_COUNTRY = 'LK'
export const PHONE_ERROR = 'Enter a valid phone number for the selected country'

export const DIAL_CODE_OPTIONS = COUNTRY_OPTIONS.map(({ value, label }) => {
  const dial = `+${getCountryCallingCode(value)}`
  return { value, dial, label: `${label} (${dial})` }
})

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
  const country = isCountryCode(parsed.country) ? parsed.country : fallbackCountry
  return { country, national: parsed.formatNational() }
}

// '+94771234567' -> '+94 77 123 4567'; anything unparseable is shown as stored.
export const formatPhone = (value) => parse(value)?.formatInternational() ?? value ?? ''
