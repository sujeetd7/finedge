import { useState, type FormEvent } from 'react'
import {
  ForgotPasswordInputSchema,
  type PasswordResetRequestResult,
} from '@finedge/core'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/useAuth'
import { getFieldErrors } from '../../features/auth/presentation/formErrors'
import { AuthLayout } from '../../features/auth/presentation/AuthLayout'

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth()
  const navigate = useNavigate()
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [requestError, setRequestError] = useState('')
  const [result, setResult] = useState<PasswordResetRequestResult | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setRequestError('')
    setResult(null)
    const formData = new FormData(event.currentTarget)
    const parsed = ForgotPasswordInputSchema.safeParse({
      email: formData.get('email'),
    })

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error.issues))
      return
    }

    setFieldErrors({})
    setIsPending(true)
    try {
      setSubmittedEmail(parsed.data.email)
      setResult(await requestPasswordReset(parsed.data))
    } catch (error) {
      setRequestError(
        error instanceof Error
          ? error.message
          : 'Unable to request password reset.',
      )
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card__heading">
        <p className="auth-eyebrow">Account recovery</p>
        <h2>Forgot your password?</h2>
        <p>Enter the email address associated with your sandbox account.</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label htmlFor="forgot-email">Email address</label>
          <input
            id="forgot-email"
            className="auth-input"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@company.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'forgot-email-error' : undefined}
            required
          />
          {fieldErrors.email && (
            <span className="auth-field__error" id="forgot-email-error">
              {fieldErrors.email}
            </span>
          )}
        </div>
        {requestError && (
          <p className="auth-message auth-message--error" role="alert">
            {requestError}
          </p>
        )}
        <button className="auth-submit" type="submit" disabled={isPending}>
          {isPending ? 'Preparing reset…' : 'Send reset instructions'}
        </button>
      </form>
      {result && (
        <div className="auth-message auth-message--success" role="status">
          <p>{result.message}</p>
          {result.resetCode && (
            <p>
              Demo reset code: <strong>{result.resetCode}</strong>
            </p>
          )}
          <button
            className="auth-text-button"
            type="button"
            onClick={() =>
              navigate('/reset-password', {
                state: {
                  email: submittedEmail,
                  resetCode: result.resetCode ?? '',
                },
              })
            }
          >
            Continue to reset password
          </button>
        </div>
      )}
      <div className="auth-card__links">
        <Link to="/login">Back to sign in</Link>
      </div>
    </AuthLayout>
  )
}
