import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'

export function OperationsLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [isNavigationOpen, setIsNavigationOpen] = useState(false)
  const navigationToggleRef = useRef<HTMLButtonElement>(null)
  const firstNavigationLinkRef = useRef<HTMLAnchorElement>(null)
  const wasNavigationOpen = useRef(false)
  const { pathname } = useLocation()
  const pageLabels: Record<string, string> = {
    '/accounts': 'Accounts',
    '/payments': 'Payments',
    '/architecture': 'Architecture',
    '/features': 'Feature status',
  }
  const currentPageLabel =
    pathname.startsWith('/accounts/') ? 'Transaction history' : pageLabels[pathname] ?? 'Dashboard'
  const isDashboardPage = pathname === '/'

  useEffect(() => {
    if (!isNavigationOpen) {
      if (wasNavigationOpen.current) {
        navigationToggleRef.current?.focus()
      }
      wasNavigationOpen.current = false
      return
    }

    wasNavigationOpen.current = true
    let focusFrame = 0
    let followUpFocusFrame = 0
    focusFrame = window.requestAnimationFrame(() => {
      followUpFocusFrame = window.requestAnimationFrame(() => {
        firstNavigationLinkRef.current?.focus()
      })
    })

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsNavigationOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => {
      window.cancelAnimationFrame(focusFrame)
      window.cancelAnimationFrame(followUpFocusFrame)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isNavigationOpen])

  function closeNavigation() {
    setIsNavigationOpen(false)
  }

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="operations-shell">
        <aside
          id="primary-navigation"
          className={`sidebar${isNavigationOpen ? ' sidebar--open' : ''}`}
          aria-label="Operations sidebar"
        >
          <Link className="brand" to="/" onClick={closeNavigation}>
            <span className="brand__mark" aria-hidden="true">
              F
            </span>
            <span>FinEdge</span>
          </Link>
          <div className="workspace-switcher">
            <span className="workspace-switcher__label">Workspace</span>
            <span className="workspace-switcher__name">Demo merchant</span>
          </div>
          <nav className="sidebar__nav" aria-label="Primary navigation">
            <p className="sidebar__section-label">Workspace</p>
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `navigation-link${isActive ? ' navigation-link--active' : ''}`
              }
              ref={firstNavigationLinkRef}
              onClick={closeNavigation}
            >
              <span className="navigation-link__icon" aria-hidden="true">
                ◫
              </span>
              Dashboard
            </NavLink>
            <NavLink
              to="/accounts"
              className={({ isActive }) =>
                `navigation-link${isActive ? ' navigation-link--active' : ''}`
              }
              onClick={closeNavigation}
            >
              <span className="navigation-link__icon" aria-hidden="true">
                ◉
              </span>
              Accounts
            </NavLink>
            <NavLink
              to="/payments"
              className={({ isActive }) =>
                `navigation-link${isActive ? ' navigation-link--active' : ''}`
              }
              onClick={closeNavigation}
            >
              <span className="navigation-link__icon" aria-hidden="true">
                ⇄
              </span>
              Payments
            </NavLink>
            <NavLink
              to="/architecture"
              className={({ isActive }) =>
                `navigation-link${isActive ? ' navigation-link--active' : ''}`
              }
              onClick={closeNavigation}
            >
              <span className="navigation-link__icon" aria-hidden="true">
                ◈
              </span>
              Architecture
            </NavLink>
            <NavLink
              to="/features"
              className={({ isActive }) =>
                `navigation-link${isActive ? ' navigation-link--active' : ''}`
              }
              onClick={closeNavigation}
            >
              <span className="navigation-link__icon" aria-hidden="true">
                ◉
              </span>
              Feature status
            </NavLink>
          </nav>
          <p className="sidebar__footer">Sandbox · No real transactions</p>
        </aside>

        <div className="operations-main">
          <header className="topbar">
            <button
              ref={navigationToggleRef}
              className="navigation-toggle"
              type="button"
              aria-label={isNavigationOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={isNavigationOpen}
              aria-controls="primary-navigation"
              onClick={() => setIsNavigationOpen((isOpen) => !isOpen)}
            >
              <span aria-hidden="true">{isNavigationOpen ? '×' : '☰'}</span>
            </button>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <ol>
                {!isDashboardPage && (
                  <li>
                    <Link to="/">Dashboard</Link>
                    <span aria-hidden="true">/</span>
                  </li>
                )}
                <li aria-current="page">
                  {currentPageLabel}
                </li>
              </ol>
            </nav>
            <div className="topbar__account">
              <span className="environment-badge">
                <span aria-hidden="true" />
                Sandbox
              </span>
              <span className="account-avatar" aria-hidden="true">
                DM
              </span>
              <span className="topbar__account-name">Demo merchant</span>
              <button
                className="topbar__logout"
                type="button"
                onClick={() => void handleLogout()}
              >
                Sign out
              </button>
            </div>
          </header>
          <main id="main-content" className="page-content" tabIndex={-1}>
            <Outlet />
          </main>
          <footer className="app-footer">
            <span>FinEdge Operations</span>
            <span>Sandbox workspace · Synthetic data only</span>
          </footer>
        </div>
      </div>
    </>
  )
}
