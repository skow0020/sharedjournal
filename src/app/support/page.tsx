import { SignInButton } from '@clerk/nextjs'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PageFlairShell } from '@/components/page-flair-shell'
import { Button } from '@/components/ui/button'
import { createSupportCheckoutAction } from '@/app/support/actions'
import { SupportButton } from '@/app/support/support-button'
import { getCurrentAppUser } from '@/lib/get-current-app-user'
import { SUPPORT_AMOUNTS } from '@/lib/support-amounts'

export default async function SupportPage() {
  const appUser = await getCurrentAppUser()

  return (
    <PageFlairShell mainClassName="min-h-[100svh]" contentClassName="max-w-3xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight">
          <span className="sketch-underline">Buy me coffee or beer</span>
        </h1>
        <p className="text-muted-foreground text-sm">
          SharedJournal is free to use. If it has helped you, a contribution helps cover hosting,
          storage, and ongoing development.
        </p>
      </section>

      {!appUser ? (
        <Card>
          <CardHeader>
            <CardTitle>Sign in to continue</CardTitle>
            <CardDescription>
              You need an account to continue to secure checkout and to track your support payment
              status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignInButton mode="modal" forceRedirectUrl="/buy-me-coffee">
              <Button>Sign in to buy me coffee</Button>
            </SignInButton>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Choose an amount</CardTitle>
            <CardDescription>
              Contributions are optional and are not tax-deductible charitable donations.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {SUPPORT_AMOUNTS.map((amountCents) => (
              <SupportButton
                key={amountCents}
                amountCents={amountCents}
                action={createSupportCheckoutAction}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </PageFlairShell>
  )
}
