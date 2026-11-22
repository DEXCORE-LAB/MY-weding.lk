import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import Input from './Input'

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'rightSlot'>

export default function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      rightSlot={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          disabled={props.disabled}
          className="flex size-8 items-center justify-center rounded-pill text-fg-secondary hover:bg-subtle focus-visible:outline-2 focus-visible:outline-line-secondary disabled:cursor-not-allowed"
        >
          <Icon className="size-4.5" aria-hidden="true" />
        </button>
      }
    />
  )
}
