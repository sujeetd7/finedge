# FinEdge Web

The web app owns its UI and platform integrations. Shared, headless business
logic is provided by the sibling [`@finedge/core`](../finedge-framework)
framework package, allowing web and mobile apps to use the same feature
contracts without sharing platform-specific UI.

## Architecture

```text
src/
  app/
    providers/                  Framework and app-level provider composition
    platform/web/               Browser implementations of framework ports
  features/
    <feature>/
      domain/                   Business rules and repository contracts
      application/              Use cases and orchestration
      infrastructure/           Feature-specific adapters
      presentation/             Web hooks and view state
  components/
    atoms/                       Web UI primitives
    molecules/                   Combinations of atoms
    organisms/                   Feature-sized UI sections
  templates/                     Page layouts and slots
  pages/                         Route-level page composition
```

Keep dependencies flowing inward: UI calls feature presentation/application
logic; application logic depends on domain contracts; infrastructure implements
those contracts. Compose implementations at the app boundary. Keep atoms
focused, then compose them into molecules, organisms, templates, and pages.

`AppProviders` initializes TanStack Query and `@finedge/core` for the web
runtime. `createWebServices` supplies browser storage and React Router
navigation through the framework's platform-neutral ports. Pass a typed
`FinEdgeOverrides` value to `AppProviders` when an app needs to replace a
framework feature method or service; omit it to use framework defaults.

For mobile, create a separate UI Atomic Design tree and its own platform
adapters (for example, native storage and navigation), then mount the same
framework provider with those adapters. Do not import `app/platform/web` or
web components into mobile.

The counter is a small example of domain/application/infrastructure separation
and is intentionally app-local; move cross-platform business capabilities
into `@finedge/core`.

## Day 02: Reusable operations layout

**Status: VALIDATED**

### What / Why / How / Where used

- **What:** A shared operations shell with a sidebar, top bar, route-aware
  breadcrumbs, dashboard empty state, payments placeholder, and reusable
  Button, Input, Modal, and Table components.
- **Why:** Operations screens need consistent navigation and interaction
  patterns across desktop and mobile, without coupling page content to a
  particular payment provider.
- **How:** `OperationsLayout` renders child routes through React Router's
  `Outlet`. Shared CSS variables define color, border, radius, typography, and
  surface tokens. Components expose typed props, and payment search uses a
  small domain validator.
- **Where used:** The layout wraps the dashboard and payments routes. Future
  operations screens can be added as sibling routes and reuse the same
  primitives.

At this point in the implementation, the payments table intentionally showed
an empty state. There is no live provider or transaction processing; the
workspace is explicitly presented as a sandbox.

### Setup and checks

```sh
npm install
npm run dev
npm test
npm run lint
npm run build
```

Verification completed: `npm test` (2 files, 7 tests), `npm run lint`, and
`npm run build` all pass. Browser screenshots were captured for the dashboard
and payments placeholder; the layout and navigation were manually checked at
390px and 1280px widths.

### Design trade-off

This slice uses the existing React Router, local search state, and a typed
empty table rather than inventing payment records or adding a provider/API
integration. That keeps the layout usable and honest while leaving data
loading, provider errors, and transaction flows to the feature that defines
those contracts.

### Interview explanation

I replaced the starter screen with a reusable route layout instead of building
navigation separately into each page. The shell owns responsive navigation,
breadcrumbs, and sandbox context, while route pages only own their content.
Typed primitives centralize semantics and styling, and the payment search
validator is a small domain rule with focused tests. Since no payment API is
defined yet, the payments screen stays an explicit empty placeholder rather
than displaying fabricated activity or implying that funds can be processed.

## Framework dependency

This workspace uses the sibling repository for local development:

```sh
cd ../finedge-framework
npm run build
cd ../finedge
npm install
```

The npm `install-links` setting installs the local framework package as a
package copy, allowing its React peer dependency to resolve from this app.

## Day 03: Authentication UI and protected routes

**Status: VALIDATED**

### What / Why / How / Where used

- **What:** Responsive login, forgot-password, and reset-password screens,
  reusable Zod schemas and mock auth service, and a protected operations route
  boundary.
- **Why:** Establish a safe, testable authentication flow before wiring a real
  identity provider. The daily scope is mock-only and must not persist tokens.
- **How:** The headless `@finedge/core` package validates credentials and
  password-reset input and owns the in-memory mock session/reset rules. The web
  app supplies accessible forms, pending/error feedback, and React Router
  guards. An unauthenticated deep link is saved and restored after login.
- **Where used:** `/login`, `/forgot-password`, and `/reset-password` are
  public routes. The dashboard and payments routes require a live in-memory
  session; signing out clears it. The mock session and password are lost on
  page refresh, and no token is written to `localStorage`.

The mock demo account is `demo@finedge.dev` / `FinEdgeDemo123`. The mock
password-reset code is shown only in the demo UI; it expires after 15 minutes
and is single-use. These values and flows are for synthetic sandbox testing,
not production authentication.

### Design trade-off and failure scenario

The app keeps the session in memory rather than adding token persistence or a
real identity provider. This makes the no-token acceptance criterion explicit
and keeps platform-specific persistence out of the shared auth rules, at the
cost of requiring a new sign-in after refresh. Invalid credentials and invalid,
expired, or reused reset codes fail visibly; malformed form values are rejected
by the shared schemas before the mock service is called.

### Interview explanation

I separated authentication rules from the web presentation. The shared core
owns Zod contracts and a deterministic mock service; the web app owns form
state, accessible feedback, and route-level composition. Protected routes
preserve the original pathname and return there after a successful login,
while guest routes redirect signed-in users away from account recovery. The
mock session exists only in memory, so the demo cannot accidentally imply
production token storage. In a real deployment, the mock service would be
replaced at the provider boundary by an identity adapter with server-managed
sessions and a reset flow that never reveals a code to the client.

### Manual verification

1. Start the app with `npm run dev`.
2. Visit `/payments` while signed out; confirm redirect to `/login`.
3. Use the demo credentials; confirm return to `/payments`, then sign out.
4. Request a reset for the demo email, use the displayed code once, and sign in
   with the new password. Confirm invalid/expired codes show an error.
5. Inspect browser storage and confirm no authentication token was written to
   `localStorage`.

### Validation evidence

- `npm test` — 3 test files, 13 tests passed (including form validation,
  login/reset success, invalid credentials/codes, reset expiry, protected
  deep-link return, sign-out, and empty `localStorage`).
- `npm run lint` and `npm run build` — passed.
- In the shared framework package, `npm run typecheck` and `npm run build` —
  passed.
- Browser check — opened `/payments` while signed out, logged in with the
  synthetic demo account, arrived back at `/payments`, and confirmed
  `localStorageKeys: []`. Completed the forgot/reset flow in the browser and
  signed in with the updated mock password. The login screen screenshot was
  captured during this check.

## Day 04: Merchant operations dashboard

**Status: VALIDATED**

### What / Why / How / Where used

- **What:** A responsive merchant operations dashboard with total payment
  volume, payment count, success rate, pending volume, a daily volume chart,
  outcome distribution, recent payments, and inclusive date filters.
- **Why:** Give a merchant a quick, consistent view of payment activity and
  catch date-range or service-load problems without implying real funds were
  moved.
- **How:** The payments domain owns typed synthetic fixtures, date-range
  validation, and cent-based aggregation. The page consumes that contract,
  shows loading/retry/empty/error states, and draws the chart as accessible
  responsive SVG. All totals and outcome counts are derived from the same
  filtered payment records.
- **Where used:** The protected `/` dashboard route inside `OperationsLayout`.
  The existing `/payments` page remains a separate placeholder; no provider,
  API, or card data is involved.

### Failure scenario and design trade-off

An unavailable activity service shows an explicit error and Retry action;
reversed or impossible dates show a field-associated validation error and do
not silently replace the current metrics. This slice uses synthetic fixtures
and native SVG instead of adding a charting dependency or backend service.
That keeps the dashboard self-contained and deterministic, but its values are
demo-only and must be replaced with an authenticated, server-backed source
before operational use.

### Interview explanation

I kept the dashboard read-only and built its KPIs, chart, outcome distribution,
and recent-payment list from one typed filtered dataset. Aggregation uses
integer cents to avoid floating-point currency drift, and the domain tests
verify that daily chart volume and status counts reconcile to that dataset.
The date validator rejects impossible and reversed ranges, while the
presentation exposes loading, retryable error, and zero-result states. I used
inline SVG rather than adding a chart package because this screen needs one
simple responsive series and the trade-off favors lower dependency and setup
cost. The fixture provider can be replaced at the page boundary without
changing the aggregation rules.

### Completion checklist

- [x] Read the concept and record What / Why / How / Where used.
- [x] Build dashboard KPIs, payment volume chart, outcomes, recent payments,
  and date filter with synthetic fixtures.
- [x] Add happy-path, validation-failure, service-failure, and edge-case tests.
- [x] Run the app and capture browser/test evidence.
- [x] Record a design trade-off and interview explanation.

### Verification evidence

- `npm test` — 5 files and 21 tests pass, including dashboard loading/retry,
  date validation, empty data, and fixture reconciliation.
- `npm run lint` and `npm run build` — pass.
- Manual browser check — signed in with the sandbox demo account. Filtering
  Nov 24–26 showed `$651.50` across 3 attempts; the complete fixture set
  reconciled to `$3,561.50` across 8 attempts (4 succeeded, 2 failed, 2
  pending). No horizontal overflow was measured at 390px or 1280px. A dashboard
  screenshot is attached in the Copilot session, and a validation summary is
  saved with session artifacts. Data is explicitly labeled synthetic; no
  provider calls are made.

When consuming a published framework package, replace the local `file:`
dependency in `package.json` with the published `@finedge/core` version.

## Day 05: Payments list and filters

**Status: VALIDATED**

### What / Why / How / Where used

- **What:** A searchable, sortable, paginated payment table with combined
  status, inclusive date, currency, and payment-method filters.
- **Why:** Give operators a quick way to find and inspect payment attempts
  while keeping the demo safe and transparent.
- **How:** Typed synthetic records and filter/sort/pagination rules live in the
  payments domain. The page uses React Router query parameters as its state,
  resets pagination when filters or sort order change, and exposes sortable
  table headers, labeled filters, validation feedback, and empty states.
- **Where used:** Protected `/payments` route. Query parameters `q`, `status`,
  `from`, `to`, `currency`, `method`, `sort`, `dir`, and `page` preserve the
  current view on refresh and when sharing a URL.

### Failure scenario and design trade-off

One-character searches and invalid or reversed date ranges show associated
validation feedback; invalid date constraints do not silently narrow the
results. A stale page number is clamped to the last available page, and a
filter combination with no matches has a dedicated empty state. The list uses
local synthetic fixtures instead of introducing a payment service/API. This
makes behavior deterministic and safe for this learning slice, but the
fixtures must be replaced with a validated server-side source before
operational use.

### Interview explanation

The list treats the URL as the durable source of filter, sort, and page state,
so refreshes and copied links reproduce the same view. Domain functions keep
filtering and numeric sorting independent of React, and pagination is clamped
after filtering so stale page links cannot show a blank table accidentally.
Changing a filter or sort order starts at page one. I used a compact set of
synthetic, multi-currency records rather than wiring a provider, keeping the
screen read-only and avoiding any implication that it processes funds.

### Completion checklist and evidence

- [x] Read the concept and record What / Why / How / Where used.
- [x] Implement searchable, sortable, paginated table; status, date, currency,
  and payment-method filters; and URL query sync.
- [x] Test combined filtering, validation failure, pagination reset, sorting,
  and empty/out-of-range pagination.
- [x] Run targeted tests, lint, and build; use their output as validation
  evidence for the screen.
- [x] Record a design trade-off, failure scenario, and interview explanation.
- [x] Update status to **VALIDATED**.

Validation evidence: `npm test` passed (7 test files, 28 tests),
`npm run lint` passed, and `npm run build` passed. The app was launched with
`npm run dev`, the protected `/payments` route was opened after sandbox sign-in,
and a browser screenshot of the list was captured.

Manual verification: run `npm run dev`, sign in with the sandbox credentials,
open `/payments`, combine filters, sort a column, paginate, refresh the page,
and verify the URL restores the selected state. All records are synthetic;
there is no connected provider and no real payment activity.

## Development

```sh
npm run dev
npm run lint
npm run build
```

## Platform overview

The protected `/architecture` and `/features` routes use the shared
`usePlatformOverview` typed API from `@finedge/core`. Architecture provides
C4 context, container, component, and code views; Feature status includes
search validation, status filters, delivery progress, and evidence. The
default provider returns synthetic sandbox data only. No customer screen,
financial credentials, or live partner integration is included.

## Account overview and transaction history

**Status: IMPLEMENTED_NOT_VALIDATED.** Protected `/accounts` and
`/accounts/:accountId/transactions` routes use the shared typed account API.
The pages display per-currency balances, searchable/directional/date-filtered
transaction history, bounded pagination, and accessible loading, empty,
validation, retryable-error, and successful states. The default provider is
synthetic; the versioned account read endpoints are contract-only in the
backend, so no live balances or transactions are implied.

Automated proof: `npm test` (37 tests), `npm run lint`, and `npm run build`.
The local browser smoke test covered the overview-to-history route, search,
date validation, and a 375px viewport without page-level horizontal overflow.
Production-backend validation remains outstanding.
