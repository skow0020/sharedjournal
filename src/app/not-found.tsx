import { MapIcon } from 'lucide-react'
import Link from 'next/link'

import { PageFlairShell } from '@/components/page-flair-shell'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export default function NotFound() {
  return (
    <PageFlairShell contentClassName="flex min-h-screen max-w-4xl items-center justify-center py-8">
      <Empty className="tape w-full max-w-md">
        <EmptyHeader>
          <EmptyMedia>
            <MapIcon />
          </EmptyMedia>
          <EmptyTitle className="text-5xl">404</EmptyTitle>
          <EmptyDescription className="text-lg">Page not found</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <p className="text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
          <Button asChild>
            <Link href="/">Go home</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </PageFlairShell>
  )
}
