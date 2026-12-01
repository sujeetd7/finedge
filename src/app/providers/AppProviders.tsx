import { useMemo, useState, type PropsWithChildren } from 'react'
import {
  FinEdgeProvider,
  type FinEdgeOverrides,
} from '@finedge/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { createWebServices } from '../platform/web/createWebServices'

type AppProvidersProps = PropsWithChildren<{
  overrides?: FinEdgeOverrides
}>

export function AppProviders({ children, overrides }: AppProvidersProps) {
  const navigate = useNavigate()
  const [queryClient] = useState(() => new QueryClient())
  const services = useMemo(() => createWebServices(navigate), [navigate])

  return (
    <QueryClientProvider client={queryClient}>
      <FinEdgeProvider services={services} overrides={overrides}>
        {children}
      </FinEdgeProvider>
    </QueryClientProvider>
  )
}
