import type { Metadata } from 'next'
import { BookHeartIcon } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import {
  acceptDashboardInvitationAction,
  createJournalAction,
  dismissFeatureRequestSurveyAction,
  declineDashboardInvitationAction,
  deleteJournalAction,
  generateOwnerExportAction,
  submitFeatureRequestSurveyAction,
  dismissSupportModalAction,
} from '@/app/dashboard/actions'
import { DashboardHeaderActions } from '@/app/dashboard/dashboard-header-actions'
import { SupportModal } from '@/app/dashboard/support-modal'
import { JournalCard } from '@/app/dashboard/journal-card'
import { PendingInvitationRow } from '@/app/dashboard/pending-invitation-row'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { getPendingInvitationsForEmail } from '@/data/invitations'
import { getFeatureRequestSurveyResponseForUser } from '@/data/feature-requests'
import { getSupportModalDismissalForUser } from '@/data/support-modal-dismissals'
import {
  getCollaboratorsForJournals,
  getRecentPhotosForJournals,
  getUserJournalCount,
  getUserJournals,
} from '@/data/journals'
import { getCurrentAppUser } from '@/lib/get-current-app-user'
import { getCurrentUserEmail } from '@/lib/get-current-user-email'

export const metadata: Metadata = {
  robots: 'noindex, nofollow',
}
import {
  createLaunchDarklyContext,
  getLaunchDarklyVariation,
} from '@/lib/launchdarkly/server-client'

const JOURNALS_PER_PAGE = 5

type DashboardPageProps = {
  searchParams?: Promise<{
    page?: string
  }>
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const appUser = await getCurrentAppUser()

  if (!appUser) {
    redirect('/sign-in')
  }

  const resolvedSearchParams = searchParams ? await searchParams : undefined
  const parsedPage = Number.parseInt(resolvedSearchParams?.page ?? '1', 10)
  const currentPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage

  const totalJournalCount = await getUserJournalCount(appUser.id)
  const totalPages = Math.max(1, Math.ceil(totalJournalCount / JOURNALS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const offset = (safePage - 1) * JOURNALS_PER_PAGE

  const userJournals = await getUserJournals(appUser.id, {
    limit: JOURNALS_PER_PAGE,
    offset,
  })
  const currentUserEmail = await getCurrentUserEmail()
  const ldContext = createLaunchDarklyContext({
    key: appUser.id,
    email: currentUserEmail,
  })
  const isOwnerJournalExportEnabled = await getLaunchDarklyVariation({
    flagKey: 'owner-journal-export',
    context: ldContext,
    fallback: false,
  })
  const isSupportModalEnabled = await getLaunchDarklyVariation({
    flagKey: 'support-modal',
    context: ldContext,
    fallback: false,
  })
  const pendingInvitations = currentUserEmail
    ? await getPendingInvitationsForEmail(currentUserEmail)
    : []
  const featureRequestSurveyResponse = await getFeatureRequestSurveyResponseForUser({
    userId: appUser.id,
  })
  const shouldShowFeatureRequestPrompt = featureRequestSurveyResponse === null
  const supportModalDismissal = await getSupportModalDismissalForUser({
    userId: appUser.id,
  })
  const now = new Date()
  const shouldShowSupportModal =
    isSupportModalEnabled && (!supportModalDismissal || supportModalDismissal.nextShowAfter < now)
  const collaboratorsByJournal = await getCollaboratorsForJournals(
    userJournals.map((journal) => journal.id),
  )
  const recentPhotosByJournal = await getRecentPhotosForJournals(
    userJournals.map((journal) => journal.id),
  )

  return (
    <>
      {shouldShowSupportModal ? (
        <SupportModal open={shouldShowSupportModal} onDismiss={dismissSupportModalAction} />
      ) : null}
      <main className="relative mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <h1 className="text-4xl font-semibold tracking-tight">Your Journals</h1>
            <DashboardHeaderActions
              createAction={createJournalAction}
              featureRequestActions={
                shouldShowFeatureRequestPrompt
                  ? {
                      submitAction: submitFeatureRequestSurveyAction,
                      dismissAction: dismissFeatureRequestSurveyAction,
                    }
                  : undefined
              }
              exportAction={isOwnerJournalExportEnabled ? generateOwnerExportAction : undefined}
            />
          </div>
        </section>

        {pendingInvitations.length > 0 ? (
          <section className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight">Pending invites</h2>
            <div className="grid gap-3">
              {pendingInvitations.map((invitation) => (
                <PendingInvitationRow
                  key={invitation.id}
                  invitation={invitation}
                  acceptAction={acceptDashboardInvitationAction}
                  declineAction={declineDashboardInvitationAction}
                />
              ))}
            </div>
          </section>
        ) : null}

        {userJournals.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <BookHeartIcon />
              </EmptyMedia>
              <EmptyTitle>No journals found</EmptyTitle>
              <EmptyDescription>You are not a member of any journals yet.</EmptyDescription>
              <EmptyDescription>
                Your first shared keepsake is one “Add journal” away.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          userJournals.map((journal) => (
            <JournalCard
              key={journal.id}
              journal={journal}
              collaborators={collaboratorsByJournal.get(journal.id) ?? []}
              deleteAction={deleteJournalAction}
              recentPhotos={recentPhotosByJournal.get(journal.id) ?? []}
            />
          ))
        )}

        {totalPages > 1 ? (
          <section className="flex items-center justify-between gap-3 border-t border-dashed pt-3">
            <p className="text-muted-foreground text-sm">
              Page {safePage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              {safePage > 1 ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/dashboard?page=${safePage - 1}`}>Previous</Link>
                </Button>
              ) : (
                <Button type="button" variant="outline" size="sm" disabled>
                  Previous
                </Button>
              )}
              {safePage < totalPages ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/dashboard?page=${safePage + 1}`}>Next</Link>
                </Button>
              ) : (
                <Button type="button" variant="outline" size="sm" disabled>
                  Next
                </Button>
              )}
            </div>
          </section>
        ) : null}
      </main>
    </>
  )
}
