import { useState } from 'react'
import {
  usePlatformOverview,
  type ArchitectureLevel,
  type PlatformOverview,
  type PlatformOverviewQueryResult,
} from '@finedge/core'
import { Button } from '../components/atoms/Button'
import './platform-overview.css'

const workspaceQuery = { workspaceId: 'ws_demo_01' }

export function ArchitecturePage() {
  const [selectedLevel, setSelectedLevel] =
    useState<ArchitectureLevel['id']>('context')
  const query: PlatformOverviewQueryResult =
    usePlatformOverview(workspaceQuery)
  const { data, isError, isFetching, isLoading, refetch } = query
  const overview: PlatformOverview | undefined = data

  if (isLoading) {
    return (
      <section className="page" aria-labelledby="architecture-title">
        <PageHeading />
        <div className="platform-state" role="status" aria-live="polite">
          <span className="loading-indicator" aria-hidden="true" />
          Loading architecture maps…
        </div>
      </section>
    )
  }

  if (isError || !overview) {
    return (
      <section className="page" aria-labelledby="architecture-title">
        <PageHeading />
        <div className="platform-state platform-state--error" role="alert">
          <div>
            <h2>Architecture maps could not be loaded</h2>
            <p>Retry the typed workspace request. No provider data is exposed.</p>
          </div>
          <Button onClick={() => void refetch()}>Try again</Button>
        </div>
      </section>
    )
  }

  if (overview.architectureLevels.length === 0) {
    return (
      <section className="page" aria-labelledby="architecture-title">
        <PageHeading />
        <div className="platform-empty" role="status">
          <h2>No architecture maps yet</h2>
          <p>Maps will appear when they are published to this workspace.</p>
        </div>
      </section>
    )
  }

  const activeLevel =
    overview.architectureLevels.find(({ id }) => id === selectedLevel) ??
    overview.architectureLevels[0]

  return (
    <section className="page" aria-labelledby="architecture-title">
      <PageHeading />
      <div className="platform-toolbar">
        <p className="platform-description">
          System context, containers, components, and code boundaries for the
          FinEdge platform.
        </p>
        <span className="status-pill" role="status" aria-live="polite">
          {isFetching ? 'Refreshing · Sandbox' : 'Loaded · Sandbox · Synthetic map'}
        </span>
      </div>

      <fieldset className="architecture-levels">
        <legend>Choose a C4 map level</legend>
        <div className="architecture-levels__options">
          {overview.architectureLevels.map((level) => (
            <button
              aria-pressed={activeLevel.id === level.id}
              className={`architecture-level${activeLevel.id === level.id ? ' architecture-level--active' : ''}`}
              key={level.id}
              onClick={() => setSelectedLevel(level.id)}
              type="button"
            >
              <span>{level.name}</span>
              <span className="architecture-level__count">
                {level.nodes.length} elements
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <section className="surface architecture-map" aria-labelledby="map-title">
        <div className="surface__heading architecture-map__heading">
          <div>
            <p className="eyebrow">{activeLevel.id} level</p>
            <h2 id="map-title">{activeLevel.name}</h2>
            <p>{activeLevel.description}</p>
          </div>
          <Button
            disabled={isFetching}
            onClick={() => void refetch()}
            variant="secondary"
          >
            {isFetching ? 'Refreshing…' : 'Refresh map'}
          </Button>
        </div>

        <div className="architecture-nodes" aria-label={`${activeLevel.name} elements`}>
          {activeLevel.nodes.map((node) => (
            <article
              className={`architecture-node architecture-node--${node.type}`}
              key={node.id}
            >
              <div className="architecture-node__heading">
                <h3>{node.label}</h3>
                <span>{node.type.replace('-', ' ')}</span>
              </div>
              <p>{node.description}</p>
            </article>
          ))}
        </div>

        <section className="architecture-relationships" aria-labelledby="relationships-title">
          <h3 id="relationships-title">Relationships</h3>
          {activeLevel.relationships.length === 0 ? (
            <p className="platform-empty platform-empty--compact" role="status">
              No relationships documented for this map.
            </p>
          ) : (
            <ol>
              {activeLevel.relationships.map((relationship, index) => {
                const source = activeLevel.nodes.find(
                  ({ id }) => id === relationship.from,
                )?.label
                const target = activeLevel.nodes.find(
                  ({ id }) => id === relationship.to,
                )?.label
                return (
                  <li
                    key={`${relationship.from}-${relationship.to}-${index}`}
                  >
                    <span className="architecture-relationship__path">
                      {source} <span aria-hidden="true">→</span> {target}
                    </span>
                    <span className="architecture-relationship__label">
                      {relationship.label}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
        </section>
        <p className="demo-notice">
          Synthetic architecture only. External partners shown here are not
          live connections.
        </p>
      </section>
    </section>
  )
}

function PageHeading() {
  return (
    <header className="page-heading">
      <p className="eyebrow">Platform design</p>
      <h1 id="architecture-title">C4 architecture maps</h1>
      <p className="page-description">
        Explore the system from its external context through implementation
        boundaries.
      </p>
    </header>
  )
}
