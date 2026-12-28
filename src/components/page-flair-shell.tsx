import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

type PageFlairShellProps = {
  children: ReactNode
  contentClassName?: string
  mainClassName?: string
}

export function PageFlairShell({ children, contentClassName, mainClassName }: PageFlairShellProps) {
  return (
    <main className={cn('relative overflow-hidden', mainClassName)}>
      <div className={cn('relative mx-auto w-full px-6 py-10', contentClassName)}>{children}</div>
    </main>
  )
}
