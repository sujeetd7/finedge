import type { PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'
import './auth.css'

export function AuthLayout({ children }: PropsWithChildren) {
  return (
    <main className="auth-page">
      <section className="auth-frame" aria-label="FinEdge account access">
        <aside className="auth-intro">
          <Link className="auth-brand" to="/login">
            <span className="auth-brand__mark" aria-hidden="true">
              F
            </span>
            <span>FinEdge</span>
          </Link>
          <div className="auth-intro__copy">
            <p className="auth-intro__eyebrow">Payments, with clarity</p>
            <h1>One secure space for your operations.</h1>
            <p>
              Sign in to your sandbox workspace to review synthetic merchant
              activity.
            </p>
          </div>
          <p className="auth-intro__footnote">
            Sandbox only · No real funds or credentials
          </p>
        </aside>
        <section className="auth-card">{children}</section>
      </section>
    </main>
  )
}
