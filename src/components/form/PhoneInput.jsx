import { forwardRef, useCallback, useEffect, useRef } from 'react'
import clsx from 'clsx'
import { PhoneInput as IntlPhoneInput } from 'react-international-phone'
import 'react-international-phone/style.css'
import '@/styles/phone-input.css'
import { useFieldProps } from '@/components/form/fieldContext'
import { DEFAULT_PHONE_COUNTRY } from '@/lib/phone'
import { isCountryCode } from '@/lib/location'

// Country picker plus number. `value` / `onChange` carry E.164 ('' when empty).
const PhoneInput = forwardRef(function PhoneInput(
  { value, onChange, onBlur, defaultCountry, disabled, placeholder = 'Phone number', name, ...props },
  ref,
) {
  const field = useFieldProps(props)
  const fallback = (isCountryCode(defaultCountry) ? defaultCountry : DEFAULT_PHONE_COUNTRY).toLowerCase()
  const inputRef = useRef(null)

  const setRefs = useCallback(
    (node) => {
      inputRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  // While no number is typed, the picker follows changes to the default country.
  const seenFallback = useRef(fallback)
  useEffect(() => {
    if (seenFallback.current === fallback) return
    seenFallback.current = fallback
    if (!value) inputRef.current?.setCountry(fallback, { focusOnInput: false })
  }, [fallback, value])

  const handleChange = (phone, { country }) => {
    const digits = phone.replace(/\D/g, '')
    const next = !digits || digits === country.dialCode ? '' : phone
    if (next !== (value ?? '')) onChange?.(next)
  }

  return (
    <IntlPhoneInput
      ref={setRefs}
      className={clsx('ts-phone', field.invalid && 'ts-phone--invalid')}
      defaultCountry={fallback}
      value={value ?? ''}
      onChange={handleChange}
      onBlur={onBlur}
      disabled={disabled}
      name={name}
      placeholder={placeholder}
      inputProps={{
        id: field.id,
        autoComplete: 'tel',
        'aria-invalid': field.invalid || undefined,
        'aria-describedby': field.describedBy,
      }}
    />
  )
})

export default PhoneInput
