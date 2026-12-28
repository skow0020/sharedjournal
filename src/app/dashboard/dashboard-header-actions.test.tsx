import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/app/dashboard/create-journal-modal', () => ({
  CreateJournalModal: () => <button type="button">Add journal</button>,
}))

import { DashboardHeaderActions } from '@/app/dashboard/dashboard-header-actions'

describe('DashboardHeaderActions', () => {
  it('opens feedback and export dialogs from the actions menu', async () => {
    const user = userEvent.setup()

    render(
      <DashboardHeaderActions
        createAction={vi.fn(async () => ({ error: null, redirectTo: null }))}
        featureRequestActions={{
          submitAction: vi.fn(async () => ({ error: null, success: true })),
          dismissAction: vi.fn(async () => ({ error: null, success: true })),
        }}
        exportAction={vi.fn(async () => ({
          error: null,
          downloadUrl: null,
          expiresAt: null,
        }))}
      />,
    )

    expect(screen.getByRole('button', { name: 'Add journal' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Open dashboard actions' }))
    await user.click(screen.getByRole('menuitem', { name: 'Share feedback' }))

    expect(await screen.findByRole('heading', { name: 'Help shape SharedJournal' })).toBeVisible()
    expect(screen.getByRole('dialog')).toHaveClass('w-[calc(100%_-_2rem)]')

    await user.click(screen.getByRole('button', { name: 'Later' }))
    await user.click(screen.getByRole('button', { name: 'Open dashboard actions' }))
    await user.click(screen.getByRole('menuitem', { name: 'Export journals' }))

    expect(await screen.findByRole('heading', { name: 'Export your journals' })).toBeVisible()
  })

  it('does not render an actions menu when no optional actions are available', () => {
    render(
      <DashboardHeaderActions
        createAction={vi.fn(async () => ({ error: null, redirectTo: null }))}
      />,
    )

    expect(screen.getByRole('button', { name: 'Add journal' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Open dashboard actions' })).not.toBeInTheDocument()
  })

  it('removes the feedback menu action after the user dismisses the prompt', async () => {
    const user = userEvent.setup()

    render(
      <DashboardHeaderActions
        createAction={vi.fn(async () => ({ error: null, redirectTo: null }))}
        featureRequestActions={{
          submitAction: vi.fn(async () => ({ error: null, success: true })),
          dismissAction: vi.fn(async () => ({ error: null, success: true })),
        }}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Open dashboard actions' }))
    await user.click(screen.getByRole('menuitem', { name: 'Share feedback' }))
    await user.click(screen.getByRole('button', { name: 'No thanks' }))

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Open dashboard actions' })).not.toBeInTheDocument()
    })
  })
})
