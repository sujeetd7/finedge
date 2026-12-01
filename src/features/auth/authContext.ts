import { createContext } from 'react'
import type {
  AuthUser,
  ForgotPasswordInput,
  LoginInput,
  PasswordResetRequestResult,
  ResetPasswordInput,
} from '@finedge/core'

export interface AuthContextValue {
  user: AuthUser | null
  login(input: LoginInput): Promise<void>
  logout(): Promise<void>
  requestPasswordReset(
    input: ForgotPasswordInput,
  ): Promise<PasswordResetRequestResult>
  resetPassword(input: ResetPasswordInput): Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
