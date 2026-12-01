import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createMockAuthService,
  MOCK_AUTH_DEMO_EMAIL,
  MOCK_AUTH_DEMO_PASSWORD,
} from '@finedge/core'
import { AppRoutes } from '../App'

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

function renderRoutes(initialEntries: string[] = ['/login']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

function fillLogin(email: string, password: string) {
  fireEvent.change(screen.getByLabelText('Email address'), {
    target: { value: email },
  })
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: password },
  })
}

describe('mock authentication', () => {
  it('validates login fields and does not authenticate invalid input', async () => {
    renderRoutes()
    fillLogin('not-an-email', 'short')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Invalid email')).toBeTruthy()
    expect(screen.getByText('String must contain at least 8 character(s)')).toBeTruthy()
    expect(screen.getByLabelText('Email address').getAttribute('aria-invalid')).toBe(
      'true',
    )
    expect(screen.queryByRole('heading', { name: 'Dashboard' })).toBeNull()
  })

  it('redirects protected deep links after successful login without storing a token', async () => {
    renderRoutes(['/payments'])
    expect(
      screen.getByRole('heading', { name: 'Sign in to FinEdge' }),
    ).toBeTruthy()
    fillLogin(MOCK_AUTH_DEMO_EMAIL, MOCK_AUTH_DEMO_PASSWORD)
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(
      await screen.findByRole('heading', { name: 'Payments', level: 1 }),
    ).toBeTruthy()
    expect(window.localStorage.length).toBe(0)
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(
      await screen.findByRole('heading', { name: 'Sign in to FinEdge' }),
    ).toBeTruthy()
  })

  it('completes the forgot/reset flow and accepts the updated demo password', async () => {
    renderRoutes(['/forgot-password'])
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: MOCK_AUTH_DEMO_EMAIL },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Send reset instructions' }),
    )

    expect(
      (await screen.findByRole('status')).textContent,
    ).toContain('Demo reset code: 123456')
    fireEvent.click(
      screen.getByRole('button', { name: 'Continue to reset password' }),
    )

    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'NewDemoPass456' },
    })
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'NewDemoPass456' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }))
    expect(
      await screen.findByText('Your password has been updated.'),
    ).toBeTruthy()

    fireEvent.click(screen.getByRole('link', { name: 'Return to sign in' }))
    fillLogin(MOCK_AUTH_DEMO_EMAIL, 'NewDemoPass456')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(
      await screen.findByRole('heading', { name: 'Dashboard', level: 1 }),
    ).toBeTruthy()
  })

  it('rejects a reset code that was never requested', async () => {
    renderRoutes(['/reset-password'])
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: MOCK_AUTH_DEMO_EMAIL },
    })
    fireEvent.change(screen.getByLabelText('6-digit reset code'), {
      target: { value: '000000' },
    })
    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'NewDemoPass456' },
    })
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'DifferentDemoPass456' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }))

    expect(await screen.findByText('Passwords do not match.')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'NewDemoPass456' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }))
    expect((await screen.findByRole('alert')).textContent).toContain(
      'Reset code is invalid or expired.',
    )
  })

  it('rejects expired mock reset codes', async () => {
    let now = 1_000
    const service = createMockAuthService(() => now)
    const request = await service.requestPasswordReset({
      email: MOCK_AUTH_DEMO_EMAIL,
    })
    now += 15 * 60 * 1000

    await expect(
      service.resetPassword({
        email: MOCK_AUTH_DEMO_EMAIL,
        resetCode: request.resetCode ?? '',
        password: 'NewDemoPass456',
        confirmPassword: 'NewDemoPass456',
      }),
    ).rejects.toThrow('Reset code is invalid or expired.')
  })

  it('shows a service error when demo credentials are incorrect', async () => {
    renderRoutes()
    fillLogin(MOCK_AUTH_DEMO_EMAIL, 'WrongDemoPass456')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Email or password is incorrect.',
    )
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Dashboard' })).toBeNull()
    })
  })
})
