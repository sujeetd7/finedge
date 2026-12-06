import {
  DEMO_TENANT_ID,
  formatCurrency,
  useAccountOverview,
  type AccountApi,
} from '@finedge/core'
import { Link } from 'react-router-dom'
import { Button } from '../components/atoms/Button'
import './accounts.css'
import './platform-overview.css'

const overviewQuery = { tenantId: DEMO_TENANT_ID }

type AccountOverviewPageProps = {
  api?: AccountApi
}

export function AccountOverviewPage({ api }: AccountOverviewPageProps) {
  const query = useAccountOverview(overviewQuery, api)
  const { data, error, isError, isFetching, isLoading, refetch } = query

  if (isLoading) {
    return (
      <section className="page" aria-labelledby="accounts-title">
        <PageHeading />
        <div className="platform-state" role="status" aria-live="polite">
          <span className="loading-indicator" aria-hidden="true" />
          Loading account balances…
        </div>
      </section>
    )
  }

  if (isError || !data) {
    return (
      <section className="page" aria-labelledby="accounts-title">
        <PageHeading />
        <div className="platform-state platform-state--error" role="alert">
          <div>
            <h2>Accounts could not be loaded</h2>
            <p>{error?.message ?? 'Account data is temporarily unavailable.'}</p>
          </div>
          <Button
            disabled={isFetching}
            onClick={() => void refetch()}
            variant="secondary"
          >
            {isFetching ? 'Retrying…' : 'Try again'}
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section className="page" aria-labelledby="accounts-title">
      <PageHeading />
      {data.accounts.length === 0 ? (
        <div className="platform-empty surface" role="status">
          <h2>No accounts yet</h2>
          <p>Accounts will appear here when they are available in this workspace.</p>
        </div>
      ) : (
        <>
          <div className="accounts-summary" role="status" aria-live="polite">
            {data.accounts.length} synthetic accounts · balances shown separately
            by currency
          </div>
          <div className="account-grid">
            {data.accounts.map(account => (
              <article className="surface account-card" key={account.id}>
                <div className="account-card__heading">
                  <div>
                    <p className="eyebrow">{account.accountType} account</p>
                    <h2>{account.displayName}</h2>
                  </div>
                  <span className={`account-status account-status--${account.status}`}>
                    {account.status}
                  </span>
                </div>
                <dl className="account-balances">
                  <div>
                    <dt>Current balance</dt>
                    <dd>
                      {formatCurrency(
                        account.balanceMinorUnits / 100,
                        account.currency,
                        'en-US',
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Available balance</dt>
                    <dd>
                      {formatCurrency(
                        account.availableBalanceMinorUnits / 100,
                        account.currency,
                        'en-US',
                      )}
                    </dd>
                  </div>
                </dl>
                <p className="account-updated">
                  Updated{' '}
                  <time dateTime={account.updatedAt}>
                    {new Intl.DateTimeFormat('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    }).format(new Date(account.updatedAt))}
                  </time>
                </p>
                <Link
                  aria-label={`View transactions for ${account.displayName}`}
                  className="button button--secondary account-card__action"
                  to={`/accounts/${encodeURIComponent(account.id)}/transactions`}
                >
                  View transactions
                </Link>
              </article>
            ))}
          </div>
        </>
      )}
      <p className="demo-notice">
        Synthetic sandbox data only. Balances are read-model examples; no bank
        account numbers, credentials or real funds are connected.
      </p>
    </section>
  )
}

function PageHeading() {
  return (
    <div className="page-heading">
      <p className="eyebrow">Workspace</p>
      <h1 id="accounts-title">Accounts</h1>
      <p className="page-description">
        Review ledger-derived balances and recent activity for your demo accounts.
      </p>
    </div>
  )
}
