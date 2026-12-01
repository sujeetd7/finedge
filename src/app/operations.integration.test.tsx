import { useState } from 'react'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { MOCK_AUTH_DEMO_EMAIL, MOCK_AUTH_DEMO_PASSWORD } from '@finedge/core'
import { AppRoutes } from '../App'
import { Button } from '../components/atoms/Button'
import { Modal } from '../components/molecules/Modal'
import { Table, type TableColumn } from '../components/organisms/Table'

afterEach(cleanup)

function renderRoutes(initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

async function signInAsDemo() {
  fireEvent.change(screen.getByLabelText('Email address'), {
    target: { value: MOCK_AUTH_DEMO_EMAIL },
  })
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: MOCK_AUTH_DEMO_PASSWORD },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  await waitFor(() => {
    expect(
      screen.getByRole('heading', { name: 'Dashboard', level: 1 }),
    ).toBeTruthy()
  })
}

describe('operations workspace', () => {
  it('navigates from the dashboard to payments and closes the mobile navigation', async () => {
    renderRoutes()
    await signInAsDemo()

    expect(
      screen.getByRole('heading', { name: 'Dashboard', level: 1 }),
    ).toBeTruthy()
    const navigationToggle = screen.getByRole('button', {
      name: 'Open navigation',
    })
    fireEvent.click(navigationToggle)
    const dashboardLink = screen
      .getByRole('navigation', { name: 'Primary navigation' })
      .querySelector('a')
    await waitFor(() => {
      expect(document.activeElement).toBe(dashboardLink)
    })
    expect(
      screen.getByRole('button', { name: 'Close navigation' }).getAttribute(
        'aria-expanded',
      ),
    ).toBe('true')

    fireEvent.click(screen.getByRole('link', { name: 'Payments' }))

    expect(
      screen.getByRole('heading', { name: 'Payments', level: 1 }),
    ).toBeTruthy()
    expect(screen.getByText('pay_demo_1048')).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Open navigation' }).getAttribute(
        'aria-expanded',
      ),
    ).toBe('false')
    expect(document.activeElement).toBe(navigationToggle)
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeTruthy()
  })

  it('closes the mobile navigation on Escape and returns focus to its toggle', async () => {
    renderRoutes()
    await signInAsDemo()

    const toggle = screen.getByRole('button', { name: 'Open navigation' })
    fireEvent.click(toggle)
    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen
          .getByRole('navigation', { name: 'Primary navigation' })
          .querySelector('a'),
      )
    })
    fireEvent.keyDown(document, { key: 'Escape' })

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Open navigation' }).getAttribute(
          'aria-expanded',
        ),
      ).toBe('false')
      expect(document.activeElement).toBe(toggle)
    })
  })

  it('exposes an invalid short payment search and accepts a valid query', async () => {
    renderRoutes(['/payments'])
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: MOCK_AUTH_DEMO_EMAIL },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: MOCK_AUTH_DEMO_PASSWORD },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    const search = await screen.findByRole('searchbox', {
      name: 'Search payments',
    })
    fireEvent.change(search, { target: { value: 'x' } })
    fireEvent.blur(search)

    expect(screen.getByRole('alert').textContent).toBe(
      'Enter at least 2 characters.',
    )
    expect(search.getAttribute('aria-invalid')).toBe('true')

    fireEvent.change(search, { target: { value: 'ab' } })

    expect(screen.queryByRole('alert')).toBeNull()
    expect(search.getAttribute('aria-invalid')).toBeNull()
  })

  it('keeps the table empty state readable and renders typed rows', () => {
    type ExampleRow = { reference: string; status: string }
    const columns: TableColumn<ExampleRow>[] = [
      { key: 'reference', label: 'Reference' },
      { key: 'status', label: 'Status' },
    ]

    const { rerender } = render(
      <Table
        caption="Example payments"
        columns={columns}
        rows={[]}
        getRowKey={(row) => row.reference}
        emptyMessage="No rows"
      />,
    )
    expect(screen.getByText('No rows')).toBeTruthy()

    rerender(
      <Table
        caption="Example payments"
        columns={columns}
        rows={[{ reference: 'demo-01', status: 'pending' }]}
        getRowKey={(row) => row.reference}
        emptyMessage="No rows"
      />,
    )
    expect(screen.getByText('demo-01')).toBeTruthy()
    expect(screen.getByText('pending')).toBeTruthy()
  })

  it('closes the modal on Escape and restores focus to its opener', () => {
    function ModalExample() {
      const [open, setOpen] = useState(false)

      return (
        <>
          <Button onClick={() => setOpen(true)}>Open dialog</Button>
          <Modal
            open={open}
            title="Demo details"
            onClose={() => setOpen(false)}
          >
            <p>Dialog content</p>
          </Modal>
        </>
      )
    }

    render(<ModalExample />)
    const opener = screen.getByRole('button', { name: 'Open dialog' })
    opener.focus()
    fireEvent.click(opener)

    expect(screen.getByRole('dialog', { name: 'Demo details' })).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })
})
