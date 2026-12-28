'use client'

import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

import { Trash2 } from 'lucide-react'

import { type DeleteJournalInput, type DeleteJournalState } from '@/app/dashboard/actions'
import { DeleteJournalButton } from '@/app/dashboard/delete-journal-button'
import { CollaboratorsAccordion } from '@/app/dashboard/journals/collaborators-accordion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { JournalCollaborator, JournalRecentPhoto, UserJournal } from '@/data/journals'
import { buildEntryPhotoProxyUrl } from '@/lib/entry-image-storage'
import { getToneClassName } from '@/lib/scrapbook-tone'
import { cn } from '@/lib/utils'

type JournalCardProps = {
  journal: UserJournal
  collaborators: JournalCollaborator[]
  deleteAction: (input: DeleteJournalInput) => Promise<DeleteJournalState>
  recentPhotos: JournalRecentPhoto[]
}

function stopPropagation(event: MouseEvent<HTMLDivElement> | KeyboardEvent<HTMLDivElement>) {
  event.stopPropagation()
}

function InteractiveSection({ children }: { children: ReactNode }) {
  return (
    <div className="pointer-events-auto" onClick={stopPropagation} onKeyDown={stopPropagation}>
      {children}
    </div>
  )
}

export function JournalCard({
  journal,
  collaborators,
  deleteAction,
  recentPhotos,
}: JournalCardProps) {
  const router = useRouter()
  const [isOpening, startTransition] = useTransition()

  function handleNavigate() {
    startTransition(() => {
      router.push(`/dashboard/journals/${journal.id}`)
    })
  }

  function handleCardKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return
    }

    event.preventDefault()
    handleNavigate()
  }

  return (
    <Card
      role="link"
      tabIndex={0}
      aria-label={`Open ${journal.title}`}
      onClick={handleNavigate}
      onKeyDown={handleCardKeyDown}
      className={cn(
        getToneClassName(journal.id),
        'relative cursor-pointer gap-3 rounded-l-sm border-l-[0.75rem] border-l-[var(--tone)] transition-[translate,box-shadow] hover:shadow-lg motion-safe:hover:-translate-y-0.5',
      )}
    >
      <CardHeader className="relative z-10">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <CardTitle className="flex flex-wrap items-center gap-2 text-2xl break-words">
              <span>{journal.title}</span>
              {!journal.isOwner ? <span className="sticker font-sans">Shared with you</span> : null}
            </CardTitle>
            <CardDescription>{journal.description || 'No description'}</CardDescription>
          </div>
          {journal.isOwner ? (
            <div className="shrink-0">
              <InteractiveSection>
                <DeleteJournalButton
                  journalId={journal.id}
                  action={deleteAction}
                  trigger={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="text-muted-foreground hover:text-destructive hover:border-destructive/40"
                    >
                      <Trash2 className="size-4" aria-hidden />
                      <span className="sr-only sm:not-sr-only">Delete journal</span>
                    </Button>
                  }
                />
              </InteractiveSection>
            </div>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="relative z-20 pt-0">
        <InteractiveSection>
          <CollaboratorsAccordion collaborators={collaborators} maxVisible={5} />
        </InteractiveSection>
        {recentPhotos.length > 0 ? (
          <div className="mt-4 grid grid-cols-3 gap-3 px-1 pt-1 sm:max-w-md">
            {recentPhotos.map((photo) => (
              <div key={photo.id} className="photo-print tape">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={buildEntryPhotoProxyUrl(photo.entryId, photo.id)}
                  alt=""
                  aria-hidden
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </div>
            ))}
          </div>
        ) : null}
        <p role="status" className={isOpening ? 'text-muted-foreground mt-3 text-sm' : 'sr-only'}>
          {isOpening ? 'Opening journal...' : null}
        </p>
      </CardContent>
    </Card>
  )
}
