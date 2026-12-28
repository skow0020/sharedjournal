'use client'

import { format } from 'date-fns'
import { CheckCircle2, DownloadIcon } from 'lucide-react'
import { useState, useTransition } from 'react'

import {
  type GenerateOwnerExportInput,
  type GenerateOwnerExportState,
} from '@/app/dashboard/actions'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

type ExportJournalsButtonProps = {
  action: (input: GenerateOwnerExportInput) => Promise<GenerateOwnerExportState>
  open?: boolean
  onOpenChange?: (open: boolean) => void
  showTrigger?: boolean
}

export function ExportJournalsButton({
  action,
  open: controlledOpen,
  onOpenChange,
  showTrigger = true,
}: ExportJournalsButtonProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen
  const setOpen = onOpenChange ?? setInternalOpen
  const [state, setState] = useState<GenerateOwnerExportState>({
    error: null,
    downloadUrl: null,
    expiresAt: null,
  })
  const [pending, startTransition] = useTransition()

  function handleGenerate() {
    startTransition(async () => {
      const nextState = await action({})
      setState(nextState)
    })
  }

  const expiresAt = state.expiresAt ? new Date(state.expiresAt) : null

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)

        if (!nextOpen) {
          setState({
            error: null,
            downloadUrl: null,
            expiresAt: null,
          })
        }
      }}
    >
      {showTrigger ? (
        <DialogTrigger asChild>
          <Button type="button" variant="outline" size="sm">
            <DownloadIcon className="size-4" aria-hidden />
            Export journals
          </Button>
        </DialogTrigger>
      ) : null}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export your journals</DialogTitle>
          <DialogDescription>
            Generate a ZIP export of all journals you own, including entries, reflections,
            collaborators, and photo files. A download link will appear here.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {state.error ? (
            <p role="alert" className="form-error">
              {state.error}
            </p>
          ) : null}

          {state.downloadUrl ? (
            <div className="space-y-3 border-success/40 bg-success/10 rounded-md border p-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-success size-5" aria-hidden />
                <p className="font-heading font-semibold">Export ready!</p>
              </div>
              <p className="text-sm">
                Your ZIP export is ready to download. Download via the link below.
              </p>
              {expiresAt ? (
                <p className="text-muted-foreground text-xs">
                  Link expires in 24 hours ({format(expiresAt, 'MMM d, h:mm a')})
                </p>
              ) : null}
              <div className="flex gap-2">
                <Button asChild variant="default" size="sm">
                  <a href={state.downloadUrl}>
                    <DownloadIcon className="size-4" aria-hidden />
                    Download ZIP
                  </a>
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
          <Button type="button" onClick={handleGenerate} disabled={pending}>
            {pending ? 'Generating your export...' : 'Generate export'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
