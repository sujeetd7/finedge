import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { PaymentsPage } from './PaymentsPage'

afterEach(cleanup)

function LocationProbe() {
  const location = useLocation()
  return <output aria-label="Current URL">{location.pathname}{location.search}</output>
}

function renderPayments(initialEntry = '/payments') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <PaymentsPage />
      <LocationProbe />
    </MemoryRouter>,
  )
}

describe('PaymentsPage', () => {
  it('renders an accessible table and applies all URL-synced filters together', () => {
    renderPayments(
      '/payments?status=succeeded&from=2026-11-24&to=2026-11-27&currency=USD&method=card',
    )

    expect(screen.getByRole('table', {
      name: 'Payments matching the selected filters',
    })).toBeTruthy()
    expect(screen.getByText('pay_demo_1048')).toBeTruthy()
    expect(screen.queryByText('pay_demo_1045')).toBeNull()
    expect(screen.getByText('Showing 1–1 of 1 payments')).toBeTruthy()
  })

  it('resets pagination when a search filter changes and syncs the URL', async () => {
    renderPayments('/payments?page=2')
    expect(screen.getByText('Page 2 of 3')).toBeTruthy()
    expect(screen.getByText('pay_demo_1043')).toBeTruthy()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search payments' }), {
      target: { value: 'pay_demo_1048' },
    })

    expect(screen.getByText('Page 1 of 1')).toBeTruthy()
    expect(screen.getByText('pay_demo_1048')).toBeTruthy()
    await waitFor(() => {
      expect(screen.getByLabelText('Current URL').textContent).toBe(
        '/payments?q=pay_demo_1048',
      )
    })
  })

  it('shows validation feedback for a short query', () => {
    renderPayments()
    const search = screen.getByRole('searchbox', { name: 'Search payments' })
    fireEvent.change(search, { target: { value: 'x' } })

    expect(screen.getByRole('alert').textContent).toBe(
      'Enter at least 2 characters.',
    )
    expect(search.getAttribute('aria-invalid')).toBe('true')
  })

  it('shows a no-results state and clamps an out-of-range URL page', async () => {
    renderPayments('/payments?status=pending&currency=CAD&page=7')
    expect(screen.getByText('No payments match these filters.')).toBeTruthy()
    expect(screen.getByText('Page 1 of 1')).toBeTruthy()
    await waitFor(() => {
      expect(screen.getByLabelText('Current URL').textContent).toBe(
        '/payments?status=pending&currency=CAD',
      )
    })
  })
})
