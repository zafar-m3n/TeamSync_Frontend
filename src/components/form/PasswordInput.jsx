import { forwardRef, useState } from 'react'
import clsx from 'clsx'
import Input from '@/components/form/Input'
import IconButton from '@/components/ui/IconButton'

// Password field with a show/hide toggle. Takes every Input prop (register(), placeholder…).
const PasswordInput = forwardRef(function PasswordInput({ className, disabled, ...props }, ref) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input
        ref={ref}
        {...props}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        className={clsx('pr-10', className)}
      />
      {/* Positioned by a wrapper: the button's own styles set `relative` and a press-down translate. */}
      <span className="absolute inset-y-0 right-1 flex items-center">
        <IconButton
          icon={visible ? 'lucide:eye-off' : 'lucide:eye'}
          label={visible ? 'Hide password' : 'Show password'}
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
        />
      </span>
    </div>
  )
})

export default PasswordInput
