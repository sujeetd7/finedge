import { forwardRef, type ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, type = 'button', variant = 'primary', ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        className={['button', `button--${variant}`, className]
          .filter(Boolean)
          .join(' ')}
        type={type}
        {...props}
      />
    )
  },
)
