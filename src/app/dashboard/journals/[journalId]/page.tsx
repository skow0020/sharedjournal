import type { Metadata } from 'next'
import { getCommentsForEntries } from '@/data/comments'
import { EntryComments } from './entry-comments'
import { format, parseISO } from 'date-fns'
import { ImagesIcon, NotebookPenIcon } from 'lucide-react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  createLaunchDarklyContext,
  getLaunchDarklyVariation,
} from '@/lib/launchdarkly/server-client'
import { Button } from '@/components/ui/button'
import { OwnedPendingInvitations } from '@/app/dashboard/journals/[journalId]/owned-pending-invitations'
import {
  addCommentAction,
  cancelPendingInvitationAction,
  cleanupEntryImageUploadsAction,
  createEntryAction,
  createInviteAction,
  deleteEntryAction,
  updateJournalDetailsAction,
} from '@/app/dashboard/journals/[journalId]/actions'
import { CollaboratorsAccordion } from '@/app/dashboard/journals/collaborators-accordion'
import { deleteJournalAction } from '@/app/dashboard/actions'
import { CreateEntryModal } from '@/app/dashboard/journals/[journalId]/create-entry-modal'
import { DeleteEntryButton } from '@/app/dashboard/journals/[journalId]/delete-entry-button'
import { InviteUserModal } from '@/app/dashboard/journals/[journalId]/invite-user-modal'
import { JournalEntriesDateFilter } from '@/app/dashboard/journals/[journalId]/journal-entries-date-filter'
import { JournalEntriesInfiniteLoader } from '@/app/dashboard/journals/[journalId]/journal-entries-infinite-loader'
import { OwnerActionsMenu } from '@/app/dashboard/journals/[journalId]/owner-actions-menu'
import { JournalTitleEditor } from '@/app/dashboard/journals/[journalId]/journal-title-editor'
import {
  getAllPhotosForJournal,
  getJournalEntryCountForJournal,
  getJournalEntriesForJournal,
  type JournalEntryForJournal,
} from '@/data/entries'
import { buildEntryPhotoProxyUrl } from '@/lib/entry-image-storage'
import { EntryPhotoGallery } from '@/app/dashboard/journals/[journalId]/entry-photo-gallery'
import { JournalSlideshow } from '@/app/dashboard/journals/[journalId]/journal-slideshow'
import { getPendingInvitationsForOwnedJournal } from '@/data/invitations'
import { getCollaboratorsForJournal, getUserJournalById } from '@/data/journals'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { getToneClassName } from '@/lib/scrapbook-tone'
import { cn } from '@/lib/utils'
import { getCurrentAppUser } from '@/lib/get-current-app-user'

export const metadata: Metadata = {
  robots: 'noindex, nofollow',
}

type JournalDetailsPageProps = {
  params: Promise<{
    journalId: string
  }>
  searchParams?: Promise<{
    entriesPage?: string
    entryDate?: string
  }>
}

const ENTRIES_PER_PAGE = 10
const ENTRY_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export default async function JournalDetailsPage({
  params,
  searchParams,
}: JournalDetailsPageProps) {
  const { journalId } = await params

  // Ignore extension-like path probes (e.g. browser installHook.js.map requests)
  // so they don't execute auth-dependent journal page logic.
  if (journalId.includes('.')) {
    notFound()
  }

  const appUser = await getCurrentAppUser()

  if (!appUser) {
    redirect('/sign-in')
  }

  const journal = await getUserJournalById(appUser.id, journalId)

  if (!journal) {
    notFound()
  }

  const journalTitle = journal.title
  const resolvedSearchParams = searchParams ? await searchParams : undefined
  const parsedEntriesPage = Number.parseInt(resolvedSearchParams?.entriesPage ?? '1', 10)
  const currentEntriesPage =
    Number.isNaN(parsedEntriesPage) || parsedEntriesPage < 1 ? 1 : parsedEntriesPage
  const entryDateFilter =
    resolvedSearchParams?.entryDate && ENTRY_DATE_PATTERN.test(resolvedSearchParams.entryDate)
      ? resolvedSearchParams.entryDate
      : undefined

  // Check if comments feature is enabled via LaunchDarkly
  const ldContext = createLaunchDarklyContext({
    key: appUser.id,
  })
  const isCommentsFeatureEnabled = await getLaunchDarklyVariation({
    flagKey: 'entry-comments',
    context: ldContext,
    fallback: false,
  })

  const [totalEntryCount, entries, allPhotos] = await Promise.all([
    getJournalEntryCountForJournal(appUser.id, journalId, { entryDate: entryDateFilter }),
    getJournalEntriesForJournal(appUser.id, journalId, {
      limit: currentEntriesPage * ENTRIES_PER_PAGE,
      entryDate: entryDateFilter,
    }),
    getAllPhotosForJournal(appUser.id, journalId),
  ])

  // Fetch comments for all entries only if feature is enabled
  const entryCommentsMap = isCommentsFeatureEnabled
    ? await getCommentsForEntries(entries.map((entry) => entry.id))
    : {}

  // Determine if user can comment (editor or owner, and feature enabled)
  const canComment =
    isCommentsFeatureEnabled && (journal.role === 'editor' || journal.role === 'owner')
  const collaborators = await getCollaboratorsForJournal(appUser.id, journalId)
  const pendingInvitations = journal.isOwner
    ? await getPendingInvitationsForOwnedJournal({
        ownerUserId: appUser.id,
        journalId,
      })
    : []
  const hasMoreEntries = entries.length < totalEntryCount

  return (
    <main className="relative mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <section
        className={cn(
          getToneClassName(journal.id),
          'bg-card shadow-paper rounded-lg rounded-l-sm border border-l-[0.75rem] border-l-[var(--tone)] p-4 sm:p-6',
        )}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <Link
              href="/dashboard"
              className="text-muted-foreground mb-2 inline-block text-sm underline-offset-4 hover:underline"
            >
              Back to journals
            </Link>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <JournalTitleEditor title={journal.title} />
              </div>
            </div>
            {journal.description ? (
              <p className="text-muted-foreground leading-7">{journal.description}</p>
            ) : null}
            <div className="space-y-1">
              <CollaboratorsAccordion collaborators={collaborators} />
            </div>
          </div>
          <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
            {allPhotos.length > 0 ? (
              <JournalSlideshow
                photos={allPhotos}
                trigger={
                  <Button type="button" variant="outline" size="sm">
                    <ImagesIcon className="size-4" aria-hidden />
                    <span className="sr-only sm:not-sr-only">Slideshow</span>
                  </Button>
                }
              />
            ) : null}
            <CreateEntryModal
              journalId={journalId}
              action={createEntryAction}
              cleanupAction={cleanupEntryImageUploadsAction}
            />
            {journal.isOwner ? (
              <InviteUserModal
                journalId={journalId}
                journalTitle={journalTitle}
                action={createInviteAction}
              />
            ) : null}
            {journal.isOwner ? (
              <OwnerActionsMenu
                journalId={journalId}
                journalTitle={journal.title}
                journalDescription={journal.description}
                deleteAction={deleteJournalAction}
                updateAction={updateJournalDetailsAction}
              />
            ) : null}
          </div>
        </div>
      </section>

      {pendingInvitations.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight">Pending invites</h2>
          <OwnedPendingInvitations
            invitations={pendingInvitations}
            journalId={journalId}
            cancelAction={cancelPendingInvitationAction}
          />
        </section>
      ) : null}

      <section className="space-y-4 border-t border-dashed pt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Journal entries</h2>
          <JournalEntriesDateFilter value={entryDateFilter ?? ''} />
        </div>
        {entries.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia>
                <NotebookPenIcon />
              </EmptyMedia>
              <EmptyTitle>{entryDateFilter ? 'No entries found' : 'No entries yet'}</EmptyTitle>
              <EmptyDescription>
                {entryDateFilter
                  ? 'No entries on or before the selected date.'
                  : 'This journal does not have any entries yet.'}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <div className="grid gap-6">
              {entries.map((entry: JournalEntryForJournal) => (
                <Card
                  key={entry.id}
                  className={cn(
                    getToneClassName(entry.authorUserId),
                    'border-t-4 border-t-[var(--tone)]',
                  )}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-2">
                        <CardTitle className="text-2xl break-words">
                          {entry.title || 'Untitled entry'}
                        </CardTitle>
                        <CardDescription className="flex flex-wrap items-center gap-3">
                          <time dateTime={entry.entryDate} className="ticket-stub">
                            {format(parseISO(entry.entryDate), 'MMMM d, yyyy')}
                          </time>
                          <span className="flex items-center gap-1.5 font-bold text-[var(--tone)]">
                            <span
                              className="size-2.5 rounded-full bg-[var(--tone)]"
                              aria-hidden="true"
                            />
                            {entry.authorName || 'Unknown author'}
                          </span>
                        </CardDescription>
                      </div>
                      {journal.isOwner || entry.authorUserId === appUser.id ? (
                        <DeleteEntryButton
                          journalId={journalId}
                          entryId={entry.id}
                          action={deleteEntryAction}
                        />
                      ) : null}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="max-w-prose text-base leading-7 break-words whitespace-pre-wrap">
                      {entry.content}
                    </p>
                    {entry.photos.length > 0 ? (
                      <EntryPhotoGallery
                        photos={entry.photos.map((photo) => ({
                          id: photo.id,
                          src: buildEntryPhotoProxyUrl(entry.id, photo.id),
                        }))}
                      />
                    ) : null}
                    {isCommentsFeatureEnabled ? (
                      <EntryComments
                        entryId={entry.id}
                        journalId={journalId}
                        action={addCommentAction}
                        comments={entryCommentsMap[entry.id] || []}
                        canComment={canComment}
                      />
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </div>
            <JournalEntriesInfiniteLoader
              currentPage={currentEntriesPage}
              hasMore={hasMoreEntries}
            />
          </>
        )}
      </section>
    </main>
  )
}
