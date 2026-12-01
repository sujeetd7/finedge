export type PaymentListStatus = 'succeeded' | 'failed' | 'pending'
export type PaymentCurrency = 'USD' | 'EUR' | 'CAD'
export type PaymentMethod = 'card' | 'bank_transfer' | 'wallet'
export type PaymentSortField = 'reference' | 'status' | 'amount' | 'createdAt'
export type SortDirection = 'asc' | 'desc'

export type PaymentListRecord = {
  reference: string
  status: PaymentListStatus
  amountCents: number
  currency: PaymentCurrency
  paymentMethod: PaymentMethod
  createdAt: string
}

export type PaymentListFilters = {
  search: string
  status: string
  from: string
  to: string
  currency: string
  paymentMethod: string
}

export const syntheticPaymentList: PaymentListRecord[] = [
  { reference: 'pay_demo_1048', status: 'succeeded', amountCents: 248000, currency: 'USD', paymentMethod: 'card', createdAt: '2026-11-27T09:18:00.000Z' },
  { reference: 'pay_demo_1047', status: 'pending', amountCents: 9800, currency: 'USD', paymentMethod: 'wallet', createdAt: '2026-11-27T08:42:00.000Z' },
  { reference: 'pay_demo_1046', status: 'succeeded', amountCents: 7250, currency: 'EUR', paymentMethod: 'bank_transfer', createdAt: '2026-11-26T14:10:00.000Z' },
  { reference: 'pay_demo_1045', status: 'failed', amountCents: 12000, currency: 'USD', paymentMethod: 'card', createdAt: '2026-11-25T18:31:00.000Z' },
  { reference: 'pay_demo_1044', status: 'succeeded', amountCents: 45900, currency: 'CAD', paymentMethod: 'wallet', createdAt: '2026-11-24T11:05:00.000Z' },
  { reference: 'pay_demo_1043', status: 'pending', amountCents: 3900, currency: 'EUR', paymentMethod: 'card', createdAt: '2026-11-23T16:27:00.000Z' },
  { reference: 'pay_demo_1042', status: 'failed', amountCents: 16800, currency: 'USD', paymentMethod: 'bank_transfer', createdAt: '2026-11-21T10:52:00.000Z' },
  { reference: 'pay_demo_1041', status: 'succeeded', amountCents: 12500, currency: 'USD', paymentMethod: 'card', createdAt: '2026-11-20T07:36:00.000Z' },
  { reference: 'pay_demo_1040', status: 'succeeded', amountCents: 3325, currency: 'CAD', paymentMethod: 'bank_transfer', createdAt: '2026-11-19T13:14:00.000Z' },
  { reference: 'pay_demo_1039', status: 'pending', amountCents: 8160, currency: 'EUR', paymentMethod: 'wallet', createdAt: '2026-11-18T06:48:00.000Z' },
  { reference: 'pay_demo_1038', status: 'failed', amountCents: 9999, currency: 'USD', paymentMethod: 'card', createdAt: '2026-11-17T17:02:00.000Z' },
  { reference: 'pay_demo_1037', status: 'succeeded', amountCents: 15600, currency: 'USD', paymentMethod: 'bank_transfer', createdAt: '2026-11-16T12:30:00.000Z' },
]

export const PAYMENT_PAGE_SIZE = 5

const isValidDate = (value: string) => {
  if (!value) return true
  const date = new Date(`${value}T00:00:00.000Z`)
  return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
}

export function validatePaymentListFilters(
  filters: PaymentListFilters,
): string | undefined {
  if (filters.search.trim().length === 1) {
    return 'Enter at least 2 characters.'
  }
  if (!isValidDate(filters.from) || !isValidDate(filters.to)) {
    return 'Enter a valid date.'
  }
  if (filters.from && filters.to && filters.from > filters.to) {
    return 'End date must be on or after start date.'
  }
  return undefined
}

export function filterPaymentList(
  payments: PaymentListRecord[],
  filters: PaymentListFilters,
): PaymentListRecord[] {
  const search = filters.search.trim().toLowerCase()
  const searchIsValid = search.length !== 1
  const datesAreValid =
    isValidDate(filters.from) &&
    isValidDate(filters.to) &&
    (!filters.from || !filters.to || filters.from <= filters.to)

  return payments.filter((payment) => {
    const date = payment.createdAt.slice(0, 10)
    return (
      (!searchIsValid || !search || payment.reference.toLowerCase().includes(search)) &&
      (!filters.status || payment.status === filters.status) &&
      (!datesAreValid || !filters.from || date >= filters.from) &&
      (!datesAreValid || !filters.to || date <= filters.to) &&
      (!filters.currency || payment.currency === filters.currency) &&
      (!filters.paymentMethod || payment.paymentMethod === filters.paymentMethod)
    )
  })
}

export function sortPaymentList(
  payments: PaymentListRecord[],
  field: PaymentSortField,
  direction: SortDirection,
): PaymentListRecord[] {
  const multiplier = direction === 'asc' ? 1 : -1
  return [...payments].sort((a, b) => {
    const left =
      field === 'amount' ? a.amountCents : field === 'createdAt' ? a.createdAt : a[field]
    const right =
      field === 'amount' ? b.amountCents : field === 'createdAt' ? b.createdAt : b[field]
    return (typeof left === 'number' && typeof right === 'number'
      ? left - right
      : String(left).localeCompare(String(right))) * multiplier
  })
}

export function paginatePaymentList(
  payments: PaymentListRecord[],
  requestedPage: number,
  pageSize = PAYMENT_PAGE_SIZE,
) {
  const pageCount = Math.max(1, Math.ceil(payments.length / pageSize))
  const page = Math.min(Math.max(1, Math.floor(requestedPage) || 1), pageCount)
  return {
    page,
    pageCount,
    rows: payments.slice((page - 1) * pageSize, page * pageSize),
  }
}
