import { useState } from 'react'
import {
  FeatureStatusFilterSchema,
  usePlatformOverview,
  type FeatureStatus,
  type PlatformOverview,
  type PlatformOverviewQueryResult,
} from '@finedge/core'
import { Button } from '../components/atoms/Button'
import './platform-overview.css'

type StatusFilter = 'all' | FeatureStatus['status']
const workspaceQuery = { workspaceId: 'ws_demo_01' }

const statusOptions: Array<{ label: string; value: StatusFilter }> = [
  { label: 'All statuses', value: 'all' },
  { label: 'Planned', value: 'planned' },
  { label: 'In progress', value: 'in-progress' },
  { label: 'Validated', value: 'validated' },
  { label: 'Blocked', value: 'blocked' },
]

const statusLabels: Record<FeatureStatus['status'], string> = {
  planned: 'Planned',
  'in-progress': 'In progress',
  validated: 'Validated',
  blocked: 'Blocked',
}

export function FeatureStatusPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const query: PlatformOverviewQueryResult =
    usePlatformOverview(workspaceQuery)
  const { data, isError, isFetching, isLoading, refetch } = query
  const overview: PlatformOverview | undefined = data
  const filterResult = FeatureStatusFilterSchema.safeParse({ search, status })
  const filterError = filterResult.success
    ? undefined
    : filterResult.error.issues[0]?.message
  const features =
    overview && filterResult.success
      ? overview.features.filter((feature) => {
          const normalizedSearch = filterResult.data.search.toLowerCase()
          const matchesSearch =
            !normalizedSearch ||
            `${feature.name} ${feature.category} ${feature.summary}`
              .toLowerCase()
              .includes(normalizedSearch)
          const matchesStatus =
            filterResult.data.status === 'all' ||
            feature.status === filterResult.data.status
          return matchesSearch && matchesStatus
        })
      : []

  if (isLoading) {
    return (
      <section className="page" aria-labelledby="features-title">
        <PageHeading />
        <div className="platform-state" role="status" aria-live="polite">
          <span className="loading-indicator" aria-hidden="true" />
          Loading feature status…
        </div>
      </section>
    )
  }

  if (isError || !overview) {
    return (
      <section className="page" aria-labelledby="features-title">
        <PageHeading />
        <div className="platform-state platform-state--error" role="alert">
          <div>
            <h2>Feature status could not be loaded</h2>
            <p>Retry the typed workspace request to refresh the dashboard.</p>
          </div>
          <Button onClick={() => void refetch()}>Try again</Button>
        </div>
      </section>
    )
  }

  const validatedCount = overview.features.filter(
    (feature) => feature.status === 'validated',
  ).length
  const activeCount = overview.features.filter(
    (feature) => feature.status === 'in-progress',
  ).length
  const blockedCount = overview.features.filter(
    (feature) => feature.status === 'blocked',
  ).length

  return (
    <section className="page" aria-labelledby="features-title">
      <PageHeading />
      <div className="platform-toolbar">
        <p className="platform-description">
          Delivery progress, evidence, and open gates across the FinEdge
          portfolio.
        </p>
        <span className="status-pill" role="status" aria-live="polite">
          {isFetching ? 'Refreshing · Sandbox' : 'Loaded · Sandbox · Synthetic status'}
        </span>
      </div>

      <div className="kpi-grid feature-status-summary" aria-label="Feature summary">
        <SummaryCard label="Total features" value={overview.features.length} />
        <SummaryCard label="Validated" tone="success" value={validatedCount} />
        <SummaryCard label="In progress" tone="primary" value={activeCount} />
        <SummaryCard label="Blocked" tone="warning" value={blockedCount} />
      </div>

      <section className="surface feature-status-panel" aria-labelledby="feature-list-title">
        <div className="surface__heading">
          <div>
            <h2 id="feature-list-title">Feature delivery</h2>
            <p>Validation means automated evidence exists; it does not mean production approval.</p>
          </div>
          <Button
            disabled={isFetching}
            onClick={() => void refetch()}
            variant="secondary"
          >
            {isFetching ? 'Refreshing…' : 'Refresh status'}
          </Button>
        </div>

        <div className="feature-status-filters">
          <label>
            <span>Search features</span>
            <input
              aria-describedby={filterError ? 'feature-search-error' : undefined}
              aria-invalid={Boolean(filterError)}
              maxLength={61}
              onChange={(event) => setSearch(event.currentTarget.value)}
              placeholder="Name, category, or summary"
              type="search"
              value={search}
            />
          </label>
          <label>
            <span>Status</span>
            <select
              onChange={(event) => {
                const nextStatus = event.currentTarget.value
                if (isStatusFilter(nextStatus)) setStatus(nextStatus)
              }}
              value={status}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {filterError && (
            <p className="feature-status-filter-error" id="feature-search-error" role="alert">
              {filterError}
            </p>
          )}
        </div>

        {overview.features.length === 0 ? (
          <div className="platform-empty" role="status">
            <h3>No feature data yet</h3>
            <p>Status updates will appear when features are published.</p>
          </div>
        ) : filterError ? null : features.length === 0 ? (
          <div className="platform-empty" role="status">
            <h3>No features match these filters</h3>
            <p>Change your search or status filter to see more results.</p>
            <Button
              onClick={() => {
                setSearch('')
                setStatus('all')
              }}
              variant="secondary"
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="feature-status-list">
            {features.map((feature) => (
              <article className="feature-status-card" key={feature.id}>
                <div className="feature-status-card__header">
                  <div>
                    <p className="feature-status-card__category">{feature.category}</p>
                    <h3>{feature.name}</h3>
                  </div>
                  <span className={`feature-status-badge feature-status-badge--${feature.status}`}>
                    {statusLabels[feature.status]}
                  </span>
                </div>
                <p className="feature-status-card__summary">{feature.summary}</p>
                <div className="feature-status-progress">
                  <div className="feature-status-progress__header">
                    <span>Delivery progress</span>
                    <span>{feature.progressPercent}%</span>
                  </div>
                  <div
                    className="feature-status-progress__track"
                    role="progressbar"
                    aria-label={`${feature.name} delivery progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={feature.progressPercent}
                  >
                    <span style={{ width: `${feature.progressPercent}%` }} />
                  </div>
                </div>
                <div className="feature-status-card__evidence">
                  <strong>Evidence / next gate</strong>
                  <p>{feature.evidence}</p>
                </div>
              </article>
            ))}
          </div>
        )}
        <p className="demo-notice">
          Synthetic workspace data only. No real financial credentials or
          provider status are displayed.
        </p>
      </section>
    </section>
  )
}

function isStatusFilter(value: string): value is StatusFilter {
  return statusOptions.some((option) => option.value === value)
}

function SummaryCard({
  label,
  tone,
  value,
}: {
  label: string
  tone?: 'primary' | 'success' | 'warning'
  value: number
}) {
  return (
    <article className="kpi-card">
      <p>{label}</p>
      <strong className={tone ? `feature-summary-value--${tone}` : undefined}>
        {value}
      </strong>
      <span>Current workspace</span>
    </article>
  )
}

function PageHeading() {
  return (
    <header className="page-heading">
      <p className="eyebrow">Delivery operations</p>
      <h1 id="features-title">Feature status dashboard</h1>
      <p className="page-description">
        See what is planned, in progress, validated, or waiting on a gate.
      </p>
    </header>
  )
}
