import { format } from 'date-fns'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PageFlairShell } from '@/components/page-flair-shell'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { getSupportPaymentForUserByCheckoutSession } from '@/data/support-payments'
import { getCurrentAppUser } from '@/lib/get-current-app-user'
import { CoffeeIcon, HourglassIcon, SearchIcon } from 'lucide-react'

type SupportSuccessPageProps = {
  searchParams?: Promise<{
    session_id?: string
  }>
}

function formatCurrency(amountCents: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amountCents / 100)
}

export default async function SupportSuccessPage({ searchParams }: SupportSuccessPageProps) {
  const appUser = await getCurrentAppUser()

  if (!appUser) {
    redirect('/buy-me-coffee')
  }

  const resolvedSearchParams = searchParams ? await searchParams : undefined
  const sessionId = resolvedSearchParams?.session_id

  if (!sessionId) {
    return (
      <PageFlairShell contentClassName="max-w-2xl">
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>Checkout session not found</EmptyTitle>
            <EmptyDescription>
              We could not find your checkout session. Please try again from the support page.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/buy-me-coffee"
              className="text-muted-foreground inline-flex items-center gap-1 underline-offset-4 hover:underline"
            >
              <CoffeeIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buy me coffee</span>
            </Link>
          </EmptyContent>
        </Empty>
      </PageFlairShell>
    )
  }

  const payment = await getSupportPaymentForUserByCheckoutSession({
    userId: appUser.id,
    stripeCheckoutSessionId: sessionId,
  })

  if (!payment) {
    return (
      <PageFlairShell contentClassName="max-w-2xl">
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              <HourglassIcon />
            </EmptyMedia>
            <EmptyTitle>Contribution record not found</EmptyTitle>
            <EmptyDescription>
              Your payment may still be processing. Please check back in a moment.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/buy-me-coffee"
              className="text-muted-foreground inline-flex items-center gap-1 underline-offset-4 hover:underline"
            >
              <CoffeeIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buy me coffee</span>
            </Link>
          </EmptyContent>
        </Empty>
      </PageFlairShell>
    )
  }

  const statusText = payment.status === 'completed' ? 'Completed' : 'Processing'

  return (
    <PageFlairShell contentClassName="max-w-2xl space-y-6">
      <Card className="tape">
        <CardHeader>
          <CardTitle>Thank you for your support!</CardTitle>
          <CardDescription>
            Your contribution helps keep SharedJournal growing and supports its ongoing development.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>Status: {statusText}</p>
          <p>Amount: {formatCurrency(payment.amountCents, payment.currency)}</p>
          <p>Created: {format(payment.createdAt, 'MMMM d, yyyy h:mm a')}</p>
          {payment.completedAt ? (
            <p>Completed: {format(payment.completedAt, 'MMMM d, yyyy h:mm a')}</p>
          ) : null}
        </CardContent>
      </Card>

      <p className="text-muted-foreground text-xs">
        Need help? Email{' '}
        <a
          href="mailto:sharedjournal.support@gmail.com"
          className="underline underline-offset-4 hover:no-underline"
        >
          sharedjournal.support@gmail.com
        </a>
        .
      </p>
      <p className="text-muted-foreground text-xs">
        Return to{' '}
        <Link href="/dashboard" className="underline underline-offset-4 hover:no-underline">
          dashboard
        </Link>
        .
      </p>
    </PageFlairShell>
  )
}
