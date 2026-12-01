import type { ReactNode } from 'react'
import { ResourceLink } from '../atoms/ResourceLink'

type Resource = {
  href: string
  icon: ReactNode
  label: string
}

type ResourcePanelProps = {
  id: string
  title: string
  description: string
  resources: Resource[]
}

export function ResourcePanel({
  id,
  title,
  description,
  resources,
}: ResourcePanelProps) {
  return (
    <div id={id}>
      <svg className="icon" role="presentation" aria-hidden="true">
        <use href={`/icons.svg#${id === 'docs' ? 'documentation' : 'social'}-icon`} />
      </svg>
      <h2>{title}</h2>
      <p>{description}</p>
      <ul>
        {resources.map((resource) => (
          <li key={resource.href}>
            <ResourceLink href={resource.href} icon={resource.icon}>
              {resource.label}
            </ResourceLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
