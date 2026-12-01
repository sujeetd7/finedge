import type { ReactNode } from 'react'
import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  filterPaymentList,
  paginatePaymentList,
  PAYMENT_PAGE_SIZE,
  sortPaymentList,
  syntheticPaymentList,
  validatePaymentListFilters,
  type PaymentListFilters,
  type PaymentSortField,
  type SortDirection,
} from '../features/payments/domain/paymentList'

const defaultSort: PaymentSortField = 'createdAt'
const defaultDirection: SortDirection = 'desc'

function isSortField(value: string | null): value is PaymentSortField {
  return ['reference', 'status', 'amount', 'createdAt'].includes(value ?? '')
}

function isSortDirection(value: string | null): value is SortDirection {
  return value === 'asc' || value === 'desc'
}

function formatAmount(amountCents: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amountCents / 100)
}

function formatMethod(method: string) {
  return method.replace('_', ' ')
}

export function PaymentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters: PaymentListFilters = useMemo(() => ({
    search: searchParams.get('q') ?? '',
    status: searchParams.get('status') ?? '',
    from: searchParams.get('from') ?? '',
    to: searchParams.get('to') ?? '',
    currency: searchParams.get('currency') ?? '',
    paymentMethod: searchParams.get('method') ?? '',
  }), [searchParams])
  const requestedSortField = searchParams.get('sort')
  const sortField: PaymentSortField = isSortField(requestedSortField)
    ? requestedSortField
    : defaultSort
  const requestedSortDirection = searchParams.get('dir')
  const sortDirection: SortDirection = isSortDirection(requestedSortDirection)
    ? requestedSortDirection
    : defaultDirection
  const requestedPage = Number(searchParams.get('page') ?? '1')
  const validationError = validatePaymentListFilters(filters)
  const filteredPayments = useMemo(
    () => filterPaymentList(syntheticPaymentList, filters),
    [filters],
  )
  const sortedPayments = useMemo(
    () => sortPaymentList(filteredPayments, sortField, sortDirection),
    [filteredPayments, sortField, sortDirection],
  )
  const pagination = paginatePaymentList(
    sortedPayments,
    Number.isFinite(requestedPage) ? requestedPage : 1,
  )

  useEffect(() => {
    if (requestedPage !== pagination.page) {
      setSearchParams((current) => {
        const next = new URLSearchParams(current)
        if (pagination.page === 1) next.delete('page')
        else next.set('page', String(pagination.page))
        return next
      }, { replace: true })
    }
  }, [pagination.page, requestedPage, setSearchParams])

  function updateParam(key: string, value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set(key, value)
      else next.delete(key)
      next.delete('page')
      return next
    }, { replace: true })
  }

  function updateSort(field: PaymentSortField) {
    const direction =
      sortField === field && sortDirection === 'asc' ? 'desc' : 'asc'
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      next.set('sort', field)
      next.set('dir', direction)
      next.delete('page')
      return next
    }, { replace: true })
  }

  function updatePage(page: number) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (page === 1) next.delete('page')
      else next.set('page', String(page))
      return next
    }, { replace: true })
  }

  const columns: {
    field: PaymentSortField
    label: string
    cell: (payment: (typeof pagination.rows)[number]) => ReactNode
  }[] = [
    { field: 'reference', label: 'Reference', cell: (payment) => <span className="payment-reference">{payment.reference}</span> },
    { field: 'status', label: 'Status', cell: (payment) => <span className={`payment-status payment-status--${payment.status}`}>{payment.status}</span> },
    { field: 'amount', label: 'Amount', cell: (payment) => formatAmount(payment.amountCents, payment.currency) },
    { field: 'createdAt', label: 'Created', cell: (payment) => <time dateTime={payment.createdAt}>{new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(payment.createdAt))}</time> },
  ]

  return (
    <section className="page" aria-labelledby="payments-title">
      <div className="page-heading">
        <p className="eyebrow">Operations</p>
        <h1 id="payments-title">Payments</h1>
        <p className="page-description">
          Search and review synthetic payment activity for this workspace.
        </p>
      </div>
      <section className="surface" aria-labelledby="payments-list-title">
        <div className="surface__heading">
          <div>
            <h2 id="payments-list-title">All payments</h2>
            <p>Filter and sort the payment attempts in this workspace.</p>
          </div>
          <span className="status-pill">Synthetic data</span>
        </div>
        <div className="payments-filters" role="group" aria-label="Filter payments">
          <label className="payments-filter payments-filter--search">
            <span>Search payments</span>
            <input
              type="search"
              value={filters.search}
              placeholder="Search reference"
              aria-invalid={validationError && filters.search.trim().length === 1 ? true : undefined}
              aria-describedby={validationError ? 'payments-filter-error' : undefined}
              onChange={(event) => updateParam('q', event.currentTarget.value)}
            />
          </label>
          <label className="payments-filter">
            <span>Status</span>
            <select value={filters.status} onChange={(event) => updateParam('status', event.currentTarget.value)}>
              <option value="">All statuses</option>
              <option value="succeeded">Succeeded</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </label>
          <label className="payments-filter">
            <span>Currency</span>
            <select value={filters.currency} onChange={(event) => updateParam('currency', event.currentTarget.value)}>
              <option value="">All currencies</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="CAD">CAD</option>
            </select>
          </label>
          <label className="payments-filter">
            <span>Payment method</span>
            <select value={filters.paymentMethod} onChange={(event) => updateParam('method', event.currentTarget.value)}>
              <option value="">All methods</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank transfer</option>
              <option value="wallet">Wallet</option>
            </select>
          </label>
          <label className="payments-filter">
            <span>From</span>
          <input type="date" value={filters.from} aria-invalid={validationError && (filters.from || filters.to) ? true : undefined} aria-describedby={validationError ? 'payments-filter-error' : undefined} onChange={(event) => updateParam('from', event.currentTarget.value)} />
          </label>
          <label className="payments-filter">
            <span>To</span>
          <input type="date" value={filters.to} aria-invalid={validationError && (filters.from || filters.to) ? true : undefined} aria-describedby={validationError ? 'payments-filter-error' : undefined} onChange={(event) => updateParam('to', event.currentTarget.value)} />
          </label>
          {validationError && (
            <p className="payments-filter-error" id="payments-filter-error" role="alert">
              {validationError}
            </p>
          )}
        </div>
        <div className="payments-table-summary" aria-live="polite">
          Showing {sortedPayments.length === 0 ? 0 : (pagination.page - 1) * PAYMENT_PAGE_SIZE + 1}
          –{Math.min(pagination.page * PAYMENT_PAGE_SIZE, sortedPayments.length)} of {sortedPayments.length} payments
        </div>
        <div className="table-scroll">
          <table className="data-table payments-table">
            <caption className="visually-hidden">Payments matching the selected filters</caption>
            <thead>
              <tr>
                {columns.map(({ field, label }) => {
                  const ariaSort =
                    field !== sortField
                      ? 'none'
                      : sortDirection === 'asc'
                        ? 'ascending'
                        : 'descending'
                  return (
                    <th scope="col" key={field} aria-sort={ariaSort}>
                      <button
                        type="button"
                        className="payments-sort"
                        aria-label={`Sort by ${label}`}
                        onClick={() => updateSort(field)}
                      >
                        {label}
                        {field === sortField && <span aria-hidden="true">{sortDirection === 'asc' ? ' ↑' : ' ↓'}</span>}
                      </button>
                    </th>
                  )
                })}
                <th scope="col">Currency</th>
                <th scope="col">Method</th>
              </tr>
            </thead>
            <tbody>
              {pagination.rows.length === 0 ? (
                <tr>
                  <td className="data-table__empty" colSpan={6}>No payments match these filters.</td>
                </tr>
              ) : (
                pagination.rows.map((payment) => (
                  <tr key={payment.reference}>
                    {columns.map(({ field, cell }) => <td key={field}>{cell(payment)}</td>)}
                    <td>{payment.currency}</td>
                    <td className="payment-method">{formatMethod(payment.paymentMethod)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <nav className="payments-pagination" aria-label="Payment table pages">
          <button type="button" className="button button--secondary" disabled={pagination.page <= 1} onClick={() => updatePage(pagination.page - 1)}>
            Previous
          </button>
          <span aria-live="polite">Page {pagination.page} of {pagination.pageCount}</span>
          <button type="button" className="button button--secondary" disabled={pagination.page >= pagination.pageCount} onClick={() => updatePage(pagination.page + 1)}>
            Next
          </button>
        </nav>
        <p className="demo-notice">
          Synthetic sandbox records only. No provider is connected and no real
          funds or card credentials are involved.
        </p>
      </section>
    </section>
  )
}
