import { describe, expect, it } from 'vitest'
import {
  filterPaymentList,
  paginatePaymentList,
  sortPaymentList,
  syntheticPaymentList,
  validatePaymentListFilters,
} from './paymentList'

describe('payment list', () => {
  it('combines status, inclusive dates, currency, method, and reference search', () => {
    const matches = filterPaymentList(syntheticPaymentList, {
      search: '1048',
      status: 'succeeded',
      from: '2026-11-24',
      to: '2026-11-27',
      currency: 'USD',
      paymentMethod: 'card',
    })

    expect(matches.map((payment) => payment.reference)).toEqual(['pay_demo_1048'])
  })

  it('validates short search terms and impossible or reversed dates', () => {
    expect(validatePaymentListFilters({
      search: 'x',
      status: '',
      from: '',
      to: '',
      currency: '',
      paymentMethod: '',
    })).toBe('Enter at least 2 characters.')
    expect(validatePaymentListFilters({
      search: '',
      status: '',
      from: '2026-02-30',
      to: '',
      currency: '',
      paymentMethod: '',
    })).toBe('Enter a valid date.')
    expect(validatePaymentListFilters({
      search: '',
      status: '',
      from: '2026-11-27',
      to: '2026-11-26',
      currency: '',
      paymentMethod: '',
    })).toBe('End date must be on or after start date.')
  })

  it('sorts numerically and clamps empty or out-of-range pagination', () => {
    const ascending = sortPaymentList(syntheticPaymentList, 'amount', 'asc')
    expect(ascending[0].amountCents).toBe(3325)
    expect(paginatePaymentList(syntheticPaymentList, 99).page).toBe(3)
    expect(paginatePaymentList([], 4)).toEqual({
      page: 1,
      pageCount: 1,
      rows: [],
    })
  })
})
