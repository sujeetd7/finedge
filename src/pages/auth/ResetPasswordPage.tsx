import { useState, type FormEvent } from 'react'
import { ResetPasswordInputSchema } from '@finedge/core'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../features/auth/useAuth'
import { getFieldErrors } from '../../features/auth/presentation/formErrors'
import { AuthLayout } from '../../features/auth/presentation/AuthLayout'

interface ResetLocationState {
  email?: string
  resetCode?: string
}

export function ResetPasswordPage() {
  const { resetPassword } = useAuth()
  const location = useLocation()
  const state = location.state as ResetLocationState | null
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [requestError, setRequestError] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setRequestError('')
    const formData = new FormData(event.currentTarget)
    const parsed = ResetPasswordInputSchema.safeParse({
      email: formData.get('email'),
      resetCode: formData.get('resetCode'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
    })

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error.issues))
      return
    }

    setFieldErrors({})
    setIsPending(true)
    try {
      await resetPassword(parsed.data)
      setIsComplete(true)
    } catch (error) {
      setRequestError(
        error instanceof Error ? error.message : 'Unable to reset password.',
      )
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card__heading">
        <p className="auth-eyebrow">Account recovery</p>
        <h2>Reset your password</h2>
        <p>Choose a new password for your FinEdge sandbox account.</p>
      </div>
      {isComplete ? (
        <div className="auth-message auth-message--success" role="status">
          <p>Your password has been updated.</p>
          <Link className="auth-submit auth-submit--link" to="/login">
            Return to sign in
          </Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="reset-email">Email address</label>
            <input
              id="reset-email"
              className="auth-input"
              type="email"
              name="email"
              autoComplete="email"
              defaultValue={state?.email ?? ''}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'reset-email-error' : undefined}
              required
            />
            {fieldErrors.email && (
              <span className="auth-field__error" id="reset-email-error">
                {fieldErrors.email}
              </span>
            )}
          </div>
          <div className="auth-field">
            <label htmlFor="reset-code">6-digit reset code</label>
            <input
              id="reset-code"
              className="auth-input"
              type="text"
              name="resetCode"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              defaultValue={state?.resetCode ?? ''}
              aria-invalid={Boolean(fieldErrors.resetCode)}
              aria-describedby={
                fieldErrors.resetCode ? 'reset-code-error' : undefined
              }
              required
            />
            {fieldErrors.resetCode && (
              <span className="auth-field__error" id="reset-code-error">
                {fieldErrors.resetCode}
              </span>
            )}
          </div>
          <div className="auth-field">
            <label htmlFor="reset-password">New password</label>
            <input
              id="reset-password"
              className="auth-input"
              type="password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'reset-password-error' : undefined
              }
              required
            />
            {fieldErrors.password && (
              <span className="auth-field__error" id="reset-password-error">
                {fieldErrors.password}
              </span>
            )}
          </div>
          <div className="auth-field">
            <label htmlFor="confirm-password">Confirm new password</label>
            <input
              id="confirm-password"
              className="auth-input"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              minLength={8}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={
                fieldErrors.confirmPassword
                  ? 'confirm-password-error'
                  : undefined
              }
              required
            />
            {fieldErrors.confirmPassword && (
              <span className="auth-field__error" id="confirm-password-error">
                {fieldErrors.confirmPassword}
              </span>
            )}
          </div>
          {requestError && (
            <p className="auth-message auth-message--error" role="alert">
              {requestError}
            </p>
          )}
          <button className="auth-submit" type="submit" disabled={isPending}>
            {isPending ? 'Updating password…' : 'Update password'}
          </button>
        </form>
      )}
      <div className="auth-card__links">
        <Link to="/login">Back to sign in</Link>
      </div>
    </AuthLayout>
  )
}
