import { describe, expect, it } from 'vitest'
import {
  calculatePaymentDashboard,
  syntheticPayments,
  validatePaymentDateRange,
} from './paymentDashboard'

describe('payment dashboard', () => {
  it('reconciles volume and status counts across the synthetic fixtures', () => {
    const dashboard = calculatePaymentDashboard(syntheticPayments, {
      from: '',
      to: '',
    })

    expect(dashboard.payments).toHaveLength(8)
    expect(dashboard.totalVolumeCents).toBe(356150)
    expect(
      dashboard.successfulCount + dashboard.failedCount + dashboard.pendingCount,
    ).toBe(dashboard.payments.length)
    expect(dashboard.successRate).toBe(50)
    expect(dashboard.dailyVolumes.reduce((sum, day) => sum + day.amountCents, 0))
      .toBe(dashboard.totalVolumeCents)
  })

  it('filters payments inclusively by date and rejects a reversed range', () => {
    const range = { from: '2026-11-24', to: '2026-11-26' }
    const dashboard = calculatePaymentDashboard(syntheticPayments, range)

    expect(dashboard.payments.map((payment) => payment.reference)).toEqual([
      'pay_demo_1046',
      'pay_demo_1045',
      'pay_demo_1044',
    ])
    expect(validatePaymentDateRange(range)).toBeUndefined()
    expect(
      validatePaymentDateRange({ from: '2026-11-27', to: '2026-11-26' }),
    ).toBe('End date must be on or after start date.')
  })

  it('rejects impossible calendar dates', () => {
    expect(
      validatePaymentDateRange({ from: '2026-02-30', to: '' }),
    ).toBe('Enter a valid date.')
  })

  it('returns zero-safe metrics for a date range with no payments', () => {
    const dashboard = calculatePaymentDashboard(syntheticPayments, {
      from: '2026-10-01',
      to: '2026-10-02',
    })

    expect(dashboard.payments).toEqual([])
    expect(dashboard.totalVolumeCents).toBe(0)
    expect(dashboard.successRate).toBe(0)
    expect(dashboard.dailyVolumes).toEqual([])
  })
})
