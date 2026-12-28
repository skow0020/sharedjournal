'use client'

import { CloudRainIcon } from 'lucide-react'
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

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PageFlairShell contentClassName="flex min-h-[70svh] max-w-4xl items-center justify-center">
      <Empty className="tape w-full max-w-md" role="alert">
        <EmptyHeader>
          <EmptyMedia>
            <CloudRainIcon />
          </EmptyMedia>
          <EmptyTitle>Something went wrong</EmptyTitle>
          <EmptyDescription>
            We couldn&apos;t open this page just now. Give it another try.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex-row justify-center">
          <Button onClick={() => retry()}>Try again</Button>
          <Button asChild variant="outline">
            <Link href="/">Go home</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </PageFlairShell>
  )
}
