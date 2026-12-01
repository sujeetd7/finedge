import { useEffect, useMemo, useState } from 'react'
import { Button } from '../components/atoms/Button'
import {
  calculatePaymentDashboard,
  syntheticPayments,
  validatePaymentDateRange,
  type PaymentDateRange,
  type PaymentRecord,
} from '../features/payments/domain/paymentDashboard'

type HomePageProps = {
  loadPayments?: () => Promise<PaymentRecord[]>
}

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; payments: PaymentRecord[] }
  | { status: 'error' }

const loadSyntheticPayments = async () => syntheticPayments

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

function formatCurrency(amountCents: number) {
  return currencyFormatter.format(amountCents / 100)
}

function PaymentVolumeChart({
  volumes,
}: {
  volumes: { date: string; amountCents: number }[]
}) {
  if (volumes.length === 0) {
    return (
      <p className="dashboard-chart__empty" role="status">
        No payment volume in this date range.
      </p>
    )
  }

  const maxAmount = Math.max(...volumes.map((day) => day.amountCents), 1)
  const points = volumes.map((day, index) => {
    const x = volumes.length === 1 ? 360 : 16 + (index / (volumes.length - 1)) * 688
    const y = 204 - (day.amountCents / maxAmount) * 176
    return { x, y, day }
  })
  const line = points.map(({ x, y }) => `${x},${y}`).join(' ')
  const area = `16,204 ${line} 704,204`
  const summary = volumes
    .map(
      ({ date, amountCents }) =>
        `${dateFormatter.format(new Date(`${date}T00:00:00`))}: ${formatCurrency(amountCents)}`,
    )
    .join('; ')

  return (
    <div className="dashboard-chart">
      <svg
        className="dashboard-chart__svg"
        viewBox="0 0 720 240"
        role="img"
        aria-label={`Daily payment volume. ${summary}`}
        preserveAspectRatio="none"
      >
        <line x1="16" y1="204" x2="704" y2="204" className="chart-axis" />
        <polygon points={area} className="chart-area" />
        <polyline points={line} className="chart-line" />
        {points.map(({ x, y, day }) => (
          <circle
            key={day.date}
            cx={x}
            cy={y}
            r="4"
            className="chart-point"
          />
        ))}
      </svg>
      <div className="dashboard-chart__labels" aria-hidden="true">
        <span>
          {dateFormatter.format(
            new Date(`${volumes[0].date}T00:00:00`),
          )}
        </span>
        <span>
          {dateFormatter.format(
            new Date(`${volumes[volumes.length - 1].date}T00:00:00`),
          )}
        </span>
      </div>
    </div>
  )
}

export function HomePage({ loadPayments = loadSyntheticPayments }: HomePageProps) {
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' })
  const [retryCount, setRetryCount] = useState(0)
  const [range, setRange] = useState<PaymentDateRange>({ from: '', to: '' })
  const [hasSubmittedRange, setHasSubmittedRange] = useState(false)
  const rangeError = hasSubmittedRange
    ? validatePaymentDateRange(range)
    : undefined

  useEffect(() => {
    let isCurrentRequest = true

    loadPayments()
      .then((payments) => {
        if (isCurrentRequest) {
          setLoadState({ status: 'success', payments })
        }
      })
      .catch(() => {
        if (isCurrentRequest) {
          setLoadState({ status: 'error' })
        }
      })

    return () => {
      isCurrentRequest = false
    }
  }, [loadPayments, retryCount])

  const payments = useMemo(
    () => (loadState.status === 'success' ? loadState.payments : []),
    [loadState],
  )
  const dashboard = useMemo(
    () =>
      calculatePaymentDashboard(
        payments,
        rangeError ? { from: '', to: '' } : range,
      ),
    [payments, range, rangeError],
  )
  const recentPayments = [...dashboard.payments]
    .sort((paymentA, paymentB) =>
      paymentB.createdAt.localeCompare(paymentA.createdAt),
    )
    .slice(0, 5)

  function updateRange(field: keyof PaymentDateRange, value: string) {
    setRange((currentRange) => ({ ...currentRange, [field]: value }))
    setHasSubmittedRange(true)
  }

  function retryLoadingPayments() {
    setLoadState({ status: 'loading' })
    setRetryCount((count) => count + 1)
  }

  return (
    <section className="page dashboard" aria-labelledby="dashboard-title">
      <div className="page-heading dashboard__heading">
        <div>
          <p className="eyebrow">Operations overview</p>
          <h1 id="dashboard-title">Dashboard</h1>
          <p className="page-description">
            Monitor payment activity for your demo merchant workspace.
          </p>
        </div>
        <div className="date-filter" aria-label="Filter dashboard by date">
          <label>
            <span>From</span>
            <input
              aria-label="Start date"
              type="date"
              value={range.from}
              max={range.to || undefined}
              aria-invalid={Boolean(rangeError)}
              aria-describedby={rangeError ? 'date-filter-error' : undefined}
              onChange={(event) => updateRange('from', event.currentTarget.value)}
            />
          </label>
          <label>
            <span>To</span>
            <input
              aria-label="End date"
              type="date"
              value={range.to}
              min={range.from || undefined}
              aria-invalid={Boolean(rangeError)}
              aria-describedby={rangeError ? 'date-filter-error' : undefined}
              onChange={(event) => updateRange('to', event.currentTarget.value)}
            />
          </label>
          {rangeError && (
            <p className="date-filter__error" id="date-filter-error" role="alert">
              {rangeError}
            </p>
          )}
        </div>
      </div>

      {loadState.status === 'loading' && (
        <div className="dashboard-state" role="status" aria-live="polite">
          <span className="loading-indicator" aria-hidden="true" />
          Loading payment activity…
        </div>
      )}
      {loadState.status === 'error' && (
        <div className="dashboard-state dashboard-state--error" role="alert">
          <div>
            <h2>Payment activity could not be loaded</h2>
            <p>Please try again. No transactions have been processed.</p>
          </div>
          <Button onClick={retryLoadingPayments}>Retry</Button>
        </div>
      )}
      {loadState.status === 'success' && (
        <>
          <div className="kpi-grid" aria-label="Payment key performance indicators">
            <article className="kpi-card">
              <p>Total volume</p>
              <strong>{formatCurrency(dashboard.totalVolumeCents)}</strong>
              <span>All payment attempts</span>
            </article>
            <article className="kpi-card">
              <p>Payments</p>
              <strong>{dashboard.payments.length}</strong>
              <span>In selected date range</span>
            </article>
            <article className="kpi-card">
              <p>Success rate</p>
              <strong>{dashboard.successRate.toFixed(1)}%</strong>
              <span>{dashboard.successfulCount} succeeded</span>
            </article>
            <article className="kpi-card">
              <p>Pending volume</p>
              <strong>{formatCurrency(dashboard.pendingVolumeCents)}</strong>
              <span>{dashboard.pendingCount} awaiting an outcome</span>
            </article>
          </div>

          <div className="dashboard-grid">
            <section className="surface dashboard-panel dashboard-panel--chart">
              <div className="surface__heading">
                <div>
                  <h2>Payment volume</h2>
                  <p>Daily total across all payment statuses</p>
                </div>
                <span className="status-pill">USD</span>
              </div>
              <PaymentVolumeChart volumes={dashboard.dailyVolumes} />
            </section>

            <section className="surface dashboard-panel" aria-labelledby="distribution-title">
              <div className="surface__heading">
                <div>
                  <h2 id="distribution-title">Payment outcomes</h2>
                  <p>Status distribution for selected activity</p>
                </div>
              </div>
              <ul className="distribution-list">
                {(
                  [
                    ['Succeeded', dashboard.successfulCount, 'success'],
                    ['Failed', dashboard.failedCount, 'failure'],
                    ['Pending', dashboard.pendingCount, 'pending'],
                  ] as const
                ).map(([label, count, variant]) => {
                  const percentage =
                    dashboard.payments.length === 0
                      ? 0
                      : (count / dashboard.payments.length) * 100

                  return (
                    <li className="distribution-item" key={variant}>
                      <div className="distribution-item__heading">
                        <span className={`distribution-dot distribution-dot--${variant}`} />
                        <span>{label}</span>
                        <strong>
                          {count}
                          <span className="distribution-item__percentage">
                            {' '}
                            ({percentage.toFixed(0)}%)
                          </span>
                        </strong>
                      </div>
                      <div
                        className="distribution-track"
                        role="progressbar"
                        aria-label={`${label} payments`}
                        aria-valuemin={0}
                        aria-valuemax={dashboard.payments.length}
                        aria-valuenow={count}
                      >
                        <span
                          className={`distribution-bar distribution-bar--${variant}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
              <p className="distribution-total">
                {dashboard.payments.length} total payment attempts
              </p>
            </section>
          </div>

          <section className="surface dashboard-panel dashboard-recent">
            <div className="surface__heading">
              <div>
                <h2>Recent payments</h2>
                <p>Latest activity in the selected date range</p>
              </div>
              <span className="status-pill">Synthetic data</span>
            </div>
            {dashboard.payments.length === 0 && (
              <p className="dashboard-empty" role="status">
                No payments found for this date range.
              </p>
            )}
            {dashboard.payments.length > 0 && (
              <div className="table-scroll">
                <table className="data-table">
                  <caption className="visually-hidden">Recent payments</caption>
                  <thead>
                    <tr>
                      <th scope="col">Reference</th>
                      <th scope="col">Status</th>
                      <th scope="col">Amount</th>
                      <th scope="col">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPayments.map((payment) => (
                      <tr key={payment.reference}>
                        <td className="payment-reference">{payment.reference}</td>
                        <td>
                          <span
                            className={`payment-status payment-status--${payment.status}`}
                          >
                            {payment.status}
                          </span>
                        </td>
                        <td>{formatCurrency(payment.amountCents)}</td>
                        <td>
                          <time dateTime={payment.createdAt}>
                            {new Intl.DateTimeFormat('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            }).format(new Date(payment.createdAt))}
                          </time>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="demo-notice">
              Sandbox dashboard with synthetic payment records only. No provider
              is connected and no real funds are processed.
            </p>
          </section>
        </>
      )}
    </section>
  )
}
