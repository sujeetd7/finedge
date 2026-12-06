import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import {
  MockAccountDataProvider,
  createAccountApi,
} from '@finedge/core'
import { AccountOverviewPage } from './AccountOverviewPage'
import { AccountTransactionsPage } from './AccountTransactionsPage'

afterEach(cleanup)

const accountId = 'c0000000-0000-4000-8000-000000000001'

function renderAccounts(api = createAccountApi(new MockAccountDataProvider({ delayMs: 0 }))) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/accounts']}>
        <Routes>
          <Route path="/accounts" element={<AccountOverviewPage api={api} />} />
          <Route
            path="/accounts/:accountId/transactions"
            element={<AccountTransactionsPage api={api} />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

function renderTransactions(
  api = createAccountApi(new MockAccountDataProvider({ delayMs: 0 })),
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        initialEntries={[`/accounts/${accountId}/transactions`]}
      >
        <Routes>
          <Route
            path="/accounts/:accountId/transactions"
            element={<AccountTransactionsPage api={api} />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('account screens', () => {
  it('shows loading and then individual synthetic balances without cross-currency totals', async () => {
    let release: (() => void) | undefined
    const provider = new MockAccountDataProvider({ delayMs: 0 })
    const api = createAccountApi({
      async getOverview(query) {
        await new Promise<void>(resolve => {
          release = resolve
        })
        return provider.getOverview(query)
      },
      getTransactions: query => provider.getTransactions(query),
    })

    renderAccounts(api)
    expect(screen.getByRole('status').textContent).toContain(
      'Loading account balances',
    )
    release?.()

    expect(await screen.findByText('Operating account')).toBeTruthy()
    expect(screen.getByText('$2,458.90')).toBeTruthy()
    expect(screen.getByText('€1,634.50')).toBeTruthy()
    expect(screen.getAllByText('CA$991.00')).toHaveLength(2)
    const transactionsLink = screen.getByRole('link', {
      name: 'View transactions for Operating account',
    })
    expect(transactionsLink.getAttribute('href')).toBe(
      `/accounts/${accountId}/transactions`,
    )
    expect(screen.getByText(/balances shown separately by currency/)).toBeTruthy()
    fireEvent.click(transactionsLink)
    expect(await screen.findByText('Transaction history')).toBeTruthy()
    expect(await screen.findByText('Demo supply purchase')).toBeTruthy()
  })

  it('shows an explicit empty account state', async () => {
    renderAccounts(
      createAccountApi(
        new MockAccountDataProvider({ mode: 'empty', delayMs: 0 }),
      ),
    )

    expect(await screen.findByText('No accounts yet')).toBeTruthy()
  })

  it('offers retry on failure and recovers through the typed API', async () => {
    let attempts = 0
    const provider = new MockAccountDataProvider({ delayMs: 0 })
    const api = createAccountApi({
      async getOverview(query) {
        attempts += 1
        if (attempts === 1) {
          throw {
            status: 503,
            code: 'NETWORK_ERROR',
            message: 'Synthetic account API unavailable.',
          }
        }
        return provider.getOverview(query)
      },
      getTransactions: query => provider.getTransactions(query),
    })
    renderAccounts(api)

    expect(
      await screen.findByText('Accounts could not be loaded'),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Operating account')).toBeTruthy()
    expect(attempts).toBe(2)
  })

  it('loads transaction history and applies search and direction filters', async () => {
    renderTransactions()

    expect(await screen.findByText('Demo supply purchase')).toBeTruthy()
    fireEvent.change(
      screen.getByRole('searchbox', { name: 'Search transactions' }),
      { target: { value: 'processor' } },
    )

    expect(await screen.findByText('Card settlement')).toBeTruthy()
    expect(screen.getByText('Processing fee')).toBeTruthy()
    expect(screen.queryByText('Demo supply purchase')).toBeNull()

    fireEvent.change(screen.getByLabelText('Direction'), {
      target: { value: 'credit' },
    })
    expect(await screen.findByText('Card settlement')).toBeTruthy()
    expect(screen.queryByText('Processing fee')).toBeNull()
  })

  it('validates filters before sending a query and exposes retryable failures', async () => {
    renderTransactions()
    await screen.findByText('Demo supply purchase')
    fireEvent.change(
      screen.getByRole('searchbox', { name: 'Search transactions' }),
      { target: { value: 'x' } },
    )
    expect(screen.getByRole('alert').textContent).toBe(
      'Enter at least 2 characters to search.',
    )

    fireEvent.change(
      screen.getByRole('searchbox', { name: 'Search transactions' }),
      { target: { value: '' } },
    )
    fireEvent.change(screen.getByLabelText('From'), {
      target: { value: '2026-12-06' },
    })
    fireEvent.change(screen.getByLabelText('To'), {
      target: { value: '2026-12-04' },
    })
    expect(screen.getByRole('alert').textContent).toBe(
      'Start date must be on or before end date.',
    )

    let attempts = 0
    const provider = new MockAccountDataProvider({ delayMs: 0 })
    const failingApi = createAccountApi({
      getOverview: query => provider.getOverview(query),
      async getTransactions(query) {
        attempts += 1
        if (attempts === 1) {
          throw {
            status: 503,
            code: 'NETWORK_ERROR',
            message: 'Synthetic transaction API unavailable.',
          }
        }
        return provider.getTransactions(query)
      },
    })
    cleanup()
    renderTransactions(failingApi)
    expect(
      await screen.findByText('Transaction history could not be loaded'),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Demo supply purchase')).toBeTruthy()
    expect(attempts).toBe(2)
  })

  it('shows a no-transactions state for a new account', async () => {
    renderTransactions(
      createAccountApi(
        new MockAccountDataProvider({ mode: 'empty', delayMs: 0 }),
      ),
    )

    expect(await screen.findByText('No transactions found')).toBeTruthy()
  })
})
