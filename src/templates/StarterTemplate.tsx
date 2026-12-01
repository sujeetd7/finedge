import type { ReactNode } from 'react'
import { ResourcePanel } from '../components/organisms/ResourcePanel'

type Resource = {
  href: string
  icon: ReactNode
  label: string
}

type StarterTemplateProps = {
  children: ReactNode
  documentation: Resource[]
  community: Resource[]
}

export function StarterTemplate({
  children,
  documentation,
  community,
}: StarterTemplateProps) {
  return (
    <>
      {children}
      <div className="ticks" />
      <section id="next-steps">
        <ResourcePanel
          id="docs"
          title="Documentation"
          description="Your questions, answered"
          resources={documentation}
        />
        <ResourcePanel
          id="social"
          title="Connect with us"
          description="Join the Vite community"
          resources={community}
        />
      </section>
      <div className="ticks" />
      <section id="spacer" />
    </>
  )
}
