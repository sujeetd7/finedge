import { useMemo, useState } from 'react'
import {
  DEMO_TENANT_ID,
  formatCurrency,
  useAccountOverview,
  useAccountTransactions,
  validateAccountTransactionsQuery,
  type AccountApi,
  type AccountTransactionsQuery,
} from '@finedge/core'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../components/atoms/Button'
import './accounts.css'
import './platform-overview.css'

const PAGE_SIZE = 8
const accountOverviewQuery = { tenantId: DEMO_TENANT_ID }

type AccountTransactionsPageProps = {
  api?: AccountApi
}

export function AccountTransactionsPage({
  api,
}: AccountTransactionsPageProps) {
  const { accountId } = useParams()
  const [search, setSearch] = useState('')
  const [direction, setDirection] =
    useState<AccountTransactionsQuery['direction']>()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const overview = useAccountOverview(accountOverviewQuery, api)
  const query = useMemo(
    () => ({
      tenantId: DEMO_TENANT_ID,
      accountId: accountId ?? '',
      search,
      direction,
      from: from || undefined,
      to: to || undefined,
      page,
      pageSize: PAGE_SIZE,
    }),
    [accountId, direction, from, page, search, to],
  )
  const validationError = accountId
    ? validateAccountTransactionsQuery(query)
    : 'Select an account to view transactions.'
  const searchIsInvalid =
    search.trim().length === 1 || search.trim().length > 80
  const dateRangeIsInvalid = Boolean(from && to && from > to)
  const transactions = useAccountTransactions(
    query,
    api,
    validationError === undefined,
  )
  const account = overview.data?.accounts.find(({ id }) => id === accountId)
  const { data, error, isError, isFetching, isLoading, refetch } = transactions

  function updateSearch(value: string) {
    setPage(1)
    setSearch(value)
  }

  function updateFrom(value: string) {
    setPage(1)
    setFrom(value)
  }

  function updateTo(value: string) {
    setPage(1)
    setTo(value)
  }

  function updateDirection(value: string) {
    setPage(1)
    setDirection(
      value === 'credit' || value === 'debit' ? value : undefined,
    )
  }

  return (
    <section className="page" aria-labelledby="account-transactions-title">
      <div className="page-heading">
        <p className="eyebrow">Accounts</p>
        <h1 id="account-transactions-title">Transaction history</h1>
        <p className="page-description">
          {account
            ? `${account.displayName} · ${account.currency}`
            : 'Review ledger activity for this demo account.'}
        </p>
      </div>
      <div className="account-history-toolbar">
        <Link className="button button--ghost" to="/accounts">
          Back to accounts
        </Link>
        <span className="status-pill">Synthetic data</span>
      </div>
      <section className="surface" aria-labelledby="account-transactions-list-title">
        <div className="surface__heading">
          <div>
            <h2 id="account-transactions-list-title">Account activity</h2>
            <p>Search posted, pending and failed demo transactions.</p>
          </div>
        </div>
        <div className="account-filters" role="group" aria-label="Filter transactions">
          <label>
            <span>Search transactions</span>
            <input
              aria-describedby={searchIsInvalid ? 'account-filter-error' : undefined}
              aria-invalid={searchIsInvalid}
              onChange={event => updateSearch(event.currentTarget.value)}
              placeholder="Search reference or description"
              type="search"
              value={search}
            />
          </label>
          <label>
            <span>Direction</span>
            <select
              onChange={event => updateDirection(event.currentTarget.value)}
              value={direction ?? ''}
            >
              <option value="">All activity</option>
              <option value="credit">Money in</option>
              <option value="debit">Money out</option>
            </select>
          </label>
          <label>
            <span>From</span>
            <input
              aria-describedby={dateRangeIsInvalid ? 'account-filter-error' : undefined}
              aria-invalid={dateRangeIsInvalid}
              onChange={event => updateFrom(event.currentTarget.value)}
              type="date"
              value={from}
            />
          </label>
          <label>
            <span>To</span>
            <input
              aria-describedby={dateRangeIsInvalid ? 'account-filter-error' : undefined}
              aria-invalid={dateRangeIsInvalid}
              onChange={event => updateTo(event.currentTarget.value)}
              type="date"
              value={to}
            />
          </label>
          {validationError ? (
            <p className="account-filter-error" id="account-filter-error" role="alert">
              {validationError}
            </p>
          ) : null}
        </div>

        {isLoading ? (
          <div className="platform-state" role="status" aria-live="polite">
            <span className="loading-indicator" aria-hidden="true" />
            Loading transaction history…
          </div>
        ) : isError ? (
          <div className="platform-state platform-state--error" role="alert">
            <div>
              <h2>Transaction history could not be loaded</h2>
              <p>{error?.message ?? 'Account activity is temporarily unavailable.'}</p>
            </div>
            <Button
              disabled={isFetching}
              onClick={() => void refetch()}
              variant="secondary"
            >
              {isFetching ? 'Retrying…' : 'Try again'}
            </Button>
          </div>
        ) : data && data.items.length === 0 ? (
          <div className="platform-empty" role="status">
            <h2>No transactions found</h2>
            <p>
              {search || from || to || direction
                ? 'Try adjusting the selected filters.'
                : 'New account activity will appear here.'}
            </p>
          </div>
        ) : data ? (
          <>
            <p className="account-table-summary" aria-live="polite">
              Showing {(data.page - 1) * data.pageSize + 1}–
              {(data.page - 1) * data.pageSize + data.items.length} of {data.total}{' '}
              transactions
            </p>
            <div className="table-scroll">
              <table className="data-table">
                <caption className="visually-hidden">
                  Account transaction history
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Transaction</th>
                    <th scope="col">Reference</th>
                    <th scope="col">Status</th>
                    <th scope="col">Date</th>
                    <th scope="col">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map(transaction => (
                    <tr key={transaction.id}>
                      <td>
                        <strong>{transaction.description}</strong>
                        <span className="account-counterparty">
                          {transaction.counterpartyLabel}
                        </span>
                      </td>
                      <td className="payment-reference">{transaction.reference}</td>
                      <td>
                        <span className={`payment-status payment-status--${transaction.status}`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td>
                        <time dateTime={transaction.occurredAt}>
                          {new Intl.DateTimeFormat('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          }).format(new Date(transaction.occurredAt))}
                        </time>
                      </td>
                      <td className={`account-amount account-amount--${transaction.direction}`}>
                        <span className="visually-hidden">
                          {transaction.direction === 'credit' ? 'Money in ' : 'Money out '}
                        </span>
                        {transaction.direction === 'credit' ? '+' : '−'}
                        {formatCurrency(
                          transaction.amountMinorUnits / 100,
                          transaction.currency,
                          'en-US',
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav className="payments-pagination" aria-label="Transaction pages">
              <Button
                disabled={page <= 1 || isFetching}
                onClick={() => setPage(current => current - 1)}
                variant="secondary"
              >
                Previous
              </Button>
              <span aria-live="polite">
                Page {data.page}
              </span>
              <Button
                disabled={!data.hasNextPage || isFetching}
                onClick={() => setPage(current => current + 1)}
                variant="secondary"
              >
                Next
              </Button>
            </nav>
          </>
        ) : null}
      </section>
      <p className="demo-notice">
        Synthetic sandbox records only. No account numbers, provider credentials
        or real financial transactions are used.
      </p>
    </section>
  )
}
