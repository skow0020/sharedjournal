'use client'

import { MoreHorizontalIcon } from 'lucide-react'
import { useState } from 'react'

import {
  type CreateJournalInput,
  type CreateJournalState,
  type DismissFeatureRequestSurveyInput,
  type DismissFeatureRequestSurveyState,
  type GenerateOwnerExportInput,
  type GenerateOwnerExportState,
  type SubmitFeatureRequestSurveyInput,
  type SubmitFeatureRequestSurveyState,
} from '@/app/dashboard/actions'
import { CreateJournalModal } from '@/app/dashboard/create-journal-modal'
import { ExportJournalsButton } from '@/app/dashboard/export-journals-button'
import { FeatureRequestModal } from '@/app/dashboard/feature-request-modal'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type DashboardHeaderActionsProps = {
  createAction: (input: CreateJournalInput) => Promise<CreateJournalState>
  featureRequestActions?: {
    submitAction: (
      input: SubmitFeatureRequestSurveyInput,
    ) => Promise<SubmitFeatureRequestSurveyState>
    dismissAction: (
      input: DismissFeatureRequestSurveyInput,
    ) => Promise<DismissFeatureRequestSurveyState>
  }
  exportAction?: (input: GenerateOwnerExportInput) => Promise<GenerateOwnerExportState>
}

export function DashboardHeaderActions({
  createAction,
  featureRequestActions,
  exportAction,
}: DashboardHeaderActionsProps) {
  const [featureRequestOpen, setFeatureRequestOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [featureRequestAvailable, setFeatureRequestAvailable] = useState(
    featureRequestActions !== undefined,
  )
  const hasMenuActions = featureRequestAvailable || exportAction !== undefined

  return (
    <div className="flex items-center justify-end gap-2">
      <CreateJournalModal action={createAction} />
      {hasMenuActions ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-9 w-9 p-0"
              aria-label="Open dashboard actions"
            >
              <MoreHorizontalIcon className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {featureRequestActions && featureRequestAvailable ? (
              <DropdownMenuItem onSelect={() => setFeatureRequestOpen(true)}>
                Share feedback
              </DropdownMenuItem>
            ) : null}
            {exportAction ? (
              <DropdownMenuItem onSelect={() => setExportOpen(true)}>
                Export journals
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {featureRequestActions && featureRequestAvailable ? (
        <FeatureRequestModal
          {...featureRequestActions}
          open={featureRequestOpen}
          onOpenChange={setFeatureRequestOpen}
          showTrigger={false}
          onHidden={() => setFeatureRequestAvailable(false)}
        />
      ) : null}
      {exportAction ? (
        <ExportJournalsButton
          action={exportAction}
          open={exportOpen}
          onOpenChange={setExportOpen}
          showTrigger={false}
        />
      ) : null}
    </div>
  )
}
