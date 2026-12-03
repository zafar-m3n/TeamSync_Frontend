import countryList from 'react-select-country-list'
import { PHONE_REGIONS } from '@/lib/phone'

// Countries: ISO 3166-1 alpha-2 codes that also have a dial code (the backend accepts the same).
const countries = countryList()

export const COUNTRY_OPTIONS = countries.getData().filter((c) => PHONE_REGIONS.has(c.value))

const COUNTRY_CODES = new Set(COUNTRY_OPTIONS.map((c) => c.value))

export const isCountryCode = (code) => COUNTRY_CODES.has(code)

// 'LK' -> 'Sri Lanka'; an unknown value is shown as stored.
export const countryName = (code) => (code && countries.getLabel(code)) || code || ''
