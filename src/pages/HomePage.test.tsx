import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HomePage } from './HomePage'
import { syntheticPayments } from '../features/payments/domain/paymentDashboard'

afterEach(cleanup)

describe('merchant operations dashboard', () => {
  it('shows loading and reconciled metrics from synthetic payments', async () => {
    let resolvePayments: (payments: typeof syntheticPayments) => void = () => {}
    const loadPayments = () =>
      new Promise<typeof syntheticPayments>((resolve) => {
        resolvePayments = resolve
      })

    render(<HomePage loadPayments={loadPayments} />)

    expect(screen.getByRole('status').textContent).toContain(
      'Loading payment activity',
    )
    resolvePayments(syntheticPayments)

    expect(await screen.findByText('$3,561.50')).toBeTruthy()
    expect(screen.getByText('8', { selector: 'strong' })).toBeTruthy()
    expect(screen.getByText('50.0%')).toBeTruthy()
    expect(screen.getByText('8 total payment attempts')).toBeTruthy()
    expect(
      screen.getByRole('img', { name: /Daily payment volume/ }),
    ).toBeTruthy()
    expect(screen.getByText('pay_demo_1048')).toBeTruthy()
  })

  it('shows a validation error for a reversed date range without hiding data', async () => {
    render(<HomePage />)
    await screen.findByText('$3,561.50')

    fireEvent.change(screen.getByLabelText('Start date'), {
      target: { value: '2026-11-27' },
    })
    fireEvent.change(screen.getByLabelText('End date'), {
      target: { value: '2026-11-26' },
    })

    expect(screen.getByRole('alert').textContent).toBe(
      'End date must be on or after start date.',
    )
    expect(screen.getByLabelText('End date').getAttribute('aria-invalid')).toBe(
      'true',
    )
    expect(screen.getByText('$3,561.50')).toBeTruthy()
  })

  it('shows an empty state and zero-safe metrics when the date range has no payments', async () => {
    render(<HomePage />)
    await screen.findByText('$3,561.50')

    fireEvent.change(screen.getByLabelText('Start date'), {
      target: { value: '2026-10-01' },
    })
    fireEvent.change(screen.getByLabelText('End date'), {
      target: { value: '2026-10-02' },
    })

    expect(await screen.findAllByText('$0.00')).toHaveLength(2)
    expect(screen.getByText('No payments found for this date range.')).toBeTruthy()
    expect(screen.getByText('No payment volume in this date range.')).toBeTruthy()
    expect(screen.getByText('0 total payment attempts')).toBeTruthy()
  })

  it('surfaces load failures and recovers when the user retries', async () => {
    const loadPayments = vi
      .fn()
      .mockRejectedValueOnce(new Error('Synthetic service unavailable'))
      .mockResolvedValueOnce(syntheticPayments)

    render(<HomePage loadPayments={loadPayments} />)

    expect(await screen.findByText('Payment activity could not be loaded')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    await waitFor(() => {
      expect(screen.getByText('$3,561.50')).toBeTruthy()
    })
    expect(loadPayments).toHaveBeenCalledTimes(2)
  })
})
