import { Button, type ButtonProps } from './Button'

export function ActionButton({ className, ...props }: ButtonProps) {
  return (
    <Button
      className={['counter', className].filter(Boolean).join(' ')}
      {...props}
    />
  )
}
