import type { ReactNode } from 'react'

type ResourceLinkProps = {
  href: string
  icon: ReactNode
  children: ReactNode
}

export function ResourceLink({ href, icon, children }: ResourceLinkProps) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {icon}
      {children}
    </a>
  )
}
