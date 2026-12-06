import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppProviders } from './app/providers/AppProviders'
import { AuthProvider } from './features/auth/AuthProvider'
import { RequireAuth, RequireGuest } from './features/auth/presentation/RequireAuth'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { HomePage } from './pages/HomePage'
import { PaymentsPage } from './pages/PaymentsPage'
import { AccountOverviewPage } from './pages/AccountOverviewPage'
import { AccountTransactionsPage } from './pages/AccountTransactionsPage'
import { ArchitecturePage } from './pages/ArchitecturePage'
import { FeatureStatusPage } from './pages/FeatureStatusPage'
import { OperationsLayout } from './templates/OperationsLayout'

export function AppRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<RequireGuest />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route element={<OperationsLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/accounts" element={<AccountOverviewPage />} />
            <Route path="/accounts/:accountId/transactions" element={<AccountTransactionsPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route path="/features" element={<FeatureStatusPage />} />
          </Route>
        </Route>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    </AuthProvider>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </BrowserRouter>
  )
}

export default App
