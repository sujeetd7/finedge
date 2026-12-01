import {
  useState,
  type PropsWithChildren,
} from 'react'
import {
  createMockAuthService,
  type AuthUser,
  type MockAuthService,
} from '@finedge/core'
import { AuthContext, type AuthContextValue } from './authContext'

type AuthProviderProps = PropsWithChildren<{
  service?: MockAuthService
}>

export function AuthProvider({ children, service }: AuthProviderProps) {
  const [authService] = useState(() => service ?? createMockAuthService())
  const [user, setUser] = useState<AuthUser | null>(() =>
    authService.getSession(),
  )

  const value: AuthContextValue = {
    user,
    async login(input) {
      setUser(await authService.login(input))
    },
    async logout() {
      await authService.logout()
      setUser(null)
    },
    requestPasswordReset: (input) => authService.requestPasswordReset(input),
    resetPassword: (input) => authService.resetPassword(input),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
