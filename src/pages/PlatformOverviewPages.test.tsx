import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MockPlatformOverviewProvider,
  usePlatformOverview,
  type PlatformOverview,
} from '@finedge/core'
import { ArchitecturePage } from './ArchitecturePage'
import { FeatureStatusPage } from './FeatureStatusPage'

vi.mock('@finedge/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@finedge/core')>()
  return { ...actual, usePlatformOverview: vi.fn() }
})

const queryHook = vi.mocked(usePlatformOverview)
let overview: PlatformOverview

function setQueryResult(
  result: Partial<ReturnType<typeof usePlatformOverview>>,
) {
  queryHook.mockReturnValue({
    data: overview,
    isError: false,
    isLoading: false,
    refetch: vi.fn(),
    ...result,
  } as ReturnType<typeof usePlatformOverview>)
}

describe('platform overview pages', () => {
  afterEach(cleanup)

  beforeEach(async () => {
    overview = await new MockPlatformOverviewProvider({ delayMs: 0 }).getOverview({
      workspaceId: 'ws_demo_01',
    })
    queryHook.mockReset()
    setQueryResult({})
  })

  it('switches between C4 maps while keeping nodes and relationships together', () => {
    render(<ArchitecturePage />)

    expect(screen.getByRole('heading', { name: 'System context' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Containers/ }))

    expect(screen.getByRole('heading', { name: 'Containers' })).toBeTruthy()
    expect(screen.getByText('React Native')).toBeTruthy()
    expect(screen.getAllByText('HTTPS · typed API')).toHaveLength(2)
  })

  it('validates feature search and filters the feature cards', () => {
    render(<FeatureStatusPage />)
    const search = screen.getByRole('searchbox', { name: 'Search features' })

    fireEvent.change(search, { target: { value: 'p' } })
    expect(screen.getByRole('alert').textContent).toContain(
      'Enter at least 2 characters to search.',
    )

    fireEvent.change(search, { target: { value: 'pay' } })
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Payments' })).toBeTruthy()
    expect(
      screen.queryByRole('heading', { name: 'Lending marketplace' }),
    ).toBeNull()
  })

  it('shows a retryable failure and supports the empty workspace state', () => {
    const refetch = vi.fn()
    setQueryResult({ data: undefined, isError: true, refetch })
    const { rerender } = render(<ArchitecturePage />)

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(refetch).toHaveBeenCalledOnce()

    setQueryResult({
      data: { ...overview, architectureLevels: [], features: [] },
    })
    rerender(<ArchitecturePage />)
    expect(
      screen.getByRole('heading', { name: 'No architecture maps yet' }),
    ).toBeTruthy()
  })
})
