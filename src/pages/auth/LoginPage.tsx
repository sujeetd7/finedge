import { useState, type FormEvent } from 'react'
import {
  LoginInputSchema,
  MOCK_AUTH_DEMO_EMAIL,
  MOCK_AUTH_DEMO_PASSWORD,
} from '@finedge/core'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/useAuth'
import { getFieldErrors } from '../../features/auth/presentation/formErrors'
import { AuthLayout } from '../../features/auth/presentation/AuthLayout'

interface LoginLocationState {
  from?: {
    pathname?: string
  }
}

export function LoginPage() {
  const { login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [requestError, setRequestError] = useState('')
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setRequestError('')
    const formData = new FormData(event.currentTarget)
    const result = LoginInputSchema.safeParse({
      email: formData.get('email'),
      password: formData.get('password'),
    })

    if (!result.success) {
      setFieldErrors(getFieldErrors(result.error.issues))
      return
    }

    setFieldErrors({})
    setIsPending(true)
    try {
      await login(result.data)
      const state = location.state as LoginLocationState | null
      const destination = state?.from?.pathname ?? '/'
      navigate(destination.startsWith('/') ? destination : '/', {
        replace: true,
      })
    } catch (error) {
      setRequestError(
        error instanceof Error ? error.message : 'Unable to sign in.',
      )
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card__heading">
        <p className="auth-eyebrow">Welcome back</p>
        <h2>Sign in to FinEdge</h2>
        <p>Use your sandbox account to continue.</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            className="auth-input"
            type="email"
            name="email"
            autoComplete="username"
            placeholder="you@company.com"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
            required
          />
          {fieldErrors.email && (
            <span className="auth-field__error" id="login-email-error">
              {fieldErrors.email}
            </span>
          )}
        </div>
        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            className="auth-input"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? 'login-password-error' : undefined
            }
            required
          />
          {fieldErrors.password && (
            <span className="auth-field__error" id="login-password-error">
              {fieldErrors.password}
            </span>
          )}
        </div>
        {requestError && (
          <p className="auth-message auth-message--error" role="alert">
            {requestError}
          </p>
        )}
        <button className="auth-submit" type="submit" disabled={isPending}>
          {isPending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <div className="auth-card__links">
        <Link to="/forgot-password">Forgot password?</Link>
      </div>
      <div className="auth-demo" role="note">
        <strong>Demo credentials</strong>
        <span>{MOCK_AUTH_DEMO_EMAIL}</span>
        <span>{MOCK_AUTH_DEMO_PASSWORD}</span>
      </div>
    </AuthLayout>
  )
}
